BEGIN;
CREATE TABLE streamly_internal.cleanup_attempts (
 job uuid REFERENCES streamly_internal.file_work, finding uuid REFERENCES streamly_internal.integrity_findings,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','checking','skipped','removed')),
 updated_at timestamptz DEFAULT now(), recovered bigint NOT NULL DEFAULT 0, PRIMARY KEY(job,finding)
);
REVOKE ALL ON streamly_internal.cleanup_attempts FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION streamly_internal.enqueue_cleanup(actor uuid,params jsonb) RETURNS uuid
LANGUAGE plpgsql SET search_path='' AS $$
DECLARE ticket uuid:=(params->>'id')::uuid; snapshot uuid:=(params->>'scan')::uuid; svc streamly_internal.file_service;
BEGIN
 SELECT * INTO svc FROM streamly_internal.file_service FOR UPDATE;
 IF NOT svc.cleanup_enabled OR svc.heartbeat IS NULL OR svc.heartbeat<now()-interval '3 minutes' THEN
   RAISE EXCEPTION 'Cleanup disabled' USING ERRCODE='42501'; END IF;
 IF EXISTS(SELECT FROM streamly_internal.file_work WHERE id=ticket AND kind='cleanup' AND owner_id=actor) THEN RETURN ticket; END IF;
 IF snapshot IS DISTINCT FROM (SELECT id FROM streamly_internal.file_work WHERE kind='scan' AND state='completed' ORDER BY finished_at DESC LIMIT 1)
  OR snapshot IS NULL THEN RAISE EXCEPTION 'Refresh scan' USING ERRCODE='40001'; END IF;
 INSERT INTO streamly_internal.file_work(id,owner_id,kind,receipt,detail) VALUES(ticket,actor,'cleanup',snapshot,'{"recovered":0}');
 INSERT INTO streamly_internal.cleanup_attempts(job,finding)
 SELECT ticket,f.id FROM streamly_internal.integrity_findings f WHERE f.scan=snapshot AND f.eligible AND f.category='orphan'
 AND f.removed_at IS NULL AND first_seen<=now()-make_interval(days=>svc.grace_days)
 AND ((params->>'all')::boolean OR params->'ids' ? f.id::text);
 UPDATE streamly_internal.file_work SET (total,bytes)=(
   SELECT count(*),coalesce(sum(f.bytes),0) FROM streamly_internal.cleanup_attempts a JOIN streamly_internal.integrity_findings f ON a.finding=f.id
   WHERE a.job=ticket) WHERE id=ticket;
 IF NOT EXISTS(SELECT FROM streamly_internal.file_work WHERE id=ticket AND total>0 AND total=(params->>'count')::int AND bytes=(params->>'bytes')::bigint)
 THEN RAISE EXCEPTION 'Selection changed' USING ERRCODE='40001'; END IF;
 RETURN ticket;
END $$;
CREATE FUNCTION public.cleanup_verified_receipts(p_params jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() OR NOT public.active_account(auth.uid()) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN streamly_internal.enqueue_cleanup(auth.uid(),p_params);
END $$;
CREATE FUNCTION public.cleanup_step(p_id uuid,p_lease uuid,p_finding uuid DEFAULT NULL,p_removed boolean DEFAULT false,p_recovered bigint DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; f streamly_internal.integrity_findings; svc streamly_internal.file_service; proof jsonb; skipped int;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 SELECT * INTO svc FROM streamly_internal.file_service;
 IF j.kind<>'cleanup' OR NOT svc.cleanup_enabled OR NOT public.is_admin() THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 IF p_finding IS NOT NULL THEN
   UPDATE streamly_internal.cleanup_attempts SET status=CASE WHEN p_removed THEN 'removed' ELSE 'skipped' END,
    updated_at=now(),recovered=CASE WHEN p_removed THEN greatest(0,p_recovered) ELSE 0 END
    WHERE job=j.id AND finding=p_finding AND status='checking';
   IF NOT FOUND THEN RAISE EXCEPTION 'Invalid checkpoint'; END IF;
   IF p_removed THEN UPDATE streamly_internal.integrity_findings SET removed_at=now() WHERE id=p_finding; END IF;
   UPDATE streamly_internal.file_work SET done=done+1,
     detail=jsonb_build_object('recovered',(detail->>'recovered')::bigint+CASE WHEN p_removed THEN greatest(0,p_recovered) ELSE 0 END)
     WHERE id=j.id;
 END IF;
 SELECT b.* INTO f FROM streamly_internal.cleanup_attempts a JOIN streamly_internal.integrity_findings b ON b.id=a.finding
 WHERE a.job=j.id AND a.status IN ('pending','checking') ORDER BY a.finding LIMIT 1;
 IF NOT FOUND THEN
   SELECT count(*) INTO skipped FROM streamly_internal.cleanup_attempts WHERE job=j.id AND status='skipped';
   UPDATE streamly_internal.file_work SET state=CASE WHEN skipped>0 THEN 'partial' ELSE 'completed' END,
    issue=CASE WHEN skipped>0 THEN 'review' END,finished_at=now(),lease=NULL,expires=NULL,detail=detail||jsonb_build_object('skipped',skipped)
    WHERE id=j.id;
   RETURN NULL;
 END IF;
 UPDATE streamly_internal.cleanup_attempts SET status='checking',updated_at=now() WHERE job=j.id AND finding=f.id;
 proof:=streamly_internal.receipt_proof(f.evidence);
 IF f.scan<>j.receipt OR NOT f.eligible OR f.category<>'orphan' OR f.removed_at IS NOT NULL OR
    f.first_seen>now()-make_interval(days=>svc.grace_days) OR proof IS NULL OR NOT f.evidence @> proof THEN
   RETURN jsonb_build_object('id',f.id,'skip',true);
 END IF;
 RETURN jsonb_build_object('id',f.id,'evidence',f.evidence-'object_id'-'reference'-'receipt');
END $$;
REVOKE ALL ON FUNCTION streamly_internal.enqueue_cleanup(uuid,jsonb),public.cleanup_verified_receipts(jsonb),public.cleanup_step(uuid,uuid,uuid,boolean,bigint) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.cleanup_verified_receipts(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_step(uuid,uuid,uuid,boolean,bigint) TO service_role;
COMMIT;
