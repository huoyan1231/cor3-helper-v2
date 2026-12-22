# COR3 Helper 2.0 — v1 Feature Inventory & Technical Debt Report

- **Repository:** `/mnt/x/Software/cor3-helper`
- **Scope:** v1 (git history, behavior oracle) vs v2 (`src/`, branch `v2`)
- **Method:** static source review of popup, content scripts, MAIN-world hooks, background scheduler, bridge contracts, tests, build/release config, and architecture docs
- **Status legend for v1 → v2:** `Implemented` = equivalent user capability exists; `Partial` = core exists but visible scope/behavior differs; `Missing` = no counterpart found; `Unknown` = cannot confirm without runtime QA
- **Caveat:** this is not a runtime parity sign-off. The 2.0 release line is complete; the displayed version is now the plain `<version>` (no `-salta` suffix, no local build counter), while release tags and artifact names still use `<version>-salta`. Historical sections retain their original development labels.
- **Last verified:** 2026-12-22 against `2.7.0` after removing the Actions npm cache source (Part 149); previous: 2026-12-21 release bump; earlier: 2026-12-21 full-mode automation-state toggle (Part 148); earlier: compact notification mode and 300% scaling (Part 147); earlier: in-page notification overlay (Part 146); earlier: persisted equipment/card collapse state (Part 145); earlier: duplicate warehouse item list removal (Part 144); earlier: 2026-12-17 release bump; still earlier: 2026-12-17 external Simple Decrypt solver (Part 143); earlier: disabled automation cards collapse (Part 142); still earlier: selective upstream/v2 merge (Part 141); earlier: 2026-12-14 release bump (no code changes after Part 140 verification); before that: 2026-12-14 against `2.6.4` after setting the Auto Jobs market TTL to ten minutes (Part 140); earlier: 2026-12-14 navigation tab removal (Part 139); historical: 2026-12-07 against `2.6.0` after merging upstream/v2 through v2.0.17 (Parts 118-119 append upstream claim-after-decrypt routing/retry, live/terminal expedition classification and minigame solver priority, renumbered from upstream Parts 101-102 to avoid colliding with fork history; fork sidecar CAS barrier, `endsAt` stale-row guard, settled-row hiding, credit/active waits and 30-second lease retry remain authoritative; Part 120 hardens Auto Daily against unrendered pages; Part 121 keeps Auto Jobs / Auto Drone setting switches usable during background runs and view refreshes; Part 122 restores long-running bridge command timeouts so Auto Jobs no longer stops after one minigame; Part 123 merges upstream/v2 through v2.0.18/v2.1.0, adding FAQ navigation, independent decision switches and bounded solver work while preserving fork identity and automation invariants; Part 124 adds a Firefox 121+ build target and GitHub Release XPI artifact; Part 125 fixes AMO submission errors and static warnings; Part 126 merges upstream Community/Branch registry while preserving fork navigation, version identity and Firefox build; Part 127 adds signed GitHub self-hosted Firefox updates; Part 128 replaces the reserved Firefox Add-on ID; Part 129 adds an opt-in latest-commit source for manual releases; Part 130 removes the CI and Community Registry workflows; Part 131 makes Firefox AMO submission non-blocking and drops self-hosted Firefox updates; Part 132 adds an opt-in skip for manual AMO submissions; Part 133 restores v1 DOM-presence daily solving so Auto Daily works in background tabs; Part 134 restores signed Firefox XPI publishing and the self-hosted update manifest; Part 135 guarantees minigame tab replies on bridge rejection; Part 136 prefers concrete encrypted downloads over generic containers; Part 137 selectively absorbs three upstream bug fixes without the upstream rename/new-feature chain; Part 138 restores v1-style cache-first loadout and warehouse views) (Parts 114-116 append warehouse expansion auto-renew/tier rules, expedition decision latency and ICE Wall interruption fixes, renumbered from upstream Parts 98-100 to avoid colliding with fork history; the fork keeps its manual purchase fallback, shared `StashExpansionPanel`, credit-floor/active-slot waits and 30-second lease retry while adopting upstream lease release and decision nudges; Part 117 removes the repair-payment auto-disable path) (Parts 108-113 append the merged upstream loadout maximize, Terminal Hack recovery, 24-hour timestamps, release-notes UI, drone pending-decision and Auto Expedition pause work, renumbered from upstream Parts 92-97 to avoid colliding with fork history; fork `update.json`/`versionCode` update detection, credit-floor wait and active-slot retry semantics remain authoritative; Parts 106-107 retain the fork retry-liveness and game-tab discovery fixes) (Part 96 records the unified maintenance panel; Parts 97-98 record the 3-hour credit wait and the auto-expedition unblock fixes; Part 99 records the Overview-driven credit recheck; Part 100 records the socket-ready drone-build recheck; Part 101 records the expired-expedition launch guard; Parts 102-105 append the merged upstream v2.0.13/v2.0.14 fixes — terminal rewards, slot wait, opened-row dedupe, Data Upload preflight and drone/expedition history — renumbered from the original upstream Parts 88-91 to avoid colliding with fork history) (Part 95 records the second fork merge) (Part 47 records the v2.3.x drone-tab work; Part 49 records the v2.4.0 inventory bulk-sell addition; Part 50 records the tracker tab-switch fix; Part 51 records the per-item quantity modal; Part 52 records the mission-surplus sale; Part 53 records the full-test bug-fix pass; Part 54 records the versionCode-based update detection restore; Parts 55-62 record the fork's maintenance, config, cache-loading and UI fixes; Parts 74-77 cover the ordered force-maintenance catalog, run-state liveness, event-driven speedup and the retired veterans dropdown option; Parts 78-79 record the merged upstream v2.0.9/v2.0.10 loadout, preflight and requirement-mode work, renumbered to avoid the original Part 71/72 collision with fork history; Parts 80-94 append the merged upstream v2.0.10-v2.0.13 history (valuable maintenance, draggable panels, expedition easter egg, toolbar window menu, Founders Portal link, unreachable job target, retained debug logs, stuck minigame recovery and credit alignment), renumbered from the original upstream Parts 73-87 to avoid colliding with fork history; older Parts keep their original version labels)
- **Current verification:** `npm run typecheck`, `npm run lint`, `npm test` (176 files / 1533 tests) and `npm run build` all pass.

## Current completion snapshot (`2.6.0`)

| Metric | Value |
|---|---|
| TypeScript/TSX source files | 557 (including 167 test files) |
| Files under `src/` | 563 (vendored JavaScript is limited to `src/libs/`) |
| v1 parity rows with a status | 147 |
| Implemented / improved | 89 |
| Partial | 37 |
| Missing | 20 |
| Replaced by a different v2 surface | 1 |
| v2-only additions | 14 |

In percentage terms, about 61% of parity rows are implemented/improved, 25% partial and 14% missing (rounded).

Reading the numbers:

- The **automation core** (Auto Jobs/Auto Finish/Auto Jobs scheduling, loadout, Auto Expedition, Auto Drone, Auto Mail, Auto Daily, Valuable Seller) exists and is wired end to end.
- Most **Partial** rows are narrower UI scope (per-market refresh, market lot tables, debug-console filters, timers), not missing automation.
- Most **Missing** rows are v1 presentation/polish features: 10-theme system, pinned timers, market item INFO popup, Valuable Seller result tables, game-version notices and settings sync.
- The remaining engineering risk is concentrated in **H4** (static catalog artifact), **H10** (background/content/portal and UI tests), **M7** (unused settings) and **O-016** (settings sync). Part 6 records the loadout/decryption fixes; Part 7 records the dev.230 hardening pass; Part 8 records the dev.231 release pipeline.
- **Update check (current):** reads a single `update.json` from `raw.githubusercontent.com/huoyan1231/cor3-helper-v2/refs/heads/v2` and compares `versionCode` integers — an update is available only when the remote code is strictly greater than the injected local `__COR3_VERSION_CODE__`. `versionName` is display-only. `bump.mjs` mirrors the bumped `versionName` and `versionCode` into `update.json` in the same commit, so the remote baseline tracks releases while ordinary post-release commits (which only raise the local counter) never create a false prompt. The only update-related host permission is that raw path. See Parts 44, 48 and 54.

---

# Part 1 — v1 User-Facing Feature Inventory

## 1. Popup Shell, Header, Localization, Theme

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Brand header (logo + COR3 Helper) | `src/html/popup.html` header row | **Implemented** | `src/ui/components/BrandHeader.tsx`; adds `SaltA Fork` subtitle |
| Pop-out window (v1: 360×700 Chrome popup) | `#popOutBtn`, `src/popup/panel-controls.js` | **Implemented** | `ChromePopupPortal.openWindow()` opens `sidepanel.html?mode=window` as a 430×800 popup, focuses an existing one, and is exposed in `WelcomeApp.tsx` and the side-panel header. Wide multi-column layout is still not implemented |
| Open as side panel | `#sidePanelBtn`, `src/popup/panel-controls.js` | **Implemented** | `WelcomeApp.tsx` → `portal.openSidePanel()` |
| Refresh All (daily → markets → expeditions → inbox → mercenaries → archive → loadout) | `#refreshAllBtn`, `src/popup/refresh-all.js` | **Missing** | Only “Refresh all jobs” exists in `AutoJobsCard.tsx` |
| Per-section refresh (daily, each market, expeditions, archive, drone, inventory, loadout) | `src/popup/refresh-all.js`, feature modules | **Partial** | Expedition/drone refresh buttons in `AutoExpeditionCard.tsx`; inventory/loadout reload only on mount/action |
| Language selector (English / 简体中文) | `#langToggleBtn`, `#langDropdown`, `src/popup/i18n.js` | **Implemented** | Settings select; `src/ui/i18n.ts` + `i18n-messages.ts`. v2 auto-detects browser language once. v1 also has server-error translation maps (`ERROR_ZH`); v2 does not |
| Theme system (10 popup themes) | `#themeToggleBtn`, `#themeDropdown`, `src/popup/theme.js` | **Missing** | No theme setting or theme CSS in v2; single dark theme |
| Helper-Only Mode | `#helperModeToggle`, `src/popup/helper-mode.js` | **Implemented** | Enabled by default on fresh installs; hard-disables every automation, stops Auto Jobs/Auto Refresh market activity, and hides the Automation tab. The background snapshots the switches in `helperModeSaved` and restores them after typed consent. Adds a typed consent/warning modal |
| Version display (extension/web/system/patch) | `#versionInfoSection`, `src/popup/version-info.js` | **Partial** | v2 shows manifest version in Settings footer only; no game web/system/patch tracking |
| Check for Updates | `#checkUpdateBtn`, `#updateResult`, `version-info.js` | **Partial** | `src/infrastructure/update/update-checker.ts` checks `package.json` on GitHub; UI in `SettingsPage.tsx`. Extension only, no game version comparison |
| Website-updated notices | `#webVersionNotice`, `#systemVersionNotice`, `#patchVersionNotice` | **Missing** | No game-version keys or notices |
| Fork/upstream links | `src/popup/fork-config.js` | **Implemented** | `ui/app/fork-info.ts`; Settings footer Fork/Releases/Issues/Upstream |
| Footer status text | `#status`, `src/html/popup.html` | **Replaced** | Header chips `OK/OFFLINE`, `AUTH/NEEDS REFRESH`, `ENDPOINT` in `AppShell.tsx` |
| Last-updated timestamps | `src/popup/timestamps.js`, `.last-updated` DOM ids | **Missing** | No per-section timestamps; only market/snapshot ages |
| Popup/side-panel layout | `src/popup/panel-controls.js` | **Implemented** | Toolbar popup offers a launcher plus an in-popup full workspace; side panel and detached window remain optional entry points |
| Toolbar default open mode | No v1 equivalent | **Implemented (v2-only)** | Right-click the toolbar icon for a radio menu (side panel / detached window / popup / none); `toolbarOpenMode` persists the choice and icon clicks dispatch to the selected target |
| Remember workspace view | No v1 equivalent | **Implemented (v2-only)** | Active page and scroll offset persist in `v2.workspace-view` and are shared by the side panel, toolbar popup and detached window |
| Welcome launcher | v1 popup was the full UI | **Implemented (v2-only)** | `WelcomeApp.tsx`; "Use in this popup" navigates to `sidepanel.html?mode=popup` |
| Settings export/import/reset | No v1 equivalent | **Implemented (v2-only)** | `SettingsPage.tsx`; `settings.export/import/reset` in background |
| Session panel | Scattered in v1 | **Implemented (v2-only)** | Auth/endpoint/snapshot/readiness in `SettingsPage.tsx` |
| Developer mode toggle | No visible v1 toggle | **Implemented (v2-only)** | Settings; defaults on |
| Related community links | v1 only fork/upstream links | **Implemented (v2-only)** | Game, site, Discord, X, community guide |

## 2. Overview, Markets, Jobs, Auto-Job Solver

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Market panels (HOME/D4RK/SOYUZ/USOL: credits, reputation, reset, items, jobs) | `#marketsPanelSection`, `src/popup/markets.js` | **Partial** | Four job markets + reputation UI; market lots are mapped but not rendered |
| Collapsible market panels | `market-toggles.js` | **Implemented** | Market tabs + collapsible lists via `JobMarketList.tsx` |
| Market items list + INFO popup | `renderMarketInto`, `showMarketInfoPopup` | **Missing** | No lot list or item-detail modal |
| Market jobs list (status/server/reward/penalty) | `markets.js` | **Partial** | `JobMarketList.tsx` shows status/server/reward/reputation. v2 sorts by status then name; v1 sorted by server. Normal rows omit deposit/penalty |
| Market reputation/credits | `markets.js` | **Partial** | Progress page shows all four reputations; Overview shows home credits only |
| Market availability warnings (blocker server/maintenance) | `render*Market` in `markets.js` | **Partial** | Error text + maintenance list; no per-market blocker banner |
| Per-market refresh | `#refresh*MarketBtn` | **Partial** | Only global “Refresh all jobs” |
| Per-market failed-job cleanup | `#cleanup*MarketBtn` | **Partial** | Only global auto-submit, no per-market manual cleanup |
| Submit failed/expired jobs | v1 manual per-market cleanup | **Partial / improved** | `autoDismissFailedJobsEnabled`, toggle + background cleanup; v2 submits game-reported failed/expired jobs automatically |
| Auto Update Markets | `#autoUpdateMarketsToggle`, `src/content/auto-update-markets.js` | **Partial** | No setting; Auto Jobs scheduler refreshes at interval/reset |
| Auto-refresh jobs at reset | `#autoRefresh*`, `src/content/auto-refresh.js`, pinned timers | **Partial** | Global scheduler only; no per-market Auto checkbox |
| Pinned timers (daily/markets/expedition/drone) | `#pinnedTimersSection`, `pinned-timers.js` | **Missing** | Overview has unpinnable timers; no `pinnedTimers` setting |
| Auto Job Solver UI toggle | `#autoJobSolverToggle` | **Implemented with difference** | Auto Jobs card always rendered; Helper Mode hides the tab |
| Job market tabs | `#autoJobsTabHome` etc. | **Implemented** | `JobMarketList.tsx` |
| Job type filters (9 types, per-market, select all) | `autoJobsSelectedTypes`, `auto-job-solver-ui.js` | **Partial** | Global `autoCompleteJobTypes` checkboxes + per-job manual selection; no per-market type matrix |
| Start/stop selected jobs, progress, cancellation | `#autoJobsStartBtn` | **Implemented** | `AutoJobsCard.tsx`, `application/auto-job/queue.ts` |
| Auto Finish All Jobs (reset scheduling, retries, maintenance-aware) | `#autoFinishAllJobsToggle`, `src/background/auto-finish-jobs.js` | **Implemented** | `runAutoFinish`, `scheduleNextAutoJobsRefresh`, retry/deferred logic |
| Debug console (Jobs + Logs tabs, copy all) | `#autoJobsDebugConsole`, `#copyAllLogsBtn` | **Partial** | Merged “Status and report” + debug console; no separate job table |
| Job history / locks | `autoJobsTracker`, `autoJobsLockedJobs` | **Implemented** | Persisted history store + locks; history is shown under Extension Status on the Overview page |
| 9 supported job types | `src/auto-job-solver/solvers.js` | **Implemented** | `domains/jobs/model.ts`, `execution-service.ts` |
| Path-through/maintenance/auto loadout | `steps.js`, `helpers.js`, `shared/loadout-resolver.js` | **Implemented with caveat** | Dynamic routing + capability preflight. File Decryption takes the job first, routes/accesses the target, then applies a targeted DECRYPT plan before decrypting; a known file type never falls back to unrelated DECRYPT software. Job ordering differs (live route length vs v1 furthest-first table) |
| Overview activity/credits/market summary/timers | No single v1 panel | **Implemented (v2-only)** | `OverviewPage.tsx` |
| Progress page (network + market reputation) | No v1 page | **Implemented (v2-only)** | `ProgressPage.tsx` |

## 3. Expeditions / Mercenaries

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Mercenaries / Drone mode tabs | `#expModeTabs` | **Implemented** | `AutoExpeditionCard.tsx` |
| Active expedition cards (location/status/merc/cost/risk/insurance/timer/pin/reward container) | `#expeditionInfoContainer`, `expeditions.js` | **Partial** | Location/merc/status/ETA/cost/risk; missing insurance, elite badge, reward-container preview, pin |
| Archived expeditions (outcome/faction/loot images/time) | `archived-expeditions.js` | **Partial** | Ready/archived merged into active list; no dedicated archive or loot detail |
| Mercenary Auto Expedition (select/launch/pay/claim) | `#autoSendMercenaryToggle`, `content/auto-send.js`, `ws-relay.js` | **Implemented** | `AutoExpeditionCard.tsx`, `runAutoExpedition`, `ExpeditionService` |
| Auto-select mercenary | `ws-relay.js` | **Implemented with differences** | Configurable mode/order; default `core, usol, usol-elite` vs v1 elite→USOL→CORE |
| Insurance | `#mercInsuranceToggle` | **Implemented** | `mercInsuranceEnabled` |
| Maximum mercenary price | No v1 UI | **Implemented (v2-only)** | `mercMaxPriceEnabled/mercMaxPrice` |
| Minimum credits / stop below | No v1 UI | **Implemented (v2-only)** | `mercMinCreditsEnabled/mercMinCredits` |
| Mercenary market order | Fixed v1 policy | **Implemented (v2-only configurable)** | `mercMarketOrder` |
| In-mission decisions | v1 always aggressive | **Implemented with difference** | Policy select, default **off** |
| Preparation flow | v1 ~10 s wait | **Implemented with difference** | Explicit 30 s preparation + cancel |
| Payout / open reward container | `open.container` | **Implemented** | `ExpeditionService.payout` |
| Rewards to mailbox | `mail.js` | **Implemented** | Payout → `runAutoMail()`; see mailbox scope caveat |
| Mercenary warnings/pause reasons | `#mercWarning` | **Partial** | Last-run/error text; no full pause taxonomy banner |
| Expedition location/goal | v1 hardcoded names | **Implemented with difference** | Static ID profiles in `domains/expeditions/profiles.ts`, read-only UI |

## 4. Personal Drone

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Drone status card (durability/battery/repair/destroyed/ETA) | `#personalDroneContainer`, `drone.js` | **Implemented** | `AutoExpeditionCard.tsx` bars/countdowns |
| Active drone mission | `#droneActiveContainer` | **Partial** | Location/mission/risk/battery/duration; no pin |
| Archived drone missions + loot | `#droneArchivedContainer` | **Partial** | Archived IDs mapped; not rendered |
| Auto drone expedition | `#autoDroneToggle`, `content/drone.js` | **Implemented** | `application/drone/auto.ts`, `runAutoDrone`; fixed target |
| Auto repair | v1 fixed threshold | **Implemented with config** | `droneRepairEnabled`, threshold, repair-on-charge |
| Repair while charging | v1 implicit | **Implemented (v2-only setting)** | `droneRepairOnCharge` |
| Drone decision policy | v1 always aggressive | **Implemented with difference** | Policy select, default **off** |
| Rewards to mailbox | `COR3_CHECK_MAIL` source `DRONE_MISSION` | **Partial** | Auto-mail runs on completion, but `droneAutoSendEnabled` is displayed and not consumed |
| Rate-limit/busy retry | v1 20/40/60 s + 3-strike disable | **Partial** | One 60 s retry; no 3-strike policy |
| Pin drone mission timer | `.pin-exp-btn` | **Missing** | No pinning |

## 5. Daily Ops / Daily Rewards / Auto Daily

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Daily Ops panel (next task/claimed/streak/difficulty/bonus/refresh/pin) | `#dailyOpsAutomationPanel`, `daily-ops.js` | **Partial** | Claimed/streak/bonus/next task; no difficulty, refresh, or pin |
| Auto Daily Hacking (open/start/solve/close/retry/lock) | `#autoDailyHackToggle`, `daily-hack-solver.js` | **Implemented** | `main-world/daily-solver.ts`, background `runAutoDailyHack` |
| Daily scheduling / next check / retry | `dailyHackNextCheckAt` | **Implemented** | `AutoDailyCard.tsx`, `application/daily-ops/schedule.ts` |
| Daily diagnostics log (copy/clear) | `#dailyHackDiagDetails`, `#copyDailyHackDiagBtn` | **Partial** | Merged debug logs; no daily-specific clear/copy |
| Daily rewards / streak bonus | `dailyRewardsData` | **Implemented** | Mapped + shown |
| Run daily hack once | No v1 UI | **Implemented (v2-only)** | “Run once” |

## 6. Inventory

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Inventory view (grouped/rarity/images/tags/quantity) | `#inventoryPanelSection`, `inventory.js` | **Implemented** | `InventoryPage.tsx` |
| Duplicate merging / ×N | `inventory.js` | **Implemented** | `groupItems()` |
| Capacity / total value | `#spaceInfo`, `#totalValue` | **Implemented** | Summary row |
| Text filter | No v1 filter | **Implemented (v2-only)** | Filter input |
| Batch sell (rarity/tag/count/value/confirm) | `#invBatch*`, `inventory-batch.js` | **Implemented with restrictions** | v2 only exposes COMMON/RARE and protects >RARE/craftable |
| Tier/tag safety rules | v1 allowed selected tier | **Partial / safer** | v2 always protects >RARE and craftable single sell |
| Single-item sell | `.sell-btn` | **Implemented with restrictions** | Overlay sell; no second-click confirmation; protection rules |
| Item INFO popup | `.inv-info-btn` | **Missing** | No item-detail modal |
| Smart/Compact warehouse sort | `#invSort*`, `src/content/stash-sort.js` | **Implemented** | `application/inventory/sorter.ts`; two-click confirmation, progress and final summary |
| Sorting-table handling | `stashSorting`, `stashSortProgress` | **Implemented** | Warn/disable + auto-mail pause |
| Stash expansion timer/grace/extend | `#specialistTimerInfo`, `purchaseSpecialist` | **Implemented** | Inventory/Overview expansion panels show remaining time, grace window, tier-gated purchase, manual renew and auto-renew |
| Mailbox auto-collect control | No v1 popup control | **Implemented (v2-only UI)** | `InventoryPage.tsx` switch |
| Last updated | `#inventoryLastUpdated` | **Missing** | No timestamp |

## 7. Loadout

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Hardware viewer (CPU/GPU/RAM/PSU specs) | `#loadoutHwContainer`, `loadout.js` | **Implemented** | `LoadoutPage.tsx` |
| Hardware replacement search + equip | `loadout.js` | **Implemented** | Change modal |
| Software list (installed/owned/power/consumption/targets) | `#loadoutSwContainer` | **Implemented** | `LoadoutPage.tsx` |
| Software filters (All/Hack/Decrypt/Search/View/Load + search) | `#loadoutSwSort`, `#loadoutSwSearch` | **Partial** | No View/Load filters |
| Install/uninstall software | `.loadout-sw-install-btn` | **Implemented** | INSTALL/UNINSTALL |
| System overview (supply/demand, bootable) | `#loadoutOverviewContainer` | **Implemented** | System Summary |
| Recommended/weakest loadout | No v1 popup UI | **Implemented (v2-only)** | Apply optimized/weakest |
| Power/target selectors | No v1 popup UI | **Implemented (v2-only)** | Ability/target/power |
| Copy loadout | No v1 UI | **Implemented (v2-only)** | Copy button |
| Loadout error/refresh/last updated | `#loadoutError`, `#refreshLoadoutBtn`, `#loadoutLastUpdated` | **Partial** | Feedback line; no explicit refresh/last-updated |

## 8. Mailbox

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Auto-claim expedition/drone mail (serial `claim.all`, retries, `claim.item` fallback, stash-full queue) | `src/content/mail.js` | **Implemented with important difference** | `MailService` + placement fallback. **v2 `claimPending()` claims every pending message, not only `EXPEDITION`/`DRONE_MISSION`** |
| Source tracking | `_sourceById`, `_watched`, `_seenSources` | **Partial** | `ChromeStorageMailSourceTracker` exists and is used by `claimForSource`; auto-collect does not filter sources |
| `claim.all` → `claim.item` fallback | `tryItemFallback`, `planAttachmentPlacements` | **Implemented** | `MailService.tryFallback`, `placement.ts` |
| Stash-full handling | `isCapacityError`, `handleClaimFailure` | **Implemented / improved UI** | Capacity detection + retry alarm + “stash full” status |
| Pause auto-claim while sorting | `stashSorting`, gameplay check | **Implemented** | Background `inventorySorting` check |
| Manual mailbox claim | No v1 UI | **Implemented (v2-only)** | Inventory exposes “Claim mailbox now”; portal calls `claimPendingMail` |
| Mail warning/status | `mailWarning` (not rendered in v1 popup) | **Implemented (v2-only UI)** | Result/error/stash-full line |

## 9. Valuable Seller

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Enable/show Valuable Seller UI | `#autoValuableSellerToggle` | **Missing** | Card always visible |
| Search all servers (furthest-first, strongest SEARCH loadout, download) | `#valuableSearchBtn`, `auto-valuable-seller/*` | **Implemented** | `ValuableSellerCard.tsx`, `application/valuable/seller.ts` |
| Download only valuable files/logs | `filterValuableFiles/Logs` | **Implemented** | `domains/valuable/model.ts` |
| Sell to markets (USOL → SOYUZ → D4RK → HOME) | `MARKET_SELL_ORDER` | **Implemented** | `valuableMarkets()` reversed market list |
| Select servers/downloads before selling | `#valuableTabServers`, `#valuableTabDownloads` | **Missing** | Sells all downloaded valuables |
| Server results table | `renderValuableServers` | **Missing** | No table |
| Download results table | `renderValuableDownloads` | **Missing** | No table |
| Maintenance tab + “Force selected” | `#valuableTabMaintenance` | **Missing** | No maintenance/force UI |
| Search/sell start-stop/progress | `#valuableSellerBtn` | **Implemented with difference** | Status/report only, no detailed tables |
| Valuable debug console | `#valuableDebugConsole` | **Partial** | Merged automation debug; no per-feature toggle |

## 10. Specialists, Pinned Timers, Notifications, QoL

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Specialist / stash expansion timer (expiry/grace/loss/extend) | `#specialistTimerInfo`, `inventory.js` | **Implemented** | Inventory/Overview expansion panels show remaining time, grace window, tier-gated purchase, manual renew and auto-renew |
| Purchase/extend specialist | `#stashExtendBtn` | **Implemented** | Inventory expansion panel shows active remaining time, tier-gated purchase and grace-only renew |
| Pinned timers panel | `#pinnedTimersSection` | **Missing** | No pin state/component |
| Auto-refresh next to pinned timer | `.pinned-auto-refresh` | **Partial** | Global scheduler; no per-market toggle |
| Move in-game notifications left | `#moveNotificationsToggle` | **Implemented** | `moveNotificationsLeft` setting applied by `src/contexts/content/qol.ts` |
| Disable desktop glitch/wave background | `#disableBackgroundToggle` | **Implemented** | `disableBackground` setting applied by `src/contexts/content/qol.ts` |
| Disable network fog videos | `#disableNetworkFogToggle` | **Implemented** | `disableNetworkFog` setting applied by `src/contexts/content/qol.ts` |
| Info panel visibility toggle | `#marketsPanelToggle` | **Missing** | Per-card open state only |
| Anti-AFK clicker | `ensureAntiAfkEnabled`, `content-early/message-listener.js` | **Implemented** | `antiAfkEnabled` setting; content QoL clicks the desktop every three minutes |
| SAI special-file highlight and value badges | External userscript `highlighter.ts` | **Implemented** | `saiFileHighlightEnabled`; `src/contexts/content/sai-highlighter.ts` uses the original userscript palette (user blue, system red, job yellow, marked valuable teal, price/tags orange, other magenta) and shows credit value, detection rate and tags. Toggle and colour legend: Game → Assist tools |
| Secret Link/Server Finder | `#secretFinderToggle`, `content-early/network-discovery.js` | **Partial** | Manual Discover 4 IPs in Developer page; no auto toggle/log |
| Startup/background market updates | `content-early/initial-fetch.js` | **Implemented** | Snapshot/market sync + Auto Jobs alarms |

## 11. Logging, Debug, DevTools, Standalone Tools

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Per-feature debug consoles (Auto Jobs, Valuable) | `#autoJobsDebugConsole`, `#valuableDebugConsole` | **Partial** | Merged `AutomationDebugCard` / `DebugConsole` |
| Error log store (source/message/stack, max 200) | `src/libs/errors.js`, `cor3_errors` | **Implemented** | Structured logger + run log store |
| Page/extension console capture | `src/libs/console-logger.js`, DevTools categories | **Partial** | Merged DevTools logs; no separate categories |
| DevTools WS Inspector (filters/tree/search/pagination/resizable) | `src/html/devtools-panel.html`, `src/devtools-panel/*` | **Partial** | Basic diagnostics/logs/bridge/WS/storage; missing advanced inspector |
| DevTools export JSON/MD | `#btnExportJson`, `#btnExportMd` | **Implemented** | `DevToolsPanel.tsx` exports JSON and Markdown |
| DevTools clear per category | `#btnClear` | **Implemented** | Per-category clear for logs, bridge requests and WS frames |
| DevTools send WS message | `#sendInput`, `#btnSend` | **Implemented** | Frame input + `Send WS` action |
| Offline log viewer | `src/html/devtools-log-viewer.html` | **Implemented** | `src/contexts/devtools/log-viewer.tsx` renders saved logs without a live page |
| IndexedDB retention / 24 h cleanup | `src/libs/ws-messages.js` | **Partial** | In-memory/session logs; no 24 h purge |
| Standalone minigame solvers (ConfigHack/Simple/ICE Wall/Daily) | `src/standalone/*` | **Implemented** | `main-world/minigame-solver.ts`, `ice-wall-solver.ts`, `daily-solver.ts` |
| Solver status lines | `#iceWallSolverStatusLine`, `#simpleDecryptSolverStatusLine` | **Partial** | Switches only |
| WS interceptor | `src/content-early/ws-proxy.js` | **Implemented** | `game-socket-hub.ts`, MAIN-world script |
| Hidden Dev TCs section | `src/popup/dev-tcs.js` (unreachable) | **Missing / non-visible** | No counterpart |
| Developer page diagnostics | v1 console helpers/DevTools | **Implemented (v2-only)** | `DeveloperPage.tsx`, DevTools panel |

## 12. Version, Updates, Settings Persistence

| Feature | v1 entry points | v2 status | v2 evidence / notes |
|---|---|---|---|
| Settings persistence | `chrome.storage.sync` + local data | **Implemented** | `SettingsRepository` + `chrome.storage.local` |
| Settings sync across profiles | `chrome.storage.sync` | **Missing** | local only; export/import is the migration path |
| Settings backup/reset | No v1 UI | **Implemented (v2-only)** | Settings page |
| Extension update check | `#checkUpdateBtn`, `version-info.js` | **Partial** | GitHub `package.json`, extension only |
| Game version tracking (web/system/patch) | `webVersion`, `systemVersion`, `patchVersion` | **Missing** | No keys/UI |
| Bearer token handling | v1 persisted `bearerToken` in local | **Improved / different** | In-memory session; no persistence |
| Cache + real-time updates | v1 storage + WS listeners | **Implemented** | v2 caches + storage/event subscriptions |
| Version/update footer links | `version-info.js`, `fork-config.js` | **Implemented** | Settings footer |

## 13. v2-Only Additions

| Feature | v2 evidence | Notes |
|---|---|---|
| Extension activity/credits panel | `OverviewPage.tsx` | Activity, progress, home credits |
| Overview market summary + next refresh | `OverviewPage.tsx` | Per-market jobs/skipped/failed |
| Network overview / reputation page | `ProgressPage.tsx` | Server/connection counts, four reputations |
| Recommended/weakest loadout + copy | `LoadoutPage.tsx` | v1 only manual equip |
| Settings export/import/reset | `SettingsPage.tsx` | v1 had no backup path |
| Helper Mode consent modal | `SettingsPage.tsx`, `WelcomeApp.tsx` | Typed localized phrase |
| Developer tab | `DeveloperPage.tsx` | Runtime/network/diagnostics/debug |
| DevTools bridge/WS/storage inspection | `ui/devtools/DevToolsPanel.tsx` | New diagnostics surface |
| Related community links | `fork-info.ts` | Game/site/Discord/X/guide |
| Configurable mercenary price/min credits/order/selection | `AutoExpeditionCard.tsx` | v1 fixed policy |
| Configurable drone repair/decision policy | `AutoExpeditionCard.tsx` | v1 fixed thresholds/aggressive |
| Per-job manual selection + cancellation progress | `JobMarketList.tsx`, `AutoJobsCard.tsx` | v1 used market/type checkboxes |
| Auto submit failed/expired jobs | `AutoJobsCard.tsx`, `dismiss.ts` | v1 only manual per-market cleanup |

## 14. Major Parity Gaps and Behavioral Differences

### Missing v1 user features

1. Global Refresh All and most per-section refresh buttons.
2. Theme system (10 themes).
3. Multi-column popup layout for wide detached windows (the pop-out window itself is implemented).
4. Pinned timers and per-market auto-refresh-on-zero.
5. Market items list and item INFO popup.
6. Per-market failed-job cleanup and per-market job-type filters.
7. Valuable Seller server/download selection tables and Maintenance / Force selected.
8. Game version tracking / website-updated notices.
9. Settings sync across Chrome profiles.
10. DevTools advanced tree/search/pagination inspector (export, clear, send-WS and offline viewer are implemented).
11. Per-solver status lines and daily-hack diagnostic copy/clear.
12. Hidden Dev TCs / reachability tool (already unreachable in v1 source).

### Behavioral differences to review

1. **Helper Mode:** both restore previous automation values; v2 requires typed consent and uses a `helperModeSaved` snapshot.
2. **Decision policies:** v1 always aggressive; v2 defaults merc/drone decisions to off.
3. **Mailbox scope:** v1 claims only `EXPEDITION`/`DRONE_MISSION` mail and only when the matching automation is enabled; v2 `claimPending()` claims all pending messages.
4. **Batch selling:** v1 allows COMMON/RARE/SUPERRARE/EPIC; v2 exposes COMMON/RARE and protects >RARE/craftable.
5. **Inventory sorting:** both require confirmation; v2 reports a final summary and pauses mailbox auto-claim.
6. **Mercenary order:** v1 elite→USOL→CORE; v2 default `core, usol, usol-elite`.
7. **Settings storage:** v1 sync; v2 local only.
8. **Drone reward toggle:** `droneAutoSendEnabled` is displayed/persisted but not consumed by `DroneAutoService`.
9. **Drone retries:** v2 has one 60 s retry; v1 had 20/40/60 s and 3-strike disable.
10. **Market labels/credits:** v1 dynamic names and per-market credits; v2 static labels and home credits.
11. **Job ordering:** v2 uses live route length; v1 used a hardcoded furthest-first priority table.

### Uncertain / needs runtime QA

- Whether v2’s “claim all pending mail” is intentional.
- Whether `droneAutoSendEnabled` should gate mailbox claims.
- Whether route-length-based job ordering is an intended replacement for v1’s priority table.
- DevTools/log retention/parity.

## Appendix A — Settings/Storage Keys

**v1 `chrome.storage.sync`:** `selectedTheme`, `uiLang`, `helperMode`, `oldValues`, `pinnedTimers`, `autoRefresh`, `autoJobSolverEnabled`, `autoJobsSelectedTypes`, `autoJobsDebugConsoleEnabled`, `autoFinishAllJobsEnabled`, `autoValuableSellerEnabled`, `valuableDebugConsoleEnabled`, `autoDecryptEnabled`, `autoIceWallEnabled`, `autoSimpleDecryptEnabled`, `autoDailyHackEnabled`, `disableBackground`, `disableNetworkFog`, `moveNotificationsLeft`, `autoUpdateMarkets`, `secretFinderEnabled`, `autoSendMerc`, `autoDrone`, `marketsPanelEnabled`.

**v1 `chrome.storage.local` (main):** market caches (`marketData`, `darkMarketData`, `soyuzMarketData`, `usolMarketData`), provider availability/maintenance keys, `expeditionsData`, `expeditionDecisions`, `archivedExpeditionsData`, mercenary/config caches, `droneData`, `droneMissionData`, `droneArchivedData`, `droneCompleted`, `droneWarning`, `stashData`, `stashSorting`, `stashSortProgress`, `stashSortNotice`, `gameplayData`, `loadoutData`, `loadoutError`, `specialistsData`, `mailData`, `mailWarning`, `autoJobs*`, `valuable*`, `webVersion`, `systemVersion`, `patchVersion`, `serverMaintenanceMap`, `networkMapData`, `automationQueueStatus`, `cor3_errors`, `bearerToken`.

**v2:** all user settings under `v2.settings` in `chrome.storage.local`; data stores include `v2.market.cache`, `v2.network.snapshot`, `v2.job.history`, `v2.mail.sources`, `v2.auto-finish.state`, `v2.auto-jobs.snapshot`, `v2.dailyOpsCache`, `v2.expeditionConfigCache`, `v2.droneDataCache`, `v2.automationState`, `v2.discovery.progress`, `v2.featureAvailability`.

## Appendix B — v1 WS/API Surface

- `network-map`: `get.map`, `set.endpoint`, `maintenance`, `connect.ip`
- `sai`: `get.login.status`, `login.with-access`, `hack.start`, `get.files`, `file.download`, `get.logs`, `log.delete`, `log.download`, `get.transit`, `transit.add`, `transit.remove`, `file.delete`, `file.upload`, `file.search-valuable`, `log.search-valuable`
- `market`: `get.options`, `get.lots`, `get.jobs`, `job.take`, `job.complete`, `job.can-complete`, `get.sellable-items`, `sell.items`
- `stash`: `get.state`, `update.state`, `move.item`, `sell.item`
- `mail`: `get.state`, `update.state`, `claim.all`, `claim.item`
- `expeditions`: `get.mercenaries`, `get.config`, `configure`, `launch`, `open.container`, `insert.archive`, `update`, `get.archived`
- `drone-missions`: `get.options`, `launch`, `resolve.event`, `repair`, `claim`, `update`, `completed`, `get.archived`
- `desktop`: `open.folder`, `update.file`, `open.file`, `decrypt.file`, `get.file.analysis`, `get.options`
- `minigames`: `start.minigame`
- `profile`: `receive.progress`, `receive.credits`
- `specialists`, `loadout`, `gameplay update.state`, `updater get.patches`

---

# Part 2 — v2 Technical Debt Audit

> **Historical audit snapshot (baseline 2026-11-08).** This part records the debt found before the v2 remediation work. It is retained as evidence, not as current status. Parts 3–6 track what was fixed and what is still open; use them for planning.

## Severity model

- **High:** can break releases, security, automation correctness, or core parity.
- **Medium:** architectural drift, real but contained correctness/operability risk.
- **Low:** maintainability, consistency, polish.

## Top 10 priorities

1. **Release pipeline is broken for 2.0** — workflow builds `dist` then zips the ignored/stale v1 `dist`.
2. **Two parallel cross-context protocols** — typed bridge plus ~50 unversioned `V2_*` raw messages; docs claim every message uses the envelope.
3. **Endpoint mutations race outside the queue/lease** — UI polling and market-options paths call `set.endpoint` directly.
4. **Static item catalog is not wired** — runtime builds a “catalog” from owned items only; catalog CLI/artifacts are effectively dead.
5. **Loadout capability cache is time-only (15 s), no inventory invalidation** — exactly the class of bug ADR 11.7 warns about.
6. **Redaction misses camelCase keys and session IDs** — plus `RunLogStore` is unredacted and exposed to DevTools.
7. **Job type is inferred from the display name** — localization/rename silently disables all jobs.
8. **Background is a ~4,575-line composition root with ~98 bridge handlers** — scheduling, routing, business logic, and adapters in one file.
9. **Unversioned persisted stores and no migrations** — caches/automation state silently reset or go stale.
10. **No CI typecheck/test/lint; no integration tests for background/content/UI** — unit tests pass, but critical orchestration is untested.

## High severity

| # | Area | Evidence | Risk | Recommended fix |
|---|---|---|---|---|
| H1 | Build / release | `.github/workflows/release.yml:36-39` runs `npm run build` (→ `build.js` → `dist`), then zips `dist` (v1). `dist` is gitignored. | Tagged releases ship nothing or stale v1 code; 2.0 cannot be released. | Add a v2 release job that zips `dist`; add CI typecheck/test/lint; verify manifest identity/version. |
| H2 | Cross-context architecture | `src/contexts/content/index.ts` implements ~50 raw `V2_*` handlers; `infrastructure/auth/chrome-tabs-message-port.ts` sends raw `chrome.tabs.sendMessage`. `ARCHITECTURE.md` claims all messages use a typed/versioned envelope. | Protocol drift, no request IDs/timeouts/versioning, duplicate maintenance; docs are false. | Move tab commands onto `BridgeClient`/`BridgeServer` (or a typed command contract with version + correlation) and delete the raw channel. |
| H3 | Endpoint races | `contexts/background/index.ts` `fetchMarketOptionsView` and `routeToServer` call `endpointCommands.setEndpoint` before/without `networkOps`/lease. UI polls four markets every 60 s. `RouteExecutor` never checks current endpoint. | Opening Progress can change the endpoint every minute, racing Auto Jobs; no single owner. | Route endpoint mutations through `NetworkOperationQueue` + `EndpointLease`; skip hops already at target; make progress reads cache-first. |
| H4 | Static catalog | `infrastructure/game-ws/loadout-mapper.ts` builds `catalogVersion: 'runtime'`, `gameVersion: 'unknown'` from owned items. Catalog builder/CLI exists; no artifact is committed. The loader now merges the artifact with the runtime catalog (dev.230). | The split is implemented, but without an artifact the catalog still only contains player-owned items, so the optimizer cannot reason about unowned definitions. | Generate and commit a real module-dump artifact; keep the merge behavior (O-014). |
| H5 | Loadout cache correctness | `application/loadout/service.ts`: capability cache key is ability/target/power/fallback with 15 s TTL; runtime cached separately and never invalidated on equip/inventory change. | Stale feasible/infeasible decisions, wrong preflight, historical “0 equipped software” class. | Key by inventory fingerprint + catalog version + policy version; invalidate on loadout/inventory events; explicit hook. |
| H6 | Secrets / logging | `infrastructure/logging/logger.ts` redacts exact `jwt`/`token`/hyphenated keys; `jwtToken`, `accessToken`, `refreshToken`, `sessionId`, `apiKey` pass. `run-log-store.ts` stores raw message/data and is served to DevTools. | Token/session leakage into DevTools/exported diagnostics. | Broaden key matching (camel/snake variants, `session*`, `*api*key*`), redact at ingestion, add tests. |
| H7 | Job schema assumption | `application/auto-job/market-mapper.ts` validates `raw.name` against `JOB_TYPES` and sets `type: raw.name`; ignores `raw.jobType`. | Localization/rename silently marks every job unsupported. | Map from machine `jobType`; keep display names separate; fixtures for localized rows. |
| H8 | Background god module | `contexts/background/index.ts` ~4,575 lines, ~98 handlers plus alarms/routing/business logic. `SidePanelApp.tsx` ~1,860 lines. | High merge/regression risk; hard to test. | Split into context composition + per-automation application services; small handler modules. |
| H9 | Persistence/versioning | Unversioned stores: `daily-ops-cache-store`, `drone-data-cache-store`, `expedition-config-cache-store`, `feature-availability-store`, `automation-state-store`. `versioned-repository` discards incompatible data with no migration. `contracts/storage.ts` makes settings enums depend on `JOB_TYPES`. | Caches/settings silently reset; removing a job type invalidates all settings. | Version every persisted value; idempotent migrations; decouple settings from domain enums. |
| H10 | Untested critical paths | 108 test files vs 440 TypeScript/TSX source files (448 files under `src/`). The dev.230 pass added a decrypt-pipeline integration test, store-migration tests and an architecture-boundary test, but background/content/portal orchestration and UI rendering still lack integration tests. Vitest uses node env; no coverage thresholds/fake timers. | Orchestration/races/migrations regress invisibly; UI mostly untestable. | Integration tests with fake tab transport/clock; migration/redaction tests; jsdom component tests. |

## Medium severity

| # | Area | Evidence | Risk | Recommended fix |
|---|---|---|---|---|
| M1 | UI calls infrastructure/browser APIs | `ui/devtools/DevToolsPanel.tsx` imports `BridgeClient`; uses `indexedDB`/`localStorage`/`chrome.devtools.inspectedWindow.eval`. | DevTools UI untestable; bypasses portal/contracts. | DevTools portal in application; inject from context; move eval to adapter. |
| M2 | Domain logic in UI | `SidePanelApp.tsx` imports jobs/drone/expedition domain code; `AutoExpeditionCard` computes domain state; `LoadoutPage` imports calculator. | Presentation owns rules; duplication; parity drift. | Move calculations into view models; components consume view models/callbacks. |
| M3 | Boundary schemas in application | `application/game/readiness.ts`, `application/network/summary.ts`, `application/drone/map.ts` import Zod. | Zod leaks out of contracts; boundary ownership unclear. | Move schemas to `contracts/`; keep application/domain Zod-free. |
| M4 | Contract layering inversion | `contracts/storage.ts`, `contracts/jobs.ts`, `contracts/catalog.ts`, `contracts/auto-jobs.ts` import domains. | Contracts depend on domain constants/types; cycles and persisted-schema coupling. | Move shared enums/DTO types into contracts/kernel. |
| M5 | Infrastructure imports application behavior | `infrastructure/game-ws/game-socket-hub.ts` imports `isGameReady` from application. | Layering inversion. | Move readiness policy to domain/contracts or type-only import. |
| M6 | Unwired portal API / dead surface | `application/popup/portal.ts`: `jobHistory`, `autoRespondExpeditions`, `autoLaunchExpedition`, `autoSendExpeditions`, `claimExpeditionRewards`, `configureExpedition`, `autoExpeditionRun`, `droneLaunch`, `droneRepair`, `mailView`, `claimMail`, `claimPendingMail`, `purchaseSpecialist` never called by UI. | Either missing UI or dead code. | Verify parity checklist; wire or delete each method/handler. |
| M7 | Unused/dead settings | `mercLocationId`, `mercGoalId` have zero non-schema references; `mailAutoClaimIntervalMinutes` is ignored (hardcoded 45); `droneLocationId`/`droneGoalId` overridden by fixed target config. | Settings that do nothing; migration confusion. | Remove or implement; honor interval argument. |
| M8 | Event subscription does not survive SW restart | `chrome-popup-portal.ts` opens a port once; `SidePanelApp.tsx` subscribes once with no reconnect when MV3 worker suspends. | UI gets no events after restart; status looks frozen; relies on polling. | Reconnect with backoff on disconnect, or durable event log + poll cursor. |
| M9 | In-memory queue/lease on MV3 | `operation-queue.ts` and `endpoint-lease.ts` hold state only in memory; `automation-state-store` lease acquisition is read-modify-write without serialization and treats same owner as reentrant. | Worker suspension drops queued work/lease; duplicate runs possible. | Persist queue/lease or make operations resumable/idempotent; serialize leases; distinct owner IDs. |
| M10 | Redundant/staggered polling | `SidePanelApp.tsx`: 1 s activity/job/expedition-prep, 2 s activity, 5 s auto-finish/valuable/snapshot, 15 s readiness/expeditions/daily, 30 s credits, 60 s market progress; DebugConsole 2 s; DevTools 3 s × 4 requests. | Command storms/rate limits; overlapping intervals. | Visibility-aware scheduler; cache-first polls; pause when hidden. |
| M11 | Permissive boundary schemas | `contracts/market.ts` uses `z.unknown` for options/lots/jobs; mail/expedition/drone/loadout schemas tolerant; `mapMarketView` defaults credits to 0. | Shape changes silently become empty/zero data. | Keep tolerance but add “unrecognized shape” diagnostics/typed errors; validate automation-critical fields. |
| M12 | Home server detection by name | `infrastructure/game-ws/network-map-mapper.ts` matches `serverTypeName === 'Home'` / `serverName === 'Home Server'` and throws if absent. | Localization/rename breaks entire map. | Use stable config/type id or endpoint flag; return `HOME_NOT_FOUND` and degrade. |
| M13 | Loadout fragility | `application/loadout/raw-mapper.ts` throws on unknown hardware category; `contracts/loadout.ts` rejects whole payload if one software spec is malformed. | One bad item disables all loadout/automation. | Map unknown items to unsupported; skip bad records; never invalidate the snapshot. |
| M14 | Non-null assertion in job execution | `application/auto-job/execution-service.ts` uses `job.serverId!` after only checking the file name. | Unexpected throw for upload jobs missing server. | Add explicit `NO_SERVER` guard. |
| M15 | Docs drift | ADR status/progress, `MODULES.md`, `CONTRIBUTING.md`, `SECURITY.md` and the feature inventory drifted from the implementation. | Contributors/agents follow stale guidance. | Refresh the docs and make docs part of DoD. **Addressed on the `v2` branch.** |
| M16 | i18n architecture | `ui/i18n.ts` + `ui/i18n-messages.ts` use exact-English-source dictionary alongside semantic keys; ADR requires key-based catalog. DevTools hardcoded English; some labels hardcoded. | Renames silently fall back to English; no coverage metric. | Consolidate on semantic keys; move DevTools/hardcoded labels; add completeness test. |
| M17 | Release/version debt | Update checker targets the `v2` branch root package; `raw.githubusercontent.com/*` host permission; unused `scripting`/`activeTab` permissions. | Broad permissions remain. | Derive update URL from release metadata; scope host permission; remove unused permissions. Local build counter removed. |
| M18 | No architecture enforcement | No CI except release; `.oxlintrc.json` ignores v1 but has no boundary rules; no dependency-cruiser; single tsconfig mixes DOM/chrome/node. | Layering violations recur; domain could import chrome and typecheck. | Add dependency-cruiser/ESLint boundary rules + per-context tsconfigs; run in CI. |

## Low severity

| # | Area | Evidence | Risk | Recommended fix |
|---|---|---|---|---|
| L1 | Duplicate brand types | `kernel/ids.ts` duplicates `domains/network/model.ts`. | Divergence. | Export from kernel. |
| L2 | Duplicate contract/view types | AutoFinish/AutoJobsSnapshot/DailyHackResult/InventorySortResult/JobHistoryEntry/MailClaimResult/Valuable* declared in contracts and `application/popup/portal.ts`. | Wire schema/view drift. | Define once in contracts; derive portal types. |
| L3 | Duplicated adapters | Four copies of `unwrap(response)`; 25 `findCor3Tab()` call sites; 10 `candidate.ok === true` copies. | Inconsistent errors/maintenance. | Extract shared `ChromeTabCommandClient`. |
| L4 | Dead code | `AUTO_FINISH_ALARM` declared/cleared but never created; Phase-1 `game-ws-adapter.ts`; `network/shadow.ts` test-only; unused `isExpiredJobFailure`, `outcomeLabel`. | Confuses agents; bundle bloat. | Delete or wire. |
| L5 | Direct `setTimeout` in application | `execution-service.ts`, `expeditions/service.ts`, `inventory/batch.ts`, `inventory/sorter.ts`, `loadout/service.ts`, `mail/service.ts`. | Tests use real time; violates clock-port direction. | Inject `Clock`/sleep port; use FakeClock. |
| L6 | Legacy build dependency | `build.js` copies `src/libs/notepack.min.js`/`msgpack-codec.js`; hub reads `window.__cor3MsgpackCodec`. | v2 cannot be promoted until moved. | Move codec into v2 or typed adapter. |
| L7 | Window bridge trust | `infrastructure/bridge/window-transport.ts` accepts any same-origin `postMessage` with `target: 'main-world'`; token lives in `GameSocketHub`. | Any page script/XSS can invoke game commands. | Per-page handshake/nonce or content-owned MessageChannel. |
| L8 | Accessibility | Modal listens on `window`, no focus trap/restore/`aria-labelledby`; nav lacks `aria-current`; progress bars lack `role="progressbar"`; two switch implementations. | Keyboard/screen-reader gaps. | Use `<dialog>`/focus trap, ARIA roles, shared ToggleSwitch. |
| L9 | Ignored timeout parameter | `chrome-tab-mail-adapter.ts` accepts `timeoutMs` then `void timeoutMs`; auth retry hardcoded 2 s. | Hung tab messages rely on downstream timeouts. | Implement timeout at tab-port boundary; injectable retry policy. |
| L10 | Ad-hoc default migrations | `settings-repository.ts` special-cases `autoJobsIntervalMinutes === 30`; no migration registry. | Future default changes need one-off code. | Versioned settings migration chain. |
| L11 | Cached market read-modify-write | `market-cache-store.ts`, `mail-source-store.ts` read-modify-write without write queue. | Concurrent updates clobber entries. | Serialize writes per key/repository. |
| L12 | `application/catalog` platform globals | `application/catalog/catalog.ts` uses `crypto.subtle`/`TextEncoder`. | Application depends on platform APIs (CLI only today). | Inject hashing port or move checksum to tool/infrastructure. |

## Testing gaps (updated for dev.230)

- 81 test files / 363 tests. Added a decrypt-pipeline integration test, store-migration tests and an architecture-boundary test. No tests for `contexts/background/index.ts`, `contexts/content/index.ts`, sidepanel/UI roots or `chrome-popup-portal.ts`.
- No integration/e2e against a fake tab/main-world transport; bridge tests are in-process only.
- No coverage thresholds; several tests still use real `Date.now()`/`setTimeout` instead of a fake clock.
- Redaction, i18n completeness and storage-migration tests now exist (H6/M16/H9).
- No release artifact test (would catch a wrong `dist` payload).

## Quick wins

1. Fix `release.yml`: zip `dist`, add typecheck/test/lint before build.
2. Broaden redaction and redact run-log ingestion; add two tests.
3. Remove unused settings/permissions: `mercLocationId`, `mercGoalId`, `mailAutoClaimIntervalMinutes` (or honor it), `scripting`, `activeTab`.
4. Delete dead code: `AUTO_FINISH_ALARM`, Phase-1 adapter, unused expiry/outcome helpers.
5. Fix stale comments and ADR/MODULES status.
6. Guard `job.serverId!` with a typed error.
7. Add a write queue to market/mail-source caches.
8. Make credits/progress market reads cache-first; force only on user action.
9. Add reconnection with backoff for the `v2-events` port.
10. Add `aria-current` and focus return to nav/modal; reuse `ToggleSwitch`.

## What is already healthy

- Domain layer is clean: no `chrome`/`window`/`document`/`fetch`/`WebSocket`/IndexedDB imports; no domain→application/infrastructure imports.
- Application layer does not import concrete infrastructure.
- Bridge envelope is strict/versioned, validates request/response, correlates `replyTo`, and has timeout tests.
- No persisted bearer token found; token stays in memory in the MAIN-world hub.
- Bearer/JWT redaction works for covered patterns.
- No v1 static network path table in v2; routing is graph-derived.
- `tsc --noEmit` passes.

## Suggested sequencing

1. **Week 1:** release fix + CI gates + redaction + dead-code removal.
2. **Week 2:** unify cross-context protocol and endpoint ownership.
3. **Week 3–4:** catalog wiring, loadout cache keys, versioned stores/migrations.
4. **Ongoing:** split background, add integration tests, enforce boundaries in CI.

---

# Part 3 — Remediation Status (2.0.0-salta-dev.217)

This section records what was addressed after the audit. H1 and H8 were completed later on `v2`; H9 was completed in dev.230; H10 is partially addressed.

| Item | Status | Change |
|---|---|---|
| H1 | **Done (v2 branch)** | Release workflow now runs typecheck/lint/test, builds `dist/`, zips `dist/` and uses generated GitHub release notes. |
| H2 | **Done** | Added `contracts/tab.ts` + `contracts/tab-commands.ts`: versioned `v2-tab` request/response envelopes, request IDs, per-command Zod payload schemas, and content-notice schemas. Content/background reject invalid envelopes/payloads; window notifications carry `version: 2`. Legacy raw tab messages are no longer accepted by the content listener. |
| H3 | **Done** | Added `InMemoryEndpointMutex` shared by direct endpoint commands and `RouteExecutor`; route hop setting is serialized, current endpoint is skipped, and all route calls receive `currentEndpoint`. Progress market data is cache-first and no longer force-refreshes four markets every 60 s. |
| H4 | **Partial** | Added optional static catalog loading (`item-catalog.json`) with validation and build copy support; runtime catalog remains the fallback until the artifact is generated and committed. |
| H5 | **Done** | Capability cache is keyed by a runtime fingerprint (catalog IDs + inventory + equipped IDs); `invalidate()` is called after apply and manual equip/unequip. |
| H6 | **Done** | Redaction now covers camelCase/snake-case token/session/API keys; `RunLogStore` redacts at ingestion; regression tests added. |
| H7 | **Done** | Job type resolves from the machine `jobType` (including enum spellings) before using the display name; localized fixtures added. |
| H8 | **Done (v2 branch)** | Background split into a 54-line composition root, 17 handler modules and port-driven automation coordinators; side panel split into hooks/view models. See the H8 section below. |
| H10 | Deferred | Integration/background/UI test coverage is still the next major quality task. |

---

# Part 4 — Medium-Risk Remediation (2.0.0-salta-dev.220)

M7 (intentional reserved settings), M17 and M18 (release/CI design) were excluded by request. M15 was completed later on the `v2` branch.

| Item | Status | Change |
|---|---|---|
| M1 | **Done** | Added `application/devtools/portal.ts` + `ChromeDevToolsPortal`. DevTools UI no longer imports `BridgeClient`, `chrome.*`, `indexedDB` or `localStorage`; storage inspection/export/download live in the infrastructure adapter. |
| M2 | **Done** | Moved loadout consumption parsing to `application/loadout/consumption.ts`, expedition/drone card state to `application/expeditions/view.ts`, and presentation constants to `application/popup/catalog.ts`. UI no longer imports domain functions for these calculations. |
| M3 | **Done** | Moved game readiness, network summary and drone event schemas into `contracts/`; `application/` has no Zod imports. |
| M4 | **Done** | Moved shared `JOB_TYPES` to `kernel/job-types.ts`; moved `JobOffer`/`JobCondition` into `contracts/jobs.ts`; contracts no longer import domain modules. |
| M5 | **Done** | `isGameReady`/`GameReadiness` live in `contracts/game-readiness.ts`; game socket infrastructure imports contracts instead of application policy. |
| M6 | **Done** | Wired `jobHistory` into Progress, wired `claimPendingMail` into Inventory as “Claim mailbox now”, removed unused expedition/drone/mail/daily portal methods, and removed the now-unused portal plumbing. |
| M8 | **Done** | `subscribeEvents()` reconnects the `v2-events` port with capped exponential backoff and cleans listeners on unsubscribe. |
| M9 | **Done** | `AutomationStateStore` now serializes all writes/lease operations with a write queue; each automation run uses a unique owner ID, so the same “background” string can no longer re-enter a lease. Queue persistence remains a separate runtime-state concern; persisted stores now have schema versions and migrations. |
| M10 | **Done** | Added `devtools.snapshot` (one background call for diagnostics + logs + bridge), DevTools polling reduced to 5 s and pauses when hidden; SidePanel polling is visibility-aware and credits refresh moved from 30 s to 60 s. |
| M11 | **Done** | Tightened market snapshot shape and reject payloads without a market identifier; mail already has shape diagnostics. |
| M12 | **Done** | Home detection is case-insensitive and no longer relies on the localized “Home Server” name; missing home raises a coded `HOME_NOT_FOUND` error. |
| M13 | **Done** | Unknown hardware categories are skipped instead of throwing; malformed software specs/items are filtered rather than invalidating the whole loadout. |
| M14 | **Done** | Upload jobs without a target server return `NO_SERVER` instead of using `serverId!`. |
| M16 | **Done** | Added an i18n completeness test that fails if any literal `tr()`/`tt()` source is missing a Chinese entry; DevTools panel and offline viewer now load the saved language and use the translation catalog. |
| M15 | **Done (v2 branch)** | Refreshed the ADR status/progress, module map, contributor/security docs, README and feature inventory; removed stale transitional path references and documented the audit as a historical snapshot. |

---

# Part 5 — Low-Risk Remediation (2.0.0-salta-dev.221)

L6 (legacy codec dependency) and L8 (accessibility) were excluded by request.

| Item | Status | Change |
|---|---|---|
| L1 | **Done** | `domains/network/model.ts` now imports and re-exports `ServerId`/`EdgeId` from `kernel/ids.ts`; duplicate brands removed. |
| L2 | **Done** | Auto Finish and Auto Jobs view types now come from `contracts/auto-finish.ts` / `contracts/auto-jobs.ts`; portal re-exports them instead of redeclaring. Other listed view types had no canonical contract duplicate. |
| L3 | **Done** | Added `infrastructure/browser/tab-response.ts` and migrated the largest duplicated `unwrap` implementations (inventory, loadout, job action, server access, valuable). All adapters use the shared `findCor3Tab()` port. Small remaining candidate checks are mechanical, not separate transports. |
| L4 | **Done** | Removed unused `AUTO_FINISH_ALARM`, `game-ws-adapter`, network `shadow`, `isExpiredJobFailure`, and `outcomeLabel`. |
| L5 | **Done** | Added `kernel/sleep.ts`; application services now inject/default to the kernel sleep instead of declaring local `setTimeout` helpers. |
| L7 | **Done (residual risk documented)** | Content generates a per-page capability token; main-world only accepts bridge envelopes after `V2_BRIDGE_HELLO` and validates the token on requests/responses. A malicious same-origin script can observe page-world messages, so this raises the bar but does not replace a privileged execution world. |
| L9 | **Done** | Mail tab commands now enforce their timeout with `Promise.race`; auth retry delay is constructor-injectable instead of hardcoded 2000 ms. |
| L10 | **Done** | Settings defaults now flow through an idempotent `SETTINGS_MIGRATIONS` chain instead of a single ad-hoc interval special case. |
| L11 | **Done** | `MarketCacheStore` and `ChromeStorageMailSourceTracker` serialize writes with per-instance queues. |
| L12 | **Done** | `catalogChecksum`/`buildCatalogManifest` moved to `tools/catalog/manifest.ts`; application catalog code has no `crypto.subtle`/`TextEncoder` dependency. |

---

# H8 — Background Decomposition (Implemented, 2.0.0-salta-dev.222)

Design and implementation record:

`docs/architecture/cor3-helper-2.0-h8-background-decomposition-design.md`

| Area | Before | After |
|---|---|---|
| `contexts/background/index.ts` | 4,666 lines | 54-line composition root |
| Bridge registrations | 103 in one file | 103 across 17 handler modules |
| Largest background source file | 4,666 lines | 398 lines |
| `ui/app/SidePanelApp.tsx` | 1,916 lines | 271 lines |
| Automation state | module-level `let`/`Map`/`Set` | owned by coordinators |

Changes:

- Handlers split by domain (`handlers/system`, `settings`, `network`, `jobs`, `inventory`, `valuable`, …).
- Automation engines and mutable state moved to `contexts/background/automation/`; they are chrome-free and receive ports (`SchedulerPort`, `EventPublisher`, `SettingsPort`, `Clock`, stores, services).
- Alarm ids/routes are declarative; the Helper Mode clear list is derived from the route table.
- Startup restore, Helper Mode application and scheduler start live in `bootstrap.ts`.
- Bridge contract snapshot test keeps all 103 types.
- Side panel split into 18 hooks, pure view models and 6 page panels; all polling goes through a visibility-aware `usePolling`.

Intentional normalization: Helper Mode now never re-creates automation alarms at startup. Residual risk: live-game smoke for Auto Finish/Auto Expedition/Auto Jobs/Helper Mode and component-level UI rendering tests (H10).

---

# Part 6 — Automation & Loadout Correctness (2.0.0-salta-dev.223–229)

This section records runtime fixes made after the audit/H8 work. They are behavior changes, not only refactors.

## Helper Mode and Auto Jobs gating

- Helper Mode defaults to `true` on fresh installs; existing profiles keep their stored value.
- Auto Jobs `ensureInfo`, `runCycle` and `scheduleNextRefresh` treat Helper Mode or a disabled switch as “clear the alarm, do not fetch”.
- Auto Refresh only runs when at least one automation is enabled; stale alarms are guarded at runtime.
- A fresh install or a disabled Auto Jobs switch therefore produces no market/network automation activity.

## Job execution and outcome classification

- Completion retries refresh the job row and wait before retrying instead of reusing a stale row.
- `market-not-reachable` and condition lag are retryable, not terminal failures.
- Auto-dismiss skips jobs the extension marked `skipped` (capability/selection); those remain manually completable.
- Upload jobs without a target server return `NO_SERVER` instead of throwing.

## Loadout and auto-decryption

The Loadout page and automatic File Decryption now share one path:

```text
current owned hardware/software
  -> optimizeLoadout({ ability, target, requiredPower, strategy })
  -> LoadoutService.ensure()
  -> apply (adaptive hardware order) + verify
```

| Change | Effect |
|---|---|
| `strategy: 'best'` keeps current sufficient hardware, otherwise uses the strongest bootable owned PSU | Removes unnecessary swaps for jobs while still selecting max power/PSU when a new loadout is required. |
| Adaptive hardware order (`hardwareOrder`) | Installs the PSU first only when it can power the currently installed CPU/GPU; otherwise replaces the lower-draw component first. |
| File Decryption takes the job first, then applies the decrypt plan after routing/access | Accepts jobs even when a loadout swap fails, avoids a duplicate DECRYPT→HACK→DECRYPT swap, and keeps failed decrypt jobs retryable. |
| Known decrypt targets use exact-target planning | No unrelated DECRYPT fallback; an `.xvct` file only matches software that lists `.xvct`. |
| Failures propagate by kind | `NO_PLAN`/`INFEASIBLE` → `DECRYPT_POWER_INSUFFICIENT` (skipped); `APPLY_FAILED`/`VERIFY_FAILED` → `ACTION_FAILED` (retry). |
| Preflight blocks only definitive capability gaps | A job is refused before `take` only when no owned DECRYPT/HACK software or hardware exists. Hardware/power transitions and loadout application are attempted after the job is taken and remain retryable. |
| Diagnostics (`Loadout plan selected`, `Loadout step failed`) | Logs the chosen software/hardware and the exact failing equip step. |

Residual risk: these changes have unit coverage but still need a live-game smoke run with `.xvct` and mixed file-type job sets.

## Recent jobs placement

- “Recent jobs” is rendered on the Overview page directly below “Extension Status”; it was removed from Progress.
- History loads for overview/progress and refreshes on `auto.jobs.done` and manual queue completion.

## Resolved in dev.230

| Item | Change |
|---|---|
| H9 | The six remaining unversioned stores (daily ops, drone data, expedition config, feature availability, automation state, discovery progress) now use `VersionedRepository` with schema versions and idempotent migrations; storage-migration tests added. |
| M18 | Added `.github/workflows/ci.yml` (push/PR typecheck, lint, test, build, identity check) and an architecture-boundary test covering domain/application/UI imports, browser globals, runtime Zod imports and the vendored-JS exception. |
| O-015 | PSU ranking now lives in `MaxPowerPsuPolicy`/`MinPowerPsuPolicy`; optimizer post-processing and the weakest strategy use the policy, and the `canSatisfy` cache key includes strategy, policy id and policy version. |
| M17 (partial) | Added `npm run bump:build`, a `COR3_BUILD` override in `build.js`, removed unused `scripting`/`activeTab` permissions, and scoped the GitHub host permission to `SaltApocalypse/cor3-helper`. |
| H4 (partial) | The static catalog now merges with the runtime catalog (runtime definitions win by id) instead of replacing it. |
| — | `*.log` and `dist-tools/` are ignored by git. |

## Resolved in dev.231

| Item | Change |
|---|---|
| M17 | Simplified tag-driven release pipeline: `version` + `releaseLabel` determine the tag, workflow builds `COR3 Helper v<version>-salta.zip`, and auto-publishes a GitHub Release. Node is unified on 24. |
| O-013 | The tag is now the release version; `cor3Fork.build` remains dev-only. A tag that does not match the committed version fails before building. |

## Open issues after dev.231

| ID | Severity | Issue | Next step |
|---|---|---|---|
| H4 | High (residual) | `catalog/item-catalog.json` still needs a real max-account module dump; nothing is committed yet. | Generate it with `npm run catalog -- build ...` (see `catalog/README.md`). |
| H10 | Medium (improved) | The decrypt pipeline, store migrations and architecture boundaries now have tests, but background/content/portal orchestration and UI rendering still do not. | Add fake-tab integration and jsdom component tests; add a coverage gate. |
| M7 | Medium | Unused/reserved settings remain: `mercLocationId`, `mercGoalId`, hardcoded 45-minute mail interval, and `droneAutoSendEnabled` is displayed but not consumed. | Remove or implement each setting. |
| O-016 | Medium | Settings sync is still a proposal; the current 2.0 build is local-only. | Decide whether to implement the settings-only sync design. |
| — | Verification | Latest loadout/auto-decrypt changes are unit/integration-tested but not live-game tested. | Run `.xvct` + mixed file-type jobs, Helper Mode and disabled Auto Jobs. |

## Verification

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm test` — 139 files / 1170 tests pass
- `npm run build` — pass, `2.0.17-salta.347`

---

# Part 7 — Hardening Pass (2.0.0-salta-dev.230)

This pass closed the non-runtime items from the Part 6 review.

## Catalog merge

- Added `mergeCatalogs(runtime, staticCatalog)` in `application/catalog/catalog.ts`.
- Runtime definitions win on id conflicts; static-only items are added.
- `chrome-tab-loadout-adapter` now merges instead of replacing the runtime catalog.
- Added `catalog/README.md` with the generation/validation workflow. The actual artifact still requires a real max-account module dump, so it is not committed.

## PSU policy and cache correctness

- Added `MinPowerPsuPolicy`; `best` and `weakest` now both select the PSU through `PsuSelectionPolicy`.
- Removed the direct `psuPower` prefilter and the `maximizePsu`/`minimizePsu` helpers from the optimizer.
- `LoadoutService.canSatisfy` cache keys include strategy, policy id and policy version.

## Persistence migrations

- `VersionedRepository` now parses the envelope separately from the payload and supports `migrate(data, fromVersion)` for legacy unversioned values and older envelope versions.
- Converted the six remaining unversioned stores and added `storage-migrations.test.ts`.

## Tests and CI

- Added `decrypt-pipeline.integration.test.ts`: a real `LoadoutService` takes the job first, applies the exact `.xvct` plan, and completes; a missing module keeps the taken job and returns `DECRYPT_POWER_INSUFFICIENT`.
- Added `architecture-boundaries.test.ts`.
- Added `.github/workflows/ci.yml` for push/PR verification.
- Test suite: 80 files / 348 tests.

## Build and permissions

- Added `npm run bump:build` (`src/tools/release/bump.ts`).
- `build.js` accepts `COR3_BUILD` for CI/release overrides.
- Removed unused `scripting` and `activeTab` permissions.
- Restricted the GitHub host permission to `https://raw.githubusercontent.com/SaltApocalypse/cor3-helper/*`.

## Remaining

- Generate and commit `catalog/item-catalog.json` from real game data.
- Extend H10 coverage to background/content/portal orchestration and UI rendering.
- M7 unused settings and O-016 settings sync remain open.

---

# Part 8 — Simplified Release Pipeline (2.0.0-salta-dev.231)

Releases are tag-driven and use the committed version, not a CI-derived build number.

## Flow

```text
package.json version = 2.1.0
cor3Fork.releaseLabel = salta
        |
        v
git tag v2.1.0-salta
git push origin v2.1.0-salta
        |
        v
release.yml
  - verify tag == version + releaseLabel
  - typecheck / lint / test
  - build with COR3_CHANNEL=release
  - verify manifest name/version
  - zip dist as "COR3 Helper v2.1.0-salta.zip"
  - create GitHub Release automatically
```

## Build profiles

| Channel | Trigger | manifest name | version_name |
|---|---|---|---|
| local | local build | `COR3 Helper 2.0` | `<version>-salta.<build>` |
| release | `v2.*-salta` tag | `COR3 Helper 2.0` | `<version>-salta` |

## Decisions and trade-offs

- Local and release builds share the same extension key/ID and `COR3 Helper 2.0` identity. Migration from v1 remains O-002.
- A release tag publishes automatically. There is no draft or approval step.
- There is no checksum or artifact attestation. These can be added without changing the version model.
- `cor3Fork.build` is the local build counter. Release versioning uses `package.json.version` + `releaseLabel`.
- The update checker reads `version + releaseLabel` and never advertises a local build.

## Verification

- `COR3_VERSION_NAME=2.0.0-salta npm run build` produces `COR3 Helper 2.0` / `2.0.0-salta`.
- Local build produces `COR3 Helper 2.0` / `2.0.0-salta.<build>`.
- Tag/version mismatch is rejected by the workflow before build.

---

# Part 9 — UI Polish & Specialist Diagnostics (2.0.0-salta-dev.232–236)

## UI changes

- **Recent jobs:** the Overview history list is now a fixed-height scroll area (`v2-job-history-list`) with the same thin scrollbar style as the warehouse rows.
- **Market jobs panel:** hidden on the Overview while Auto Jobs is disabled, because no market-task sync runs and the panel would otherwise stay on “Waiting...” forever.
- **Auto Daily Actions:** renamed from “Auto Daily” and the schedule reason is localized (`next-task` → “Next task” / “下一任务”); unknown reasons still fall back to the raw value.
- **Auto Jobs:** tightened vertical spacing and added a dedicated action row so the refresh icon and manual start button share the same baseline.
- **Auto Expedition:** added top spacing between the tab buttons and the card header border.
- **Selects:** compact global sizing (`min-height`, padding, font size) for selects that sit next to labels.
- **Settings:** “Check for updates” now uses an inline link-style button that matches the adjacent project links.
- **Warehouse expansion cards:** level is the primary label, capacity is the secondary explanation, status tags are localized, and purchase/extend buttons use `购买 · N CR` / `续费 · N CR` at the bottom-right of a two-row card. Both paid actions require a second click (`确认购买` / `确认续费`) with the shared warning style.

## Specialist / warehouse expansion diagnostics

The “仓库扩容服务不可用” message could appear for three different reasons:

1. the game explicitly locked the specialist room;
2. the `get.state` request failed or timed out;
3. a successful payload contained `null` optional fields and failed the strict schema.

Fixes:

- The specialist contract now accepts `null` for optional fields and normalizes numeric timestamps.
- `mapSpecialistState` tolerates null entries and returns an empty `available: true` state for `specialists: null`.
- A specialist room push without an echoed action now resolves the pending `get.state` request.
- The background handler logs only the top-level payload keys when mapping fails.
- The Inventory UI now shows the actual error with a Retry action instead of claiming the service is unavailable. Only an explicit lock still renders “Warehouse expansion service is not available.”

## Verification

- typecheck / lint pass
- 80 test files / 355 tests
- build `2.0.6-salta.297`

---

# Part 10 — Direct-First Network Routing (2.0.0-salta-dev.236)

## Problem

Market refresh used `RouteExecutor` directly. The executor always walked intermediate nodes and called `ensureAccess`, which could trigger a HACK loadout before the market server was ever tried directly. A USOL refresh through URM7-M therefore failed with `LOADOUT_NO_PLAN_NO_SOFTWARE` even though the market endpoint might be directly reachable.

## Changes

- `RouteExecutor` now tries `set.endpoint(target)` before path planning. Direct success does not touch intermediates or the loadout.
- Direct routing also works when the target is missing from a stale network snapshot.
- If direct routing fails, route attempts start from the current endpoint and then fall back to home. A failed attempt records the last reached node and tries alternatives from there.
- `NetworkGraph.findRouteFrom` / `findRoutesFrom` plan from an explicit start node.
- `ChromeTabServerAccessAdapter` tries `hack.start` with the current loadout first and only equips a HACK plan after `sai-no-hack-software` / `sai-hack-impossible`.
- Market sync results/logs expose `direct` and `directError`; route failures include the direct failure reason plus per-route details.
- `JobRouting.setEndpointIfNeeded` passes `skipDirect` because it already tried the direct endpoint, avoiding duplicate commands.

## Verification

- New tests cover direct target success, snapshot-missing direct success, alternative route fallback, explicit-start graph routes, lazy HACK loadout, and loadout-swap retry.
- typecheck / lint pass
- 81 test files / 363 tests
- build `2.0.0-salta.238`

---

# Part 11 — Auto Jobs Report Polish (2.0.0-salta.237)

- Market sync failures now persist a short `errorCode` (`ROUTE_FAILED`, `MARKET_FETCH_FAILED`, `SNAPSHOT_FAILED`) instead of exposing the full route/debug message in the Status and report panel.
- The detailed failure message (direct endpoint error, route attempts, per-server access failures) remains in the automation log.
- The report panel renders localized summaries: route failed, market data fetch failed, network snapshot failed, or generic data fetch failed.
- Added translations for “No game WebSocket is available”, “All route attempts failed”, the report summaries, and the short Auto Jobs snapshot/status failures.
- `jobStatusTone` now handles both English and Chinese status text: ready/synced is green, syncing/waiting/running is amber, and failure/unavailable/timeout is red.
- Tests cover the new report codes and translated status tones.

---

# Part 12 — Overview Extension Status Aggregation (2.0.0-salta.238)

- The Overview extension status card now combines the live activity indicator with a health badge and an expandable details section.
- Collapsed by default: only the overall extension status and the current activity/progress are visible; the details section is behind an explicit toggle.
- Expanded details include session/auth, game readiness, network endpoint/server count/snapshot age, operation queue, Helper Mode, Auto Jobs next/last refresh, per-automation chips, and a simplified recent-error summary.
- `overview.state` now returns `helperMode`, `networkAgeMs`, an `autoJobs` summary, and per-automation `lastAt`.
- `useGameStatus` polls `overview.state` on Overview (10s) and exposes it to the status card; the separate `activity.state` poll remains at 3s for live progress.
- The card uses green/amber/red/gray tones for healthy, attention, error and idle states. Detailed route/loadout/socket errors remain in the automation logs; the card only shows a short error category.
- Added view-model tests for health precedence, recent-error detection, queue/snapshot warnings, and automation tone mapping.
- The initial details grid used two columns for short rows, with `Game data`, `Network` and `Auto Jobs` spanning the full row; Part 14 switches the whole grid to one column.

---

# Part 13 — Stale Automation Error Acknowledgement (2.0.0-salta.239)

- Extension Status polls `overview.state` every 10 seconds and refreshes immediately when the Overview page becomes active, so it does update after returning from another page.
- The Auto Drone row previously used `lastRun().message` as `lastError` for every status, including normal/blocked messages. It now reports an error only when the last run status is `error`.
- Auto Drone and Auto Expedition record the last successful view refresh. If the error predates that view, `overview.state` suppresses it; a new error after the view is shown again.
- This prevents a resolved drone/expedition connection from leaving a permanent red error in Extension Status.

---

# Part 14 — Single-column Status Details and Detached Workspace Window (2.0.1-salta.242)

- The Extension Status expanded details now use a single-column grid; every row spans the card width and long values wrap instead of sharing a two-column row.
- `PopupPortal.openWindow()` opens `sidepanel.html?mode=window` as a 430×800 Chrome popup. It focuses an existing popup instead of creating duplicates and ignores the same document in normal browser tabs.
- The detached window runs the same `SidePanelApp`; `?mode=window` adds a centered max-width shell. No new manifest permission or entry point is required.
- `openSidePanel()` now reuses `openWindow()` when the SidePanel API is unavailable.
- Entry points: the Welcome popup button and the side-panel header pop-out action.
- Added portal tests for window creation, singleton focus, normal-tab filtering, failure handling and side-panel fallback.

---

# Part 15 — SAI Special-File Highlight and Value Badges (2.0.1-salta.243)

- The MAIN-world socket hub now caches `sai:get.files` entries, applies `sai:file.delete` / `sai:file.upload` / `sai:file.search-valuable` updates, and forwards the normalized list to the content script (`V2_SAI_FILES`).
- `game.saiFiles` exposes the cached list so a content script that starts after the SAI window opened can paint immediately.
- `src/contexts/content/sai-highlighter.ts` maps the cached entries to the `SaiFiles` rows and reproduces the original userscript palette: user blue, system red, job yellow, game-marked valuable teal, credit-value/tag files orange, and other special sources magenta. Source colours keep the same precedence as the original script.
- Value badges show `CR <basePrice>`, `<detectRate>% det`, and a compact `i` tooltip for tags. The overlay is class-based and re-applied by a MutationObserver, so it does not rewrite the game rows.
- The overlay is opt-in through `saiFileHighlightEnabled` (default `false`) and can be toggled from the new Game → Assist tools panel without reloading the page; an inline info button next to the title explains the full colour legend.
- Raw socket payloads are validated and normalized at the main-world boundary; the content script validates the cross-context message again.
- Added contract and domain tests for normalization, tag parsing, value detection and highlight precedence.

---

# Part 16 — Auto Jobs Cycle Failure and Manual Market Refresh (2.0.1-salta.245)

- A failed Auto Jobs market sync exposed `errorCode` on `JobMarketSyncEntry`. `autoFinishMarketBase` copied that field into `AutoFinishMarketResult`, whose schema does not allow it. The persisted/returned `last.markets` payload then failed Zod validation (`unrecognized_keys: errorCode`), aborting the Auto Jobs cycle and leaving the panel without a completion refresh.
- `autoFinishMarketBase` now strips `errorCode` (and still strips the fields that Auto Finish recalculates). The Auto Jobs short error code remains available in the Auto Jobs report.
- The MAIN-world socket hub now parses outgoing `market:get.options` / `get.lots` / `get.jobs` frames. This lets responses from a manual in-game market refresh update the market cache and publish `V2_MARKET_CACHE_UPDATED`, which the background applies to the Auto Jobs snapshot.
- The side-panel `jobAllMarketsSchema` / `autoJobsSnapshotSchema` now accept and preserve `errorCode` for failed markets, so `job.syncAllMarkets` and `auto-jobs.snapshot` no longer reject a payload just because one market failed.
- Added regression tests for the Auto Finish market/state schemas, failed-market Auto Jobs snapshots and outgoing market frame parsing.

---

# Part 17 — Job-level Auto Finish Completion Tracking (2.0.1-salta.246)

- The log showed market refreshes completing with `skipped: 0`; the skipped rows came from Auto Finish selection, not the market mapper.
- `completedResets` was market-level. Once a market was considered complete, every job currently listed in that market was skipped as `ALREADY_COMPLETED`, even when the market later produced new jobs under the same reset. A zero-job market was also marked complete immediately.
- Auto Finish state now persists `completedJobs` (`jobId -> resetAt`). Selection and reporting skip only a job that was actually completed for the current reset. New job IDs in the same market/reset remain runnable.
- Auto Jobs reset scheduling now checks the current job IDs against `completedJobs` and does not treat an empty market as complete. This keeps the interval refresh alive so newly generated work can be discovered.
- The report marks `ALREADY_COMPLETED` only after checking real outcomes, so a force-run failure cannot be mislabelled as a completed job.
- A `jobResult.error` guard prevents `Cannot read properties of undefined (reading 'code')` from aborting an Auto Finish run.
- Added tests for job-level completion, zero-job markets, reset scheduling and Auto Finish state persistence.

---

# Part 18 — Auto Drone Startup Status Noise (2.0.1-salta.247)

- A fresh worker can run Auto Drone before the game socket or drone data is available. `DroneAutoService.runOnce()` returns an error for that transient race, and the Overview used to paint the Auto Drone automation red until the user opened the drone panel.
- Transient socket/bridge/timeout/route failures are now recorded as `waiting` instead of `error`; real drone failures still use `error`. The automation stays visible but no longer raises the red overview state.
- Transient failures schedule the existing Auto Drone retry alarm (60 s) so the first successful game-data read launches normally. Real failures wait for the regular interval.
- `restore()` marks the restored last-run timestamp as already viewed, so an error from a previous worker session does not flash on startup. A new error after a manual drone view still appears.
- `markViewSeen()` now never moves the view timestamp behind the last run timestamp.
- Added tests for transient classification, restored view state, startup waiting status and real-error visibility.

---

# Part 19 — Auto Daily "Already Claimed" Status (2.0.1-salta.248)

- After a successful Auto Daily run, the next check can see `hasClaimedToday: true` and records `solved: false` with `puzzle: "claimed"`. The Overview treated every `solved: false` last run as an error, so the normal post-completion state appeared as `Data fetch failed`.
- `isAutoDailyWaiting()` now recognizes the claimed/waiting state (and the equivalent "already completed" messages) and the Overview excludes it from the red automation error.
- If the solve response is not marked solved but the post-run daily state already reports `hasClaimedToday`, the coordinator normalizes the last run to the claimed/waiting state instead of leaving a false failure.
- Real solve/fetch failures still produce an error.
- Added tests for claimed-state detection while keeping real failures visible.

---

# Part 20 — Build-aware Footer and Update-check Fallbacks (2.0.1-salta.250)

- `build.js` now injects `__COR3_BUILD_NUMBER__` into the bundles while leaving the release tag and manifest `version_name` unchanged (`2.0.1-salta`). The Settings footer appends the build counter (`2.0.1-salta.250`) without changing release identity.
- The update checker now tries three endpoints concurrently (raw GitHub, jsDelivr, GitHub raw) with a 6-second abort timeout per endpoint. This prevents one blocked CDN from producing a permanent “Could not check for updates”.
- `manifest.json` permits the jsDelivr and GitHub raw hosts used by the fallbacks.
- The side-panel bridge timeout for `system.updateCheck` is raised to 20 seconds, and the inline failure message exposes the underlying error in its tooltip.
- Added a fallback test for the update checker.

---

# Part 21 — Automation Startup, Market Retry and File Selection Fixes (2.0.2-salta.252)

- Auto Drone and Auto Daily now expose a waiting/loading state when game data is not ready. The Overview shows `Loading...` instead of a red `Data fetch failed`; real failures remain errors.
- Auto Drone records `NO_COR3_TAB` and socket/bridge startup failures as `waiting` and retries them. `restore()` marks the restored last run as already viewed so stale session errors do not flash on startup.
- Drone event resolution now sends the event `missionId` (with active-mission fallback), fixing the game-side `missionId must be a UUID` error.
- Market sync retries transient `market-not-reachable`/timeout/socket responses before reporting `MARKET_FETCH_FAILED`.
- Job file references now include nested `condition.details.files`; downloaded-file selection prefers the referenced file or the expected extension and refuses to reuse an unrelated `.bin`/`.12vvsh` file.
- Decrypt loadout analysis is re-read with a short settle window after equipping, so a successful plan is not immediately reported as insufficient power.
- HACK retries now recognize `GAME_HACK_FAILED` messages containing `sai-no-hack-software`/`sai-hack-impossible` and apply the HACK loadout.
- Auto Finish error handling is defensive around missing error details; logs now distinguish `no jobs to run` from selections that skipped jobs.
- The expedition active card and stage stats wrap long location text and are clamped to the panel width.

---

# Part 22 — Longer Market Receive Window and v1-style Update Check (2.0.2-salta.253)

- Market `get.options` / `get.lots` / `get.jobs` requests now allow 35 seconds instead of 15/18 seconds; pending market actions expire after 45 seconds. This covers unstable servers that respond slowly under load.
- Market sync still retries transient `market-not-reachable`, timeout, socket and rate-limit responses before reporting `MARKET_FETCH_FAILED`.
- Update checks now query the GitHub Releases API first, then package metadata from `v2`, `main`, jsDelivr and GitHub raw. Request aborts are disabled by default to match v1; the bridge wait is 120 seconds.
- `ChromePopupPortal.updateCheck()` performs the v1-style direct fetch from the popup/side panel before falling back to the background bridge.
- `api.github.com` is included in host permissions.
- Update failures show a direct link to the Releases page so users can check manually when the network blocks all update endpoints.

---

# Part 23 — Decrypt Loadout Hardware Swap Order (2.0.2-salta.255)

- A decrypt plan could select a valid final CPU/GPU/PSU combination but fail on `equip-cpu` with `not-enough-resources` because the intermediate hardware swap exceeded the currently installed PSU.
- `hardwareOrder()` now simulates both CPU-first and GPU-first intermediate draws against the PSU that will be active at that point and picks an order that stays bootable. A target PSU that can power the current pair is installed first; the CPU/GPU order is then evaluated against that target PSU rather than only the final pair.
- All equipped software is now unequipped before hardware swaps, then the target software is equipped after. Keeping active software during a CPU/GPU swap can make the game reject an otherwise valid plan.
- Loadout traces now include the current CPU/GPU/RAM/PSU/software alongside the selected plan, so future `not-enough-resources` reports can distinguish a bad plan from a bad swap order.


---

# Part 24 — Take Decrypt Jobs Before Loadout and Drone Policy Cleanup (2.0.2-salta.257)

- File Decryption now takes the job before applying the decrypt loadout, matching v1. Previously a loadout failure (`equip-cpu: not-enough-resources`) aborted execution before `job.take`, so every decrypt job stayed unaccepted and was reported as retrying.
- The loadout is still applied before routing to the target server. If it fails, the job remains in the taken/retryable state and can be retried instead of disappearing from the run.
- The integration test now asserts take-before-loadout, and the execution test asserts that a loadout failure keeps the taken job.
- The drone in-mission decision dropdown no longer offers `Veterans first (highest risk)`: drone events do not expose veteran/mercenary data, so the option only duplicated a risk sort. Existing stored `veterans` values migrate to `loot`.
- Expedition/mercenary decisions keep `off`, `loot` and `risk` in the dropdown; the old `veterans` choice became a dedicated switch in a later change.


---

# Part 25 — Preflight, Transition, Mail and Route Access Audit (2.0.2-salta.258)

- `JobPreflight` now mirrors `RouteExecutor`: it checks the current endpoint and its direct/current-node route before falling back to the home route. A target reachable directly is no longer skipped because the home path crosses a maintenance node.
- HACK capability checks consider routes from the current endpoint as well as home. A route that needs no HACK from the current endpoint is not blocked by a home route that does.
- Preflight blocks only `NO_SOFTWARE` and `NO_HARDWARE`. `NO_BOOTABLE_COMBINATION` is treated as a post-take loadout problem, matching the take-first File Decryption flow.
- `LoadoutService` always invalidates its capability cache after a failed or unverified apply, and returns `partial: true` when software/hardware was already changed before the failure. The target software is now re-equipped unconditionally after the hardware swap; it had been unequipped first and could previously be skipped.
- `MailService.claimForSource` marks a source claimed only when the claim completed without failures and without `stashFull`.
- Auto Mail schedules a five-minute retry for transient whole-collect failures (timeout, socket, tab, bridge, temporary).
- Auto Finish's prefetched fast path now checks the retry-exhausted budget, and Job Queue guards a missing auto-dismisser instead of using a non-null assertion.
- Auto Daily no longer calls `solveHack` when the daily state cannot be read; it records a loading/waiting state and uses the existing short-retry schedule.
- `RouteExecutor` ensures target access when the player is already at the target endpoint and reports `accessEnsured` so Job Routing and Valuable do not repeat the login/access command.


---

# Part 26 — Retry Failed Markets Inside the Auto Jobs Queue (2.0.2-salta.259)

- `JobMarketSync.syncAll()` now performs one retry pass for markets that failed transiently on the first pass, inside the same `NetworkOperationQueue` Auto Jobs operation.
- The retry pass waits 1.5–2.5 seconds, refreshes the network snapshot, and retries only transient/network/route failures. Maintenance failures are left for the next scheduled cycle.
- A successful retry replaces the failed market entry, appends its jobs, and publishes the partial snapshot so the UI leaves the "data fetch failed" state without waiting for the next Auto Jobs interval.
- Retry logs use `Market retry complete` / `Market retry failed` with an `attempt: retry` field; initial-pass logs keep their existing messages.
- `isRetryableMarketFailure()` is exported for tests and does not retry `TARGET_IN_MAINTENANCE` / `MAINTENANCE_BLOCKED`.


---

# Part 27 — Loadout Serialization, Best Semantics and Pacing (2.0.3-salta.263)

- `LoadoutService.ensure()` and the manual equip/unequip handlers now share one mutation queue. UI, decrypt, HACK and SEARCH can no longer interleave unequip/equip commands. The runtime is re-read inside the serialized section.
- The capability cache TTL is reduced to 5 seconds, entries are pruned and bounded to 64, and the runtime fingerprint includes hardware consumption/PSU specs. Apply, verify, manual mutations and a game tab becoming ready invalidate the cache immediately.
- `best` semantics changed: when the current hardware can already run the target software, the current plan is kept (no hardware or PSU churn). When a hardware change is required, the highest ability power is selected and the max-PSU policy chooses the strongest bootable PSU. `weakest` still minimizes ability power and PSU.
- The Loadout page button label now says “keep current if sufficient”.
- Apply steps are listed up front, sleep only between commands (not after the last one), support configurable command gaps, and retry a rate-limited command after a 3-second backoff.
- The capability cache key includes PSU policy versions; `MaxPowerPsuPolicy` and `MinPowerPsuPolicy` now use `psuProtection` as an equal-power tie-break before the current-PSU preference.
- `hardwareOrder()` falls back to CPU/GPU before PSU when current hardware specs are missing, instead of assuming zero draw.
- Fallback software (`fallbackToAnyAbility`) is rejected for positive power requirements; it is only valid for the unknown-file-type capability check.
- File Decryption no longer applies DECRYPT before routing. It takes the job, routes/accesses the target, then applies DECRYPT only if the file is not already decryptable. This avoids a DECRYPT → HACK → DECRYPT duplicate swap.
- Valuable SEARCH caches the last successful `(server type, power, strategy)` alongside `LoadoutService.revision()` for at most 30 seconds; consecutive same-type servers skip the read/optimize cycle, while any HACK/manual mutation forces a fresh SEARCH plan.
- The loadout trace now includes strategy, policy ID/version, fallback usage and `keptCurrentHardware`.
- Added tests for current-hardware retention, max-PSU selection after a required swap, PSU protection tie-breaks, fallback rejection, concurrent ensure serialization, rate-limit backoff and software re-equip after a hardware swap.

---

# Part 28 — Release 2.0.3-salta

- Consolidates the post-2.0.2 automation fixes: decrypt jobs take first, market sync retries failed markets in the Auto Jobs queue, and job preflight mirrors direct/current-endpoint routing.
- Loadout changes keep the current sufficient hardware under `best`, serialize UI/automation mutations, shorten capability-cache TTL, retry rate-limited commands, and avoid a duplicate DECRYPT→HACK→DECRYPT swap.
- Mail partial claims stay retryable, transient Auto Mail failures retry in five minutes, Auto Daily waits when its state is unavailable, and target access is ensured when the player is already at the target endpoint.
- Release identity: `package.json.version = 2.0.3`, `cor3Fork.releaseLabel = salta`, tag `v2.0.3-salta`; the local build counter remains separate from the release version.


---

# Part 29 — Version Header in Automation Debug Logs (2.0.3-salta.264)

- The background worker now writes `COR3 Helper initialized — <version>` to the global log at startup, including `version`, `displayVersion`, `build`, `phase` and `initializedAt`.
- The Automation/Developer debug console prepends a synthetic status line on every load/refresh: `COR3 Helper <version> · logs loaded/refreshed · N line(s)`, with the run ID and reason in `data`. It is included in Copy/Export but not persisted into the background buffer.
- The first line therefore always identifies the running build, even when the underlying log buffer contains older session lines.
- Log refresh triggers documented: initial Developer page load, manual Refresh, live refresh every 2 seconds while an automation is running, Auto Jobs/Auto Daily portal events, and tab/page re-entry.
- Global logs remain capped at 500 entries, persisted in `chrome.storage.session` for up to 24 hours, and cleared by the DevTools Clear action; run logs remain in-memory per run (20 runs × 500 lines).


---

# Part 30 — Decrypt File Type Isolation (2.0.3-salta.265)

- `decryptFileType()` now reads file extensions only from decrypt-related conditions (`DecryptFile`, `DecryptDownloadedFile`). A download/upload condition carrying a generic `.enc` or `.bin` no longer overrides the real decrypt extension (for example `.eb52x`).
- Concrete file names from the decrypt condition, `fileInfo`, and the downloaded file are considered, and a real format is preferred over a generic `.enc`/`.bin` wrapper.
- `findDownloadedFile()` uses decrypt-only condition references and requires `job.fileInfo`/reference matches to match the resolved expected extension. This prevents selecting an unrelated `.enc` download by ID/name.
- Added tests for `.enc` plus `.eb52x` in mixed conditions, generic decrypt extensions, downloaded-file preference, and mixed download/decrypt references.


---

# Part 31 — Download Suffix, Lock Diagnostics and Bridge Guard (2.0.3-salta.266)

- Data Download/Decrypt & Extract now matches a downloaded encrypted file by base name when the server file suffix changes (for example `report_8918.dat` → `report_8918.eb54x`).
- The decrypt target prefers the actual downloaded file name (`preferFileName`) over a server-side/condition suffix, while still preferring real formats over `.enc`/`.bin`.
- Decrypt preflight treats `.enc`/`.bin` as unknown wrapper extensions and falls back to “owns any DECRYPT software” instead of blocking on the wrapper.
- Auto Expedition logs the rejected candidate list (status, market, cost, risk) and the active max-price/mode when no mercenary matches; selection behavior is unchanged.
- Auto Finish “selection skipped every job” and run selection logs now include per-job skip reasons and minigame lock expiry, making locked jobs distinguishable from capability/type/completion skips.
- `BridgeServer` no longer throws while auditing a malformed `{ ok: false }` handler result; the Auto Finish run handler also supplies a fallback error object. This addresses the observed `auto-finish.run: Cannot read properties of undefined (reading 'code')` failures.
- Added tests for changed download suffixes, downloaded-file preference, and generic `.enc` preflight fallback.


---

# Part 32 — Expedition Total Cost Cap (2.0.3-salta.267)

- Expedition configure responses can contain both a root `cost` (initial hire fee) and a nested `totalCost` (final cost). `totalCostInfo()` now searches for an explicit `totalCost` at any depth before falling back to `cost`/`price`.
- `ExpeditionService.candidates()` marks a candidate `costEstimated: true` when only the initial price is available. `selectMercenary()` excludes estimated candidates whenever a max-price cap is enabled, so an unknown initial fee cannot pass as the total.
- `ExpeditionService.configure()` now returns the configured response instead of discarding it.
- Before the irreversible launch, `launchExpedition()` verifies the configured total cost against the cap and aborts with a logged error if the total is unavailable or exceeds the cap. This prevents a launched expedition from exceeding the configured maximum even if candidate ranking used a different cost value.
- Auto Expedition diagnostics now include `costEstimated` per rejected candidate.
- Added tests for nested totalCost preference, price-only estimation, candidate extraction, and capped selection.


---

# Part 33 — Release 2.0.4-salta

- Release `2.0.4-salta` consolidates the post-2.0.3 fixes: expedition total-cost cap and configured-cost launch guard, decrypt/download suffix isolation, bridge audit guard, Auto Expedition/Auto Finish skip diagnostics, and version headers in automation debug logs.
- Release identity: `package.json.version = 2.0.4`, `cor3Fork.releaseLabel = salta`, tag `v2.0.4-salta`; the local build counter remains separate.


---

# Part 34 — Zero-Power Decrypt Analysis Retry (2.0.4-salta.269)

- `canDecrypt=false` with `decryptPower=0` after a loadout is ambiguous: it can mean already decrypted, stale analysis, or no decrypt software. The job service now attempts `decrypt.file` instead of immediately returning `DECRYPT_POWER_INSUFFICIENT`.
- The game's `file-already-decrypted` / `cannot-read-sai-file` path still completes the job; missing software/other failures propagate as retryable action errors.
- Added concise diagnostics: `Decrypt loadout ready` (target, required/plan power, software/hardware) and `Decrypt analysis after loadout` / `Decrypt power still insufficient after loadout`.
- Added a regression test for the stale/zero-power attempt path.


---

# Part 35 — Loadout Latency and Take-First Decrypt Locks (2.0.4-salta.270)

- Loadout `get.options` requests now allow 35 seconds in both the content bridge and the game socket hub (previously 18 s / 15 s), covering slow responses that were being reported as `RUNTIME_UNAVAILABLE`.
- `LoadoutService` now caches optimized plans for 60 seconds by ability/target/requiredPower/strategy/policy plus the runtime fingerprint. Repeated decrypt jobs with the same target avoid recomputing the exhaustive plan; inventory/catalog changes invalidate the fingerprint.
- Decrypt jobs are no longer blocked by the minigame-lock preflight. They are taken first and the execution service re-checks the lock after take, so the job is visibly accepted before a lock failure/retry.
- Added a preflight test for taking a File Decryption job while the minigame is locked.


---

# Part 36 — Complete Claimable Jobs Before Locks/Budgets (2.0.4-salta.271)

- Auto Finish now treats `alreadyTaken && canComplete` jobs as claim-only. They bypass retry-exhausted budgets, minigame locks and the completed-job cache, because only `job.complete` remains; no minigame needs to run.
- This prevents a decrypted/claimable job from being stranded when a stale lock or retry budget still applies. `JobExecutionService` already returns to `complete()` before take/preflight for this state; the selection layer now lets those jobs reach it.
- Added a regression test for completing a claimable taken job without taking it again.
- Carried the loadout latency work: 35 s `get.options` timeouts, 60 s optimized-plan cache, and take-first handling for decrypt jobs while the minigame is locked.


---

# Part 37 — Release 2.0.5-salta

- Release `2.0.5-salta` consolidates the post-2.0.4 loadout and completion fixes: 35 s loadout request window, 60 s optimized-plan cache, take-first decrypt jobs during minigame locks, zero-power decrypt attempts, claim-only completion bypassing stale locks/retry budgets, and expedition/download/bridge hardening.
- Release identity: `package.json.version = 2.0.5`, `cor3Fork.releaseLabel = salta`, tag `v2.0.5-salta`; the local build counter remains separate.


---

# Part 38 — Dedicated Get Rid of Veterans Switch

- Expedition and mercenary raw schemas now retain `mercenary.rank`; mapped domain objects expose `rank` / `mercenaryRank` so the active expedition's mercenary level can be identified.
- `mercGetRidOfVeterans` is a separate setting (default off). When it is on and the current expedition mercenary rank is `VETERAN`, automatic event responses use the high-risk comparator (`riskModifier` desc, then loot and success chance). Non-veteran expeditions and the drone flow are unchanged.
- The old `mercDecisionPolicy='veterans'` value is migrated on read to `mercGetRidOfVeterans=true` plus `mercDecisionPolicy='loot'`; the value remains schema-valid internally but is no longer offered in the UI.
- Decision policy `off` still wins: no automatic response is sent even if the new switch is enabled.
- Auto Expedition and manual `expeditions.autoRespond` / `expeditions.autoSend` commands pass the switch into `ExpeditionService.autoRespond`; trace logs include `effectivePolicy` and `isVeteran`.


---

# Part 39 — Poll Stale Market Resets Sooner (2.0.5-salta.273)

- Auto Jobs previously waited the configured interval (often 60 minutes) when every cached market reset time was already in the past. The game had not published the next reset yet, so new jobs that appeared after a reset stayed invisible until the interval or a manual/forced run.
- `scheduleNextRefresh()` now detects an all-stale reset snapshot and polls at `min(configured interval, 10 minutes)` until a future reset or new jobs appear.
- A regression test covers the stale-reset schedule.


---

# Part 40 — Wake at Market Reset Countdown (2.0.5-salta.274)

- Auto Jobs now always considers future market `resetAt` values when scheduling, even when current jobs are still pending. It wakes at the earliest reset + 30 s if that is sooner than the normal polling interval; otherwise it keeps the normal interval.
- This makes the market refresh countdown trigger an actual refresh instead of waiting up to the full Auto Jobs interval after a reset.
- Added a regression test for a future reset arriving before the interval while jobs are still pending.


---

# Part 41 — Auto Jobs state truth, retry policy and market freshness (2.0.6-salta.279)

- Every Auto Finish cycle now persists and publishes a report, including "nothing runnable" passes. Previously a blocked cycle returned early, so the UI kept the previous run report and could show a claimable job with no tag at all.
- Job status tags are derived from persisted completion state (`completedJobs`) first, then the latest run report, then the live snapshot (`ready to claim`). A completed job always shows `done` for its market reset.
- Failed markets keep the previous per-job report rows and are marked `stale`; the market list and Overview show the last refresh age.
- Claim-only jobs (`alreadyTaken && canComplete`) are selected before target-server, type, lock and retry-budget checks, and completion no longer requires a target server. This fixes claimable decrypt jobs being skipped after manual minigames.
- Retry budgets ignore network/maintenance/minigame-lock failures, refresh after a 10-minute quiet period, and are reconciled when the market reset changes. Minigame locks are reconciled with the reset and cleared by a force run.
- Removed the hardcoded D4RK RM7CE bug filter; the affected job types are attempted normally again.
- Market sync fetches `get.jobs` first and treats options/lots as optional parallel requests, so a slow shop does not hide jobs. A fresh, fully healthy snapshot suppresses repeated ready-driven full refreshes. The market retry delay is longer, and game-pushed snapshots also update the persisted market cache.
- Added version label normalization: a display version keeps only the newest build counter (`2.0.5-salta.272` instead of `2.0.5-salta.272.270`).


---

# Part 42 — Per-market refresh and push-first cache (2.0.6-salta.279)

- Auto Jobs no longer refresh all four markets on every trigger. `ensureInfo` selects only markets whose `updatedAt` is older than their TTL: 60 seconds in steady state, 15 seconds within two minutes of a known reset. A recent game push therefore makes a ready/scheduled pass a no-op.
- A trigger that arrives while a cycle is running is coalesced and re-checked after the cycle instead of being dropped.
- The deferred retry pass and the Auto Finish retry alarm refresh only the markets that still have retryable work.
- Options/lots are cached in the content script for five minutes; market refreshes only fetch `get.jobs` in steady state.
- The network map TTL is 60 seconds. Single-market syncs reuse the cached map and force a refresh only when routing fails; the job preflight refreshes a maintenance-blocked map after 30 seconds instead of 120.
- Market reports preserve rows for markets that were not refreshed, so per-market passes do not blank statuses for the other markets.


---

# Part 43 — Remove Local Build Counter

- `cor3Fork.build`, `npm run bump:build`, the `bump.ts` tool, `COR3_BUILD`, and the `__COR3_BUILD_NUMBER__` bundle constant have been removed. Local and release builds now share the same `<version>-<releaseLabel>` identity.
- `build.js` no longer appends a counter to `version_name`; CI verifies the manifest against `version + releaseLabel` only.
- Popup version info, the Settings footer, the debug-log version header and the startup diagnostic no longer carry a build number.
- Update checks compare release versions only. Remote packages that still contain legacy `cor3Fork.build` metadata are tolerated, but the field is ignored.
- Historical release notes retain their original build-number labels; active status sections, README/contributing guidance, the PR template and ADR rules no longer reference a local counter.

---

# Part 44 — update.json Version-Code Update Check

- The update checker now reads a single file, `https://raw.githubusercontent.com/huoyan1231/cor3-helper-v2/refs/heads/v2/update.json`, replacing the GitHub Releases API and the multiple remote `package.json` mirrors. One `fetch` per check (`cache: no-store`, optional abort timeout).
- The file carries `versionName` (display only), `versionCode` (integer used for comparison), and an optional `releaseUrl`. It is validated with Zod at the boundary.
- Displayed versions no longer carry the `-salta` suffix: `update.json` publishes `versionName: 2.0.6`, `build.js` writes `manifest.version_name` from `package.json.version` directly, and the Settings footer shows the plain version. Release tags and ZIP artifact names still use `v<version>-salta`; CI and release workflows verify `manifest.version_name` against the plain package version.
- `UpdateChecker.check(currentVersionName, currentVersionCode)` marks an update available only when the remote `versionCode` is strictly greater than the local one. `latest` is the remote `versionName`; the download link prefers the remote `releaseUrl` and falls back to `https://github.com/huoyan1231/cor3-helper-v2/releases/latest`.
- The local version code comes from a new independent `cor3Fork.versionCode` in `package.json` (initial 279, matching the remote baseline), injected by `build.js` as `__COR3_VERSION_CODE__` into every bundle. `toVersionCode()` normalizes the injected value to a non-negative integer; the previous build number is not restored.
- Both check paths pass the local version code: background `system.updateCheck` via `core.appVersionCode()`, and `ChromePopupPortal.updateCheck()` on its direct path before the bridge fallback. `UpdateCheckResult` / `UpdateCheckView` shapes are unchanged, so bridge schema, hooks, and UI are untouched.
- `manifest.json` host permissions are now `https://raw.githubusercontent.com/huoyan1231/cor3-helper-v2/*` for update checks (plus the three cor3.gg hosts); the old `cdn.jsdelivr.net`, `github.com/SaltApocalypse`, and `api.github.com` permissions were removed.

---

# Part 45 — Decrypt file matching, minigame locks and worker log noise (upstream/v2-test snapshot)

- A downloaded encrypted file is now matched to a job by the base name from its decrypt conditions as well as the file id/name. Previously `Decrypt & Extract` tried to match `export_9724.txt` against `export_9724.ab52p`, found nothing, and then attempted completion, producing `job-conditions-not-met`.
- The `alreadyTaken` completion fallback for a missing decrypt file was removed. It masked the real file-matching failure and consumed retry budgets.
- Decrypt jobs are no longer taken while the game reports a global minigame lock. The Auto Finish selection reads the lock once, skips decrypt jobs with a lock reason, and schedules the retry at lock expiry. The execution service and preflight also refuse to take a decrypt job while locked.
- The minigame solve path now uses the same auto-solver switches as the background tick. A disabled solver returns immediately (`solver disabled for <kind>`) instead of waiting 30 seconds; the job is skipped as a capability gap and gets a 10-minute cooldown, and the detected kind/result is logged.
- When every decrypt minigame solver is disabled, the decrypt preflight skips the job before take.
- Startup no longer runs a full market refresh on every service-worker restart when a persisted snapshot exists. A `system` initialization line is logged once per browser session; later worker starts log at debug level.
- Network market sync waits briefly after an endpoint change and retries transient `market-not-reachable` responses three times with increasing delays.

# Part 46 — Drone mission tracker page (v2.2.0)

A standalone **Drone Task** tab tracks the game's 15-step drone-build quest. It reads the live warehouse from the existing `inventory.view` bridge and combines it with both locally persisted checkboxes and live game-WS progress to show, per group, what is still missing, how much, which groups can be skipped with CR, and the wait time where relevant.

- **Static catalog** in `src/domains/drone-mission/catalog.ts`: item names are the English names from the authoritative task document and match the warehouse's native English `name` field by name (normalized: trim/lowercase/collapse spaces). Warehouse item names pass through from the game protocol untranslated, so same-name matching works; known spelling variants (e.g. `Holocene`/`Holoscene Holographic cable`) are covered with `aliases`. The 15-step skeleton (numbers, English titles, Chinese notes, stable group ids and `subtaskKey` links) comes from `drone-build/list.history`; item `itemConfigId`s confirmed by live `get.page` frames are kept for exact matching (step 7) with name matching as fallback.
- **Live WS capture**: `GameSocketHub` caches the parsed payloads of `drone-build/get.page` and `drone-build/list.history` directly (frame-log text is truncated, so it cannot be parsed). `normalizeDroneBuildSnapshot()` in `src/contracts/drone-build.ts` unwraps the `{ event, data, requestId }` envelope and merges both payloads into a stable, Zod-validated snapshot that survives game-added fields via `.passthrough()`.
- **New bridge command**: `droneBuild.view` follows the existing background → content → main-world tab-proxy path (`V2_DRONE_BUILD_VIEW` / `game.droneBuildView`), mirroring `devtools.wsLogs`. `PopupPortal.droneBuildView()` exposes it; no other bridge contract was widened.
- **Progress source isolation**: `progressFromDroneBuild()` maps WS COMPLETED steps and completed subtask keys to `MissionProgress` (via `subtaskKey` → group id), plus `workshopChoice` → the `s2-choice` option. When the game reports any ACTIVE/COMPLETED step, WS progress automatically takes precedence over manual checkboxes; without a snapshot, checkboxes remain the source. `MissionWsStatus` on the view model exposes the current step, capture time and per-subtask `BUY`/`BARTER` variants so the UI can badge auto-progress and buy/barter choices. `compute.ts` and aggregation logic are unchanged by the source swap.
- **Pure computation** in `compute.ts` matches warehouse items first by `itemConfigId` and falls back to display name (with aliases). Repeated requirements merge by id or name. CR is split into two independent figures: `requiredCr` (cr-only steps/debts) and `skippableCr` (skipping item groups) — never added together.
- **Persistence reuses settings**: `droneMissionTracker` fields backfilled by Zod defaults; `completedSteps` range widened to 1–15. Writes go through `settings.update`. Manual checkboxes are still persisted as the WS-unavailable fallback.
- **UI wiring**: `DroneMissionPanel` + `useDroneMissionTracker` load the WS snapshot on mount and expose a reload button; `DroneMissionPage` shows an auto/manual progress badge, the current game step, per-subtask `BUY`/`BARTER` tags, the global shortage table and refresh/clear controls. Styles live under `.v2-dm-*` in `html/popup.css`.
- **Long-lived persistence**: live snapshots are persisted by the `droneBuild.view` handler into `DroneBuildSnapshotStore` (`v2.droneBuild.snapshot`, registered as `core.stores.droneBuildSnapshot`). The handler writes on every live capture and falls back to the last persisted snapshot when no game tab is available, so progress and item ids survive tab reloads and extension restarts. `portal.droneBuildView()` now returns a `DroneBuildView` wrapper (`snapshot` + `source: live|persisted|none` + `storedAt`) instead of a bare snapshot.
- **Diagnostics**: the page renders a data-source block built by `buildDroneMissionViewModel()` (`MissionDiagnostics`): source, whether `list.history` and `get.page` were captured, how many steps the game reports COMPLETED, and the last capture/save timestamp. This makes it immediately clear which frame is missing when completed steps are not recognized.

**Follow-up / open item:** populate `itemConfigId` for every catalog item as the game reveals each step's `get.page` frame; most items currently match by English name only. At incrementally confirmed ids, exact matching takes precedence automatically. Step 15 (Transfer) is a 4,325 CR fee per the task document. The WS capture itself is in-memory (like `frameLog`) and only refreshes while the game tab emits frames, but the last snapshot is now persisted via `DroneBuildSnapshotStore`, so a previously captured state remains available after reload.

---

# Part 47 — Wings of Mars tab, auto visibility and WS stability (v2.3.0 / v2.3.1)

Follow-up to Part 46. Version labels below are release tags; the tab itself was renamed and the WS capture path stabilized.

- **Tab rename / ordering / visibility**: the former *Drone Task* tab is now **Wings of Mars** (`nav.droneMission` → `火星之翼` / `Wings of Mars`) and sits immediately after the Game tab. Navigation order/visibility is a pure function `buildNavPages()` in `AppShell.tsx`. A new `hideWingsOfMars` setting (Zod default `true`, i.e. **hidden by default**) lives in `contracts/storage.ts` and is toggled in the basic settings section via the existing `changeQol` path. When hidden, `SidePanelApp` redirects an active `droneMission` page back to `game`.
- **Auto visibility**: `useWingsOfMarsVisibility` runs once per popup/session from `SidePanelApp` (so it works even while the tab is hidden and its page never mounts). It queries `portal.droneView()` first: if the drone reports durability and battery capacity (`DroneState.drone !== null`, `maxDurability > 0 && maxBattery > 0`) the Wings of Mars quest is considered complete and the tab is hidden. Otherwise it queries `portal.droneBuildView()` and, on a `live` snapshot, reveals the tab to track progress. The drone query is first so the build query is skipped once complete, avoiding extra WS commands. It replaces the earlier reveal-only `useWingsOfMarsAutoReveal` hook.
- **Tab-command whitelist fix**: `V2_DRONE_BUILD_VIEW` and `V2_DRONE_BUILD_REFRESH` were missing from `tabCommandSchemas`, so the content script rejected them as `INVALID_TAB_COMMAND` before the snapshot handler ran — frames were captured all along but the background could not retrieve them. Both are now registered (empty payload), with a guard test covering every dispatched `V2_*` tab command type.
- **Active refresh**: `droneBuild.view` tries an active `V2_DRONE_BUILD_REFRESH` first (main-world `game.droneBuildRefresh` → `GameSocketHub.refreshDroneBuild()` issuing `get.page` + `list.history`), then the passive cached view, then the persisted snapshot. This makes diagnostics populate without relying on the game emitting frames on its own.
- **`not-joined` fix**: the helper and game share one WebSocket. `refreshDroneBuild()` previously force-left the `drone-build` room, which evicted the shared socket from the room while the game still believed it was joined, so the game's commands were rejected with `not-joined`. It now only re-asserts membership with an idempotent `join-room` (unlike `getStash()`/`getMail()`, which own their rooms and may force-leave safely).
- **UI**: the WS diagnostics block moved to the bottom of the page behind a collapsible toggle (collapsed by default); each step card is collapsible with only the current WS step expanded by default. The wide global-shortage table raised the popup's min-content width and widened the whole popup; `.v2-dm-page`, its sections and `.v2-dm-table-wrap` now use `min-width: 0` / `max-width: 100%` so `overflow-x: auto` scrolls inside the table instead of widening the popup.
- **Versioning**: `cor3Fork.versionCode` now increments by exactly 1 on every commit (AGENTS.md hard rule 11); `bump.mjs` (`npm run bump -- <x.y.z>`) updates version fields + versionCode, builds, commits and creates the annotated `v<x.y.z>` tag in one shot. `update.json` remains the remote release baseline and is never bumped locally. v2.3.0 and v2.3.1 were tagged this way.

---

# Part 48 — Update check uses semantic version, not the commit counter (v2.3.1)

- **Problem:** `cor3Fork.versionCode` increments on every commit, including commits with no release. Using it as the update-detection baseline made `update.json` fragile: a remote integer higher than the installed build's counter produced an "update available" prompt with no corresponding release. The integer has two conflicting roles — per-commit build counter and release baseline.
- **Fix:** `UpdateChecker.check()` now takes only `currentVersionName` and decides with `isNewerVersion(remote.versionName, currentVersionName)`. `src/kernel/version.ts` adds pure `parseVersionCore()` (splits `major.minor.patch`, ignores `-salta`/`+build` suffixes, returns null on malformed input) and `isNewerVersion()` (strict numeric comparison, fails closed on invalid input). The remote `versionCode` is still required by the `update.json` schema for file compatibility but is intentionally ignored by the comparison.
- **Callers:** `chrome-popup-portal.ts` keeps its direct-check path but passes only `versionInfo().versionName` (the `__COR3_VERSION_CODE__` local read and `toVersionCode` import were removed); the background `system.updateCheck` handler passes only `deps.core.appVersion()`. `appVersionCode()` remains in `core.ts` as an internal detail only.
- **Rule change:** AGENTS.md Version code rule now states the counter is internal and explicitly not used for update detection. Regression tests cover "higher remote versionCode alone does not prompt" and "higher remote versionName prompts even with lower versionCode".

---

# Part 49 — One-click inventory sale except Artificial milk (v2.4.0)

A new **Sell all except Artificial milk** button in Game → Inventory → Batch sell sells every `COMMON`/`RARE` stack by name except the game item `Artificial milk`.

- **Domain filter**: `InventoryBatchSellFilter` gains optional `excludeNames` (case-insensitive exact-name skip) and `allowCraft` (defaults to `tag === 'craft'`). `planInventoryBatchSell()` applies both; protection above RARE / non-sellable / zero-price is unchanged. Two-click confirmation flow is owned by `useInventory`, reusing the existing preview → confirm → sell pattern.
- **Bridge contract**: `inventory.previewFilter` / `inventory.sellFilter` requests accept the two optional fields via Zod (`.strict()`), and `PopupPortal.previewInventoryFilter()` / `sellInventoryFilter()` forward them as `options`. The action passes `tiers: ['COMMON', 'RARE']`, `tag: 'any'`, `excludeNames: ['Artificial milk']`, `allowCraft: true` so craftable low-tier stacks are included as the request specified.
- **UI**: `InventoryPage` renders the button beneath the existing filtered Sell button; it is disabled while any inventory action runs and switches to a confirm label on first click. `GamePanel` wires `sellAllExceptMilk` / `sellAllExceptMilkConfirm` through `InventoryState`. Chinese strings added to `src/ui/i18n-messages.ts`.
- **Tests**: `src/domains/inventory/model.test.ts` now covers case-insensitive name exclusion and the combined `excludeNames + allowCraft` plan. TypeScript, oxlint, Vitest and the production build all pass.

---

# Part 50 — Wings of Mars tracker state survives tab switches (v2.4.0)

- **Problem:** `useDroneMissionTracker()` was called inside `DroneMissionPanel`, which only mounts while `activePage === 'droneMission'`. Its `wsView` (the `droneBuildView()` WS snapshot) was component-local state, so switching to another tab unmounted the panel and discarded it; returning re-ran the mount `useEffect` and had to re-fetch the snapshot. Manual checkbox progress was unaffected because it lives in persisted settings.
- **Fix:** the tracker is now composed once in `SidePanelApp` (next to `useInventory`) alongside the other domain hooks, so the snapshot is held for the popup/session lifetime and is not re-fetched on every tab visit. `DroneMissionPanel` became a pure display component receiving `tracker` plus inventory status/feedback props; it no longer imports `PopupPortal` or any hook. `SidePanelApp` passes the shared `droneMission` tracker into the panel.
- **Scope:** no bridge contract, domain logic or persisted shape changed; only UI composition. TypeScript, oxlint, Vitest and the production build pass.

---

# Part 51 — Per-item quantity modal with sell-all-same shortcut (v2.4.0)

- **Investigation:** before this change the per-item quick **Sell** overlay called `sellInventoryItem(itemId, 1)` — a fixed single item, no way to pick a count or sell every stack of the same item at once. The bridge (`portal.sellInventoryItem(itemId, quantity?)`) and `InventoryItemSellService` already support a quantity, so the gap was UI-only.
- **UI:** clicking the quick Sell overlay now opens a `Modal` (`v2-stash-sell-modal`) showing item name, tier, unit price and total available count. A number input accepts 1..group-total (clamped), an estimated income is shown, and a **Sell all same items (N)** button fills the full group count. `InventoryGroup` now keeps every matching stack (`items[]`) rather than only the first, so one group can span multiple physical stacks of the same `itemConfigId`.
- **Action:** `useInventory.sellInventoryItem()` now takes `(stacks, quantity, groupKey)`, walks the group's stacks in order calling `portal.sellInventoryItem()` per stack until the requested quantity is fulfilled, and aggregates sold quantity/value plus any failure. The status message summarizes the sale; `sellingGroupKey` replaces the old `sellingItemId` so all overlays of the selling group show "Selling…" and concurrent sales are blocked.
- **Scope:** no bridge contract, Zod schema or domain logic changed — the quantity path uses the existing `inventory.sellItem` command. Chinese strings added to `src/ui/i18n-messages.ts`; styles under `.v2-stash-sell-modal`. TypeScript, oxlint, Vitest and the production build pass.

---

# Part 52 — Sell items surplus to the Wings of Mars mission (v2.4.0)

- **Feature:** a **Sell surplus items** button on the Wings of Mars page sells everything the drone mission does not need, plus the quantity above the mission requirement for items it does need. Only `COMMON`/`RARE`, sellable items with a positive price are sold.
- **Domain:** new pure `planMissionSurplusSell()` in `src/domains/drone-mission/surplus-sell.ts` walks the catalog + progress, reserving each unfinished/unskipped item group's required quantity and treating done/skipped groups (and completed steps) as no longer needing their items. Matching mirrors `computeDroneMission`: exact `itemConfigId` first (and when it hits, name/alias stacks are not double-reserved), then name/aliases. Each remaining stack contributes only its surplus; unrelated stacks are fully sold. Returns entries with per-stack sell quantity/value plus totals and kept-kind count. Six unit tests cover surplus, unrelated items, id-vs-alias matching, tier filter, price/sellability filter and released reservations.
- **Progress alignment:** `effectiveMissionProgress()` is exported from `view-model.ts` and reused by both `buildDroneMissionViewModel()` and the sell plan, so the plan always reflects the WS-driven progress the page displays.
- **Execution:** `useDroneMissionTracker()` now receives `reloadInventory`, exposes `surplusPlan` / `sellSurplus` / confirm state, and executes the plan via `portal.sellInventoryItem()` per entry with a two-click confirm. The page shows a `Modal` listing each stack and its value; styles under `.v2-dm-sell-surplus` / `.v2-dm-surplus-*`. No bridge or schema changes. TypeScript, oxlint, Vitest and the production build pass.

---

# Part 53 — Full-test pass bug fixes (v2.4.0)

A full verification run (typecheck, Vitest, oxlint, build) plus a review of the recent sell-path changes found and fixed several real defects; `format:check` still fails repo-wide on all files (pre-existing formatting/line-ending debt, not part of the Definition of Done).

- **Stale two-step confirmation:** `loadInventory()` now clears `sellConfirm` and `sellAllExceptMilkConfirm` whenever a fresh stash arrives, so a confirmation armed against one stash cannot authorize a sale after mail auto-claim, tab-switch reloads or any other inventory refresh.
- **Stuck selling lock:** `useInventory.sellInventoryItem()` now uses a ref lock plus `try/finally`, sets `inventoryBusy` for the whole cross-stack loop, refreshes the stash before writing the final status, and reports any unsold remainder. A thrown portal error can no longer leave every Sell button disabled.
- **Redundant sell-surplus confirm state machine:** removed the internal toggle; the confirmation `Modal` is now the single confirmation step. `sellSurplus()` executes directly, closing the modal on confirm and blocking close while selling. Success/failure are split into separate `status` / `error` fields so the result is no longer rendered with the error style.
- **Surplus matching could sell needed items:** `planMissionSurplusSell()` now accumulates aliases from every requirement sharing a key and uses two-phase assignment (exact itemConfigId stacks first, then name/alias stacks only to cover a shortfall). Previously a static "id matched" flag could skip alias stacks entirely when id stacks were insufficient. Added tests for shortfall coverage and multi-alias accumulation (587 tests total).
- **Verification:** typecheck, 587 Vitest tests, oxlint and production build all pass.

---

# Part 54 — Restore versionCode-based update detection + bump syncs update.json (v2.4.1)

- **Decision reversal (supersedes Part 48):** `update.json` was never edited by ordinary commits, so a versionCode-based check does not produce the false prompts Part 48 worried about. Update detection is restored to integer comparison: `UpdateChecker.check(currentVersionName, currentVersionCode)` prompts only when `remote.versionCode > toVersionCode(localCode)`. `versionName` remains display-only. The semantic-version helpers `parseVersionCore()` / `isNewerVersion()` and their tests were removed from `src/kernel/version.ts`.
- **Callers:** the popup direct-check passes `toVersionCode(__COR3_VERSION_CODE__)`; the background `system.updateCheck` handler passes `deps.core.appVersionCode()`. Both version sources are normalized through `toVersionCode()`.
- **Release baseline:** `bump.mjs` now mirrors the post-bump `versionName` and `versionCode` into `update.json` and includes it in the bump commit/tag. The current baseline was synced to the existing `v2.4.1` tag values (`2.4.1` / `317`). Ordinary post-release commits raise only the local counter, leaving the remote baseline unchanged — no false prompt.
- **Tests:** `update-checker.test.ts` rewritten around versionCode (remote higher prompts, equal/lower does not, name-only change does not, invalid local code normalizes to 0). AGENTS.md Version code rule and this inventory's current-state summary updated. TypeScript, oxlint, Vitest and the production build pass.

---

# Part 55 — Force server maintenance from Valuable Search & Sale (v1 parity)

- **Restored v1 behavior:** v1's Auto Valuable Seller had a `Force selected!` maintenance tab that repeatedly sent `file.search-valuable` to upcoming-maintenance servers until the game pushed them into maintenance. This is now reimplemented in v2 inside the existing "Valuable Search & Sale" card as a `Force maintenance` button, with cancel and progress reporting sharing the search/sell run pipeline.
- **Domain (`src/domains/valuable/maintenance.ts`):** `planMaintenanceTargets()` selects servers that are not already in maintenance and have a `timeUntil` value, ordered furthest-first by route length then name (v1's `getServerPathLength` order). `maintenanceStarted()` considers a server started when `active` is true or a future `endsAt` is present — v1 confirmed via `maintenanceEndsAt`, and some game states set that field before `isInMaintenance` flips.
- **Application (`src/application/valuable/maintenance.ts`):** `MaintenanceForceService.force()` is browser-free and port-driven. It force-refreshes the network map (`snapshots.get(true)` → live `get.map`), then for each target ensures the SEARCH loadout (shared `ValuablePreSearchHook`) and issues up to 50 `server.searchFiles()` calls (`file.search-valuable`), re-fetching the map after each until maintenance is confirmed. Supports `shouldStop`, injected `sleep`, progress callbacks, per-server and total summaries. Defaults: 50 attempts, 600 ms between searches, 1500 ms between servers.
- **Background wiring:** `MaintenanceForceService` is composed in `createAutomationRuntime` with `game.valuableAdapter`, `game.snapshots` and the shared SEARCH loadout hook. `ValuableCoordinator.runMaintenance()` runs it through `networkOps` and publishes `valuable.progress` run logs. New bridge command `valuable.forceMaintenance` uses the same `valuableRunSchema`; `valuableRunStateSchema` now accepts `operation: 'maintenance'` and a union of search/sale and maintenance progress shapes. `activity.state` labels the maintenance run correctly.
- **UI:** `PopupPortal.forceMaintenance()` → `useValuable.startValuableOperation('maintenance')` → `ValuableSellerCard` button/progress; `ValuableOperation` and `MaintenanceForceProgress` are exported from the popup portal contract. `AGENTS.md` gained a Force maintenance section; i18n Chinese messages added for all new strings.
- **Tests:** new domain tests cover target selection/order and the `endsAt`-before-`active` detection; new application tests cover success after repeated searches, max-attempt failure and pre-search hook failure. The background bridge contract test includes `valuable.forceMaintenance`. typecheck, Vitest, oxlint and production build pass.

---

# Part 56 — Manual server selection for force maintenance (v1 parity)

- **Restored v1 interaction:** v1's maintenance tab listed every server with `timeUntilMaintenance` or `maintenanceEndsAt`, showed a live countdown and `UPCOMING` / `IN MAINTENANCE` status, allowed checking only upcoming rows, and offered a `Force selected!` button. This is now available in `ValuableSellerCard` under the "Maintenance candidates" section; the earlier one-click `Force maintenance` (all upcoming, furthest-first) remains.
- **Domain (`src/domains/valuable/maintenance.ts`):** `MaintenanceTarget` now carries `timeUntil: string | null`, `endsAt: string | null` and `active: boolean` alongside `distance`. `listMaintenanceCandidates()` returns all servers with maintenance info in the v1 UI order (already-in-maintenance first, then by next time). `planSelectedMaintenanceTargets(snapshot, ids)` resolves explicit ids in furthest-first execution order; `planMaintenanceTargets()` keeps the original upcoming-only behavior for the no-selection path.
- **Application (`src/application/valuable/maintenance.ts`):** `MaintenanceForceService.listTargets()` force-refreshes the map and returns the candidates. `MaintenanceForceControl.selectedIds` narrows `force()` to explicit ids; empty/undefined keeps the force-all-upcoming path.
- **Bridge and UI:** new `valuable.maintenanceTargets` command exposes candidates; `valuable.forceMaintenance` now accepts optional `serverIds` (max 32) via `valuableMaintenanceSchema`. `PopupPortal.maintenanceTargets()` and `forceMaintenance(runId, serverIds?)` feed `useValuable`, which polls candidates on the automation page and refreshes them after a run. `ValuableSellerCard` renders checkbox rows with a 1 s countdown; already-in-maintenance rows are shown but disabled, matching v1. Styles `.v2-maint-*` added to `src/html/popup.css`; i18n Chinese messages added for all new strings.
- **Tests:** domain tests cover candidate listing/order and selected-id resolution; an application test confirms only selected servers are searched. typecheck, 595 Vitest tests, oxlint and production build pass.

---

# Part 57 — Refine maintenance selection UI: confirm, select-all, no one-click button

- **UI-only change:** removed the standalone one-click `Force maintenance` button from `ValuableSellerCard`'s action row; only the running-state `Cancel force` button remains there. Maintenance is now exclusively started from the candidate list.
- **Renamed and confirmed:** `Force selected!` became `Force maintenance on selected servers` (Chinese: 强制维护选择服务器). Clicking it opens a shared `Modal` that lists every chosen server with its countdown and requires an explicit `Confirm` (or `Cancel`); the modal is dismissed automatically if a run starts. No bridge/domain contract changed.
- **Select-all:** the candidate list gained a `Select all upcoming` checkbox that selects/deselects every selectable (upcoming) server and shows an indeterminate state for partial selection. Already-in-maintenance rows stay disabled and excluded. Styles `.v2-maint-select-all` / `.v2-maint-confirm-*` added to `src/html/popup.css`; new i18n Chinese messages added.
- **Backward compatibility:** `valuable.forceMaintenance` still accepts an empty `serverIds`, which keeps the force-all-upcoming path in `MaintenanceForceService` intact even though the UI no longer exposes it.
- **Verification:** typecheck, oxlint, 595 Vitest tests and production build pass.

---

# Part 58 — Load persisted daily-ops state on panel mount

- **Symptom:** after reopening the panel, Auto Daily's "Today" card briefly showed `unclaimed` and Overview timers were empty, then corrected themselves after a delay. The saved data was never lost — `DailyOpsCacheStore` persists `v2.dailyOpsCache` and `DailyOpsCacheService.read()` serves it before hitting the game.
- **Root cause:** `useDaily()` only called `loadAutoDaily()` on mount. `daily` (the `DailyOpsState` that drives `AutoDailyCard` and `hasOverviewTimerData`) stayed `null` until `runDailyHackNow()`, a `daily.auto.done` event, or the 15 s poll — and that poll was additionally gated on `autoDaily.enabled` and `activePage === 'automation'`.
- **Fix:** mount now also calls `loadDaily(true)` (silent, so no busy flash). The 15 s poll is enabled on both `automation` and `overview` and no longer depends on the Auto Daily switch; `daily` is an independent view model that must refresh across the daily reset even when automation is off.
- **No contract change:** `daily.view` / `daily.autoStatus` schemas, cache validity rules and persistence are untouched. typecheck, oxlint, 595 Vitest tests and production build pass.

---

# Part 59 — Paint persisted drone-build progress immediately on panel mount

- **Symptom:** opening the Drone Mission page showed no WS progress for the first few seconds even though a persisted `droneBuild.view` snapshot existed.
- **Root cause:** `droneBuild.view` always tried `V2_DRONE_BUILD_REFRESH` → `V2_DRONE_BUILD_VIEW` against the game tab before reading `DroneBuildSnapshotStore`. A slow game response delayed the persisted fallback, so the tracker opened empty.
- **Fix:** `droneBuild.view` now accepts an optional `cachedOnly` flag. When true it returns only the persisted snapshot (`source: 'persisted' | 'none'`) with no game round-trip. `useDroneMissionTracker` mounts with a two-phase load: `cachedOnly=true` paints the saved snapshot first, then a normal call refreshes from the game. The page's manual refresh button still uses the full path, and ordinary callers keep the existing live → passive → persisted order.
- **No contract change:** `DroneBuildView` shape and `droneBuild.view` command name are unchanged; the payload gained one optional boolean. New handler tests assert the cached path never calls the game tab and returns `persisted` / `none`. typecheck, oxlint, Vitest and production build pass.

---

# Part 60 — Auto Expedition: pause on credit failures, keep switch responsive during load

- **Auto-disable removed for transient failures:** `ExpeditionCycle.disable()` permanently wrote `autoExpeditionEnabled: false` on three temporary conditions — reward payout failure, credits below `mercMinCredits`, and launch failure due to insufficient credits. These now call `ExpeditionCycle.pauseAndRetry()`, which stores `phase: 'waiting'` with a `nextActionAt` and schedules `AUTO_EXPEDITION_RETRY_ALARM`, leaving the user's enable switch untouched. `expedition-launch.ts` takes a `scheduleRetry(delayMs)` callback instead of `disable(reason)`. Only explicit user action, Helper Mode, or a missing `mercAutoSelectEnabled` dependency still disables automation.
- **Switch no longer locked during view load:** `usePolling` runs `loadExpeditions()` immediately on panel open, and that loader set `expeditionBusy`, which was wired to the switch's `disabled` prop through `mercBusy`. The loader now sets a separate `expeditionLoading` state; `AutoExpeditionCard` uses it only for the active-expedition refresh button. The switch remains disabled only while a toggle is in progress or the run is `running`.
- **Verification:** typecheck, oxlint, Vitest and production build pass.

---

# Part 61 — Configurable Auto Expedition interval in Settings

- **Settings UI:** `SettingsPage` (Basic section) gained an `Auto Expedition interval` numeric input (5-1440 minutes, default 30), bound to `autoExpeditionIntervalMinutes`. Draft state commits on blur/Enter with range validation; it is disabled while Helper Mode is on. `useSettings.changeAutoExpeditionInterval()` writes via `settings.update` and refreshes local settings; `SettingsPanel` wires the callback. English and Chinese messages and `.v2-settings-number*` styles added.
- **Alarm rebuild:** `applySettingsPatch()` recreates `AUTO_EXPEDITION_ALARM` with the new period whenever `autoExpeditionIntervalMinutes` is patched while Auto Expedition is enabled and Helper Mode is off, so the change takes effect without toggling the feature.
- **Stale-value fix:** `useExpeditions.toggleAutoExpedition()` no longer passes its own cached interval to `portal.enableAutoExpedition()` — the portal method and bridge payload now make `intervalMinutes` optional and the coordinator keeps the current settings value. This prevents re-enabling the switch from silently reverting an interval just changed in Settings.
- **No schema change:** the field already existed in `SettingsV1`/`settingsPatchSchema` with default 30; only UI, alarm wiring and the optional bridge parameter changed. typecheck, oxlint, Vitest and production build pass.

---

# Part 62 — Live auth status in the header

- **Symptom:** the top-right AUTH / NEEDS REFRESH tag stayed stale after refreshing the game page; only reopening the side panel updated it. `useSettings()` loaded auth once on mount and nothing re-read it, even though `ChromeTabAuthAdapter.status()` queries the game tab's content script live on every call.
- **Fix:** `useSettings()` now runs `loadAuth()` on a 15 s `usePolling` loop. `AppShell`'s auth tag became a button (`onRefreshAuth`) wired in `SidePanelApp` to `settings.loadAuth()` for an immediate re-check. Added `.v2-status-action` styling and updated the EN/ZH `status.authHint` tooltips to describe click-to-refresh.
- **Verification:** typecheck, oxlint, Vitest and production build pass.

---

# Part 63 — Merge `upstream/v2` while preserving fork semantics (2026-11-22)

- **Scope:** merged 25 conflicting files from `upstream/v2`. Upstream's auto-job completion barriers, job-state store/reconciler/recorder, market-completed-jobs store, update-check lifecycle/cache/UI and richer mercenary decision model were adopted; the fork's inventory tools, maintenance forcing, drone tracker, configurable expedition interval and live auth header were preserved.
- **Update check:** kept the fork's single `update.json` + integer `versionCode` decision (`remote.versionCode > __COR3_VERSION_CODE__`), with the popup doing a direct check first and the bridge as fallback. Upstream's timeout/error taxonomy, cached `system.updateStatus` and `UpdateStatus` UI remain; `update.json` stays the remote release baseline and is not hand-edited. The upstream "popup never fetches" test was updated to assert direct-first/fallback-to-bridge instead.
- **Mercenary decisions:** merged the fork's veteran/insurance flags with upstream's `mercDecisionMode` and loot/risk score weights. `autoRespond()` receives one options object; candidates carry both `insurance` and `insuranceCost`; the option UI keeps the veteran helpers alongside upstream's score mode. No old setting key was removed.
- **UI composition:** `AppShell` retains `ping` and `hasEndpoint` props supplied by `SidePanelApp`; the auth refresh button uses upstream's `refreshSession`. The UI architecture test now normalizes Windows path separators.
- **Verification:** typecheck, oxlint, all 1096 Vitest tests and production build pass.

---

# Part 64 — Bounded automatic recovery of claimable jobs after an unconfirmed Complete (2026-11-22)

- **Symptom:** the UI showed a job as "ready to claim" (`alreadyTaken && canComplete`), but Auto Finish skipped it forever with `completionUnknown`. v2's durable completion barrier — adopted from upstream to avoid double completion after an unconfirmed `Complete` — blocked the claim-only path even though the server was positively saying the reward was still owed. v1 did not have this barrier: it claimed every `canComplete` row first on every run, and retried after market reset.
- **Fix:** ported that v1 behavior as a bounded recovery. `JobStateReconciler` now treats a fresh `taken-claimable` observation for a known reset as `claim-recovery`: it CAS-releases the exact-reset barrier via `MarketCompletionStorePort.releaseUnconfirmed()`, moves Job State to `ready-to-claim` with `completeRecoveryAttemptedAt`, and lets the normal claim-only path call `job.complete`. Claim-only jobs are sorted first in Auto Finish so they are claimed at the start of each run.
- **Safety:** one recovery per known reset; null/unknown resets and identity-less `'unknown'` sidecar barriers are never auto-released. If the recovery `Complete` is again unconfirmed, the barrier is restored and no second automatic attempt is made for that reset. Successful completion still writes the sidecar and Job State `completed`.
- **Contracts/tests:** added optional `completeRecoveryAttemptedAt` to `JobStateRecord`, optional `releaseUnconfirmed()` to the completion store port, reconciler decision tests, storage CAS tests, and integration tests for single recovery plus exhaustion. `complete unknown → claimable → automatic claim` is now a supported, tested flow.
- **Verification:** typecheck, oxlint, all 1101 Vitest tests and production build pass.

---

# Part 65 — Automatic cor3.gg page refresh tab (2026-11-22)

- **Feature:** added a standalone "Auto Refresh" tab with an enable switch, a configurable 1-1440 minute timer (default 60), countdown/status, and an optional "Do not refresh while working" switch. The background reloads the preferred cor3.gg tab with `chrome.tabs.reload` when the timer expires and restarts the countdown after the reload.
- **Busy handling:** when enabled, the coordinator checks Auto Expedition, Auto Jobs/Auto Finish/job queue, Auto Daily and the active minigame lock. If any are running it retries every 30 seconds for up to 10 minutes, refreshes immediately when idle, and force-refreshes if the 10-minute timeout expires. Missing tabs and reload failures are recorded and retried on the next interval.
- **Architecture:** browser-free `AutoPageRefreshCoordinator` owns the state machine and depends on settings/scheduler/state/tab/busy ports. `AutoPageRefreshStateStore` persists `nextRefreshAt`, `lastRefreshAt`, wait window and last result. The UI reads `autoPageRefresh.status` via the bridge; Helper Mode saves and disables the new setting like other automations.
- **Verification:** typecheck, oxlint, Vitest and production build pass.

---

# Part 66 — Auto Jobs report freshness guard (2026-11-22)

- **Symptom:** after browser/background restart, a persisted `AutoFinish.last` report from an older run (for example all four markets "refresh failed") was shown in the Auto Jobs card even after a newer market snapshot had succeeded. This made it look as if Auto Finish started completing jobs while market refresh was still failing.
- **Fix:** `selectShownJobReport()` now exposes report timestamps from `useAutoFinish` and compares them with `AutoJobsStatus.snapshotAt`. A live run always wins; a persisted `last` report is used only when it is at least as new as the snapshot. `loadAutoFinish()` no longer copies the persisted `last` report into the manual `jobReport`, so stale data cannot bypass the freshness check.
- **Verification:** typecheck, oxlint, Vitest and production build pass.

---

# Part 67 — Automatic connection status refresh on game page load (2026-11-22)

- **Behavior:** the top-right cor3.gg session tag now re-checks `auth.status` immediately when the game page reloads, whether the reload is manual or triggered by the Auto Refresh feature. The existing 15-second poll remains, and clicking the tag still performs an immediate full session refresh.
- **Wiring:** the content script already emits `game.readiness` on page load. `usePortalEvents` now dispatches that event to `reloadAuth` in the side panel; `WelcomeApp` subscribes to the same event and keeps its own 15 s `auth.status` poll. Auth hints in EN/ZH describe both refresh paths.
- **Verification:** typecheck, oxlint, Vitest and production build pass.

# Part 68 — Transient Complete recovery and claim-only liveness (from upstream v2.0.8)

- `market-not-reachable` and similar server-side busy/rate-limit rejections are treated as transient Complete failures, not unconfirmed results; they no longer create a durable Complete-Unknown barrier.
- Direct Complete paths refresh the job row after a 2s pause and retry up to two times. If a delayed first ACK makes the retry answer "already completed", the result is recorded as a successful completion instead of `unknown`/`expired`.
- `lifecycleStatusForFailure` no longer turns "not reachable" text into an unknown lifecycle record on its own.
- Force run releases stale completion barriers only for jobs whose fresh market row is `alreadyTaken && canComplete`, then runs the normal claim-only path; non-claimable jobs stay blocked.
- The reconciler releases an aged (15 minutes) unconfirmed completion when the remote row is claimable; the fork strict `expectedStoredResetAt` CAS still applies, so null/unknown-reset barriers are never auto-released. The fallback barrier is marked attempted and restored if the state write fails.
- The completion store gains `clearUnconfirmed` so one fallback barrier can be released without touching completion records or other resets.
- Verification: typecheck, oxlint, Vitest and production build pass.

---

# Part 69 — Decrypt loadout power escalation (2.5.2)

- `get.file.analysis.decryptPower` reports the currently equipped module's power, not the required power. Feeding it back as `requiredPower` let a targeted `strategy: 'best'` loadout keep the current hardware and strand files one step below their encryption level (e.g. `.12vvsh` `[20,24]` stuck at 20) across every auto-job run.
- When the post-loadout analysis still reports `canDecrypt=false` with a non-zero power, `JobExecutionService` retries `beforeDecrypt` once with `requiredPower = decryptPower + 1`, then re-reads the analysis. The upgrade is bounded to one attempt; a still-false result is reported as `DECRYPT_POWER_INSUFFICIENT`.
- Verification: typecheck, oxlint, Vitest (141 files / 1134 tests) and production build pass.

---

# Part 70 — Claimable reconciliation barrier release and forced Complete retry (2.5.2)

- A job whose local lifecycle was `failed` could be reconciled to `ready-to-claim` by a fresh `alreadyTaken && canComplete` market row while a sidecar `unconfirmedByMarket` barrier remained. The UI then showed "ready to claim" (alongside the stale failed/unknown tag) but the next claim-only run was still rejected by `completionBarrier`, so the reward stayed unclaimed. This is the v2-only leak compared with v1's claim-first loop.
- `JobStateReconciler` now probes and releases an exact-reset fallback barrier whenever a `taken-claimable` observation marks any record recoverable, not only the aged uncertain-record path. It uses the same strict `releaseUnconfirmed()` CAS with `expectedStoredResetAt`; a different reset or an identity-less `unknown` barrier downgrades the decision to `pending` and leaves the local record untouched. If the lifecycle write fails, the barrier is re-armed. No `completeRecoveryAttemptedAt` is written for this non-uncertain path.
- Transient Complete errors (`market-not-reachable`, rate limit, busy) now force the Complete route on retry: `completeWithTransientRetry()` refreshes the job row and calls `beforeComplete(job, { force: true })`; `JobRouting.setEndpointIfNeeded()` takes a live `snapshots.get(true)` and re-applies `setEndpoint` even when a cached snapshot claims the endpoint already matches. The hook is still called once per attempt, preserving v1's forced `stepSetEndpoint()` recovery without duplicate Complete requests.
- Verification: typecheck, oxlint, Vitest (141 files / 1139 tests) and production build pass.

---

# Part 71 — Background workspace warm cache (2.5.2)

- Opening the side panel used to wait for `getWorkspaceView()` and then mount hooks whose state began empty, so settings/auth/network/jobs/daily/market data appeared only after several bridge round-trips. UI `usePolling()` timers stop when the panel closes, so no warm state survived a close/reopen cycle.
- `WorkspaceBootstrapService` now projects read-only background sources (settings, last known auth status, network summary, Auto Jobs snapshot, daily cache and the four cached market reputations) into one versioned `v2.workspace.bootstrap` store. A failing source keeps its previous value; the `WORKSPACE_WARM_ALARM` refreshes it every two minutes and once on background startup. This alarm is deliberately outside `AUTOMATION_ALARM_IDS`, so Helper Mode does not clear it and the cache stays warm even while automation is disabled.
- `system.workspaceBootstrap` returns the validated snapshot over the bridge. The side-panel entry reads workspace view and bootstrap in parallel before render; `SidePanelApp` passes the snapshot into `useSettings`, `useNetwork`, `useJobs` and `useDaily`, which initialize their state from it and still perform their normal silent live refresh on mount. The toolbar `WelcomeApp` also paints cached settings/auth immediately.
- Verification: typecheck, oxlint, Vitest (143 files / 1144 tests) and production build pass.

---

# Part 72 — Sell-except-milk confirmation modal (2.5.4)

- The "Sell all except Artificial milk" button originally used a two-click label toggle ("Confirm sell all except Artificial milk") plus a status line. That was easy to miss and read as if the second click had already sold the items; the expected second-confirmation dialog was absent.
- `useInventory` now keeps `sellAllExceptMilkPreview` alongside the confirm flag. The first click previews the COMMON/RARE, `tag: 'any'`, `excludeNames: ['Artificial milk']`, `allowCraft: true` filter and opens a `Modal` showing item count, estimated income and protected stacks. The button label stays constant. Cancel, Escape and backdrop click close the dialog without selling; only the dialog's Confirm invokes `sellInventoryFilter()`. A fresh `loadInventory()` clears both preview and confirm state.
- Verification: typecheck, oxlint, Vitest (143 files / 1144 tests) and production build pass.

---

# Part 73 — No warm-cache timer and manual minigame yield (2.5.5)

- Part 71's two-minute `WORKSPACE_WARM_ALARM` woke the MV3 service worker on a fixed cadence. Every wake re-ran `startSchedulers()`, including `autoJobs.ensureInfo('startup')`, which refreshed all four markets and changed the game endpoint. During a manually started `data-partition` minigame this endpoint switch interrupted the user. The warm cache itself only reads stores; the wake-up side effects were the problem.
- `startSchedulers()` now clears any legacy `v2-workspace-warm` alarm on every worker start and never recreates it. `WorkspaceBootstrapService.refresh()` still runs at natural worker wakes, and `system.workspaceBootstrap` returns the cached snapshot first then refreshes asynchronously for the next open. The legacy alarm route remains registered only so a stale alarm fires harmlessly during upgrade.
- `hasActiveMinigameLock()` now guards only automation entry points: `AutoJobsCoordinator.ensureInfo()` skips market refresh/routing and reschedules, and `AutoFinishCoordinator.run()` returns a `stopped` result while the game's global lock is unexpired. The game records that lock only for `start.minigame` frames without a token, so plugin-driven minigames do not block themselves; jobs already in flight are never cancelled and resume through the normal schedule after `lockExpiresAt`.
- Verification: typecheck, oxlint, Vitest (145 files / 1148 tests) and production build pass.

---

# Part 74 — Ordered force maintenance catalog (2.5.6)

- Force maintenance no longer uses v1's furthest-first route order. `MAINTENANCE_ORDER` embeds the supplied 44-server list verbatim (`maintenance_id`, `server`, `ip`); matching requires exact `name` + `ip` equality, and IP strings such as `855.529.2.04` are never normalized.
- `listMaintenanceCandidates()`, `planMaintenanceTargets()` and `planSelectedMaintenanceTargets()` now keep only catalog servers that are currently forceable (`!active && !endsAt && timeUntil`), drop every other server, and sort strictly by `maintenance_id` ascending regardless of checkbox order or route distance.
- `MaintenanceTarget` exposes `ip` and `maintenanceOrder`; the bridge schema, maintenance candidate rows and confirmation modal show `#n` labels. `MaintenanceForceService.force()` keeps its existing sequential/cancellable loop, 50-attempt cap and failure reporting: a failed server is recorded and the next catalog server still runs.
- Verification: typecheck, oxlint, Vitest (146 files / 1152 tests) and production build pass.

---

# Part 75 — Valuable run state liveness (2.5.6)

- The force-maintenance confirmation could become permanently unclickable: `ValuableSellerCard` derives `running` from `runId !== null`, but `useValuable` only adopted `valuableReport.active` when it was non-null. When a background run finished with `active: null`, or `valuableProgress()` returned no record, the local `runId` was never cleared, so the action button stayed disabled and the confirm dialog could not be opened.
- `resolveReportRunState()` now maps a null active run to a cleared run state and returns `null` while a local operation is starting, so the optimistic local `runId` is never clobbered by a 5-second report poll. `pollValuableProgress()` also clears the run state when the progress record disappears and refreshes both the report and maintenance candidates.
- Verification: typecheck, oxlint, Vitest (147 files / 1155 tests) and production build pass.

---

# Part 76 — Event-driven force maintenance speedup (2.5.6)

- v2 called `NetworkSnapshotService.get(true)` after every `sai file.search-valuable` attempt, which fetches the full `network.map` every time. v1 instead listened for `COR3_WS_MAINTENANCE_STARTED` and only queried the map on `access-denied`; this made v2 force maintenance substantially slower than v1.
- `GameSocketHub` now records the arrival of a `network-map:maintenance` push and marks any `file.search-valuable` response completed at or after that timestamp with `maintenanceStarted: true`. The flag travels through `ChromeTabValuableActionAdapter` as `ValuableSearchResult.maintenanceStarted`, and `MaintenanceForceService.force()` stops the current server as soon as it appears.
- Without a push, the service still checks the map as a bounded fallback: immediately on `access-denied`, otherwise every `mapCheckEvery` attempts (default 10) and on the last allowed attempt, plus one final refresh for the batch. The 50-attempt cap, cancellation, catalog order and failure-continue semantics are unchanged.
- Verification: typecheck, oxlint, Vitest (147 files / 1159 tests) and production build pass.

---

# Part 77 — Retire the duplicated veterans decision option (2.5.7)

- The simple-decision dropdown briefly reintroduced `Get rid of veterans (highest risk)` (`mercDecisionPolicy: 'veterans'`) next to the dedicated `Get rid of veterans` switch. The dropdown policy forces the highest-risk event choice for **every** expedition, while `mercGetRidOfVeterans` only overrides VETERAN-mercenary expeditions and keeps non-veterans on the selected `loot`/`risk` policy. Selecting both was redundant, and any stored `veterans` value was already folded into `mercGetRidOfVeterans: true` + `loot` by the settings migration on the next read.
- `MERC_DECISION_OPTIONS` now offers only `off`, `loot` and `risk`; the obsolete translation key was removed. The schema and domain still accept `veterans` for old saves, and the existing migration keeps those saves compatible without exposing the choice again.
- Verification: typecheck, oxlint, Vitest (147 files / 1159 tests) and production build pass.

---

# Part 78 — Market data provenance, decrypt requirement and claimable barrier release (upstream v2.0.9-salta)

Root causes and fixes recorded from real user logs (`B.log`, `C.log`, `A.log`) and a raw `loadout.json` capture.

## Market data provenance (HOME never refreshing)

- `V2_MARKET_CACHE_UPDATED` / `V2_MARKET_CACHE` now carry `source: jobs | options | lots`. A merged snapshot alone cannot prove the job list is fresh because options/lots responses reuse the previously cached jobs.
- `AutoJobsCoordinator.applyMarketCacheSnapshot` always refreshes the market cache view, but only a `jobs` observation replaces the Auto Jobs job list, `resetAt` and `updatedAt`.
- `mergeAutoJobsSnapshot` keeps a previously known `resetAt` when a successful payload omits `nextJobsResetAt`.
- When no market needs a refresh, the coordinator logs each market's reset state, `updatedAt` and age at debug level, so a starved market is diagnosable from an exported log.
- Rationale: the Overview credits poll (`market.options` every 60 s) used to bump HOME's `updatedAt`, so the scheduler treated HOME as freshly synced and never fetched its jobs.

## Decrypt requirement derivation

- `JobExecutionService` no longer uses `analysis.decryptPower` as the hard requirement. With `canDecrypt: false`, `decryptPower` is the **current** power; the real requirement is strictly greater.
- Upstream v2.0.9 raised the planning floor to `max(1, floor(decryptPower) + 1)`. In the merged fork, the first hook call passes the observed current power for `requirement: 'unknown'` planning (Part 79), and the bounded `+1` retry from Part 69 remains only as a fallback when the post-loadout analysis still reports insufficient power. A missing observed power leaves `requiredPower` unset so the hook can plan with `unknown`.
- Traces record `observedDecryptPower` vs `requiredPower`, and `Decrypt loadout ready` records `requirementSource: derived-from-current`.
- Verified against the game: `resources.softwarePower` gives `5CRYPt0L 09` `computedPower: 36` (our floor formula agrees), and `Lyapun AA8` on the failing hardware computes 20.697 → 20. With the new floor the same inventory reaches 33.

## Completion barrier release

- Auto Finish releases claimable completion barriers on every run, not only on an explicit force retry.
- Safety boundaries kept: only records written by the explicit `unconfirmed` path are released; legacy `unknown` records are not backfilled; reset identities must match exactly; a failed Job State write or a non-unconfirmed record keeps the Completion Store barrier.
- A fresh `alreadyTaken && canComplete` row is positive evidence that the reward is still unclaimed, so it can release a timed-out Complete.

## Loadout diagnostics and selection

- `abilityPowerDetails()` is the single power evaluator and exposes `rawPower`; `LoadoutPlan` carries `rawPower`, `ratio` and `bottleneck`.
- When no plan is feasible, the optimizer reports the true maximum power (`bestAvailablePower`) and `shortfall` instead of keeping the current hardware.
- The runtime fingerprint now covers software abilities/consuming and all hardware specs, so same-id definition changes invalidate cached plans.
- The job tag view is derived by `jobTagView()` and `normalizeJobStatus()`; `ready` / `ready to claim` / `claim pending` collapse into one green `claimable` tag, `completed` maps to `done`, and `invalid`/`unsupported` map to `skipped`. A real failure keeps its primary tag plus a green claimable secondary tag.
- At v2.0.9 decrypt loadouts passed `maximize: true`; when the real requirement was unknown (failed analysis), the optimizer selected the strongest attainable plan instead of keeping hardware that merely satisfied the derived +1 floor. A raw `loadout.json` check: `requiredPower=1` keeps 23 without maximize and reaches 33 with it. This was superseded by Part 79's requirement modes in the merged fork.
- Market cache pushes without a `source` (pre-313 content script) no longer advance jobs freshness and warn once. Every non-manual cycle logs a per-market selection (`state`/`ageMs`/`due`/`forced`/`selected`), and `auto-jobs.status` exposes it. A stale-jobs watchdog forces a market whose last jobs observation exceeds `max(2×TTL, min(interval, 10 min))` while other markets keep the cycle alive; the interval alarm still decides when a cycle runs. `useJobs` applies only newer snapshots.

## Verification

- `npm run typecheck`, `npm run lint`, `npm run build`.
- `npm test`: 122 files / 1024 tests, including new coverage for options-vs-jobs freshness, reset preservation, decrypt requirement derivation, non-force barrier release, legacy/null-reset safety, tag matrix, infeasible true maximum and same-id definition invalidation.

---

# Part 79 — Target access preflight, route access recovery and requirement modes (upstream v2.0.10-salta)

- Preflight now performs a read-only SAI probe for jobs with a target server (30 s cache). Existing access passes. Without access, a positive defence rate requires an owned HACK plan that can actually reach that rate; otherwise the job is skipped before `take`. Probe failures do not block.
- Route failures that look hack/access-related now ensure target access directly (which applies a HACK loadout and hacks) and retry the route once. After the endpoint change the target access/login is ensured again.
- HACK loadout recovery also recognizes `sai-hack-not-available` and hack/access text, not only `sai-no-hack-software` / `sai-hack-impossible`.
- `maximize` was replaced by a requirement mode: `none` (keep current), `known` (hard threshold), `unknown` (strongest attainable). Decrypt passes the observed current power and `unknown` instead of `current + 1`; HACK uses `known` when a defence rate exists, otherwise `unknown`.
- The merged fork keeps Part 69's bounded `+1` retry only as a fallback after an insufficient post-loadout analysis; the requirement mode decides the primary plan.
- Verification: 122 files / 1024 tests in upstream, including new preflight access-block/allow/probe-failure cases, route access recovery, `sai-hack-not-available`, unknown-requirement planning and empty-defence-rate planning.
- Merged fork verification: typecheck, oxlint, Vitest (147 files / 1188 tests) and production build pass.

---

# Part 80 — Automation timeout classification and ICE Wall recovery (2.0.10-salta.316)

- **Completion barrier:** `lifecycleStatusForFailure()` no longer persists pre-Complete timeouts as `unknown`. Only a Complete-stage timeout or an explicit `unconfirmed` result may create the durable completion barrier. Decrypt/minigame timeouts stay `waiting-minigame`; route timeouts stay `blocked`; take timeouts stay retryable. This prevents a failed minigame from skipping the job until the next market reset.
- **Minigame sessions:** `solveMinigame()` now waits briefly for a background auto-solver session to finish instead of returning a misleading "another minigame run is already active" immediately. Solver attempts have a hard deadline, and `solveSimpleDecrypt` / `solveConfigHack` / `solveIceWall` receive that deadline. A bridge-level solve error explicitly cancels the main-world session.
- **ICE Wall:** the round counter is parsed more defensively; one completed layer is no longer treated as success when the total is unknown. The solver fails closed with `ICE Wall incomplete (N/?)` instead of leaving the minigame open.
- **Auto Expedition:** `containerOpenedAt` is mapped and already-collected expeditions are excluded from ready payments; `Expedition already fully collected` is treated as paid instead of a blocking failure. The credit floor is checked at cycle start as well as before launch. User cancellation, configure failure, price-cap rejection, no available mercenary, and generic launch failure now disable Auto Expedition.
- **Job tag:** a non-claimable `unknown` tag now explains that the previous completion result was unconfirmed.
- **Verification:** typecheck, lint, build and Vitest (122 files / 1028 tests) pass at build `2.0.10-salta.316`.

---

# Part 81 — Safe game-tab reload for stuck minigames (2.0.10-salta.317)

- **Stuck detection:** the ICE Wall solver detects the `EmptyStage` “Awaiting secure channel” state for 10 seconds and the missing `WallBoard` state for 20 seconds. Simple decrypt reports a missing decrypt button after 10 seconds; Terminal Hack reports missing fields after 15 seconds. Detections are posted as `V2_MINIGAME_STUCK` and forwarded by the content script.
- **Reload coordinator:** background `PageReloadCoordinator` is enabled by default for automation runs. It only reloads when Auto Jobs or Auto Finish is running, Helper Mode is off, the tab is a cor3 tab, and the ten-minute window has fewer than two attempts. It cancels the active Auto Jobs/Finish work, persists a reload marker, and reloads via `chrome.tabs.reload`.
- **Resume:** after the reloaded page reports readiness, the stale Auto Jobs snapshot is discarded and a full `reload-ready` refresh is requested. If only Auto Finish is enabled, it runs with `forceRefresh: true`. Other automation requests fail transiently during the reload and are retried by their readiness/alarm paths.
- **Automatic auth recovery:** `game.readiness ready` now reloads auth/settings/network in the UI, so the header no longer stays on “needs refresh” after a page reload.
- **Force semantics:** `AutoJobsCoordinator.ensureInfo()` gained a `forceAll` path that ignores per-market TTL and the minimum refresh interval; it is used by reload recovery. Manual runs keep their existing full-refresh semantics, while ordinary scheduled/ready runs keep the TTL.
- **Auto Finish result contract:** `runExclusive()` now returns the network queue result directly. This removes the false `Auto Finish returned no result` warning after a successful retry/force run.
- **Verification:** typecheck, lint, build and Vitest (123 files / 1033 tests) pass at build `2.0.10-salta.317`.

---

# Part 82 — Valuable seller maintenance panel and force operation (2.0.10-salta.324)

- **Maintenance data:** `MaintenanceState` already had `active` / `endsAt` / `timeUntil`; the valuable panel now exposes active/upcoming rows through `valuable.maintenance`. Active rows are display-only; only upcoming rows are selectable.
- **Maintenance events:** `GameSocketHub` now normalizes `network-map` / `sai` `maintenance` events into a `V2_MAINTENANCE_STARTED` notice. Background messaging records the server in `MaintenanceMonitor`, which the force loop uses to stop immediately. A map refresh remains the fallback.
- **Force operation:** `ValuableSellerService.forceMaintenance` follows v1 (furthest-first, SEARCH loadout, 50 attempts, 15 s window, maintenance event/map stop, `sai-access-denied` recovery). It adds download acceleration (one valuable file per attempt; log search/download every fifth attempt) as requested.
- **Async/coordinator:** `valuable.forceMaintenance` starts and returns immediately; progress is followed through `valuable.progress`. The run uses `networkOps`. A successful `valuable.sell` with selected upcoming servers starts the force run automatically.
- **UI:** below Status and report, a collapsible "Server status & maintenance" subsection with a persisted feature switch, selectable upcoming servers, countdowns, refresh/select-all, force/cancel controls, and a warning that forcing makes servers unavailable.
- **Settings/report:** added `valuableForceMaintenanceEnabled` (default false), `forcedServers`, `lastForceAt` and force-download stats.
- **Tests:** force ordering/event stop/downloads/attempt cap/cancel, maintenance monitor, maintenance list helpers, and bridge contract entries.
- **Verification:** typecheck, lint, build and Vitest (124 files / 1032 tests) pass at build `2.0.10-salta.324`.

---

# Part 83 — Shared panel shell and drag-to-reorder (2.0.10-salta.325)

- **Shared shell:** new `PanelCard` / `PanelHeader` (`src/ui/components/PanelCard.tsx`) own the page-card header, body and collapse state. `GameSection` and `AutomationCard` became thin wrappers, so Game/Progress/Settings/Developer/Automation pages kept their existing props. Overview's Extension Status, Credits, Market jobs and Timers now use the same header; Credits is a real `h2` title.
- **Reordering:** `SortablePanelGroup` wraps the top-level cards of every page and uses `sortablejs@1.15.7` with a `.v2-drag-handle` grip. Only the grip starts a drag; the title still collapses/expands. Order is persisted once per drop. `PanelDragHandle` also supports `ArrowUp`/`ArrowDown` and announces the new position through an `aria-live` status.
- **Persistence:** `panelOrderState` (`Record<pageKey, string[]>`, default `{}`) stores per-page order. `mergePanelOrder` keeps saved positions, appends new panels, ignores removed ids and tolerates conditional cards (Market jobs, Timers). `useSettings` exposes `panelOrder`, `reorderPanels` and `resetPanelOrder`.
- **Reset:** Settings → Basic settings → Settings backup adds a two-click "Reset panel order" action that only clears `panelOrderState`.
- **Docs:** design and library-choice rationale in `docs/architecture/cor3-helper-2.0-panel-layout-design.md`.
- **Verification:** typecheck, lint, build and Vitest (125 files / 1039 tests) pass at build `2.0.10-salta.325`.

---

# Part 84 — Mercenary expedition mystery egg (2.0.10-salta.328)

- **Payout capture:** `open.container` responses are kept instead of discarded. `ExpeditionService.payout()` returns per-expedition `riskScore`, `outcome`, `completedAt` and normalized `containerData` loot. The latest payout is stored under `auto-expedition-payout` for diagnostics but never rendered.
- **Mapping:** `mapExpedition()` now reads `outcome`, `completedAt` and flat/nested loot slots; `get.archived` `{ items }` wrappers are unwrapped.
- **Egg condition:** `isMysteryEggPayout()` requires final risk >= 95, exactly two pool items (`Artificial milk`, `CCS "Kaloshi" Utility boots`, `Old Abibas beanie`), and no explicit non-full outcome.
- **Trigger:** automatic payment matching the condition persists `auto-expedition-egg`, disables Auto Expedition, and publishes `expeditions.auto.done`. The state is cleared on the next launch.
- **UI:** Auto Expedition card auto-expands once and renders a card-local animated banner with “我从地狱里回来了！”. Archived expeditions are moved out of the active list into a collapsed History section after the auto-pay option.
- **Settings:** `mysteryEggEnabled` (default false) appears after Developer tools in Basic settings.
- **Verification:** typecheck, lint, build and Vitest (127 files / 1056 tests) pass at build `2.0.10-salta.328`.

---

# Part 85 — Settings backup actions layout (2.0.10-salta.329)

- Export / Import / Reset settings are compact and share one row.
- Reset panel order moved below its own divider.
- Removed the redundant Developer jump button from Settings → Basic settings; the Developer tab remains in the main navigation.
- Verification: typecheck, lint, build and Vitest (127 files / 1056 tests) pass at build `2.0.10-salta.329`.

---

# Part 86 — Easter egg setting label (2.0.10-salta.330)

- Settings → Basic settings now labels the toggle simply as “彩蛋” / “Easter egg”.
- Removed the explanatory description under the label.
- Verification: typecheck, lint, build and Vitest (127 files / 1056 tests) pass at build `2.0.10-salta.330`.

---

# Part 87 — Merge of the v2-dev feature line (2.0.10-salta.331)

- **Merge:** `v2-dev` (`3854686`, valuable maintenance / sortable panels / mystery egg) is merged into `v2` (`18bf964`, automation recovery fixes). Both lines had diverged from `236d826` with one commit each, so every conflict was resolved as a union instead of choosing a side.
- **Expedition payout:** `ExpeditionService.payout()` keeps the per-expedition payout record and the "already fully collected counts as paid" rule. An already-collected row is recorded with `opened: true`, empty loot and no error, so it does not block later cycles or feed the mystery egg.
- **Expedition model:** `ActiveExpedition` carries both `containerOpenedAt` (payment gating) and `completedAt` / `outcome` / `loot` (history and egg detection); the portal schema, raw contract and view models agree.
- **Readiness and maintenance events:** background messaging handles both `V2_MINIGAME_STUCK` (page reload coordinator) and `V2_MAINTENANCE_STARTED` (valuable maintenance monitor); the content script forwards both.
- **Version:** build counter takes the higher `v2-dev` value (330) and increments for this merge batch, so the merged artifact is `2.0.10-salta.331`.
- **Verification:** typecheck, lint, build and Vitest (128 files / 1065 tests) pass at build `2.0.10-salta.331`.

---

# Part 88 — Overview alignment, fold headers and the credit floor (2.0.10-salta.332)

- **Overview credits:** the Credits panel body is left-aligned instead of right-aligned.
- **Fold headers:** `Fold` headers now render the chevron, the title and the `InfoTip` in one row, so the info button sits next to the section title instead of being pushed to the far edge. The row keeps the shared background; the whole title remains the toggle target.
- **Expedition dividers:** the dashed divider above "Auto pay and send rewards to mailbox" moved below it, so the divider separates auto-pay from "History" as intended.
- **Credit floor:** `mercMinCredits` is now a post-payment floor. A run starts only when `credits - total cost >= mercMinCredits` (`expeditionCreditBudget` in `src/application/expeditions/credits.ts`). The estimated candidate cost is checked before the preparation window and the configured cost is checked again before launch; a blocked run disables Auto Expedition with the credits, cost, threshold and remaining balance in the diagnostic. A credit read failure postpones the launch instead of guessing. The settings description explains the subtraction rule.
- **Verification:** typecheck, lint, build and Vitest (129 files / 1070 tests) pass at build `2.0.10-salta.332`.

---

# Part 89 — Toolbar menu, Founders Portal link and a full-row fold header (2.0.10-salta.333)

- **Toolbar context menu:** `registerActionMenu()` (`src/contexts/background/action-menu.ts`) adds an `action`-context item under Chrome's built-in "Open in side panel". It opens or focuses the detached workspace through `openStandaloneWindow()`, which the popup's own button now shares. The item is recreated on install/startup and after any settings write (import/reset included), so its title follows `uiLanguage` (`在独立窗口中打开` / `Open in a separate window`). The manifest gained the `contextMenus` permission.
- **Related links:** a third entry, Founders Portal (`https://community.cor3.gg/`, Chinese label `官方创始人门户`), sits after the Fragmentary Order website.
- **Fold headers:** the empty part of an Auto Expedition fold header is a sibling click target again, so the whole row toggles. The title button, the info button and its modal stay independent elements, so clicking the info button (or the modal backdrop) cannot collapse the section.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1078 tests) pass at build `2.0.10-salta.333`.

---

# Part 90 — Release 2.0.11-salta

- **Version:** `package.json` `2.0.11`; release artifact `2.0.11-salta`; local build identity `2.0.11-salta.333`.
- **Automation recovery:** stuck minigame rooms (decrypt / ICE WALL / terminal hack) reload the game tab at most twice per ten minutes and resume with a full Auto Jobs refresh; pre-Complete timeouts stay retryable while only Complete-stage uncertainty keeps the completion barrier. Auto Finish's `runExclusive()` result contract is fixed.
- **Auto Expedition:** already-collected containers count as paid, the credit floor now applies after the run cost, and cancellation/configure/price/no-mercenary/launch failures disable the automation instead of looping.
- **v2-dev merge:** valuable-seller maintenance and force run, sortable page cards with a shared panel shell, expedition payout history and the mystery egg.
- **UI:** left-aligned Overview credits, expedition fold headers with the info button next to the title and a full-row click target, the reordered divider, and the Founders Portal link.
- **Toolbar:** an `action` context menu item under the built-in side panel entry opens the detached workspace and follows the UI language.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1078 tests) pass at build `2.0.11-salta.333`.

