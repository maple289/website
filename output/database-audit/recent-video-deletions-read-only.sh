(
  printf 'MyHostage account email: '
  IFS= read -r audit_email
  docker exec -i supabase-db psql -X -P pager=off -v ON_ERROR_STOP=1 \
    -U supabase_admin -d postgres -v "audit_email=$audit_email" <<'AUDIT_SQL'
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '30s';
SELECT count(*) AS matching_accounts
FROM auth.users WHERE lower(email) = lower(:'audit_email');
WITH recent AS (
  SELECT d.*
  FROM public.video_deletions d
  JOIN auth.users u ON u.id = d.owner_id
  WHERE lower(u.email) = lower(:'audit_email')
    AND d.requested_at >= now() - interval '24 hours'
)
SELECT d.id AS video_id,
       d.requested_at AT TIME ZONE 'UTC' AS requested_utc,
       d.completed_at AT TIME ZONE 'UTC' AS completed_utc,
       EXISTS (SELECT 1 FROM public.videos v
               WHERE v.id = d.id AND v.owner_id = d.owner_id) AS video_row_exists,
       (SELECT count(*) FROM public.media_upload_jobs j
        WHERE j.owner_id = d.owner_id
          AND (j.id = d.id OR j.target_video_id = d.id)) AS remaining_jobs,
       (SELECT count(*) FROM public.video_deletion_objects(d.id, d.owner_id)) AS remaining_media_objects,
       (SELECT count(*) FROM storage.objects o
        WHERE o.bucket_id = 'media-staging'
          AND split_part(o.name, '/', 1) = d.owner_id::text
          AND split_part(o.name, '/', 2) IN (
            SELECT upload_id::text
            FROM unnest(array_append(d.staging_ids, d.id)) AS ids(upload_id)
          )) AS remaining_staging_objects
FROM recent d
ORDER BY d.requested_at DESC;
COMMIT;
AUDIT_SQL
)
