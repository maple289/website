BEGIN;
CREATE TABLE streamly_internal.operation_batches(
 id uuid PRIMARY KEY, owner_id uuid NOT NULL, action text NOT NULL,
 payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON streamly_internal.operation_batches FROM PUBLIC,anon,authenticated,service_role;
ALTER TABLE streamly_internal.file_work
 DROP CONSTRAINT file_work_kind_check,
 ADD CONSTRAINT file_work_kind_check CHECK(kind IN ('copy','move','restore','trash','delete','scan','cleanup','delete_video','delete_photo')),
 ADD COLUMN batch_id uuid REFERENCES streamly_internal.operation_batches,
 ADD COLUMN ordinal int,
 ADD UNIQUE(batch_id,ordinal);
CREATE UNIQUE INDEX media_deletion_pending ON streamly_internal.file_work(kind,receipt)
 WHERE kind IN ('delete_photo','delete_video') AND finished_at IS NULL;

-- Commit the immutable request and every child together, or accept nothing.
CREATE FUNCTION public.submit_operation_batch(p_id uuid,p_action text,p_items jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); prior streamly_internal.operation_batches;
 r jsonb; job uuid; item uuid; label text; stamp timestamptz; idx int:=0; plan jsonb;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 IF p_id IS NULL OR p_action IS NULL OR p_action NOT IN ('remove','copy','move','media')
 OR jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 1000 THEN
   RAISE EXCEPTION 'Invalid batch (1-1000 items)'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(actor::text,176));
 SELECT * INTO prior FROM streamly_internal.operation_batches WHERE id=p_id;
 IF FOUND THEN
   IF prior.owner_id<>actor OR prior.payload<>p_items OR prior.action<>p_action THEN
     RAISE EXCEPTION 'Batch identity changed' USING ERRCODE='42501'; END IF;
   RETURN p_id;
 END IF;
 IF p_action='media' AND NOT EXISTS(SELECT FROM streamly_internal.file_service WHERE heartbeat>now()-interval '3 minutes') THEN
   RAISE EXCEPTION 'Worker unavailable' USING ERRCODE='55000';
 END IF;
 INSERT INTO streamly_internal.operation_batches(id,owner_id,action,payload) VALUES(p_id,actor,p_action,p_items);
 FOR r IN SELECT value FROM jsonb_array_elements(p_items) LOOP
   idx:=idx+1; job:=gen_random_uuid();
   IF p_action='media' THEN
     item:=(r->>'id')::uuid;
     IF r->>'kind'='video' THEN
       SELECT file_name,created_at INTO label,stamp FROM public.videos WHERE id=item AND owner_id=actor FOR UPDATE;
     ELSIF r->>'kind'='photo' THEN
       SELECT file_name,created_at INTO label,stamp FROM public.photos WHERE id=item AND owner_id=actor FOR UPDATE;
     ELSE RAISE EXCEPTION 'Invalid media type'; END IF;
     IF NOT FOUND OR stamp IS DISTINCT FROM (r->>'created')::timestamptz THEN
       RAISE EXCEPTION 'Media changed or unavailable' USING ERRCODE='42501'; END IF;
     INSERT INTO streamly_internal.file_work(id,owner_id,kind,receipt,batch_id,ordinal,detail,total)
       VALUES(job,actor,'delete_'||(r->>'kind'),item,p_id,idx,jsonb_build_object('created',stamp,'name',label),1);
   ELSE
     PERFORM FROM public.user_file_metadata m WHERE m.owner_id=actor AND m.object_path=r->>'path'
       AND m.is_folder=(r->>'folder')::boolean AND m.public_id=(r->>'identity')::uuid
       AND m.updated_at=(r->>'updated')::timestamptz AND m.trashed_at IS NOT DISTINCT FROM (r->>'trash')::timestamptz FOR UPDATE;
     IF NOT FOUND THEN RAISE EXCEPTION 'Item changed. Refresh and select again.' USING ERRCODE='40001'; END IF;
     IF p_action='remove' THEN
       PERFORM public.submit_file_removal(job,r->>'path',(r->>'folder')::boolean,(r->>'permanent')::boolean,(r->>'trash')::timestamptz);
     ELSE
       plan:=public.begin_file_operation(job,r->>'path',r->>'destination',p_action='copy',false);
       IF (plan->>'conflict')::boolean THEN RAISE EXCEPTION 'Destination already exists' USING ERRCODE='23505',DETAIL=idx::text; END IF;
       PERFORM public.submit_file_transfer(job);
     END IF;
     UPDATE streamly_internal.file_work SET batch_id=p_id,ordinal=idx WHERE id=job AND owner_id=actor;
     IF NOT FOUND THEN RAISE EXCEPTION 'Operation not accepted'; END IF;
   END IF;
 END LOOP;
 RETURN p_id;
