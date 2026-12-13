BEGIN;
-- Planning alone is never authority to run a transfer. Enqueue the selected
-- receipt only after conflict resolution and explicit user submission.
CREATE FUNCTION public.submit_file_transfer(p_id uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); r public.file_operation_receipts; kind_name text; dst text; src text; keep text;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(actor::text,176));
 SELECT * INTO r FROM public.file_operation_receipts WHERE owner_id=actor AND id=p_id FOR UPDATE;
 IF NOT FOUND OR r.cancelled_at IS NOT NULL THEN RAISE EXCEPTION 'Transfer unavailable' USING ERRCODE='42501'; END IF;
 IF EXISTS(SELECT FROM streamly_internal.file_work WHERE owner_id=actor AND id=p_id) THEN RETURN p_id; END IF;
 IF r.completed_at IS NOT NULL THEN RAISE EXCEPTION 'Already completed' USING ERRCODE='40001'; END IF;
 src:=r.plan->>'source'; dst:=r.plan->>'destination'; keep:=r.plan#>>'{preserveTrash,destination}';
 PERFORM streamly_internal.check_work_paths(actor,src,dst);
 IF keep IS NOT NULL THEN PERFORM streamly_internal.check_work_paths(actor,keep); END IF;
 IF EXISTS(SELECT FROM streamly_internal.file_deletions WHERE owner_id=actor AND completed_at IS NULL AND
   (streamly_internal.path_overlap(src,object_path) OR streamly_internal.path_overlap(dst,object_path) OR streamly_internal.path_overlap(keep,object_path)))
 OR EXISTS(SELECT FROM public.file_operation_receipts a WHERE a.owner_id=actor AND a.id<>p_id AND a.started_at IS NOT NULL AND a.cancelled_at IS NULL
   AND a.completed_at IS NULL AND (streamly_internal.path_overlap(src,a.plan->>'source') OR streamly_internal.path_overlap(src,a.plan->>'destination')
   OR streamly_internal.path_overlap(dst,a.plan->>'source') OR streamly_internal.path_overlap(dst,a.plan->>'destination'))) THEN
   RAISE EXCEPTION 'Conflicting operation' USING ERRCODE='55P03';
 END IF;
 IF r.started_at IS NULL AND (NOT EXISTS(SELECT FROM public.user_file_metadata m WHERE m.owner_id=actor AND (m.object_path=src OR starts_with(m.object_path,src||'/')))
   OR EXISTS(SELECT FROM jsonb_array_elements(r.plan->'metadata') a WHERE NOT EXISTS(
     SELECT FROM public.user_file_metadata m WHERE m.owner_id=actor AND m.object_path=a->>'object_path'
     AND m.public_id=(a->>'public_id')::uuid AND m.updated_at=(a->>'updated_at')::timestamptz))
   OR EXISTS(SELECT FROM public.user_file_metadata m WHERE m.owner_id=actor AND (m.object_path=src OR starts_with(m.object_path,src||'/'))
     AND NOT EXISTS(SELECT FROM public.file_operation_metadata(r.plan) x WHERE x.source=m.object_path))) THEN
    RAISE EXCEPTION 'Source changed' USING ERRCODE='40001';
 END IF;
 kind_name:=CASE WHEN (r.plan->>'restore')::boolean THEN 'restore' WHEN (r.plan->>'copy')::boolean THEN 'copy' ELSE 'move' END;
 UPDATE public.file_operation_receipts SET started_at=coalesce(started_at,now()) WHERE id=p_id;
 INSERT INTO streamly_internal.file_work(id,owner_id,kind,receipt,source,destination,total,bytes,detail)
 SELECT p_id,actor,kind_name,p_id,src,dst,count(*),coalesce(sum((o.metadata->>'size')::bigint),0),jsonb_build_object('preserve',keep)
 FROM public.file_operation_objects(r.plan) x LEFT JOIN storage.objects o ON o.id=(r.versions->x.source->>'id')::uuid;
 RETURN p_id;
END $$;

CREATE FUNCTION streamly_internal.object_info(o storage.objects) RETURNS jsonb LANGUAGE sql STABLE STRICT SET search_path='' AS $$
 SELECT jsonb_build_object('object_id',o.id,'bucket',o.bucket_id,'name',o.name,'version',o.version,'bytes',(o.metadata->>'size')::bigint)
