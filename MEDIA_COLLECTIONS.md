# MyHostage media collections

Docker and Compose builds enable Select and My Albums by default. Set `VITE_MEDIA_COLLECTIONS=false` before rebuilding to hide them. For local Vite development, set `VITE_MEDIA_COLLECTIONS=true` to enable them.

## How to use it

### Organize a personal gallery

Open **Show** in My Videos or My Photos. Choose **All media**, **Public** or **Private** under Visibility, then choose **All Media**, **Not in Albums** or **In Albums** under Album membership. Counts preview your draft visibility choice and current search. Each item counts once. All Media includes direct and group shares. The other two options count only your own uploads, so their sum can be smaller than All Media.

**Apply** saves both choices and closes Show. Changing the applied combination clears selection. **Reset filters** restores the default choices in the dropdown. Choose Apply to confirm the reset. Escape, clicking Show again or clicking outside discards the draft. Search, sort and gallery density stay unchanged.

The browser remembers both choices separately for each account and gallery, including across sign-ins. The existing album preference is reused. Visibility defaults to All media until saved. Clearing browser storage resets these preferences. No database change is required.

Choose **Add to Album** under Rename on a photo or ready video you own. The same dialog handles a bulk selection. It shows album covers, totals, sharing status and how many selected items each album already contains. Fully populated destinations are checked and locked. Clearing a destination simply skips it. **Create New Album** creates a private collection and adds the items together. Shared destinations require explicit confirmation.

The numbered album button beside a photo title or video status opens **Manage Albums**. Follow an album name to open it. **Remove from Album** requires confirmation and affects only that membership. The original, other memberships and independent sharing remain. Select mode captures card taps for selection.

The galleries read authorized media and owner-filtered memberships in parallel, in pages of 250. Shared or selected IDs travel in batches of up to 80. The gallery still renders the filtered list locally. Saves refresh the current view and signal other browser tabs without sending media or account details. Focus and navigation refresh the data. Other devices do not receive a live push. The existing database transaction checks revisions, ownership and sharing, and skips duplicate membership inserts. No new migrations, storage objects or quota changes are required.

### Selection and album controls

With `VITE_MEDIA_COLLECTIONS=true` at build time, choose **Select** beside the gallery controls. Click or tap cards, or move focus to their checkboxes and press Space. Select all shown operates on the current filter, search and page. The bottom toolbar on touch screens scrolls in short landscape viewports. Escape leaves selection when no modal or menu owns input. Task and confirmation dialogs keep their explicit Close or Cancel rules.

**My Albums** opens private collections. Choose **Add media** from an album’s menu or open the album and use **Add media**. Search your photos and ready videos, select both types together, then confirm the count. Existing members are marked **Already added**. Changing the search, type or page resets the selection. To add media to several albums or create a new album from a selection, use **Select** and **Add to Album** in My Videos or My Photos.

Open an album to filter, preview or play items and select a new cover. The card menu also edits the name and description, manages sharing and 24-hour links, or deletes the collection.

| Operation | Result |
| --- | --- |
| Remove from Album | Ends membership and access from that album, including its link. The original and other grants remain. |
| Delete album | Removes memberships, grants and links for that album. Originals remain in their libraries. |
| Delete permanently | Deletes the original through the existing media service and removes all memberships. There is no media trash or undo. |
| Share selection | Adds people and groups to each selected item. Existing recipients and visibility are preserved. |
| Share album | Gives live read and download access. Adding to a shared destination requires confirmation. |
| 24-hour album link | Includes the current membership IDs. Later additions and re-added items are excluded. |

## Architecture and permissions

1. The existing libraries can include direct recipients and group members. The controller in `useMediaSelection` stores a set of media type and UUID pairs scoped to the current view. React remounts the library on account or gallery changes. Filter, sort, search, album and page changes clear selection. Refreshes reconcile with visible rows. Selection has no mutation code. The card overlay makes underlying actions inert and exposes a keyboard checkbox.
2. `BulkMediaActions` dispatches operations with their own checks. A mixed ownership selection allows information and authorized download. It disables sharing, visibility changes, membership changes and deletion for the complete selection and explains why. Server policies remain authoritative. Only ready videos can be added or shared. In-flight uploads without a published media row stay in the existing job UI.
3. One `useDeleteConfirmation` request owns a bounded queue of up to 500 unique items with two concurrent individual deletion requests. The server authenticates and authorizes each ID. Successes are removed locally before refresh. The dialog reports progress, retains failures and retries only unfinished work. An ambiguous failed request with no accessible owner row is reported separately as unverified. A gallery reload loses the client queue. The video service retains its tombstone and cancellation protocol. Database and storage operations are separate, so interrupted cleanup can require a retry.
4. Albums store only references. Each membership has exactly one foreign key to a video or photo, uniqueness per album, and cascading cleanup. The summary chooses the marked cover or the first remaining membership by creation time and ID. No album operation creates a storage object, conversion or preview. Album pages show 48 items with one lookahead row. The album index fetches groups of 100 and sorts locally. Shared views refresh on focus, access events and every 30 seconds while visible.
5. Security-invoker queries apply row-level security. Authenticated clients have no direct write privileges on the new tables. Owner-only procedures lock records and compare revisions. Group membership is evaluated at read time. Album grants feed the existing image, video and revocable storage checks. Album-only media appear through **Albums Shared with Me**. Removal does not revoke an unrelated individual share or public access. A temporary link is a separate capability. Each new request rechecks its token hash, expiry and membership. Previously received bytes cannot be recalled.
6. ZIP creation runs in the browser. One authorized source streams at a time through the existing playback and image gateways. The archive uses ZIP64, store mode, safe names and case-insensitive collision suffixes. Direct saving uses the browser file picker and aborts the writable on failure. Browsers without this API use a 128 MiB bounded archive and request a smaller selection above the limit. The server never builds a second archive. No new server-side archive job is needed.
7. The selection total uses playable video and photo sizes. Media information separately queries personal payload usage and an estimate based on distinct eligible storage keys. Thumbnails, processing scratch and retained copies can affect physical disk usage. The existing analytics registry and cache invalidation handle media deletion. Dashboards read fresh data on load or refresh. The disk collector still runs on its own schedule. No quota is debited for memberships.

