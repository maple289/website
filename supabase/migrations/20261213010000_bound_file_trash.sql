-- A Trash update doesn't move a file or change its storage identity. Avoid
-- resolving every possible physical alias for each descendant. Keep the full
-- existing checks on inserts, restores, structural changes and legacy rows.
BEGIN;
DO $migration$
DECLARE
  original text := replace(pg_get_functiondef('public.guard_file_metadata_source()'::regprocedure), chr(13), '');
  anchor constant text := ' IF EXISTS(SELECT 1 FROM public.user_file_metadata parent WHERE parent.owner_id=NEW.owner_id';
  fast_path constant text := $guard$
 IF TG_OP='UPDATE' AND layout=2 AND NEW.storage_bucket='users'
    AND OLD.trashed_at IS NULL AND NEW.trashed_at IS NOT NULL
    AND (to_jsonb(NEW)-'trashed_at')=(to_jsonb(OLD)-'trashed_at') THEN
   -- A virtual folder has no storage object. Its unchanged path already
   -- occupies the unique (owner_id,object_path) entry in the catalog.
   IF NEW.is_folder AND NEW.source_id IS NULL THEN RETURN NEW; END IF;
   IF NOT NEW.is_folder AND OLD.source_id IS NOT NULL THEN
     SELECT * INTO source FROM storage.objects o
       WHERE o.id=OLD.source_id AND o.bucket_id=OLD.storage_bucket
         AND streamly_internal.file_key_matches(o.name, OLD.object_path);
     IF NOT FOUND OR public.is_retired_library_object(source.id) THEN
       RAISE EXCEPTION 'File does not exist in active storage' USING ERRCODE='23503';
     END IF;
     NEW.file_size:=coalesce((source.metadata->>'size')::bigint,0);
     NEW.mime_type:=coalesce(source.metadata->>'mimetype','');
     RETURN NEW;
   END IF;
 END IF;
$guard$;
BEGIN
  -- Patch only the already-installed Unicode-aware trigger, immediately after
  -- path and identity validation. Other triggers, RLS and grants stay in place.
  IF position('File storage identity is server-managed' IN original)=0
     OR position('streamly_internal.file_key_matches(name,NEW.object_path)' IN original)=0
     OR array_length(string_to_array(original, anchor),1) IS DISTINCT FROM 2 THEN
    RAISE EXCEPTION 'Unexpected file metadata guard definition';
  END IF;
  EXECUTE replace(original, anchor, fast_path || anchor);
END
$migration$;
COMMIT;
