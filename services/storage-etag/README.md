# Video ETag deployment

Production enables the Storage overlay through `STREAMLY_VERSION_ETAG=1` in Deploy. The first deployment reads the active release's switch from the running Storage container. If the previous container has no switch, the production workflow initializes `version`. Other hosts default to MD5 on first opt-in. The saved setting takes precedence over the workflow on every subsequent deployment.

The host directory `$STREAMLY_RUNTIME_DIR/video-etag` lives outside the runner checkout. Back up its `mode` file alongside the runtime configuration. A missing or malformed setting in an existing directory stops deployment. Restore it before retrying. After the first managed deployment, use the repository script instead of the previous release's switch. Run these commands from the checkout as the deployment account on Ubuntu.

```sh
sh scripts/video-etag.sh status
sh scripts/video-etag.sh drain
sh scripts/video-etag.sh md5
sh scripts/video-etag.sh version
```

Choose one operation at a time. The default runtime directory is `/srv/streamly/supabase`. The mounted directory is read-only in Storage. Atomic host file replacement takes effect on the next request without a container restart. Avoid changing modes during deployment.

| Mode | New playback grants | Existing version-pinned grants |
| --- | --- | --- |
| version | Object ID and version | Continue if unchanged and authorized |
| drain | MD5 | Continue until expiry or revocation |
| md5 | MD5 | Return 409 and require reopening the player |

For a smooth rollback, use `drain` and wait for all version grants to expire before `md5` (allow 65 minutes for the current one-hour lifetime). Use `md5` directly for an emergency rollback. This retains the extra metadata HEAD on issuance. Ordinary downloads and grants issued without a version continue to use MD5. Never overwrite the backing file in place. Object replacement must assign a fresh Storage version.

`status` reports the host setting. Check the running service separately.

```sh
docker exec supabase-storage cat /run/myhostage-etag/mode
docker exec -i supabase-storage node - "$(sh scripts/video-etag.sh status)" "$PUBLIC_VIDEO_UUID" < scripts/check-video-etag.cjs
```

The probe requests a short-lived public playback grant through Kong and checks HEAD and the first two bytes. It also checks ETag and conditional HEAD in version mode. It never logs the grant. Deploy runs the same check when there is a public MP4. A failed check blocks reporting a successful deployment. Inspect service health and routing before retrying. Switching modes does not restore the database.

## Rebuild and update

Run `sh scripts/build-storage-etag.sh` on Linux amd64. The script builds a content-addressed local tag if missing and verifies the seven compiled modules even on a cache hit. The first build needs Docker Hub, Alpine, GitHub codeload and the npm registry. The Edge source is deployed via the existing function sync, with no nested mount from a release directory.

The patch modifies Supabase Storage v1.60.4 (Apache-2.0, [upstream source](https://github.com/supabase/storage/tree/v1.60.4)) for authenticated service-role playback of MP4s in the users bucket. Revalidate the upstream image digest, matching source archive, compiler, patch and output checksums before changing the base version. CI exercises the module extracted from the built image with the actual Edge handler and synthetic requests. Preserve the old image until the rollout is verified. A full image rollback requires the matching previous Compose and Edge sources after draining grants.
