BEGIN;
ALTER TABLE streamly_internal.file_service ADD COLUMN cleanup_enabled boolean NOT NULL DEFAULT false;
CREATE FUNCTION public.integrity_console(p_action text,p_params jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); svc streamly_internal.file_service; scan_id uuid; count_jobs int;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) OR NOT public.is_admin() THEN
   RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 SELECT * INTO svc FROM streamly_internal.file_service;
 IF p_action='scan' THEN
   INSERT INTO streamly_internal.file_work(id,owner_id,kind) VALUES(gen_random_uuid(),actor,'scan') RETURNING id INTO scan_id;
   RETURN to_jsonb(scan_id);
 ELSIF p_action='recover' THEN
   UPDATE streamly_internal.file_work SET due=now(),state='queued',retries=0,updated_at=now()
    WHERE p_params->'ids' ? id::text AND finished_at IS NULL AND kind IN ('delete','move','copy','restore') AND receipt IS NOT NULL
    AND (state IN ('interrupted','failed','partial') OR state IN ('running','recovering') AND expires<now())
    AND public.active_account(owner_id);
   GET DIAGNOSTICS count_jobs=ROW_COUNT;
   RETURN to_jsonb(count_jobs);
 ELSIF p_action='settings' THEN
   UPDATE streamly_internal.file_service SET scheduled=(p_params->>'scheduled')::boolean,
     interval_days=(p_params->>'interval_days')::int,scan_hour=(p_params->>'scan_hour')::int,
     recover=(p_params->>'recover')::boolean,grace_days=(p_params->>'grace_days')::int,
     notify=(p_params->>'notify')::boolean WHERE singleton;
   RETURN 'true';
 ELSIF p_action='report' THEN
   RETURN (SELECT coalesce(jsonb_agg(to_jsonb(row)),'[]') FROM (
     SELECT f.id,f.category,f.location,f.bytes,f.first_seen,f.eligible AND f.removed_at IS NULL AS eligible,f.removed_at,
       f.evidence-'sha256'-'device'-'inode'-'key'-'name'-'location' AS evidence
     FROM streamly_internal.integrity_findings f JOIN streamly_internal.file_work j ON j.id=f.scan
     WHERE f.scan=(p_params->>'scan')::uuid AND j.state='completed'
     ORDER BY f.eligible DESC,f.id LIMIT 50 OFFSET greatest(0,(p_params->>'offset')::int)
   ) row);
 ELSIF p_action='status' THEN
   RETURN jsonb_build_object('service',to_jsonb(svc),'online',coalesce(svc.heartbeat>now()-interval '3 minutes',false),
    'active',(SELECT kind||' · '||state FROM streamly_internal.file_work WHERE kind IN ('scan','cleanup')
      AND finished_at IS NULL AND state NOT IN ('review','failed','partial') LIMIT 1),
    'scans',(SELECT coalesce(jsonb_agg(to_jsonb(q)),'[]') FROM (
      SELECT id,finished_at AS at,ceil(extract(epoch FROM finished_at-created_at)) AS seconds,detail||(
        SELECT jsonb_build_object('eligible',count(*),'estimate',coalesce(sum(bytes),0))
        FROM streamly_internal.integrity_findings f WHERE f.scan=w.id AND f.eligible AND f.removed_at IS NULL) AS totals
      FROM streamly_internal.file_work w WHERE kind='scan' AND state='completed' ORDER BY finished_at DESC LIMIT 30) q),
    'recoverable',(SELECT coalesce(jsonb_agg(id),'[]') FROM (SELECT id FROM streamly_internal.file_work
     WHERE finished_at IS NULL AND kind IN ('delete','move','copy','restore') AND receipt IS NOT NULL
       AND (state IN ('interrupted','failed','partial') OR state IN ('running','recovering') AND expires<now())
       AND public.active_account(owner_id) ORDER BY created_at LIMIT 100) pending),
    'deletions',(SELECT count(*) FROM streamly_internal.file_deletions WHERE completed_at IS NULL),
    'copies',(SELECT count(*) FROM public.file_operation_receipts WHERE started_at IS NOT NULL AND completed_at IS NULL AND cancelled_at IS NULL AND (plan->>'copy')::boolean),
    'moves',(SELECT count(*) FROM public.file_operation_receipts WHERE started_at IS NOT NULL AND completed_at IS NULL AND cancelled_at IS NULL AND NOT (plan->>'copy')::boolean),
    'recovered',(SELECT coalesce(sum((detail->>'recovered')::bigint),0) FROM streamly_internal.file_work WHERE kind='cleanup'));
 ELSE RAISE EXCEPTION 'Invalid action'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.integrity_console(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.integrity_console(text,jsonb) TO authenticated;
COMMIT;