## Database and API changes

Apply these files in order through the existing migration runner. They use the prior storage compatibility, Messenger sharing, analytics and temporary share schemas.

| Migration in `supabase/migrations/` | Contract |
| --- | --- |
| `20261212003000_media_deletion_references.sql` | Keeps the original video and photo deletion resolvers in the internal schema. Service-only wrappers exclude objects with other live bindings. Adds owner-only `selected_media_storage`. |
| `20261212010000_media_albums.sql` | Adds `media_albums`, `album_items`, `album_summary`, `has_album_link`, `album_media_page`, and `manage_album` for create, edit, add, remove, cover and delete. Up to 20 destinations and 500 items per request. |
| `20261212020000_bulk_media.sql` | `bulk_media` locks and merges through `media_sharing_rpc` for additive grants. Public and private changes compare the prior visibility and preserve grants. The transaction rolls back on a failed item. |
| `20261212030000_album_sharing.sql` | Adds `album_grants`, `album_sharing_rpc`, album read helpers, and the album-aware `media_access_for_user` wrapper. Extends `temporary_content_shares` with an album FK and replaces its two content checks within the migration. Adds `temporary_album_items` and service-only `read_album_link`. The existing owner check delegates non-album targets to its prior implementation. |

The existing `temporary-share` Edge Function accepts an album on POST and paged membership IDs on GET. Individual files, videos, photos and folders retain their existing protocol. The existing `delete-photo`, `delete-video`, `serve-media` and `serve-shared-image` endpoints remain in use.

## Personal album integration files and checks

- Gallery controls, cards and dialogs in `src/components/` include `VideoLibrary.tsx`, `PhotoLibrary.tsx`, `GalleryToolbar.tsx`, `MediaVideoCard.tsx`, `MediaContentMenu.tsx`, `GalleryAlbums.tsx`, `GalleryAlbums.css`, `AddToAlbum.tsx`, `AlbumLibrary.tsx` and `BulkMediaActions.tsx`.
- Selection and guarded removal use `src/hooks/useGalleryAlbums.ts` and `src/hooks/useAlbumRemoval.ts`. Queries and cross-tab notifications use `src/lib/galleryAlbums.ts`, `src/lib/albumSync.ts`, `src/lib/mediaAlbums.ts` and `src/lib/deleteMedia.ts`.
- Test files in `tests/` include `gallery-albums.mjs`, `media-collections.mjs`, `media-collections-harness.tsx`, `media-albums-db.mjs` and `public-previews.mjs`. Run `node scripts/run-ui-regressions.mjs media-collections public-previews` and `node tests/media-albums-db.mjs` with local fixtures. The 251-item fixture requires two media pages and two membership pages. Browser tests simulate the REST responses. The database suite applies the migrations to isolated PostgreSQL and checks actual policies, revisions, uniqueness, removals and cascades. The public preview test waits for the simulated image rejection before checking sign-in recovery.
- Safety notes are in `DELETE_SAFETY.md` and `MODAL_SAFETY.md`. The code graph is under `graphify-out/`. This update uses the existing schema and build flag. To roll back the interface, redeploy the previous frontend. Memberships remain valid.

## Original collections implementation files

