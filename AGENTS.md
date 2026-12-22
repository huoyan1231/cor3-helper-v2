# AGENTS.md — cor3-helper (v2)

## Current branch

`v2` is the 2.0 rewrite branch. The v1 implementation is no longer present in the working tree; it remains available in git history (`main`, `experimental`, and the `v2` ancestry).

- All extension source lives under `src/`.
- v1 is a behavior reference only. Do not reintroduce v1 source or its static path table.
- The development build writes to `dist/`.

## Commands

```bash
npm run typecheck       # strict TypeScript check
npm test                # Vitest
npm run lint            # oxlint src
npm run build           # build extension -> dist/
npm run build:min       # minified build -> dist/
npm run bump -- 2.4.0   # one-shot: bump version+versionCode, build, commit, tag v2.4.0
```

## Hard rules

1. All new source is TypeScript (`.ts`/`.tsx`). Do not add new `.js` source.
2. Domain code must not import `chrome`, `window`, `document`, WebSocket, fetch, or IndexedDB.
3. Application code depends on ports, not concrete infrastructure.
4. UI components use Preact and do not call browser/game APIs directly.
5. Validate external data with Zod at the boundary only.
6. Do not persist bearer tokens.
7. Redact tokens, JWTs, cookies, and session IDs from logs/exports.
8. Do not use a global event bus or service locator.
9. Do not edit architecture decisions silently; add an ADR/open item instead.
10. Do not recreate the v1 static path table in new code.
11. Increment `cor3Fork.versionCode` in `package.json` by exactly 1 on every commit.
12. When adding or changing a feature, update `AGENTS.md` and the relevant docs under `docs/` in the same change.

### Version code rule

Every commit bumps `package.json` → `cor3Fork.versionCode` by 1 (e.g. 301 → 302). This counter is injected by `build.js` as `__COR3_VERSION_CODE__` and is the **single source of truth for update detection**: `UpdateChecker` prompts only when the remote `update.json` `versionCode` is strictly greater than the local one. Ordinary post-release commits raise only the local counter, so a stale remote baseline cannot create a false update prompt. Do **not** edit `update.json` by hand — it is the remote release baseline published to GitHub raw and is kept in sync only by `bump.mjs`. This rule is independent of semantic version bumps (`package.json.version` / `manifest.json` / `package-lock.json`) and tagging.

For a version bump, run `npm run bump -- <x.y.z>` (script `bump.mjs`): it updates all version fields plus versionCode, mirrors `versionName` and the new versionCode into `update.json`, builds, commits and creates the annotated tag in one shot. Avoid doing these steps by hand.

### Firefox build rule

`npm run build` produces both `dist/` (Chrome MV3 service worker) and `dist-firefox/` (Firefox MV3 event page). `build.js` is the single place that derives the Firefox manifest from `manifest.json`: remove `key`, `version_name`, `side_panel` and the `sidePanel` permission, add `browser_specific_settings.gecko.id` with `strict_min_version: 121.0`, `data_collection_permissions.required: ['none']` and `update_url` pointing to the GitHub Release `firefox-updates.json`, and use `background.scripts: ['background.js']`. The Firefox Add-on ID is `cor3-helper@huoyan1231.github.io`; deleted AMO listings keep their old ID reserved, so do not restore `cor3-helper-v2@huoyan1231.github.com`. Do not hand-edit `dist-firefox/manifest.json`.

Firefox does not implement `chrome.sidePanel`. Browser-specific capability checks belong in infrastructure adapters only: `openWorkspaceSidePanel()` falls back to the detached window, and toolbar mode skips `setPanelBehavior()` when the API is absent. The Firefox bundle must not contain static `sidePanel.open` / `sidePanel.setPanelBehavior` references or Preact's dynamic `innerHTML=` assignment; use the `__COR3_BROWSER__` build flag and the Firefox Preact plugin to remove them. Keep domain/application code browser-free. Release CI checks out the resolved tag by default; manual runs can enable `use_latest_commit` to build from the latest selected branch commit while still publishing under the requested tag. It signs the Firefox XPI with `web-ext sign --channel unlisted` using `AMO_API_KEY` / `AMO_API_SECRET`, waits for the signed file, computes its SHA256, generates `firefox-updates.json`, and publishes Chrome ZIP, signed Firefox XPI and update manifest to the GitHub Release. AMO versions are unique and cannot be reused, so bump to a fresh version for every release. Manual runs can enable `skip_firefox_submit` to skip the whole Firefox path (signing, update manifest and attachment) and publish only the Chrome ZIP; the condition applies only to `workflow_dispatch`, so push-tag releases always sign and publish Firefox. The XPI root must be the Firefox build directory, and CI rejects AMO static-warning patterns. A missing AMO secret fails the release before signing when the Firefox path is not skipped. Release CI intentionally runs `npm ci` without `setup-node`'s `cache: npm`: version bumps change `package-lock.json`, so npm caching created a new ~40 MB Actions cache per release and exhausted the account's Actions storage.

Community / Branch registry:

- `community/registry.json` is the only data source for third-party fork listings. Validate external data with `communityRegistryViewSchema` at the bridge boundary and reject unsafe URLs; entries are not official or audited builds.
- The `community` registry is retained as data and a persisted workspace page, but the Branch and FAQ tabs are no longer shown. Navigation order is `... settings, [developer]`; a saved `community` or `faq` page falls back to `overview`. Helper mode still hides Automation/Developer and `hideWingsOfMars` still controls Wings of Mars.
- Use `npm run community:validate` / `npm run community:test` for registry changes. Fork identity and Firefox build rules are unaffected.

### Documentation sync rule

