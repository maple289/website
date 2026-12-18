BEGIN;
-- Keep parameters with the existing, owner-bound staging reservation.
ALTER TABLE streamly_internal.media_upload_reservations
 ADD COLUMN intent jsonb,
 ADD COLUMN phase text CHECK (phase IN ('waiting','accepting','accepted','cancelled','rejected')),
 ADD COLUMN retry_at timestamptz DEFAULT now();
CREATE INDEX pending_media_intents ON streamly_internal.media_upload_reservations(retry_at)
 WHERE phase='waiting';

CREATE FUNCTION public.prepare_media_upload(p_id uuid,p_kind text,p_video uuid,p_options jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE destination jsonb; actor uuid:=auth.uid(); target uuid:=(p_options->>'group_id')::uuid;
BEGIN
 IF jsonb_typeof(p_options) IS DISTINCT FROM 'object' OR octet_length(p_options::text)>4096
 OR coalesce(length(btrim(p_options->>'file_name')),0) NOT BETWEEN 1 AND 255
 OR coalesce(p_options->>'visibility','') NOT IN ('private','public')
 OR coalesce((p_options->>'bytes')::bigint,0)<=0 OR coalesce((p_options->>'preview_bytes')::bigint,-1)<0
 OR (p_kind<>'video' AND (p_options->>'preview_bytes')::bigint>0)
 OR coalesce(p_options->>'digest','') !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid upload parameters'; END IF;
 IF target IS NOT NULL THEN
   IF p_kind='preview' OR p_options->>'visibility'<>'private' OR NOT EXISTS(
     SELECT 1 FROM public.messenger_members m JOIN public.messenger_conversations c ON c.id=m.conversation_id
     WHERE m.conversation_id=target AND m.user_id=actor AND c.kind='group') THEN
     RAISE EXCEPTION 'Group unavailable' USING ERRCODE='42501'; END IF;
 END IF;
 destination:=public.reserve_media_upload(p_id,p_kind,p_video);
 UPDATE streamly_internal.media_upload_reservations SET intent=p_options,phase='waiting'
 WHERE id=p_id AND owner_id=actor AND (intent IS NULL OR (phase='waiting' AND intent=p_options));
 IF NOT FOUND THEN RAISE EXCEPTION 'Upload parameters changed'; END IF;
 RETURN destination;
END $$;

-- Block legacy enqueue calls for new-style reservations, including cancelled ones.
CREATE FUNCTION streamly_internal.guard_media_intent() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF EXISTS(SELECT FROM streamly_internal.media_upload_reservations
   WHERE id=NEW.id AND intent IS NOT NULL AND phase IS DISTINCT FROM 'accepting') THEN
   RAISE EXCEPTION 'Upload has not been accepted'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION streamly_internal.guard_media_intent() FROM PUBLIC,authenticated,anon;
CREATE TRIGGER guard_media_intent BEFORE INSERT ON public.media_upload_jobs
 FOR EACH ROW EXECUTE FUNCTION streamly_internal.guard_media_intent();

CREATE FUNCTION public.cancel_media_intent(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 UPDATE streamly_internal.media_upload_reservations SET phase='cancelled',lease_until=now()
 WHERE id=p_id AND owner_id=auth.uid() AND public.active_account(auth.uid()) AND phase='waiting';
 IF NOT FOUND THEN RAISE EXCEPTION 'Already accepted or unavailable. Check upload status.'; END IF;
END $$;

-- No browser callback or storage trigger. Poll only committed versions. The
-- row lock serializes two worker replicas and cancellation. Roll back both
-- acceptance and job creation on failure, then back off per reservation.
CREATE FUNCTION public.accept_media_intents() RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r streamly_internal.media_upload_reservations; args jsonb; n int:=0;
BEGIN
 FOR r IN SELECT t.* FROM streamly_internal.media_upload_reservations t
   JOIN storage.objects s ON s.bucket_id=t.input_bucket AND s.name=t.input_prefix||'/source'
   WHERE t.phase='waiting' AND t.retry_at<=now() AND s.version IS NOT NULL
     AND (s.metadata->>'size')::bigint=(t.intent->>'bytes')::bigint
     AND ((t.intent->>'preview_bytes')::bigint=0 OR EXISTS (
       SELECT FROM storage.objects p WHERE p.bucket_id=t.input_bucket AND p.name=t.input_prefix||'/preview'
       AND p.version IS NOT NULL AND (p.metadata->>'size')::bigint=(t.intent->>'preview_bytes')::bigint))
   ORDER BY t.retry_at LIMIT 12 FOR UPDATE OF t SKIP LOCKED
 LOOP
   args:=r.intent;
   BEGIN
     UPDATE streamly_internal.media_upload_reservations SET phase='accepting',lease_until=greatest(lease_until,now()+interval '1 day') WHERE id=r.id;
     IF args->>'group_id' IS NOT NULL THEN
       PERFORM public.queue_group_media_upload(r.id,r.owner_id,r.kind,args->>'file_name',(args->>'group_id')::uuid,(args->>'preview_bytes')::bigint>0);
     ELSE
       PERFORM public.queue_media_upload(r.id,r.owner_id,r.kind,args->>'file_name',args->>'visibility',(args->>'preview_bytes')::bigint>0,r.target_video_id);
     END IF;
     UPDATE streamly_internal.media_upload_reservations SET phase='accepted' WHERE id=r.id;
     n:=n+1;
   EXCEPTION WHEN insufficient_privilege OR invalid_parameter_value THEN
     UPDATE streamly_internal.media_upload_reservations SET phase='rejected' WHERE id=r.id;
   WHEN OTHERS THEN
     UPDATE streamly_internal.media_upload_reservations SET retry_at=now()+interval '30 seconds' WHERE id=r.id;
     RAISE LOG 'Media acceptance deferred (%)',SQLSTATE;
   END;
 END LOOP;
 RETURN n;
END $$;

CREATE FUNCTION public.media_intent_status(p_id uuid DEFAULT NULL,p_kind text DEFAULT NULL)
RETURNS SETOF jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('id',r.id,'kind',r.kind,'name',r.intent->>'file_name',
   'digest',r.intent->>'digest','bytes',r.intent->>'bytes','bucket',r.input_bucket,'prefix',r.input_prefix,
   'result',j.result,'error',j.error,'status',CASE
     WHEN r.phase IN ('cancelled','rejected') THEN r.phase
     WHEN j.status='complete' THEN 'ready'
     WHEN j.status='queued' THEN 'received'
     WHEN j.status IS NOT NULL THEN j.status
     WHEN r.phase='accepted' THEN 'unavailable'
     WHEN r.lease_until<=now() THEN 'expired'
     WHEN s.version IS NOT NULL AND (s.metadata->>'size')::bigint=(r.intent->>'bytes')::bigint
      AND ((r.intent->>'preview_bytes')::bigint=0 OR p.version IS NOT NULL AND (p.metadata->>'size')::bigint=(r.intent->>'preview_bytes')::bigint)
      THEN 'received'
     WHEN (r.intent->>'preview_bytes')::bigint>0 AND p.version IS NULL THEN 'missing_preview'
     ELSE 'waiting' END)
 FROM streamly_internal.media_upload_reservations r
 LEFT JOIN public.media_upload_jobs j ON j.id=r.id AND j.owner_id=r.owner_id
 LEFT JOIN storage.objects s ON s.bucket_id=r.input_bucket AND s.name=r.input_prefix||'/source'
 LEFT JOIN storage.objects p ON p.bucket_id=r.input_bucket AND p.name=r.input_prefix||'/preview'
 WHERE r.owner_id=auth.uid() AND public.active_account(auth.uid()) AND r.intent IS NOT NULL
 AND (p_id IS NULL OR r.id=p_id) AND (p_kind IS NULL OR r.kind=p_kind)
 AND (p_id IS NOT NULL OR r.phase='waiting' AND r.lease_until>now() OR j.status IN ('queued','processing')
   OR r.created_at>now()-interval '1 day' AND (r.phase='rejected' OR j.status IN ('complete','error')))
 ORDER BY (r.phase='waiting') DESC,r.created_at DESC LIMIT 100
$$;
REVOKE ALL ON FUNCTION public.accept_media_intents() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.accept_media_intents() TO service_role;
REVOKE ALL ON FUNCTION public.prepare_media_upload(uuid,text,uuid,jsonb),public.media_intent_status(uuid,text),public.cancel_media_intent(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.prepare_media_upload(uuid,text,uuid,jsonb),public.media_intent_status(uuid,text),public.cancel_media_intent(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
