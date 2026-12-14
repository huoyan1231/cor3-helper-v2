import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { PopupPortal } from '../../application/popup/portal.js';
import type { SettingsV1 } from '../../contracts/storage.js';
import type { WorkspaceBootstrap } from '../../contracts/workspace-bootstrap.js';
import { LanguageProvider } from '../i18n-context.js';
import { AppShell, shouldRedirectFromRemovedNavPage, type PopupPage } from './AppShell.js';
import { useAutoFinish } from './hooks/useAutoFinish.js';
import { useAutoJobs } from './hooks/useAutoJobs.js';
import { useAutoRefresh } from './hooks/useAutoRefresh.js';
import { useCommunity } from './hooks/useCommunity.js';
import { useDaily } from './hooks/useDaily.js';
import { useDebugLogs } from './hooks/useDebugLogs.js';
import { useDrone } from './hooks/useDrone.js';
import { useDroneMissionTracker } from './hooks/useDroneMissionTracker.js';
import { useExpeditions } from './hooks/useExpeditions.js';
import { useGameStatus } from './hooks/useGameStatus.js';
import { useInventory } from './hooks/useInventory.js';
import { useJobQueue } from './hooks/useJobQueue.js';
import { useJobViews } from './hooks/useJobViews.js';
import { useJobs } from './hooks/useJobs.js';
import { useLoadout } from './hooks/useLoadout.js';
import { useMail } from './hooks/useMail.js';
import { useNetwork } from './hooks/useNetwork.js';
import { usePolling } from './hooks/usePolling.js';
import { usePortalConnection, usePortalEvents } from './hooks/usePortalConnection.js';
import { useSettings } from './hooks/useSettings.js';
import { useValuable } from './hooks/useValuable.js';
import { useWingsOfMarsVisibility } from './hooks/useWingsOfMarsVisibility.js';
import { AutomationPanel } from './panels/AutomationPanel.js';
import { AutoRefreshPanel } from './panels/AutoRefreshPanel.js';
import { DeveloperPanel } from './panels/DeveloperPanel.js';
import { DroneMissionPanel } from './panels/DroneMissionPanel.js';
import { GamePanel } from './panels/GamePanel.js';
import { CommunityPage } from '../pages/CommunityPage.js';
import { FaqPage } from '../pages/FaqPage.js';
import { OverviewPanel } from './panels/OverviewPanel.js';
import { ProgressPanel } from './panels/ProgressPanel.js';
import { SettingsPanel } from './panels/SettingsPanel.js';
import { isAutomationDebugLive } from './view-models/automation-status.js';

/**
 * Side panel composition root (H8 phase 7).
 *
 * Layout, the active page switch and hook composition only. Per-domain state
 * and portal calls live in `hooks/`, pure calculations in `view-models/`, and
 * page wiring in `panels/`.
 */

/**
 * A restored `droneMission` page must survive until settings load: the UI's
 * pre-load `hideWingsOfMars` default is `true`, which would otherwise redirect
 * the page to `game` and persist that redirect as the user's next start page.
 */
export function shouldRedirectFromDroneMission(
    settings: Pick<SettingsV1, 'hideWingsOfMars'> | null,
    activePage: PopupPage,
): boolean {
    if (!settings) return false;
    return settings.hideWingsOfMars && activePage === 'droneMission';
}

export interface SidePanelAppProps {
    readonly portal: PopupPortal;
    readonly windowMode?: boolean;
    readonly popupMode?: boolean;
    readonly initialPage?: PopupPage;
    readonly initialBootstrap?: WorkspaceBootstrap | null;
    readonly onPageChange?: ((page: PopupPage) => void) | undefined;
}

