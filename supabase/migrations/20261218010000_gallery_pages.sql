BEGIN;
-- Every read still passes table RLS. Never join album_items on a public request.
CREATE INDEX IF NOT EXISTS gallery_videos_chrono ON public.videos(created_at,id);
CREATE INDEX IF NOT EXISTS gallery_photos_chrono ON public.photos(created_at,id);
CREATE INDEX IF NOT EXISTS gallery_videos_owner ON public.videos(owner_id,created_at,id);
CREATE INDEX IF NOT EXISTS gallery_photos_owner ON public.photos(owner_id,created_at,id);

CREATE FUNCTION public.gallery_page(p_kind text,p_scope text,p_group uuid,p_search text,
 p_visibility text,p_album text,p_sort text,p_after jsonb,p_counts boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE
 uid uuid := auth.uid();
 shared uuid[];
 relation text;
 cols text := 'id,owner_id,file_name,created_at,visibility,file_size,storage_bucket,preview_path';
 scope_filter text;
 organized text;
 ordering text;
 seek text;
 statement text;
 result jsonb;
BEGIN
 IF p_kind='video' THEN
   relation:='public.videos';
   cols:=cols||',preview_bucket,preview_url,processing_status,processing_error,duration_seconds,processed_file_size';
 ELSIF p_kind='photo' THEN
   relation:='public.photos';
   cols:=cols||',thumbnail_path,storage_path,width,height,mime_type';
 ELSE RAISE EXCEPTION 'Invalid media type'; END IF;
 IF p_scope='public' THEN scope_filter:='m.visibility=''public''';
 ELSIF p_scope='group' AND uid IS NOT NULL THEN
   shared:=public.group_media_ids(p_kind,p_group);
   scope_filter:='m.id=ANY($2)';
 ELSIF p_scope='library' AND uid IS NOT NULL THEN
   shared:=public.shared_media_ids(p_kind);
   scope_filter:='(m.owner_id=$1 OR m.id=ANY($2))';
 ELSE RAISE EXCEPTION 'Gallery unavailable' USING ERRCODE='42501'; END IF;
 IF p_scope='library' THEN
   organized:=format('EXISTS(SELECT 1 FROM public.album_items i JOIN public.media_albums a ON a.id=i.album_id
     WHERE a.owner_id=$1 AND i.%I=m.id)',p_kind||'_id');
 ELSE
   IF p_counts OR p_album IS DISTINCT FROM 'all' THEN RAISE EXCEPTION 'Invalid gallery filters'; END IF;
 END IF;
 -- Dynamic fragments are constants. Search, IDs and cursor values are bound parameters.
 scope_filter:=scope_filter||' AND ($3='''' OR strpos(lower(m.file_name),lower($3))>0)';
 IF p_counts THEN
   statement:=format('WITH base AS MATERIALIZED (
     SELECT visibility,owner_id=$1 owned,%s organized FROM %s m WHERE %s)
     SELECT coalesce(jsonb_object_agg(visibility,totals),''{}''::jsonb) FROM (
       SELECT visibility,jsonb_build_object(''all'',count(*),''in'',count(*) FILTER(WHERE owned AND organized),
         ''none'',count(*) FILTER(WHERE owned AND NOT organized)) totals
       FROM base GROUP BY visibility) counts',organized,relation,scope_filter);
 ELSE
   IF p_album='in' THEN scope_filter:=scope_filter||' AND m.owner_id=$1 AND '||organized;
   ELSIF p_album='none' THEN scope_filter:=scope_filter||' AND m.owner_id=$1 AND NOT '||organized;
   ELSIF p_album IS DISTINCT FROM 'all' THEN RAISE EXCEPTION 'Invalid membership'; END IF;
   IF p_sort='name' THEN
     ordering:='lower(file_name),created_at DESC,id DESC';
     seek:='(lower(file_name)>lower($5->>''file_name'') OR (lower(file_name)=lower($5->>''file_name'') AND
       (created_at,id)<(($5->>''created_at'')::timestamptz,($5->>''id'')::uuid)))';
   ELSIF p_sort='oldest' THEN
     ordering:='created_at,id';
     seek:='(created_at,id)>(($5->>''created_at'')::timestamptz,($5->>''id'')::uuid)';
   ELSIF p_sort='newest' THEN
     ordering:='created_at DESC,id DESC';
     seek:='(created_at,id)<(($5->>''created_at'')::timestamptz,($5->>''id'')::uuid)';
   ELSE RAISE EXCEPTION 'Invalid sort'; END IF;
   statement:=format('SELECT coalesce(jsonb_agg(page),''[]''::jsonb) FROM (
     SELECT %s FROM %s m WHERE %s AND ($4=''all'' OR visibility::text=$4)
     AND ($5 IS NULL OR %s) ORDER BY %s LIMIT 31) page',cols,relation,scope_filter,seek,ordering);
 END IF;
 EXECUTE statement INTO result USING uid,shared,coalesce(trim(p_search),''),p_visibility,p_after;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.gallery_page(text,text,uuid,text,text,text,text,jsonb,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gallery_page(text,text,uuid,text,text,text,text,jsonb,boolean) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