---

# Part 91 — Unreachable job targets and a retained debug log (2.0.11-salta.334)

- **Preflight reachability:** `JobPreflight.preflight()` no longer ignores every non-maintenance target error. On a fresh map (`capturedAt` within 60 s) a job is skipped when its target is missing from the map, is reported as undiscovered, or has no route from the current endpoint or home. Maintenance still returns its retryable error. A stale map or a failed refresh keeps the old permissive behaviour so `GAME_MAP_FAILED` snapshots cannot reject valid jobs.
- **Target resolution:** the job id stays authoritative, but when the map does not know it the server name resolves the target instead, so an outdated row is not reported as unreachable. The decision is logged with `inMap`/`discovered`/`accessible`/`reachableNow`/route results.
- **Taken jobs:** `JobExecutionService` re-runs the preflight for jobs taken earlier (not claimable) before spending an attempt, so an impossible target becomes a skip instead of an endless retry loop. The block message avoids maintenance/lock wording, so `classifyJobFailure` reports `skipped` rather than `retry`.
- **Map fields:** v1 parity for `isDiscovered`/`isAccessible` in the map contract, `NetworkServer` and the persisted snapshot.
- **Log retention:** the background ring buffer grew from 500 to 6000 entries with a 4 MB byte budget and a 1.5 s persist debounce; per-run automation logs now persist to `chrome.storage.session` (`v2.runLogs`, six newest runs) so a service-worker restart no longer erases the run log; `devtools.logs` accepts up to 6000 lines and `automation.logs` up to 2000; Developer → Export writes the whole retained buffer instead of the 300 rendered lines.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1091 tests) pass at build `2.0.11-salta.334`.

