# Graph Report - Project  (2026-12-13)

## Corpus Check
- 536 files · ~410,071 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 70 file(s) not represented in the graph (top: .log 26, .css 24, (none) 11)

## Summary
- 3779 nodes · 9311 edges · 203 communities (141 shown, 62 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 118 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a6d6737`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- NotificationContext.tsx
- PhotoLibrary.tsx
- Messenger.tsx
- CallEngine
- ref_node_fs
- App.tsx
- SystemLoadWidget.tsx
- PhotoLibrary.tsx
- CallPanel.tsx
- AdminStatistics.tsx
- TaskModal
- ref_node_assert
- media-worker
- build-report.mjs
- uuid
- streamly_internal.storage_migration_objects
- messenger-call-engine.mjs
- pathlib
- re
- messenger-notifications-worker.mjs
- env
- build_user_guide_en.py
- analytics-collector
- media-double-tap.mjs
- public.profiles
- collector.py
- ref_npm_supabase
- media-albums-db.mjs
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
- @electric-sql/pglite
- media-job-storage-locations.mjs
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- public.user_file_metadata
- FilePreview.tsx
- public.profiles
- messenger-group-sharing-db.mjs
- retired-storage-cleanup.mjs
- steps
- messenger-notifications-db.mjs
- storage-location-compatibility.mjs
- compilerOptions
- messenger-calls.mjs
- environment
- devDependencies
- account-login/index.ts
- public.videos
- FakeSession
- PUBLIC
- group-media-upload-db.mjs
- workspace_fixture
- 20261002000000_admin_analytics.sql
- picomatch
- Peer
- public.admin_analytics
- CallPanel.tsx
- file_work.py
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- fileTree.ts
- environment
- environment
- authSession.ts
- messenger.ts
- messenger-media/index.ts
- public.album_items
- react
- convert.py
- utils.js
- parse.js
- picomatch/package.json
- scripts
- mediaUploads.ts
- public.messenger_messages
- messenger-people.mjs
- public.messenger_members
- folderUploads.ts
- folder-uploads.mjs
- media-uploads.mjs
- PushTests
- parse
- test-file-sharing.mjs
- file-manager-read-only.sh
- recent-video-deletions-read-only.sh
- public.file_preview_jobs
- notification-core.js
- notifications-sw.js
- FileManager.tsx
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- public.messenger_notification_payload
- streamly_internal.file_work
- pdf-preview-access.mjs
- 20261008050000_messenger_calls.sql
- VideoPlayer.tsx
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- library-storage-links-http.mjs
- file-previews.mjs
- CleanupPlanTests
- StorageIntegrity.tsx
- temporary-share-server.mjs
- public.internal_plan_file_operation
- streamly_internal.file_deletions
- messenger-calls/index.ts
- eslint.config.js
- public-previews-harness.tsx
- public.inspect_storage
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- shared-image-gateway.mjs
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh
- appHistory.ts
- media-collections.mjs
- public.photos
- audit-client-resilience.mjs
- file-operations
- media-receipt-cleanup
- MessageVisibility
- FileTypeIcon.tsx
- 20260825193539_add_videos_and_config.sql
- messenger-message-deletion.mjs
- CopyPlan
- content-context-db.mjs
- media-upload-setup.sql
- 20260902185650_add_pending_registrations.sql
- streamly_internal.file_service
- 20260824213348_add_admin_profiles_and_storage_config.sql
- pdfjs-dist
- MigrationPreparation
- settings-navigation-diagnostic.mjs
- single-final-video-publication.mjs
- dependencies
- file-previews-diagnostic.mjs
- settings-navigation.mjs
- public.cleanup_step
- package.json
- environment
- healthcheck
- public.submit_file_removal
- content-context-db-diagnostic.mjs
- GalleryFilter
- public-call-auth.mjs
- services
- eslint@^9.39.5

## God Nodes (most connected - your core abstractions)
1. `react` - 117 edges
2. `storage.objects` - 78 edges
3. `public.profiles` - 78 edges
4. `friendlyError()` - 74 edges
5. `public.user_file_metadata` - 72 edges
6. `useAuth()` - 68 edges
7. `supabase` - 64 edges
8. `public.videos` - 60 edges
9. `FileManager()` - 58 edges
10. `auth.users` - 53 edges

## Surprising Connections (you probably didn't know these)
- `public.analytics_record()` --writes_to--> `path`  [EXTRACTED]
  supabase/migrations/20261002000000_admin_analytics.sql → .github/workflows/ci.yml
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `shared_video_poster_lookup` --indexes--> `public.videos`  [EXTRACTED]
  supabase/migrations/20261019020000_shared_image_gateway.sql → tests/media-upload-setup.sql
- `public.messenger_assert()` --writes_to--> `storage.buckets`  [EXTRACTED]
  supabase/migrations/20261008010000_messenger.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`

## Communities (203 total, 62 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.04
Nodes (83): react-dom, @supabase/supabase-js, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, AuthContext, AuthContextValue, AuthProvider() (+75 more)

### Community 1 - "NotificationContext.tsx"
Cohesion: 0.17
Nodes (23): empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), Value, applicationServerKey(), consumeNotificationDestination() (+15 more)