END $$;

CREATE FUNCTION public.operation_batch_status(p_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_agg(jsonb_build_object('id',id,'state',state,'done',done,'total',total,'code',issue) ORDER BY ordinal)
 FROM streamly_internal.file_work WHERE batch_id=p_id AND owner_id=auth.uid() AND public.active_account(auth.uid())
$$;
REVOKE ALL ON FUNCTION public.submit_operation_batch(uuid,text,jsonb),public.operation_batch_status(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_operation_batch(uuid,text,jsonb),public.operation_batch_status(uuid) TO authenticated;

-- Keep history ordering, admin redaction and the existing retry mechanism.
ALTER FUNCTION public.file_work_history(boolean,int,uuid) RENAME TO ungrouped_work_history;
REVOKE ALL ON FUNCTION public.ungrouped_work_history(boolean,int,uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.file_work_history(p_admin boolean DEFAULT false,p_offset int DEFAULT 0,p_id uuid DEFAULT NULL)
RETURNS SETOF jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT h.value || jsonb_build_object('batch',j.batch_id,'source',
   CASE WHEN NOT p_admin AND j.kind IN ('delete_video','delete_photo') THEN j.detail->>'name' ELSE h.value->>'source' END)
 FROM public.ungrouped_work_history(p_admin,p_offset,p_id) WITH ORDINALITY h(value,n)
 JOIN streamly_internal.file_work j ON j.id=(h.value->>'id')::uuid ORDER BY h.n
$$;
REVOKE ALL ON FUNCTION public.file_work_history(boolean,int,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.file_work_history(boolean,int,uuid) TO authenticated;

-- Re-check the immutable media incarnation on each leased page. Storage deletion
-- uses the same reference-aware object resolvers as the individual Edge routes.
CREATE FUNCTION public.media_delete_step(p_id uuid,p_lease uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; objects jsonb; stamp timestamptz;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 IF j.kind='delete_video' THEN
   SELECT created_at INTO STRICT stamp FROM public.videos WHERE id=j.receipt AND owner_id=j.owner_id FOR UPDATE;
   IF stamp IS DISTINCT FROM (j.detail->>'created')::timestamptz THEN RAISE EXCEPTION 'Video changed'; END IF;
   IF NOT public.begin_video_deletion(j.receipt,j.owner_id) THEN
     UPDATE streamly_internal.file_work SET state='queued',lease=NULL,expires=NULL,retries=0,due=now()+interval '5 seconds' WHERE id=p_id;
     RETURN NULL;
   END IF;
   SELECT jsonb_agg(o) INTO objects FROM (SELECT bucket_id,name FROM public.video_deletion_objects(j.receipt,j.owner_id) LIMIT 100) o;
   IF objects IS NULL THEN PERFORM public.finish_video_deletion(j.receipt,j.owner_id); END IF;
 ELSIF j.kind='delete_photo' THEN
   SELECT created_at INTO STRICT stamp FROM public.photos WHERE id=j.receipt AND owner_id=j.owner_id FOR UPDATE;
   IF stamp IS DISTINCT FROM (j.detail->>'created')::timestamptz THEN RAISE EXCEPTION 'Photo changed'; END IF;
   SELECT jsonb_agg(o) INTO objects FROM (SELECT bucket_id,name FROM public.photo_deletion_objects(j.receipt,j.owner_id) LIMIT 100) o;
   IF objects IS NULL THEN DELETE FROM public.photos WHERE id=j.receipt AND owner_id=j.owner_id; END IF;
 ELSE RAISE EXCEPTION 'Unexpected job'; END IF;
 IF objects IS NULL THEN
   UPDATE streamly_internal.file_work SET state='completed',done=1,finished_at=now(),lease=NULL,expires=NULL,issue=NULL WHERE id=p_id;
 END IF;
 RETURN objects;
END $$;
REVOKE ALL ON FUNCTION public.media_delete_step(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.media_delete_step(uuid,uuid) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