Any change that adds or modifies user-facing behavior, contracts, ports or protocols must update `AGENTS.md` and the relevant `docs/` files in the same change. Key docs: `docs/cor3-ws-events.md` (WS frames), `docs/security.md` (tokens), and `docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md` (feature history — add a new dated Part, keep old Parts as history). Update version anchors when bumping the version. Do not silently let docs drift from code.

## Architecture

See:

- `ARCHITECTURE.md`
- `MODULES.md`
- `docs/architecture/cor3-helper-2.0-architecture-decision-record.md`
- `docs/architecture/cor3-helper-2.0-architecture-audit.md`
- `docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md`

Background context composition and per-domain modules:

- `src/contexts/background/index.ts` (composition root)
- `src/contexts/background/handlers/` (bridge adapters)
- `src/contexts/background/automation/` (automation coordinators)
- `src/contexts/background/composition/` (runtime wiring)

Inventory bulk sell:

- `PopupPortal.previewInventoryFilter()` / `sellInventoryFilter()` accept optional `excludeNames` and `allowCraft` options passed through the `inventory.previewFilter` / `inventory.sellFilter` bridge commands.
- The Game → Inventory "Sell all except Artificial milk" action uses `tiers: ['COMMON', 'RARE']`, `tag: 'any'`, `excludeNames: ['Artificial milk']`, `allowCraft: true`.
- That action's first click previews the filter and opens a `Modal` with eligible quantity, estimated income and protected stacks. Cancel, Escape or backdrop closes it; only the modal's Confirm calls `sellInventoryFilter()`. The button itself keeps a fixed label and no longer uses two-click label toggling as its second confirmation.
- The per-item quick Sell opens a `Modal` to pick a quantity (1..group total) with a "sell all same items" shortcut. `useInventory.sellInventoryItem()` walks the group's stacks in order, calling `portal.sellInventoryItem()` per stack until the requested quantity is sold; `sellingGroupKey` guards concurrent sales.
- `InventoryPage` renders warehouse items exactly once, inside the collapsible `game.inventory.stock` details section. The former duplicate uncollapsible raw list was removed; its per-item Sell button and the shared quantity modal remain in the surviving Stock section.
- `planInventoryBatchSell()` remains the single safety gate: items above RARE, non-sellable items and zero-price items are always reported as protected.

Wings of Mars tracker:

- `useDroneMissionTracker()` is composed once in `SidePanelApp`, not inside `DroneMissionPanel`, so its WS snapshot survives tab switches. `DroneMissionPanel` is a pure display component that receives the tracker plus inventory status via props.
- On mount the tracker paints the persisted snapshot via `droneBuild.view?cachedOnly=true` first, then refreshes from the game with a normal `droneBuild.view`; the manual refresh button always uses the full path. This keeps the live → passive → persisted fallback for ordinary calls.
- The tracker subscribes to `game.readiness` through `usePortalEvents` (`reloadDroneMission` → `droneMission.reloadWs`). When the game socket opens or becomes ready, it re-fetches `droneBuild.view` instead of staying on the stale persisted step: at mount the socket may not be open yet, so `joinRoom('drone-build')` fails and the handler silently returns the saved snapshot. `dispatchPortalEvent()` is a pure function so this readiness-driven refresh is unit tested without a DOM.
- `GameSocketHub.setActive()` clears `joinedRooms` whenever the active WebSocket changes: room membership belongs to the socket that joined it, so a reconnect must re-join every room explicitly instead of trusting the previous socket's set. Closing the active socket alone does not clear the set; only switching to a different active socket does.
- `planMissionSurplusSell()` (domain) builds the "sell surplus" plan from the mission catalog, effective progress and live stash: keep the required quantity of each mission item (itemConfigId first, then name/aliases), sell the surplus plus every other COMMON/RARE sellable stack. Done/skipped groups reserve nothing. The page shows a confirm modal and executes via `portal.sellInventoryItem()` per stack.
- The active page is persisted in `v2.workspace-view` and restored on the next open. `shouldRedirectFromDroneMission()` must not redirect a restored `droneMission` page while settings are still `null`: the shell's pre-load `hideWingsOfMars` default is `true`, so redirecting early would send the user to `game` and persist that as their start page. Only a loaded setting with `hideWingsOfMars: true` (tracker finished / tab hidden) may perform the redirect.

Force maintenance (v1 parity, inside Valuable Search & Sale):