---

# Part 92 — Release 2.0.12-salta

- **Version:** `package.json` `2.0.12`; release artifact `2.0.12-salta`; local build identity `2.0.12-salta.334`.
- **Content:** no code changes since 2.0.11-salta; this build carries Parts 88–91 (formerly upstream Parts 81–84; UI polish, toolbar window menu, credit floor, unreachable-target preflight gate and the larger retained debug log).
- **Packaging:** draft release only; the tag is created when the release is published.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1091 tests) pass at build `2.0.12-salta.334`.

---

# Part 93 — Force maintenance restored to v1 parity (2.0.12-salta.336)

- **Traffic:** the force loop no longer forces a `get.map` refresh every three attempts or at start; it reads the cached snapshot and only refreshes for `sai-access-denied` recovery, like v1. This was the main source of "too many requests" during a force run.
- **No downloads:** the v2 "one valuable file per attempt, one log per five attempts" behaviour and the `includeDownloads` option were removed. The force run only pushes servers toward maintenance; the API still accepts the old field from older panels and ignores it.
- **Pacing:** v1-style human delay of 1000-1500 ms replaces the fixed 1.2 s pause.
- **Rate-limit special case:** `sai file.search-valuable` requests from the force loop carry `bypassRateLimitCooldown`, so the hub keeps sending them (250 ms throttle) while other commands wait out the game cooldown, and their rate-limit responses do not escalate the global cooldown. Other features are unchanged.
- **Routing:** the last reached endpoint is reused between targets to avoid a redundant `set.endpoint`.
- **Diagnostics:** per-attempt debug traces (duration, result, rate-limit flag), per-server start/finish/warn lines and a run summary now go to the debug log and the visible run log.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1093 tests) pass at build `2.0.12-salta.336`.

