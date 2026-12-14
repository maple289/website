# File operations and storage integrity

## Folder upload progress and recovery

The File Manager keeps the listing visible behind the upload dialog. Preparing
folders counts processed folder entries, including existing destinations. The
file stage tracks bytes, with item counts for zero-byte batches. Only confirmed
results count as saved. Failed items appear first in the paged results.

The browser skips a file when it cannot obtain the file handle or read a
resumable upload chunk within 60 seconds. Review device permissions and security
alerts. The browser cannot determine whether antivirus quarantined the file.
Unreadable handles require fresh selection. Directory enumeration errors still
stop discovery because the browser cannot report the missing contents.

Folder discovery allows 60 seconds for each readEntries batch or each
directory iterator step. Each new read starts its own timer. A timeout
identifies the affected folder and discards the partial list before any
upload starts. Confirming Cancel all releases the dialog immediately during
discovery. Late browser responses cannot affect the next upload.

During transfers, two minutes without progress triggers a check for a committed
object. A deliberate pause suspends the inactivity timer. A standard upload
that receives HTTP 504 gets one automatic retry only after the owner's catalog
confirms the destination is absent. Overwriting stays disabled. Unknown outcomes
are reported to the user. For a cancelled upload, reopen the original parent
directory and use Upload → Continue folder upload with the original folder.
Existing files are compared by path and size, without a content hash comparison.

The authenticated upload and download routes carry keys containing a plus sign
or a web.config segment outside the public URL. Keep IIS request filtering enabled.
See FILE_UNICODE_NAMES.md for the separate storage component limit.

## Findings before implementation

Graphify and source review, 13 December 2026, baseline 2a6d673.

* FileManager drives the queue. Add Files, Add Folder and drops share a serial plan. The browser must retain access to the source file. Abort stops local requests but cannot establish whether the last upload committed. Existing continuation compares the path and size only.
* The File Manager and media uploader use separate TUS clients, with a token captured at start. Neither validates each server-supplied continuation URL. The production deployment uses myhostage.ca with /video/ for the frontend and root API routes. IIS previously rejected long encoded URL segments before Caddy or Storage. Changing the domain alone does not address that limit.
* The 20261012040000 transfer planner saves immutable plans, source UUIDs, versions, timestamps, confirmed destination IDs and metadata checkpoints. fileOperations.ts executes storage requests and checkpoints in the tab. Moves can be recognized by stable object ID. An unacknowledged copy with an unknown destination ID needs review. Restore and replacement can include nested Trash preservation plans.
* The 20261210010000 Trash RPC updates a subtree transactionally under RLS. The December 13 listing and binding migrations eliminate repeated catalog scans. The 20261108050000 permanent deletion receipt protects a root while delete-user-file drains pages via Storage. It enumerates current paths each time and checks the catalog before finalizing. There is no independent disk verification or browser-independent scheduler.
* Current and legacy buckets, hex-encoded names, retired aliases and exact object versions matter. Catalog triggers normally synchronize metadata, while uncommitted TUS data can exist without a catalog row. The 20261109010000 retirement gates require a verified manifest, maintenance and specific intent. Never infer delete permission from a missing row. The previous incident included both orphan receipts and partial payloads.
* Video and photo deletion have separate authorization and lifecycle rules. FFmpeg, staging and preview workers run independently and own separate leases, scratch data and cleanup. Keep those paths separate. The existing receipt janitor is restricted to confirmed video deletions.
* File Manager usage sums live catalog metadata. Physical space includes Trash, staging, previews and partial uploads. Quota, application statistics and disk consumption therefore differ. Albums are virtual. The existing database integrity script compares a snapshot to disk and protects unknown files. AdminPage has storage configuration and statistics but no persistent scan workflow.
* Multiple UI catch handlers display raw error.message, including FileManager, sharing, media edits, authentication and confirmations. Browser transport failure does not establish server failure.
* CI runs core, browser, storage, and worker regressions. A successful main push starts an automatic production backup and deploy. Development checks must use synthetic data and isolated storage.

## What changed

The existing transfer plan and deletion receipt remain authoritative. The new queue adds execution state, verification checkpoints, a stable reference and an event trail in the private schema. The UI submits each confirmed top-level item separately. A browser close cannot stop a request that has already been accepted. Unsubmitted siblings and later phases of a replacement still require the browser. The backup move, archive and replacement are separate operations. If interrupted, inspect the destination and Trash before starting another replacement.