- `MAINTENANCE_ORDER` in `src/domains/valuable/maintenance-order.ts` is the built-in 44-server force order. A server matches only when both `name` and `ip` equal the catalog entry exactly; IP strings are stored verbatim (`855.529.2.04` is not normalized). `planMaintenanceTargets()`, `listMaintenanceCandidates()` and `planSelectedMaintenanceTargets()` keep only listed, upcoming (`!active && !endsAt && timeUntil`) servers and sort strictly by `maintenance_id` ascending. Unlisted and unforceable servers are skipped, and UI selection order is ignored. `MaintenanceTarget` exposes `ip` and `maintenanceOrder` through the bridge schema for the `#n` labels. Route distance remains only for diagnostics; `maintenanceStarted()` treats either `active` or a future `endsAt` as started (v1 used `maintenanceEndsAt`).
- `MaintenanceForceService.force()` (application) reuses the SEARCH loadout hook and repeatedly calls `file.search-valuable` via `server.searchFiles()`. `GameSocketHub` records `network-map:maintenance` pushes during a search and `ChromeTabValuableActionAdapter` exposes them as `ValuableSearchResult.maintenanceStarted`; the service stops immediately on that flag, matching v1's event-driven loop. Full `NetworkSnapshotService.get(true)` is only a bounded fallback (`mapCheckEvery`, default 10 attempts), an immediate check on `access-denied`, and one final refresh for the whole batch. Bounded by 50 attempts/server with cancellable progress; browser-free and port-driven.
- `valuable.forceMaintenance` is a bridge command sharing `valuableRunSchema`; `ValuableCoordinator.runMaintenance()` runs it through `networkOps`, publishes `valuable.progress` and logs to run logs. `ValuableRunState` covers `operation: 'search' | 'sell' | 'maintenance' | 'force-maintenance'` and a union of the search/sale and maintenance progress shapes; `PopupPortal.forceMaintenance()` exposes it to `useValuable` / `ValuableSellerCard`.
- Manual selection: `listMaintenanceCandidates()` lists only listed upcoming servers via `valuable.maintenanceTargets`, already in catalog order; `ValuableSellerCard` shows a "select all upcoming" checkbox (with indeterminate state) plus checkbox rows with `#maintenance_id`, countdown and status. The "Force maintenance on selected servers" button opens a confirmation modal listing the chosen servers in that same order before `onForceSelected` → `valuable.forceMaintenance` with `serverIds`. `planSelectedMaintenanceTargets()` re-sorts by catalog order, so checkbox order never changes execution order. A failed server is recorded in `failed` and the next catalog server still runs. There is no separate one-click force-all button; the domain/service keep the no-ids path as a backward-compatible fallback.
- The fork's "Maintenance candidates" and upstream's "Server status & maintenance" are one panel in `ValuableSellerCard`: the 44-server `maintenanceTargets` list is the only source for selection, countdown, `#n` labels and the two-step confirmation. The upstream enable switch and refresh button are folded into the same panel; `valuableForceMaintenanceEnabled` only opts selected servers into automatic force-after-sell via `sellOptions.forceMaintenance`, and manual forcing stays available when the switch is off. `useValuable` no longer loads `maintenanceServers` or tracks `selectedMaintenanceIds`; the unused upstream `valuable.maintenance` bridge command remains for compatibility.
- UI liveness: `useValuable` treats `valuableReport.active: null` and a missing `valuableProgress` record as "no run", clearing `valuableRunId` / `valuableOperation` / `valuableProgress` / `valuableCanceling`. `resolveReportRunState()` never clobbers a locally starting run (`valuableStartLock`). Otherwise a completed background run leaves `runId` non-null, `ValuableSellerCard.running` stays true, and the force-maintenance confirmation button is permanently disabled.

Daily ops state loading:

- `useDaily()` loads both `autoDailyStatus` and `dailyView` on mount. `dailyView` reads the persisted `v2.dailyOpsCache` first, so the Auto Daily "Today" card and Overview timers show the saved claimed/unclaimed state immediately instead of flashing "unclaimed" until a later poll. The 15 s poll runs on the automation and overview pages regardless of the Auto Daily switch, since `daily` is an independent view model.

Auto Jobs market freshness:

- `AUTO_JOBS_MARKET_TTL_MS` is 10 minutes. A `ready`/`popup-open` pass reuses a successful future-reset market for that window instead of refreshing every minute; the stale-jobs watchdog uses the same 10-minute limit. The 15-second TTL inside a market-reset window and the 60-minute scheduled `autoJobsIntervalMinutes` default are unchanged. Failed market fetches still retry inside the same operation after 3-5 s / 6-8 s.

Selective upstream/v2 merge (2026-12-17):

- Auto Jobs completion now snapshots a single game page via `V2_GAME_DOCUMENT`, tags every tab request with that `documentInstance`, rejects stale-document responses with `GAME_PAGE_CHANGED`, and snapshots the tab set once per operation so a newly opened game tab cannot be adopted mid-run. `canUseGamePage()` and the fork minigame lock both gate page reloads; `finishStartAt` forces one full market refresh per run, and `reconcileResets()` also runs on the prefetched fast path. Alarm registration and messaging share a `ready()` recovery barrier so a background event cannot start with half-restored state.
- Drone: manual `drone.autoRun` uses saved settings plus the fixed expedition target instead of defaults; `droneLoadError` keeps stale data visible with an explicit error; resolved `missionId:eventId` keys are suppressed for 15 minutes instead of forever; `isTransientGameFailure()` is the shared transport/timeout classifier used by drone/mail. `droneRepairTarget` (default 100, strictly above `droneRepairThreshold`) is validated on setting patches and normalized on legacy import.
- Mercenary selection gains the `highest-price` policy; old `veterans` saves still migrate to `mercGetRidOfVeterans`. Warehouse adopts the upstream official sort two-step confirm and reorganized page while keeping the fork batch-sell/modal flows; low-level expansion offers are hidden.
- WS pushes use `PushSnapshot` timestamps and log mail cache age; settings/destructive actions use `ActionButton` with warning tone. Branch/Gitee/signed-self-update/release-only changes were deliberately not merged; fork identity, community naming, Firefox build rules and the removed FAQ/Branch tabs stay unchanged.

Simple Decrypt external page:

- `simple-hack.js` is a standalone content script for `https://svc-corie.cor3.gg/games/simple-hack*`. It reads `autoSimpleDecryptEnabled` and `helperMode` directly from `v2.settings` in `chrome.storage.local`, watches storage changes, and never depends on the game tab bridge. Both this script and the main-world solver use `scoreSimpleDecryptButton()` and `parseSimpleDecryptProgress()` so they accept adaptive button labels and text/width/aria progress sources; the external page requires 100% plus a 3-second delay before finishing. Do not reintroduce a static button selector or a hard-coded server path table.

In-page notifications:

- `inPageNotificationsEnabled` is `false` by default. `inPageNotificationsCompact` is also `false`: when enabled, the overlay lists only automations whose `overview.automations[].running` is true and removes itself entirely when none are running. `inPageNotificationsShowAutomationStates` defaults to `true` and only affects full mode: when false, the per-automation enabled/running rows are omitted while health/session/game/queue/error lines remain. `inPageNotificationPosition` is `bottom-left` by default and can be `bottom-right`; `inPageNotificationScale` is a 0.75–3 slider value (75%–300%). The Settings page owns these controls and `useSettings` persists them through `portal.updateSettings`.
- The game-tab content script renders a pointer-events-none overlay only in the top frame. It polls the background with `V2_NOTIFICATION_STATE` every 10 seconds and on storage changes; the background responds with the same `buildOverviewState()` used by `overview.state`, and `buildPageNotificationSnapshot()` formats the health/session/game/queue/automation lines. No bearer token or raw browser session value is placed in the DOM overlay.

