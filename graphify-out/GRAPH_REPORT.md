# Graph Report - Project  (2026-12-18)

## Corpus Check
- 548 files · ~419,685 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 70 file(s) not represented in the graph (top: .log 26, .css 24, (none) 11)

## Summary
- 3887 nodes · 9571 edges · 204 communities (141 shown, 63 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 129 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `409ac3ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- AuthContext.tsx
- MediaReactions.tsx
- messenger.ts
- CallPanel.tsx
- ref_node_fs
- react
- AdminPage.tsx
- android-video-layout.mjs
- public.messenger_messages
- AdminStatistics.tsx
- useDeleteConfirmation
- ref_node_assert
- media-receipt-cleanup
- time
- library-storage-links-http.mjs
- FilePreview.tsx
- messenger-call-engine.mjs
- pathlib
- subprocess
- messenger-notifications-worker.mjs
- env
- build_user_guide_en.py
- analytics-collector
- media-double-tap.mjs
- PublicationTests
- lucide-react
- ref_npm_supabase
- FilePreview.tsx
- picomatch-security.mjs
- with
- useVideoPresentation.ts
- web
- push-dispatcher
- file-preview-worker/worker.py
- os
- json
- email-dispatcher
- file-preview-worker
- sql
- ref_node_crypto
- media-job-storage-locations.mjs
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- appHistory.ts
- mediaUploads.ts
- 20261212030000_album_sharing.sql
- messenger-group-sharing-db.mjs
- video-player-recovery.mjs
- steps
- messenger-notifications-db.mjs
- storage-location-compatibility.mjs
- compilerOptions
- messenger-calls.mjs
- environment
- devDependencies
- account-login/index.ts
- storage.objects
- FakeSession
- package.json
- group-media-upload-db.mjs
- workspace_fixture
- 20261002000000_admin_analytics.sql
- picomatch
- Peer
- GalleryFilter
- AdminPage.tsx
- dependencies
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- result
- environment
- environment
- eslint.config.js
- Messenger.tsx
- messenger-media/index.ts
- authSession.ts
- react
- messenger-message-deletion.mjs
- utils.js
- parse.js
- picomatch/package.json
- scripts
- public.messenger_conversations
- public-previews-harness.tsx
- messenger-people.mjs
- ref_node_crypto
- audit-client-resilience.mjs
- folder-uploads.mjs
- media-uploads.mjs
- PushTests
- parse
- test-file-sharing.mjs
- shared-image-gateway.mjs
- media-collections.mjs
- fileOperations.ts
- notification-core.js
- notifications-sw.js
- friendlyError
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- FileEntry
- build-report.mjs
- pdf-preview-access.mjs
- public.photos
- test-registration-email.mjs
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- shared-image-gateway.mjs
- file-previews.mjs
- collector.py
- video-player-recovery.mjs
- CopyPlan
- public.file_operation_receipts
- video-preview-replacement.mjs
- messenger-calls/index.ts
- GatewayTemplate
- SystemLoadWidget.tsx
- messenger-call-audio-output.mjs
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- @types/react@^18.3.5
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh
- appHistory.ts
- file-previews-diagnostic.mjs
- content-context-db.mjs
- audit-client-resilience.mjs
- file-operations
- media-receipt-cleanup
- settings-navigation.mjs
- MigrationPreparation
- 20260825193539_add_videos_and_config.sql
- messenger-message-deletion.mjs
- CleanupPlanTests
- public-preview-access.mjs
- 20261108090000_revocable_library_storage_links.sql
- 20260902185650_add_pending_registrations.sql
- operationErrors.ts
- messenger-call-relay.mjs
- photos
- PushTests
- settings-navigation-diagnostic.mjs
- library-storage-links-http.mjs
- dependencies
- eslint@^9.39.5
- package.json
- environment
- healthcheck
- plus-file-access.mjs
- services
- media-reactions.mjs
- content-context-db-diagnostic.mjs
- ReadinessTests
- serve-media/index.ts
- serve-shared-image/index.ts
- public.photos

## God Nodes (most connected - your core abstractions)
1. `react` - 120 edges
2. `storage.objects` - 80 edges
3. `public.profiles` - 78 edges
4. `friendlyError()` - 76 edges
5. `public.user_file_metadata` - 73 edges
6. `useAuth()` - 68 edges
7. `public.videos` - 64 edges
8. `FileManager()` - 63 edges
9. `supabase` - 63 edges
10. `lucide-react` - 53 edges

## Surprising Connections (you probably didn't know these)
- `public.analytics_record()` --writes_to--> `path`  [EXTRACTED]
  supabase/migrations/20261002000000_admin_analytics.sql → .github/workflows/ci.yml
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql
- `guard_file_catalog_path` --triggers--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261003130000_file_catalog_integrity.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`

## Communities (204 total, 63 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (90): react-dom, @supabase/supabase-js, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, labels, UploadRecovery(), VideoPlayer() (+82 more)

### Community 1 - "AuthContext.tsx"
Cohesion: 0.14
Nodes (29): NotificationSettings(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), useNotifications(), Value (+21 more)

### Community 2 - "MediaReactions.tsx"
Cohesion: 0.24
Nodes (12): Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport(), Entry, MediaType (+4 more)

### Community 3 - "messenger.ts"
Cohesion: 0.09
Nodes (25): Cursor, Page, Person, emptyValue, MessengerContext, MessengerSession(), MessengerValue, Typing (+17 more)

### Community 4 - "CallPanel.tsx"
Cohesion: 0.05
Nodes (42): ActiveCall(), Avatar(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo(), SelfView() (+34 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (46): admins, barrier, createClient(), result, db, results, typescript, objects (+38 more)

### Community 6 - "react"
Cohesion: 0.07
Nodes (54): react, AdminPage, App(), AppContent(), getRoute(), Messenger, NavItem(), Route (+46 more)

### Community 7 - "AdminPage.tsx"
Cohesion: 0.12
Nodes (27): entryFromMetadata(), Branch, FileTree(), hierarchy(), Node, drain(), FileVideoThumbnail(), pending (+19 more)

### Community 8 - "android-video-layout.mjs"
Cohesion: 0.09
Nodes (56): AddToAlbum(), AlbumCover(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove() (+48 more)

### Community 9 - "public.messenger_messages"
Cohesion: 0.11
Nodes (26): messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_message_search, messenger_reply_reference, messenger_sender_rate, public.messenger_attachments, public.messenger_message_json() (+18 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (46): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+38 more)

### Community 11 - "useDeleteConfirmation"
Cohesion: 0.14
Nodes (28): ChangeRoleModal(), archive(), EditPhotoModal(), EditVideoModal(), EditVideoModalProps, MediaContentMenu(), MediaRenameModal(), saveBlob() (+20 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (21): playwright@^1.58.2, playwright, db, jwt, user, browser, photoFile, videoFile (+13 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "time"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 15 - "library-storage-links-http.mjs"
Cohesion: 0.08
Nodes (29): file_work_due, file_work_events_job, file_work_owner, one_infrastructure_job, public.claim_file_work(), public.file_work_control(), public.file_work_history(), record_work (+21 more)

### Community 16 - "FilePreview.tsx"
Cohesion: 0.14
Nodes (18): FilePreview(), PdfFilePreview, State, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), usePdfPresentation() (+10 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.06
Nodes (10): export_workbook(), property_value(), clean_receipts(), main(), ReceiptCleanupTests, Response, GatewayTemplate, DiagnosticsTests (+2 more)

### Community 19 - "subprocess"
Cohesion: 0.09
Nodes (12): clean(), report_error(), prepare(), main(), normalize(), transaction(), capture(), sanitize() (+4 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.06
Nodes (31): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+23 more)

### Community 21 - "env"
Cohesion: 0.05
Nodes (40): concurrency, cancel-in-progress, group, env, if, runs-on, steps, timeout-minutes (+32 more)

### Community 22 - "build_user_guide_en.py"
Cohesion: 0.09
Nodes (12): GuideCanvas, GuideDoc, inline(), screenshot(), shot_flow(), visual(), GuideCanvas, GuideDoc (+4 more)

### Community 23 - "analytics-collector"
Cohesion: 0.06
Nodes (33): build, cap_drop, cpus, environment, healthcheck, image, mem_limit, pids_limit (+25 more)

### Community 24 - "media-double-tap.mjs"
Cohesion: 0.22
Nodes (3): click(), openPhoto(), openVideo()

### Community 25 - "PublicationTests"
Cohesion: 0.06
Nodes (46): pg_temp.check_true(), pg_temp.check_true(), public.claim_registration_email(), public.registration_email_deliveries, account_password_established, pending_email_case_unique, pending_username_unique, profile_username_guard (+38 more)

### Community 26 - "lucide-react"
Cohesion: 0.07
Nodes (55): lucide-react, confirmDelete(), ContentAction, MenuAnchor, FileDropArea(), AlbumBadge(), GalleryAlbumDialog(), albumOptions (+47 more)

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "FilePreview.tsx"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

### Community 29 - "picomatch-security.mjs"
Cohesion: 0.08
Nodes (20): results, suites, suites, config, conversionMount, overlays, result, run (+12 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (30): BROWSER_CHANNEL, BROWSER_ENGINE, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, jobs, media-validation, validate, runs-on (+22 more)

### Community 31 - "useVideoPresentation.ts"
Cohesion: 0.16
Nodes (21): VideoPresentationControls(), usesNativeTouchPresentation(), useVideoCompletion(), useVideoControlsAutoHide(), capabilities(), empty, Snapshot, useVideoPresentation() (+13 more)

### Community 32 - "web"
Cohesion: 0.07
Nodes (29): VITE_BASE_PATH, VITE_FILE_OPERATIONS, VITE_MEDIA_COLLECTIONS, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, args, context, APP_ADDRESS (+21 more)

### Community 33 - "push-dispatcher"
Cohesion: 0.07
Nodes (27): context, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, VAPID_SUBJECT, interval, retries, start_period, test (+19 more)

### Community 34 - "file-preview-worker/worker.py"
Cohesion: 0.15
Nodes (14): request(), AmbiguousPublication, CacheLocations, response(), api(), cache_location(), cleanup(), current() (+6 more)

### Community 35 - "os"
Cohesion: 0.22
Nodes (14): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), auth_config(), backup() (+6 more)

### Community 36 - "json"
Cohesion: 0.09
Nodes (21): PublicationTests, api(), api(), CancelledUpload, check_cancelled(), cleanup_failed_uploads(), cleanup_finalized_video_sources(), cleanup_scratch() (+13 more)

### Community 37 - "email-dispatcher"
Cohesion: 0.08
Nodes (24): cap_drop, command, cpus, environment, healthcheck, image, mem_limit, read_only (+16 more)

### Community 38 - "file-preview-worker"
Cohesion: 0.08
Nodes (23): context, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, build, cap_add, cap_drop, cpus, environment (+15 more)

### Community 39 - "sql"
Cohesion: 0.19
Nodes (9): IntegrityWorkflows, demote(), react(), view(), publish(), main(), object_row(), remove_object() (+1 more)

### Community 40 - "ref_node_crypto"
Cohesion: 0.04
Nodes (50): @electric-sql/pglite, setupFileStorageFixture(), allowed, db, one(), other, owner, query() (+42 more)

### Community 41 - "media-job-storage-locations.mjs"
Cohesion: 0.09
Nodes (17): dispatch_once(), main(), deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc() (+9 more)

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.18
Nodes (13): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+5 more)

### Community 43 - "validate.py"
Cohesion: 0.12
Nodes (12): BitrateDecisions, RealBitrateConversions, validate(), container(), InvalidMedia, measured_bitrate(), mp4_faststart(), number() (+4 more)

### Community 44 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+11 more)

### Community 45 - "scan.js"
Cohesion: 0.11
Nodes (4): depth(), isPathSeparator(), scan(), removeBackslashes()

### Community 46 - "appHistory.ts"
Cohesion: 0.06
Nodes (39): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+31 more)

### Community 47 - "mediaUploads.ts"
Cohesion: 0.14
Nodes (23): tus-js-client, resume(), dataUrlToBlob(), checkDestination(), fileDigest(), Options, PendingTransfer, resumeMedia() (+15 more)

### Community 48 - "20261212030000_album_sharing.sql"
Cohesion: 0.11
Nodes (27): public.media_sharing_rpc(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+19 more)

### Community 49 - "messenger-group-sharing-db.mjs"
Cohesion: 0.15
Nodes (13): chat(), db, group(), member, outsider, owner, photo, readable() (+5 more)

### Community 50 - "video-player-recovery.mjs"
Cohesion: 0.22
Nodes (6): db, hash, owner, remove(), run, sql()

### Community 51 - "steps"
Cohesion: 0.12
Nodes (15): runs-on, steps, timeout-minutes, jobs, health, name, on, workflow_dispatch (+7 more)

### Community 52 - "messenger-notifications-db.mjs"
Cohesion: 0.20
Nodes (14): a, actor(), admin(), b, call(), chat(), claim(), db (+6 more)

### Community 53 - "storage-location-compatibility.mjs"
Cohesion: 0.16
Nodes (12): db, group, member, outsider, owner, photo, publicImage(), resolve() (+4 more)

### Community 54 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit (+7 more)

### Community 55 - "messenger-calls.mjs"
Cohesion: 0.15
Nodes (11): a, b, chat(), db, fifth, fourth, outsider, rpc() (+3 more)

### Community 56 - "environment"
Cohesion: 0.14
Nodes (13): environment, GOTRUE_DISABLE_SIGNUP, GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_ENABLED, GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_URI, GOTRUE_HOOK_SEND_EMAIL_ENABLED, GOTRUE_HOOK_SEND_EMAIL_URI, GOTRUE_MAILER_NOTIFICATIONS_PASSWORD_CHANGED_ENABLED, GOTRUE_SECURITY_UPDATE_PASSWORD_REQUIRE_CURRENT_PASSWORD (+5 more)

### Community 57 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, @electric-sql/pglite@^0.5.8, picomatch@file:vendor/picomatch, tailwindcss@^4.3.3, @types/react@^18.3.5, @types/react-dom@^18.3.0, @types/tus-js-client@^1.8.0, typescript@^5.5.3 (+7 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.24
Nodes (4): corsHeaders, InputError, readSmallJson(), corsHeaders

### Community 59 - "storage.objects"
Cohesion: 0.05
Nodes (79): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, guard_deleted_video, guard_deleted_video_job, public.begin_video_deletion() (+71 more)

### Community 61 - "package.json"
Cohesion: 0.06
Nodes (54): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+46 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.05
Nodes (58): analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time, analytics_events_actor, analytics_events_content, analytics_events_time (+50 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "GalleryFilter"
Cohesion: 0.33
Nodes (6): describe(), GalleryFilter(), dismiss(), escape(), position(), until()

### Community 68 - "AdminPage.tsx"
Cohesion: 0.08
Nodes (38): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, EditUserModal(), PendingRegistration, PendingRegistrations(), Profile (+30 more)

### Community 69 - "dependencies"
Cohesion: 0.13
Nodes (24): check_file(), delete(), delete_media(), execute(), fingerprint(), job_rpc(), main(), once() (+16 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.38
Nodes (3): corsHeaders, escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.23
Nodes (15): hash(), headers, hex(), configuredSender(), customerEmailsEnabled(), deliverEmail(), deliverEmailImpl(), EmailResult (+7 more)

### Community 74 - "result"
Cohesion: 0.22
Nodes (6): public.messenger_attachment(), streamly_internal.file_storage_key(), streamly_internal.file_virtual_path(), streamly_internal.file_storage_key(), streamly_internal.file_virtual_path(), public.gallery_page()

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.17
Nodes (11): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, SUPABASE_PUBLIC_URL (+3 more)

### Community 77 - "eslint.config.js"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 78 - "Messenger.tsx"
Cohesion: 0.24
Nodes (28): ContentContextMenu(), ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions(), Messenger() (+20 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "authSession.ts"
Cohesion: 0.18
Nodes (25): AuthProvider(), clearSavedPasswordSetup(), readableError(), activeSession(), authenticatedFetch(), authenticatedRequest(), cleanup, installSession() (+17 more)

### Community 82 - "messenger-message-deletion.mjs"
Cohesion: 0.13
Nodes (11): allocate(), attribute(), packet(), parse(), receive(), block_network(), convert(), validate_legacy_workbook() (+3 more)

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 87 - "public.messenger_conversations"
Cohesion: 0.13
Nodes (17): public.messenger_conversations, public.messenger_deletion_receipts, public.messenger_name(), public.messenger_people(), media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed (+9 more)

### Community 88 - "public-previews-harness.tsx"
Cohesion: 0.18
Nodes (17): DirectoryHandle, discoverFile(), Entry, folderPickerNotice, FolderReadTimeout, planUploads(), readLocalFile(), runUploadPlan() (+9 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "ref_node_crypto"
Cohesion: 0.13
Nodes (26): messenger_attachment_cleanup, messenger_member_inbox, messenger_one_owner, messenger_owner_departed, messenger_receipt_message, messenger_session_expiry, public.messenger_assert(), public.messenger_attachment_cleanup() (+18 more)

### Community 91 - "audit-client-resilience.mjs"
Cohesion: 0.18
Nodes (18): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user, public.messenger_call_finish() (+10 more)

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.08
Nodes (26): attempted, batch, cancelRead, denied, drop(), entryFile(), exports, failures (+18 more)

### Community 93 - "media-uploads.mjs"
Cohesion: 0.25
Nodes (7): check(), corrupt, errors, executable, goodPhoto, goodVideo, setup()

### Community 94 - "PushTests"
Cohesion: 0.24
Nodes (12): TemporaryShareModal(), Item, supabaseAnonKey, appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink(), getTemporaryLink() (+4 more)

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 98 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

### Community 99 - "media-collections.mjs"
Cohesion: 0.38
Nodes (4): open(), testGalleryAlbums(), galleryFilter(), testFilterCombinations()

### Community 100 - "fileOperations.ts"
Cohesion: 0.11
Nodes (26): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+18 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "friendlyError"
Cohesion: 0.19
Nodes (16): FileShareModal(), Grant, message(), ShareUser, checkpoint(), copyName(), executeFileOperation(), FileOperationPlan (+8 more)

### Community 104 - "ref_node_path"
Cohesion: 0.05
Nodes (25): vite, @vitejs/plugin-react, target, suites, completeFrame(), geometry(), landscapeIdle(), {PNG} (+17 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "FileEntry"
Cohesion: 0.18
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "build-report.mjs"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "public.photos"
Cohesion: 0.08
Nodes (28): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user (+20 more)

### Community 111 - "test-registration-email.mjs"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 113 - "library-storage-sign/index.ts"
Cohesion: 0.18
Nodes (11): actor(), db, queue(), reserve(), sql(), upload(), db, prepare() (+3 more)

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "shared-image-gateway.mjs"
Cohesion: 0.15
Nodes (22): FileManager, AuthenticatedThumbnail(), dateLabel(), Entry, FileCard(), fileIcon(), formatSize(), kindLabel() (+14 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 117 - "collector.py"
Cohesion: 0.25
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 119 - "CopyPlan"
Cohesion: 0.23
Nodes (8): EmptyState(), FileManager(), fileListingError(), FileLocation, FileObject, listFileObjects(), uploadInventory(), UploadQueue

### Community 120 - "public.file_operation_receipts"
Cohesion: 0.08
Nodes (25): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_deletion_pending_path (+17 more)

### Community 121 - "video-preview-replacement.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 123 - "GatewayTemplate"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "SystemLoadWidget.tsx"
Cohesion: 0.12
Nodes (6): picked, rows, server, caddy, root, upstream

### Community 125 - "messenger-call-audio-output.mjs"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "@types/react@^18.3.5"
Cohesion: 0.60
Nodes (4): createUploadBatch(), count(), stop(), update()

### Community 147 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 148 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 150 - "audit-client-resilience.mjs"
Cohesion: 0.20
Nodes (5): entry, folderModule, publicModule, settingsModule, storage

### Community 151 - "file-operations"
Cohesion: 0.14
Nodes (14): cap_drop, command, cpus, image, mem_limit, pids_limit, profiles, read_only (+6 more)

### Community 152 - "media-receipt-cleanup"
Cohesion: 0.15
Nodes (13): cap_drop, command, cpus, image, mem_limit, pids_limit, read_only, restart (+5 more)

### Community 155 - "20260825193539_add_videos_and_config.sql"
Cohesion: 0.53
Nodes (5): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 159 - "20261108090000_revocable_library_storage_links.sql"
Cohesion: 0.18
Nodes (12): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.resolve_shared_image(), library_storage_link_grants_expiry, public.check_library_storage_link() (+4 more)

### Community 182 - "operationErrors.ts"
Cohesion: 0.17
Nodes (18): FileWorkHistory(), consoleRequest(), Dashboard, Finding, Report, Settings, StorageIntegrity(), run() (+10 more)

### Community 183 - "messenger-call-relay.mjs"
Cohesion: 0.22
Nodes (5): client, credentials, env, logs, source

### Community 184 - "photos"
Cohesion: 0.83
Nodes (3): idx_photos_created_at, idx_photos_owner_id, photos

### Community 187 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 188 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, @zip.js/zip.js

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): postcss@^8.5.29, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 196 - "plus-file-access.mjs"
Cohesion: 0.25
Nodes (6): calls, createClient(), db, physical, sql(), users

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

### Community 204 - "media-reactions.mjs"
Cohesion: 0.18
Nodes (3): useGalleryAlbums(), card(), profiles

### Community 205 - "content-context-db-diagnostic.mjs"
Cohesion: 0.10
Nodes (9): db, key, page, result, source, env, headers, results (+1 more)

### Community 209 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

## Knowledge Gaps
- **4 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `ready`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1457 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **63 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `supabase.ts`, `AuthContext.tsx`, `MediaReactions.tsx`, `messenger.ts`, `CallPanel.tsx`, `AdminPage.tsx`, `android-video-layout.mjs`, `AdminStatistics.tsx`, `useDeleteConfirmation`, `FilePreview.tsx`, `appHistory.ts`, `lucide-react`, `useVideoPresentation.ts`, `operationErrors.ts`, `dependencies`, `package.json`, `AdminPage.tsx`, `Messenger.tsx`, `PushTests`, `friendlyError`, `shared-image-gateway.mjs`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED` to the rest of the system?**
  _4 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03220722939032798 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `package.json`, `AuthContext.tsx`, `authSession.ts`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `AuthContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1408199643493761 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `shared-image-gateway.mjs`, `video-preview-replacement.mjs`, `plus-file-access.mjs`, `ref_node_path`, `pdf-preview-access.mjs`, `messenger-call-engine.mjs`, `messenger-notifications-worker.mjs`, `audit-client-resilience.mjs`, `messenger-call-relay.mjs`, `devDependencies`, `library-storage-links-http.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `messenger.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08534850640113797 - nodes in this community are weakly interconnected._