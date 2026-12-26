#!/bin/sh
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export STREAMLY_RUNTIME_DIR="$tmp/runtime" STREAMLY_ETAG_INITIAL_MODE=version
mkdir -p "$STREAMLY_RUNTIME_DIR" "$tmp/bin"
cat >"$tmp/bin/docker" <<'SH'
#!/bin/sh
case "$1" in
  ps) if [ -n "${LEGACY_MODE:-}" ]; then echo storage-id; fi;;
  inspect) echo /fixture/old/control;;
  exec) echo "$LEGACY_MODE";;
  *) exit 1;;
esac
SH
chmod +x "$tmp/bin/docker"
export PATH="$tmp/bin:$PATH"
switch() { sh scripts/video-etag.sh "$@"; }
switch init
test "$(switch status)" = version
for mode in md5 drain version; do
  switch "$mode"
  switch init
  test "$(switch status)" = "$mode"
done
if switch invalid; then exit 1; fi
test "$(switch status)" = version
printf 'corrupt\n' > "$STREAMLY_RUNTIME_DIR/video-etag/mode"
if switch init; then exit 1; fi
for LEGACY_MODE in md5 drain version; do
  export LEGACY_MODE STREAMLY_RUNTIME_DIR="$tmp/$LEGACY_MODE"
  mkdir -p "$STREAMLY_RUNTIME_DIR"
  switch init
  test "$(switch status)" = "$LEGACY_MODE"
  switch md5
  switch init
  test "$(switch status)" = md5
done
echo "PASS initial mode, release takeover, persistent overrides and invalid settings"