### Community 2 - "PhotoLibrary.tsx"
Cohesion: 0.07
Nodes (60): FileDropArea(), AlbumBadge(), GalleryAlbumDialog(), albumOptions, defaults, Filters, visibilityOptions, GalleryError() (+52 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.20
Nodes (32): ContentAction, ContentContextMenu(), MenuAnchor, FileTypeIcon(), ConversationPane(), currentConversation(), Draft, FilePreview (+24 more)

### Community 4 - "CallEngine"
Cohesion: 0.06
Nodes (14): browser, Peer, ToneContext, CallEngine, friendly(), callRelay(), callRequest(), browser (+6 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (51): admins, barrier, createClient(), result, db, results, typescript, objects (+43 more)

### Community 6 - "App.tsx"
Cohesion: 0.05
Nodes (63): lucide-react, App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics (+55 more)

### Community 7 - "SystemLoadWidget.tsx"
Cohesion: 0.48
Nodes (6): gib(), Meter(), percent(), Props, SystemLoadWidget(), SystemLoad

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.10
Nodes (51): AddToAlbum(), AlbumCover(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove() (+43 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.15
Nodes (11): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+3 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (46): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+38 more)

### Community 11 - "TaskModal"
Cohesion: 0.14
Nodes (24): BatchUploadModal(), Item, PhotoUploadModal(), PhotoUploadModalProps, UploadModal(), UploadModalProps, isSupportedImage(), uploadPhoto() (+16 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (14): jwt, user, browser, photoFile, videoFile, profiles, browser, directoryCalls (+6 more)

### Community 13 - "media-worker"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "build-report.mjs"
Cohesion: 0.17
Nodes (8): counts, findingMd, findings, link(), env, headers, results, script

### Community 15 - "uuid"
Cohesion: 0.18
Nodes (5): export_workbook(), property_value(), clean_receipts(), main(), ReceiptCleanupTests

### Community 16 - "streamly_internal.storage_migration_objects"
Cohesion: 0.08
Nodes (30): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object() (+22 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.08
Nodes (5): Response, GatewayTemplate, DiagnosticsTests, Response, StorageAudit

### Community 19 - "re"
Cohesion: 0.07
Nodes (14): clean(), report_error(), prepare(), main(), normalize(), transaction(), deliver(), endpoint_allowed() (+6 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.06
Nodes (31): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+23 more)

### Community 21 - "env"
Cohesion: 0.05
Nodes (40): concurrency, cancel-in-progress, group, env, if, runs-on, steps, timeout-minutes (+32 more)

### Community 22 - "build_user_guide_en.py"
Cohesion: 0.08
Nodes (12): GuideCanvas, GuideDoc, inline(), screenshot(), shot_flow(), visual(), GuideCanvas, GuideDoc (+4 more)

### Community 23 - "analytics-collector"
Cohesion: 0.06
Nodes (33): build, cap_drop, cpus, environment, healthcheck, image, mem_limit, pids_limit (+25 more)

### Community 24 - "media-double-tap.mjs"
Cohesion: 0.22
Nodes (3): click(), openPhoto(), openVideo()

### Community 25 - "public.profiles"
Cohesion: 0.06
Nodes (42): pg_temp.check_true(), pg_temp.check_true(), idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos, public.claim_registration_email(), public.registration_email_deliveries (+34 more)

### Community 26 - "collector.py"
Cohesion: 0.25
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "media-albums-db.mjs"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

### Community 29 - "picomatch-security.mjs"
Cohesion: 0.07
Nodes (23): results, suites, suites, config, conversionMount, overlays, result, run (+15 more)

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
Cohesion: 0.09
Nodes (24): request(), dispatch_once(), main(), AmbiguousPublication, CacheLocations, response(), api(), cache_location() (+16 more)

### Community 35 - "os"
Cohesion: 0.20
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

### Community 40 - "@electric-sql/pglite"
Cohesion: 0.03
Nodes (51): @electric-sql/pglite, setupFileStorageFixture(), allowed, db, one(), other, owner, query() (+43 more)

### Community 41 - "media-job-storage-locations.mjs"
Cohesion: 0.33
Nodes (6): actor(), db, queue(), reserve(), sql(), upload()

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.11
Nodes (18): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+10 more)

### Community 43 - "validate.py"
Cohesion: 0.12
Nodes (12): BitrateDecisions, RealBitrateConversions, validate(), container(), InvalidMedia, measured_bitrate(), mp4_faststart(), number() (+4 more)

### Community 44 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+11 more)

### Community 45 - "scan.js"
Cohesion: 0.11
Nodes (4): depth(), isPathSeparator(), scan(), removeBackslashes()

### Community 46 - "public.user_file_metadata"
Cohesion: 0.07
Nodes (38): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+30 more)

### Community 47 - "FilePreview.tsx"
Cohesion: 0.14
Nodes (17): FilePreview(), PdfFilePreview, State, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), usePdfPresentation() (+9 more)

### Community 48 - "public.profiles"
Cohesion: 0.15
Nodes (17): public.messenger_assert(), public.messenger_blocks, public.messenger_members_json(), public.messenger_presence, public.messenger_rpc(), public.messenger_send_receipts, public.messenger_sessions, public.messenger_rpc() (+9 more)

### Community 49 - "messenger-group-sharing-db.mjs"
Cohesion: 0.15
Nodes (13): chat(), db, group(), member, outsider, owner, photo, readable() (+5 more)

### Community 50 - "retired-storage-cleanup.mjs"
Cohesion: 0.12
Nodes (8): db, hash, owner, paused(), remove(), run, sql(), results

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
Cohesion: 0.21
Nodes (6): hash(), headers, hex(), InputError, readSmallJson(), corsHeaders

### Community 59 - "public.videos"
Cohesion: 0.08
Nodes (50): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+42 more)

### Community 61 - "PUBLIC"
Cohesion: 0.07
Nodes (53): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+45 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.08
Nodes (39): analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time, analytics_events_actor, analytics_events_content, analytics_events_time (+31 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "public.admin_analytics"
Cohesion: 0.08
Nodes (18): public.analytics_cache, public.analytics_config, public.analytics_storage_snapshot, public.analytics_store_snapshot(), analytics_cache_source, analytics_cache_trash, public.admin_analytics(), analytics_file_owner (+10 more)

### Community 68 - "CallPanel.tsx"
Cohesion: 0.10
Nodes (28): react, ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall(), Media() (+20 more)

### Community 69 - "file_work.py"
Cohesion: 0.14
Nodes (23): check_file(), delete(), execute(), fingerprint(), job_rpc(), main(), once(), physical() (+15 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.26
Nodes (6): corsHeaders, corsHeaders, customerEmailsEnabled(), deliverEmail(), escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.36
Nodes (10): configuredSender(), deliverEmailImpl(), EmailResult, safeEmailLog(), sendEmail(), appendTemporaryPassword(), approvalPassword(), encode() (+2 more)

### Community 74 - "fileTree.ts"
Cohesion: 0.15
Nodes (23): AuthenticatedThumbnail(), entryFromMetadata(), Branch, FileTree(), hierarchy(), Node, drain(), FileVideoThumbnail() (+15 more)

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.17
Nodes (11): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, SUPABASE_PUBLIC_URL (+3 more)

### Community 77 - "authSession.ts"
Cohesion: 0.21
Nodes (19): activeSession(), authenticatedFetch(), authenticatedRequest(), cleanup, installSession(), prepareSignIn(), refreshRejectedSession(), announceSignedIn() (+11 more)

### Community 78 - "messenger.ts"
Cohesion: 0.11
Nodes (24): Cursor, Page, Person, emptyValue, MessengerContext, MessengerValue, Typing, boundedPreviewBlob() (+16 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "public.album_items"
Cohesion: 0.10
Nodes (24): public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+16 more)

### Community 81 - "react"
Cohesion: 0.11
Nodes (43): AddUserModal(), ChangeRoleModal(), EditUserModal(), PendingRegistrations(), UsersTab(), EditPhotoModal(), EditVideoModal(), EditVideoModalProps (+35 more)

### Community 82 - "convert.py"
Cohesion: 0.14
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

### Community 87 - "mediaUploads.ts"
Cohesion: 0.17
Nodes (14): tus-js-client, dataUrlToBlob(), ImageVariants, Options, StagingBucket, uploadLargeFile(), uploadObject(), uploadValidatedPreview() (+6 more)

### Community 88 - "public.messenger_messages"
Cohesion: 0.21
Nodes (14): messenger_message_search, messenger_reply_reference, messenger_sender_rate, public.messenger_message_json(), public.messenger_messages, public.messenger_reactions, messenger_hidden_by_user, public.messenger_conversation_json() (+6 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.messenger_members"
Cohesion: 0.09
Nodes (35): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_one_owner, messenger_owner_departed, messenger_receipt_message (+27 more)

### Community 91 - "folderUploads.ts"
Cohesion: 0.21
Nodes (13): DirectoryHandle, Entry, folderPickerNotice, planUploads(), runUploadPlan(), selectDirectory(), visit(), selectDrop() (+5 more)

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.14
Nodes (13): target, attempted, directory(), drop(), entryFile(), exports, failures, file() (+5 more)

### Community 93 - "media-uploads.mjs"
Cohesion: 0.25
Nodes (7): check(), corrupt, errors, executable, goodPhoto, goodVideo, setup()

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 100 - "public.file_preview_jobs"
Cohesion: 0.09
Nodes (35): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+27 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "FileManager.tsx"
Cohesion: 0.12
Nodes (31): dateLabel(), EmptyState(), Entry, FileCard(), fileIcon(), FileManager(), formatSize(), kindLabel() (+23 more)

### Community 104 - "ref_node_path"
Cohesion: 0.05
Nodes (27): playwright@^1.58.2, playwright, vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle() (+19 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.18
Nodes (7): main(), command(), http(), jwt(), sql(), ReadinessTests, open_request()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.17
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "streamly_internal.file_work"
Cohesion: 0.20
Nodes (14): file_work_due, file_work_events_job, file_work_owner, one_infrastructure_job, public.claim_file_work(), public.file_work_control(), public.file_work_history(), record_work (+6 more)

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "20261008050000_messenger_calls.sql"
Cohesion: 0.16
Nodes (21): public.messenger_conversations, messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_call_timeline, messenger_calls_unfinished, messenger_one_call_per_conversation (+13 more)

### Community 111 - "VideoPlayer.tsx"
Cohesion: 0.15
Nodes (12): Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport(), Entry, MediaType (+4 more)

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 118 - "StorageIntegrity.tsx"
Cohesion: 0.20
Nodes (14): FileWorkHistory(), consoleRequest(), Dashboard, Finding, Report, Settings, StorageIntegrity(), run() (+6 more)

### Community 119 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 120 - "public.internal_plan_file_operation"
Cohesion: 0.16
Nodes (10): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_work_guard (+2 more)

### Community 121 - "streamly_internal.file_deletions"
Cohesion: 0.17
Nodes (10): file_deletion_pending_path, guard_pending_file_metadata, guard_pending_file_storage, public.begin_user_file_deletion(), public.finish_user_file_deletion(), public.guard_pending_file_metadata(), public.guard_pending_file_storage(), public.user_file_deletion_objects() (+2 more)

### Community 123 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "public-previews-harness.tsx"
Cohesion: 0.19
Nodes (11): ReactionProvider(), ReactionContext, consumption, files, Harness(), mediaGestures, okay(), originalFetch (+3 more)

### Community 125 - "public.inspect_storage"
Cohesion: 0.23
Nodes (5): public.file_work_event(), public.begin_user_file_deletion(), public.file_deletion_batch(), public.transfer_work_step(), public.inspect_storage()

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

### Community 147 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 148 - "media-collections.mjs"
Cohesion: 0.38
Nodes (4): open(), testGalleryAlbums(), galleryFilter(), testFilterCombinations()

### Community 149 - "public.photos"
Cohesion: 0.08
Nodes (25): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user (+17 more)

### Community 150 - "audit-client-resilience.mjs"
Cohesion: 0.22
Nodes (4): entry, folderModule, publicModule, settingsModule

### Community 151 - "file-operations"
Cohesion: 0.14
Nodes (14): cap_drop, command, cpus, image, mem_limit, pids_limit, profiles, read_only (+6 more)

### Community 152 - "media-receipt-cleanup"
Cohesion: 0.15
Nodes (13): cap_drop, command, cpus, image, mem_limit, pids_limit, read_only, restart (+5 more)

### Community 154 - "FileTypeIcon.tsx"
Cohesion: 0.33
Nodes (7): documents, extensionCategories, FileCategory, fileCategory(), fileCategoryLabels, fileExtension(), mimeCategories

### Community 155 - "20260825193539_add_videos_and_config.sql"
Cohesion: 0.29
Nodes (8): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos, idx_photos_created_at, idx_photos_owner_id, photos

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 159 - "media-upload-setup.sql"
Cohesion: 0.33
Nodes (3): public.account_activation, public.photos, storage.buckets

### Community 182 - "streamly_internal.file_service"
Cohesion: 0.23
Nodes (6): streamly_internal.file_service, public.integrity_console(), public.configure_receipt_automation(), public.file_service_tick(), require_file_worker, streamly_internal.require_file_worker()

### Community 183 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 184 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 187 - "single-final-video-publication.mjs"
Cohesion: 0.48
Nodes (5): db, prepare(), publish(), root(), sql()

### Community 188 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, @zip.js/zip.js

### Community 190 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 192 - "public.cleanup_step"
Cohesion: 0.27
Nodes (6): evidence_lookup, scan_findings, streamly_internal.integrity_findings, public.cleanup_step(), streamly_internal.cleanup_attempts, streamly_internal.enqueue_cleanup()

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): postcss@^8.5.29, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 196 - "public.submit_file_removal"
Cohesion: 0.39
Nodes (5): public.submit_file_removal(), streamly_internal.verify_work_identity(), streamly_internal.work_targets, verify_work_identity, work_target_location

### Community 198 - "GalleryFilter"
Cohesion: 0.40
Nodes (4): describe(), GalleryFilter(), dismiss(), escape()

### Community 199 - "public-call-auth.mjs"
Cohesion: 0.40
Nodes (4): key, page, result, source

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1412 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **62 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `CallPanel.tsx` to `supabase.ts`, `NotificationContext.tsx`, `PhotoLibrary.tsx`, `Messenger.tsx`, `App.tsx`, `PhotoLibrary.tsx`, `AdminStatistics.tsx`, `TaskModal`, `appHistory.ts`, `useVideoPresentation.ts`, `FilePreview.tsx`, `dependencies`, `package.json`, `fileTree.ts`, `messenger.ts`, `react`, `FileManager.tsx`, `VideoPlayer.tsx`, `StorageIntegrity.tsx`, `public-previews-harness.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03756708407871199 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `package.json`, `PhotoLibrary.tsx`, `authSession.ts`, `public-previews-harness.tsx`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `PhotoLibrary.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07324244854317027 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `shared-image-gateway.mjs`, `ref_node_path`, `pdf-preview-access.mjs`, `messenger-call-engine.mjs`, `library-storage-links-http.mjs`, `messenger-notifications-worker.mjs`, `audit-client-resilience.mjs`, `temporary-share-server.mjs`, `devDependencies`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `CallEngine` be split into smaller, more focused modules?**
  _Cohesion score 0.06050228310502283 - nodes in this community are weakly interconnected._