---

# Part 94 — Release 2.0.13-salta

- **Version:** `package.json` `2.0.13`; release artifact `2.0.13-salta`; local build identity `2.0.13-salta.336`.
- **Force maintenance:** restored to v1 parity. The loop reads the cached map and only refreshes for `sai-access-denied` recovery, no longer downloads valuables, reuses the reached endpoint between targets, and paces attempts at 1000-1500 ms.
- **Rate-limit special case:** force searches bypass the shared game cooldown (still the 250 ms send throttle) and do not escalate the global cooldown used by other automations.
- **Diagnostics:** per-attempt traces plus per-server and run summaries now reach both the debug log and the visible run log.
- **Carried from 2.0.12:** unreachable-target preflight gate, larger retained logs and persisted run logs, UI alignment and toolbar window menu.
- **Packaging:** draft release only; the tag is created when the release is published.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1093 tests) pass at build `2.0.13-salta.336`.

---

# Part 95 — Second upstream/v2 merge into the fork (2.5.8)

- Fork identity remains authoritative: `version: 2.5.8`, `releaseLabel: huoyan1231`, `cor3Fork.versionCode` and `bump.mjs`; upstream's `salta` / `build` identity and `bump:build` are not adopted. Upstream Parts 73-87 are recorded as fork Parts 80-94 to avoid the original numbering collision.
- All 38 conflicted files were resolved as a union. The fork keeps its 44-server maintenance catalog, exact name+IP matching, event-driven search loop, two-step force confirmation, versionCode update detection, warm cache, minigame lock, v1 already-claimable ordering, settled-expedition handling, veteran switch and auto page refresh. Upstream contributes v1-parity maintenance pacing/diagnostics, unreachable-target preflight, retained debug logs, stuck-minigame room recovery, drag-and-drop panels, toolbar window menu, Founders Portal link, expedition easter egg, credit floor fixes and historical UI alignment.
- Where both sides solved the same problem, the fork keeps its product behavior and adds upstream's safety layer: bounded `+1` decrypt retry remains only as a fallback after requirement-mode planning; completion barriers use upstream's `unconfirmed`-only release while keeping the fork's minigame guard and v1 ordering; `useJobs` keeps warm bootstrap plus upstream's monotonic snapshot guards.
- Verification: typecheck, oxlint, Vitest (154 files / 1257 tests) and production build pass.

