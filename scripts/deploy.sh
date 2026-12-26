#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
runtime_dir=${STREAMLY_RUNTIME_DIR:-/srv/streamly/supabase}
app_env=${STREAMLY_ENV_FILE:-$project_root/.env}
runtime_compose="$runtime_dir/docker-compose.yml"
runtime_env="$runtime_dir/.env"

if [ ! -f "$app_env" ]; then
  echo "Create $app_env from .env.example before deploying."
  exit 1
fi
if [ ! -f "$runtime_compose" ] || [ ! -f "$project_root/deploy/supabase-email.compose.yml" ] || [ ! -f "$project_root/deploy/supabase-auth.compose.yml" ] || [ ! -f "$runtime_env" ] || [ ! -f "$project_root/deploy/media-worker.compose.yml" ]; then
  echo "Run scripts/bootstrap-supabase.sh first."
  exit 1
fi
if grep -q 'replace-with-generated-anon-key' "$app_env"; then
  echo "Set VITE_SUPABASE_ANON_KEY in $app_env before deploying."
  exit 1
fi

export STREAMLY_PROJECT_ROOT="$project_root"
export STREAMLY_RUNTIME_DIR="$runtime_dir"
export STREAMLY_ETAG_CONTROL="$runtime_dir/video-etag"
etag_enabled=${STREAMLY_VERSION_ETAG:-0}
# A manual deploy on an initialized host must not silently remove the override.
if [ -d "$STREAMLY_ETAG_CONTROL" ]; then etag_enabled=1; fi
if [ "$etag_enabled" = 1 ]; then
  if ! docker compose --env-file "$runtime_env" -f "$runtime_compose" config --images storage \
      | grep -Fxq 'supabase/storage-api:v1.60.4'; then
    echo 'Storage base changed. Validate and rebase the video ETag patch before deploying.' >&2
    exit 1
  fi
  STREAMLY_ETAG_IMAGE=$(sh "$project_root/scripts/build-storage-etag.sh")
  export STREAMLY_ETAG_IMAGE
  sh "$project_root/scripts/video-etag.sh" init
fi
runtime_stack() {
  if [ "$etag_enabled" = 1 ]; then
    set -- -f "$project_root/deploy/storage-etag.compose.yml" "$@"
  fi
  docker compose --env-file "$runtime_env" -f "$runtime_compose" \
    -f "$project_root/deploy/supabase-email.compose.yml" \
    -f "$project_root/deploy/supabase-auth.compose.yml" \
    -f "$project_root/deploy/media-worker.compose.yml" \
    -f "$project_root/deploy/file-preview-worker.compose.yml" \
    -f "$project_root/deploy/analytics-collector.compose.yml" \
    -f "$project_root/deploy/email-dispatcher.compose.yml" \
    -f "$project_root/deploy/push-dispatcher.compose.yml" \
    -f "$project_root/deploy/messenger.compose.yml" "$@"
}
# Kong can retain a Docker DNS address after an upstream is recreated.
api_containers_before=$(runtime_stack ps -q rest auth storage functions realtime | sort)
# Realtime owns its internal tenant table. Keep this deployment-only change on
# its administrative connection; postgres migrations and API roles need no
# additional UPDATE permission on _realtime.tenants.
enforce_private_realtime() {
  runtime_stack exec -T db psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN
  IF to_regclass('_realtime.tenants') IS NULL OR NOT EXISTS(
    SELECT 1 FROM information_schema.columns WHERE table_schema='_realtime'
      AND table_name='tenants' AND column_name='private_only') THEN
    RAISE EXCEPTION 'Upgrade Realtime to support private_only before enabling Messenger';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM _realtime.tenants) THEN
    RAISE EXCEPTION 'Initialize the Realtime tenant before enabling Messenger';
  END IF;
  UPDATE _realtime.tenants SET private_only=true WHERE private_only IS DISTINCT FROM true;
END $$;
SQL
}
# Build the decoder before changing upload policies. A failed build must not
# switch the database to a queue that has no worker image.
runtime_stack build media-worker file-preview-worker analytics-collector push-dispatcher
runtime_stack up -d db

