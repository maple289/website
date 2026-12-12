BEGIN;
CREATE TABLE public.media_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (length(description)<=2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  revision uuid NOT NULL DEFAULT gen_random_uuid(),
  shared boolean NOT NULL DEFAULT false
);
CREATE INDEX media_album_owner ON public.media_albums(owner_id,updated_at DESC);
CREATE TABLE public.album_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.media_albums(id) ON DELETE CASCADE,
  video_id uuid REFERENCES public.videos(id) ON DELETE CASCADE,
  photo_id uuid REFERENCES public.photos(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),
  is_cover boolean NOT NULL DEFAULT false,
  CHECK (num_nonnulls(video_id,photo_id)=1),
  UNIQUE(album_id,video_id), UNIQUE(album_id,photo_id)
);
CREATE UNIQUE INDEX album_single_cover ON public.album_items(album_id) WHERE is_cover;
CREATE INDEX album_page ON public.album_items(album_id,is_cover DESC,added_at,id);
CREATE INDEX album_video ON public.album_items(video_id) WHERE video_id IS NOT NULL;
CREATE INDEX album_photo ON public.album_items(photo_id) WHERE photo_id IS NOT NULL;
ALTER TABLE public.media_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.media_albums,public.album_items FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.media_albums,public.album_items TO authenticated;
CREATE POLICY album_read ON public.media_albums FOR SELECT TO authenticated
 USING (owner_id=auth.uid() AND public.active_account(auth.uid()));
CREATE POLICY album_item_read ON public.album_items FOR SELECT TO authenticated
 USING (EXISTS (SELECT 1 FROM public.media_albums a WHERE a.id=album_id));

CREATE FUNCTION public.touch_album() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 UPDATE public.media_albums SET updated_at=clock_timestamp(),revision=gen_random_uuid()
 WHERE id=coalesce(NEW.album_id,OLD.album_id);
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.touch_album() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER album_changed AFTER INSERT OR DELETE OR UPDATE ON public.album_items
 FOR EACH ROW EXECUTE FUNCTION public.touch_album();

CREATE FUNCTION public.has_album_link(p_album uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.temporary_content_shares s
   WHERE s.owner_id=auth.uid() AND s.content_type='album' AND s.content_id=p_album::text
   AND s.expires_at>now() AND s.revoked_at IS NULL);
