docker exec -i supabase-db psql -XAtq -v ON_ERROR_STOP=1 -U supabase_admin -d postgres <<'AUDIT_SQL'
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout='45s';
SELECT 'atomic_trash_installed',to_regprocedure('public.trash_user_file(text,boolean)') IS NOT NULL;
SELECT 'invalid_indexes',count(*) FROM pg_index WHERE NOT indisvalid OR NOT indisready;
SELECT 'unvalidated_constraints', count(*) FROM pg_constraint WHERE NOT convalidated;
SELECT 'foreign_keys_checked',count(*) FROM pg_constraint WHERE contype='f' AND connamespace::regnamespace::text IN ('public','auth','storage','streamly_internal');
SELECT format('SELECT %L, count(*) FROM %s c WHERE %s AND NOT EXISTS (SELECT 1 FROM %s p WHERE %s) HAVING count(*)>0', 'fk_violation_'||conname,conrelid::regclass,string_agg(format('c.%I IS NOT NULL',a.attname),' AND '),confrelid::regclass,string_agg(format('c.%I=p.%I',a.attname,b.attname),' AND ')) FROM pg_constraint k CROSS JOIN LATERAL unnest(k.conkey,k.confkey) pair(i,j) JOIN pg_attribute a ON a.attrelid=k.conrelid AND a.attnum=pair.i JOIN pg_attribute b ON b.attrelid=k.confrelid AND b.attnum=pair.j WHERE contype='f' AND connamespace::regnamespace::text IN ('public','auth','storage','streamly_internal') GROUP BY k.oid
\gexec
SELECT 'file_manager_files',count(*) FILTER(WHERE NOT is_folder),'folders',count(*) FILTER(WHERE is_folder),'trashed_rows',count(trashed_at) FROM public.user_file_metadata;
SELECT 'missing_or_mismatched_storage_binding',count(*) FROM public.user_file_metadata m WHERE NOT m.is_folder AND NOT EXISTS (SELECT 1 FROM streamly_internal.current_file_objects o WHERE o.id=m.source_id AND o.name=m.object_path AND coalesce((o.metadata->>'size')::bigint,0)=m.file_size);
SELECT 'unbound_active_file_objects',count(*) FROM storage.objects o WHERE (bucket_id='user-files' OR bucket_id='users' AND split_part(name,'/',2) IN ('files','files-utf8')) AND name !~ '/\.(folder|keep)$' AND NOT public.is_retired_library_object(o.id) AND NOT EXISTS(SELECT 1 FROM public.user_file_metadata m WHERE m.source_id=o.id AND NOT m.is_folder);
SELECT 'live_rows_under_trashed_folder',count(*) FROM public.user_file_metadata m WHERE trashed_at IS NULL AND EXISTS(SELECT 1 FROM public.user_file_metadata p WHERE p.owner_id=m.owner_id AND p.is_folder AND p.trashed_at IS NOT NULL AND starts_with(m.object_path,p.object_path||'/'));
SELECT 'pending_permanent_deletions',count(*) FROM streamly_internal.file_deletions WHERE completed_at IS NULL;
WITH paths AS (SELECT substring(object_path FROM position('/' IN object_path)+1) AS path,is_folder,trashed_at FROM public.user_file_metadata) SELECT CASE WHEN path IN ('qBittorrentPortable','qBittorrentPortable/App','qBittorrentPortable/Data','qBittorrentPortable/Other','qBittorrentPortable/Data/qBittorrent/data') THEN path WHEN starts_with(path,'qBittorrentPortable/Data/qBittorrent/data/') THEN 'data descendants' ELSE 'other descendants' END, is_folder, trashed_at IS NOT NULL AS in_trash,count(*) FROM paths WHERE path='qBittorrentPortable' OR starts_with(path,'qBittorrentPortable/') GROUP BY 1,2,3 ORDER BY 1,2,3;
COMMIT;
AUDIT_SQL