---

# Part 96 — Unified maintenance panel (2.5.9)

- The fork's "Maintenance candidates" list and upstream's "Server status & maintenance" list were duplicate views of the same force-maintenance feature. They are now one panel in `ValuableSellerCard`, titled "Server status & maintenance". The built-in 44-server `maintenanceTargets` list is the only data source for selection, countdown, `#n` labels, status and the two-step confirmation modal.
- The upstream enable switch and refresh button were folded into the unified panel. `valuableForceMaintenanceEnabled` now only opts the selected servers into automatic force-after-sell via `sellOptions.forceMaintenance`; manual forcing remains available when the switch is off. The upstream `valuable.maintenance` bridge command and `listMaintenanceServers()` domain helper remain for compatibility, but `useValuable` no longer loads `maintenanceServers` or tracks a second `selectedMaintenanceIds` set.
- `ValuableRunState` keeps `force-maintenance` for runs started by the automatic sell path; the manual UI uses the fork's `maintenance` operation. Verification: typecheck, oxlint, Vitest (154 files / 1257 tests) and production build pass.

---

# Part 97 — Credit waits no longer disable Auto Expedition (2.5.9)

- Insufficient credits at cycle start, before launch, after payment, or during reward payout no longer write `autoExpeditionEnabled: false`. `AUTO_EXPEDITION_CREDIT_RETRY_MS` is three hours and is shared by `ExpeditionCycle.pauseForCredits()` and `launchExpedition()`'s credit-floor / launch-error paths.
- `pauseAndRetry()` persists `waitReason: 'credits'` with the waiting state. While that wait is pending, ordinary 30-minute `AUTO_EXPEDITION_ALARM` ticks skip; only `AUTO_EXPEDITION_RETRY_ALARM` rechecks credits after three hours. A successful launch replaces the payload and resumes the normal cadence.
- User UI text now says Auto Expedition is "waiting" for credits, not "disabled". Verification: typecheck, oxlint, Vitest and production build pass.