$$;
REVOKE ALL ON FUNCTION public.has_album_link(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_album_link(uuid) TO authenticated;

CREATE VIEW public.album_summary WITH (security_invoker=true) AS
 SELECT a.*, public.has_album_link(a.id) AS link_active, totals.videos, totals.photos, cover.video_id,cover.photo_id,
   CASE WHEN cover.video_id IS NOT NULL THEN (SELECT to_jsonb(v) FROM public.videos v WHERE v.id=cover.video_id)
        ELSE (SELECT to_jsonb(p) FROM public.photos p WHERE p.id=cover.photo_id) END AS cover
 FROM public.media_albums a
 CROSS JOIN LATERAL (SELECT count(i.video_id) AS videos,count(i.photo_id) AS photos
   FROM public.album_items i WHERE i.album_id=a.id) totals
 LEFT JOIN LATERAL (SELECT i.video_id,i.photo_id FROM public.album_items i
   WHERE i.album_id=a.id ORDER BY i.is_cover DESC,i.added_at,i.id LIMIT 1) cover ON true;
REVOKE ALL ON public.album_summary FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.album_summary TO authenticated;

-- Search before slicing pages. Invoker rights apply both album and media RLS.
CREATE FUNCTION public.album_media_page(p_album uuid,p_filter text,p_search text,p_page integer)
RETURNS TABLE(id uuid,video jsonb,photo jsonb) LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT i.id,to_jsonb(v),to_jsonb(p)
 FROM public.album_items i
 LEFT JOIN public.videos v ON v.id=i.video_id
 LEFT JOIN public.photos p ON p.id=i.photo_id
 WHERE i.album_id=p_album AND (v.id IS NOT NULL OR p.id IS NOT NULL)
   AND (p_filter='all' OR (p_filter='video' AND v.id IS NOT NULL) OR (p_filter='photo' AND p.id IS NOT NULL))
   AND (p_search='' OR strpos(lower(coalesce(v.file_name,p.file_name)),lower(p_search))>0)
 ORDER BY i.is_cover DESC,i.added_at,i.id LIMIT 49 OFFSET 48::bigint*greatest(p_page,0)
$$;
REVOKE ALL ON FUNCTION public.album_media_page(uuid,text,text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.album_media_page(uuid,text,text,integer) TO authenticated;

CREATE FUNCTION public.manage_album(p_action text,p_data jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); target public.media_albums; entry jsonb; dest jsonb;
  video uuid; photo uuid; result uuid;
BEGIN
 IF actor IS NULL OR NOT public.active_account(actor) THEN RAISE EXCEPTION 'Sign in again'; END IF;
 IF p_action='create' THEN
   INSERT INTO public.media_albums(owner_id,name,description)
   VALUES(actor,btrim(p_data->>'name'),coalesce(p_data->>'description','')) RETURNING id INTO result;
   IF NOT (p_data ? 'items') THEN RETURN result; END IF;
   p_data:=p_data||jsonb_build_object('albums',jsonb_build_array(jsonb_build_object('id',result)));
   p_action:='add';
 END IF;
 IF p_action IN ('add','remove','cover') AND
   (jsonb_typeof(p_data->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p_data->'items') NOT BETWEEN 1 AND 500)
 THEN RAISE EXCEPTION 'Select between 1 and 500 items'; END IF;
 IF p_action='add' AND (jsonb_typeof(p_data->'albums') IS DISTINCT FROM 'array' OR jsonb_array_length(p_data->'albums') NOT BETWEEN 1 AND 20)
 THEN RAISE EXCEPTION 'Choose 1 to 20 albums'; END IF;
 FOR dest IN SELECT value FROM jsonb_array_elements(CASE WHEN p_action='add' THEN p_data->'albums'
   ELSE jsonb_build_array(p_data) END) ORDER BY value->>'id' LOOP
   SELECT * INTO target FROM public.media_albums WHERE id=(dest->>'id')::uuid AND owner_id=actor FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Album unavailable or access denied' USING ERRCODE='42501'; END IF;
   IF target.id IS DISTINCT FROM result AND target.revision IS DISTINCT FROM (dest->>'revision')::uuid
     THEN RAISE EXCEPTION 'Album changed. Refresh and try again.'; END IF;
   result:=target.id;
   IF p_action='edit' THEN
     UPDATE public.media_albums SET name=btrim(p_data->>'name'),description=coalesce(p_data->>'description',''),
       revision=gen_random_uuid(),updated_at=now() WHERE id=target.id;
   ELSIF p_action='delete' THEN
     DELETE FROM public.media_albums WHERE id=target.id;
   ELSIF p_action IN ('add','remove','cover') THEN
     IF p_action='add' AND target.shared AND (dest->>'confirmShared') IS DISTINCT FROM 'true'
       THEN RAISE EXCEPTION 'Confirm access for existing album recipients'; END IF;
     IF p_action='cover' AND jsonb_array_length(p_data->'items')<>1 THEN RAISE EXCEPTION 'Choose one cover'; END IF;
     FOR entry IN SELECT value FROM jsonb_array_elements(p_data->'items') LOOP
       video:=CASE WHEN entry->>'kind'='video' THEN (entry->>'id')::uuid END;
       photo:=CASE WHEN entry->>'kind'='photo' THEN (entry->>'id')::uuid END;
       IF video IS NOT NULL THEN
         PERFORM 1 FROM public.videos WHERE id=video AND owner_id=actor AND (p_action='remove' OR processing_status='ready') FOR SHARE;
       ELSIF photo IS NOT NULL THEN
         PERFORM 1 FROM public.photos WHERE id=photo AND owner_id=actor FOR SHARE;
       ELSE RAISE EXCEPTION 'Invalid media'; END IF;
       IF NOT FOUND THEN RAISE EXCEPTION 'Media unavailable or access denied' USING ERRCODE='42501'; END IF;
       IF p_action='add' THEN
         INSERT INTO public.album_items(album_id,video_id,photo_id) VALUES(target.id,video,photo) ON CONFLICT DO NOTHING;
       ELSIF p_action='remove' THEN
         DELETE FROM public.album_items WHERE album_id=target.id AND (video_id=video OR photo_id=photo);
       ELSE
         UPDATE public.album_items SET is_cover=false WHERE album_id=target.id AND is_cover;
         UPDATE public.album_items SET is_cover=true WHERE album_id=target.id AND (video_id=video OR photo_id=photo);
         IF NOT FOUND THEN RAISE EXCEPTION 'Cover must belong to the album'; END IF;
       END IF;
     END LOOP;
   ELSE RAISE EXCEPTION 'Unknown album operation'; END IF;
 END LOOP;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.manage_album(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manage_album(text,jsonb) TO authenticated;
COMMIT;
