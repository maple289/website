#!/bin/sh
# Only the image reference goes to stdout. Never replace a known good tag in place.
set -eu
cd "$(dirname "$0")/../services/storage-etag"
inputs=$(sha256sum Dockerfile compile.py storage.patch SHA256SUMS)
revision=$(printf '%s' "$inputs" | sha256sum | cut -c1-32)
image="myhostage/storage-api:1.60.4-etag-$revision"
if ! docker image inspect "$image" >/dev/null 2>&1; then
  docker build --platform linux/amd64 -t "$image" . >&2
fi
docker run --rm -i --network none --read-only --workdir /app/dist \
  --entrypoint sha256sum "$image" -c - < SHA256SUMS >&2
printf '%s\n' "$image"
