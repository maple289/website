# Graph Report - Project  (2026-12-20)

## Corpus Check
- 550 files · ~425,219 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 70 file(s) not represented in the graph (top: .log 26, .css 24, (none) 11)

## Summary
- 3938 nodes · 9692 edges · 195 communities (129 shown, 66 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 140 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98c5fbfe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- AuthContext.tsx
- MediaReactions.tsx
- 20261008050000_messenger_calls.sql
- CallPanel.tsx
- ref_node_fs
- App.tsx
- fileTree.ts
- PhotoLibrary.tsx
- audit-storage-layout.py
- AdminStatistics.tsx
- friendlyError
- ref_node_assert
- media-receipt-cleanup
- time
- library-storage-links-http.mjs
- Messenger.tsx
- messenger-call-engine.mjs
- pathlib
- re
- messenger-notifications-worker.mjs
- env
- build_user_guide_en.py
- analytics-collector
- friendlyError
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
- convert.py
- json
- email-dispatcher
- file-preview-worker
- sql
- ref_node_crypto
- time
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- appHistory.ts
- 20261019010000_messenger_group_sharing.sql
- public.photos
- messenger-group-sharing-db.mjs
- messenger-notifications-db.mjs
- steps
- scripts/maintenance.sh
- storage-location-compatibility.mjs
- compilerOptions
- messenger-calls.mjs
- environment
- devDependencies
- account-login/index.ts
- storage.objects
- FakeSession
- PUBLIC
- group-media-upload-db.mjs
- workspace_fixture
- 20261002000000_admin_analytics.sql
- picomatch
- Peer
- collector.py
- AdminPage.tsx
- dependencies
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- media-double-tap.mjs
- settings-navigation.mjs
- environment
- environment
- Peer
- ReactionStore
- messenger-media/index.ts
- media-collections.mjs
- media-reactions.mjs
- video-preview-replacement.mjs
- utils.js
- parse.js
- picomatch/package.json
- scripts
- picomatch
- public-previews-harness.tsx
- messenger-people.mjs
- public.profiles
- audit-client-resilience.mjs
- folder-uploads.mjs
- appHistory.ts
- Peer
- parse
- test-file-sharing.mjs
- shared-image-gateway.mjs
- shared-image-gateway.mjs
- fileOperations.ts
- notification-core.js
- notifications-sw.js
- fileWork.ts
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- FileEntry
- media-job-storage-locations.mjs
- library-storage-links-db.mjs
- plus-file-access.mjs
- media-uploads.mjs
- deploy.sh
- Peer
- temporary-share/index.ts
- FileManager.tsx
- file-previews.mjs
- file-previews-diagnostic.mjs
- public-health.mjs
- FileManager
- media-recovery.mjs
- public-call-auth.mjs
- messenger-calls/index.ts
- GatewayTemplate
- storage-preview-cache.mjs
- public.media_reactions
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- public-preview-access.mjs
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh
- result
- content-context-db.mjs
- 20260824213348_add_admin_profiles_and_storage_config.sql
- video-player-recovery.mjs
- file-operations
- media-receipt-cleanup
- settings-navigation-diagnostic.mjs
- tests/maintenance.sh
- 20260825193539_add_videos_and_config.sql
- messenger-message-deletion.mjs
- CleanupPlanTests
- streamly_internal.storage_migration_objects
- 20260902185650_add_pending_registrations.sql
- PushTests
- dependencies
- package.json
- environment
- healthcheck
- CopyPlan
- services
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
10. `lucide-react` - 54 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `owner()`  [INFERRED]
  services/media-worker/test_cleanup_receipts.py → scripts/audit-storage-layout.py
- `fetch()` --indirect_call--> `key()`  [INFERRED]
  services/media-worker/cleanup_receipts.py → scripts/audit-storage-layout.py
- `fetch()` --indirect_call--> `owner()`  [INFERRED]
  services/media-worker/test_cleanup_receipts.py → scripts/audit-storage-layout.py
- `public.get_file_preview_source()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261001000000_add_file_previews.sql → tests/media-upload-setup.sql
- `public.get_preview_source_by_id()` --reads_from--> `storage.objects`  [EXTRACTED]
  supabase/migrations/20261008020000_messenger_previews.sql → tests/media-upload-setup.sql

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`

## Communities (195 total, 66 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.04
Nodes (81): react-dom, @supabase/supabase-js, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, AuthContext, AuthContextValue, PasswordSetup (+73 more)

### Community 1 - "AuthContext.tsx"
Cohesion: 0.08
Nodes (50): NotificationSettings(), empty, MessageCard(), NotificationContext, NotificationProvider(), NotificationSession(), useNotifications(), Value (+42 more)

### Community 2 - "MediaReactions.tsx"
Cohesion: 0.10
Nodes (31): MediaReactions(), Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport(), PhotoViewer() (+23 more)

### Community 3 - "20261008050000_messenger_calls.sql"
Cohesion: 0.18
Nodes (19): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_call_timeline, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user (+11 more)

### Community 4 - "CallPanel.tsx"
Cohesion: 0.05
Nodes (42): ActiveCall(), Avatar(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo(), SelfView() (+34 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (48): admins, barrier, createClient(), result, db, results, typescript, objects (+40 more)

### Community 6 - "App.tsx"
Cohesion: 0.07
Nodes (59): react, AdminPage, App(), AppContent(), getRoute(), Messenger, NavItem(), Route (+51 more)

### Community 7 - "fileTree.ts"
Cohesion: 0.17
Nodes (21): Branch, FileTree(), hierarchy(), Node, drain(), FileVideoThumbnail(), pending, FolderDestinationPicker() (+13 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.11
Nodes (48): AddToAlbum(), AlbumCover(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed(), remove() (+40 more)

### Community 9 - "audit-storage-layout.py"
Cohesion: 0.18
Nodes (13): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+5 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (46): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+38 more)

### Community 11 - "friendlyError"
Cohesion: 0.09
Nodes (42): archive(), ContentAction, ContentContextMenu(), MenuAnchor, EditPhotoModal(), EditVideoModal(), EditVideoModalProps, FileShareModal() (+34 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.04
Nodes (19): playwright@^1.58.2, playwright, picked, db, rows, server, jwt, user (+11 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "time"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 15 - "library-storage-links-http.mjs"
Cohesion: 0.05
Nodes (44): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_work_due (+36 more)

### Community 16 - "Messenger.tsx"
Cohesion: 0.06
Nodes (71): FilePreview(), PdfFilePreview, State, FileTypeIcon(), ConversationPane(), currentConversation(), Draft, FilePreview (+63 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.07
Nodes (6): Response, GatewayTemplate, MigrationPreparation, DiagnosticsTests, Response, StorageAudit

### Community 19 - "re"
Cohesion: 0.08
Nodes (23): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), auth_config(), backup() (+15 more)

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

### Community 24 - "friendlyError"
Cohesion: 0.09
Nodes (31): tus-js-client@^4.3.1, tus-js-client, dataUrlToBlob(), ImageVariants, checkDestination(), fileDigest(), Options, PendingTransfer (+23 more)

### Community 25 - "PublicationTests"
Cohesion: 0.05
Nodes (47): pg_temp.check_true(), pg_temp.check_true(), idx_photos_created_at, idx_photos_owner_id, photos, public.claim_registration_email(), public.registration_email_deliveries, account_password_established (+39 more)

### Community 26 - "lucide-react"
Cohesion: 0.07
Nodes (61): lucide-react, FileDropArea(), AlbumBadge(), GalleryAlbumDialog(), albumOptions, defaults, describe(), Filters (+53 more)

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "FilePreview.tsx"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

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
Nodes (29): VITE_BASE_PATH, VITE_FILE_OPERATIONS, VITE_MEDIA_COLLECTIONS, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, args, context, APP_ADDRESS (+21 more)

### Community 33 - "push-dispatcher"
Cohesion: 0.07
Nodes (27): context, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, VAPID_SUBJECT, interval, retries, start_period, test (+19 more)

### Community 34 - "file-preview-worker/worker.py"
Cohesion: 0.15
Nodes (14): request(), AmbiguousPublication, CacheLocations, response(), api(), cache_location(), cleanup(), current() (+6 more)

### Community 35 - "convert.py"
Cohesion: 0.13
Nodes (11): allocate(), attribute(), packet(), parse(), receive(), block_network(), convert(), validate_legacy_workbook() (+3 more)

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
Cohesion: 0.03
Nodes (53): @electric-sql/pglite, source, setupFileStorageFixture(), allowed, db, one(), other, owner (+45 more)

### Community 41 - "time"
Cohesion: 0.09
Nodes (19): dispatch_once(), main(), export_workbook(), property_value(), deliver(), endpoint_allowed(), load_key(), main() (+11 more)

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.09
Nodes (16): clean_receipts(), cleanup_pages(), healthy(), main(), fetch(), prune_job(), remove_receipt(), run_cleanup() (+8 more)

### Community 43 - "validate.py"
Cohesion: 0.10
Nodes (15): BitrateDecisions, RealBitrateConversions, validate(), container(), InvalidMedia, measured_bitrate(), mp4_faststart(), number() (+7 more)

### Community 44 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+11 more)

### Community 45 - "scan.js"
Cohesion: 0.11
Nodes (4): depth(), isPathSeparator(), scan(), removeBackslashes()

### Community 46 - "appHistory.ts"
Cohesion: 0.05
Nodes (44): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+36 more)

### Community 47 - "20261019010000_messenger_group_sharing.sql"
Cohesion: 0.12
Nodes (15): public.messenger_name(), media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed, messenger_notification_conversation, public.media_access_for_user(), public.media_share_changed() (+7 more)

### Community 48 - "public.photos"
Cohesion: 0.06
Nodes (41): photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, image_access_grants_expiry, public.check_shared_image(), public.image_access_grants, public.resolve_shared_image(), shared_photo_original_lookup (+33 more)

### Community 49 - "messenger-group-sharing-db.mjs"
Cohesion: 0.15
Nodes (13): chat(), db, group(), member, outsider, owner, photo, readable() (+5 more)

### Community 50 - "messenger-notifications-db.mjs"
Cohesion: 0.20
Nodes (14): a, actor(), admin(), b, call(), chat(), claim(), db (+6 more)

### Community 51 - "steps"
Cohesion: 0.12
Nodes (15): runs-on, steps, timeout-minutes, jobs, health, name, on, workflow_dispatch (+7 more)

### Community 52 - "scripts/maintenance.sh"
Cohesion: 0.21
Nodes (15): chain_spec, commit_batch(), current, die(), gate(), inspect(), LC_ALL, legacy (+7 more)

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
Nodes (15): devDependencies, @electric-sql/pglite@^0.5.8, eslint@^9.39.5, postcss@^8.5.29, tailwindcss@^4.3.3, @types/react@^18.3.5, @types/tus-js-client@^1.8.0, typescript@^5.5.3 (+7 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.24
Nodes (4): corsHeaders, InputError, readSmallJson(), corsHeaders

### Community 59 - "storage.objects"
Cohesion: 0.06
Nodes (68): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+60 more)

### Community 61 - "PUBLIC"
Cohesion: 0.06
Nodes (58): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+50 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.04
Nodes (63): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), analytics_activity_account, analytics_activity_actor, analytics_activity_content, analytics_activity_folder, analytics_activity_time (+55 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "collector.py"
Cohesion: 0.24
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 68 - "AdminPage.tsx"
Cohesion: 0.09
Nodes (38): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, ChangeRoleModal(), EditUserModal(), PendingRegistration, PendingRegistrations() (+30 more)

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

### Community 73 - "media-double-tap.mjs"
Cohesion: 0.22
Nodes (3): click(), openPhoto(), openVideo()

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.17
Nodes (11): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, SUPABASE_PUBLIC_URL (+3 more)

### Community 77 - "Peer"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "media-collections.mjs"
Cohesion: 0.38
Nodes (4): open(), testGalleryAlbums(), galleryFilter(), testFilterCombinations()

### Community 81 - "media-reactions.mjs"
Cohesion: 0.18
Nodes (3): useGalleryAlbums(), card(), profiles

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 88 - "public-previews-harness.tsx"
Cohesion: 0.18
Nodes (17): DirectoryHandle, discoverFile(), Entry, folderPickerNotice, FolderReadTimeout, planUploads(), readLocalFile(), runUploadPlan() (+9 more)

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "public.profiles"
Cohesion: 0.09
Nodes (53): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_message_search, messenger_one_owner, messenger_owner_departed (+45 more)

### Community 91 - "audit-client-resilience.mjs"
Cohesion: 0.20
Nodes (5): entry, folderModule, publicModule, settingsModule, storage

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.07
Nodes (28): target, attempted, batch, cancelRead, denied, directory(), drop(), entryFile() (+20 more)

### Community 93 - "appHistory.ts"
Cohesion: 0.23
Nodes (14): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), Guard, initializeAppHistory() (+6 more)

### Community 94 - "Peer"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 98 - "shared-image-gateway.mjs"
Cohesion: 0.06
Nodes (23): admin, options, outer, privateUrl, raw, resource, rows, source (+15 more)

### Community 99 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

### Community 100 - "fileOperations.ts"
Cohesion: 0.09
Nodes (29): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+21 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "fileWork.ts"
Cohesion: 0.18
Nodes (16): FileWorkHistory(), consoleRequest(), Dashboard, Finding, Report, Settings, StorageIntegrity(), run() (+8 more)

### Community 104 - "ref_node_path"
Cohesion: 0.06
Nodes (22): vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle(), {PNG}, require (+14 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "FileEntry"
Cohesion: 0.16
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "media-job-storage-locations.mjs"
Cohesion: 0.33
Nodes (6): actor(), db, queue(), reserve(), sql(), upload()

### Community 109 - "library-storage-links-db.mjs"
Cohesion: 0.28
Nodes (8): check(), db, otherSid, owner, resolve(), sid, sql(), viewer

### Community 110 - "plus-file-access.mjs"
Cohesion: 0.25
Nodes (6): calls, createClient(), db, physical, sql(), users

### Community 111 - "media-uploads.mjs"
Cohesion: 0.25
Nodes (7): check(), corrupt, errors, executable, goodPhoto, goodVideo, setup()

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "FileManager.tsx"
Cohesion: 0.10
Nodes (27): FileManager, AuthenticatedThumbnail(), dateLabel(), Entry, FileCard(), fileIcon(), formatSize(), kindLabel() (+19 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 117 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 118 - "public-health.mjs"
Cohesion: 0.33
Nodes (4): env, headers, results, script

### Community 119 - "FileManager"
Cohesion: 0.12
Nodes (23): EmptyState(), FileManager(), entryFromMetadata(), checkpoint(), copyName(), executeFileOperation(), FileOperationPlan, planFileOperation() (+15 more)

### Community 120 - "media-recovery.mjs"
Cohesion: 0.25
Nodes (6): position(), bytes, complete, headers, paused, until()

### Community 121 - "public-call-auth.mjs"
Cohesion: 0.40
Nodes (4): key, page, result, source

### Community 123 - "GatewayTemplate"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "storage-preview-cache.mjs"
Cohesion: 0.32
Nodes (4): db, object(), queue(), sql()

### Community 125 - "public.media_reactions"
Cohesion: 0.48
Nodes (6): media_reactions_details, media_reactions_user, public.can_access_reaction_media(), public.get_media_reactions(), public.media_reactions, public.set_media_reaction()

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 149 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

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

### Community 159 - "streamly_internal.storage_migration_objects"
Cohesion: 0.07
Nodes (30): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), public.get_file_preview_source(), public.get_preview_source_by_id(), public.is_retired_library_object() (+22 more)

### Community 188 - "dependencies"
Cohesion: 0.17
Nodes (11): dependencies, lucide-react@^0.446.0, pdfjs-dist@6.3.289, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, @zip.js/zip.js@2.25.1, pdfjs-dist (+3 more)

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): @tailwindcss/postcss@^4.3.3, @types/react-dom@^18.3.0, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

### Community 209 - "public.photos"
Cohesion: 0.70
Nodes (4): idx_photos_created_at, idx_photos_owner_id, idx_photos_visibility, public.photos

## Knowledge Gaps
- **10 isolated node(s):** `PATH`, `LC_ALL`, `current`, `legacy`, `chain_spec` (+5 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1473 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **66 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.tsx` to `supabase.ts`, `package.json`, `MediaReactions.tsx`, `AuthContext.tsx`, `AdminPage.tsx`, `CallPanel.tsx`, `fileTree.ts`, `PhotoLibrary.tsx`, `fileWork.ts`, `AdminStatistics.tsx`, `friendlyError`, `Messenger.tsx`, `FileManager.tsx`, `lucide-react`, `dependencies`, `appHistory.ts`, `useVideoPresentation.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **What connects `PATH`, `LC_ALL`, `current` to the rest of the system?**
  _10 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03666338582677165 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `package.json`, `shared-image-gateway.mjs`, `MediaReactions.tsx`, `AuthContext.tsx`, `dependencies`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `AuthContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08458646616541353 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `shared-image-gateway.mjs`, `shared-image-gateway.mjs`, `ref_node_crypto`, `plus-file-access.mjs`, `messenger-call-engine.mjs`, `messenger-notifications-worker.mjs`, `devDependencies`, `audit-client-resilience.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `MediaReactions.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09615384615384616 - nodes in this community are weakly interconnected._