Auth status display:

- `useSettings()` polls `auth.status` every 15 s in addition to the initial load, because `ChromeTabAuthAdapter.status()` queries the live game tab. The content script emits `game.readiness` on every game page load (manual reload or Auto Refresh), and `usePortalEvents` calls `reloadAuth` on that event so the top-right auth tag updates immediately. The toolbar `WelcomeApp` has the same 15 s poll plus `game.readiness` subscription. The tag remains clickable via `refreshSession` in `SidePanelApp`.

Auto Expedition resilience:

- The main-cycle interval `autoExpeditionIntervalMinutes` (5-1440, default 30) is editable in Settings → Basic as "Auto Expedition interval"; `settings.update` recreates `AUTO_EXPEDITION_ALARM` on change. `enableAutoExpedition()` no longer takes an interval so toggling the switch cannot overwrite the setting with a stale UI value.
- Credit failures never disable Auto Expedition. `AUTO_EXPEDITION_CREDIT_RETRY_MS` is 3 hours: `pauseForCredits()` persists `waitReason: 'credits'` and schedules `AUTO_EXPEDITION_RETRY_ALARM`; main-cycle ticks skip while that wait is pending so credits are checked on the 3-hour cadence, not every 30 minutes. `launchExpedition()` also uses the same 3-hour wait for the post-payment threshold and launch-time `insufficient credit` errors. `selectMercenary()` takes `maxAffordableCost = credits - mercMinCredits` so an expensive candidate cannot trigger a needless 3-hour wait when a cheaper one fits the floor; if no candidate fits, the cycle waits instead of disabling. Only explicit user/helper-mode/config changes disable the switch.
- The Overview's CR is the same persisted `marketCache` value Auto Expedition reads. Every CR write now goes through `JobMarketSync.cacheOptionsView()`, which calls `onCreditsUpdated` after persisting; background composition wires it to `AutoExpeditionCoordinator.recheckCredits()` with a forward reference, not a global bus. While a `waitReason: 'credits'` wait is pending, a refreshed home-market balance at or above `mercMinCredits` clears the retry alarm and reruns the cycle immediately with that exact value (`ExpeditionCycle.run(creditOverride?)`). A still-low balance or any other wait phase is left untouched, so the 3-hour fallback and `active` waits are preserved.
- `Loot has expired` is a permanent settlement, not a pending payment: `ExpeditionService.payout()` counts it as opened, so `ready > opened` no longer postpones every future launch. A launch error containing `Maximum 1 active expedition allowed` / `already active` is a 60-second `waitReason: 'active'` retry, not a disable; main-cycle ticks also skip while that wait is pending.
- `useExpeditions()` keeps `expeditionLoading` (view refresh) separate from `expeditionBusy` (toggle in progress). The initial `expeditionView()` poll only disables the refresh button, never the "Auto start mercenary expedition" switch.
- The "Auto start mercenary expedition" switch is disabled **only** by local toggle work (`expeditionBusy` via `mercBusy`), never by the background cycle's `autoExpedition.running`. Opening the side panel wakes the service worker and `bootstrap.ts` may start a cycle, but enabling/disabling is an immediate settings+alarm operation that is safe during a run, so users must be able to toggle at any time. The refresh and decision buttons keep their `running` guard.
- The mercenary simple-decision dropdown only offers `off`, `loot` and `risk`. Do not reintroduce `mercDecisionPolicy: 'veterans'`: it would force high-risk choices for **every** expedition, duplicating and widening the dedicated `mercGetRidOfVeterans` switch, which overrides only VETERAN-mercenary expeditions. The value stays schema-valid for old saves and is migrated on read to `mercGetRidOfVeterans: true` + `loot`.
- Expeditions that the game has already paid out stay in the archived room forever with `status: COMPLETED`. `isExpeditionSettled()` treats a non-empty `containerOpenedAt` as settled; `isExpeditionReady()` returns false for those entries so the UI no longer shows "awaiting payment" and `readyExpeditions()` does not re-open the container. `partitionExpeditions()` hides settled entries, and both `mapExpeditionOverview()` and the Auto Expedition launch/cycle guards exclude them from "in-progress" so a settled expedition cannot block the next launch. `containerOpenedAt` / `outcome` are carried through the raw contract, domain model and the strict popup bridge schema.
- A stale `IN_PROGRESS` row whose `endsAt` has passed is excluded too. `isExpeditionPastEnd()` is applied both when `mapExpeditionOverview()` promotes archived entries into `active` and when `ExpeditionCycle` builds its active guard, so a game row whose status was never advanced to `COMPLETED` cannot block launches for hours. `mapExpeditionOverview()` takes an injectable `now` for deterministic tests; a missing or invalid `endsAt` keeps the previous behavior.

Upstream `v2` merge (2026-11-22):

- Update checks keep fork semantics: `ChromePopupPortal.updateCheck()` reads the fork's `update.json` first and compares integer `versionCode`; bridge `system.updateCheck` is only the fallback. Upstream's `UpdateCheckService`/`UpdateCheckStore`, `system.updateStatus` cache and `UpdateStatus` UI are retained, but semantic-version comparison never decides an update. Upstream's "no direct fetch in popup" test was adapted to this fork behavior.
- Mercenary decisions support both surfaces: fork flags (`mercGetRidOfVeterans`, `mercInsureVeterans`) and upstream decision mode/score weights (`mercDecisionMode`, `mercDecisionScoreLoot`, `mercDecisionScoreRisk`). `ExpeditionCycle.autoRespond()` passes them together; selection data carries both `insurance` and `insuranceCost`.
- Upstream auto-job completion barriers, job-state store/reconciler/recorder and market-completed-jobs store are adopted. Background composition registers both the fork toolbar opener and upstream update lifecycle; `AppShell` still receives `ping` / `hasEndpoint` from `SidePanelApp`.