* An authenticated owner requests a plan using the existing RPC. `submit_file_transfer` validates it against the owner's current source and outstanding reservations. The worker uses the current Storage resolver, preservation branches and original checkpoints. It hashes bytes in 1 MiB blocks, asks Storage to copy or move, checks the returned copy identity or the stable move ID and compares the destination hash, version and size before committing. The worker never implements a move by unlinking a source. A lost copy response without a durable ID goes to review. Even matching names and sizes cannot resolve that case.
* `submit_file_removal` performs Trash atomically. Permanent removal also opens a deletion receipt and snapshots the authorized catalog objects, retained aliases and known preview identities. Existing preview cleanup remains responsible for removing previews. The worker uses the Storage API for exact payload keys in batches of at most 50. `file_deletion_batch` requires catalog absence and a disk check before finalization. A surviving payload, missing mount, changed version or unexpected object prevents success. The permanent deletion confirmation includes all folder contents. Older unversioned deletions and pre-existing untracked physical remnants are never adopted as worker authorization.
* `claim_file_work`, `file_work_event`, `transfer_work_step` and verification RPCs are service-only. Each job has a five-minute renewable lease with a new token per claim. A shared local lock serializes worker instances on one host. Retryable failures back off from ten seconds with a five-attempt limit. Account state, maintenance, owner paths and catalog identity are rechecked. Cancellation stops outstanding transfer steps, preserves completed destinations and never rolls back data. Review both paths after cancellation. Old clients cannot resume a managed transfer through their unfinished list.
* `file_work_history` and `file_work_control` expose owner-scoped history and guarded recovery. Administrators can read state transitions, timestamps, attempts, status codes and references without private operation paths. References identify saved jobs. No client exception payloads or bearer tokens are logged. An interrupted RPC response is reconciled using the same UUID. If status cannot be read, check Operations before resubmitting.
* All upload entry points keep the same serial plan. Pause drains a standard file. Large uploads suspend TUS without termination. Skip aborts one file. Cancel all uses the shared confirmation and preserves completed work. Reselect the original file in its original destination, or use Continue folder upload. When Web Crypto and local storage are available, the browser keys the TUS URL by destination and hashes of all 6 MiB chunks. URLs must match approved origins and the recognized Supabase bucket, key and UUID format. A missing or expired session may restart. A permission error cannot silently create a second session. The URL contains an encoded object key, so treat browser site data as private. There is no stored file content or token. Unknown session formats fall back to a new non-overwriting upload. Pre-existing same-size files are marked as kept, without claiming their bytes were verified. The tab must stay open for uploads.
* Error presentation uses known status and database codes for sign-in, access, quota, contention, conflicts, timeouts and unavailable services. Operation failures include a reference when one exists. Unexpected transport text, credentials, UUIDs, paths and database details are filtered. Existing purpose-specific messages, including listing timeouts, take precedence where useful. This is presentation hardening. Never include secrets in server error text.

## Storage Integrity

The admin-only `integrity_console` shows worker heartbeat, outstanding receipts, recovery actions, scan history, per-category totals and 50-row result pages. A sidebar indicator signals findings. Review Results lists evidence and Export Report downloads sensitive NDJSON for the selected run. Restrict exports to administrators. The last 30 completed scans are available in the selector. The audit records are persistent. Monitor database growth and archive them under the site's retention policy.

The worker reads catalog pages of 100 and checks the corresponding disk versions under the configured global bucket and tenant. It walks only users, user-files, user-images, user-videos, media-staging, file-previews and cache. The worker skips symlinks, unexpected devices and ambiguous entries. It checks file metadata, media and preview references, Trash, migration aliases, staging and deletion targets. Untyped leftovers and unbound generated resources are review-only. Expiration and inactivity of a recognized TUS pair are signals for investigation. They never authorize deleting a payload. Concurrent uploads may change the inventory during a scan. Repeat the scan after writes settle.

Logical File Manager size includes Trash. Catalog bytes include the scanned buckets. Physical size sums regular file lengths in scope. Temporary usage includes scanned media-staging and recognized expired pairs. These are overlapping measures. The worker does not inventory FFmpeg scratch, external backups or the entire host filesystem. Recovered space counts allocated blocks for verified sidecars actually unlinked, not estimated file size or a guaranteed change to filesystem free space. Hard links and mount failures prevent cleanup. Personal and administrator analytics refresh from existing authoritative queries. Albums have no extra file cost.

### Cleanup boundary

