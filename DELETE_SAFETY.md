# Delete-action inventory

The personal gallery album badge and album bulk toolbar share `useAlbumRemoval`.
The confirmation names the album and item or selected count. Only its guarded
`onConfirm` calls `manage_album` with the remove action, album revision and typed IDs.
Removing a membership ends access through that album, including its link snapshot.
Originals, other memberships and independent grants remain. Add to Album never removes items.

File Manager Delete moves the selection to Trash; Shift+Delete, Shift-click on
the bulk Delete button, and holding Shift when choosing the menu's Delete action
request permanent deletion through the same shared confirmation. The menu label
changes to Delete forever while Shift is held. Keyboard handling ignores editable
fields, repeat/composition events, other modifiers, open menus and modal layers.
Only owned selections are eligible. Targets/counts and recursive folder contents
are captured before confirmation; Cancel performs no mutation.

File Manager reports progress inside the same locked confirmation. Each selected
root counts once. For permanent deletion, the worker's verified files and previews
advance the current root's share of the bar. A single atomic move to Trash has
no intermediate count, so it shows an activity bar and elapsed time. The dialog
uses the existing status reads and the list refreshes quietly after success or
partial failure. Retries retain completed roots and the original request IDs.

After confirmation, `trash_user_file` receives the selected root path and type.
It marks the owner's live metadata for that item and its descendants in one
transaction under RLS. Retrying returns the saved root Trash timestamp and
preserves descendants that were already in Trash.

For a confirmed permanent deletion of a live item, the existing Trash preparation
runs first inside onConfirm, then the existing delete-user-file helper rechecks
that exact saved Trash identity. No server permission or confirmation bypass was
added. Failed cleanup leaves the prepared item in Trash and retains its timestamp
for retries; completed targets are skipped. All mutation callers remain inside
the existing guarded callback. No production records are changed by browser tests.

For a transition into Trash that changes only the timestamp, the metadata
guard checks the existing file binding by object ID, bucket and decoded path.
Unchanged virtual folders keep their catalog identity. Structural updates,
restores and legacy storage still use the full guard. A database cancellation
of the atomic Trash step rolls back that move. The UI distinguishes this from
a later storage failure and never starts permanent cleanup without a confirmed
Trash timestamp for that target.

Unicode File Storage names keep the existing virtual paths, public IDs, ownership,
Trash state and transfer receipts. The server resolves unsupported object-API
characters through the private `users/<owner>/files-utf8/` namespace. Permanent
deletion resolves actual objects by catalog identity; its pending-storage guard
decodes both file namespaces before checking the saved folder tree. Preview
invalidation uses the virtual path for encoded keys. No deletion caller, automatic
tracking cancellation or confirmation bypass is added. Saved transfers still
resume only in the existing confirmation's `onConfirm`.

Retired migration duplicates have a separate operator-only cleanup gate. A DB
operator verifies the manifest, backups, current resource binding and both
copies before creating exact-identity intents that expire within 15 minutes.
While claims and library writes are paused, only service-role Storage DELETE
requests matching a still-retired alias and its unchanged active replacement may
pass. Empty legacy folder markers require the migrated metadata folder. Current
objects, unknowns, uploads, expired intents and browser roles stay blocked. The
operator removes bytes through Storage API and verifies the result; aliases and
receipts remain. No frontend action, public cleanup RPC, confirmation bypass or
second caller of an application delete helper is introduced.

UUID location compatibility keeps every existing photo/video deletion caller in
its current confirmation's onConfirm. The photo helper now calls delete-photo;
that route independently verifies Auth, current owner and active account, resolves
only the resource's active/verified retained objects, and retains its row until
all Storage API removals succeed. Errors remain retryable. Migration aliases stay
retired after resource deletion, so rollback bytes never revive public access.
The privileged resolver cannot be called by browser roles. No confirmation flag
grants backend permission, and no second unguarded delete caller was added.

Permanent file/folder deletion starts only in the shared confirmation's onConfirm.
It calls delete-user-file, which derives the owner
from verified Auth and rechecks the saved Trash timestamp, folder type, complete
tree and active transfers. Private retry receipts block path replacement/restore
during cleanup. Retained aliases are removed before current objects via Storage
API; completed removals disappear from the retry queue. The backend finishes
metadata cleanup only after no authorized objects remain. A lost final response
can retry even after the file's source FK has already removed its metadata row.
Browser roles cannot create/finish receipts or access the privileged resolver.
The former direct metadata-delete branch and raw legacy-bucket deletion loop were
removed from FileManager; no unguarded caller was added.