Upstream `v2` merge (2026-11-26, v2.0.9/v2.0.10):

- Fork identity stays authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`. Upstream `build` / `bump:build` are not adopted because `src/tools/release/bump.ts` was removed from this fork.
- The 10 conflicts were resolved as a union. Fork keeps direct `update.json` + `versionCode` checking, maintenance force, warm workspace cache, minigame lock, v1 already-claimable ordering, inventory filter options, drone-build view, auto page refresh and `enableAutoExpedition()`'s optional interval. Upstream adds `dumpLoadout`, market-selection/skip-reason status, target-access preflight, route access recovery, HACK error recovery, requirement modes (`none`/`known`/`unknown`), monotonic `useJobs` snapshot guards, and every-run claimable barrier release restricted to `unconfirmed` records.
- The bounded `+1` decrypt loadout retry remains only as a fallback after an insufficient post-loadout analysis; the primary plan passes the observed power with requirement mode `unknown`. `useJobs` keeps warm bootstrap initialization and adds the upstream sequence/timestamp guards.
- The upstream v2.0.9/v2.0.10 feature-inventory Parts 71/72 are recorded as Parts 78/79 in the fork to avoid the original numbering collision with the fork's Parts 71/72.

Upstream `v2` merge (2026-11-28, through v2.0.13):

- Fork identity remains authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`; upstream's `build` / `bump:build` identity is not adopted. This merge commit increments `versionCode` by one.
- All 38 conflicts were resolved as a union. The fork keeps its catalog-based maintenance (44 servers, name+IP exact match, event-driven loop, two-step confirm), versionCode update detection, warm cache, minigame lock, v1 already-claimable ordering, settled-expedition handling, veteran switch and auto page refresh. Upstream adds v1-parity maintenance pacing/diagnostics, unreachable-target preflight, retained debug logs, stuck-minigame room recovery, draggable panels, toolbar window menu, Founders Portal link, expedition easter egg, credit floor fixes and UI alignment.
- Where both sides solved the same problem, the fork's product behavior is kept as primary and upstream's safety layer is added: bounded `+1` decrypt retry is only a fallback after requirement-mode planning; completion barriers use upstream's `unconfirmed`-only release while keeping the fork's minigame guard and v1 ordering; `useJobs` keeps warm bootstrap plus upstream's monotonic snapshot guards.
- Upstream v2.0.10-v2.0.13 feature-inventory Parts 73-87 are recorded as fork Parts 80-94; Part 95 documents this merge.

Upstream `v2` merge (2026-12-01, through v2.0.15):

- Fork identity remains authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`; upstream's `build` / `bump:build` identity is not adopted. This merge commit increments `versionCode` by one.
- Auto Expedition adopts upstream temporary pauses (`pauseNotice`, `nextActionAt`, 5/10/20-minute backoff and 30/60/120-second network retries) for resting, unavailable, price-capped and network-only failures. Fork-specific waits remain authoritative: insufficient credits keep `waitReason: 'credits'` with the 3-hour fallback and Overview-driven immediate recheck; an occupied slot keeps `waitReason: 'active'` with the 60-second retry; timeout and lease contention keep the short retry re-arm. `readPauseNotice()` and `AUTO_EXPEDITION_CONNECTION_RETRY_MS` are shared helpers so coordinator and cycle do not duplicate them. Mercenary refresh/decision buttons keep their `running` guard.
- Update detection still reads the fork `update.json` and decides only from integer `versionCode` (remote strictly greater than local). The upstream GitHub Releases fetch and semantic-version decision were not adopted. `releaseNotes` is an optional display-only contract/UI field with no fork-side producer.
- Upstream loadout maximize, Terminal Hack log parsing, 24-hour timestamp formatting, drone pending decisions, server-target rejection tags and adaptive expedition polling are retained. Feature-inventory Parts 108-113 record the upstream v2.0.15 work renumbered from upstream Parts 92-97.

Upstream `v2` merge (2026-12-03, through v2.0.16):

- Fork identity remains authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`; upstream's `build` / `bump:build` identity is not adopted. This merge commit increments `versionCode` by one.
- Warehouse expansion adopts upstream tier rules and `StashRenewCoordinator` (`autoStashRenewEnabled`, one-shot renewal alarm, grace-window retry/backoff, dismissible notices). The shared `StashExpansionPanel` replaces the fork's inline Inventory expansion list and Overview stash timer so there is only one panel; `specialists.view` / `specialists.purchase`, Helper Mode and manual purchase fallback remain available.
- Auto Expedition adopts `releaseLeakedLease()` and `onDecisionsSeen()` with per-decision dedupe and manual-response-window handling. Fork waits stay authoritative: `waitReason: 'credits'` with the 3-hour fallback and Overview recheck, `waitReason: 'active'` with the 60-second retry (including active overview and pending-payout paths), timeout retry, and a 30-second lease retry capped by `leaseExpiresAt`. Do not reintroduce the upstream 60-second lease policy.
- Upstream ICE Wall two-minute solving, server-access minigame waits/no navigation, Auto Finish minigame wait and 20-minute `lockExpiresAt` are adopted on top of the fork's `autoIceWallEnabled` and global minigame lock. Feature-inventory Parts 114-116 record the upstream v2.0.16 work renumbered from upstream Parts 98-100.