---

# Part 98 — Auto Expedition unblock fixes (2.5.10)

- `ExpeditionService.payout()` now treats `Loot has expired` like an already-collected container instead of a pending payment. A permanently expired row can no longer keep `ready > opened` true forever and postpone every later launch.
- `launchExpedition()` treats `Maximum 1 active expedition allowed` / `already active` as a 60-second `waitReason: 'active'` retry instead of disabling Auto Expedition. Main-cycle ticks skip while that wait is pending, the same way they skip for 3-hour credit waits.
- `selectMercenary()` accepts `maxAffordableCost = credits - mercMinCredits` and prefers cheaper candidates that keep the configured post-payment credit floor intact. If no candidate fits, Auto Expedition waits three hours instead of disabling. This avoids the case where an expensive candidate with a better score triggers a long wait even though an affordable one is available.
- Verification: typecheck, oxlint, Vitest (154 files / 1259 tests) and production build pass.

---

# Part 99 — Overview credits drive Auto Expedition rechecks (2.5.10)

- The Overview CR refresh (`market.options`), Auto Jobs market sync and game-pushed snapshots now all persist through `JobMarketSync.cacheOptionsView()`. After the cache write it publishes `market.reputation.updated` and calls `onCreditsUpdated(marketId, credits)`; background composition wires that callback to `AutoExpeditionCoordinator.recheckCredits()` via a forward reference, with no global event bus.
- `recheckCredits()` acts only on the home market, only while Auto Expedition is enabled and the persisted `waitReason` is `credits`. If the refreshed balance satisfies `mercMinCredits`, it clears `AUTO_EXPEDITION_RETRY_ALARM`, resets the waiting record to `idle` and reruns the cycle immediately with that exact value. A still-low balance leaves the 3-hour wait intact; `active` waits, preparation and running cycles are never interrupted.
- `ExpeditionCycle.run(creditOverride?)` uses the passed CR for both threshold checks and `maxAffordableCost`, so the launch decision uses the same balance shown in the Overview instead of a potentially stale cache read.
- Verification: typecheck, oxlint, Vitest (155 files / 1268 tests) and production build pass.

