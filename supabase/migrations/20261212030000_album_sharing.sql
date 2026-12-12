BEGIN;
CREATE TABLE public.album_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.media_albums ON DELETE CASCADE,
  recipient_id uuid REFERENCES public.profiles ON DELETE CASCADE,
  group_id uuid REFERENCES public.messenger_conversations ON DELETE CASCADE,
  CHECK (num_nonnulls(recipient_id,group_id)=1),
  UNIQUE(album_id,recipient_id), UNIQUE(album_id,group_id)
);
CREATE INDEX album_grant_users ON public.album_grants(recipient_id) WHERE recipient_id IS NOT NULL;
CREATE INDEX album_grant_groups ON public.album_grants(group_id) WHERE group_id IS NOT NULL;
ALTER TABLE public.album_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.album_grants FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.album_granted(p_album uuid,p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT public.active_account(p_user) AND EXISTS(
  SELECT 1 FROM public.album_grants g JOIN public.media_albums a ON a.id=g.album_id
  WHERE g.album_id=p_album AND public.active_account(a.owner_id)
    AND (g.recipient_id=p_user OR EXISTS(
      SELECT 1 FROM public.messenger_members m JOIN public.messenger_conversations c ON c.id=m.conversation_id
      WHERE c.kind='group' AND m.conversation_id=g.group_id AND m.user_id=p_user)));
$$;
CREATE FUNCTION public.album_access(p_album uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT public.album_granted(p_album,auth.uid());
$$;
REVOKE ALL ON FUNCTION public.album_granted(uuid,uuid),public.album_access(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.album_access(uuid) TO authenticated;
CREATE POLICY shared_album_read ON public.media_albums FOR SELECT TO authenticated USING(public.album_access(id));

-- All existing image, playback and storage gateways consult this predicate.
ALTER FUNCTION public.media_access_for_user(text,uuid,uuid) RENAME TO media_access_without_album;
CREATE FUNCTION public.media_access_for_user(p_type text,p_id uuid,p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT public.media_access_without_album(p_type,p_id,p_user) OR (p_user IS NOT NULL AND EXISTS(
   SELECT 1 FROM public.album_items i WHERE
   ((p_type='video' AND i.video_id=p_id) OR (p_type='photo' AND i.photo_id=p_id))
   AND public.album_granted(i.album_id,p_user)));
$$;
REVOKE ALL ON FUNCTION public.media_access_for_user(text,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.media_access_for_user(text,uuid,uuid) TO service_role;

CREATE FUNCTION public.album_grants_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE target uuid:=coalesce(NEW.album_id,OLD.album_id);
BEGIN
 UPDATE public.media_albums SET shared=EXISTS(SELECT 1 FROM public.album_grants WHERE album_id=target),
   revision=gen_random_uuid(),updated_at=clock_timestamp() WHERE id=target;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.album_grants_changed() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER album_grants_touch AFTER INSERT OR DELETE ON public.album_grants FOR EACH ROW EXECUTE FUNCTION public.album_grants_changed();

CREATE FUNCTION public.album_sharing_rpc(p_id uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); target public.media_albums; people uuid[]; groups uuid[]; gid uuid;
BEGIN
 SELECT * INTO target FROM public.media_albums WHERE id=p_id AND owner_id=actor FOR UPDATE;
 IF NOT FOUND OR NOT public.active_account(actor) THEN RAISE EXCEPTION 'Only the owner can share an album' USING ERRCODE='42501'; END IF;
 IF p_action='get' THEN
   RETURN jsonb_build_object('revision',target.revision,'visibility','private',
     'users',coalesce((SELECT jsonb_agg(jsonb_build_object('id',recipient_id,'name',public.messenger_name(recipient_id)))
       FROM public.album_grants WHERE album_id=p_id AND recipient_id IS NOT NULL),'[]'),
     'selected_groups',coalesce((SELECT jsonb_agg(group_id) FROM public.album_grants WHERE album_id=p_id AND group_id IS NOT NULL),'[]'),
     'groups',coalesce((SELECT jsonb_agg(jsonb_build_object('id',c.id,'name',c.name) ORDER BY c.name,c.id)
       FROM public.messenger_conversations c WHERE c.kind='group' AND (
         EXISTS(SELECT 1 FROM public.messenger_members WHERE user_id=actor AND conversation_id=c.id)
         OR EXISTS(SELECT 1 FROM public.album_grants WHERE group_id=c.id AND album_id=p_id))),'[]'));
 END IF;
 IF p_action IS DISTINCT FROM 'save' OR target.revision IS DISTINCT FROM (p_data->>'revision')::uuid
   THEN RAISE EXCEPTION 'Album changed. Reopen sharing before saving.'; END IF;
 IF jsonb_typeof(p_data->'users') IS DISTINCT FROM 'array' OR jsonb_typeof(p_data->'groups') IS DISTINCT FROM 'array'
   OR jsonb_array_length(p_data->'users')+jsonb_array_length(p_data->'groups')>200 THEN RAISE EXCEPTION 'Choose up to 200 recipients'; END IF;
 SELECT coalesce(array_agg(DISTINCT value::uuid),'{}') INTO people FROM jsonb_array_elements_text(p_data->'users');
 SELECT coalesce(array_agg(DISTINCT value::uuid),'{}') INTO groups FROM jsonb_array_elements_text(p_data->'groups');
 IF EXISTS(SELECT 1 FROM unnest(people) person WHERE person IS NULL OR person=actor OR NOT public.active_account(person)
   OR public.messenger_blocked(actor,person)) THEN RAISE EXCEPTION 'A selected person is unavailable'; END IF;
 FOR gid IN SELECT unnest(groups) ORDER BY 1 LOOP
   PERFORM 1 FROM public.messenger_conversations WHERE id=gid AND kind='group' FOR UPDATE;
   IF NOT FOUND OR (NOT EXISTS(SELECT 1 FROM public.messenger_members WHERE user_id=actor AND conversation_id=gid)
     AND NOT EXISTS(SELECT 1 FROM public.album_grants WHERE group_id=gid AND album_id=p_id))
   THEN RAISE EXCEPTION 'A selected group is unavailable'; END IF;
 END LOOP;
 DELETE FROM public.album_grants WHERE album_id=p_id AND
   ((recipient_id IS NOT NULL AND NOT recipient_id=ANY(people)) OR (group_id IS NOT NULL AND NOT group_id=ANY(groups)));
 INSERT INTO public.album_grants(album_id,recipient_id) SELECT p_id,unnest(people) ON CONFLICT DO NOTHING;
 INSERT INTO public.album_grants(album_id,group_id) SELECT p_id,unnest(groups) ON CONFLICT DO NOTHING;
 RETURN '{}';
END $$;
REVOKE ALL ON FUNCTION public.album_sharing_rpc(uuid,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.album_sharing_rpc(uuid,text,jsonb) TO authenticated;

-- Reuse the 24-hour token, replacement, lookup and revocation protocol. A link
-- references only the membership UUIDs present at issue time, never a media path.
ALTER TABLE public.temporary_content_shares ADD COLUMN album_id uuid REFERENCES public.media_albums ON DELETE CASCADE;
CREATE INDEX temporary_album ON public.temporary_content_shares(album_id) WHERE album_id IS NOT NULL;
-- The two checks in 20261007010000 were unnamed. Identify them by column
-- dependencies, leaving token format and expiration checks intact.
DO $checks$
DECLARE c record; changes int:=0;
BEGIN
 FOR c IN SELECT conname FROM pg_constraint WHERE conrelid='public.temporary_content_shares'::regclass AND contype='c'
   AND (SELECT attnum FROM pg_attribute WHERE attrelid=conrelid AND attname='content_type')=ANY(conkey) LOOP
   EXECUTE format('ALTER TABLE public.temporary_content_shares DROP CONSTRAINT %I',c.conname);
   changes:=changes+1;
 END LOOP;
 IF changes<>2 THEN RAISE EXCEPTION 'Unexpected temporary share schema'; END IF;
END $checks$;
ALTER TABLE public.temporary_content_shares ADD CONSTRAINT valid_content_reference CHECK (
 num_nonnulls(video_id,photo_id,file_path,album_id)=1 AND (
   (content_type='video' AND video_id IS NOT NULL) OR (content_type='photo' AND photo_id IS NOT NULL)
   OR (content_type IN ('file','folder') AND file_path IS NOT NULL) OR (content_type='album' AND album_id IS NOT NULL)));
CREATE TABLE public.temporary_album_items (
 share_id uuid REFERENCES public.temporary_content_shares ON DELETE CASCADE,
 item_id uuid REFERENCES public.album_items ON DELETE CASCADE,
 PRIMARY KEY(share_id,item_id)
);
CREATE INDEX temporary_album_item ON public.temporary_album_items(item_id);
ALTER TABLE public.temporary_album_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.temporary_album_items FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.sync_temporary_share_identity() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.content_type='album' THEN NEW.album_id:=NEW.content_id::uuid; END IF;
 NEW.content_id:=coalesce(NEW.video_id::text,NEW.photo_id::text,NEW.file_path,NEW.album_id::text);
 RETURN NEW;
END $$;
ALTER FUNCTION public.assert_temporary_share_owner(text,text) RENAME TO assert_non_album_share_owner;
CREATE FUNCTION public.assert_temporary_share_owner(p_type text,p_content text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_type='album' THEN
   PERFORM 1 FROM public.media_albums WHERE id=p_content::uuid AND id::text=p_content AND owner_id=auth.uid()
     AND public.active_account(auth.uid()) FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Only the owner can share an album' USING ERRCODE='42501'; END IF;
 ELSE PERFORM public.assert_non_album_share_owner(p_type,p_content); END IF;
END $$;
REVOKE ALL ON FUNCTION public.assert_temporary_share_owner(text,text) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.capture_album_items() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO public.temporary_album_items SELECT NEW.id,id FROM public.album_items WHERE album_id=NEW.album_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Cannot create a link for an empty album'; END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.capture_album_items() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER snapshot_album AFTER INSERT ON public.temporary_content_shares
 FOR EACH ROW WHEN (NEW.content_type='album') EXECUTE FUNCTION public.capture_album_items();

CREATE FUNCTION public.read_album_link(p_hash text,p_child text,p_offset integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE link public.temporary_content_shares; result jsonb;
BEGIN
 SELECT * INTO link FROM public.temporary_content_shares WHERE token_hash=p_hash AND content_type='album'
   AND revoked_at IS NULL AND expires_at>now() AND public.active_account(owner_id);
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF p_child='' THEN
   SELECT jsonb_build_object('type','album','name',a.name,'entries',coalesce((
    SELECT jsonb_agg(t) FROM (SELECT i.id AS relative,coalesce(v.file_name,p.file_name) AS name,false AS "isFolder"
    FROM public.temporary_album_items s JOIN public.album_items i ON i.id=s.item_id
    LEFT JOIN public.videos v ON v.id=i.video_id AND v.owner_id=a.owner_id AND v.processing_status='ready'
    LEFT JOIN public.photos p ON p.id=i.photo_id AND p.owner_id=a.owner_id
    WHERE s.share_id=link.id AND i.album_id=a.id AND (v.id IS NOT NULL OR p.id IS NOT NULL)
    ORDER BY i.added_at,i.id LIMIT 101 OFFSET greatest(0,least(p_offset,1000000))) t),'[]'))
    INTO result FROM public.media_albums a WHERE a.id=link.album_id AND a.owner_id=link.owner_id;
 ELSE
   SELECT jsonb_build_object('content_type',CASE WHEN i.video_id IS NULL THEN 'photo' ELSE 'video' END,
      'photo_id',i.photo_id,'video_id',i.video_id) INTO result
    FROM public.temporary_album_items s JOIN public.album_items i ON i.id=s.item_id
    WHERE s.share_id=link.id AND i.album_id=link.album_id AND i.id=p_child::uuid;
 END IF;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.read_album_link(text,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.read_album_link(text,text,integer) TO service_role;
COMMIT;