Scanning has no permission to remove content. Only a detached JSON upload receipt in an approved user files subtree can qualify. It must match a completed permanent deletion with verified object ID, version and owner, a valid upload identity and exact metadata. A second completed observation must establish unchanged evidence across the grace interval. Catalog rows, application references, migration mappings, unresolved work, sibling uploads, changed fingerprints and unexpected filesystem entries block removal. Selection uses finding IDs from the latest completed scan. The server checks selected count and size. A single explicit confirmation submits `cleanup_verified_receipts`. The worker calls `cleanup_step` before each candidate, reopens directory components without following links and verifies file identity and hash. Skips are recorded separately. A crash between unlink and checkpoint can undercount recovered space. Re-run a read-only scan before any further action.

No generic remove-path endpoint exists. Unknown payloads, abandoned partial bytes, obsolete aliases and historical deletions without exact evidence require separate investigation. Use the existing verified retirement workflow for migration cleanup. Never authorize removals based on an extension or missing row. Keep other writers away from receipt directories during privileged cleanup. Database checks and filesystem operations cannot form one transaction.

## Deployment and recovery

1. Use a staging clone and synthetic accounts. Save a consistent database backup and matching Storage snapshot, record image digests and configuration, and test restoring both together. Review available disk space and outstanding legacy receipts. Do not send secrets or exported paths to public logs.
2. Apply the seven 20261214 migrations in filename order through `scripts/apply-migrations.sh`. They add queue state, frozen removal targets, transfer checkpoints, reports, the admin console RPC, cleanup audit records and scheduling. They retain existing records and authenticated access controls. PostgREST must reload the schema. Ensure the service and anon roles match the deployment. No production migration has been run for this change.
3. The frontend and worker are staged behind `VITE_FILE_OPERATIONS=false` by default. For staging, set the app environment line exactly to `VITE_FILE_OPERATIONS=true`. The deployment script builds the existing media-worker image and starts the file-operations Compose profile before the frontend cutover. Verify a single Docker host, the shared lock volume, the configured Storage bind mount, GLOBAL_S3_BUCKET, STORAGE_TENANT_ID and a readable users directory. Keep FILE_WORK_MOUNT_MODE=ro. Do not run independent replicas on different hosts. A missing heartbeat prevents new managed transfers and deletions.
4. Check worker health and history. Exercise disposable folder copy, restore, move, deletion, partial uploads, lost acknowledgments, replacement safety, worker and Storage restarts, permissions and physical checksums with the deployed Supabase version. Verify copy response IDs, native move semantics, storage mount permissions and TUS Location headers behind the actual proxy. Confirm the proxy accepts long encoded upload IDs. Validate browser cancellation and sign-in recovery. Review read-only scan results and logical totals. A daily scan at 03:00 UTC, seven-day grace, automatic retry and console alerts are the defaults. Set FILE_SCAN_ZONE in the runtime environment to a PostgreSQL time zone to change the schedule.
5. Keep both cleanup gates off during deployment. Only after successful Linux/staging removal, race, restart and restore tests, a separate operator decision can set FILE_RECEIPT_CLEANUP=verified and FILE_WORK_MOUNT_MODE=rw in the worker environment and recreate that service. Use a tightly restricted mount and trusted operators. Unattended receipt cleanup additionally requires FILE_AUTOMATIC_RECEIPTS=verified and a separate explicit admin confirmation. General payload removal remains unavailable.
6. To roll back, disable automation, restore the read-only mount and stop accepting new managed requests. Drain accepted work or stop the worker and keep all receipts for reconciliation. Rebuild the previous frontend with the flag off and explicitly stop the file-operations service after draining. Leave the additive schema and guards in place while receipts exist. Never drop a receipt to unblock a path. Restore the matching backup pair in isolation if a rollback of stored data is needed and reconcile any writes since the snapshot. A previous build cannot recreate permanently removed bytes.

A main-branch push can start backup and automatic production deployment. Run staging checks before a release. No production testing, Git push or deployment is part of this local verification.

## Local verification and remaining release checks

