-- Keep the catalog's virtual names and storage bindings. Decode each candidate
-- marker once, then join by its parent instead of decoding every object twice
-- for every folder. No payload, catalog, grant or ownership changes.
BEGIN;
SET LOCAL lock_timeout = '5s';
CREATE OR REPLACE VIEW streamly_internal.current_file_objects AS
 WITH markers AS MATERIALIZED (
   SELECT o AS object_row, streamly_internal.file_virtual_path(o.name) AS virtual_name
   FROM storage.objects o
   WHERE o.bucket_id='users'
     AND (right(o.name,8)='/.folder' OR right(o.name,6)='/.keep'
       OR right(o.name,15)='/2e666f6c646572' OR right(o.name,11)='/2e6b656570')
 )
 SELECT o.* FROM storage.objects o WHERE o.bucket_id='user-files'
   AND NOT public.is_retired_library_object(o.id)
   AND NOT EXISTS(SELECT 1 FROM public.user_file_metadata m WHERE m.storage_bucket='users'
     AND (m.object_path=o.name OR m.is_folder AND o.name IN (m.object_path||'/.folder',m.object_path||'/.keep')))
 UNION ALL
 SELECT (jsonb_populate_record(NULL::storage.objects,to_jsonb(o)||jsonb_build_object(
   'bucket_id','user-files','name',m.object_path,'path_tokens',string_to_array(m.object_path,'/')))).*
 FROM storage.objects o JOIN public.user_file_metadata m ON m.source_id=o.id AND NOT m.is_folder
 WHERE o.bucket_id='users' AND m.storage_bucket='users'
   AND streamly_internal.file_key_matches(o.name,m.object_path)
 UNION ALL
 SELECT (jsonb_populate_record(NULL::storage.objects,to_jsonb(k.object_row)||jsonb_build_object(
   'bucket_id','user-files','name',k.virtual_name,'path_tokens',string_to_array(k.virtual_name,'/')))).*
 FROM markers k JOIN public.user_file_metadata m ON m.is_folder AND m.storage_bucket='users'
   AND m.object_path=CASE
     WHEN right(k.virtual_name,8)='/.folder' THEN left(k.virtual_name,-8)
     WHEN right(k.virtual_name,6)='/.keep' THEN left(k.virtual_name,-6)
   END;
COMMIT;
