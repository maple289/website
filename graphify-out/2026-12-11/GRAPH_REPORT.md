# Graph Report - Project  (2026-12-11)

## Corpus Check
- 500 files · ~379,632 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 66 file(s) not represented in the graph (top: .log 25, .css 21, (none) 11)

## Summary
- 2768 nodes · 6410 edges · 140 communities (101 shown, 39 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c700a90f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- AuthContext.tsx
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
- time
- library-storage-links-http.mjs
- media-reactions-harness.tsx
- messenger-call-engine.mjs
- pathlib
- subprocess
- messenger-notifications-worker.mjs
- env
- build_user_guide_en.py
- analytics-collector
- media-double-tap.mjs
- PublicationTests
- uuid
- ref_npm_supabase
- media-albums-db.mjs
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
- unicode-file-names.mjs
- media-job-storage-locations.mjs
- audit-storage-layout.py
- validate.py
- compilerOptions
- scan.js
- temporary-share-server.mjs
- TemporaryShareModal.tsx
- Peer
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
- settings-navigation.mjs
- FakeSession
- overrides
- group-media-upload-db.mjs
- workspace_fixture
- media-reactions.mjs
- picomatch
- Peer
- settings-navigation-diagnostic.mjs
- os
- dependencies
- CollectorTests
- notify-admin-registration/index.ts
- email.ts
- Peer
- pdfjs-dist
- environment
- environment
- eslint.config.js
- ReactionStore
- messenger-media/index.ts
- file-previews-diagnostic.mjs
- TaskModal
- messenger-message-deletion.mjs
- utils.js
- parse.js
- picomatch/package.json
- scripts
- uuid
- MigrationPreparation
- messenger-people.mjs
- ref_node_crypto
- audit-client-resilience.mjs
- folder-uploads.mjs
- media-uploads.mjs
- PushTests
- parse
- test-file-sharing.mjs
- file-manager-read-only.sh
- recent-video-deletions-read-only.sh
- notification-core.js
- notifications-sw.js
- FileManager.tsx
- ref_node_path
- admin-statistics-reset-db.mjs
- main
- build-report.mjs
- pdf-preview-access.mjs
- deploy.sh
- library-storage-sign/index.ts
- temporary-share/index.ts
- ref_node_crypto
- file-previews.mjs
- CleanupPlanTests
- ReadinessTests
- CopyPlan
- video-preview-replacement.mjs
- messenger-calls/index.ts
- GatewayTemplate
- SystemLoadWidget.tsx
- constants.js
- apply-migrations.sh
- backup-full.sh
- tsconfig.json
- mcp.json
- start-web.sh
- automated-deploy.sh
- backup-database.sh
- bootstrap-supabase.sh
- check-email-runtime.sh
- promote-first-admin.sh
- sync-functions.sh

## God Nodes (most connected - your core abstractions)
1. `react` - 110 edges
2. `useAuth()` - 67 edges
3. `supabase` - 59 edges
4. `lucide-react` - 49 edges
5. `FileManager()` - 48 edges
6. `TaskModal` - 45 edges
7. `useDeleteConfirmation()` - 44 edges
8. `useGuardedClose()` - 38 edges
9. `CallEngine` - 37 edges
10. `DeleteConfirmationProvider()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `query()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `ready()` --indirect_call--> `container()`  [INFERRED]
  tests/interruption-integrity.py → services/media-worker/validate.py
- `request()` --indirect_call--> `response()`  [INFERRED]
  scripts/diagnose-registration-email.py → services/file-preview-worker/test_worker.py
- `rejected()` --calls--> `validate_package()`  [INFERRED]
  tests/file-preview-worker.py → services/file-preview-worker/convert.py
- `Harness()` --calls--> `AlbumLibrary()`  [EXTRACTED]
  tests/media-collections-harness.tsx → src/components/AlbumLibrary.tsx

## Import Cycles
- 2-file cycle: `src/lib/authSession.ts -> src/lib/notifications.ts -> src/lib/authSession.ts`

## Communities (140 total, 39 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.03
Nodes (86): react-dom, @supabase/supabase-js, ContentAction, MenuAnchor, ConfirmationProgress(), DeleteConfirmationProvider(), Pending, ProfileNameFields() (+78 more)

### Community 1 - "AuthContext.tsx"
Cohesion: 0.08
Nodes (59): NotificationSettings(), AuthContextValue, AuthProvider(), clearSavedPasswordSetup(), PasswordSetup, readableError(), empty, MessageCard() (+51 more)

### Community 2 - "lucide-react"
Cohesion: 0.20
Nodes (23): lucide-react, GalleryError(), GalleryToolbar(), HomePage(), HomePageProps, Tab, MediaReactions(), MediaVideoCard() (+15 more)

### Community 3 - "Messenger.tsx"
Cohesion: 0.06
Nodes (74): ContentContextMenu(), FilePreview(), PdfFilePreview, State, MessageBell(), ConversationPane(), currentConversation(), Draft (+66 more)

### Community 4 - "CallEngine"
Cohesion: 0.08
Nodes (19): browser, Peer, ToneContext, CallSession(), CallEngine, emptyCallState, friendly(), Peer (+11 more)

### Community 5 - "ref_node_fs"
Cohesion: 0.03
Nodes (43): admins, barrier, createClient(), result, db, results, key, page (+35 more)

### Community 6 - "react"
Cohesion: 0.09
Nodes (35): react, App(), AppContent(), getRoute(), Messenger, NavItem(), Route, UserStatistics (+27 more)

### Community 7 - "AdminPage.tsx"
Cohesion: 0.12
Nodes (29): AddUserModal(), AdminPage(), AdminStatistics, AuthHeadersFn, EditUserModal(), PendingRegistration, PendingRegistrations(), Profile (+21 more)

### Community 8 - "PhotoLibrary.tsx"
Cohesion: 0.12
Nodes (46): AddToAlbum(), save(), submit(), AlbumForm(), submit(), AlbumContents(), AlbumLibrary(), changed() (+38 more)

### Community 9 - "CallPanel.tsx"
Cohesion: 0.08
Nodes (27): ActiveCall(), Avatar(), CallPanel(), corners, duration(), ExpiredNotificationCall(), Media(), RemoteVideo() (+19 more)

### Community 10 - "AdminStatistics.tsx"
Cohesion: 0.11
Nodes (45): activityColumns, AdminStatistics(), fileColumns, mediaColumns, OwnerFilter(), sections, StorageDetails(), SummaryCards() (+37 more)

### Community 11 - "TaskModal"
Cohesion: 0.12
Nodes (26): BatchUploadModal(), Item, UploadModalProps, dataUrlToBlob(), ImageVariants, isSupportedImage(), Options, StagingBucket (+18 more)

### Community 12 - "ref_node_assert"
Cohesion: 0.03
Nodes (18): db, playwright@^1.58.2, playwright, db, jwt, user, browser, photoFile (+10 more)

### Community 13 - "media-receipt-cleanup"
Cohesion: 0.05
Nodes (43): context, GLOBAL_S3_BUCKET, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL, TENANT_ID, interval, retries, start_period (+35 more)

### Community 14 - "time"
Cohesion: 0.09
Nodes (17): dispatch_once(), main(), deliver(), endpoint_allowed(), load_key(), main(), PushSession, rpc() (+9 more)

### Community 15 - "library-storage-links-http.mjs"
Cohesion: 0.15
Nodes (8): admin, options, outer, privateUrl, raw, resource, rows, source

### Community 16 - "media-reactions-harness.tsx"
Cohesion: 0.10
Nodes (25): Person, Props, ReactionBar(), ReactionControl(), ReactionDetails(), reactionViewport(), PhotoViewer(), PhotoViewerProps (+17 more)

### Community 17 - "messenger-call-engine.mjs"
Cohesion: 0.05
Nodes (20): accepting, browser, call, captured, connectionPeer, delayed, engine, exports (+12 more)

### Community 18 - "pathlib"
Cohesion: 0.09
Nodes (4): Response, DiagnosticsTests, Response, StorageAudit

### Community 19 - "subprocess"
Cohesion: 0.11
Nodes (16): identifier(), inspect_snapshot(), issue(), reference(), main(), query(), prepare(), main() (+8 more)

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

### Community 25 - "PublicationTests"
Cohesion: 0.10
Nodes (4): BitrateDecisions, PublicationTests, api(), validate()

### Community 26 - "uuid"
Cohesion: 0.24
Nodes (7): collect(), main(), rpc(), cpu_counters(), cpu_usage(), memory_usage(), monitor()

### Community 27 - "ref_npm_supabase"
Cohesion: 0.08
Nodes (9): corsHeaders, headers, headers, headers, headers, headers, headers, headers (+1 more)

### Community 28 - "media-albums-db.mjs"
Cohesion: 0.17
Nodes (12): albums(), bulk(), db, grants(), group, items, manage(), other (+4 more)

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
Nodes (27): VITE_BASE_PATH, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_URL, args, context, APP_ADDRESS, SUPABASE_API_UPSTREAM, interval (+19 more)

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

### Community 40 - "unicode-file-names.mjs"
Cohesion: 0.27
Nodes (7): db, decode(), key(), location(), other, owner, sql()

### Community 41 - "media-job-storage-locations.mjs"
Cohesion: 0.33
Nodes (6): actor(), db, queue(), reserve(), sql(), upload()

### Community 42 - "audit-storage-layout.py"
Cohesion: 0.18
Nodes (13): checksum(), identifier(), inspect_files(), key(), local_file(), main(), make_manifest(), add() (+5 more)

### Community 43 - "validate.py"
Cohesion: 0.19
Nodes (10): RealBitrateConversions, container(), InvalidMedia, measured_bitrate(), mp4_faststart(), number(), photo(), probe() (+2 more)

### Community 44 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+11 more)

### Community 45 - "scan.js"
Cohesion: 0.11
Nodes (4): depth(), isPathSeparator(), scan(), removeBackslashes()

### Community 46 - "temporary-share-server.mjs"
Cohesion: 0.15
Nodes (7): created, link, storageCalls, stored, tableReads, token, tokens

### Community 47 - "TemporaryShareModal.tsx"
Cohesion: 0.31
Nodes (10): TemporaryShareModal(), appBasePath(), temporarySharePath(), temporaryShareRoute(), createTemporaryLink(), getTemporaryLink(), revokeTemporaryLink(), ShareTarget (+2 more)

### Community 48 - "Peer"
Cohesion: 0.12
Nodes (3): browser, Peer, ToneContext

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
Cohesion: 0.11
Nodes (24): devDependencies, eslint@^9.39.5, picomatch@file:vendor/picomatch, postcss@^8.5.29, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/react@^18.3.5, @types/react-dom@^18.3.0 (+16 more)

### Community 58 - "account-login/index.ts"
Cohesion: 0.21
Nodes (6): hash(), headers, hex(), InputError, readSmallJson(), corsHeaders

### Community 61 - "overrides"
Cohesion: 0.50
Nodes (4): overrides, picomatch, @typescript-eslint/typescript-estree, minimatch

### Community 62 - "group-media-upload-db.mjs"
Cohesion: 0.22
Nodes (10): calls, db, error(), family, prepare(), queue(), root(), service() (+2 more)

### Community 63 - "workspace_fixture"
Cohesion: 0.33
Nodes (3): AuditSafety, fixture(), workspace_fixture()

### Community 65 - "picomatch"
Cohesion: 0.21
Nodes (4): picomatch(), isObject(), picomatch(), isWindows()

### Community 68 - "os"
Cohesion: 0.18
Nodes (10): auth_config(), backup(), directives(), main(), publish(), restart(), restore(), write() (+2 more)

### Community 69 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, lucide-react@^0.446.0, react@^18.3.1, react-dom@^18.3.1, @supabase/supabase-js@^2.57.4, tus-js-client@^4.3.1, @zip.js/zip.js@2.25.1, tus-js-client (+1 more)

### Community 70 - "CollectorTests"
Cohesion: 0.23
Nodes (3): CollectorTests, walk(), rpc()

### Community 71 - "notify-admin-registration/index.ts"
Cohesion: 0.26
Nodes (6): corsHeaders, corsHeaders, customerEmailsEnabled(), deliverEmail(), escapeHtml(), registrationTemplate()

### Community 72 - "email.ts"
Cohesion: 0.36
Nodes (10): configuredSender(), deliverEmailImpl(), EmailResult, safeEmailLog(), sendEmail(), appendTemporaryPassword(), approvalPassword(), encode() (+2 more)

### Community 74 - "pdfjs-dist"
Cohesion: 0.40
Nodes (4): pdfjs-dist@6.3.289, pdfjs-dist, pdfjs-dist/legacy/web/pdf_viewer.mjs, pdfjs-dist/web/pdf_viewer.mjs

### Community 75 - "environment"
Cohesion: 0.18
Nodes (10): SEED_SELF_HOST, STUN_URLS, TURN_SHARED_SECRET, TURN_URLS, environment, cpu_shares, environment, services (+2 more)

### Community 76 - "environment"
Cohesion: 0.18
Nodes (10): ADMIN_NOTIFICATION_RECIPIENTS, CUSTOMER_EMAILS_ENABLED, RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, SITE_NAME, SITE_URL, environment (+2 more)

### Community 77 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.39.5, eslint-plugin-react-hooks@^5.1.0-rc.0, eslint-plugin-react-refresh@^0.4.11, globals@^15.9.0, typescript-eslint@^8.71.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 79 - "messenger-media/index.ts"
Cohesion: 0.25
Nodes (7): headers, json(), unavailable(), headers, json(), unavailable(), previewFormats

### Community 80 - "file-previews-diagnostic.mjs"
Cohesion: 0.17
Nodes (7): menu(), names, open(), env, headers, results, script

### Community 81 - "TaskModal"
Cohesion: 0.14
Nodes (29): ChangeRoleModal(), EditPhotoModal(), EditVideoModal(), EditVideoModalProps, FileShareModal(), Grant, message(), ShareUser (+21 more)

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

### Community 87 - "uuid"
Cohesion: 0.18
Nodes (5): export_workbook(), property_value(), clean_receipts(), main(), ReceiptCleanupTests

### Community 89 - "messenger-people.mjs"
Cohesion: 0.22
Nodes (6): a, b, chat(), db, outsider, sql()

### Community 90 - "ref_node_crypto"
Cohesion: 0.05
Nodes (35): @electric-sql/pglite@^0.5.8, @electric-sql/pglite, db, source, setupFileStorageFixture(), allowed, db, other (+27 more)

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

### Community 101 - "notification-core.js"
Cohesion: 0.52
Nodes (6): claim(), clearBinding(), db(), get(), prune(), put()

### Community 102 - "notifications-sw.js"
Cohesion: 0.48
Nodes (5): closeCall(), deliver(), foreground(), inScope(), reconcileCalls()

### Community 103 - "FileManager.tsx"
Cohesion: 0.05
Nodes (87): AuthenticatedThumbnail(), dateLabel(), EmptyState(), Entry, FileCard(), fileIcon(), FileManager(), entryFromMetadata() (+79 more)

### Community 104 - "ref_node_path"
Cohesion: 0.06
Nodes (23): vite, @vitejs/plugin-react, suites, completeFrame(), geometry(), landscapeIdle(), open(), {PNG} (+15 more)

### Community 105 - "admin-statistics-reset-db.mjs"
Cohesion: 0.43
Nodes (5): actor(), dashboard(), db, query(), reset()

### Community 106 - "main"
Cohesion: 0.38
Nodes (5): main(), command(), http(), jwt(), sql()

### Community 108 - "build-report.mjs"
Cohesion: 0.40
Nodes (4): counts, findingMd, findings, link()

### Community 109 - "pdf-preview-access.mjs"
Cohesion: 0.24
Nodes (8): createClient(), db, fetchStorage(), formatExports, install(), log, sql(), tokens

### Community 112 - "deploy.sh"
Cohesion: 0.53
Nodes (5): enforce_private_realtime(), runtime_stack(), deploy.sh script, STREAMLY_PROJECT_ROOT, STREAMLY_REALTIME_SEED

### Community 114 - "temporary-share/index.ts"
Cohesion: 0.40
Nodes (3): headers, json(), unavailable()

### Community 115 - "ref_node_crypto"
Cohesion: 0.08
Nodes (12): picked, client, credentials, env, logs, source, access, admin (+4 more)

### Community 116 - "file-previews.mjs"
Cohesion: 0.40
Nodes (3): menu(), names, open()

### Community 124 - "SystemLoadWidget.tsx"
Cohesion: 0.48
Nodes (6): gib(), Meter(), percent(), Props, SystemLoadWidget(), SystemLoad

### Community 126 - "constants.js"
Cohesion: 0.40
Nodes (4): extglobChars(), POSIX_CHARS, POSIX_REGEX_SOURCE, WINDOWS_CHARS

## Knowledge Gaps
- **3 isolated node(s):** `STREAMLY_PROJECT_ROOT`, `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1211 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@supabase/supabase-js` connect `supabase.ts` to `AuthContext.tsx`, `dependencies`, `library-storage-links-http.mjs`, `media-reactions-harness.tsx`, `devDependencies`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `STREAMLY_PROJECT_ROOT`, `STREAMLY_PROJECT_ROOT`, `STREAMLY_REALTIME_SEED` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03102189781021898 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `supabase.ts`, `AuthContext.tsx`, `lucide-react`, `Messenger.tsx`, `dependencies`, `AdminPage.tsx`, `PhotoLibrary.tsx`, `CallPanel.tsx`, `AdminStatistics.tsx`, `TaskModal`, `FileManager.tsx`, `TemporaryShareModal.tsx`, `media-reactions-harness.tsx`, `TaskModal`, `devDependencies`, `useVideoPresentation.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `AuthContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07506584723441616 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `ref_node_fs` to `pdf-preview-access.mjs`, `temporary-share-server.mjs`, `library-storage-links-http.mjs`, `messenger-call-engine.mjs`, `ref_node_crypto`, `messenger-notifications-worker.mjs`, `devDependencies`, `ref_node_crypto`, `audit-client-resilience.mjs`, `folder-uploads.mjs`, `picomatch-security.mjs`, `group-media-upload-db.mjs`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Messenger.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.057490957548067774 - nodes in this community are weakly interconnected._