* The core runner passed all 47 suites. New PGlite checks cover ownership, lease expiration and fencing, duplicate requests, cancellation, conflicts, lost responses, hashes, version changes, recursive transfers, empty folders, exact tree deletion, prior Trash preview identity, history, report access, cleanup gating, grace periods, reference changes and scheduling. With the new write guard, one isolated run moved 1,394 folders and 365 files to Trash in 143 ms. This is a synthetic measurement, not a production latency target.
* Six Python worker tests passed using temporary local files and simulated service responses. They cover absent payload checks, SHA-256 verification, interruption after storage changes, scan classification, expired uploads, stale evidence, disk full and connection errors. POSIX-only successful unlink checks are included for Linux CI. Windows ran the refusal and mutation-detection branches.
* The browser suite passed in groups after targeted reruns. An early concurrent run timed out on albums and PDF previews. The listing timeout now retains its targeted explanation. The transfer failure test checks the friendly message and absence of raw server text. The Messenger permission test retains its useful existing denial. The admin and operations fixture verified confirmation guards, lost submission response, actual tab closure, reopening and history at 1440 and 390 px with simulated server state. The legacy Trash and delete shortcut suites, mobile session tests and both temporary-link hosting bases passed.
* Playwright Chromium, Firefox and WebKit passed folder and file upload checks at 1440 and 390 px, including pause, resume, skip, cancel, retry, byte comparison and reselecting a large file after reload. WebKit exposed a request after pagehide which now waits for a restored page. These are engine and viewport tests. Native OS dialogs, physical phones, installed Safari, production TLS and proxy behaviour remain unverified.
* TypeScript, lint, Vite builds and migration transaction preparation passed. Lint retains an existing vendor warning. Vite reports large bundles. The Compose files and CI YAML parsed. Docker is unavailable here, so Compose normalization, actual Storage and database restarts, the Linux worker container and production rollout have no local pass. Tests simulate server interruption using isolated claims, physical fixtures and mocked responses. There is no end-to-end test of a live Supabase worker surviving a host reboot or a real transfer tab closure.
* Trace a failed operation in Storage Integrity using its reference. Review owner and receipt evidence before retrying. Keep originals, receipts and unknown objects intact if ownership, versions, checksums, storage layout or server status are unclear. The updated Graphify map includes the worker, queue, dashboard and seven migrations.

## Source and test manifest

- `.github/workflows/ci.yml`
- `compose.yml`
- `deploy/media-worker.compose.yml`
- `Dockerfile`
- `FILE_RELIABILITY.md`
- `scripts/deploy.sh`
- `scripts/run-core-regressions.mjs`
- `scripts/run-ui-regressions.mjs`
- `services/media-worker/file_work.py`
- `services/media-worker/integrity.py`
- `services/media-worker/test_file_work.py`
- `src/components/AdminPage.tsx`
- `src/components/AdminStatistics.tsx`
- `src/components/AlbumForm.tsx`
- `src/components/AuthModal.tsx`
- `src/components/BatchUploadModal.tsx`
- `src/components/BulkMediaActions.tsx`
- `src/components/DeleteConfirmationProvider.tsx`
- `src/components/EditPhotoModal.tsx`
- `src/components/EditVideoModal.tsx`
- `src/components/FileManager.tsx`
- `src/components/FileShareModal.tsx`
- `src/components/FileTree.tsx`
- `src/components/FileWorkHistory.tsx`
- `src/components/FolderDestinationPicker.tsx`
- `src/components/MediaContentMenu.tsx`
- `src/components/MediaShareModal.tsx`
- `src/components/PhotoUploadModal.tsx`
- `src/components/StorageIntegrity.tsx`
- `src/components/TemporaryShareModal.tsx`
- `src/components/TemporarySharePage.tsx`
- `src/components/UploadModal.tsx`
- `src/components/UserStatistics.tsx`
- `src/components/VideoProcessingJobs.tsx`
- `src/context/AuthContext.tsx`
- `src/context/NotificationContext.tsx`
- `src/hooks/useAlbumAddition.ts`
- `src/lib/fileOperations.ts`
- `src/lib/fileStorage.ts`
- `src/lib/fileWork.ts`
- `src/lib/mediaUploads.ts`
- `src/lib/messenger.ts`
- `src/lib/operationErrors.ts`
- `src/lib/uploadQueue.ts`
- `supabase/migrations/20261214010000_file_work.sql`
- `supabase/migrations/20261214020000_verified_file_deletions.sql`
- `supabase/migrations/20261214030000_transfer_work.sql`
- `supabase/migrations/20261214040000_storage_integrity.sql`
- `supabase/migrations/20261214050000_integrity_console.sql`
- `supabase/migrations/20261214060000_verified_receipt_cleanup.sql`
- `supabase/migrations/20261214070000_schedule_file_work.sql`
- `tests/content-context.mjs`
- `tests/deployment-compose.mjs`
- `tests/file-work-db.mjs`
- `tests/file-work-ui.mjs`
- `tests/folder-uploads-ui.mjs`
- `tests/large-folder-trash.mjs`
- `tests/operation-errors.mjs`