Single-final video publication adds only internal cleanup of newly uploaded
staging inputs after confirmed Ready publication. Failed/ambiguous inputs remain
for retry. The retry cleaner accepts only the new canonical final contract and
the exact final catalog identity/version captured at publication. It never
sweeps legacy originals, unknown/TUS files or existing permanent content. Operator
drain control pauses both claims and automatic cleanup. No UI delete helper or
unconfirmed user deletion caller is introduced; existing confirmations and
backend ownership/claim checks remain in force.

Direct group media uploads add a destination/grant only, with no new delete caller.
Existing rollback remains limited to newly staged, uncommitted upload paths.
Group deletion removes completed media grants and preserves owned originals.
Pending jobs retain destination intent; missing membership/group fails publication
atomically rather than publishing elsewhere or deleting existing library content.
Group processing cards reuse the existing confirmed retry/delete-upload controls.

Messenger **Delete Group with Content** (conversation menu and Site Administrator
group directory) uses `useDeleteGroup`, which calls `messenger_groups_rpc('delete')`
only inside `useDeleteConfirmation.onConfirm`. The named, permanent-for-everyone
warning distinguishes administrator deletion and preserves library videos/photos.
The shared provider blocks outside/Escape dismissal and duplicate pending requests;
errors remain for Cancel/retry. A stable request ID makes uncertain retries safe.
Server authorization requires an active authenticated owner or site administrator;
group admins cannot delete for everyone, including through the older Delete Chat API.
The transaction scrubs Messenger attachments into existing cleanup queues, cascades
group records/notification delivery jobs/media grants, and broadcasts before members
are removed. Only Messenger attachment paths enter physical cleanup, never library
media. Text-free deletion receipts remain for retry safety.

Video/photo People + Groups sharing uses `MediaShareModal`. Removing saved person,
group or public access requires the same shared confirmation; the atomic owner-only
RPC runs inside its `onConfirm`. Unchanged grants retain their timestamps. Cancel
preserves draft choices; errors keep the confirmation open; successful saves close.

Admin Statistics Reset All Statistics uses `useDeleteConfirmation`; only its
`onConfirm` invokes `admin_reset_statistics`. This changes a reporting timestamp,
preserves content and raw analytics, and writes a private reset audit entry.
Cancel/outside/Escape/pending/retry protections come from the shared provider.
The RPC independently requires an authenticated, active administrator.

Admin analytics add only cascading derived records and cache invalidation. They do
not add deletion controls, deletion history or another caller of a delete helper.
The existing sharing Save RPC now preserves unchanged grants; actual saved removals
still use the same owner check and confirmed UI operation.

Audit remediation adds database guards for Auth deletion, administrator demotion
and disablement: the last active administrator cannot be removed. Account deletion
still does not automatically remove uploaded storage bytes. No new user-delete
caller is added. Unfinished Move/Copy/Restore operations use owner-bound durable
receipts; their Resume mutation runs only inside the shared confirmation's
`onConfirm`. Saved source versions/destination identities are checked before
continuation. An uncertain copy destination stops for review, never overwrite.

All destructive UI operations use the application-level confirmation provider.

Files/Folders Delete still marks the owned tree as Trash inside `onConfirm`.
When Paste/Move/Rename needs that deleted name, its server plan first preserves
the fully trashed payload under a unique path; it never removes bytes or clears
Trash flags. Original names/locations remain available for Restore. Restore uses
the same conflict choices as transfers; replacing a live destination remains
inside the existing deletion confirmation. Permanent deletion uses the same
confirmed helper and saved Trash identity, including the complete archived folder tree.
The archive plan retains completed steps for retries after partial failure.

Content cards now share `ContentContextMenu`; their Delete actions still enter
the same confirmations. Temporary-link revocation/replacement and removal of
public access from the new media menus also use `useDeleteConfirmation`. File
conflict Replace preserves the named existing file/folder tree under a unique
name, then moves it to Trash, entirely inside `onConfirm`. The incoming transfer
runs in that same callback. Partial replacement retries retain completed steps,
refresh actual state and keep errors in the confirmation. No additional permanent
delete helper or unguarded Trash caller is added. See `CONTENT_CONTEXT_ACTIONS.md`.
It captures the target before displaying the warning, focuses Cancel, traps focus,
makes the underlying application inert and prevents outside/Escape dismissal.
Only the confirmation button runs the callback. A synchronous lock guards duplicate
requests; errors leave the dialog open for Cancel or retry.

