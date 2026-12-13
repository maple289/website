BEGIN;
CREATE TABLE streamly_internal.work_targets (
 job uuid NOT NULL REFERENCES streamly_internal.file_work, object_id uuid NOT NULL,
 bucket text NOT NULL, name text NOT NULL, version text, bytes bigint, preview boolean NOT NULL DEFAULT false,
 verified_at timestamptz, PRIMARY KEY(job,object_id), UNIQUE(job,bucket,name)
);
REVOKE ALL ON streamly_internal.work_targets FROM PUBLIC,anon,authenticated,service_role;

-- One transaction captures preview versions before Trash invalidation, applies
-- the normal Trash RPC, opens the deletion receipt and freezes object identities.
CREATE FUNCTION public.submit_file_removal(p_id uuid,p_path text,p_folder boolean,p_permanent boolean,p_trashed_at timestamptz DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); prev streamly_internal.file_work; stamp timestamptz; ticket uuid; previews jsonb;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) OR NOT streamly_internal.valid_file_path(p_path,actor)
   OR p_permanent IS NULL OR p_folder IS NULL THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(actor::text,176));
 SELECT * INTO prev FROM streamly_internal.file_work WHERE id=p_id;
 IF FOUND THEN
   IF prev.owner_id<>actor OR prev.source<>p_path OR prev.kind<>(CASE WHEN p_permanent THEN 'delete' ELSE 'trash' END)
     THEN RAISE EXCEPTION 'Invalid request' USING ERRCODE='42501'; END IF;
   RETURN jsonb_build_object('id',prev.id,'state',prev.state);
 END IF;
 PERFORM streamly_internal.check_work_paths(actor,p_path);
 IF EXISTS(SELECT FROM public.file_operation_receipts r WHERE r.owner_id=actor AND r.started_at IS NOT NULL
   AND r.completed_at IS NULL AND r.cancelled_at IS NULL AND
   (streamly_internal.path_overlap(p_path,r.plan->>'source') OR streamly_internal.path_overlap(p_path,r.plan->>'destination'))) THEN
   RAISE EXCEPTION 'Transfer in progress' USING ERRCODE='55P03'; END IF;
 IF EXISTS(SELECT FROM streamly_internal.file_deletions d WHERE d.owner_id=actor AND d.completed_at IS NULL AND
     streamly_internal.path_overlap(d.object_path,p_path)) THEN RAISE EXCEPTION 'Existing deletion requires review' USING ERRCODE='55P03'; END IF;
 IF p_trashed_at IS NULL THEN
   SELECT jsonb_agg(jsonb_build_object('id',o.id,'bucket',o.bucket_id,'name',o.name,'version',o.version,'bytes',o.metadata->>'size')) INTO previews
   FROM public.file_preview_jobs v JOIN public.user_file_metadata m ON m.source_id=v.source_id AND m.owner_id=actor
   JOIN storage.objects o ON o.bucket_id=v.cache_bucket AND o.name=v.preview_path
   WHERE v.owner_id=actor AND v.source_bucket IN ('users','user-files') AND (m.object_path=p_path OR p_folder AND starts_with(m.object_path,p_path||'/'));
 END IF;
 IF p_trashed_at IS NULL THEN
   stamp:=public.trash_user_file(p_path,p_folder);
 ELSE
   IF NOT p_permanent THEN RAISE EXCEPTION 'Invalid request'; END IF;
   stamp:=p_trashed_at;
 END IF;
 IF p_permanent THEN
   ticket:=public.begin_user_file_deletion(actor,p_path,stamp,p_folder);
   IF ticket IS NULL THEN RAISE EXCEPTION 'Item changed' USING ERRCODE='40001'; END IF;
 END IF;
 INSERT INTO streamly_internal.file_work(id,owner_id,kind,source,receipt,state,finished_at,detail)
 VALUES(p_id,actor,CASE WHEN p_permanent THEN 'delete' ELSE 'trash' END,p_path,ticket,
    CASE WHEN p_permanent THEN 'queued' ELSE 'completed' END, CASE WHEN NOT p_permanent THEN now() END,
    jsonb_build_object('folder',p_folder,'stamp',stamp,'previews',coalesce(previews,'[]')));
 IF p_permanent THEN
   INSERT INTO streamly_internal.work_targets(job,object_id,bucket,name,version,bytes)
   SELECT p_id,o.id,o.bucket_id,o.name,o.version,(o.metadata->>'size')::bigint
   FROM public.user_file_deletion_objects(ticket,actor) a JOIN storage.objects o ON o.bucket_id=a.bucket_id AND o.name=a.name;
   IF EXISTS(SELECT FROM public.user_file_metadata m WHERE m.owner_id=actor AND NOT m.is_folder AND
       (m.object_path=p_path OR p_folder AND starts_with(m.object_path,p_path||'/')) AND NOT EXISTS(
         SELECT FROM streamly_internal.work_targets t WHERE t.job=p_id AND t.object_id=m.source_id)) THEN
     RAISE EXCEPTION 'Storage binding unavailable' USING ERRCODE='40001';
   END IF;
   -- An earlier move to Trash invalidated the preview job. Preserve its
   -- original identities across that boundary, even if the catalog is gone.
   IF p_trashed_at IS NOT NULL THEN
     SELECT w.detail->'previews' INTO previews FROM streamly_internal.file_work w
     WHERE w.owner_id=actor AND w.source=p_path AND w.kind='trash'
       AND (w.detail->>'stamp')::timestamptz=stamp AND w.state='completed' ORDER BY w.created_at DESC LIMIT 1;
   END IF;
   INSERT INTO streamly_internal.work_targets(job,object_id,bucket,name,version,bytes,preview)
     SELECT p_id,v.id,v.bucket,v.name,v.version,v.bytes,true
     FROM jsonb_to_recordset(coalesce(previews,'[]')) v(id uuid,bucket text,name text,version text,bytes bigint);
   UPDATE streamly_internal.file_work SET (total,bytes)=(SELECT count(*),coalesce(sum(bytes),0) FROM streamly_internal.work_targets WHERE job=p_id) WHERE id=p_id;
 ELSE
   UPDATE streamly_internal.file_work SET (total,done,bytes)=(SELECT count(*),count(*),coalesce(sum(file_size),0)
    FROM public.user_file_metadata WHERE owner_id=actor AND (object_path=p_path OR p_folder AND starts_with(object_path,p_path||'/'))) WHERE id=p_id;
 END IF;
 RETURN jsonb_build_object('id',p_id,'state',CASE WHEN p_permanent THEN 'queued' ELSE 'completed' END);
