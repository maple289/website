# Graph Report - Project  (2026-12-12)

## Corpus Check
- 515 files · ~393,844 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 70 file(s) not represented in the graph (top: .log 26, .css 24, (none) 11)

## Summary
- 3580 nodes · 8696 edges · 191 communities (130 shown, 61 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 107 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `295f5b94`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- NotificationContext.tsx
- VideoLibrary.tsx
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
- content-context-db.mjs
- subprocess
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
- time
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
- CallPanel.tsx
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
- push-dispatcher/dispatcher.py
- environment
- environment
- authSession.ts
- ReactionStore
- messenger-media/index.ts
- public.album_items
- TemporaryShareModal.tsx
- MediaReactions.tsx
- utils.js
- parse.js
- picomatch/package.json
- scripts
- public.admin_analytics
- public.profiles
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
- build-report.mjs
- pdf-preview-access.mjs
- 20261008050000_messenger_calls.sql
- PhotoLibrary.tsx
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- library-storage-links-http.mjs
- file-previews.mjs
- CleanupPlanTests
- ReadinessTests
- temporary-share-server.mjs
- public.internal_plan_file_operation
- settings-navigation.mjs
- messenger-calls/index.ts
- 20260824213348_add_admin_profiles_and_storage_config.sql
- 20261012010000_account_security_boundaries.sql
- eslint.config.js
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
- 20261019020000_shared_image_gateway.sql
- messenger-call-relay.mjs
- GalleryFilter
- public.media_reactions
- MessageVisibility
- public.photos
- picomatch
- messenger-message-deletion.mjs
- CopyPlan
- photos
- 20260825193539_add_videos_and_config.sql
- 20260902185650_add_pending_registrations.sql
- MigrationPreparation
- audit-client-resilience.mjs
- test-registration-email.mjs
- dependencies
- file-previews-diagnostic.mjs
- streamly_internal.library_storage_control
- pdfjs-dist
- package.json

## God Nodes (most connected - your core abstractions)
1. `react` - 114 edges
2. `public.profiles` - 77 edges
3. `storage.objects` - 69 edges
4. `useAuth()` - 68 edges
5. `public.user_file_metadata` - 65 edges
6. `supabase` - 61 edges
7. `public.videos` - 60 edges
8. `auth.users` - 53 edges
9. `lucide-react` - 52 edges
10. `TaskModal` - 49 edges

## Surprising Connections (you probably didn't know these)
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql
- `public.get_preview_source_by_id()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261008020000_messenger_previews.sql → tests/media-upload-setup.sql
- `guard_library_cache_write` --triggers--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261108080000_library_preview_cache_locations.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`

## Communities (191 total, 61 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (83): react-dom, @supabase/supabase-js, ContentAction, MenuAnchor, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, ReactionProvider() (+75 more)

### Community 1 - "NotificationContext.tsx"
Cohesion: 0.14
Nodes (29): NotificationSettings(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), useNotifications(), Value (+21 more)

### Community 2 - "VideoLibrary.tsx"
Cohesion: 0.10
Nodes (30): GalleryAlbumDialog(), albumOptions, defaults, Filters, visibilityOptions, VideoLibrary(), Job, VideoProcessingJobs() (+22 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.11
Nodes (52): ContentContextMenu(), MessageBell(), ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions() (+44 more)

### Community 4 - "CallEngine"
Cohesion: 0.05
Nodes (22): browser, Peer, ToneContext, CallSession(), CallEngine, emptyCallState, friendly(), Peer (+14 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (45): admins, barrier, createClient(), result, db, results, key, page (+37 more)

### Community 6 - "react"
Cohesion: 0.09
Nodes (36): react, App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics (+28 more)

### Community 7 - "AdminPage.tsx"
Cohesion: 0.10
Nodes (36): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, ChangeRoleModal(), EditUserModal(), PendingRegistration, PendingRegistrations() (+28 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.10
Nodes (55): AddToAlbum(), AlbumCover(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove() (+47 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.16
Nodes (10): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+2 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "TaskModal"
Cohesion: 0.09
Nodes (36): BatchUploadModal(), Item, FileDropArea(), PhotoUploadModal(), PhotoUploadModalProps, TaskModal, UploadModal(), UploadModalProps (+28 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (13): db, jwt, user, browser, photoFile, videoFile, profiles, browser (+5 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.05
Nodes (43): context, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, interval, retries, start_period (+35 more)

### Community 14 - "content-context-db.mjs"
Cohesion: 0.10
Nodes (7): env, headers, results, script, db, large, pdf

### Community 15 - "subprocess"
Cohesion: 0.21
Nodes (7): capture(), sanitize(), export_workbook(), property_value(), command(), query(), ready()

### Community 16 - "storage.objects"
Cohesion: 0.07
Nodes (51): photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, public.can_access_reaction_media(), guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media() (+43 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.07
Nodes (5): Response, GatewayTemplate, DiagnosticsTests, Response, StorageAudit

### Community 19 - "subprocess"
Cohesion: 0.11
Nodes (13): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), clean(), report_error() (+5 more)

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
Nodes (31): pg_temp.check_true(), pg_temp.check_true(), public.claim_registration_email(), public.registration_email_deliveries, account_password_established, pending_email_case_unique, pending_username_unique, profile_username_guard (+23 more)

### Community 26 - "time"
Cohesion: 0.12
Nodes (17): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor(), dispatch_once() (+9 more)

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
Cohesion: 0.12
Nodes (23): clean_receipts(), main(), ReceiptCleanupTests, api(), api(), CancelledUpload, check_cancelled(), cleanup_failed_uploads() (+15 more)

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
Cohesion: 0.04
Nodes (41): @electric-sql/pglite, setupFileStorageFixture(), allowed, db, other, owner, picked, check() (+33 more)

### Community 41 - "media-job-storage-locations.mjs"
Cohesion: 0.18
Nodes (11): actor(), db, queue(), reserve(), sql(), upload(), db, prepare() (+3 more)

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
Cohesion: 0.06
Nodes (39): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+31 more)

### Community 47 - "FilePreview.tsx"
Cohesion: 0.14
Nodes (18): FilePreview(), PdfFilePreview, State, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), usePdfPresentation() (+10 more)

### Community 48 - "CallPanel.tsx"
Cohesion: 0.16
Nodes (17): ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo() (+9 more)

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
Cohesion: 0.21
Nodes (6): hash(), headers, hex(), InputError, readSmallJson(), corsHeaders

### Community 61 - "PUBLIC"
Cohesion: 0.06
Nodes (60): public.promote_first_admin(), public.set_user_role(), public.promote_first_admin(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users() (+52 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.07
Nodes (42): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time (+34 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "streamly_internal.storage_migration_objects"
Cohesion: 0.08
Nodes (27): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object() (+19 more)

### Community 69 - "20261019010000_messenger_group_sharing.sql"
Cohesion: 0.14
Nodes (12): media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed, public.media_access_for_user(), public.media_share_changed(), public.media_shares, public.media_sharing_rpc() (+4 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.26
Nodes (6): corsHeaders, corsHeaders, customerEmailsEnabled(), deliverEmail(), escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.36
Nodes (10): configuredSender(), deliverEmailImpl(), EmailResult, safeEmailLog(), sendEmail(), appendTemporaryPassword(), approvalPassword(), encode() (+2 more)

### Community 74 - "push-dispatcher/dispatcher.py"
Cohesion: 0.15
Nodes (7): deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc(), ttl_for()

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.18
Nodes (10): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, environment (+2 more)

### Community 77 - "authSession.ts"
Cohesion: 0.17
Nodes (25): AuthProvider(), clearSavedPasswordSetup(), readableError(), touchActivity(), activeSession(), authenticatedFetch(), cleanup, installSession() (+17 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "public.album_items"
Cohesion: 0.22
Nodes (14): public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items (+6 more)

### Community 81 - "TemporaryShareModal.tsx"
Cohesion: 0.21
Nodes (13): TemporaryShareModal(), Item, TemporarySharePage(), supabaseAnonKey, appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink() (+5 more)

### Community 82 - "MediaReactions.tsx"
Cohesion: 0.24
Nodes (12): Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport(), Entry, MediaType (+4 more)

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 87 - "public.admin_analytics"
Cohesion: 0.08
Nodes (18): public.analytics_cache, public.analytics_config, public.analytics_storage_snapshot, public.analytics_store_snapshot(), analytics_cache_source, analytics_cache_trash, public.admin_analytics(), analytics_file_owner (+10 more)

### Community 88 - "public.profiles"
Cohesion: 0.13
Nodes (33): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_message_search, messenger_receipt_message, messenger_reply_reference, messenger_sender_rate (+25 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.messenger_members"
Cohesion: 0.12
Nodes (21): messenger_member_inbox, messenger_one_owner, messenger_owner_departed, public.messenger_conversation_json(), public.messenger_conversations, public.messenger_member(), public.messenger_members, public.messenger_notify() (+13 more)

### Community 91 - "folderUploads.ts"
Cohesion: 0.21
Nodes (13): DirectoryHandle, Entry, folderPickerNotice, planUploads(), runUploadPlan(), selectDirectory(), visit(), selectDrop() (+5 more)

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
Nodes (30): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+22 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "FileManager.tsx"
Cohesion: 0.08
Nodes (58): AuthenticatedThumbnail(), dateLabel(), EmptyState(), Entry, FileCard(), fileIcon(), FileManager(), entryFromMetadata() (+50 more)

### Community 104 - "ref_node_path"
Cohesion: 0.05
Nodes (27): playwright@^1.58.2, playwright, vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle() (+19 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.17
Nodes (19): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+11 more)

### Community 108 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "20261008050000_messenger_calls.sql"
Cohesion: 0.18
Nodes (18): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user, public.messenger_call_finish() (+10 more)

### Community 111 - "PhotoLibrary.tsx"
Cohesion: 0.10
Nodes (49): lucide-react, EditPhotoModal(), EditVideoModal(), EditVideoModalProps, AlbumBadge(), GalleryError(), GalleryToolbar(), HomePage() (+41 more)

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

### Community 119 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 120 - "public.internal_plan_file_operation"
Cohesion: 0.26
Nodes (7): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations()

### Community 123 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.43
Nodes (7): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations

### Community 124 - "20261012010000_account_security_boundaries.sql"
Cohesion: 0.22
Nodes (9): guard_administrator_activation, guard_administrator_auth_delete, guard_administrator_auth_disable, guard_administrator_profile_delete, guard_administrator_profile_role, public.active_account(), public.enforce_active_account(), public.guard_last_active_administrator() (+1 more)

### Community 125 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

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

### Community 149 - "20261019020000_shared_image_gateway.sql"
Cohesion: 0.28
Nodes (8): image_access_grants_expiry, public.check_shared_image(), public.image_access_grants, shared_photo_original_lookup, shared_photo_preview_lookup, shared_photo_thumbnail_lookup, shared_video_poster_lookup, public.check_shared_image()

### Community 150 - "messenger-call-relay.mjs"
Cohesion: 0.22
Nodes (5): client, credentials, env, logs, source

### Community 151 - "GalleryFilter"
Cohesion: 0.40
Nodes (4): describe(), GalleryFilter(), dismiss(), escape()

### Community 152 - "public.media_reactions"
Cohesion: 0.60
Nodes (5): media_reactions_details, media_reactions_user, public.get_media_reactions(), public.media_reactions, public.set_media_reaction()

### Community 153 - "MessageVisibility"
Cohesion: 0.21
Nodes (4): MessengerSession(), ChatMessage, MessageDeleteScope, MessageVisibility

### Community 154 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 158 - "photos"
Cohesion: 0.83
Nodes (3): idx_photos_created_at, idx_photos_owner_id, photos

### Community 159 - "20260825193539_add_videos_and_config.sql"
Cohesion: 0.53
Nodes (5): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos

### Community 185 - "audit-client-resilience.mjs"
Cohesion: 0.22
Nodes (4): entry, folderModule, publicModule, settingsModule

### Community 186 - "test-registration-email.mjs"
Cohesion: 0.25
Nodes (5): client, db, env, logs, sent

### Community 188 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, tus-js-client (+1 more)

### Community 190 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 191 - "streamly_internal.library_storage_control"
Cohesion: 0.08
Nodes (30): streamly_internal.library_storage_control, public.create_user_file_folder(), public.file_manager_objects(), public.guard_file_metadata_source(), public.resolve_user_file_location(), public.sync_file_catalog_metadata(), streamly_internal.current_file_objects, guard_library_file_metadata_write (+22 more)

### Community 192 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): eslint@^9.39.5, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1346 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **61 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@supabase/supabase-js` connect `supabase.ts` to `package.json`, `NotificationContext.tsx`, `authSession.ts`, `PhotoLibrary.tsx`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03243887895050686 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `supabase.ts`, `package.json`, `VideoLibrary.tsx`, `Messenger.tsx`, `NotificationContext.tsx`, `AdminPage.tsx`, `PhotoLibrary.tsx`, `FileManager.tsx`, `AdminStatistics.tsx`, `TaskModal`, `PhotoLibrary.tsx`, `CallPanel.tsx`, `FilePreview.tsx`, `MediaReactions.tsx`, `TemporaryShareModal.tsx`, `appHistory.ts`, `dependencies`, `useVideoPresentation.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `NotificationContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1408199643493761 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `shared-image-gateway.mjs`, `ref_node_path`, `pdf-preview-access.mjs`, `messenger-call-engine.mjs`, `library-storage-links-http.mjs`, `messenger-call-relay.mjs`, `temporary-share-server.mjs`, `audit-client-resilience.mjs`, `test-registration-email.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`, `devDependencies`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `VideoLibrary.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09745293466223699 - nodes in this community are weakly interconnected._