export function SidePanelApp({
    portal,
    windowMode = false,
    popupMode = false,
    initialPage = 'overview',
    initialBootstrap = null,
    onPageChange,
}: SidePanelAppProps) {
    const [activePage, setActivePage] = useState<PopupPage>(initialPage);
    const [now, setNow] = useState(Date.now());
    const pageChangeNotified = useRef(false);

    const connection = usePortalConnection(portal);
    const community = useCommunity(portal, { activePage });

    // Settings actions (helper mode, import, reset) refresh the automation
    // status hooks. They are wired through a ref because the automation hooks
    // are declared below the settings hook; the callback only ever runs from a
    // user action, never during render.
    const reloadAutomationRef = useRef<() => Promise<void>>(async () => undefined);
    const settings = useSettings(portal, {
        activePage,
        setActivePage,
        reloadAutomation: () => reloadAutomationRef.current(),
        reportDetail: connection.setDetail,
    }, initialBootstrap);
    useWingsOfMarsVisibility(portal, settings);

    const network = useNetwork(portal, { reportDetail: connection.setDetail, tt: settings.tt, activePage }, initialBootstrap);
    const autoRefresh = useAutoRefresh(portal, activePage);
    const gameStatus = useGameStatus(portal, { activePage, loadNetwork: network.loadNetwork });
    const jobs = useJobs(portal, { tt: settings.tt, activePage }, initialBootstrap?.autoJobs ?? null);
    const jobQueue = useJobQueue(portal, { tt: settings.tt, jobs });
    const autoJobs = useAutoJobs(portal, {
        tt: settings.tt,
        settings: settings.settings,
        setSettings: settings.setSettings,
        setJobStatus: jobs.setJobStatus,
        loadSnapshot: jobs.loadAutoJobsSnapshot,
        reloadSettings: settings.loadSettings,
    });
    const autoFinish = useAutoFinish(portal, {
        tt: settings.tt,
        activePage,
        jobRunId: jobs.jobRunId,
        setJobStatus: jobs.setJobStatus,
        setJobReport: jobs.setJobReport,
        updatePanelOpen: settings.updatePanelOpen,
    });
    const inventory = useInventory(portal, settings.tt, initialBootstrap?.inventory ?? null);
    // Kept at the composition root so the WS snapshot survives tab switches;
    // the DroneMissionPanel only renders while its tab is active.
    const droneMission = useDroneMissionTracker(portal, settings, inventory.inventoryItems, inventory.loadInventory);
    const mail = useMail(portal, {
        tt: settings.tt,
        setInventoryStatus: inventory.setInventoryStatus,
        loadInventory: inventory.loadInventory,
    });
    const loadout = useLoadout(portal, settings.tt, initialBootstrap?.loadout ?? null);
    const expeditionPanelOpen = settings.panelOpen['auto-expedition'] ?? false;
    const drone = useDrone(portal, {
        activePage,
        expeditionPanelOpen,
        reloadSettings: settings.loadSettings,
    });
    const expeditions = useExpeditions(portal, {
        activePage,
        expeditionPanelOpen,
        reportDetail: connection.setDetail,
        reloadSettings: settings.loadSettings,
        setSettings: settings.setSettings,
        loadAutoDrone: drone.loadAutoDrone,
    });
    const daily = useDaily(portal, {
        activePage,
        tt: settings.tt,
        reportDetail: connection.setDetail,
        reloadSettings: settings.loadSettings,
        dailyHackEnabled: settings.settings?.dailyHackEnabled,
    }, initialBootstrap?.daily ?? null);
    const valuable = useValuable(portal, { activePage, tt: settings.tt, reportDetail: connection.setDetail });
    const debug = useDebugLogs(portal, {
        activePage,
        jobRunId: jobs.jobRunId,
        autoFinishRunId: autoFinish.logRunId,
    });

    const jobViews = useJobViews({
        autoFinishEnabled: autoFinish.autoFinish?.enabled ?? false,
        autoRunMarkets: autoFinish.markets,
        autoFinishLive: autoFinish.live,
        autoFinishReportAt: autoFinish.reportAt,
        autoJobsSnapshotAt: autoJobs.autoJobs?.snapshotAt ?? null,
        unconfirmedFailures: autoFinish.unconfirmedFailures,
        unknownJobs: autoFinish.unknownJobs,
        unknownStateStatus: autoFinish.unknownStateStatus,
        completedJobsByMarket: autoFinish.completedJobsByMarket,
        jobReport: jobs.jobReport,
        autoJobsMarkets: jobs.autoJobsMarkets,
        jobRunStatusById: jobs.jobRunStatusById,
        jobResetByMarket: jobs.jobResetByMarket,
        jobsByMarket: jobs.jobsByMarket,
    });

    const debugLive = isAutomationDebugLive({
        autoJobsRunning: autoJobs.autoJobs?.running,
        autoFinishRunning: autoFinish.autoFinish?.running,
        jobRunActive: jobs.jobRunId !== null,
        autoDailyRunning: daily.autoDaily?.running,
        autoDroneRunning: drone.autoDrone?.running,
        autoExpeditionRunning: expeditions.autoExpedition?.running,
        autoMailRunning: mail.autoMail?.running,
        valuableActive: valuable.valuableRunId !== null,
    });

    const refreshSession = useCallback(async () => {
        await Promise.all([
            settings.loadAuth(),
            network.loadNetwork(),
            gameStatus.loadOverview(),
            connection.check(settings.tt),
        ]);
    }, [settings.loadAuth, settings.tt, network.loadNetwork, gameStatus.loadOverview, connection.check]);

    const reloadAutomation = useCallback(async () => {
        await Promise.all([
            autoJobs.loadAutoJobs(),
            autoFinish.loadAutoFinish(),
            daily.loadAutoDaily(),
            drone.loadAutoDrone(),
            expeditions.loadAutoExpedition(),
            mail.loadAutoMail(),
        ]);
    }, [
        autoJobs.loadAutoJobs,
        autoFinish.loadAutoFinish,
        daily.loadAutoDaily,
        drone.loadAutoDrone,
        expeditions.loadAutoExpedition,
        mail.loadAutoMail,
    ]);
    reloadAutomationRef.current = reloadAutomation;

    usePortalEvents(portal, {
        activePage,
        reloadSettings: settings.loadSettings,
        reloadAuth: settings.loadAuth,
        reloadNetwork: network.loadNetwork,
        reloadAutoFinish: autoFinish.loadAutoFinish,
        reloadDebugLogs: debug.loadDebugLogs,
        reloadCredits: gameStatus.loadCredits,
        reloadMarketProgress: network.loadMarketProgress,
        mergeMarketProgress: network.mergeMarketProgress,
        reloadAutoJobs: autoJobs.loadAutoJobs,
        reloadAutoJobsSnapshot: jobs.loadAutoJobsSnapshot,
        reloadJobHistory: jobs.loadJobHistory,
        reloadDaily: daily.loadDaily,
        reloadAutoDaily: daily.loadAutoDaily,
        reloadAutoExpedition: expeditions.loadAutoExpedition,
        reloadExpeditions: expeditions.loadExpeditions,
        reloadDroneMission: droneMission.reloadWs,
        applyQueueProgress: jobQueue.applyQueueProgress,
    });

    // First ping. Every other domain loads itself on mount in its own hook.
    useEffect(() => {
        void connection.check(settings.tt);
    }, [connection.check, settings.tt]);

    useEffect(() => {
        if (!settings.settings?.developerMode && activePage === 'developer') setActivePage('settings');
    }, [settings.settings?.developerMode, activePage]);

    useEffect(() => {
        if (settings.helperMode && activePage === 'automation') setActivePage('overview');
    }, [settings.helperMode, activePage]);

    useEffect(() => {
        if (shouldRedirectFromDroneMission(settings.settings, activePage)) setActivePage('game');
    }, [settings.settings, activePage]);

    useEffect(() => {
        if (shouldRedirectFromRemovedNavPage(activePage)) setActivePage('overview');
    }, [activePage]);

    useEffect(() => {
        if (!pageChangeNotified.current) {
            pageChangeNotified.current = true;
            return;
        }
        onPageChange?.(activePage);
    }, [activePage, onPageChange]);

    // Clock used by the countdowns on the overview, game and automation pages.
    usePolling(() => setNow(Date.now()), 1000, {
        enabled: activePage !== 'settings'
            && activePage !== 'developer'
            && activePage !== 'faq'
            && activePage !== 'community',
    });

    return (
        <LanguageProvider language={settings.language}>
            <AppShell
                language={settings.language}
                ping={connection.ping}
                authenticated={settings.auth?.authenticated ?? false}
                hasEndpoint={Boolean(network.network?.endpoint)}
                helperMode={settings.helperMode}
                activePage={activePage}
                developerMode={settings.settings?.developerMode !== false}
                hideWingsOfMars={settings.settings?.hideWingsOfMars ?? true}
                windowMode={windowMode}
                popupMode={popupMode}
                onOpenSidePanel={popupMode ? () => void portal.openSidePanel() : undefined}
                onOpenWindow={windowMode ? undefined : () => void portal.openWindow()}
                onRefreshAuth={refreshSession}
                onPageChange={setActivePage}
            >
                {activePage === 'developer' ? (
                    <DeveloperPanel
                        portal={portal}
                        connection={connection}
                        network={network}
                        debug={debug}
                        settings={settings}
                        debugLive={debugLive}
                    />
                ) : null}

                {activePage === 'settings' ? (
                    <SettingsPanel
                        settings={settings}
                        connection={connection}
                        network={network}
                        gameStatus={gameStatus}
                        onOpenDeveloper={() => setActivePage('developer')}
                    />
                ) : null}

                {activePage === 'game' ? (
                    <GamePanel
                        portal={portal}
                        inventory={inventory}
                        loadout={loadout}
                        mail={mail}
                        settings={settings}
                        now={now}
                    />
                ) : null}

                {activePage === 'autoRefresh' ? (
                    <AutoRefreshPanel settings={settings} autoRefresh={autoRefresh} now={now} />
                ) : null}

                {activePage === 'droneMission' ? (
                    <DroneMissionPanel
                        tracker={droneMission}
                        inventoryStatus={inventory.inventoryStatus}
                        inventoryBusy={inventory.inventoryBusy}
                        onRefreshInventory={() => void inventory.loadInventory()}
                        settings={settings}
                    />
                ) : null}

                {activePage === 'progress' ? (
                    <ProgressPanel network={network} settings={settings} />
                ) : null}

                {activePage === 'overview' ? (
                    <OverviewPanel
                        jobs={jobs}
                        jobViews={jobViews}
                        autoJobs={autoJobs}
                        daily={daily}
                        gameStatus={gameStatus}
                        inventory={inventory}
                        network={network}
                        settings={settings}
                        now={now}
                    />
                ) : null}

                {activePage === 'community' ? (
                    <CommunityPage
                        language={settings.language}
                        projects={community.projects}
                        loaded={community.loaded}
                        loading={community.loading}
                        refreshing={community.refreshing}
                        stale={community.stale}
                        error={community.error}
                        fetchedAt={community.fetchedAt}
                        query={community.query}
                        onQueryChange={community.setQuery}
                        onRefresh={community.refresh}
                    />
                ) : null}

                {activePage === 'faq' ? <FaqPage /> : null}

                {activePage === 'automation' ? (
                    <AutomationPanel
                        settings={settings}
                        jobs={jobs}
                        jobQueue={jobQueue}
                        jobViews={jobViews}
                        autoJobs={autoJobs}
                        autoFinish={autoFinish}
                        daily={daily}
                        expeditions={expeditions}
                        drone={drone}
                        valuable={valuable}
                        debug={debug}
                        debugLive={debugLive}
                        now={now}
                    />
                ) : null}
            </AppShell>
        </LanguageProvider>
    );
}