| Surface | Guarded operation | Server authorization |
| --- | --- | --- |
| Video gallery cards | Permanent video, stored versions and preview deletion | `delete-video` validates session; owner-bound RPCs, worker cancellation and storage cleanup precede record deletion |
| Video processing cards | Cancel/delete queued, running or failed uploads | Same confirmed `delete-video` operation; waits for worker acknowledgement before cleanup |
| Photo gallery cards | Permanent photo, preview and thumbnail deletion | Media/storage ownership policies |
| File Manager menus and right-click menus | Move files/folders to Trash; Shift requests confirmed permanent deletion | Owner-only metadata policy and delete-user-file authorization |
| File Manager Delete / Shift+Delete keyboard and Shift-click bulk Delete | Counted owned selection; Shift requests permanent deletion with recursive-folder warning | Same owner checks, Trash preparation and authorized cleanup |
| Trash rows, menus and Delete All | Permanently delete files/folders and contents; Delete All captures every owned Trash metadata page, including unexpanded descendants | Owner-only storage and metadata policies; saved Trash state is rechecked before each target |
| File Manager bulk actions, including Tree View selections | Counted selection with recursive-folder warning | Same ownership policies for each target |
| Shared-content listings | Owner actions use the same guards; recipients remain read-only | Sharing grants allow reads, not deletes |
| Admin user management | Delete named account; explain database cascades and storage limitations | `admin-users` authenticates and checks administrator role; self-deletion remains blocked |
| Pending registrations | Approve consumes the pending row only after account creation; Reject retains the record with rejected status | Admin-only approval transaction/review endpoint |
| Video/photo cards and viewers, including public galleries | Reversible reaction toggle; latest user instruction explicitly removes separate removal actions and confirmation | RPC binds the toggle to `auth.uid()` and checks media access |
| Share dialog | Save removal of individual or Everyone permissions | Owner-only sharing RPC |
| Video edit dialog | Save deletion/replacement of an existing preview | Owner-only video/storage policies |

Sharing selections and preview edits are drafts until Save. If saving removes
existing data/access, confirmation appears before saving. Cancelling the confirmation
does not issue the mutation. Changing a reaction to another type remains an update;
removing it is a direct reversible toggle without confirmation. Favorite toggles change a reversible boolean,
without deleting the file or its metadata record.

Captured/uploaded video preview data URLs are decoded locally; the production
connect-src policy blocks fetching them. Replacement still runs only inside the
existing confirmation's `onConfirm`, validates/uploads before saving the video row,
and removes the old preview only after the new path is saved. A failed upload
retains the original preview, captured draft and retryable confirmation.

Media records are retained until storage cleanup succeeds. Storage and database
operations are not one distributed transaction: partial storage failures are
reported explicitly and retries can finish the cleanup. Folder/bulk failures reload
actual state, retain remaining selections, and skip fully completed targets on retry.

Trash's Delete All uses the same confirmed deletion callback as individual and
selected-item deletion. Its warning counts all files/folders, including nested
metadata, and explains permanent removal. Search results never supply its targets.
Restored/live descendants stop cleanup; folder metadata is removed after deeper
rows so partial failures remain retryable. Empty/loading Trash and pending requests
disable the action. Outside clicks and Escape retain the shared confirmation.

Analytics cache invalidation uses an explicit non-null cache primary-key predicate.
PostgREST preloads `safeupdate`; a cache DELETE without WHERE would roll back the
confirmed source deletion and leave a blank card after successful storage cleanup.
The forward migration `20261003010000_safe_analytics_cache_invalidation.sql` fixes
both source-removal and ownership-change invalidation without disabling this guard.

Video deletion retains a private server-only tombstone to prevent late publication.
The server removes the original, processed video, all previews under the video's
directory, related preview jobs and staging objects using their actual Storage
catalog keys (including Admin-configured base directories). It verifies the catalog
is empty before deleting records. Cancelled worker tasks terminate the decoder
process group and release their local temporary directory before acknowledging.
Completed upload jobs only refresh the video gallery; they never render Ready cards.

