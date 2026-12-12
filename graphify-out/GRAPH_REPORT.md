# Graph Report - Project  (2026-12-12)

## Corpus Check
- 513 files · ~392,516 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 69 file(s) not represented in the graph (top: .log 26, .css 23, (none) 11)

## Summary
- 3561 nodes · 8653 edges · 194 communities (130 shown, 64 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 101 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2b6dd33f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- NotificationContext.tsx
- react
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
- convert.py
- DeleteConfirmationProvider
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
- deployment-compose.mjs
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
- package.json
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
- public.messenger_members
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- time
- environment
- environment
- authSession.ts
- ReactionStore
- messenger-media/index.ts
- 20261212030000_album_sharing.sql
- MediaContentMenu.tsx
- FileEntry
- utils.js
- parse.js
- picomatch/package.json
- scripts
- public.photos
- public.profiles
- messenger-people.mjs
- public.messenger_messages
- ref_node_path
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
- android-video-layout.mjs
- admin-statistics-reset-db.mjs
- main
- public.messenger_notification_payload
- build-report.mjs
- pdf-preview-access.mjs
- 20261008050000_messenger_calls.sql
- react-dom
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- ref_node_crypto
- file-previews.mjs
- CleanupPlanTests
- ReadinessTests
- temporary-share-server.mjs
- public.internal_plan_file_operation
- settings-navigation.mjs
- messenger-calls/index.ts
- 20260824213348_add_admin_profiles_and_storage_config.sql
- fileOperations.ts
- fileTree.ts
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
- media-reactions.mjs
- media-upload-setup.sql
- messenger-notifications-ui.mjs
- FileTypeIcon.tsx
- single-final-video-publication.mjs
- MessageVisibility
- public.photos
- picomatch-security.mjs
- messenger-message-deletion.mjs
- CopyPlan
- unicode-file-names.mjs
- 20260825193539_add_videos_and_config.sql
- 20260902185650_add_pending_registrations.sql
- GatewayTemplate
- MigrationPreparation
- playwright
- audit-client-resilience.mjs
- test-registration-email.mjs
- video-preview-replacement.mjs
- dependencies
- content-context-db-diagnostic.mjs
- file-previews-diagnostic.mjs
- result
- pdfjs-dist
- overrides

## God Nodes (most connected - your core abstractions)
1. `react` - 113 edges
2. `public.profiles` - 77 edges
3. `storage.objects` - 69 edges
4. `useAuth()` - 68 edges
5. `public.user_file_metadata` - 65 edges
6. `supabase` - 61 edges
7. `public.videos` - 60 edges
8. `auth.users` - 53 edges
9. `lucide-react` - 51 edges
10. `TaskModal` - 49 edges

## Surprising Connections (you probably didn't know these)
- `Window` --references--> `validateMediaFile()`  [EXTRACTED]
  tests/media-upload-harness.tsx → src/lib/mediaValidation.ts
- `Harness()` --calls--> `DeleteConfirmationProvider()`  [EXTRACTED]
  tests/file-integrity-harness.tsx → src/components/DeleteConfirmationProvider.tsx
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`

## Communities (194 total, 64 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.04
Nodes (54): @supabase/supabase-js, Pending, Props, AuthContext, DeleteConfirmation, DeleteConfirmationContext, supabase, auth (+46 more)

### Community 1 - "NotificationContext.tsx"
Cohesion: 0.14
Nodes (29): NotificationSettings(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), useNotifications(), Value (+21 more)

### Community 2 - "react"
Cohesion: 0.09
Nodes (47): react, FileDropArea(), AlbumBadge(), GalleryAlbumDialog(), GalleryError(), GalleryToolbar(), HomePage(), HomePageProps (+39 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.11
Nodes (51): ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions(), Messenger(), newDraft() (+43 more)

### Community 4 - "CallEngine"
Cohesion: 0.06
Nodes (20): browser, Peer, ToneContext, CallSession(), CallEngine, emptyCallState, friendly(), Peer (+12 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (47): admins, barrier, createClient(), result, db, results, key, page (+39 more)

### Community 6 - "react"
Cohesion: 0.10
Nodes (32): App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics, AccountMenu() (+24 more)

### Community 7 - "AdminPage.tsx"
Cohesion: 0.09
Nodes (35): AddUserModal(), AdminStatistics, AuthHeadersFn, EditUserModal(), PendingRegistration, PendingRegistrations(), Profile, StatCard() (+27 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.12
Nodes (46): AddToAlbum(), AlbumCover(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove() (+38 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.16
Nodes (10): AudioOutputState, bounded(), CallAudioOutput, isMobileAudioDevice(), OutputDevices, OutputElement, OutputKind, outputKind() (+2 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "TaskModal"
Cohesion: 0.09
Nodes (42): lucide-react, ChangeRoleModal(), AuthModalProps, BatchUploadModal(), Item, EditPhotoModal(), EditVideoModal(), EditVideoModalProps (+34 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.04
Nodes (12): db, testGalleryAlbums(), browser, photoFile, videoFile, browser, directoryCalls, large (+4 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.05
Nodes (43): context, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, interval, retries, start_period (+35 more)

### Community 14 - "convert.py"
Cohesion: 0.13
Nodes (11): allocate(), attribute(), packet(), parse(), receive(), block_network(), convert(), validate_legacy_workbook() (+3 more)

### Community 15 - "DeleteConfirmationProvider"
Cohesion: 0.07
Nodes (23): ConfirmationProgress(), DeleteConfirmationProvider(), CallProvider(), MessengerProvider(), auth, session, user, Harness() (+15 more)

### Community 16 - "storage.objects"
Cohesion: 0.07
Nodes (57): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+49 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.09
Nodes (4): Response, DiagnosticsTests, Response, StorageAudit

### Community 19 - "subprocess"
Cohesion: 0.09
Nodes (18): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), prepare(), main() (+10 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.06
Nodes (31): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+23 more)

### Community 21 - "env"
Cohesion: 0.06
Nodes (35): concurrency, cancel-in-progress, group, env, if, runs-on, steps, timeout-minutes (+27 more)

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
Nodes (37): pg_temp.check_true(), pg_temp.check_true(), public.claim_registration_email(), public.registration_email_deliveries, account_password_established, pending_email_case_unique, pending_username_unique, profile_username_guard (+29 more)

### Community 26 - "uuid"
Cohesion: 0.25
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "media-albums-db.mjs"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

### Community 29 - "deployment-compose.mjs"
Cohesion: 0.15
Nodes (9): results, suites, suites, config, conversionMount, overlays, result, run (+1 more)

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
Nodes (10): auth_config(), backup(), directives(), main(), publish(), restart(), restore(), write() (+2 more)

### Community 36 - "json"
Cohesion: 0.12
Nodes (22): clean_receipts(), main(), ReceiptCleanupTests, api(), CancelledUpload, check_cancelled(), cleanup_failed_uploads(), cleanup_finalized_video_sources() (+14 more)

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
Nodes (33): @electric-sql/pglite, source, setupFileStorageFixture(), db, other, owner, check(), db (+25 more)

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
Cohesion: 0.05
Nodes (48): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+40 more)

### Community 47 - "FilePreview.tsx"
Cohesion: 0.12
Nodes (20): FilePreview(), PdfFilePreview, State, clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), Item (+12 more)

### Community 48 - "CallPanel.tsx"
Cohesion: 0.14
Nodes (21): ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo() (+13 more)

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

### Community 57 - "package.json"
Cohesion: 0.08
Nodes (33): tus-js-client@^4.3.1, devDependencies, @electric-sql/pglite@^0.5.8, eslint@^9.39.5, @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0 (+25 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.21
Nodes (6): hash(), headers, hex(), InputError, readSmallJson(), corsHeaders

### Community 61 - "PUBLIC"
Cohesion: 0.07
Nodes (52): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+44 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.05
Nodes (50): analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time, analytics_events_actor, analytics_events_content, analytics_events_time (+42 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "streamly_internal.storage_migration_objects"
Cohesion: 0.08
Nodes (28): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.check_shared_image(), public.get_file_preview_source(), public.get_preview_source_by_id() (+20 more)

### Community 69 - "public.messenger_members"
Cohesion: 0.16
Nodes (19): public.messenger_conversation_json(), public.messenger_conversations, public.messenger_members, public.messenger_owner_departed(), public.messenger_name(), public.messenger_people(), media_share_changed, media_shares_group (+11 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.26
Nodes (6): corsHeaders, corsHeaders, customerEmailsEnabled(), deliverEmail(), escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.36
Nodes (10): configuredSender(), deliverEmailImpl(), EmailResult, safeEmailLog(), sendEmail(), appendTemporaryPassword(), approvalPassword(), encode() (+2 more)

### Community 74 - "time"
Cohesion: 0.09
Nodes (17): dispatch_once(), main(), deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc() (+9 more)

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.18
Nodes (10): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, environment (+2 more)

### Community 77 - "authSession.ts"
Cohesion: 0.14
Nodes (31): AuthContextValue, AuthProvider(), clearSavedPasswordSetup(), PasswordSetup, readableError(), accountAction(), touchActivity(), activeSession() (+23 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "20261212030000_album_sharing.sql"
Cohesion: 0.09
Nodes (26): public.media_sharing_rpc(), public.selected_media_storage(), album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner (+18 more)

### Community 81 - "MediaContentMenu.tsx"
Cohesion: 0.13
Nodes (24): archive(), ContentAction, ContentContextMenu(), MenuAnchor, MediaContentMenu(), MediaRenameModal(), saveBlob(), StorageImage() (+16 more)

### Community 82 - "FileEntry"
Cohesion: 0.22
Nodes (12): drain(), FileVideoThumbnail(), pending, FileLocation, FileObject, resolveFileLocation(), FileEntry, crcTable (+4 more)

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
Cohesion: 0.08
Nodes (28): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user (+20 more)

### Community 88 - "public.profiles"
Cohesion: 0.11
Nodes (33): public.registration_email_exists(), messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_one_owner, messenger_owner_departed (+25 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.messenger_messages"
Cohesion: 0.18
Nodes (13): messenger_message_search, messenger_reply_reference, messenger_sender_rate, public.messenger_messages, public.messenger_receipt_notify(), messenger_hidden_by_user, public.messenger_conversation_json(), public.messenger_message_hides (+5 more)

### Community 91 - "ref_node_path"
Cohesion: 0.15
Nodes (8): vite@^7.3.7, @vitejs/plugin-react@^4.7.0, vite, @vitejs/plugin-react, suites, allowed, user, token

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
Cohesion: 0.08
Nodes (33): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+25 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "folderUploads.ts"
Cohesion: 0.12
Nodes (32): AuthenticatedThumbnail(), dateLabel(), EmptyState(), Entry, FileCard(), fileIcon(), FileManager(), entryFromMetadata() (+24 more)

### Community 104 - "android-video-layout.mjs"
Cohesion: 0.11
Nodes (13): completeFrame(), geometry(), landscapeIdle(), open(), {PNG}, require, withoutAndroidCss(), { PNG } (+5 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "public.messenger_notification_payload"
Cohesion: 0.17
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 110 - "20261008050000_messenger_calls.sql"
Cohesion: 0.18
Nodes (18): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user, public.messenger_call_finish() (+10 more)

### Community 111 - "react-dom"
Cohesion: 0.10
Nodes (32): react-dom, MediaReactions(), Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport() (+24 more)

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "ref_node_crypto"
Cohesion: 0.05
Nodes (22): picked, admin, options, outer, privateUrl, raw, resource, rows (+14 more)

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
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 124 - "fileOperations.ts"
Cohesion: 0.24
Nodes (10): checkpoint(), copyName(), executeFileOperation(), FileOperationPlan, planFileOperation(), preparePlan(), ServerPlan, stopFileOperationTracking() (+2 more)

### Community 125 - "fileTree.ts"
Cohesion: 0.25
Nodes (13): Branch, FileTree(), hierarchy(), Node, FolderDestinationPicker(), listFileObjects(), ancestorPaths(), FilePage (+5 more)

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

### Community 147 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 149 - "media-upload-setup.sql"
Cohesion: 0.33
Nodes (3): public.account_activation, public.photos, storage.buckets

### Community 150 - "messenger-notifications-ui.mjs"
Cohesion: 0.17
Nodes (5): backendErrors, contexts, defaults, key, states

### Community 151 - "FileTypeIcon.tsx"
Cohesion: 0.32
Nodes (6): documents, extensionCategories, FileCategory, fileCategoryLabels, fileExtension(), mimeCategories

### Community 152 - "single-final-video-publication.mjs"
Cohesion: 0.48
Nodes (5): db, prepare(), publish(), root(), sql()

### Community 154 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

### Community 155 - "picomatch-security.mjs"
Cohesion: 0.20
Nodes (9): picomatch@file:vendor/picomatch, picomatch, child, expected, globby, installRoot, lock, picomatch (+1 more)

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 158 - "unicode-file-names.mjs"
Cohesion: 0.27
Nodes (7): db, decode(), key(), location(), other, owner, sql()

### Community 159 - "20260825193539_add_videos_and_config.sql"
Cohesion: 0.29
Nodes (8): app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos, idx_photos_created_at, idx_photos_owner_id, photos

### Community 184 - "playwright"
Cohesion: 0.22
Nodes (6): playwright@^1.58.2, playwright, jwt, user, root, server

### Community 185 - "audit-client-resilience.mjs"
Cohesion: 0.22
Nodes (4): entry, folderModule, publicModule, settingsModule

### Community 186 - "test-registration-email.mjs"
Cohesion: 0.25
Nodes (5): client, db, env, logs, sent

### Community 188 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, @zip.js/zip.js@2.25.1, @zip.js/zip.js

### Community 190 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 191 - "result"
Cohesion: 0.40
Nodes (3): public.messenger_attachment(), streamly_internal.file_storage_key(), streamly_internal.file_virtual_path()

### Community 192 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 193 - "overrides"
Cohesion: 0.50
Nodes (4): overrides, picomatch, @typescript-eslint/typescript-estree, minimatch

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1337 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **64 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `supabase.ts`, `NotificationContext.tsx`, `Messenger.tsx`, `react`, `AdminPage.tsx`, `PhotoLibrary.tsx`, `AdminStatistics.tsx`, `TaskModal`, `DeleteConfirmationProvider`, `appHistory.ts`, `useVideoPresentation.ts`, `FilePreview.tsx`, `CallPanel.tsx`, `package.json`, `dependencies`, `authSession.ts`, `MediaContentMenu.tsx`, `FileEntry`, `folderUploads.ts`, `react-dom`, `fileTree.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`, `STREAMLY_PROJECT_ROOT` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.039144835892803376 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `NotificationContext.tsx`, `authSession.ts`, `react-dom`, `DeleteConfirmationProvider`, `ref_node_crypto`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `NotificationContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1408199643493761 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `audit-client-resilience.mjs`, `shared-image-gateway.mjs`, `@electric-sql/pglite`, `pdf-preview-access.mjs`, `messenger-call-engine.mjs`, `ref_node_crypto`, `messenger-notifications-worker.mjs`, `temporary-share-server.mjs`, `package.json`, `test-registration-email.mjs`, `folder-uploads.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.0945273631840796 - nodes in this community are weakly interconnected._