Auto repair payment failures:

- `AutoDroneCoordinator` no longer sets `droneRepairEnabled: false` when a repair payment fails with `insufficient-credits`. The failure stays visible in `last.status` / `last.message`, is logged as `Repair payment failed; auto repair remains enabled`, and is retried on the normal Auto Drone cadence after credits are topped up. Non-repair payment failures still disable Auto Drone, and a destroyed drone still disables it.

Upstream `v2` merge (2026-12-04, through v2.0.17):

- Fork identity remains authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`; upstream's `build` / `bump:build` identity is not adopted. This merge commit increments `versionCode` by one.
- Claim flow adopts route-back-to-market before claimable refresh / Complete and the 60-second `retryAt` for a solved-but-unconfirmed minigame. Fork invariants stay authoritative: sidecar CAS barrier, fixed reset identity, market isolation, 15-minute claimable recovery cooldown, `already completed` ACK as success and fail-closed storage health. Do not replace them with a simpler Complete path.
- Expedition classification adopts `isExpeditionLive()`, the broader terminal-status hints, archive promotion guard, no re-add of archived rows in the cycle and `activeStatuses` diagnostics. `isExpeditionLive()` also treats an `EVENT` status as live: an in-mission event waiting on the player keeps the single slot. Fork invariants stay authoritative: `isExpeditionPastEnd()`, settled-row hiding, ready-but-unopened slot occupancy, terminal payout not blocking, `waitReason: 'credits'/'active'`, and 30-second lease retries. `occupiesExpeditionSlot()` must use `isExpeditionSettled()` so an absent `containerOpenedAt` still occupies the slot. Before a launch, an empty active list is confirmed once with `readWithRetry(..., 1)`: a failed confirmation or a row found on the second read postpones the launch and re-arms `AUTO_EXPEDITION_RETRY_ALARM`, so a racing empty room snapshot cannot start a preparation that the launch recheck silently cancels. `expedition-launch.ts` logs the contradiction when a launch is cancelled because the slot became occupied.
- Minigame priority adopts bridge solver preemption of the background `auto` session. Fork invariants stay authoritative: ICE Wall two-minute window, `autoIceWallEnabled`, 20-minute abandon lock and `waitForMinigameClose()`. Feature-inventory Parts 118-119 record the upstream v2.0.17 work renumbered from upstream Parts 101-102.

Upstream `v2` merge (2026-12-07, through v2.0.18 / v2.1.0):

- Fork identity remains authoritative: `version: 2.6.0`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`. Upstream's `build` / `bump:build` identity and separate build counter are not adopted; this merge commit increments `versionCode` by one.
- Adopt upstream's FAQ page (`nav.faq`, `docs/faq.md`, `src/ui/faq-content.ts`, `FaqPage`) and navigable overflow arrows. `WORKSPACE_PAGES` includes `faq`, and `popup.css` keeps the scroll container/arrow styles; fork `autoRefresh` and settings-driven `droneMission` visibility stay in the same nav order. The FAQ tab was later hidden from navigation (2026-12-14), with the page type retained only for persisted-view compatibility.
- Adopt independent `mercDecisionAutoEnabled` / `droneDecisionAutoEnabled` settings, Terminal Hack solver bound, minigame trace/stuck notices and helper-mode snapshot/restore. Fork invariants stay authoritative: repair-payment failures never switch auto repair or Auto Drone off, helper-mode hard lock, credit/active waits, 30-second lease retry, settled/endsAt guards and automation switches disabled only by local toggle work.
- Upstream's 35-second market/loadout page commands require outer bridge timeouts too: `V2_FETCH_MARKET`, `V2_REQUEST_MARKET_JOBS`, `V2_MARKET_OPTIONS` and `V2_LOADOUT_GET` use 40 seconds; `V2_DRONE_BUILD_REFRESH` uses 20 seconds. Do not let any command with page-side work over 15 seconds fall back to the default timeout.

Auto Daily unrendered-page recovery:

- `AutoDailyCoordinator.runExclusive()` persists `phase: 'running'` with a `nextActionAt` fallback alarm before entering the page bridge, wraps the queued run in a 150-second watchdog and always calls `scheduleNext()` afterwards. `scheduleNext()` persists its computed `nextActionAt`; do not keep the next run only in memory.
- `ChromeTabsMessagePort.send()` has a per-message timeout: 15s default, 25s daily status, 145s daily solve, 200s minigame solve and 40s hack start. Long-running commands use command-specific outer timeouts that outlive the content script's own `game.request()` timeout; a frozen renderer still rejects instead of leaving the background awaiting a `sendMessage` callback forever. Never fall back to the 15s default for a command whose page-side work can exceed 15s.
- Every content-script tab listener that returns `true` must call `sendResponse` on **both** success and failure of its inner `game.request()`. Use `.then(onFulfilled, onRejected)`, not a bare `.then()` plus `.catch()`: a rejected bridge promise otherwise leaves the listener without a reply and Chrome reports "A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received", which the background reads as a lost solver result. `V2_SOLVE_MINIGAME` replies with a structured `SOLVER_REPLY_BROKEN` error on rejection and cancels the scoped request; do not revert this to a single `.then()`.
- Game readiness and content-script `visibilitychange` call `recheckAfterReadiness()` (debounced 10s) so a page that becomes rendered again gets a prompt daily retry, matching v1's visibility/focus recovery.
- `daily-solver` gates element availability on **DOM presence only**, matching v1's `waitForEl`: `waitForPredicate()` uses a MutationObserver plus `querySelector`, and `pickActionButton()` returns a present button even when computed style is hidden. CSS display/visibility (`isStyleVisible`) is only a tie-breaker for ranking candidates, never a hard gate. A background/throttled tab can report stale computed styles, so requiring visible style or `getClientRects().length > 0` makes Auto Daily fail with `Get Signal button not found`. Do not reintroduce a visibility gate in the solver path.

