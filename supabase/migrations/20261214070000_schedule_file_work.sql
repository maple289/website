BEGIN;
ALTER TABLE streamly_internal.file_service ADD COLUMN allow_auto boolean NOT NULL DEFAULT false;
CREATE FUNCTION public.file_service_tick(p_cleanup boolean,p_auto boolean,p_zone text DEFAULT 'UTC')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE svc streamly_internal.file_service; actor uuid; last_scan timestamptz; latest streamly_internal.file_work; today timestamp;
BEGIN
 today:=now() AT TIME ZONE p_zone;
 UPDATE streamly_internal.file_service SET heartbeat=now(),cleanup_enabled=p_cleanup,allow_auto=p_cleanup AND p_auto,
   auto_clean=auto_clean AND p_cleanup AND p_auto,zone=p_zone WHERE singleton RETURNING * INTO svc;
 IF EXISTS(SELECT FROM streamly_internal.file_work WHERE kind IN ('scan','cleanup') AND finished_at IS NULL AND state NOT IN ('review','partial','failed')) THEN RETURN; END IF;
 SELECT id INTO actor FROM public.profiles WHERE role='admin' AND public.active_account(id) ORDER BY id LIMIT 1;
 IF actor IS NULL THEN RETURN; END IF;
 SELECT * INTO latest FROM streamly_internal.file_work WHERE kind='scan' ORDER BY created_at DESC LIMIT 1;
 last_scan:=latest.created_at;
 IF svc.scheduled AND date_part('hour',today)>=svc.scan_hour AND (last_scan IS NULL OR (last_scan AT TIME ZONE p_zone)::date+svc.interval_days<=today::date) THEN
   INSERT INTO streamly_internal.file_work(id,owner_id,kind) VALUES(gen_random_uuid(),actor,'scan');
 ELSIF svc.auto_clean AND latest.state='completed' AND (latest.detail->>'eligible')::int>0
    AND latest.finished_at>now()-interval '30 minutes'
    AND NOT EXISTS(SELECT FROM streamly_internal.file_work WHERE kind='cleanup' AND receipt=latest.id)
    AND (latest.detail->>'grace')::int>=svc.grace_days THEN
   PERFORM streamly_internal.enqueue_cleanup(actor,jsonb_build_object('id',gen_random_uuid(),'scan',latest.id,
      'all',true,'count',latest.detail->'eligible','bytes',latest.detail->'estimate'));
 END IF;
END $$;
CREATE FUNCTION public.configure_receipt_automation(p_enabled boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() OR NOT public.active_account(auth.uid()) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 UPDATE streamly_internal.file_service SET auto_clean=p_enabled WHERE singleton AND (NOT p_enabled OR allow_auto AND cleanup_enabled);
 IF NOT FOUND THEN RAISE EXCEPTION 'Automation disabled' USING ERRCODE='42501'; END IF;
END $$;
-- Never accept a new asynchronous user job into an unprovisioned install.
CREATE FUNCTION streamly_internal.require_file_worker() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.kind IN ('copy','move','restore','delete') AND NOT EXISTS(
 SELECT FROM streamly_internal.file_service WHERE heartbeat>now()-interval '3 minutes') THEN
   RAISE EXCEPTION 'Worker unavailable' USING ERRCODE='55000'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER require_file_worker BEFORE INSERT ON streamly_internal.file_work FOR EACH ROW EXECUTE FUNCTION streamly_internal.require_file_worker();
REVOKE ALL ON FUNCTION streamly_internal.require_file_worker(),public.file_service_tick(boolean,boolean,text),public.configure_receipt_automation(boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.file_service_tick(boolean,boolean,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.configure_receipt_automation(boolean) TO authenticated;
COMMIT;
