# Graph Report - Project  (2026-12-26)

## Corpus Check
- 557 files · ~427,962 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 73 file(s) not represented in the graph (top: .log 26, .css 24, (none) 13)

## Summary
- 4000 nodes · 9772 edges · 219 communities (154 shown, 65 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 142 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2f47fab1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- supabase.ts
- streamly_internal.file_deletions
- 20261008050000_messenger_calls.sql
- CallPanel.tsx
- ref_node_fs
- App.tsx
- FilePreview.tsx
- PhotoLibrary.tsx
- audit-storage-layout.py
- AdminStatistics.tsx
- lucide-react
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
- useGalleryAlbums.ts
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
- media-album-storage-db.mjs
- time
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- appHistory.ts
- 20261019010000_messenger_group_sharing.sql
- public.album_items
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
- friendlyError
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
- storage-etag.mjs
- utils.js
- parse.js
- picomatch/package.json
- scripts
- os
- public-previews-harness.tsx
- FileManager
- public.profiles
- audit-client-resilience.mjs
- folder-uploads.mjs
- appHistory.ts
- CallEngine
- parse
- test-file-sharing.mjs
- ref_node_crypto
- shared-image-gateway.mjs
- fileOperations.ts
- notification-core.js
- notifications-sw.js
- public.file_operation_receipts
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- FileEntry
- @electric-sql/pglite
- library-storage-links-db.mjs
- plus-file-access.mjs
- media-uploads.mjs
- deploy.sh
- Peer
- temporary-share/index.ts
- FileTypeIcon
- file-previews.mjs
- file-previews-diagnostic.mjs
- volumes
- FileManager
- playwright
- TemporaryShareModal.tsx
- messenger-calls/index.ts
- GatewayTemplate
- storage-preview-cache.mjs
- public.messenger_messages
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- push-dispatcher/dispatcher.py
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
- folder-uploads-ui.mjs
- messenger-message-deletion.mjs
- CleanupPlanTests
- 20261012010000_account_security_boundaries.sql
- 20261019020000_shared_image_gateway.sql
- 20260902185650_add_pending_registrations.sql
- library-storage-links-http.mjs
- temporary-share-server.mjs
- PdfFilePreview.tsx
- PushTests
- public.storage_settings
- pdf-preview-access.mjs
- dependencies
- file-work-db.mjs
- retired-storage-cleanup.mjs
- package.json
- environment
- healthcheck
- unicode-file-names.mjs
- MessageVisibility
- storage-file-catalog.mjs
- CopyPlan
- services
- 20261218010000_gallery_pages.sql
- 20261108030000_storage_analytics_identity.sql
- FileTree.tsx
- GalleryFilter
- SystemLoadWidget.tsx
- ReadinessTests
- serve-media/index.ts
- serve-shared-image/index.ts
- media-upload-setup.sql
- storage-etag.sh
- pdfjs-dist
- createUploadBatch
- MigrationPreparation
- check-video-etag.cjs
- video-etag.sh
- eslint@^9.39.5
- build-storage-etag.sh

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
- `public.analytics_record()` --writes_to--> `path`  [EXTRACTED]
  supabase/migrations/20261002000000_admin_analytics.sql → .github/workflows/ci.yml
- `fetch()` --indirect_call--> `key()`  [INFERRED]
  services/media-worker/cleanup_receipts.py → scripts/audit-storage-layout.py
- `fetch()` --indirect_call--> `owner()`  [INFERRED]
  services/media-worker/test_cleanup_receipts.py → scripts/audit-storage-layout.py
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`
- 2-file cycle: `src/components/AddToAlbum.tsx -> src/components/GalleryAlbums.tsx -> src/components/AddToAlbum.tsx`

## Communities (219 total, 65 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (95): react-dom, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, MediaReactions(), Person, Props, ReactionBar() (+87 more)

### Community 1 - "supabase.ts"
Cohesion: 0.13
Nodes (35): @supabase/supabase-js, AuthContextValue, AuthProvider(), clearSavedPasswordSetup(), PasswordSetup, readableError(), accountAction(), touchActivity() (+27 more)

### Community 2 - "streamly_internal.file_deletions"
Cohesion: 0.14
Nodes (15): file_deletion_pending_path, guard_pending_file_metadata, guard_pending_file_storage, public.begin_user_file_deletion(), public.finish_user_file_deletion(), public.guard_pending_file_metadata(), public.guard_pending_file_storage(), public.user_file_deletion_objects() (+7 more)

### Community 3 - "20261008050000_messenger_calls.sql"
Cohesion: 0.18
Nodes (18): messenger_call_history_guard, messenger_call_notifications, messenger_call_signal_expiry, messenger_call_signal_inbox, messenger_calls_unfinished, messenger_one_call_per_conversation, messenger_one_call_per_user, public.messenger_call_finish() (+10 more)

### Community 4 - "CallPanel.tsx"
Cohesion: 0.05
Nodes (52): ActiveCall(), Avatar(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo(), SelfView() (+44 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (45): admins, barrier, createClient(), result, db, results, key, page (+37 more)

### Community 6 - "App.tsx"
Cohesion: 0.07
Nodes (49): react, AdminPage, App(), AppContent(), getRoute(), Messenger, NavItem(), Route (+41 more)

### Community 7 - "FilePreview.tsx"
Cohesion: 0.12
Nodes (26): FilePreview(), PdfFilePreview, State, FolderDestinationPicker(), usePdfPresentation(), recordFileEvent(), boundedPreviewBlob(), decodePreviewText() (+18 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.08
Nodes (73): AddToAlbum(), AlbumCover(), AlbumContents(), AlbumLibrary(), changed(), remove(), currentId(), AlbumMediaPicker() (+65 more)

### Community 9 - "audit-storage-layout.py"
Cohesion: 0.18
Nodes (13): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+5 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.07
Nodes (60): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+52 more)

### Community 11 - "lucide-react"
Cohesion: 0.11
Nodes (35): lucide-react, archive(), ContentAction, MenuAnchor, EditPhotoModal(), EditVideoModal(), EditVideoModalProps, AlbumBadge() (+27 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (14): db, browser, browser, photoFile, videoFile, browser, browser, directoryCalls (+6 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.14
Nodes (14): context, build, cap_drop, cpu_shares, image, mem_limit, networks, pids_limit (+6 more)

### Community 14 - "time"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 15 - "library-storage-links-http.mjs"
Cohesion: 0.08
Nodes (29): file_work_due, file_work_events_job, file_work_owner, one_infrastructure_job, public.claim_file_work(), public.file_work_control(), public.file_work_event(), public.file_work_history() (+21 more)

### Community 16 - "Messenger.tsx"
Cohesion: 0.10
Nodes (54): ContentContextMenu(), ConversationPane(), currentConversation(), Draft, FilePreview, MessageItem(), MessageReactions(), Messenger() (+46 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.07
Nodes (5): Response, GatewayTemplate, DiagnosticsTests, Response, StorageAudit

### Community 19 - "re"
Cohesion: 0.08
Nodes (13): clean(), report_error(), prepare(), main(), normalize(), transaction(), capture(), sanitize() (+5 more)

### Community 20 - "messenger-notifications-worker.mjs"
Cohesion: 0.07
Nodes (30): active, alreadyAnswered, anotherOwner, binding, call, close, context, conversation (+22 more)

### Community 21 - "env"
Cohesion: 0.05
Nodes (42): concurrency, cancel-in-progress, group, env, if, runs-on, steps, timeout-minutes (+34 more)

### Community 22 - "build_user_guide_en.py"
Cohesion: 0.09
Nodes (12): GuideCanvas, GuideDoc, inline(), screenshot(), shot_flow(), visual(), GuideCanvas, GuideDoc (+4 more)

### Community 23 - "analytics-collector"
Cohesion: 0.06
Nodes (33): build, cap_drop, cpus, environment, healthcheck, image, mem_limit, pids_limit (+25 more)

### Community 24 - "friendlyError"
Cohesion: 0.10
Nodes (28): tus-js-client, dataUrlToBlob(), ImageVariants, checkDestination(), fileDigest(), Options, resumeMedia(), savedUploadOffset() (+20 more)

### Community 25 - "PublicationTests"
Cohesion: 0.06
Nodes (40): pg_temp.check_true(), pg_temp.check_true(), app_config, idx_videos_created_at, idx_videos_owner_id, idx_videos_visibility, videos, idx_photos_created_at (+32 more)

### Community 26 - "useGalleryAlbums.ts"
Cohesion: 0.16
Nodes (15): albumOptions, defaults, Filters, visibilityOptions, AlbumFilter, AlbumTask, CardAlbums, Counts (+7 more)

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "FilePreview.tsx"
Cohesion: 0.12
Nodes (21): album(), albums(), bulk(), create(), db, extra, grants(), group (+13 more)

### Community 29 - "picomatch-security.mjs"
Cohesion: 0.07
Nodes (22): results, suites, suites, config, conversionMount, overlays, result, run (+14 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (33): BROWSER_CHANNEL, BROWSER_ENGINE, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, jobs, media-validation, storage-etag, validate (+25 more)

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
Cohesion: 0.20
Nodes (9): IntegrityWorkflows, demote(), react(), view(), publish(), main(), object_row(), remove_object() (+1 more)

### Community 40 - "media-album-storage-db.mjs"
Cohesion: 0.18
Nodes (6): db, guest, owner, photo, session, video

### Community 41 - "time"
Cohesion: 0.15
Nodes (12): dispatch_once(), main(), export_workbook(), property_value(), cache_absent(), create_user(), jobs(), metadata() (+4 more)

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.09
Nodes (16): clean_receipts(), cleanup_pages(), healthy(), main(), fetch(), prune_job(), remove_receipt(), run_cleanup() (+8 more)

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
Cohesion: 0.08
Nodes (30): public.user_file_metadata, user_file_metadata_favorites, user_file_metadata_trash, public.touch_user_file_metadata_updated_at(), touch_user_file_metadata_updated_at, user_file_metadata_recent, user_file_metadata_name_search, public.can_read_user_file() (+22 more)

### Community 47 - "20261019010000_messenger_group_sharing.sql"
Cohesion: 0.13
Nodes (17): public.messenger_conversations, media_share_changed, media_shares_group, media_shares_recipient, messenger_group_access_changed, messenger_notification_conversation, public.media_access_for_user(), public.media_share_changed() (+9 more)

### Community 48 - "public.album_items"
Cohesion: 0.33
Nodes (12): album_changed, album_page, album_photo, album_single_cover, album_video, media_album_owner, public.album_items, public.album_media_page() (+4 more)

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
Nodes (15): devDependencies, @electric-sql/pglite@^0.5.8, picomatch@file:vendor/picomatch, tailwindcss@^4.3.3, @types/react@^18.3.5, @types/react-dom@^18.3.0, @types/tus-js-client@^1.8.0, typescript@^5.5.3 (+7 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.24
Nodes (4): corsHeaders, InputError, readSmallJson(), corsHeaders

### Community 59 - "storage.objects"
Cohesion: 0.04
Nodes (83): guard_validated_photo, guard_validated_video, media_jobs_pending, public.guard_validated_media(), public.media_upload_jobs, public.queue_media_upload(), guard_deleted_video, guard_deleted_video_job (+75 more)

### Community 61 - "PUBLIC"
Cohesion: 0.05
Nodes (68): public.promote_first_admin(), public.set_user_role(), public.search_user_files(), public.resolve_public_user_file(), public.handle_new_user(), public.update_profile_names(), public.get_media_reaction_users(), public.analytics_admin_action() (+60 more)

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 64 - "20261002000000_admin_analytics.sql"
Cohesion: 0.04
Nodes (68): photos_edited_name_unique, public.validate_photo_name(), validate_photo_name, media_reactions_details, media_reactions_user, public.can_access_reaction_media(), public.get_media_reactions(), public.media_reactions (+60 more)

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 67 - "collector.py"
Cohesion: 0.24
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 68 - "friendlyError"
Cohesion: 0.08
Nodes (54): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, ChangeRoleModal(), EditUserModal(), PendingRegistration, PendingRegistrations() (+46 more)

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

### Community 82 - "storage-etag.mjs"
Cohesion: 0.10
Nodes (15): db, edge, env, grant(), grants, handle(), module, object (+7 more)

### Community 84 - "parse.js"
Cohesion: 0.42
Nodes (10): analyzeRepeatedExtglob(), buildCharClassStar(), getStarExtglobSequenceChars(), hasRepeatedCharPrefixOverlap(), hasUnboundedRepeat(), isPlainBranch(), normalizeSimpleBranch(), parseRepeatedExtglob() (+2 more)

### Community 85 - "picomatch/package.json"
Cohesion: 0.18
Nodes (10): description, engines, node, files, license, main, name, private (+2 more)

### Community 86 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, prebuild, predev, preview, test:core (+2 more)

### Community 87 - "os"
Cohesion: 0.22
Nodes (14): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), auth_config(), backup() (+6 more)

### Community 88 - "public-previews-harness.tsx"
Cohesion: 0.18
Nodes (17): DirectoryHandle, discoverFile(), Entry, folderPickerNotice, FolderReadTimeout, planUploads(), readLocalFile(), runUploadPlan() (+9 more)

### Community 89 - "FileManager"
Cohesion: 0.20
Nodes (11): EmptyState(), FileManager(), entryFromMetadata(), formatSize(), uploadItemLabel(), useFileClipboard(), fromMetadata(), resumeKey() (+3 more)

### Community 90 - "public.profiles"
Cohesion: 0.11
Nodes (38): messenger_attachment_cleanup, messenger_attachment_conversation, messenger_attachment_message, messenger_attachment_pending, messenger_member_inbox, messenger_one_owner, messenger_owner_departed, messenger_receipt_message (+30 more)

### Community 91 - "audit-client-resilience.mjs"
Cohesion: 0.20
Nodes (5): entry, folderModule, publicModule, settingsModule, storage

### Community 92 - "folder-uploads.mjs"
Cohesion: 0.07
Nodes (28): target, attempted, batch, cancelRead, denied, directory(), drop(), entryFile() (+20 more)

### Community 93 - "appHistory.ts"
Cohesion: 0.20
Nodes (16): FileView, Location, readLocation(), root, urlFor(), useFileNavigation(), useSettingsNavigation(), goBackAfterConfirmation() (+8 more)

### Community 94 - "CallEngine"
Cohesion: 0.08
Nodes (19): CallEngine, CallState, emptyCallState, friendly(), Peer, CallInfo, CallMediaState, CallMember (+11 more)

### Community 95 - "parse"
Cohesion: 0.31
Nodes (8): globChars(), expandRange(), parse(), syntaxError(), escapeLast(), escapeRegex(), hasRegexChars(), removePrefix()

### Community 96 - "test-file-sharing.mjs"
Cohesion: 0.39
Nodes (7): check(), db, denied(), login(), query(), readable(), save()

### Community 98 - "ref_node_crypto"
Cohesion: 0.06
Nodes (19): client, credentials, env, logs, source, a, b, chat() (+11 more)

### Community 99 - "shared-image-gateway.mjs"
Cohesion: 0.18
Nodes (6): access, admin, env, headers, resource, rows

### Community 100 - "fileOperations.ts"
Cohesion: 0.09
Nodes (32): file_preview_deleted, file_preview_metadata_changed, file_preview_queue, file_preview_source_changed, public.claim_file_preview(), public.enqueue_file_preview_cleanup(), public.file_preview_cleanup, public.file_preview_jobs (+24 more)

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "public.file_operation_receipts"
Cohesion: 0.18
Nodes (9): file_operation_pending, public.begin_file_operation(), public.file_operation_receipts, public.file_operation_step(), public.finish_file_operation(), public.stop_file_operation_tracking(), public.unfinished_file_operations(), file_work_guard (+1 more)

### Community 104 - "ref_node_path"
Cohesion: 0.07
Nodes (19): vite, @vitejs/plugin-react, suites, source, setupFileStorageFixture(), allowed, db, other (+11 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 107 - "FileEntry"
Cohesion: 0.17
Nodes (18): messenger_call_notification, messenger_message_notification, messenger_notification_expiry, messenger_notification_inbox, messenger_push_pending, messenger_push_user, public.messenger_notification_enqueue(), public.messenger_notification_events (+10 more)

### Community 108 - "@electric-sql/pglite"
Cohesion: 0.09
Nodes (19): @electric-sql/pglite, db, db, other, owner, query(), trash(), actor() (+11 more)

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
Cohesion: 0.36
Nodes (7): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_ETAG_CONTROL, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED, STREAMLY_RUNTIME_DIR

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "FileTypeIcon"
Cohesion: 0.17
Nodes (17): AuthenticatedThumbnail(), dateLabel(), FileCard(), fileIcon(), kindLabel(), documents, FileTypeIcon(), drain() (+9 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 117 - "file-previews-diagnostic.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 118 - "volumes"
Cohesion: 0.12
Nodes (16): create_host_path, STORAGE_FILE_ETAG_ALGORITHM, STORAGE_VIDEO_VERSION_BUCKETS, environment, services, functions, storage, environment (+8 more)

### Community 119 - "FileManager"
Cohesion: 0.12
Nodes (26): FileManager, Entry, Metadata, SearchRow, DeletionProgress, checkpoint(), copyName(), executeFileOperation() (+18 more)

### Community 120 - "playwright"
Cohesion: 0.08
Nodes (17): playwright@^1.58.2, playwright, completeFrame(), geometry(), landscapeIdle(), {PNG}, require, withoutAndroidCss() (+9 more)

### Community 121 - "TemporaryShareModal.tsx"
Cohesion: 0.22
Nodes (12): TemporaryShareModal(), Item, TemporarySharePage(), appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink(), getTemporaryLink() (+4 more)

### Community 123 - "GatewayTemplate"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 124 - "storage-preview-cache.mjs"
Cohesion: 0.32
Nodes (4): db, object(), queue(), sql()

### Community 125 - "public.messenger_messages"
Cohesion: 0.18
Nodes (13): messenger_message_search, messenger_reply_reference, messenger_sender_rate, public.messenger_messages, public.messenger_attachment(), messenger_hidden_by_user, public.messenger_attachment(), public.messenger_conversation_json() (+5 more)

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

### Community 132 - "push-dispatcher/dispatcher.py"
Cohesion: 0.19
Nodes (7): deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc(), ttl_for()

### Community 147 - "result"
Cohesion: 0.22
Nodes (6): public.messenger_deletion_receipts, public.messenger_groups_rpc(), streamly_internal.file_storage_key(), streamly_internal.file_virtual_path(), streamly_internal.file_storage_key(), streamly_internal.file_virtual_path()

### Community 149 - "20260824213348_add_admin_profiles_and_storage_config.sql"
Cohesion: 0.26
Nodes (8): handle_new_user(), is_admin(), on_auth_user_created, profiles, promote_first_admin(), set_user_role(), storage_locations, public.promote_first_admin()

### Community 150 - "video-player-recovery.mjs"
Cohesion: 0.14
Nodes (5): env, headers, results, script, results

### Community 151 - "file-operations"
Cohesion: 0.14
Nodes (14): cap_drop, command, cpus, image, mem_limit, pids_limit, profiles, read_only (+6 more)

### Community 152 - "media-receipt-cleanup"
Cohesion: 0.15
Nodes (13): cap_drop, command, cpus, image, mem_limit, pids_limit, read_only, restart (+5 more)

### Community 155 - "folder-uploads-ui.mjs"
Cohesion: 0.12
Nodes (6): picked, rows, server, caddy, root, upstream

### Community 156 - "messenger-message-deletion.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, sql(), stranger

### Community 158 - "20261012010000_account_security_boundaries.sql"
Cohesion: 0.22
Nodes (9): guard_administrator_activation, guard_administrator_auth_delete, guard_administrator_auth_disable, guard_administrator_profile_delete, guard_administrator_profile_role, public.active_account(), public.enforce_active_account(), public.guard_last_active_administrator() (+1 more)

### Community 159 - "20261019020000_shared_image_gateway.sql"
Cohesion: 0.10
Nodes (21): public.check_video_playback(), public.video_playback_allowed(), public.video_playback_grants, video_playback_grants_expiry, public.video_playback_allowed(), image_access_grants_expiry, public.check_shared_image(), public.image_access_grants (+13 more)

### Community 182 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 183 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 184 - "PdfFilePreview.tsx"
Cohesion: 0.33
Nodes (5): clampZoom(), PdfFilePreview(), PdfPreviewBoundary, PdfPreviewUnavailable(), logPdfFailure()

### Community 186 - "public.storage_settings"
Cohesion: 0.20
Nodes (7): public.get_storage_base_path(), public.storage_settings, public.get_file_server_url(), analytics_settings, guard_storage_prefix, public.can_read_public_image(), streamly_internal.media_object_key()

### Community 187 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 188 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, @zip.js/zip.js

### Community 190 - "file-work-db.mjs"
Cohesion: 0.22
Nodes (5): db, one(), other, owner, query()

### Community 192 - "retired-storage-cleanup.mjs"
Cohesion: 0.22
Nodes (6): db, hash, owner, remove(), run, sql()

### Community 193 - "package.json"
Cohesion: 0.15
Nodes (12): postcss@^8.5.29, @tailwindcss/postcss@^4.3.3, name, overrides, picomatch, @typescript-eslint/typescript-estree, private, type (+4 more)

### Community 194 - "environment"
Cohesion: 0.29
Nodes (10): FILE_AUTOMATIC_RECEIPTS, FILE_RECEIPT_CLEANUP, FILE_SCAN_ZONE, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, environment (+2 more)

### Community 195 - "healthcheck"
Cohesion: 0.54
Nodes (8): healthcheck, interval, retries, start_period, test, timeout, healthcheck, healthcheck

### Community 196 - "unicode-file-names.mjs"
Cohesion: 0.27
Nodes (7): db, decode(), key(), location(), other, owner, sql()

### Community 198 - "storage-file-catalog.mjs"
Cohesion: 0.29
Nodes (5): db, location(), other, owner, sql()

### Community 200 - "services"
Cohesion: 0.40
Nodes (4): services, volumes, file_work_locks, media_scratch

### Community 201 - "20261218010000_gallery_pages.sql"
Cohesion: 0.29
Nodes (5): gallery_photos_chrono, gallery_photos_owner, gallery_videos_chrono, gallery_videos_owner, public.gallery_page()

### Community 202 - "20261108030000_storage_analytics_identity.sql"
Cohesion: 0.33
Nodes (5): bind_analytics_file_object, public.analytics_object_inventory, public.bind_analytics_file_object(), streamly_internal.analytics_file_objects, streamly_internal.canonical_file_id()

### Community 203 - "FileTree.tsx"
Cohesion: 0.48
Nodes (6): Branch, FileTree(), hierarchy(), Node, ancestorPaths(), searchTreeEntries()

### Community 204 - "GalleryFilter"
Cohesion: 0.33
Nodes (6): describe(), GalleryFilter(), dismiss(), escape(), position(), until()

### Community 205 - "SystemLoadWidget.tsx"
Cohesion: 0.48
Nodes (6): gib(), Meter(), percent(), Props, SystemLoadWidget(), SystemLoad

### Community 209 - "media-upload-setup.sql"
Cohesion: 0.33
Nodes (3): public.account_activation, public.photos, storage.buckets

### Community 210 - "storage-etag.sh"
Cohesion: 0.40
Nodes (5): PATH, storage-etag.sh script, STREAMLY_ETAG_INITIAL_MODE, STREAMLY_RUNTIME_DIR, switch()

### Community 212 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 213 - "createUploadBatch"
Cohesion: 0.60
Nodes (4): createUploadBatch(), count(), stop(), update()

### Community 215 - "check-video-etag.cjs"
Cohesion: 0.67
Nodes (3): check(), [mode, id], request()

### Community 216 - "video-etag.sh"
Cohesion: 1.00
Nodes (3): fail(), video-etag.sh script, validate()

## Knowledge Gaps
- **15 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_RUNTIME_DIR`, `STREAMLY_ETAG_CONTROL`, `STREAMLY_REALTIME_SEED`, `STREAMLY_RUNTIME_DIR` (+10 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.tsx` to `supabase.ts`, `supabase.ts`, `CallPanel.tsx`, `FilePreview.tsx`, `PhotoLibrary.tsx`, `AdminStatistics.tsx`, `lucide-react`, `Messenger.tsx`, `useGalleryAlbums.ts`, `useVideoPresentation.ts`, `PdfFilePreview.tsx`, `dependencies`, `package.json`, `friendlyError`, `FileTree.tsx`, `appHistory.ts`, `FileTypeIcon`, `FileManager`, `TemporaryShareModal.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_RUNTIME_DIR`, `STREAMLY_ETAG_CONTROL` to the rest of the system?**
  _15 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.027927642018406855 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `package.json`, `ref_node_crypto`, `shared-image-gateway.mjs`, `ref_node_path`, `pdf-preview-access.mjs`, `plus-file-access.mjs`, `messenger-call-engine.mjs`, `storage-etag.mjs`, `library-storage-links-http.mjs`, `temporary-share-server.mjs`, `devDependencies`, `audit-client-resilience.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1289198606271777 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `supabase.ts` to `supabase.ts`, `package.json`, `App.tsx`, `Messenger.tsx`, `library-storage-links-http.mjs`, `dependencies`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `streamly_internal.file_deletions` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._