---

# Part 100 — Wings of Mars snapshot rechecks when the game socket opens (2.5.11)

- The tracker mounts before the game socket is open in some sessions: `droneBuild.view` then fails to `joinRoom('drone-build')` (`No open game socket for command | event:room action:frame`) and silently falls back to the persisted snapshot, leaving the UI one step behind the game.
- `usePortalEvents` now dispatches through a pure `dispatchPortalEvent()` function and its `game.readiness` handler calls `reloadDroneMission` (`droneMission.reloadWs`) whenever `socketOpen` or `ready` turns true. The tracker re-fetches `droneBuild.view` from the game without polling; auth/settings/network reloads are unchanged.
- Verification: typecheck, oxlint, Vitest (156 files / 1273 tests) and production build pass.

---

# Part 101 — Expired expeditions no longer block Auto Expedition (2.5.11)

- A game row can stay in `IN_PROGRESS` well past its `endsAt` (and live in the archived room). `mapExpeditionOverview()` used to promote any archived `IN_PROGRESS` row into `active`, so one stale row was reported as `active=1` for hours and `ExpeditionCycle` refused to launch anything, even though payout showed `ready:0`.
- `isExpeditionPastEnd()` now excludes rows whose `endsAt` has passed from both that archived-to-active promotion and the cycle's active guard. `mapExpeditionOverview()` accepts an injectable `now`; a missing or unparsable `endsAt` keeps the old behavior, and a genuinely future `endsAt` still blocks a launch.
- Verification: typecheck, oxlint, Vitest (156 files / 1278 tests) and production build pass.

---

# Part 102 — Expired expedition loot, Data Upload priming and status labels (upstream 2.0.13-salta.337)

- **Expired expedition loot (user log A/B):** `openContainer` rows that answer `Loot has expired`, `already fully collected`, `container not found` or `no loot` are now reported as `terminal` instead of failed. `ExpeditionPayoutResult` gained `terminal`, and the launch gate uses `ready > opened + terminal`. Before this, four expired archived rows kept `ready=4, opened=0` and Auto Expedition retried every 60 seconds for ~45 minutes without launching; the UI showed the generic "Data fetch failed" label. Real connection failures still block and retry.
- **Data Upload (user log B):** `uploadFile` now loads the server file list (`sai get.files`) before `file.upload`, matching v1. Without the priming the game answered `sai-files-not-available` and the job kept retrying forever. The read is best-effort; a failed list still attempts the upload.
- **Status labels (user log C):** the Overview extension-status summary now maps `market-not-reachable` / `MARKET_FETCH_FAILED` to "Market data fetch failed" instead of the generic "Data fetch failed". The underlying failures were transient market fetches that already used the Complete retry and market retry queue; no logic change was needed.
- **Verification:** typecheck, lint, build and Vitest (130 files / 1097 tests) pass at build `2.0.13-salta.337`.

---

# Part 103 — Expedition slot ownership and collection dedupe (upstream 2.0.13-salta.338)

- **Slot ownership:** the game keeps a completed-but-unclaimed expedition in its single slot until the container is collected. `occupiesExpeditionSlot()` now treats any `active` row with `containerOpenedAt === null` (including COMPLETED) as occupied, while archived ready rows and FAILED/EXPIRED rows stay non-blocking. Both the cycle gate and the pre-launch re-check use it; before this the helper launched into `Maximum 1 active expedition allowed` whenever auto-pay was off.
- **Transient launch rejection:** `Maximum N active expedition allowed` is now a 1-minute wait (`AUTO_EXPEDITION_SLOT_BUSY_RETRY_MS`) instead of `disable`. Only configuration/capability failures still disable Auto Expedition.
- **Collection dedupe:** successfully opened rows are recorded in `auto-expedition-opened` for 6 hours and passed to `payout()` as `skipIds`, so a row whose `containerOpenedAt` never updates (the game answers OK anyway) is not re-opened every cycle and no longer triggers a mailbox claim each time.
- **Tests:** new domain coverage for slot ownership and service coverage for the skip set.
- **Verification:** typecheck, lint, build and Vitest (131 files / 1102 tests) pass at build `2.0.13-salta.338`.

---

# Part 104 — Release 2.0.14-salta (upstream)

- **Version:** `package.json` `2.0.14`; release artifact `2.0.14-salta`; local build identity `2.0.14-salta.338`.
- **Expedition rewards:** expired or already-consumed loot is terminal, so old archived rows no longer postpone every launch (log A/B).
- **Expedition slot:** a completed-but-unclaimed expedition keeps the game's slot; the launch gate now waits for it, and `Maximum N active expedition allowed` retries after one minute instead of disabling Auto Expedition (log C).
- **Collection dedupe:** opened rows are remembered for six hours, so a row whose `containerOpenedAt` never updates is not re-opened every cycle (nor triggers a mailbox claim each time).
- **Data Upload:** the server file list is primed with `sai get.files` before `file.upload`, fixing `sai-files-not-available`.
- **Status label:** market fetch failures show "Market data fetch failed" instead of the generic label.
- **Packaging:** draft release only; the tag is created when the release is published.
- **Verification:** typecheck, lint, build and Vitest (131 files / 1102 tests) pass at build `2.0.14-salta.338`.

---

# Part 105 — Expedition and drone history panels (upstream 2.0.14-salta.339)

- **Mercenary loot:** each history card shows the expedition's collected loot as compact chips (image, name, quantity, tier) when the overview provides it.
- **Scrollable history:** both history lists use a fixed 260px scroll area matching the inventory item list, so long archives no longer stretch the card.
- **Drone history:** the drone tab gained a History fold backed by `get.archived`. The mapping now keeps outcome, location, final risk, damage dealt, completion time and loot items (v1 parity); the persisted drone cache and portal schema were extended to match.
- **Verification:** typecheck, lint, build and Vitest (131 files / 1103 tests) pass at build `2.0.14-salta.339`.

---

# Part 106 — Auto Expedition retry liveness (2.5.13)

- A payout/active verification that times out waiting for expedition data left `last.error = "Timed out waiting for expedition data"`, but `expeditionConnectionError()` did not recognize that message, so the cycle's `finally` did not re-arm the 30-second retry alarm. If the already-scheduled retry tick then lost the lease race, `run()` simply returned and dropped the trigger — leaving Auto Expedition idle until the next 30-minute periodic alarm.
- `expeditionConnectionError()` now treats `Timed out waiting for expedition data` / `EXPEDITION_TIMEOUT` as retryable, and a lease-contention tick re-arms `AUTO_EXPEDITION_RETRY_ALARM` after `AUTO_EXPEDITION_LEASE_RETRY_MS` (30 s) instead of dropping the run.
- Verification: typecheck, oxlint, Vitest (156 files / 1291 tests) and production build pass.

---

# Part 107 — Game tab discovery excludes non-game cor3 hosts (2.5.14)

- `ChromeTabsMessagePort.findCor3Tab()` queried `*://*.cor3.gg/*` and matched active tabs with `/cor3\.gg/`, so `community.cor3.gg` (the Founders Portal forum, which has no content script) could be selected and reloaded by Auto Page Refresh / page recovery instead of the game tab.
- Discovery now queries only `https://cor3.gg/*` and `https://os.cor3.gg/*`, the two hosts that receive the content script, and validates each tab with `new URL(tab.url).hostname`. The preferred tab (set by game readiness) must still be on a game host, so a stale preferred tab that navigated to the forum is ignored.
- Verification: typecheck, oxlint, Vitest (157 files / 1297 tests) and production build pass.

---

# Part 108 — Loadout max power by default and auto-job maximize (upstream 2.0.14-salta.340)

- **Manual Loadout page:** a zero power requirement now means "max power" (v1 parity); a positive value still meets the requirement and keeps sufficient hardware. The weakest button keeps its min-power semantics.
- **Auto HACK / DECRYPT:** both automatic loadouts pass `maximize: true`, so consecutive jobs reuse the strongest plan. HACK still uses the known defence rate for `feasible`.
- **Separate ranking flag:** `maximize` is independent of `requirement`; `requirement` decides feasibility, `maximize` ranks highest power first.
- **Cache and UI:** plan/capability cache keys include `maximize`; the Loadout page shows `Power N (max)` for a zero requirement.
- **Scope:** SEARCH stays "keep current when sufficient"; no static combination table or offline tool was added.

---

# Part 109 — Terminal Hack recovery, expedition decision UX and server-target tags (upstream 2.0.14-salta.341)

- **Terminal Hack log parsing:** `config-hack.ts` reads older one-line and newer `> guess` + `Mismatched` prompt forms, split lines, slash separators and the echoed input line, using innermost log entries so an attempt is not counted twice. It waits for an attempt newer than the submitted one.
- **Attempt-aware solving:** the solver picks moves that win the most remaining targets within the game's attempt limit, spaces repeated arrow presses like v1 and verifies the full combo before Enter.
- **Background tabs:** response waiting uses a `MutationObserver` plus timer fallback; a foreground tab remains the reliable setup.
- **Drone decisions:** `drone.view` carries the pending `DroneMissionEvent`; `drone.resolve` exposes the option response. The drone tab gained a Pending decision panel, and mercenary/drone options mark the auto-selected option.
- **Drone event fetch:** the upstream `get.event` request was later removed in Part 110; pending events remain push-only and are mapped from `get.options` when present.
- **Auto-disable notice:** Auto Expedition records `{ at, reason }` when it turns itself off and exposes a dismissible banner. Fork run-state liveness and wait semantics remain authoritative.
- **Server target missing:** explicit `job/file/log/IP not found` Complete results are business rejections with the amber `服务端目标缺失` tag, not completion-unknown barriers.

---

# Part 110 — 24-hour timestamps and the drone unknown-action fix (upstream 2.0.14-salta.342)

- **24-hour timestamps:** log and UI date/time formatting goes through `kernel/time-format.ts` (`formatClock`, `formatTime`, `formatDateTime`) instead of locale-dependent `toLocaleTimeString()` / `toLocaleString()`.
- **Drone `unknown-action`:** the upstream `drone-missions:get.event` request was not a valid game action and was removed; pending events remain push-only and are also mapped from `get.options`.
- **Diagnostics:** the socket hub records game `error` frames with pending request names (`ws: Game error frame`).

---

# Part 111 — Release notes display contract (upstream 2.0.14-salta.343)

- **UI/contract:** optional `releaseNotes` is propagated through update results/cache and the Updates section can show a native `<dialog>` with raw notes when present.
- **Fork boundary:** `UpdateChecker` still reads the fork `update.json` and decides updates only from integer `versionCode`; the upstream GitHub Releases fetch and semantic-version comparison were **not adopted**. `releaseNotes` therefore remains an optional display field with no fork-side producer.

---

# Part 112 — Upstream release 2.0.15-salta summary

- Upstream `2.0.15-salta` bundled loadout maximize, Terminal Hack recovery, decision UX, server-target tags, 24-hour timestamps, release-notes UI and the Auto Expedition pause work.
- The fork merge keeps the fork version line (`2.5.x`, `huoyan1231`, `versionCode`) and does not adopt upstream `build` / `bump:build` identity.

---

# Part 113 — Auto Expedition pause, backoff and adaptive refresh (upstream 2.0.15-salta.345)

- **Pause instead of disable:** temporary lack of mercenaries keeps Auto Expedition enabled. The cycle stores a `pauseNotice` with reason, next retry and attempt count; the UI shows a compact banner with an X close icon. Closing the banner hides only the hint.
- **Backoff:** resting mercenaries retry at `restUntil + 5s`; price-cap / estimated-cost / no-candidate pauses use 5, 10 and 20 minutes. Network-only configure/launch failures get 30s/60s/2min quick retries before the long pause. Business/config errors still disable.
- **Fork waits preserved:** insufficient credit keeps the fork 3-hour `waitReason: 'credits'` and Overview-driven immediate recheck; an active slot keeps the fork 60-second `waitReason: 'active'` retry. Timeout and lease contention keep the Part 106 retry re-arm behavior.
- **Scheduled-action gate:** a future `nextActionAt` in `waiting`/`running` re-arms the retry alarm instead of rescanning; manual runs and Overview credit rechecks bypass the gate.
- **Adaptive UI polling:** `expeditionRefreshDelayMs()` uses 15s while active/preparing/running and 60s when idle/paused/disabled, moving sooner as a pause retry approaches.

---

# Part 114 — Warehouse expansion auto-renew and tier rules (upstream 2.0.16-salta)

- **Renewal phases:** `domains/specialists/renewal.ts` derives `active`, `grace` and `expired`; only `grace` is renewable, expired expansions are treated as gone for tier rules.
- **Tier rules:** while an active/grace expansion exists, lower/current levels are disabled for purchase and the current level is renewed from its own card; higher levels remain buyable. After expiry all levels return to buyable.
- **Manual renew:** the active card shows `续费` only in grace. Manual and automatic renewals use credits-only pricing with a same-level offer fallback, and keep the two-click confirmation.
- **Auto-renew coordinator:** `StashRenewCoordinator` uses a one-shot alarm at `expiresAt + 30s`, retries every minute up to three times, then backs off 5/10/20 minutes. Successful renewal reschedules against the new expiry; with no active expansion it watches every 60 minutes.
- **Failure behavior:** failures never turn the switch off; the coordinator stores a dismissible notice with reason and next retry. Disabling auto-renew clears notice and alarm.
- **UI:** the shared `StashExpansionPanel` replaces the fork's inline Inventory expansion list and Overview timer to avoid duplicate panels; it shows level, capacity, time, grace, status, auto-renew switch, next check and manual renew.
- **Settings:** `autoStashRenewEnabled` defaults to false and participates in Helper Mode snapshots, imports and `hasEnabledAutomation`.

---

# Part 115 — Expedition decision latency and ICE Wall interruption (upstream 2.0.16-salta)

- **Expedition lease recovery:** `releaseLeakedLease()` clears a lease left by a previous service worker on startup/re-enable. A still-busy lease keeps the fork 30-second re-arm (`leaseExpiresAt` is used to avoid retrying after expiry); no duplicate 60-second lease policy was introduced.
- **Decision trigger:** `AutoExpeditionCoordinator.onDecisionsSeen()` forces one immediate cycle for a pending decision, deduplicated per decision and honouring the stored manual-response window. Both UI polls and socket payloads carrying decisions call it; the fork's existing `V2_EXPEDITION_DECISIONS` push path remains the single trigger source.
- **ICE Wall timing:** the main-world solver gives ICE Wall two minutes (three rounds) while keeping 60 seconds for config-hack and simple-decrypt. Server access detects the minigame kind, waits for the window to close and stops the route instead of navigating away.
- **No abandoned rooms:** Auto Finish waits for an unsolved minigame window before returning; if it stays open, the job gets a 20-minute `lockExpiresAt`, the queue stops and the deferred retry pass is skipped. `waitForAdvance` trusts the round counter instead of a `TargetPreview` re-render.

---

# Part 116 — Upstream release 2.0.16-salta summary

- Upstream `2.0.16-salta` bundled warehouse expansion auto-renew/tier rules and the expedition decision latency / ICE Wall interruption fixes.
- The fork merge keeps the fork version line (`2.5.x`, `huoyan1231`, `versionCode`) and does not adopt upstream `build` / `bump:build` identity.

---

# Part 117 — Auto repair stays enabled after payment failure (2026-12-03)

- `AutoDroneCoordinator` used to set `droneRepairEnabled: false` whenever `DroneAutoService.runOnce()` returned `status: 'insufficient-credits'` with a repair-related message. A temporary lack of credits therefore silently switched auto repair off, leaving a durability-0 drone to fail every cycle with `Drone is inoperable ... Repair it first.`
- The repair-payment branch now only logs `Repair payment failed; auto repair remains enabled` and leaves settings untouched. The regular Auto Drone cadence retries repair after credits are topped up; non-repair payment failures still disable Auto Drone, and a destroyed drone still disables it.
- Regression tests cover both sides: repair payment failure keeps the switch enabled, while a non-repair payment failure still writes `autoDroneEnabled: false`.

---

# Part 118 — Post-release claim and expedition state fixes (upstream 2.0.17-salta)

- **Claim after a slow decrypt:** `waitForClaimableJob` routes back to the job's market before every `get.jobs` refresh; transient market/socket failures keep polling until the deadline. `Complete` transient retries and `refreshForCompletion` also route first, and a solved-but-unconfirmed minigame returns `retryAt` after 60 seconds instead of the 10-minute backoff.
- **Fork boundary:** the sidecar CAS barrier, reset identity, market isolation, 15-minute claimable recovery cooldown and `already completed` ACK handling remain authoritative; upstream routing is adopted on top of them.
- **Expedition state classification:** `isExpeditionLive` is the explicit live-status check (`RUNNING*`, `IN_PROGRESS`, `DECISION_PENDING`). `FAILURE`, `DEATH`, `LOST`, `ABANDONED`, `IDLE` and `UNKNOWN` are finished, not active. Archived rows are promoted only when explicitly live, with no `completedAt`, no past `endsAt` and not settled.
- **UI and automation:** `partitionExpeditions` shows terminal/unknown rows as history, not "Active Expedition"; the auto-expedition cycle no longer re-adds every non-ready archived row. The fork's `isExpeditionPastEnd` guard still filters stale active rows, and settled rows remain hidden from all stages.
- **Diagnostics:** `expeditions.view` includes `activeStatuses` and an active-entry detail line with status/outcome/endsAt/completedAt/containerOpenedAt.
- **Minigame priority:** a market-task solver preempts the background auto-solver tick (`auto` session aborted, then the task starts) instead of waiting 20 seconds and failing with `another minigame run is already active`.

---

# Part 119 — Upstream release 2.0.17-salta summary

- Upstream `2.0.17-salta` bundled claim-after-decrypt routing/retry, live/terminal expedition classification, archived promotion guard and minigame solver priority.
- The fork merge keeps the fork version line (`2.5.x`, `huoyan1231`, `versionCode`) and does not adopt upstream `build` / `bump:build` identity.

---

# Part 120 — Auto Daily recovery when the game page is not rendered (2026-12-07)

- v1 kept the daily scheduler inside the content script: `waitForEl()` used MutationObserver + timeouts, the solver always emitted `COR3_DAILY_HACK_RUN_FINISHED`, and `visibilitychange`/`focus` retried when the page came back. v2 moved scheduling to background but kept a page-side DOM solver behind a long bridge call, so a hidden/unrendered game tab could leave `AutoDailyCoordinator.running` true forever and skip `scheduleNext()`.
- `AutoDailyCoordinator.runExclusive()` now persists `phase: 'running'` + `nextActionAt` and creates a fallback alarm before entering the page bridge, wraps the queued run in a 150-second background watchdog, and still calls `scheduleNext()` after a timeout. `scheduleNext()` persists its `nextActionAt` into `auto-daily` state instead of keeping it only in memory.
- `ChromeTabsMessagePort.send()` now has a per-message timeout (15s default, 20s daily status, 145s daily solve) so a frozen renderer cannot leave a background `sendMessage` callback pending indefinitely.
- Content script sends `V2_DAILY_RECHECK` on `visibilitychange` when the page becomes visible; background also calls `recheckAfterReadiness()` on a ready `V2_GAME_READY`, debounced to 10 seconds.
- `daily-solver.isVisible()` no longer requires non-zero `getClientRects()`; CSS display/visibility are enough to treat an element as available, so a throttled or not-yet-laid-out page can still progress. Hidden elements are still rejected.
- Regression tests cover watchdog timeout + reschedule, tab message timeout, notice contract and layout-free visibility.

---

# Part 121 — Automation setting switches stay usable on panel open (2026-12-07)

