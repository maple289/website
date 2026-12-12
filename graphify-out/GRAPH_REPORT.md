# Graph Report - Project  (2026-12-12)

## Corpus Check
- 504 files · ~387,850 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 66 file(s) not represented in the graph (top: .log 25, .css 21, (none) 11)

## Summary
- 3524 nodes · 8479 edges · 186 communities (125 shown, 61 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c700a90f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- supabase.ts
- lucide-react
- Messenger.tsx
- CallEngine
- ref_node_fs
- react
- AdminPage.tsx
- PhotoLibrary.tsx
- CallPanel.tsx
- AdminStatistics.tsx
- TaskModal
- ref_node_assert
- media-receipt-cleanup
- uuid
- library-storage-links-http.mjs
- storage.objects
- messenger-call-engine.mjs
- pathlib
- subprocess
- messenger-notifications-worker.mjs
- env
- build_user_guide_en.py
- analytics-collector
- media-double-tap.mjs
- public.profiles
- uuid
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
- streamly_internal.library_storage_control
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
- settings-navigation-diagnostic.mjs
- FakeSession
- PUBLIC
- group-media-upload-db.mjs
- workspace_fixture
- 20261002000000_admin_analytics.sql
- picomatch
- Peer
- streamly_internal.storage_migration_objects
- PublicationTests
- 20261019010000_messenger_group_sharing.sql
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- 20261212030000_album_sharing.sql
- environment
- environment
- public.admin_analytics
- ReactionStore
- messenger-media/index.ts
- public.album_items
- TemporaryShareModal.tsx
- messenger-message-deletion.mjs
- utils.js
- parse.js
- picomatch/package.json
- scripts
- public.photos
- public.messenger_members
- messenger-people.mjs
- library-storage-links-db.mjs
- audit-client-resilience.mjs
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
- folderUploads.ts
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- public.messenger_notification_payload
- build-report.mjs
- pdf-preview-access.mjs
- 20261008050000_messenger_calls.sql
- package.json
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- ref_node_crypto
- file-previews.mjs
- CleanupPlanTests
- ReadinessTests
- temporary-share-server.mjs
- public.internal_plan_file_operation
- dependencies
- messenger-calls/index.ts
- time
- eslint.config.js
- FileManager.tsx
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- public.issue_initial_temporary_password
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh
- appHistory.ts
- 20261108050000_file_deletion_locations.sql
- 20261108090000_revocable_library_storage_links.sql
- test-registration-email.mjs
- FileTypeIcon
- single-final-video-publication.mjs
- MessageVisibility
- public.photos
- 20260824213348_add_admin_profiles_and_storage_config.sql
- content-context-db.mjs
- CopyPlan
- file-previews-diagnostic.mjs
- 20260825193539_add_videos_and_config.sql
- 20260902185650_add_pending_registrations.sql
- GatewayTemplate
- MigrationPreparation
- photos
- picomatch

## God Nodes (most connected - your core abstractions)
1. `react` - 110 edges
2. `public.profiles` - 77 edges
3. `storage.objects` - 69 edges
4. `useAuth()` - 68 edges
5. `public.user_file_metadata` - 65 edges
6. `supabase` - 60 edges
7. `public.videos` - 60 edges
8. `auth.users` - 53 edges
9. `lucide-react` - 49 edges
10. `FileManager()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Window` --references--> `validateMediaFile()`  [EXTRACTED]
  tests/media-upload-harness.tsx → src/lib/mediaValidation.ts
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `public.messenger_assert()` --writes_to--> `storage.buckets`  [EXTRACTED]
  supabase/migrations/20261008010000_messenger.sql → tests/media-upload-setup.sql
- `guard_pending_file_storage` --triggers--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261108050000_file_deletion_locations.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`

## Communities (186 total, 61 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (81): react-dom, @supabase/supabase-js, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, FileDropArea(), AuthContext, MessengerProvider() (+73 more)

### Community 1 - "supabase.ts"
Cohesion: 0.08
Nodes (59): NotificationSettings(), AuthContextValue, AuthProvider(), clearSavedPasswordSetup(), PasswordSetup, readableError(), empty, MessageCard() (+51 more)

### Community 2 - "lucide-react"
Cohesion: 0.09
Nodes (50): lucide-react, GalleryError(), GalleryToolbar(), HomePage(), HomePageProps, MediaTabs(), Tab, TabButton() (+42 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.11
Nodes (51): ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions(), Messenger(), newDraft() (+43 more)

### Community 4 - "CallEngine"
Cohesion: 0.06
Nodes (20): browser, Peer, ToneContext, CallSession(), CallEngine, emptyCallState, friendly(), Peer (+12 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (40): admins, barrier, createClient(), result, db, results, key, page (+32 more)

### Community 6 - "react"
Cohesion: 0.06
Nodes (57): react, App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics (+49 more)

### Community 7 - "AdminPage.tsx"
Cohesion: 0.09
Nodes (37): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, EditUserModal(), PendingRegistration, PendingRegistrations(), Profile (+29 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.09
Nodes (60): AddToAlbum(), save(), submit(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed() (+52 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.16
Nodes (10): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+2 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "TaskModal"
Cohesion: 0.09
Nodes (43): ChangeRoleModal(), BatchUploadModal(), Item, EditPhotoModal(), EditVideoModal(), EditVideoModalProps, FileShareModal(), Grant (+35 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (14): db, browser, browser, photoFile, videoFile, profiles, browser, browser (+6 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.05
Nodes (43): context, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, interval, retries, start_period (+35 more)

### Community 14 - "uuid"
Cohesion: 0.18
Nodes (5): export_workbook(), property_value(), clean_receipts(), main(), ReceiptCleanupTests

### Community 15 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 16 - "storage.objects"
Cohesion: 0.10
Nodes (34): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+26 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.09
Nodes (4): Response, DiagnosticsTests, Response, StorageAudit

### Community 19 - "subprocess"
Cohesion: 0.08
Nodes (18): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), clean(), report_error() (+10 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.07
Nodes (30): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+22 more)

### Community 21 - "env"
Cohesion: 0.06
Nodes (35): concurrency, cancel-in-progress, group, env, if, runs-on, steps, timeout-minutes (+27 more)

### Community 22 - "build_user_guide_en.py"
Cohesion: 0.06
Nodes (18): block_network(), convert(), validate_legacy_workbook(), validate_package(), package(), rejected(), GuideCanvas, GuideDoc (+10 more)

### Community 23 - "analytics-collector"
Cohesion: 0.06
Nodes (33): build, cap_drop, cpus, environment, healthcheck, image, mem_limit, pids_limit (+25 more)

### Community 24 - "media-double-tap.mjs"
Cohesion: 0.22
Nodes (3): click(), openPhoto(), openVideo()

### Community 25 - "public.profiles"
Cohesion: 0.07
Nodes (39): pg_temp.check_true(), pg_temp.check_true(), account_password_established, pending_email_case_unique, pending_username_unique, profile_username_guard, profiles_username_unique, public.account_access_token_hook() (+31 more)

### Community 26 - "uuid"
Cohesion: 0.25
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "media-albums-db.mjs"
Cohesion: 0.13
Nodes (20): album(), albums(), bulk(), create(), db, extra, grants(), group (+12 more)

### Community 29 - "picomatch-security.mjs"
Cohesion: 0.07
Nodes (23): results, suites, suites, config, conversionMount, overlays, result, run (+15 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (30): BROWSER_CHANNEL, BROWSER_ENGINE, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, jobs, media-validation, validate, runs-on (+22 more)

### Community 31 - "useVideoPresentation.ts"
Cohesion: 0.15
Nodes (22): VideoPresentationControls(), usesNativeTouchPresentation(), useVideoCompletion(), useVideoControlsAutoHide(), capabilities(), empty, Snapshot, useVideoPresentation() (+14 more)

### Community 32 - "web"
Cohesion: 0.07
Nodes (28): VITE_BASE_PATH, VITE_MEDIA_COLLECTIONS, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, args, context, APP_ADDRESS, SUPABASE_API_UPSTREAM (+20 more)

### Community 33 - "push-dispatcher"
Cohesion: 0.07
Nodes (27): context, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, VAPID_SUBJECT, interval, retries, start_period, test (+19 more)

### Community 34 - "file-preview-worker/worker.py"
Cohesion: 0.15
Nodes (14): request(), AmbiguousPublication, CacheLocations, response(), api(), cache_location(), cleanup(), current() (+6 more)

### Community 35 - "os"
Cohesion: 0.18
Nodes (13): auth_config(), backup(), directives(), main(), publish(), restart(), restore(), write() (+5 more)

### Community 36 - "json"
Cohesion: 0.20
Nodes (19): api(), CancelledUpload, check_cancelled(), cleanup_failed_uploads(), cleanup_finalized_video_sources(), cleanup_scratch(), download(), job_storage_location() (+11 more)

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
Cohesion: 0.05
Nodes (33): @electric-sql/pglite, source, setupFileStorageFixture(), allowed, db, other, owner, db (+25 more)

### Community 41 - "media-job-storage-locations.mjs"
Cohesion: 0.33
Nodes (6): actor(), db, queue(), reserve(), sql(), upload()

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
Nodes (30): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+22 more)

### Community 47 - "FilePreview.tsx"
Cohesion: 0.14
Nodes (19): FilePreview(), PdfFilePreview, State, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), usePdfPresentation() (+11 more)

### Community 48 - "streamly_internal.library_storage_control"
Cohesion: 0.10
Nodes (23): streamly_internal.library_storage_control, public.create_user_file_folder(), public.file_manager_objects(), public.guard_file_metadata_source(), public.resolve_user_file_location(), public.sync_file_catalog_metadata(), streamly_internal.current_file_objects, guard_library_file_metadata_write (+15 more)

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
Nodes (15): devDependencies, @electric-sql/pglite@^0.5.8, eslint@^9.39.5, tailwindcss@^4.3.3, @types/react@^18.3.5, @types/react-dom@^18.3.0, @types/tus-js-client@^1.8.0, typescript@^5.5.3 (+7 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.21
Nodes (6): hash(), headers, hex(), InputError, readSmallJson(), corsHeaders

### Community 59 - "settings-navigation-diagnostic.mjs"
Cohesion: 0.06
Nodes (5): contexts, errors, contexts, errors, png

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
Cohesion: 0.10
Nodes (31): analytics_events_actor, analytics_events_content, analytics_events_time, analytics_file, analytics_file_fk, analytics_login, analytics_owner, analytics_photo (+23 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "streamly_internal.storage_migration_objects"
Cohesion: 0.11
Nodes (21): public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object(), public.photo_deletion_objects(), public.video_deletion_objects(), streamly_internal.library_media_objects, streamly_internal.resolve_library_image(), streamly_internal.storage_migration_objects (+13 more)

### Community 69 - "20261019010000_messenger_group_sharing.sql"
Cohesion: 0.17
Nodes (12): media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed, messenger_notification_conversation, public.media_access_for_user(), public.media_share_changed(), public.media_shares (+4 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.26
Nodes (6): corsHeaders, corsHeaders, customerEmailsEnabled(), deliverEmail(), escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.36
Nodes (10): configuredSender(), deliverEmailImpl(), EmailResult, safeEmailLog(), sendEmail(), appendTemporaryPassword(), approvalPassword(), encode() (+2 more)

### Community 74 - "20261212030000_album_sharing.sql"
Cohesion: 0.14
Nodes (12): public.media_sharing_rpc(), public.bulk_media(), album_grant_groups, album_grant_users, album_grants_touch, public.album_grants, public.album_grants_changed(), public.album_sharing_rpc() (+4 more)

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.18
Nodes (10): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, environment (+2 more)

### Community 77 - "public.admin_analytics"
Cohesion: 0.09
Nodes (15): analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time, public.analytics_activity, public.analytics_config, public.analytics_storage_snapshot (+7 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "public.album_items"
Cohesion: 0.23
Nodes (13): public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+5 more)

### Community 81 - "TemporaryShareModal.tsx"
Cohesion: 0.35
Nodes (9): TemporaryShareModal(), appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink(), getTemporaryLink(), revokeTemporaryLink(), ShareTarget (+1 more)

### Community 82 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 87 - "public.photos"
Cohesion: 0.07
Nodes (31): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user (+23 more)

### Community 88 - "public.messenger_members"
Cohesion: 0.08
Nodes (56): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_message_search, messenger_one_owner, messenger_owner_departed (+48 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "library-storage-links-db.mjs"
Cohesion: 0.28
Nodes (8): check(), db, otherSid, owner, resolve(), sid, sql(), viewer

### Community 91 - "audit-client-resilience.mjs"
Cohesion: 0.22
Nodes (4): entry, folderModule, publicModule, settingsModule

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.16
Nodes (11): target, attempted, directory(), drop(), entryFile(), exports, failures, file() (+3 more)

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
Nodes (32): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+24 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "folderUploads.ts"
Cohesion: 0.23
Nodes (12): DirectoryHandle, Entry, folderPickerNotice, planUploads(), selectDirectory(), visit(), selectDrop(), visit() (+4 more)

### Community 104 - "ref_node_path"
Cohesion: 0.05
Nodes (31): @zip.js/zip.js@2.25.1, playwright@^1.58.2, playwright, vite, @vitejs/plugin-react, @zip.js/zip.js, suites, completeFrame() (+23 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.18
Nodes (9): env, headers, results, script, actor(), dashboard(), db, query() (+1 more)

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.16
Nodes (19): public.queue_file_preview(), messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue() (+11 more)

### Community 108 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "20261008050000_messenger_calls.sql"
Cohesion: 0.17
Nodes (19): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_call_timeline, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user (+11 more)

### Community 111 - "package.json"
Cohesion: 0.15
Nodes (12): postcss@^8.5.29, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "ref_node_crypto"
Cohesion: 0.06
Nodes (17): picked, client, credentials, env, logs, source, access, admin (+9 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 119 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 120 - "public.internal_plan_file_operation"
Cohesion: 0.26
Nodes (7): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations()

### Community 121 - "dependencies"
Cohesion: 0.17
Nodes (11): dependencies, lucide-react@^0.446.0, pdfjs-dist@6.3.289, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, pdfjs-dist (+3 more)

### Community 123 - "time"
Cohesion: 0.10
Nodes (17): dispatch_once(), main(), deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc() (+9 more)

### Community 124 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 125 - "FileManager.tsx"
Cohesion: 0.10
Nodes (43): EmptyState(), Entry, FileManager(), entryFromMetadata(), Metadata, SearchRow, UploadItem, uploadLargeFile() (+35 more)

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "public.issue_initial_temporary_password"
Cohesion: 0.29
Nodes (4): public.claim_registration_email(), public.registration_email_deliveries, public.finish_account_activation(), public.issue_initial_temporary_password()

### Community 147 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 148 - "20261108050000_file_deletion_locations.sql"
Cohesion: 0.17
Nodes (10): file_deletion_pending_path, guard_pending_file_metadata, guard_pending_file_storage, public.begin_user_file_deletion(), public.finish_user_file_deletion(), public.guard_pending_file_metadata(), public.guard_pending_file_storage(), public.user_file_deletion_objects() (+2 more)

### Community 149 - "20261108090000_revocable_library_storage_links.sql"
Cohesion: 0.18
Nodes (12): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.resolve_shared_image(), library_storage_link_grants_expiry, public.check_library_storage_link() (+4 more)

### Community 150 - "test-registration-email.mjs"
Cohesion: 0.25
Nodes (5): client, db, env, logs, sent

### Community 151 - "FileTypeIcon"
Cohesion: 0.16
Nodes (17): AuthenticatedThumbnail(), dateLabel(), FileCard(), fileIcon(), formatSize(), kindLabel(), documents, FileTypeIcon() (+9 more)

### Community 152 - "single-final-video-publication.mjs"
Cohesion: 0.48
Nodes (5): db, prepare(), publish(), root(), sql()

### Community 154 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

### Community 155 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 158 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 159 - "20260825193539_add_videos_and_config.sql"
Cohesion: 0.53
Nodes (5): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos

### Community 184 - "photos"
Cohesion: 0.83
Nodes (3): idx_photos_created_at, idx_photos_owner_id, photos

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1332 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **61 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `supabase.ts`, `supabase.ts`, `lucide-react`, `Messenger.tsx`, `AdminPage.tsx`, `PhotoLibrary.tsx`, `AdminStatistics.tsx`, `TaskModal`, `package.json`, `FilePreview.tsx`, `TemporaryShareModal.tsx`, `appHistory.ts`, `dependencies`, `FileManager.tsx`, `useVideoPresentation.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03238919485969053 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `supabase.ts`, `lucide-react`, `library-storage-links-http.mjs`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07757885763000852 - nodes in this community are weakly interconnected._
- **Why does `@electric-sql/pglite` connect `@electric-sql/pglite` to `test-file-sharing.mjs`, `ref_node_fs`, `media-job-storage-locations.mjs`, `pdf-preview-access.mjs`, `package.json`, `retired-storage-cleanup.mjs`, `storage-location-compatibility.mjs`, `single-final-video-publication.mjs`, `devDependencies`, `library-storage-links-db.mjs`, `media-albums-db.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `lucide-react` be split into smaller, more focused modules?**
  _Cohesion score 0.08671328671328671 - nodes in this community are weakly interconnected._