Automation switch responsiveness:

- The Auto Jobs and Auto start drone expedition switches change settings only, so they are disabled **only** while their own local toggle request is in flight. A background cycle (`autoJobs?.running` / `droneStatus?.running`) and a drone view refresh (`droneBusy`) must never lock either switch; users must be able to cancel or enable immediately after opening the side panel.
- `isAutoJobsSwitchDisabled()` and `isAutoDroneSwitchDisabled()` are the single gating helpers. `useDrone` keeps `autoDroneToggleBusy` separate from `droneBusy`: the latter still guards refresh, manual run and event decision buttons. Do not route view-loading or background-running flags back into the switch disabled state.
- Background `disable()` for Auto Jobs and Auto Drone is intentionally safe during a run (settings update plus alarm clear/cancel request), so the UI guard does not need to wait for a cycle to finish.

Automation card collapse:

- Every `AutomationCard` is collapsible even when its feature switch is off. `alwaysAvailable`/`enabled` now only drive the availability style and the non-persistent header enable switch; they must never force a card body to stay expanded or hide the collapse button. Persistent-switch cards keep the enable/disable control in the header so it remains reachable while collapsed.

Auto Jobs report freshness:

- `AutoFinish.last` is persisted and restored on background startup. It must not override a newer `AutoJobsSnapshot`: `selectShownJobReport()` prefers a live Auto Finish run, then a last report only when its timestamp is at least as new as `snapshotAt`, otherwise it falls back to the current snapshot. Do not copy the persisted `last` report into the manual `jobReport` on load.

Workspace warm cache:

- The side panel paints from a persisted `WorkspaceBootstrap` before live hook refreshes. `WorkspaceBootstrapService` only projects read-only sources the background already owns (settings, cached auth status, network summary, Auto Jobs snapshot, daily cache, cached market reputations, and last-successful `loadout.view` / `inventory.view` results); it must never send game commands or re-fetch markets. A failed source keeps its last known value so a transient game-tab error cannot make the panel cold. The `loadout.view` and `inventory.view` handlers write their successful views to `LoadoutCacheStore` / `InventoryCacheStore` (`v2.loadout.cache` / `v2.inventory.cache`), restoring v1's cache-first behavior: opening a panel shows cached equipment/warehouse immediately and the mount refresh only updates it silently.
- The warm cache must **never own a timer**. `startSchedulers()` clears any legacy `v2-workspace-warm` alarm on every worker start and refreshes the snapshot from already-loaded stores instead. `system.workspaceBootstrap` returns the cached value first and triggers a fire-and-forget refresh for the next open. A periodic alarm restarts the MV3 worker, which re-runs startup automation and can switch the game endpoint while the user is in a manually started minigame.
- `system.workspaceBootstrap` is the only bridge command for this cache. The side-panel entry reads it in parallel with `getWorkspaceView()` and passes it to `useSettings`, `useNetwork`, `useJobs`, `useDaily`, `useLoadout` and `useInventory`; those hooks initialize state from the snapshot and still run their normal silent live refresh on mount. `useLoadout`/`useInventory` keep cached data visible if that refresh fails (status shows "Cached … — refresh failed") and use refs, not state, to track the cached presence so the refresh callback has no dependency on the value it sets. The toolbar `WelcomeApp` uses the same snapshot for settings/auth. Do not move storage access into UI components.
- Global minigame lock: `hasActiveMinigameLock()` is checked only at automation entry points (`AutoJobsCoordinator.ensureInfo()` and `AutoFinishCoordinator.run()`). The game records that lock only for `start.minigame` frames without a token, so plugin-driven minigames do not block themselves; an in-flight auto job is never cancelled, only new cycles/refreshes yield until `lockExpiresAt`, then resume via the normal schedule.

Decrypt loadout power:

- `get.file.analysis.decryptPower` is the **currently equipped module's power**, not the file's required power. Do not feed it back as `requiredPower` unchanged: a targeted `strategy: 'best'` loadout keeps the current hardware when its power already meets that value, which can strand a file (e.g. `.12vvsh` encryption level `[20,24]`) one step below the threshold forever. When `canDecrypt=false` after a loadout and `decryptPower > 0`, `JobExecutionService` retries `beforeDecrypt` exactly once with `requiredPower = decryptPower + 1` so a stronger plan (better hardware for the same software) is considered, then re-reads the analysis; only a still-false result becomes `DECRYPT_POWER_INSUFFICIENT`. Keep this upgrade bounded to one attempt.
- `pickDownloadFile()` chooses the downloaded file to decrypt: among same-base-name candidates it prefers a **concrete encrypted format** (e.g. `report_9351.eb54x`) over a generic encrypted container (`report_9351.enc` / `.bin`). `.enc`/`.bin` are containers, not decrypt formats; selecting a container makes `decryptFileType()` fall back to the condition's `.dat` and the job is skipped with `NO_SOFTWARE` even though the real `.eb54x` file is present with a matching module. Pass only the extension (not the full filename) to `isGenericEncryptedFileType()` — it normalizes `.enc`, not `report_9351.enc`. Keep exact file-id/type matches above this preference.

Automatic page refresh:

- The separate "Auto Refresh" tab configures `autoPageRefreshEnabled`, `autoPageRefreshIntervalMinutes` (1-1440, default 60) and `autoPageRefreshWaitWhileWorking`. `AutoPageRefreshCoordinator` uses a one-shot `AUTO_PAGE_REFRESH_ALARM` at `nextRefreshAt`; after a successful `chrome.tabs.reload` it writes `lastRefreshAt` and starts the next interval.
- With "wait while working" enabled, the coordinator checks Auto Expedition, Auto Jobs/Auto Finish/job queue, Auto Daily and active minigame lock. If any are running it retries every 30 seconds for up to 10 minutes; it refreshes immediately once idle and force-refreshes when the timeout expires. Status/busy keys are exposed through `autoPageRefresh.status`.
- The new feature is part of Helper Mode's saved/disabled automation snapshot. State is persisted in `AutoPageRefreshStateStore`; bridge/UI never call Chrome APIs directly.
- `AutoRefreshPage` uses the same collapsible `GameSection` card as the other tabs (instead of a bare `v2-card`); its expanded state is persisted under the `auto-refresh` key in `settings.panelOpenState` and defaults to open.

Complete-unknown claim recovery:

- A fresh market row with `alreadyTaken && canComplete` is positive evidence that an unconfirmed `Complete` did not grant the reward. `JobStateReconciler` may release that exact-reset barrier once and transition to `ready-to-claim` with `completeRecoveryAttemptedAt`; Auto Finish then claims it through the normal claim-only path. Claim-only jobs are sorted first each run, matching v1's "claim rewards first" behavior.
- Since the upstream v2.0.8 merge, the reconciler's decision is time-gated: `taken-claimable` only becomes `recoverable` (`reason: 'remote-claimable-recovery'`) after the record's `updatedAt` is at least `CLAIMABLE_RECOVERY_COOLDOWN_MS` (15 minutes) old. The decision function receives both the full `recoveryRecord` and the `allowClaimableRecovery` boolean; `recoveryRecord` is retained as contract surface but does not gate the decision, so a cooled-down record may be retried again after a later failed recovery.
- The execution path keeps the fork's safety: `releaseClaimRecoveryBarrier()` uses `MarketCompletionStorePort.releaseUnconfirmed()` with an exact `expectedStoredResetAt` CAS; null/unknown-reset and identity-less sidecar barriers are never auto-released. `completionFailures` is incremented on release failure, `completeRecoveryAttemptedAt` is written on success, and `restoreClaimRecoveryBarrier()` re-arms the barrier if the state write fails.
- The same exact-reset barrier release also applies when a **non-uncertain** record (for example `failed`) is reconciled to `ready-to-claim` by a `taken-claimable` row. Without it, the UI showed "ready to claim" while the sidecar still blocked the next claim-only run. The barrier is probed only when this market/job actually has one; a mismatch (including identity-less `unknown`) downgrades the decision to `pending` and leaves the local status untouched. No `completeRecoveryAttemptedAt` is written for this path.
- Transient `Complete` failures (`market-not-reachable`, rate limit, busy) retry through `completeWithTransientRetry()`: the retry refreshes the job row and calls `beforeComplete(job, { force: true })`. `JobRouting.setEndpointIfNeeded()` then uses a live `snapshots.get(true)` and re-applies `setEndpoint` instead of trusting a cached endpoint match; `complete()` still invokes the hook exactly once per attempt. This restores v1's forced `stepSetEndpoint()` behavior without duplicating Complete requests.
- `JobStateRecord.completeRecoveryAttemptedAt` and `MarketCompletionStorePort.releaseUnconfirmed()` remain the contract surface. Do not weaken the expected-reset CAS check or allow null-reset auto-release.

Collapsible card/panel state persistence:

- All collapsible UI cards and sub-sections must remember their expanded/collapsed state across side-panel restarts. The single source of truth is `settings.panelOpenState` (`Record<string, boolean>`), persisted via `settings.update`; there is no separate UI-state store. `useSettings.panelOpen` / `updatePanelOpen(key, open)` is the only UI access path — components receive `expanded` + `onOpenChange` (or `panelOpen` + `updatePanelOpen` for `<details>`) via props and never touch Chrome APIs.
- `updatePanelOpen` must compute the next state synchronously from a `panelOpenRef` (initialized from persisted settings) and call `portal.updateSettings` **outside** any `setState` updater. Putting the write inside a `setState((current) => ...)` callback loses writes when Preact batches/skips the updater, which is why rapid toggles on multiple automation cards failed to persist.
- `useSettings` hydrates `panelOpen` from the first available settings object tracked by `hydratedSettingsRef`, not a one-shot boolean flag. Optimistic `setSettings` and the persisted response are marked hydrated so an async settings load cannot overwrite a user's collapse choice with defaults. Native `<details onToggle>` handlers only persist when the real `open` value differs from the effective persisted value, so programmatic `open` changes do not write defaults back.
- Shared collapsibles (`GameSection`, `AutomationCard`, `InfoPanel`) use the controlled/uncontrolled pattern `expanded ?? internalOpen`: pass a `panelOpen[key]` value to persist, or omit it to keep local state. Use stable `page.area` keys (e.g. `overview.timer.daily`, `drone-mission.step.3`, `valuable-seller.status`); for dynamic items use a business id, never an array index.
- `DroneMissionPage` step cards only auto-expand the current step while no persisted choice exists (`expanded === undefined`); an explicit saved choice is never overridden by incoming WS data.
- `AutomationCard` with `persistentSwitch` only auto-expands on an `enabled` transition while uncontrolled (`expanded === undefined`). Controlled cards must not call `onOpenChange(true)` when settings finish loading: the initial `false → true` enable would otherwise overwrite the persisted collapsed choice and mark panel state initialized before it is read. An explicit click on the enable switch still expands the card via its own `setOpen(true)`.
- `AutoJobsCard` keeps the market job list plus its action buttons and Auto Finish status inside a collapsible `<details>` under the `auto-jobs.job-list` key (default open). The separate `auto-jobs.status` and `auto-complete` details remain independent keys.

## Definition of done

- typecheck passes
- tests pass
- lint passes
- build passes
- behavior parity is checked for any replaced feature
- docs/ADR updated for cross-cutting changes
- `AGENTS.md` and affected `docs/` files updated (see Documentation sync rule)