attempt=0
until runtime_stack exec -T db pg_isready -U postgres -d postgres >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge 60 ]; then
    echo "PostgreSQL did not become ready in time."
    exit 1
  fi
  sleep 2
done

# Private Broadcast's database functions are installed by Realtime's tenant
# migration. Seed a missing tenant once, before the application migrations.
# Never reseed an existing tenant: the stock seed resets private_only=false.
tenant_table=$(runtime_stack exec -T db psql -U postgres -d postgres -tAc "SELECT to_regclass('_realtime.tenants')" | tr -d '[:space:]')
export STREAMLY_REALTIME_SEED=false
if [ -z "$tenant_table" ]; then
  export STREAMLY_REALTIME_SEED=true
elif [ "$(runtime_stack exec -T db psql -U postgres -d postgres -tAc 'SELECT count(*) FROM _realtime.tenants' | tr -d '[:space:]')" = '0' ]; then
  export STREAMLY_REALTIME_SEED=true
fi
runtime_stack up -d --wait --wait-timeout 180 realtime
enforce_private_realtime

STREAMLY_RUNTIME_DIR="$runtime_dir" "$project_root/scripts/apply-migrations.sh"
STREAMLY_RUNTIME_DIR="$runtime_dir" "$project_root/scripts/sync-functions.sh"
export STREAMLY_REALTIME_SEED=false
# Enforce again on deploy, including recovery from an external tenant reseed.
enforce_private_realtime
runtime_stack up -d
runtime_stack restart functions realtime email-dispatcher
runtime_stack up -d --wait --wait-timeout 180 media-worker file-preview-worker analytics-collector email-dispatcher push-dispatcher
api_containers_after=$(runtime_stack ps -q rest auth storage functions realtime | sort)
if [ "$api_containers_before" != "$api_containers_after" ]; then
  echo "Refreshing the API gateway after backend container replacement."
  runtime_stack restart kong
  runtime_stack up -d --wait --wait-timeout 180 kong
fi
# A static /healthz alone cannot detect failed REST routing or database access.
# The credential stays inside the worker; the probe requests no user records.
runtime_stack exec -T media-worker python - < "$project_root/scripts/check-runtime-api.py"

if [ "$etag_enabled" = 1 ]; then
  runtime_stack up -d --no-deps --wait --wait-timeout 150 storage functions
  mode=$(sh "$project_root/scripts/video-etag.sh" status)
  test "$(runtime_stack exec -T storage cat /run/myhostage-etag/mode)" = "$mode"
  video=$(runtime_stack exec -T db psql -U postgres -d postgres -XAtq -v ON_ERROR_STOP=1 -c \
    "SELECT id FROM public.videos WHERE visibility='public' AND processing_status='ready'
      AND storage_bucket='users' AND (processed_storage_path IS NOT NULL OR mime_type='video/mp4')
      ORDER BY file_size LIMIT 1")
  if [ -n "$video" ]; then
    runtime_stack exec -T storage node - "$mode" "$video" < "$project_root/scripts/check-video-etag.cjs"
  else
    echo 'No public MP4 available. Skipped playback check.'
  fi
fi

if grep -Eq '^VITE_FILE_OPERATIONS=true$' "$app_env"; then
  runtime_stack --profile file-operations up -d --wait --wait-timeout 180 file-operations
fi

# Seed the currently running build before the first cache-volume cutover.
# -m gives extracted chunks a fresh retention period, regardless of image age.
if [ -n "$(docker compose --env-file "$app_env" -f "$project_root/compose.yml" ps -q web)" ]; then
  docker compose --env-file "$app_env" -f "$project_root/compose.yml" exec -T web tar -C /srv -cf - assets | \
    docker compose --env-file "$app_env" -f "$project_root/compose.yml" run --rm -T --no-deps --entrypoint tar web -xm -C /asset-cache -f -
fi
docker compose --env-file "$app_env" -f "$project_root/compose.yml" up -d --build
docker compose --env-file "$app_env" -f "$project_root/compose.yml" ps
