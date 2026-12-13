-- Application-facing requests use the authenticated actor. Workers receive
-- only server-resolved identities. No background execution of old plans.
BEGIN;
CREATE TABLE streamly_internal.file_work (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('copy','move','restore','trash','delete','scan','cleanup')),
 source text, destination text, receipt uuid, created_at timestamptz NOT NULL DEFAULT now(),
 state text NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','running','interrupted','recovering','completed','partial','failed','cancelling','cancelled','review')),
 updated_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
 attempts integer NOT NULL DEFAULT 0, retries int NOT NULL DEFAULT 0,
 due timestamptz NOT NULL DEFAULT now(), lease uuid, expires timestamptz,
 issue text, total int NOT NULL DEFAULT 0, done int NOT NULL DEFAULT 0, bytes bigint NOT NULL DEFAULT 0,
 detail jsonb NOT NULL DEFAULT '{}', ref text UNIQUE NOT NULL DEFAULT upper(left(replace(gen_random_uuid()::text,'-',''),16))
);
CREATE INDEX file_work_owner ON streamly_internal.file_work(owner_id,created_at DESC);
CREATE INDEX file_work_due ON streamly_internal.file_work(due) WHERE finished_at IS NULL;
CREATE UNIQUE INDEX one_infrastructure_job ON streamly_internal.file_work((true))
 WHERE kind IN ('scan','cleanup') AND finished_at IS NULL AND state NOT IN ('failed','review','partial');
CREATE TABLE streamly_internal.file_work_events (
 job uuid REFERENCES streamly_internal.file_work ON DELETE CASCADE, at timestamptz DEFAULT clock_timestamp(),
 state text NOT NULL, code text, attempt integer, http_status integer
);
CREATE INDEX file_work_events_job ON streamly_internal.file_work_events(job,at);
CREATE TABLE streamly_internal.file_service (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), heartbeat timestamptz,
 recover boolean NOT NULL DEFAULT true, scheduled boolean NOT NULL DEFAULT true, interval_days integer NOT NULL DEFAULT 1 CHECK(interval_days BETWEEN 1 AND 90),
 scan_hour int NOT NULL DEFAULT 3 CHECK(scan_hour BETWEEN 0 AND 23),
 zone text NOT NULL DEFAULT 'UTC', grace_days int NOT NULL DEFAULT 7 CHECK(grace_days BETWEEN 1 AND 365),
 notify boolean NOT NULL DEFAULT true, auto_clean boolean NOT NULL DEFAULT false
);
INSERT INTO streamly_internal.file_service DEFAULT VALUES;
REVOKE ALL ON streamly_internal.file_work,streamly_internal.file_work_events,streamly_internal.file_service FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION streamly_internal.work_event() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF TG_OP='INSERT' OR NEW.state IS DISTINCT FROM OLD.state THEN
   INSERT INTO streamly_internal.file_work_events(job,state,code,attempt) VALUES(NEW.id,NEW.state,NEW.issue,NEW.attempts);
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER record_work AFTER INSERT OR UPDATE ON streamly_internal.file_work FOR EACH ROW EXECUTE FUNCTION streamly_internal.work_event();

CREATE FUNCTION streamly_internal.path_overlap(a text,b text) RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
 SELECT a=b OR starts_with(a,b||'/') OR starts_with(b,a||'/')
$$;
CREATE FUNCTION streamly_internal.check_work_paths(actor uuid,src text,dst text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(actor::text,176));
 IF EXISTS(SELECT FROM streamly_internal.file_work j WHERE j.owner_id=actor AND j.finished_at IS NULL AND
  (streamly_internal.path_overlap(j.source,src) OR streamly_internal.path_overlap(j.destination,src)
   OR streamly_internal.path_overlap(j.source,dst) OR streamly_internal.path_overlap(j.destination,dst)
   OR streamly_internal.path_overlap(j.detail->>'preserve',src) OR streamly_internal.path_overlap(j.detail->>'preserve',dst))) THEN
   RAISE EXCEPTION 'File operation in progress' USING ERRCODE='55P03';
 END IF;