$$;
-- Each call operates on the next immutable receipt step, not client-supplied paths.
CREATE FUNCTION public.transfer_work_step(p_id uuid,p_lease uuid,p_action text DEFAULT 'next',p_object uuid DEFAULT NULL,p_hash text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; r public.file_operation_receipts; branch jsonb; item record;
 from_obj storage.objects; to_obj storage.objects; src text; dst text; target jsonb; already boolean; digest text;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 IF j.kind NOT IN ('copy','move','restore') OR NOT EXISTS(SELECT FROM streamly_internal.library_storage_control WHERE id AND NOT pause_library_writes)
   THEN RAISE EXCEPTION 'Work unavailable' USING ERRCODE='55000'; END IF;
 SELECT * INTO STRICT r FROM public.file_operation_receipts WHERE id=p_id AND owner_id=j.owner_id AND cancelled_at IS NULL FOR UPDATE;
 FOR branch IN SELECT value FROM jsonb_array_elements(jsonb_build_array(r.plan->'preserveTrash',r.plan)) WHERE jsonb_typeof(value)='object' LOOP
   SELECT * INTO item FROM public.file_operation_objects(branch-'preserveTrash') x WHERE NOT (r.objects_done ? x.source) LIMIT 1;
   IF FOUND THEN
     src:=item.source; dst:=item.destination;
     SELECT o.* INTO from_obj FROM storage.objects o WHERE o.id=(r.versions->src->>'id')::uuid;
     IF from_obj.id IS NULL THEN RAISE EXCEPTION 'Missing source' USING ERRCODE='40001'; END IF;
     target:=public.resolve_user_file_location(dst,true);
     SELECT * INTO to_obj FROM storage.objects WHERE bucket_id=target->>'bucket' AND name=target->>'path';
     digest:=j.detail->'hashes'->>src;
     IF p_action='commit' THEN
       IF to_obj.id IS NULL OR to_obj.id IS DISTINCT FROM p_object OR digest IS NULL OR digest IS DISTINCT FROM p_hash
         OR j.detail->'checking' IS DISTINCT FROM streamly_internal.object_info(to_obj)
         OR (NOT item.copying AND to_obj.id<>from_obj.id) THEN RAISE EXCEPTION 'Unverified destination' USING ERRCODE='40001'; END IF;
       PERFORM public.file_operation_step(p_id,src,false,true);
       UPDATE streamly_internal.file_work SET done=done+1, detail=jsonb_set(detail-'checking',ARRAY['verified'],coalesce(detail->'verified','{}')||
         jsonb_build_object(src,streamly_internal.object_info(to_obj))) WHERE id=p_id;
       RETURN '{"committed":true}'::jsonb;
     END IF;
     IF to_obj.id IS NOT NULL THEN
       -- A lost move response can be proved by ID. A copy requires a recorded
       -- successful Storage response with that exact destination ID.
       IF digest IS NULL OR (NOT item.copying AND to_obj.id<>from_obj.id)
         OR (item.copying AND to_obj.id IS DISTINCT FROM (j.detail->'copies'->>src)::uuid AND
           (p_action IS DISTINCT FROM 'ack' OR to_obj.id IS DISTINCT FROM p_object))
         THEN RAISE EXCEPTION 'Ambiguous destination' USING ERRCODE='40001'; END IF;
       IF item.copying AND p_action='ack' THEN
         UPDATE streamly_internal.file_work SET detail=jsonb_set(detail,ARRAY['copies'],coalesce(detail->'copies','{}')||jsonb_build_object(src,to_obj.id)) WHERE id=p_id;
       END IF;
       IF j.detail ? 'checking' AND j.detail->'checking' IS DISTINCT FROM streamly_internal.object_info(to_obj) THEN
         RAISE EXCEPTION 'Destination changed during verification' USING ERRCODE='40001';
       END IF;
       UPDATE streamly_internal.file_work SET detail=jsonb_set(detail,'{checking}',streamly_internal.object_info(to_obj)) WHERE id=p_id;
       RETURN jsonb_build_object('verify',streamly_internal.object_info(to_obj),'hash',digest);
     END IF;
     IF p_action NOT IN ('next','prepare') THEN RAISE EXCEPTION 'Transfer changed' USING ERRCODE='40001'; END IF;
     already:=public.file_operation_step(p_id,src,false,false);
     IF already THEN RAISE EXCEPTION 'Unexpected destination' USING ERRCODE='40001'; END IF;
     IF p_action='prepare' THEN
       IF from_obj.id IS DISTINCT FROM p_object OR p_hash IS NULL OR p_hash !~ '^[0-9a-f]{64}$' OR (digest IS NOT NULL AND digest<>p_hash)
         THEN RAISE EXCEPTION 'Source changed' USING ERRCODE='40001'; END IF;
       UPDATE streamly_internal.file_work SET detail=jsonb_set(detail,ARRAY['hashes'],coalesce(detail->'hashes','{}')||jsonb_build_object(src,p_hash)) WHERE id=p_id;
     END IF;
     RETURN jsonb_build_object('source',streamly_internal.object_info(from_obj),'destination',target,'copy',item.copying);
   END IF;
   -- Finish a preservation branch before occupying its original location.
   FOR item IN SELECT x.*,m.value AS saved FROM public.file_operation_metadata(branch-'preserveTrash') x
     JOIN jsonb_array_elements(branch->'metadata') m ON m.value->>'object_path'=x.source
     WHERE NOT (r.metadata_done ? x.source) ORDER BY length(x.source) DESC LIMIT 50 LOOP
     IF item.folder AND NOT (branch->>'copy')::boolean THEN
       UPDATE public.user_file_metadata SET object_path=item.destination,trashed_at=item.trashed_at,trash_original_path=item.trash_original_path
         WHERE owner_id=j.owner_id AND object_path=item.source AND public_id=(item.saved->>'public_id')::uuid;
       IF NOT FOUND THEN RAISE EXCEPTION 'Folder changed' USING ERRCODE='40001'; END IF;
     ELSIF item.folder THEN
       PERFORM public.create_user_file_folder(item.destination);
       UPDATE public.user_file_metadata SET is_favorite=(item.saved->>'is_favorite')::boolean,trashed_at=item.trashed_at,trash_original_path=item.trash_original_path
         WHERE owner_id=j.owner_id AND object_path=item.destination;
     ELSE
       UPDATE public.user_file_metadata SET is_favorite=(item.saved->>'is_favorite')::boolean,trashed_at=item.trashed_at,trash_original_path=item.trash_original_path
         WHERE owner_id=j.owner_id AND object_path=item.destination AND NOT is_folder
         AND source_id=coalesce((r.destinations->>item.source)::uuid,(item.saved->>'source_id')::uuid);
       IF NOT FOUND THEN RAISE EXCEPTION 'File changed' USING ERRCODE='40001'; END IF;
     END IF;
     PERFORM public.file_operation_step(p_id,item.source,true,true);
   END LOOP;
   IF FOUND THEN RETURN '{"metadata":true}'::jsonb; END IF;
 END LOOP;
 IF EXISTS(SELECT FROM jsonb_each(j.detail->'verified') a WHERE NOT EXISTS(
   SELECT FROM storage.objects o WHERE o.id=(a.value->>'object_id')::uuid AND streamly_internal.object_info(o)=a.value)) THEN
   RAISE EXCEPTION 'Destination changed' USING ERRCODE='40001'; END IF;
 PERFORM public.finish_file_operation(p_id);
 UPDATE streamly_internal.file_work SET state='completed',finished_at=now(),lease=NULL,expires=NULL,issue=NULL,done=total WHERE id=p_id;
 RETURN '{"completed":true}'::jsonb;
END $$;
REVOKE ALL ON FUNCTION streamly_internal.object_info(storage.objects) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.transfer_work_step(uuid,uuid,text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.transfer_work_step(uuid,uuid,text,uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.submit_file_transfer(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_file_transfer(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.unfinished_file_operations() RETURNS SETOF jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT plan||jsonb_build_object('operationId',id,'objectsDone',objects_done,'metadataDone',metadata_done)
 FROM public.file_operation_receipts r WHERE owner_id=auth.uid() AND public.active_account(auth.uid()) AND started_at IS NOT NULL
 AND completed_at IS NULL AND cancelled_at IS NULL AND NOT EXISTS(SELECT FROM streamly_internal.file_work j WHERE j.id=r.id)
 ORDER BY created_at LIMIT 20;
$$;
COMMIT;
