BEGIN;

CREATE FUNCTION public.trash_user_file(p_path text, p_folder boolean)
RETURNS timestamptz
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  actor uuid := auth.uid();
  root public.user_file_metadata;
  trash_time timestamptz;
BEGIN
  IF actor IS NULL OR NOT public.active_account(actor)
    OR p_path IS NULL OR NOT starts_with(p_path, actor::text || '/') OR p_folder IS NULL THEN
    RAISE EXCEPTION 'File not found or access denied' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO root FROM public.user_file_metadata
    WHERE owner_id = actor AND object_path = p_path FOR UPDATE;
  IF NOT FOUND THEN
    -- Older storage listings can expose an implicit folder without a metadata row.
    -- File inserts are independently bound to an existing object by the catalog trigger.
    IF p_folder AND NOT EXISTS (SELECT 1 FROM public.file_manager_objects(p_path, 1, 0)) THEN
      RAISE EXCEPTION 'Folder no longer exists' USING ERRCODE = 'P0002';
    END IF;
    INSERT INTO public.user_file_metadata(owner_id, object_path, is_folder)
      VALUES (actor, p_path, p_folder) ON CONFLICT (owner_id, object_path) DO NOTHING;
    SELECT * INTO STRICT root FROM public.user_file_metadata
      WHERE owner_id = actor AND object_path = p_path FOR UPDATE;
  END IF;
  IF root.is_folder IS DISTINCT FROM p_folder THEN
    RAISE EXCEPTION 'Item type changed. Refresh before moving it to Trash.' USING ERRCODE = '40001';
  END IF;

  -- Keep the saved root identity across a lost response or an older partial move.
  trash_time := coalesce(root.trashed_at, now());
  UPDATE public.user_file_metadata SET trashed_at = trash_time
    WHERE owner_id = actor AND trashed_at IS NULL
      AND (object_path = p_path OR (root.is_folder AND starts_with(object_path, p_path || '/')));
  RETURN trash_time;
END;
$$;
REVOKE ALL ON FUNCTION public.trash_user_file(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.trash_user_file(text, boolean) TO authenticated;

COMMIT;