END $$;
-- Serialize user writes with acceptance, including writes from older clients.
CREATE FUNCTION streamly_internal.work_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE previous text; following text;
BEGIN
 IF current_setting('role',true) IN ('anon','authenticated') THEN
   IF TG_TABLE_NAME='file_operation_receipts' THEN
     IF EXISTS(SELECT FROM streamly_internal.file_work WHERE id=OLD.id AND finished_at IS NULL) THEN
       RAISE EXCEPTION 'Server-managed transfer' USING ERRCODE='55P03';
     END IF;
   ELSE
     IF TG_TABLE_NAME='objects' THEN
       IF TG_OP<>'INSERT' THEN previous:=CASE OLD.bucket_id WHEN 'users' THEN streamly_internal.file_virtual_path(OLD.name) WHEN 'user-files' THEN OLD.name END; END IF;
       IF TG_OP<>'DELETE' THEN following:=CASE NEW.bucket_id WHEN 'users' THEN streamly_internal.file_virtual_path(NEW.name) WHEN 'user-files' THEN NEW.name END; END IF;
     ELSE
       IF TG_OP<>'INSERT' THEN previous:=OLD.object_path; END IF;
       IF TG_OP<>'DELETE' THEN following:=NEW.object_path; END IF;
     END IF;
     IF previous IS NOT NULL OR following IS NOT NULL THEN PERFORM streamly_internal.check_work_paths(auth.uid(),previous,following); END IF;
   END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END $$;
CREATE TRIGGER file_work_guard BEFORE INSERT OR UPDATE OR DELETE ON storage.objects FOR EACH ROW EXECUTE FUNCTION streamly_internal.work_guard();
CREATE TRIGGER file_work_guard BEFORE INSERT OR UPDATE OR DELETE ON public.user_file_metadata FOR EACH ROW EXECUTE FUNCTION streamly_internal.work_guard();
CREATE TRIGGER file_work_guard BEFORE UPDATE ON public.file_operation_receipts FOR EACH ROW EXECUTE FUNCTION streamly_internal.work_guard();

CREATE FUNCTION public.file_work_history(p_admin boolean DEFAULT false,p_offset integer DEFAULT 0,p_id uuid DEFAULT NULL)
RETURNS SETOF jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.active_account(auth.uid()) OR (p_admin AND NOT public.is_admin()) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT jsonb_build_object('id',j.id,'kind',j.kind,'state',j.state,'reference',j.ref,
 'source',CASE WHEN NOT p_admin THEN substring(j.source FROM 38) END,'destination',CASE WHEN NOT p_admin THEN substring(j.destination FROM 38) END,
 'total',j.total,'done',j.done,'bytes',j.bytes,'created',j.created_at,'finished',j.finished_at,'updated',j.updated_at,
 'code',j.issue,'folder',j.detail->'folder','cleanup',CASE WHEN p_admin AND j.kind='cleanup' THEN j.detail END,'attempts',j.attempts,'retries',j.retries,'events',CASE WHEN p_admin AND p_id IS NOT NULL THEN
 (SELECT jsonb_agg(to_jsonb(e)-'job' ORDER BY e.at) FROM streamly_internal.file_work_events e WHERE e.job=j.id) END)
 FROM streamly_internal.file_work j WHERE (p_admin OR j.owner_id=auth.uid() AND j.kind NOT IN ('scan','cleanup'))
 AND (p_id IS NULL OR j.id=p_id) ORDER BY j.created_at DESC,j.id LIMIT 50 OFFSET greatest(p_offset,0);