After successful media processing or confirmed video deletion, `media-receipt-cleanup`
checks immediately on startup and waits 600 seconds between passes. Each pass
pages through the last 20 minutes of completions and revisits older records
in bounded pages. The health check allows 900 seconds between heartbeats.
It removes only matching orphaned TUS receipt JSON files under `staging/uploads`
or legacy `media-staging` once the corresponding payload is absent. The private tombstone
retains the upload/preview job IDs needed for this cleanup. The cleaner validates
the owner, job, version and metadata identity, and never removes media payloads,
saved uploads, unconfirmed records or receipts whose payload still exists.

For those same confirmed jobs, the cleaner also attempts non-recursive `rmdir`
on `source`, `preview` and finally the job UUID directory, including jobs whose
receipts were removed on an earlier pass. It stops below the owner directory.
On Linux, directory descriptors pin each component without following symlinks.
The filesystem refuses removal when any entry remains or arrives concurrently.
No user-created folder, live upload or permanent media path is a cleanup target.

Other `.remove()` calls in uploads roll back newly created, uncommitted files after
failed uploads; they never implement a user-facing Delete action. JavaScript
Set/Map cleanup does not delete stored application content. There is no separate
pending-registration Delete button, storage-location Delete UI or viewer Delete
action beyond the surfaces listed above.

The database audit removes File Manager's browser rollback after a lost metadata
response: file metadata now commits with the Storage catalog. Worker compensation
is limited to new, unpublished uploads; the retry cleaner excludes older audited
objects, ready media, active claims and retained failed-video sources. Preview
cleanup first resolves a possibly committed Ready update. No new user-facing
delete caller or repair action is added.

File-preview jobs are derived data. Source deletion, replacement, move, Trash or
account deletion invalidates their cache through database triggers/cascades.
The preview worker removes cached PDFs through the Storage API and retries failed
cleanup. Cancellation terminates the decoder before temporary files are removed.
This internal cleanup never deletes or modifies original uploaded documents.

## Messenger

Call history uses the existing confirmed message/clear/chat deletion operations;
no separate history-delete caller was added. Hiding/deleting a history entry does
not end its call or erase private call metadata. Ending/declining a call changes
its session state; it does not delete saved history. Expired SDP/ICE rows are
internal temporary signaling cleanup and contain no recorded media.

Message Delete/Retry Deletion, Clear Messages, Delete Chat, Discard Pending Draft, Remove Group Member, Leave Group and Block User
are routed through `useDeleteConfirmation`; the mutation occurs only in
`onConfirm`. Message warnings name the text/attachment and accurately describe
the selected per-user/everyone scope. Single-message deletion removes the entire
card for the chosen scope; only private tombstones and reply IDs remain. Reply
references show “Original message deleted” after global deletion. Server visibility
excludes deleted/deleting rows in history, snapshots, pagination and inbox previews.
Authenticated private-channel deletion events remove cards immediately; per-account
in-memory tombstones also reject stale responses. Attachment/reaction cleanup and
server authorization stay in the existing confirmed RPC. Clear Messages counts
the affected history and captures its last sequence before confirmation; later
messages survive. Direct-chat deletion for oneself hides only that inbox entry,
preserves history and permits a new message to restore the chat. Group deletion
for oneself leaves the group; group deletion for everyone requires the Owner or a
Site Administrator. A Messenger group Admin is not a Site Administrator.
All scope choices use the shared confirmation and mutate only inside `onConfirm`.
Saved hide state, history cutoffs and text-free request receipts make retries safe.
Everyone deletion atomically revokes attachment/preview access, removes reactions
and queues permanent source/cache cleanup in the existing retryable worker queues.
Membership removal/leave revoke access and retain history; blocking retains
history and leaves groups unaffected. Failures keep the confirmation available.
The server checks the authenticated author/membership or group role independently.
Search, history, snapshots, shared files, attachment downloads/previews and unread
counts use the same per-user visibility rules; hides never delete others' data.
Unsent attachment cancellation targets only newly reserved uncommitted objects;
derived-cache/reservation cleanup is internal and cannot delete library content.
Message reaction removal uses the existing immediate reversible-toggle exception,
with a pending guard and one database reaction per user/message.

- File Manager unfinished-transfer **Stop tracking** is confirmed through the shared provider.
  The owner-only RPC discards recovery tracking, retains completed files and moves,
  and performs no physical deletion or rollback.