- Root cause: `AutoJobsCard` and the Auto Drone switch reused background-cycle `running` flags as UI busy state, and `useDrone.loadDrone()` also reused the shared `droneBusy` flag. Opening the side panel therefore made one or both switches temporarily unclickable while status/view requests were in flight, or for a whole automation cycle.
- The switches now disable only for their own local toggle request. `isAutoJobsSwitchDisabled()` and `isAutoDroneSwitchDisabled()` ignore `backgroundRunning` and `viewBusy` by design; `useDrone` exposes a separate `autoDroneToggleBusy`, while `droneBusy` still guards refresh, manual run and event decision controls.
- Background `disable()` for Auto Jobs and Auto Drone remains a settings/alarm operation safe during a run, so cancelling from the UI no longer waits for the current cycle to finish.
- Regression tests cover background-running and view-refresh states not disabling either switch, and local toggle busy still disabling it.

---

# Part 122 — Long-running bridge commands keep their outer timeout (2026-12-07)

- Symptom: Auto Jobs picked a decrypt job, opened the minigame, then failed after exactly 15 seconds with `Tab message timed out after 15000ms`, so every run stopped after about one job.
- Root cause: `ChromeTabsMessagePort.send()` had been given a 15s default timeout to recover frozen daily pages, but long-running content commands already have their own page-side deadlines (minigame solve 190s, hack start 35s, valuable action 45s, job actions 18s, expedition/drone 25s, daily status 20s). The outer `chrome.tabs.sendMessage` timer was cutting them off before the page-side work could return.
- `ChromeTabsMessagePort` now resolves per-command outer timeouts from the message type, with an explicit override still winning. Short commands keep 15s; minigame solve uses 200s, daily status 25s, hack start 40s, valuable action 50s, job actions 23s, and expedition/drone 30s. `ChromeTabMinigameAdapter.waitForClose()` passes `timeoutMs + 10s` so the outer timer follows a caller-supplied wait window.
- Regression tests cover timeout resolution, a minigame solve staying alive past 15s, and the minigame close wait outer timeout.

---

# Part 123 — Merge upstream/v2 through 2.0.18 / 2.1.0 (2026-12-07)

- Merged 12 upstream commits (`348d196`..`84ce0dd`) into the fork's `2.6.0` line. Upstream's separate `build` / `bump:build` identity is not adopted; `releaseLabel: huoyan1231`, semantic version and `cor3Fork.versionCode` remain authoritative, and this merge commit increments `versionCode` by one.
- Adopted upstream's FAQ page and bilingual FAQ content (`docs/faq.md`, `src/ui/faq-content.ts`, `FaqPage`), navigable overflow arrows, independent `mercDecisionAutoEnabled` / `droneDecisionAutoEnabled` settings, bounded Terminal Hack solving, minigame trace/stuck notices, and helper-mode snapshot/restore. `WORKSPACE_PAGES` now includes `faq` so the page survives view restore.
- Conflicts were resolved as unions: the fork repair-payment branch stays while Auto Drone keeps upstream's decision retry; Auto Expedition tests keep both the 30-second lease retry and upstream decision-only checks; bootstrap keeps the warm-cache alarm cleanup; tab contract tests keep both `V2_DAILY_RECHECK` and minigame notices; UI keeps `autoRefresh` / `droneMission` plus `faq` and adds a `buildNavigationPages` alias; popup styles keep the fork drone tracker and add FAQ plus nav-arrow rules.
- Fork invariants confirmed after merge: helper-mode hard lock, credits/active waits, `endsAt`/settled guards, automation switches disabled only by local toggle work, Auto Daily watchdog/visibility recovery, and long-running bridge timeouts. Upstream's 35-second market/loadout commands received 40-second outer timeouts; `V2_DRONE_BUILD_REFRESH` uses 20 seconds.
- Verification: typecheck, lint, Vitest (173 files / 1478 tests) and build pass.

---

# Part 124 — Firefox 121+ build and release artifact (2026-12-07)

- `build.js` now derives two targets from one source: `dist/` keeps the Chrome MV3 service-worker manifest and stable key; `dist-firefox/` removes the Chrome key, `version_name`, `side_panel` and `sidePanel` permission, adds `browser_specific_settings.gecko.id` / `strict_min_version: 121.0`, and declares `background.scripts: ['background.js']` for the Firefox MV3 event page.
- Firefox does not expose `chrome.sidePanel`. `openWorkspaceSidePanel()` detects the capability and falls back to the detached window; toolbar mode skips `setPanelBehavior()` when the API is absent. Domain/application code remains browser-free and no `browser.*` abstraction was introduced.
- `npm run build` builds both targets; `build:chrome` and `build:firefox` build one target each; `clean` and `.gitignore` include `dist-firefox/` and `*.xpi`.
- CI verifies both manifests. Release CI publishes `COR3 Helper <version>.zip` and `COR3 Helper Firefox <version>.xpi` in the same GitHub Release.
- FAQ/README/CONTRIBUTING/ARCHITECTURE/MODULES/ADR were updated; D-011 records the browser target decision and O-005 is resolved for Chrome 120+ / Firefox 121+.

---

# Part 125 — AMO submission fixes (2026-12-07)

- The Firefox manifest now declares `browser_specific_settings.gecko.data_collection_permissions.required: ['none']`, satisfying AMO's data-collection disclosure requirement for new MV3 submissions.
- AMO's static `sidePanel.open` / `sidePanel.setPanelBehavior` warnings are removed from the Firefox bundle by compiling Chrome-only branches with `__COR3_BROWSER__ === 'chrome'` and enabling `minifySyntax` so dead branches disappear from unminified builds. The runtime fallback to a detached window is unchanged.
- AMO's `innerHTML` warning came from Preact's unused `dangerouslySetInnerHTML` path. A Firefox-only esbuild plugin rewrites Preact's dynamic `innerHTML` assignment to a safe `textContent` assignment. The project does not use `dangerouslySetInnerHTML`, so no user-visible behavior changes; Chrome builds are untouched.
- CI and Release now verify `data_collection_permissions` and fail if any Firefox JS file contains `sidePanel.open`, `sidePanel.setPanelBehavior` or dynamic `innerHTML=`.

---

# Part 126 — Merge upstream Community / Branch registry (2026-12-07)

- Merged upstream `v2.1.1` Community registry data, CLI, Zod contract, popup bridge command and Community page into the fork's `2.6.0` line. Upstream's `salta/build` identity, `bump:build` script and old verification numbers were rejected; fork `releaseLabel: huoyan1231`, `versionCode`, semantic version and Firefox dual build remain authoritative.
- Conflict resolution was a union: `chrome-popup-portal.ts` keeps both `autoPageRefreshStatus` and `communityRegistryView` contracts plus fork inventory/maintenance types; `SidePanelApp` keeps both `useAutoRefresh` and `useCommunity`; i18n keeps both `nav.autoRefresh` and `nav.community`; AppShell keeps `PopupPage = WorkspacePage`, nav arrows, `autoRefresh`, settings-gated `droneMission`, `faq` and adds `community` after `faq` before `developer`.
- `WORKSPACE_PAGES` now includes `community` so the page survives workspace restore. AppShell tests cover both fork and upstream orderings, helper/developer visibility and localized labels.
- Registry entries remain third-party and untrusted; `communityRegistryViewSchema` validates the bridge boundary and unsafe URLs are rejected. `community:validate` / `community:test` were added without new runtime dependencies.
- Verification: typecheck, lint, Vitest (173 files / 1478 tests) and build pass.

---

# Part 127 — Signed GitHub self-hosted Firefox updates (2026-12-07)

- Firefox builds now declare `browser_specific_settings.gecko.update_url` pointing to `https://github.com/huoyan1231/cor3-helper-v2/releases/latest/download/firefox-updates.json`. Chrome builds are unchanged: the field exists only in the derived Firefox manifest.
- Release workflow resolves the tag before checkout, checks out that exact tag for both push-tag and manual runs, signs the Firefox XPI with `web-ext sign --channel unlisted`, computes its SHA256, and publishes `firefox-updates.json` with the signed XPI URL and hash. Missing `AMO_API_KEY` / `AMO_API_SECRET` fails the release rather than publishing an unsigned update.
- `web-ext` is a dev dependency and `npm run sign:firefox` is available for local signing. `dist-firefox-signed/` and generated `firefox-updates.json` are ignored.
- CI verifies the Firefox `update_url`; the release workflow verifies the update manifest before attaching it to the GitHub Release. No in-extension self-install API is used; Firefox's native updater performs the update.

---

# Part 128 — Firefox Add-on ID replacement (2026-12-07)

- AMO rejected the previous Firefox Add-on ID because the earlier deleted listing leaves `cor3-helper-v2@huoyan1231.github.com` reserved. The project now uses `cor3-helper@huoyan1231.github.io`.
- Updated `build.js`, release manifest verification, and generated `firefox-updates.json` addon key so the Firefox manifest, signed XPI and update manifest all use the same ID.
- Existing installations under the old ID cannot auto-update to the new ID and must reinstall. Chrome is unaffected.

---

# Part 129 — Opt-in latest-commit source for manual releases (2026-12-07)

- Release workflow gained a `workflow_dispatch` boolean input `use_latest_commit`. Push-tag releases always checkout the tag commit; manual runs checkout `github.sha` from the selected ref when the option is enabled, and otherwise checkout the requested tag.
- The release tag still controls artifact names and the GitHub Release target. Version verification remains in place so a mismatched `package.json` version still fails before signing.
- This supports publishing fixes made after an existing tag without rewriting tags, while keeping the safe tag-commit default for normal releases.

---

# Part 130 — Remove CI and Community Registry workflows (2026-12-07)

- Deleted `.github/workflows/ci.yml` (push/PR typecheck, lint, test, build and Chrome/Firefox identity checks) and `.github/workflows/community-registry.yml` (PR registry validation and post-merge `lastUpdated` normalization). The `Release` workflow remains the only GitHub Actions workflow and keeps its own typecheck, lint, test, build and identity verification before submitting to AMO and publishing.
- Community registry changes now rely on local `npm run community:validate` / `npm run community:test` plus maintainer review. `community/README.md` was updated so `lastUpdated` is maintained in the pull request by the contributor instead of being rewritten by automation after merge.
- The Community / Branch page, registry data, Zod boundary validation and local CLI are unchanged. Fork identity, navigation order and Firefox build rules are unaffected.

---

# Part 131 — Non-blocking Firefox AMO submission (2026-12-07)

- The Release workflow now submits the Firefox build to AMO with `web-ext sign --channel unlisted --approval-timeout 0`. `--approval-timeout 0` skips waiting for approval and signed-file download: the XPI enters AMO review but the job proceeds immediately, so a slow review queue can no longer block the Chrome release. A missing `AMO_API_KEY` / `AMO_API_SECRET` still fails the job before submission.
- Removed the SHA256/signed-XPI handling, `Generate Firefox update manifest`, and the Firefox XPI / `firefox-updates.json` release attachments. The GitHub Release now publishes only `COR3 Helper <version>.zip` for Chrome. AMO review still occupies a version number, so deleted AMO listings and already-submitted versions cannot be reused; bump to a fresh version for each release.
- `build.js` no longer sets `browser_specific_settings.gecko.update_url` in the Firefox manifest, and the Release manifest check rejects any `update_url`. Firefox users install from AMO rather than self-updating from GitHub. Chrome builds, the Firefox Add-on ID, `data_collection_permissions.required: ['none']`, the event-page background and AMO static-warning checks are unchanged.

---

# Part 132 — Opt-in skip for manual Firefox AMO submission (2026-12-07)

- Release workflow gained a `workflow_dispatch` boolean input `skip_firefox_submit`. When enabled, the `Submit Firefox XPI to AMO` step is skipped so a manual run can publish the Chrome ZIP without contacting AMO — useful when the version is already queued on AMO or no new Firefox build is required.
- The condition applies only to `workflow_dispatch`; push-tag releases always submit the Firefox XPI. When submission is not skipped, `AMO_API_KEY` / `AMO_API_SECRET` are still required and a missing secret still fails before submission. Existing `use_latest_commit` behavior and all build/verify steps are unchanged.

---

# Part 133 — v1 DOM-presence daily solving for background tabs (2026-12-08)

- Auto Daily failed in hidden/background game tabs with `Get Signal button not found` even though the alarm fired and `Daily auto check: unclaimed` logged. Root cause: v2's `daily-solver` gated every element lookup on `getComputedStyle` display/visibility; a throttled or unrendered tab reports stale computed styles and the solver timed out before clicking buttons that were present in the DOM.
- Restored v1's `waitForEl` behavior: `waitForPredicate()` waits on DOM presence via `MutationObserver` + `querySelector`; `dailyUiVisible`, `openDailyOps`, `detectPuzzle`, `puzzleRunning` and `actionButton` no longer require visible style. CSS visibility (`isStyleVisible`) is now only a tie-breaker for ranking matching buttons (`pickActionButton`), never a hard gate. No tab activation is introduced; clicks still dispatch as DOM events and work in a background tab as in v1.
- `pickActionButton()` was extracted as a pure function so the presence-over-style rule is unit tested without a DOM. Watchdog, fallback alarm, per-command timeouts, visibility recheck and Auto Refresh busy coordination are unchanged. `npm run typecheck`, `npm test` (including 9 daily-solver tests) and `npm run build` pass.

---

# Part 134 — Restore signed Firefox XPI publishing (2026-12-08)

- With AMO review now completing quickly, the Release workflow again uses `web-ext sign --channel unlisted` **without** `--approval-timeout 0`: it waits for the signed XPI, computes its SHA256, generates `firefox-updates.json`, and attaches Chrome ZIP, signed Firefox XPI and update manifest to the GitHub Release. `build.js` again declares `browser_specific_settings.gecko.update_url` in the Firefox manifest, and manifest verification requires the expected URL.
- The `skip_firefox_submit` manual input is retained but now skips the entire Firefox path (signing, update manifest and attachment). Two mutually exclusive Release steps publish either all three assets or only the Chrome ZIP, so a skipped manual run still creates a valid release. Push-tag releases always sign and publish Firefox.
- AMO version numbers remain unique per add-on and cannot be reused; bump to a fresh version for each release. All build/verify steps, the Firefox Add-on ID, `data_collection_permissions.required: ['none']`, event-page background and AMO static-warning checks are unchanged.

---

# Part 135 — Guarantee minigame tab replies on bridge rejection (2026-12-08)

- An Auto Job stayed "taken" with `Minigame result: error A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received` while the page-side minigame had actually solved. Root cause: the `V2_SOLVE_MINIGAME` content listener returned `true` (promising an async reply) but only called `sendResponse` in the bridge's `.then()`; any rejection left the tab message unanswered, which Chrome reported as a closed channel and the background read as a lost solver result.
- The listener now uses `.then(onFulfilled, onRejected)`: the rejection path cancels the scoped minigame request and replies with a structured `SOLVER_REPLY_BROKEN` error so the background can distinguish a broken reply from a real solver answer. This fixes only the reply channel; it does not change the conservative unconfirmed-Complete recovery policy, and already-stuck jobs still require the existing reconciliation path or manual handling.
- AGENTS.md now states the invariant that every `return true` tab listener must call `sendResponse` on both success and failure. The completion barrier, 15-minute claimable recovery cooldown, solver DOM logic and Auto Daily fixes are unchanged.

---

# Part 136 — Prefer concrete encrypted downloads over generic containers (2026-12-09)

- A "Decrypt & Extract" job showed "skipped / Missing capability" after its file was already downloaded: the log selected `report_9351.enc` with `expectedType: .dat` and planned a loadout for `.dat`, which the player did not have (`NO_SOFTWARE`). The Downloads folder also contained `report_9351.eb54x`, the real encrypted format with a matching module, but `findDownloadedFile()` picked the generic `.enc` container first because its file id matched `job.fileInfo` and the same-base-name branch had no format preference.
- File selection is now the exported pure `pickDownloadFile()`: among same-base-name candidates it prefers a concrete encrypted format (not `.enc`/`.bin`) before falling back to the container/generic matches. Exact file-id, file-reference and name matches above that branch are preserved. `isGenericEncryptedFileType()` receives only the extension, not the whole filename, so `report_9351.enc` is correctly recognized as generic.
- Two unit tests cover the concrete-format preference and the generic-container fallback when no concrete file exists. AGENTS.md records the rule. The completion/skip policy, loadout planning, solver DOM behavior and all release/Firefox changes are unchanged.

---

# Part 137 — Selective upstream bug-fix absorption (2026-12-14)

- After reviewing all 29 upstream/v2 commits ahead of the fork, only three clean bug fixes were absorbed by hand (source + tests, no upstream version docs):
  - `a1ec0cb` — `GameSocketHub.setActive()` clears `joinedRooms` on active-socket change, so a reconnect must re-join rooms instead of inheriting the previous socket's membership; test added.
  - `bf1e376` — `isExpeditionLive()` treats an `EVENT` in-mission status as live, keeping the single slot while the player resolves an event; `partitionExpeditions` and slot tests added.
  - `f12ec96` — `ExpeditionCycle` re-reads the active list once (`readWithRetry(..., 1)`) when the first read is empty, postponing the launch (retry alarm) if the confirmation fails or finds a slot owner; `expedition-launch.ts` logs the launch-cancel contradiction when a slot became occupied. Two coordinator tests added; `makeCoordinator()` gained an optional logger override for the assertions.
- All other upstream commits were intentionally skipped: Community→Branch rename, signed self-update add/remove chain (net zero), release/version identity commits, Branch navigation/FAQ changes, highest-price mercenary strategy, official warehouse sort / page reorg, automation state/lease/failure-classifier refactors, and the broad drone hardening commit `a6c7894` (30 files, mixed with upstream docs). `bc11929` (archived history not blocking launches) was skipped because the fork already has equivalent settled-row handling. The fork keeps its identity (`2.6.4`, `huoyan1231`, `versionCode`), autoRefresh page, community naming, smart/compact sorting, minigame lock semantics and Firefox self-update flow.
- `npm run typecheck`, `npm run lint`, `npm test` (173 files / 1489 tests) and `npm run build` pass. AGENTS.md records the new socket-room and expedition slot/empty-confirmation rules.

---

# Part 138 — Cache-first loadout and warehouse views (2026-12-14)

- Opening the side panel used to block on a live `loadout.view` / `inventory.view` round-trip to the game tab: `useLoadout`/`useInventory` started with `null`, `LoadoutPage` early-returned "not available", and `WorkspaceBootstrap` did not include either view. This restored v1's cache-first behavior (`chrome.storage.local.loadoutData` / `stashData`) inside v2's existing stale-while-revalidate framework.
- New `LoadoutCacheStore` (`v2.loadout.cache`) and `InventoryCacheStore` (`v2.inventory.cache`) persist the last successful view; both `loadout.view` and `inventory.view` handlers write on success and keep the previous value on failure. `WorkspaceBootstrapDeps` gained `loadoutCache`/`inventoryCache` ports, `workspaceBootstrapSchema` gained nullable `loadout`/`inventory` fields (default `null` for backwards compatibility), and the service projects them with the same `settle()` fallback used by every other source.
- `useLoadout(portal, tt, initial)` and `useInventory(portal, tt, initial)` seed state from the bootstrap snapshot, still refresh silently on mount, keep cached data visible when refresh fails (status: "Cached … — refresh failed"), and use refs to track cached presence so the refresh callback has no dependency on its own state. `SidePanelApp` passes `initialBootstrap?.loadout` / `?.inventory`. `LoadoutPage` now shows the stale status line and a clearer no-cache hint; new i18n keys cover all cached states.
- Two bootstrap service tests cover projection and failure fallback; all 173 files / 1491 tests pass. Write operations (sell/sort/equip/apply) keep their real-time busy guards; only viewing/navigation is unblocked. The warm cache owns no timer, and the toolbar `WelcomeApp` continues to use settings/auth from the same snapshot.

---

# Part 139 — Retire FAQ and Branch navigation tabs (2026-12-14)

- `buildNavPages()` no longer emits `faq` or `community`; the visible order is now `overview, progress, [automation], game, autoRefresh, [droneMission], settings, [developer]`. The `WORKSPACE_PAGES` union, page components, hook, i18n keys and `community/registry.json` remain unchanged so persisted views and registry data stay readable; only the tab entries are retired.
- A pure `shouldRedirectFromRemovedNavPage()` helper maps an old persisted `faq`/`community` page back to `overview` in `SidePanelApp`, so upgrading users do not land on a page with no matching tab. Navigation tests cover both the new order and the fallback helper.
- `npm run typecheck`, `npm run lint`, `npm test` (173 files / 1492 tests) and `npm run build` pass. AGENTS.md records the new navigation and fallback rule.

---

# Part 140 — Ten-minute Auto Jobs market freshness window (2026-12-14)

- `AUTO_JOBS_MARKET_TTL_MS` is now 10 minutes instead of 60 seconds. Ordinary `ready` / `popup-open` passes reuse a successful future-reset market for ten minutes, so the extension no longer refreshes markets every few minutes just because a market's `updatedAt` crossed one minute.
- The stale-jobs watchdog limit is aligned with the new TTL (`max(TTL, min(scheduled interval, 10-minute force cap))`). The 15-second TTL inside a market-reset window and the default 60-minute scheduled `autoJobsIntervalMinutes` are intentional and unchanged; a failed market still retries inside the same operation after 3-5 s / 6-8 s.
- One coordinator test covers a nine-minute-old future market being reused and a ten-minute-old market being selected. `npm run typecheck`, `npm run lint`, `npm test` (173 files / 1493 tests) and `npm run build` pass. AGENTS.md records the new freshness rule.

---

# Part 141 — Selective upstream/v2 merge (2026-12-17)

- The merge skeleton records `upstream/v2` as a parent with `-s ours`; selected upstream source/tests were then applied by hand. Fixes absorbed: `4cb251b` (documentInstance-bound game page, single tab snapshot per operation, `canUseGamePage` reload guard, minigame-window guard, due-market targeting, `finishStartAt` full refresh, alarm/messaging `ready()` recovery barrier, reset-lock reconciliation on the prefetched fast path) and the chosen `a6c7894` drone subset (manual Run once uses saved settings and fixed target, `droneLoadError`, 15-minute `missionId:eventId` dedupe, shared `isTransientGameFailure()`).
- New features merged: configurable `droneRepairTarget` with threshold/target validation and legacy normalization, `highest-price` mercenary policy, official warehouse sort two-step confirm plus the upstream inventory page reorg. Fork batch-sell/quick-sell modals, warm cache, 10-minute market TTL, community naming, removed FAQ/Branch tabs and minigame lock remain authoritative; upstream signed self-update, Branch rename/navigation, Gitee release sync and release-only version/doc commits were deliberately skipped.
- Existing-feature improvements merged: `PushSnapshot` timestamps with mail cache-age logging, `ActionButton` with pending/success/error and warning tone on settings/destructive actions, hidden low-level warehouse expansion offers and the shared filter spacing class.
- `npm run typecheck`, `npm run lint`, `npm test` (174 files / 1522 tests) and `npm run build` pass. AGENTS.md records the merged behavior and the explicitly skipped upstream changes.

---

# Part 142 — Collapsible disabled automation cards (2026-12-17)

- `AutomationCard` now always renders its collapse affordance and lets the body close, including Auto Daily Actions and Auto Jobs when their feature switches are off. `alwaysAvailable`/`enabled` only affect the availability style and the non-persistent header enable switch; persistent-switch cards keep their header switch reachable while collapsed.
- `npm run typecheck`, `npm run lint`, `npm test` (174 files / 1522 tests) and `npm run build` pass. AGENTS.md records the card-collapse rule.

---

# Part 143 — External Simple Decrypt solver (2026-12-17)

- Ported the relay branch's external `simple-hack` page support without importing its legacy JS. `simple-hack.js` is a standalone TypeScript content script injected at `https://svc-corie.cor3.gg/games/simple-hack*`; it reads `autoSimpleDecryptEnabled` / `helperMode` from the `v2.settings` storage envelope and reacts to `chrome.storage.onChanged`, so it does not depend on game-tab bridge delivery. It watches app/document changes, clicks the best scored decrypt control once per game, and waits for 100% plus a 3-second confirmation.
- Extracted browser-free `scoreSimpleDecryptButton()`, `parseSimpleDecryptProgress()` and `isSimpleHackUrl()` helpers. Both the main-world solver and the external page now accept adaptive button labels and progress from visible text, inline `width` or `aria-valuenow`, instead of fixed `DecryptButtonStyled` / hashed class selectors.
- `build.js` emits `simple-hack.js` for Chrome and Firefox; `manifest.json` gains the external-page content script. `npm run typecheck`, `npm run lint`, `npm test` (175 files / 1528 tests) and `npm run build` pass. AGENTS.md records the external-page rule.

---

# Part 144 — Single collapsible warehouse item list (2026-12-21)

- `InventoryPage` no longer renders a second raw filter + item list below the collapsible sections. The duplicate uncollapsible list was a copy/paste leftover from the upstream inventory page merge; filters, empty state, "Show more", quick Sell buttons and `sellingGroupKey` are now used only by the persisted `game.inventory.stock` `<details>` section.
- The surviving Stock input keeps the shared `v2-stash-filter` spacing class. Clicking an item's Sell overlay still opens the quantity `Modal` and calls `useInventory.sellInventoryItem()`; batch sell, "Sell all except Artificial milk" and warehouse expansion sections are unchanged.
- `npm run typecheck`, `npm run lint`, `npm test` (175 files / 1528 tests) and `npm run build` pass. AGENTS.md records that warehouse items are rendered exactly once.

---

# Part 145 — Persisted equipment/card collapse state (2026-12-21)

- `useSettings` now seeds `panelOpen` from the bootstrap settings and tracks the last hydrated settings object by reference instead of a one-shot boolean. An optimistic panel-state update and its persisted response are both marked hydrated, so a later async settings load can no longer overwrite a user's collapsed equipment/card choice with `??? true` defaults. Import/reset also resync the ref and local state together.
- Native `<details>` sections in `LoadoutPage` and `InventoryPage` only call `onPanelOpenChange` when the observed `open` value differs from the effective persisted value, preventing programmatic `open` changes from writing defaults back to `panelOpenState`. The top-level Game panel cards remain controlled through `GameSection` / `PanelCard`.
- `npm run typecheck`, `npm run lint`, `npm test` (175 files / 1528 tests) and `npm run build` pass. AGENTS.md records the hydration and details-toggle rules.

---

# Part 146 — In-page status notifications (2026-12-21)

- Added opt-in in-page notifications on the game tab. `inPageNotificationsEnabled` defaults to `false`; `inPageNotificationPosition` defaults to `bottom-left` and can be switched to `bottom-right`; `inPageNotificationScale` is a 0.75–1.5 settings slider. All three are persisted through the existing Settings schema and Settings page.
- The top-frame game content script renders a pointer-events-none overlay and polls a new `V2_NOTIFICATION_STATE` runtime message every 10 seconds. The background reuses `buildOverviewState()` from `overview.state`, and `buildPageNotificationSnapshot()` formats health, session, game readiness, queue, auto-jobs timing and per-automation status lines from exactly the Overview data. Storage changes refresh the overlay immediately; `uiLanguage` is honored through the shared translator.
- `npm run typecheck`, `npm run lint`, `npm test` (176 files / 1531 tests) and `npm run build` pass. AGENTS.md records the default-off, top-frame-only and no-token-in-DOM rules.

---

# Part 147 — Compact notifications and 300% scaling (2026-12-21)

- Added `inPageNotificationsCompact` (default `false`). When enabled, `buildPageNotificationSnapshot()` returns only `overview.automations` entries with `running: true`; the overlay omits its title and removes itself whenever the compact line list is empty. Full mode still shows the complete Overview-derived status block.
- `inPageNotificationScale` now accepts 0.75–3 (75%–300%) in storage, the Settings slider and `useSettings.changeInPageNotificationScale()`. The same clamp is used on the settings callback and schema so imported configs cannot bypass the new range.
- `npm run typecheck`, `npm run lint`, `npm test` (176 files / 1532 tests) and `npm run build` pass. AGENTS.md records the compact-mode and scaling rules.

---

# Part 148 — Full-mode automation-state toggle (2026-12-21)

- Added `inPageNotificationsShowAutomationStates` (default `true`). In full mode, disabling it omits the per-automation enabled/running/error rows while keeping health, session, game readiness, queue, auto-jobs timing and last-error lines. Compact mode is unaffected and continues to show only running automations. The Settings switch is disabled while compact mode is active to avoid misleading combinations.
- `npm run typecheck`, `npm run lint`, `npm test` (176 files / 1533 tests) and `npm run build` pass. AGENTS.md records that the toggle is full-mode-only and defaults to showing automation states.

---

# Part 149 — Remove Actions npm cache churn (2026-12-22)

- Deleted all seven `cor3-helper-v2` Actions caches (296.1 MB total) after confirming they were npm caches created by `setup-node@v4` with `cache: npm`. Version bumps change `package-lock.json`, so each release produced a new 34–44 MB cache and consumed the account's Actions storage despite every run completing normally.
- `.github/workflows/release.yml` no longer enables `cache: npm`; `npm ci` still runs uncached. This trades a small install-time cost for stable Actions storage. AGENTS.md records the reason so the cache is not reintroduced silently.
- `npm run typecheck`, `npm run lint`, `npm test` (176 files / 1533 tests) and `npm run build` pass.