END $$;
CREATE FUNCTION public.file_work_control(p_id uuid,p_action text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work;
BEGIN
 SELECT * INTO j FROM streamly_internal.file_work WHERE id=p_id AND owner_id=auth.uid() AND kind NOT IN ('scan','cleanup') FOR UPDATE;
 IF NOT FOUND OR NOT public.active_account(auth.uid()) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 IF p_action='retry' AND j.state IN ('failed','partial','interrupted','review') THEN
   UPDATE streamly_internal.file_work SET state='queued',retries=0,due=now(),issue=NULL,updated_at=now() WHERE id=p_id;
 ELSIF p_action='cancel' AND j.kind IN ('move','restore','copy') AND j.finished_at IS NULL THEN
   UPDATE streamly_internal.file_work SET state='cancelling',due=now(),updated_at=now() WHERE id=p_id;
 ELSE RAISE EXCEPTION 'Operation changed' USING ERRCODE='40001'; END IF;
END $$;
CREATE FUNCTION public.claim_file_work() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work; auto boolean;
BEGIN
 UPDATE streamly_internal.file_service SET heartbeat=clock_timestamp() WHERE singleton RETURNING recover INTO auto;
 SELECT * INTO j FROM streamly_internal.file_work WHERE finished_at IS NULL AND due<=now()
   AND (expires IS NULL OR expires<now()) AND (state IN ('queued','cancelling') OR (auto AND state IN ('running','recovering','interrupted')))
 ORDER BY due,created_at FOR UPDATE SKIP LOCKED LIMIT 1;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF j.state='cancelling' THEN
   UPDATE public.file_operation_receipts SET cancelled_at=now() WHERE id=j.id AND owner_id=j.owner_id AND completed_at IS NULL;
   UPDATE streamly_internal.file_work SET state='cancelled',updated_at=now(),finished_at=now(),lease=NULL,expires=NULL WHERE id=j.id;
   RETURN NULL;
 END IF;
 IF j.retries>=5 OR (j.kind NOT IN ('scan','cleanup') AND NOT public.active_account(j.owner_id)) THEN
   UPDATE streamly_internal.file_work SET state='review',issue='review',updated_at=now(),lease=NULL,expires=NULL WHERE id=j.id;
   RETURN NULL;
 END IF;
 UPDATE streamly_internal.file_work SET state=CASE WHEN attempts=0 THEN 'running' ELSE 'recovering' END,
   attempts=attempts+1,retries=retries+1,updated_at=now(),expires=now()+interval '5 minutes',lease=gen_random_uuid()
 WHERE id=j.id RETURNING * INTO j;
 RETURN to_jsonb(j)-'detail';
END $$;
CREATE FUNCTION streamly_internal.lock_work(p_id uuid,p_lease uuid) RETURNS streamly_internal.file_work
LANGUAGE plpgsql SET search_path='' AS $$
DECLARE j streamly_internal.file_work;
BEGIN
 UPDATE streamly_internal.file_work SET expires=clock_timestamp()+interval '5 minutes', updated_at=clock_timestamp()
 WHERE id=p_id AND lease=p_lease AND expires>clock_timestamp() AND state IN ('running','recovering') RETURNING * INTO j;
 IF NOT FOUND THEN RAISE EXCEPTION 'Claim no longer active' USING ERRCODE='40001'; END IF;
 UPDATE streamly_internal.file_service SET heartbeat=now() WHERE singleton AND heartbeat<now()-interval '30 seconds';
 IF j.kind NOT IN ('scan','cleanup') AND NOT public.active_account(j.owner_id) THEN RAISE EXCEPTION 'Account inactive' USING ERRCODE='42501'; END IF;
 PERFORM set_config('request.jwt.claim.sub',j.owner_id::text,true);
 RETURN j;
END $$;
CREATE FUNCTION public.file_work_event(p_id uuid,p_lease uuid,p_issue text DEFAULT NULL,p_http int DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j streamly_internal.file_work;
BEGIN
 j:=streamly_internal.lock_work(p_id,p_lease);
 IF p_issue IS NULL THEN RETURN; END IF;
 IF p_issue NOT IN ('space','access','unavailable','timeout','review','conflict','interrupted','unknown') THEN p_issue:='unknown'; END IF;
 UPDATE streamly_internal.file_work SET issue=p_issue,
 state=CASE WHEN p_issue IN ('review','access','conflict') THEN 'review' WHEN retries>=5 THEN CASE WHEN done>0 THEN 'partial' ELSE 'failed' END ELSE 'interrupted' END,
 lease=NULL,expires=NULL,due=now()+make_interval(secs=>least(900,5*power(2,j.retries)::int)) WHERE id=p_id;
 UPDATE streamly_internal.file_work_events SET http_status=p_http WHERE job=j.id AND attempt=j.attempts AND code=p_issue;
END $$;
REVOKE ALL ON FUNCTION streamly_internal.work_event(),streamly_internal.path_overlap(text,text),streamly_internal.check_work_paths(uuid,text,text),streamly_internal.work_guard(),streamly_internal.lock_work(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.claim_file_work(), public.file_work_event(uuid,uuid,text,int) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_file_work(),public.file_work_event(uuid,uuid,text,int) TO service_role;
REVOKE ALL ON FUNCTION public.file_work_history(boolean,int,uuid),public.file_work_control(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.file_work_history(boolean,int,uuid),public.file_work_control(uuid,text) TO authenticated;
COMMIT;
