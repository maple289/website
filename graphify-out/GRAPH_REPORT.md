# Graph Report - Project  (2026-12-17)

## Corpus Check
- 540 files · ~415,841 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 69 file(s) not represented in the graph (top: .log 25, .css 24, (none) 11)

## Summary
- 3838 nodes · 9415 edges · 208 communities (145 shown, 63 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 127 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f641af0e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- NotificationContext.tsx
- react-dom
- Messenger.tsx
- CallEngine
- ref_node_fs
- react
- FilePreview.tsx
- PhotoLibrary.tsx
- CallPanel.tsx
- AdminStatistics.tsx
- friendlyError
- ref_node_assert
- media-worker
- build-report.mjs
- streamly_internal.file_work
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
- PhotoLibrary.tsx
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
- time
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- public.user_file_metadata
- public.admin_analytics
- result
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
- react
- storageSettings.ts
- file_work.py
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- streamly_internal.library_storage_control
- environment
- environment
- Peer
- CallPanel.tsx
- messenger-media/index.ts
- public.album_items
- ReactionStore
- convert.py
- utils.js
- parse.js
- picomatch/package.json
- scripts
- streamly_internal.file_deletions
- folderUploads.ts
- messenger-people.mjs
- public.profiles
- 20261008050000_messenger_calls.sql
- folder-uploads.mjs
- media-uploads.mjs
- TemporaryShareModal.tsx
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
- Peer
- pdf-preview-access.mjs
- public.photos
- 20260824213348_add_admin_profiles_and_storage_config.sql
- deploy.sh
- media-job-storage-locations.mjs
- temporary-share/index.ts
- FileManager.tsx
- file-previews.mjs
- uuid
- CallContext.tsx
- FileManager
- public.file_operation_receipts
- temporary-share-server.mjs
- messenger-calls/index.ts
- eslint.config.js
- folder-uploads-ui.mjs
- pdfjs-dist
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- createUploadBatch
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh
- appHistory.ts
- messenger-notifications-ui.mjs
- unicode-file-names.mjs
- audit-client-resilience.mjs
- file-operations
- media-receipt-cleanup
- settings-navigation.mjs
- result
- 20260825193539_add_videos_and_config.sql
- messenger-message-deletion.mjs
- CopyPlan
- diagnose-registration-email.py
- 20261019020000_shared_image_gateway.sql
- 20260902185650_add_pending_registrations.sql
- StorageIntegrity.tsx
- messenger-call-relay.mjs
- file-work-db.mjs
- PushTests
- settings-navigation-diagnostic.mjs
- library-storage-links-http.mjs
- dependencies
- test-registration-email.mjs
- video-preview-replacement.mjs
- library-storage-links-db.mjs
- overrides
- environment
- healthcheck
- plus-file-access.mjs
- storage-file-catalog.mjs
- .receive
- CleanupPlanTests
- services
- media-reactions.mjs
- content-context-db-diagnostic.mjs
- ReadinessTests
- serve-media/index.ts
- serve-shared-image/index.ts
- public.photos

## God Nodes (most connected - your core abstractions)
1. `react` - 117 edges
2. `storage.objects` - 78 edges
3. `public.profiles` - 78 edges
4. `friendlyError()` - 74 edges
5. `public.user_file_metadata` - 72 edges
6. `useAuth()` - 68 edges
7. `supabase` - 64 edges
8. `FileManager()` - 62 edges
9. `public.videos` - 60 edges
10. `auth.users` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Window` --references--> `validateMediaFile()`  [EXTRACTED]
  tests/media-upload-harness.tsx → src/lib/mediaValidation.ts
- `request()` --indirect_call--> `response()`  [INFERRED]
  scripts/diagnose-registration-email.py → services/file-preview-worker/test_worker.py
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`

## Communities (208 total, 63 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (79): @supabase/supabase-js, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, ReactionProvider(), AuthContext, AuthContextValue, PasswordSetup (+71 more)

### Community 1 - "NotificationContext.tsx"
Cohesion: 0.08
Nodes (53): NotificationSettings(), AuthProvider(), clearSavedPasswordSetup(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession() (+45 more)

### Community 2 - "react-dom"
Cohesion: 0.10
Nodes (30): react-dom, MediaReactions(), Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport() (+22 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.06
Nodes (71): FilePreview(), PdfFilePreview, State, FileTypeIcon(), ConversationPane(), currentConversation(), Draft, FilePreview (+63 more)

### Community 4 - "CallEngine"
Cohesion: 0.21
Nodes (3): CallEngine, friendly(), callRequest()

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (45): admins, barrier, createClient(), result, db, results, key, page (+37 more)

### Community 6 - "react"
Cohesion: 0.06
Nodes (55): App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics, AccountMenu() (+47 more)

### Community 7 - "FilePreview.tsx"
Cohesion: 0.14
Nodes (24): Branch, FileTree(), hierarchy(), Node, drain(), FileVideoThumbnail(), pending, FolderDestinationPicker() (+16 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.11
Nodes (52): AddToAlbum(), AlbumCover(), AlbumContents(), AlbumLibrary(), changed(), remove(), currentId(), AlbumMediaPicker() (+44 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.15
Nodes (11): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+3 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "friendlyError"
Cohesion: 0.08
Nodes (50): AddUserModal(), ChangeRoleModal(), EditUserModal(), PendingRegistrations(), UsersTab(), AlbumForm(), submit(), BatchUploadModal() (+42 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.04
Nodes (19): playwright@^1.58.2, playwright, testGalleryAlbums(), galleryFilter(), testFilterCombinations(), jwt, user, browser (+11 more)

### Community 13 - "media-worker"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 15 - "streamly_internal.file_work"
Cohesion: 0.07
Nodes (37): file_work_due, file_work_events_job, file_work_owner, one_infrastructure_job, public.claim_file_work(), public.file_work_control(), public.file_work_event(), public.file_work_history() (+29 more)

### Community 16 - "streamly_internal.storage_migration_objects"
Cohesion: 0.15
Nodes (14): public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object(), public.photo_deletion_objects(), streamly_internal.library_media_objects, streamly_internal.resolve_library_image(), streamly_internal.storage_migration_objects, bind_analytics_file_object (+6 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.07
Nodes (6): Response, GatewayTemplate, MigrationPreparation, DiagnosticsTests, Response, StorageAudit

### Community 19 - "re"
Cohesion: 0.10
Nodes (16): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), prepare(), main() (+8 more)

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

### Community 25 - "public.profiles"
Cohesion: 0.05
Nodes (45): pg_temp.check_true(), pg_temp.check_true(), public.claim_registration_email(), public.registration_email_deliveries, account_password_established, pending_email_case_unique, pending_username_unique, profile_username_guard (+37 more)

### Community 26 - "PhotoLibrary.tsx"
Cohesion: 0.12
Nodes (42): lucide-react, archive(), ContentAction, ContentContextMenu(), MenuAnchor, EditPhotoModal(), AlbumBadge(), FilteredGalleryEmpty() (+34 more)

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "media-albums-db.mjs"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

### Community 29 - "picomatch-security.mjs"
Cohesion: 0.08
Nodes (20): results, suites, suites, config, conversionMount, overlays, result, run (+12 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (30): BROWSER_CHANNEL, BROWSER_ENGINE, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, jobs, media-validation, validate, runs-on (+22 more)

### Community 31 - "useVideoPresentation.ts"
Cohesion: 0.15
Nodes (22): VideoPresentationControls(), usesNativeTouchPresentation(), useVideoCompletion(), useVideoControlsAutoHide(), capabilities(), empty, Snapshot, useVideoPresentation() (+14 more)

### Community 32 - "web"
Cohesion: 0.07
Nodes (29): VITE_BASE_PATH, VITE_FILE_OPERATIONS, VITE_MEDIA_COLLECTIONS, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, args, context, APP_ADDRESS (+21 more)

### Community 33 - "push-dispatcher"
Cohesion: 0.07
Nodes (27): context, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, VAPID_SUBJECT, interval, retries, start_period, test (+19 more)

### Community 34 - "file-preview-worker/worker.py"
Cohesion: 0.16
Nodes (13): AmbiguousPublication, CacheLocations, response(), api(), cache_location(), cleanup(), current(), main() (+5 more)

### Community 35 - "os"
Cohesion: 0.17
Nodes (15): auth_config(), backup(), directives(), main(), publish(), restart(), restore(), write() (+7 more)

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
Cohesion: 0.04
Nodes (34): @electric-sql/pglite, db, other, owner, db, other, owner, query() (+26 more)

### Community 41 - "time"
Cohesion: 0.11
Nodes (15): deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc(), ttl_for(), cache_absent() (+7 more)

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.17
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

### Community 46 - "public.user_file_metadata"
Cohesion: 0.08
Nodes (32): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+24 more)

### Community 47 - "public.admin_analytics"
Cohesion: 0.08
Nodes (17): public.analytics_cache, public.analytics_config, public.analytics_storage_snapshot, public.analytics_store_snapshot(), analytics_cache_source, analytics_cache_trash, public.admin_analytics(), analytics_file_owner (+9 more)

### Community 48 - "result"
Cohesion: 0.10
Nodes (22): public.create_temporary_share(), public.get_temporary_share(), public.plan_file_operation(), public.revoke_temporary_share(), public.temporary_content_shares, public.temporary_share_children(), sync_temporary_share_identity, temporary_content_shares_active (+14 more)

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
Cohesion: 0.10
Nodes (25): devDependencies, @electric-sql/pglite@^0.5.8, eslint@^9.39.5, picomatch@file:vendor/picomatch, postcss@^8.5.29, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/react@^18.3.5 (+17 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.24
Nodes (4): corsHeaders, InputError, readSmallJson(), corsHeaders

### Community 59 - "public.videos"
Cohesion: 0.09
Nodes (41): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+33 more)

### Community 61 - "PUBLIC"
Cohesion: 0.10
Nodes (39): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+31 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.07
Nodes (44): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time (+36 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "react"
Cohesion: 0.12
Nodes (20): react, albumOptions, defaults, describe(), Filters, GalleryFilter(), dismiss(), escape() (+12 more)

### Community 68 - "storageSettings.ts"
Cohesion: 0.23
Nodes (13): ExternalFileServerLink(), formatMbps(), VideoProcessingSettings(), cache(), cached(), fetchFileServerUrl(), fetchStorageBasePath(), fetchStorageSettings() (+5 more)

### Community 69 - "file_work.py"
Cohesion: 0.14
Nodes (23): check_file(), delete(), execute(), fingerprint(), job_rpc(), main(), once(), physical() (+15 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.38
Nodes (3): corsHeaders, escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.23
Nodes (15): hash(), headers, hex(), configuredSender(), customerEmailsEnabled(), deliverEmail(), deliverEmailImpl(), EmailResult (+7 more)

### Community 74 - "streamly_internal.library_storage_control"
Cohesion: 0.09
Nodes (26): public.claim_media_uploads(), public.media_upload_cleanup_candidates(), streamly_internal.library_storage_control, public.create_user_file_folder(), public.file_manager_objects(), public.guard_file_metadata_source(), public.resolve_user_file_location(), public.sync_file_catalog_metadata() (+18 more)

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.17
Nodes (11): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, SUPABASE_PUBLIC_URL (+3 more)

### Community 77 - "Peer"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 78 - "CallPanel.tsx"
Cohesion: 0.15
Nodes (19): ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo() (+11 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "public.album_items"
Cohesion: 0.22
Nodes (14): public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+6 more)

### Community 82 - "convert.py"
Cohesion: 0.21
Nodes (6): block_network(), convert(), validate_legacy_workbook(), validate_package(), package(), rejected()

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 87 - "streamly_internal.file_deletions"
Cohesion: 0.17
Nodes (10): file_deletion_pending_path, guard_pending_file_metadata, guard_pending_file_storage, public.begin_user_file_deletion(), public.finish_user_file_deletion(), public.guard_pending_file_metadata(), public.guard_pending_file_storage(), public.user_file_deletion_objects() (+2 more)

### Community 88 - "folderUploads.ts"
Cohesion: 0.14
Nodes (21): DirectoryHandle, discoverFile(), Entry, folderPickerNotice, FolderReadTimeout, planUploads(), readLocalFile(), runUploadPlan() (+13 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.profiles"
Cohesion: 0.08
Nodes (54): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_message_search, messenger_one_owner, messenger_owner_departed (+46 more)

### Community 91 - "20261008050000_messenger_calls.sql"
Cohesion: 0.17
Nodes (19): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_call_timeline, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user (+11 more)

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.07
Nodes (28): target, attempted, batch, cancelRead, denied, directory(), drop(), entryFile() (+20 more)

### Community 93 - "media-uploads.mjs"
Cohesion: 0.25
Nodes (7): check(), corrupt, errors, executable, goodPhoto, goodVideo, setup()

### Community 94 - "TemporaryShareModal.tsx"
Cohesion: 0.22
Nodes (12): TemporaryShareModal(), Item, TemporarySharePage(), appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink(), getTemporaryLink() (+4 more)

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 100 - "public.file_preview_jobs"
Cohesion: 0.09
Nodes (30): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+22 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "FileManager.tsx"
Cohesion: 0.17
Nodes (19): FileWorkHistory(), checkpoint(), copyName(), executeFileOperation(), FileOperationPlan, planFileOperation(), preparePlan(), ServerPlan (+11 more)

### Community 104 - "ref_node_path"
Cohesion: 0.07
Nodes (21): vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle(), open(), {PNG} (+13 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.17
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "Peer"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "public.photos"
Cohesion: 0.10
Nodes (21): photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user, public.can_access_reaction_media(), public.get_media_reactions(), public.media_reactions (+13 more)

### Community 111 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 113 - "media-job-storage-locations.mjs"
Cohesion: 0.33
Nodes (6): actor(), db, queue(), reserve(), sql(), upload()

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "FileManager.tsx"
Cohesion: 0.11
Nodes (25): AuthenticatedThumbnail(), dateLabel(), Entry, FileCard(), fileIcon(), formatSize(), kindLabel(), Metadata (+17 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 117 - "uuid"
Cohesion: 0.12
Nodes (12): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor(), export_workbook() (+4 more)

### Community 118 - "CallContext.tsx"
Cohesion: 0.20
Nodes (12): CallContext, Calls, CallSession(), CallState, emptyCallState, Peer, CallInfo, CallMediaState (+4 more)

### Community 119 - "FileManager"
Cohesion: 0.27
Nodes (7): EmptyState(), FileManager(), entryFromMetadata(), fileListingError(), uploadInventory(), fromMetadata(), UploadQueue

### Community 120 - "public.file_operation_receipts"
Cohesion: 0.16
Nodes (10): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_work_guard (+2 more)

### Community 121 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 123 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "folder-uploads-ui.mjs"
Cohesion: 0.17
Nodes (4): picked, caddy, root, upstream

### Community 125 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "createUploadBatch"
Cohesion: 0.60
Nodes (4): createUploadBatch(), count(), stop(), update()

### Community 147 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 148 - "messenger-notifications-ui.mjs"
Cohesion: 0.17
Nodes (5): backendErrors, contexts, defaults, key, states

### Community 149 - "unicode-file-names.mjs"
Cohesion: 0.27
Nodes (7): db, decode(), key(), location(), other, owner, sql()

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
Cohesion: 0.29
Nodes (8): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos, idx_photos_created_at, idx_photos_owner_id, photos

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 158 - "diagnose-registration-email.py"
Cohesion: 0.22
Nodes (3): clean(), report_error(), request()

### Community 159 - "20261019020000_shared_image_gateway.sql"
Cohesion: 0.10
Nodes (21): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), image_access_grants_expiry, public.check_shared_image(), public.image_access_grants (+13 more)

### Community 182 - "StorageIntegrity.tsx"
Cohesion: 0.22
Nodes (7): consoleRequest(), Dashboard, Finding, Report, Settings, StorageIntegrity(), run()

### Community 183 - "messenger-call-relay.mjs"
Cohesion: 0.22
Nodes (5): client, credentials, env, logs, source

### Community 184 - "file-work-db.mjs"
Cohesion: 0.22
Nodes (5): db, one(), other, owner, query()

### Community 187 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 188 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, tus-js-client (+1 more)

### Community 190 - "test-registration-email.mjs"
Cohesion: 0.25
Nodes (5): client, db, env, logs, sent

### Community 192 - "library-storage-links-db.mjs"
Cohesion: 0.28
Nodes (8): check(), db, otherSid, owner, resolve(), sid, sql(), viewer

### Community 193 - "overrides"
Cohesion: 0.50
Nodes (4): overrides, picomatch, @typescript-eslint/typescript-estree, minimatch

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 196 - "plus-file-access.mjs"
Cohesion: 0.25
Nodes (6): calls, createClient(), db, physical, sql(), users

### Community 197 - "storage-file-catalog.mjs"
Cohesion: 0.29
Nodes (5): db, location(), other, owner, sql()

### Community 198 - ".receive"
Cohesion: 0.40
Nodes (4): subscribe(), unsubscribe(), subscribe(), unsubscribe()

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

### Community 205 - "content-context-db-diagnostic.mjs"
Cohesion: 0.08
Nodes (9): db, menu(), names, open(), env, headers, results, script (+1 more)

### Community 209 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1443 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **63 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `supabase.ts`, `NotificationContext.tsx`, `react-dom`, `Messenger.tsx`, `react`, `FilePreview.tsx`, `PhotoLibrary.tsx`, `AdminStatistics.tsx`, `friendlyError`, `appHistory.ts`, `PhotoLibrary.tsx`, `useVideoPresentation.ts`, `StorageIntegrity.tsx`, `devDependencies`, `dependencies`, `storageSettings.ts`, `CallPanel.tsx`, `TemporaryShareModal.tsx`, `FileManager.tsx`, `FileManager.tsx`, `CallContext.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.030952380952380953 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `NotificationContext.tsx`, `react-dom`, `react`, `devDependencies`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `NotificationContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08248587570621468 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `temporary-share-server.mjs`, `plus-file-access.mjs`, `ref_node_path`, `@electric-sql/pglite`, `pdf-preview-access.mjs`, `messenger-call-engine.mjs`, `messenger-notifications-worker.mjs`, `audit-client-resilience.mjs`, `messenger-call-relay.mjs`, `group-media-upload-db.mjs`, `devDependencies`, `library-storage-links-http.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `test-registration-email.mjs`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `react-dom` be split into smaller, more focused modules?**
  _Cohesion score 0.10121457489878542 - nodes in this community are weakly interconnected._