BEGIN;
-- Keep the installed owner, job, staging and retained-version rules. Exclude
-- keys bound to another live media record, even under a legacy video prefix.
ALTER FUNCTION public.video_deletion_objects(uuid,uuid) SET SCHEMA streamly_internal;
REVOKE ALL ON FUNCTION streamly_internal.video_deletion_objects(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.video_deletion_objects(p_id uuid,p_owner uuid)
RETURNS TABLE(bucket_id text,name text) LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT o.bucket_id,o.name FROM streamly_internal.video_deletion_objects(p_id,p_owner) o
 WHERE NOT EXISTS (
   SELECT 1 FROM streamly_internal.library_media_objects m
   WHERE m.bucket_id=o.bucket_id AND m.object_path=o.name
     AND (m.resource_type,m.resource_id) IS DISTINCT FROM ('video'::text,p_id)
 );
$$;
REVOKE ALL ON FUNCTION public.video_deletion_objects(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.video_deletion_objects(uuid,uuid) TO service_role;

ALTER FUNCTION public.photo_deletion_objects(uuid,uuid) SET SCHEMA streamly_internal;
REVOKE ALL ON FUNCTION streamly_internal.photo_deletion_objects(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.photo_deletion_objects(p_id uuid,p_owner uuid)
RETURNS TABLE(bucket_id text,name text) LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT o.bucket_id,o.name FROM streamly_internal.photo_deletion_objects(p_id,p_owner) o
 WHERE NOT EXISTS (
   SELECT 1 FROM streamly_internal.library_media_objects m
   WHERE m.bucket_id=o.bucket_id AND m.object_path=o.name
     AND (m.resource_type,m.resource_id) IS DISTINCT FROM ('photo'::text,p_id)
 );
$$;
REVOKE ALL ON FUNCTION public.photo_deletion_objects(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.photo_deletion_objects(uuid,uuid) TO service_role;
-- Same payload basis as My Statistics. An estimate excludes previews,
-- conversion scratch, and keys retained by any other active media row.
CREATE FUNCTION public.selected_media_storage(p_items jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); result jsonb;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) THEN RAISE EXCEPTION 'Please sign in'; END IF;
 IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 500
   THEN RAISE EXCEPTION 'Choose 1 to 500 items'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_to_recordset(p_items) r(kind text,id uuid)
     WHERE NOT EXISTS(SELECT 1 FROM public.photos WHERE r.kind='photo' AND id=r.id AND owner_id=actor)
       AND NOT EXISTS(SELECT 1 FROM public.videos WHERE r.kind='video' AND id=r.id AND owner_id=actor))
   THEN RAISE EXCEPTION 'Select only your own media' USING ERRCODE='42501'; END IF;
 WITH selected AS (SELECT * FROM jsonb_to_recordset(p_items) r(kind text,id uuid)),
 eligible AS (
   SELECT DISTINCT m.bucket_id,m.object_path
   FROM streamly_internal.library_media_objects m JOIN selected s ON s.kind=m.resource_type AND s.id=m.resource_id
   WHERE m.owner_id=actor AND m.media_role IN ('original','final')
   AND NOT EXISTS(SELECT 1 FROM streamly_internal.library_media_objects related
     WHERE related.bucket_id=m.bucket_id AND related.object_path=m.object_path
     AND NOT EXISTS(SELECT 1 FROM selected x WHERE x.id=related.resource_id AND x.kind=related.resource_type))
 )
 SELECT jsonb_build_object('usage',(SELECT coalesce(sum(bytes),0) FROM public.analytics_personal_storage WHERE owner_id=actor),
   'estimate',coalesce(sum(greatest(0,(o.metadata->>'size')::bigint)),0)) INTO result
 FROM eligible e JOIN storage.objects o ON o.bucket_id=e.bucket_id AND o.name=e.object_path;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.selected_media_storage(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.selected_media_storage(jsonb) TO authenticated;
COMMIT;
