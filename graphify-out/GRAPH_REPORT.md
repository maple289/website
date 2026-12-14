# Graph Report - Project  (2026-12-14)

## Corpus Check
- 540 files · ~415,454 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 69 file(s) not represented in the graph (top: .log 25, .css 24, (none) 11)

## Summary
- 3837 nodes · 9410 edges · 209 communities (143 shown, 66 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 127 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b32f6d52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- NotificationContext.tsx
- lucide-react
- messenger.ts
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
- time
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- public.user_file_metadata
- public.admin_analytics
- public.cleanup_step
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
- public.file_deletion_batch
- AdminPage.tsx
- file_work.py
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- streamly_internal.library_storage_control
- environment
- environment
- authSession.ts
- Messenger.tsx
- messenger-media/index.ts
- public.album_items
- ReactionStore
- convert.py
- utils.js
- parse.js
- picomatch/package.json
- scripts
- mediaUploads.ts
- folderUploads.ts
- messenger-people.mjs
- public.profiles
- 20261008050000_messenger_calls.sql
- folder-uploads.mjs
- media-uploads.mjs
- streamly_internal.file_service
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
- public.inspect_storage
- pdf-preview-access.mjs
- public.messenger_conversations
- 20260824213348_add_admin_profiles_and_storage_config.sql
- deploy.sh
- media-job-storage-locations.mjs
- temporary-share/index.ts
- FileTypeIcon
- file-previews.mjs
- uuid
- file-previews-diagnostic.mjs
- FileManager
- public.file_operation_receipts
- PdfFilePreview.tsx
- messenger-calls/index.ts
- eslint.config.js
- SystemLoadWidget.tsx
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
- shared-image-gateway.mjs
- unicode-file-names.mjs
- audit-client-resilience.mjs
- file-operations
- media-receipt-cleanup
- MigrationPreparation
- result
- 20260825193539_add_videos_and_config.sql
- messenger-message-deletion.mjs
- CopyPlan
- admin-deletion-race.mjs
- 20261019020000_shared_image_gateway.sql
- 20260902185650_add_pending_registrations.sql
- content-context-db.mjs
- messenger-call-relay.mjs
- picomatch
- PushTests
- settings-navigation-diagnostic.mjs
- library-storage-links-http.mjs
- dependencies
- test-registration-email.mjs
- video-preview-replacement.mjs
- public.media_reactions
- package.json
- environment
- healthcheck
- single-final-video-publication.mjs
- media-upload-setup.sql
- messenger-call-audio-output.mjs
- CleanupPlanTests
- services
- public-navigation.mjs
- media-reactions.mjs
- ref_node_fs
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
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql
- `public.get_preview_source_by_id()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261008020000_messenger_previews.sql → tests/media-upload-setup.sql
- `guard_library_cache_write` --triggers--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261108080000_library_preview_cache_locations.sql → tests/media-upload-setup.sql
- `profiles_username_unique` --indexes--> `public.profiles`  [EXTRACTED]
  supabase/migrations/20260926090000_registration_activation.sql → tests/media-upload-setup.sql
- `sync_profile_auth_email` --triggers--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261003120000_account_integrity.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`

## Communities (209 total, 66 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (107): react-dom, @supabase/supabase-js, ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall() (+99 more)

### Community 1 - "NotificationContext.tsx"
Cohesion: 0.14
Nodes (29): NotificationSettings(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), useNotifications(), Value (+21 more)

### Community 2 - "lucide-react"
Cohesion: 0.05
Nodes (69): AlbumBadge(), albumOptions, defaults, describe(), Filters, GalleryFilter(), dismiss(), escape() (+61 more)

### Community 3 - "messenger.ts"
Cohesion: 0.09
Nodes (25): Cursor, Page, Person, emptyValue, MessengerContext, MessengerSession(), MessengerValue, Typing (+17 more)

### Community 4 - "CallEngine"
Cohesion: 0.05
Nodes (22): browser, Peer, ToneContext, CallSession(), CallEngine, emptyCallState, friendly(), Peer (+14 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (36): typescript, env, source, db, db, binary, exports, source (+28 more)

### Community 6 - "react"
Cohesion: 0.07
Nodes (55): lucide-react, react, App(), AppContent(), getRoute(), Messenger, NavItem(), Route (+47 more)

### Community 7 - "FilePreview.tsx"
Cohesion: 0.11
Nodes (30): FilePreview(), State, Branch, FileTree(), hierarchy(), Node, FolderDestinationPicker(), usePdfPresentation() (+22 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.09
Nodes (62): AddToAlbum(), AlbumCover(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove(), currentId() (+54 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.15
Nodes (11): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+3 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "friendlyError"
Cohesion: 0.14
Nodes (36): AddUserModal(), ChangeRoleModal(), EditUserModal(), PendingRegistrations(), UsersTab(), AlbumForm(), ContentAction, ContentContextMenu() (+28 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.06
Nodes (12): playwright@^1.58.2, playwright, open(), testGalleryAlbums(), galleryFilter(), testFilterCombinations(), jwt, user (+4 more)

### Community 13 - "media-worker"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 15 - "streamly_internal.file_work"
Cohesion: 0.21
Nodes (15): file_work_due, file_work_events_job, file_work_owner, one_infrastructure_job, public.claim_file_work(), public.file_work_control(), public.file_work_event(), public.file_work_history() (+7 more)

### Community 16 - "streamly_internal.storage_migration_objects"
Cohesion: 0.08
Nodes (27): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object() (+19 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.08
Nodes (5): Response, GatewayTemplate, DiagnosticsTests, Response, StorageAudit

### Community 19 - "re"
Cohesion: 0.09
Nodes (9): clean(), report_error(), prepare(), main(), normalize(), transaction(), capture(), sanitize() (+1 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.07
Nodes (30): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+22 more)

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
Cohesion: 0.07
Nodes (39): pg_temp.check_true(), pg_temp.check_true(), idx_photos_created_at, idx_photos_owner_id, photos, public.claim_registration_email(), public.registration_email_deliveries, account_password_established (+31 more)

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
Cohesion: 0.05
Nodes (24): results, suites, suites, config, conversionMount, overlays, result, run (+16 more)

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
Cohesion: 0.10
Nodes (24): request(), dispatch_once(), main(), AmbiguousPublication, CacheLocations, response(), api(), cache_location() (+16 more)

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
Cohesion: 0.20
Nodes (9): IntegrityWorkflows, demote(), react(), view(), publish(), main(), object_row(), remove_object() (+1 more)

### Community 40 - "@electric-sql/pglite"
Cohesion: 0.03
Nodes (49): @electric-sql/pglite, setupFileStorageFixture(), allowed, db, one(), other, owner, query() (+41 more)

### Community 41 - "time"
Cohesion: 0.15
Nodes (7): deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc(), ttl_for()

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.18
Nodes (13): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+5 more)

### Community 43 - "validate.py"
Cohesion: 0.10
Nodes (15): BitrateDecisions, RealBitrateConversions, validate(), container(), InvalidMedia, measured_bitrate(), mp4_faststart(), number() (+7 more)

### Community 44 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+11 more)

### Community 45 - "scan.js"
Cohesion: 0.11
Nodes (4): depth(), isPathSeparator(), scan(), removeBackslashes()

### Community 46 - "public.user_file_metadata"
Cohesion: 0.06
Nodes (37): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, public.search_user_files(), user_file_metadata_name_search (+29 more)

### Community 47 - "public.admin_analytics"
Cohesion: 0.08
Nodes (19): public.analytics_cache, public.analytics_config, public.analytics_storage_snapshot, public.analytics_store_snapshot(), analytics_cache_source, analytics_cache_trash, public.admin_analytics(), public.analytics_invalidate() (+11 more)

### Community 48 - "public.cleanup_step"
Cohesion: 0.24
Nodes (6): evidence_lookup, scan_findings, streamly_internal.integrity_findings, public.cleanup_step(), streamly_internal.cleanup_attempts, streamly_internal.enqueue_cleanup()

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
Nodes (15): devDependencies, @electric-sql/pglite@^0.5.8, postcss@^8.5.29, tailwindcss@^4.3.3, @types/react@^18.3.5, @types/react-dom@^18.3.0, @types/tus-js-client@^1.8.0, typescript@^5.5.3 (+7 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.24
Nodes (4): corsHeaders, InputError, readSmallJson(), corsHeaders

### Community 59 - "public.videos"
Cohesion: 0.06
Nodes (59): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, public.can_access_reaction_media(), guard_validated_photo (+51 more)

### Community 61 - "PUBLIC"
Cohesion: 0.05
Nodes (57): public.promote_first_admin(), public.set_user_role(), public.handle_new_user(), public.update_profile_names(), public.analytics_admin_action(), profiles_login_email_unique, public.handle_new_user(), public.set_user_role() (+49 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.08
Nodes (40): analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time, analytics_events_actor, analytics_events_content, analytics_events_time (+32 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "public.file_deletion_batch"
Cohesion: 0.39
Nodes (5): public.submit_file_removal(), streamly_internal.verify_work_identity(), streamly_internal.work_targets, verify_work_identity, work_target_location

### Community 68 - "AdminPage.tsx"
Cohesion: 0.09
Nodes (31): AdminPage(), AdminStatistics, AuthHeadersFn, PendingRegistration, Profile, StatCard(), StorageTab(), Tab (+23 more)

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
Cohesion: 0.10
Nodes (25): streamly_internal.library_storage_control, public.create_user_file_folder(), public.file_manager_objects(), public.guard_file_metadata_source(), public.resolve_user_file_location(), public.sync_file_catalog_metadata(), public.touch_user_file_metadata_updated_at(), streamly_internal.current_file_objects (+17 more)

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.17
Nodes (11): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, SUPABASE_PUBLIC_URL (+3 more)

### Community 77 - "authSession.ts"
Cohesion: 0.19
Nodes (24): AuthProvider(), clearSavedPasswordSetup(), activeSession(), authenticatedFetch(), authenticatedRequest(), cleanup, installSession(), prepareSignIn() (+16 more)

### Community 78 - "Messenger.tsx"
Cohesion: 0.24
Nodes (28): ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions(), Messenger(), newDraft() (+20 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "public.album_items"
Cohesion: 0.20
Nodes (15): public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+7 more)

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
Cohesion: 0.11
Nodes (22): dataUrlToBlob(), ImageVariants, Options, StagingBucket, uploadLargeFile(), uploadObject(), uploadValidatedPreview(), validatedUpload() (+14 more)

### Community 88 - "folderUploads.ts"
Cohesion: 0.14
Nodes (20): DirectoryHandle, discoverFile(), Entry, folderPickerNotice, FolderReadTimeout, planUploads(), readLocalFile(), runUploadPlan() (+12 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.profiles"
Cohesion: 0.09
Nodes (52): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_message_search, messenger_one_owner, messenger_owner_departed (+44 more)

### Community 91 - "20261008050000_messenger_calls.sql"
Cohesion: 0.20
Nodes (18): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user, public.messenger_call_finish() (+10 more)

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.07
Nodes (28): target, attempted, batch, cancelRead, denied, directory(), drop(), entryFile() (+20 more)

### Community 93 - "media-uploads.mjs"
Cohesion: 0.25
Nodes (7): check(), corrupt, errors, executable, goodPhoto, goodVideo, setup()

### Community 94 - "streamly_internal.file_service"
Cohesion: 0.36
Nodes (5): streamly_internal.file_service, public.configure_receipt_automation(), public.file_service_tick(), require_file_worker, streamly_internal.require_file_worker()

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 100 - "public.file_preview_jobs"
Cohesion: 0.08
Nodes (32): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+24 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "FileManager.tsx"
Cohesion: 0.12
Nodes (29): Entry, Metadata, SearchRow, FileWorkHistory(), DeletionProgress, checkpoint(), copyName(), executeFileOperation() (+21 more)

### Community 104 - "ref_node_path"
Cohesion: 0.06
Nodes (23): vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle(), {PNG}, require (+15 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.16
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "public.inspect_storage"
Cohesion: 0.18
Nodes (5): public.begin_user_file_deletion(), public.file_deletion_batch(), public.transfer_work_step(), public.inspect_storage(), public.integrity_console()

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "public.messenger_conversations"
Cohesion: 0.14
Nodes (16): public.messenger_conversations, public.messenger_conversation_json(), media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed, messenger_notification_conversation, public.media_access_for_user() (+8 more)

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

### Community 115 - "FileTypeIcon"
Cohesion: 0.17
Nodes (17): AuthenticatedThumbnail(), dateLabel(), FileCard(), fileIcon(), kindLabel(), documents, FileTypeIcon(), drain() (+9 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 117 - "uuid"
Cohesion: 0.18
Nodes (5): export_workbook(), property_value(), clean_receipts(), main(), ReceiptCleanupTests

### Community 118 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 119 - "FileManager"
Cohesion: 0.26
Nodes (7): EmptyState(), FileManager(), entryFromMetadata(), formatSize(), uploadItemLabel(), useFileClipboard(), UploadQueue

### Community 120 - "public.file_operation_receipts"
Cohesion: 0.16
Nodes (10): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_work_guard (+2 more)

### Community 121 - "PdfFilePreview.tsx"
Cohesion: 0.29
Nodes (6): PdfFilePreview, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), logPdfFailure()

### Community 123 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "SystemLoadWidget.tsx"
Cohesion: 0.48
Nodes (6): gib(), Meter(), percent(), Props, SystemLoadWidget(), SystemLoad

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
Cohesion: 0.23
Nodes (14): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), Guard, initializeAppHistory() (+6 more)

### Community 148 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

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
Cohesion: 0.53
Nodes (5): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 158 - "admin-deletion-race.mjs"
Cohesion: 0.22
Nodes (6): admins, barrier, createClient(), result, db, results

### Community 159 - "20261019020000_shared_image_gateway.sql"
Cohesion: 0.28
Nodes (8): image_access_grants_expiry, public.check_shared_image(), public.image_access_grants, shared_photo_original_lookup, shared_photo_preview_lookup, shared_photo_thumbnail_lookup, shared_video_poster_lookup, public.check_shared_image()

### Community 183 - "messenger-call-relay.mjs"
Cohesion: 0.22
Nodes (5): client, credentials, env, logs, source

### Community 186 - "settings-navigation-diagnostic.mjs"
Cohesion: 0.08
Nodes (4): contexts, errors, contexts, errors

### Community 187 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 188 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, tus-js-client (+1 more)

### Community 190 - "test-registration-email.mjs"
Cohesion: 0.25
Nodes (5): client, db, env, logs, sent

### Community 192 - "public.media_reactions"
Cohesion: 0.52
Nodes (6): media_reactions_details, media_reactions_user, public.get_media_reaction_users(), public.get_media_reactions(), public.media_reactions, public.set_media_reaction()

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): eslint@^9.39.5, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 196 - "single-final-video-publication.mjs"
Cohesion: 0.48
Nodes (5): db, prepare(), publish(), root(), sql()

### Community 197 - "media-upload-setup.sql"
Cohesion: 0.33
Nodes (3): public.account_activation, public.photos, storage.buckets

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

### Community 205 - "ref_node_fs"
Cohesion: 0.04
Nodes (23): db, browser, key, page, result, source, env, headers (+15 more)

### Community 209 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1443 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **66 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@supabase/supabase-js` connect `supabase.ts` to `package.json`, `lucide-react`, `NotificationContext.tsx`, `authSession.ts`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.028251155040521093 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `supabase.ts`, `package.json`, `lucide-react`, `messenger.ts`, `AdminPage.tsx`, `NotificationContext.tsx`, `FileManager.tsx`, `PhotoLibrary.tsx`, `FilePreview.tsx`, `AdminStatistics.tsx`, `friendlyError`, `Messenger.tsx`, `FileTypeIcon`, `appHistory.ts`, `PdfFilePreview.tsx`, `dependencies`, `useVideoPresentation.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `NotificationContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1408199643493761 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `messenger-call-audio-output.mjs`, `ref_node_path`, `@electric-sql/pglite`, `library-storage-links-http.mjs`, `pdf-preview-access.mjs`, `ref_node_fs`, `messenger-call-engine.mjs`, `shared-image-gateway.mjs`, `audit-client-resilience.mjs`, `messenger-call-relay.mjs`, `group-media-upload-db.mjs`, `devDependencies`, `admin-deletion-race.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `test-registration-email.mjs`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `lucide-react` be split into smaller, more focused modules?**
  _Cohesion score 0.05239075726378403 - nodes in this community are weakly interconnected._