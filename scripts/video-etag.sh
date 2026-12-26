#!/bin/sh
# Keep the operator's choice outside both the runner checkout and function sync.
set -eu
dir=${STREAMLY_RUNTIME_DIR:-/srv/streamly/supabase}/video-etag
file=$dir/mode
fail() { echo "$*" >&2; exit 1; }
validate() {
  case "$1" in version|md5|drain) ;; *) fail 'Invalid video ETag mode';; esac
}
[ "$#" = 1 ] || fail "Usage: $0 status|version|drain|md5|init"
[ ! -L "$dir" ] && [ ! -L "$file" ] || fail 'Refusing a symlinked ETag switch'
case "$1" in
  status)
    mode=$(cat "$file")
    validate "$mode"
    printf '%s\n' "$mode"
    exit 0;;
  init)
    if [ -f "$file" ]; then
      mode=$(cat "$file")
      validate "$mode"
      exit 0
    fi
    [ ! -e "$dir" ] || fail 'Missing ETag mode in existing directory. Restore the operator setting.'
    # On first takeover inherit the mounted release switch, including a manual MD5 rollback.
    mode=${STREAMLY_ETAG_INITIAL_MODE:-md5}
    id=$(docker ps -aq --filter 'name=^/supabase-storage$')
    if [ -n "$id" ]; then
      mount=$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/run/myhostage-etag"}}{{.Source}}{{end}}{{end}}' "$id")
      if [ -n "$mount" ]; then
        [ "$mount" != "$dir" ] || fail 'Active ETag control directory is missing'
        mode=$(docker exec "$id" cat /run/myhostage-etag/mode)
      fi
    fi
    validate "$mode"
    mkdir -m 0755 "$dir";;
  version|md5|drain)
    mode=$1
    [ -d "$dir" ] || fail 'ETag override is not initialized';;
  *) fail "Usage: $0 status|version|drain|md5|init";;
esac
tmp=$(mktemp "$dir/.mode.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
printf '%s\n' "$mode" > "$tmp"
chmod 0644 "$tmp"
mv -fT -- "$tmp" "$file"
echo "Video ETag setting: $mode"