END $$;

-- Even a delayed Storage DELETE cannot remove a replacement using only a key.
CREATE FUNCTION streamly_internal.verify_work_identity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF EXISTS(SELECT FROM streamly_internal.work_targets t JOIN streamly_internal.file_work j ON j.id=t.job
   WHERE j.finished_at IS NULL AND t.bucket=OLD.bucket_id AND t.name=OLD.name
   AND (t.object_id<>OLD.id OR t.version IS DISTINCT FROM OLD.version)) THEN
     RAISE EXCEPTION 'Object changed' USING ERRCODE='40001'; END IF;
 RETURN OLD;
END $$;
CREATE INDEX work_target_location ON streamly_internal.work_targets(bucket,name);
CREATE TRIGGER verify_work_identity BEFORE DELETE ON storage.objects FOR EACH ROW EXECUTE FUNCTION streamly_internal.verify_work_identity();
REVOKE ALL ON FUNCTION streamly_internal.verify_work_identity() FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.file_deletion_batch(p_id uuid,p_lease uuid,p_verified uuid[] DEFAULT '{}')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; batch jsonb;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 IF j.kind<>'delete' OR NOT EXISTS(SELECT FROM streamly_internal.file_deletions WHERE id=j.receipt AND owner_id=j.owner_id
   AND completed_at IS NULL AND object_path=j.source) THEN RAISE EXCEPTION 'Invalid receipt' USING ERRCODE='40001'; END IF;
 IF NOT EXISTS(SELECT FROM streamly_internal.library_storage_control WHERE id AND NOT pause_library_writes)
   THEN RAISE EXCEPTION 'Maintenance' USING ERRCODE='55000'; END IF;
 IF EXISTS(SELECT FROM streamly_internal.work_targets t JOIN storage.objects o ON o.id=t.object_id
   WHERE t.job=p_id AND (o.bucket_id<>t.bucket OR o.name<>t.name))
   THEN RAISE EXCEPTION 'Object relocated' USING ERRCODE='40001'; END IF;
 IF EXISTS(SELECT FROM streamly_internal.work_targets t JOIN storage.objects o ON o.bucket_id=t.bucket AND o.name=t.name
   WHERE t.job=p_id AND (t.object_id<>o.id OR t.version IS DISTINCT FROM o.version OR t.verified_at IS NOT NULL OR
   t.bytes IS DISTINCT FROM (o.metadata->>'size')::bigint)) THEN RAISE EXCEPTION 'Object changed' USING ERRCODE='40001'; END IF;
 IF EXISTS(SELECT FROM public.user_file_deletion_objects(j.receipt,j.owner_id) a WHERE NOT EXISTS(
   SELECT FROM streamly_internal.work_targets t WHERE t.job=p_id AND t.bucket=a.bucket_id AND t.name=a.name))
   THEN RAISE EXCEPTION 'Unplanned object' USING ERRCODE='40001'; END IF;
 UPDATE streamly_internal.work_targets t SET verified_at=now() WHERE t.job=p_id AND t.object_id=ANY(p_verified)
   AND t.verified_at IS NULL AND NOT EXISTS(SELECT FROM storage.objects o WHERE o.id=t.object_id OR (o.bucket_id=t.bucket AND o.name=t.name));
 UPDATE streamly_internal.file_work SET done=(SELECT count(*) FROM streamly_internal.work_targets WHERE job=p_id AND verified_at IS NOT NULL) WHERE id=p_id;
 SELECT jsonb_agg(to_jsonb(b)) INTO batch FROM (
   SELECT t.object_id,t.bucket,t.name,t.version,t.bytes,t.preview, o.id IS NOT NULL AS present
   FROM streamly_internal.work_targets t LEFT JOIN storage.objects o ON o.id=t.object_id
   WHERE t.job=p_id AND t.verified_at IS NULL ORDER BY t.preview,t.bucket,t.name LIMIT 50
 ) b;
 IF batch IS NULL THEN
   PERFORM public.finish_user_file_deletion(j.receipt,j.owner_id);
   UPDATE streamly_internal.file_work SET state='completed',finished_at=now(),lease=NULL,expires=NULL,issue=NULL WHERE id=p_id;
 END IF;
 RETURN coalesce(batch,'[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.submit_file_removal(uuid,text,boolean,boolean,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_file_removal(uuid,text,boolean,boolean,timestamptz) TO authenticated;
REVOKE ALL ON FUNCTION public.file_deletion_batch(uuid,uuid,uuid[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.file_deletion_batch(uuid,uuid,uuid[]) TO service_role;
-- Older Edge clients must not independently drain a managed receipt.
ALTER FUNCTION public.begin_user_file_deletion(uuid,text,timestamptz,boolean) SET SCHEMA streamly_internal;
REVOKE ALL ON FUNCTION streamly_internal.begin_user_file_deletion(uuid,text,timestamptz,boolean) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.begin_user_file_deletion(p_owner uuid,p_path text,p_trashed_at timestamptz,p_folder boolean)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE ticket uuid;
BEGIN
 ticket:=streamly_internal.begin_user_file_deletion(p_owner,p_path,p_trashed_at,p_folder);
 IF EXISTS(SELECT FROM streamly_internal.file_work WHERE receipt=ticket AND kind='delete') THEN
   RAISE EXCEPTION 'Server-managed deletion' USING ERRCODE='55P03';
 END IF;
 RETURN ticket;
END $$;
REVOKE ALL ON FUNCTION public.begin_user_file_deletion(uuid,text,timestamptz,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.begin_user_file_deletion(uuid,text,timestamptz,boolean) TO service_role;
COMMIT;
