BEGIN;
-- One atomic operation. The existing owner RPC takes the row lock and computes
-- the revision, so a concurrent single-item save cannot lose a grant.
CREATE FUNCTION public.bulk_media(p_items jsonb,p_action text,p_data jsonb DEFAULT '{}') RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE entry jsonb; kind text; target uuid; state jsonb; people jsonb; groups jsonb; changed integer:=0;
BEGIN
 IF auth.uid() IS NULL OR NOT public.active_account(auth.uid()) THEN RAISE EXCEPTION 'Sign in again'; END IF;
 IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 500
   THEN RAISE EXCEPTION 'Choose 1 to 500 items'; END IF;
 IF p_action='share' AND (jsonb_typeof(p_data->'users') IS DISTINCT FROM 'array' OR jsonb_typeof(p_data->'groups') IS DISTINCT FROM 'array'
    OR jsonb_array_length(p_data->'users')+jsonb_array_length(p_data->'groups') NOT BETWEEN 1 AND 200)
   THEN RAISE EXCEPTION 'Choose 1 to 200 recipients'; END IF;
 FOR entry IN SELECT DISTINCT value FROM jsonb_array_elements(p_items) ORDER BY value LOOP
   kind:=entry->>'kind'; target:=(entry->>'id')::uuid;
   state:=public.media_sharing_rpc(kind,target,'get');
   IF kind='video' AND NOT EXISTS(SELECT 1 FROM public.videos WHERE id=target AND processing_status='ready')
     THEN RAISE EXCEPTION 'Video is not ready'; END IF;
   IF p_action='share' THEN
     SELECT coalesce(jsonb_agg(DISTINCT id),'[]') INTO people FROM (
       SELECT value->'id' AS id FROM jsonb_array_elements(state->'users') UNION ALL
       SELECT value FROM jsonb_array_elements(p_data->'users')) merged;
     SELECT coalesce(jsonb_agg(DISTINCT value),'[]') INTO groups FROM jsonb_array_elements((state->'selected_groups')||(p_data->'groups'));
     PERFORM public.media_sharing_rpc(kind,target,'save',state||jsonb_build_object('users',people,'groups',groups));
   ELSIF p_action IN ('public','private') THEN
     IF state->>'visibility' IS DISTINCT FROM entry->>'visibility' THEN RAISE EXCEPTION 'Visibility changed. Refresh and try again.'; END IF;
     IF kind='video' THEN UPDATE public.videos SET visibility=p_action WHERE id=target;
     ELSE UPDATE public.photos SET visibility=p_action WHERE id=target; END IF;
   ELSE RAISE EXCEPTION 'Unknown media action'; END IF;
   changed:=changed+1;
 END LOOP;
 RETURN changed;
END $$;
REVOKE ALL ON FUNCTION public.bulk_media(jsonb,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.bulk_media(jsonb,text,jsonb) TO authenticated;
COMMIT;