- Build and test integration in `Dockerfile`, `compose.yml`, `package.json`, `package-lock.json`, `scripts/run-core-regressions.mjs` and `scripts/run-ui-regressions.mjs`. ZIP library pinned to `@zip.js/zip.js` 2.25.1.
- Routing and controller in `src/App.tsx` and `src/hooks/useMediaSelection.ts`.
- Under `src/components/` the files are `VideoLibrary.tsx`, `PhotoLibrary.tsx`, `MediaSelection.tsx`, `MediaSelection.css`, `BulkMediaActions.tsx`, `DeleteConfirmationProvider.tsx`, `AlbumLibrary.tsx`, `AlbumForm.tsx`, `AddToAlbum.tsx`, `MediaShareModal.tsx`, `TemporaryShareModal.tsx` and `TemporarySharePage.tsx`.
- Under `src/lib/` the files are `mediaAlbums.ts`, `mediaDownload.ts`, `deleteConfirmation.ts` and `temporaryShares.ts`.
- The four SQL migrations above and `supabase/functions/temporary-share/index.ts`.
- Under `tests/` the files are `media-albums-db.mjs`, `media-album-storage-db.mjs`, `temporary-album-link.mjs`, `media-collections.html`, `media-collections-harness.tsx` and `media-collections.mjs`.
- This report and the generated Graphify map, report, cache and manifests under `graphify-out/`.

## Original collections verification

Tests use synthetic accounts and objects in isolated PostgreSQL via PGlite, local HTTP fixtures, the actual Edge handler with fixture transports, and Playwright. No production content was tested or changed.

- TypeScript, ESLint, the core suite, the complete Chromium UI suite and both Vite flag configurations passed locally. ESLint reports a pre-existing unused disable in vendored picomatch. Vite warns about large chunks. The deployment transaction preparer accepted all four migrations. No remote GitHub CI run was triggered.
- Graphify rebuilt the code map with its optional SQL parser. The final query located both the selection controller and storage RPC. The map contains 3,524 nodes, 8,479 edges and 186 communities. The top-level Playwright test has no extracted symbols. Its scenarios are covered by running the test directly.
- Database tests covered duplicate and cross-owner writes, stale revisions, covers, removals, sharing and visibility, 500-item changes, rejection above that limit, literal search, and 502 distinct items across 11 pages. A separate storage fixture used the real media access functions, personal storage view, deletion guards and saved grants. Catalog records matched before and after album changes. Live access, saved URLs, image resolution and playback stopped after revocation. The tests exercised rejection of late worker output, cancellation, cleanup retries and shared-object exclusions.
- Link tests covered owner enforcement, token hashing, metadata, a byte range, invalid children, removal and re-addition, expiry and revocation. There is no new public storage URL.
- The focused browser suite exercises keyboard and card selection, shown-only selection, reset, mixed ownership, sharing, visibility confirmation, album creation and navigation, ZIP contents and interrupted direct writes, partial deletion and retry. Chrome, Edge, Playwright Firefox and WebKit passed desktop 1366×900, phone 390×844, landscape 844×390 and tablet 768×1024 checks. The direct writer is simulated. Browser downloads were extracted and compared to the fixture bytes.
- WebKit iPhone layout and hit-testing tests and Firefox Android layout tests passed with simulated mobile environments. Physical Android and iOS, native Safari, a real multi-gigabyte ZIP, live FFmpeg and production-scale concurrent workloads remain unverified. Browser fixtures mock Supabase responses. The database tests separately run real SQL against synthetic schemas. No manual production or staging sign-off has been performed.

## Deployment and recovery

1. Review on a non-production branch. A successful GitHub CI run after a push to main starts `.github/workflows/deploy.yml` on the production runner. Do not push to main for testing. Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:core`, `npm run test:ui` and `npm run build` with the pinned browser runtimes. The focused command is `node scripts/run-ui-regressions.mjs media-collections`.
2. Point the existing deployment scripts at an isolated staging stack. Confirm the previous migration ledger and a recoverable database and storage snapshot. The automated workflow calls `scripts/backup-database.sh` before deployment. Its compressed database dump excludes physical object storage. Verify the archive and test restoration into a separate database. Retain the matching web image and function bundle.
3. Keep `VITE_MEDIA_COLLECTIONS=false` initially. Deploy the migrations through `scripts/apply-migrations.sh` and synchronize the functions through `scripts/sync-functions.sh` as part of `scripts/deploy.sh`. Check all four ledger entries, the new RLS policies, REST schema refresh and service privileges. Schedule the temporary share constraint update during a low-traffic period because it takes a table lock. The frontend flag alone does not disable database grants or RPCs.
4. Set `VITE_MEDIA_COLLECTIONS=true` in the staging app environment and rebuild the web service. Use two disposable accounts, a group and test media. Compare object counts and hashes before and after album edits. Exercise signed playback, thumbnail, ZIP and temporary link requests before and after revocation. Check actual quota and dashboard refresh after permanently deleting only the fixtures. Confirm real-device playback and an interrupted large download before production rollout.
5. To hide the interface, rebuild with the flag false. Existing shares and links stay active. For a permissions incident, restrict access at the gateway and use a reviewed server-side rollback or forward fix. Do not rely on hiding controls to revoke access. Preserve the new tables and ledger. Restore a backup to an isolated instance first and reconcile newer writes and storage versions before any authorized recovery. Rolling back the web build cannot restore permanently deleted media.
