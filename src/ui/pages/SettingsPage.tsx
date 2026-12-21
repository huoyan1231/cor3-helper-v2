import { useEffect, useRef, useState } from 'preact/hooks';
import type { AuthStatus, InPageNotificationPosition, SettingsV1 } from '../../contracts/storage.js';
import type { UpdateCheckResult } from '../../contracts/update-check.js';
import { GameSection } from '../components/GameSection.js';
import { InfoTip } from '../components/InfoTip.js';
import { Modal } from '../components/Modal.js';
import { ActionButton } from '../components/ActionButton.js';
import { SortablePanelGroup, type SortablePanelItem } from '../components/SortablePanelGroup.js';
import { ToggleSwitch } from '../components/ToggleSwitch.js';
import { UpdateStatus } from '../components/UpdateStatus.js';
import { FORK_DISPLAY_NAME, FORK_ISSUES_URL, FORK_RELEASES_URL, FORK_REPO_URL, UPSTREAM_REPO, UPSTREAM_REPO_URL } from '../app/fork-info.js';
import { t, type UiLanguage } from '../i18n.js';

export interface SettingsPageProps {
    readonly language: UiLanguage;
    readonly versionName: string | null;
    readonly settings: SettingsV1 | null;
    readonly auth: AuthStatus | null;
    readonly hasEndpoint: boolean;
    readonly snapshotAgeMs: number | null;
    readonly gameTabReady: boolean;
    readonly panelOpen: Readonly<Record<string, boolean>>;
    readonly onPanelOpenChange: (key: string, open: boolean) => void;
    readonly panelOrder: Readonly<Record<string, readonly string[]>>;
    readonly onReorderPanels: (pageKey: string, ids: readonly string[]) => void;
    readonly onResetPanelOrder: () => Promise<string | null>;
    readonly onChangeLanguage: (language: UiLanguage) => void | Promise<void>;
    readonly onChangeHelperMode: (enabled: boolean) => void | Promise<void>;
    readonly onChangeDeveloperMode: (enabled: boolean) => void | Promise<void>;
    readonly onChangeAutoExpeditionInterval: (minutes: number) => void | Promise<void>;
    readonly onChangeMysteryEgg: (enabled: boolean) => void | Promise<void>;
    readonly onChangeQol: (
        key: 'disableNetworkFog' | 'disableBackground' | 'moveNotificationsLeft' | 'antiAfkEnabled' | 'hideWingsOfMars',
        enabled: boolean,
    ) => void | Promise<void>;
    readonly onChangeInPageNotifications: (enabled: boolean) => void | Promise<void>;
    readonly onChangeInPageNotificationsCompact: (enabled: boolean) => void | Promise<void>;
    readonly onChangeInPageNotificationsShowAutomationStates: (enabled: boolean) => void | Promise<void>;
    readonly onChangeInPageNotificationPosition: (position: InPageNotificationPosition) => void | Promise<void>;
    readonly onChangeInPageNotificationScale: (scale: number) => void | Promise<void>;
    readonly onExportSettings: () => Promise<string | null>;
    readonly onImportSettings: (json: string) => Promise<string | null>;
    readonly onResetSettings: () => Promise<string | null>;
    readonly onOpenDeveloper?: () => void;
    readonly updateResult: UpdateCheckResult | null;
    readonly updateStatusError: string | null;
    readonly updateChecking: boolean;
    readonly onCheckUpdates: () => void | Promise<void>;
}

function formatAge(language: UiLanguage, ageMs: number | null): string {
    if (ageMs === null) return t(language, 'settings.session.snapshotMissing');
    const seconds = Math.max(0, Math.round(ageMs / 1000));
    const value =
        seconds < 60
            ? `${seconds}s`
            : seconds < 3600
              ? `${Math.round(seconds / 60)}m`
              : `${Math.round(seconds / 3600)}h`;
    return t(language, 'settings.session.snapshotFresh', { age: value });
}

export function SettingsPage({
    language,
    versionName,
    settings,
    auth,
    hasEndpoint,
    snapshotAgeMs,
    gameTabReady,
    panelOpen,
    onPanelOpenChange,
    panelOrder,
    onReorderPanels,
    onResetPanelOrder,
    onChangeLanguage,
    onChangeHelperMode,
    onChangeDeveloperMode,
    onChangeAutoExpeditionInterval,
    onChangeMysteryEgg,
    onChangeQol,
    onChangeInPageNotifications,
    onChangeInPageNotificationsCompact,
    onChangeInPageNotificationsShowAutomationStates,
    onChangeInPageNotificationPosition,
    onChangeInPageNotificationScale,
    onExportSettings,
    onImportSettings,
    onResetSettings,
    onOpenDeveloper,
    updateResult,
    updateStatusError,
    updateChecking,
    onCheckUpdates,
}: SettingsPageProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmText, setConfirmText] = useState('');
    const [confirmError, setConfirmError] = useState(false);
    const [dataStatus, setDataStatus] = useState<string | null>(null);
    const [dataBusy, setDataBusy] = useState(false);
    const [resetArmed, setResetArmed] = useState(false);
    const [expeditionIntervalDraft, setExpeditionIntervalDraft] = useState('');
    const [orderResetArmed, setOrderResetArmed] = useState(false);
    const fileInput = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        setExpeditionIntervalDraft(String(settings?.autoExpeditionIntervalMinutes ?? 30));
    }, [settings?.autoExpeditionIntervalMinutes]);

    const helperMode = settings?.helperMode ?? false;
    const consentGiven = settings?.helperModeConsent ?? false;

    const requestHelperMode = (enabled: boolean) => {
        if (enabled) {
            void onChangeHelperMode(true);
            return;
        }
        if (consentGiven) {
            void onChangeHelperMode(false);
            return;
        }
        setConfirmText('');
        setConfirmError(false);
        setConfirmOpen(true);
    };

    const confirmDisable = () => {
        const expected = t(language, 'settings.helperMode.confirmWord');
        if (confirmText.trim().toLocaleLowerCase() !== expected.toLocaleLowerCase()) {
            setConfirmError(true);
            return;
        }
        setConfirmOpen(false);
        setConfirmText('');
        void onChangeHelperMode(false);
    };

    const runDataAction = async (action: 'export' | 'import' | 'reset' | 'reset-order', payload?: string) => {
        setDataBusy(true);
        setDataStatus(t(language, 'settings.data.busy'));
        try {
            const error =
                action === 'export'
                    ? await onExportSettings()
                    : action === 'import'
                      ? await onImportSettings(payload ?? '')
                      : action === 'reset'
                        ? await onResetSettings()
                        : await onResetPanelOrder();
            setDataStatus(
                error ??
                    (action === 'export'
                        ? t(language, 'settings.data.exported')
                        : action === 'import'
                          ? t(language, 'settings.data.imported')
                          : action === 'reset'
                            ? t(language, 'settings.data.resetDone')
                            : t(language, 'settings.data.panelOrderResetDone')),
            );
        } finally {
            setDataBusy(false);
        }
    };

    const commitExpeditionInterval = () => {
        const parsed = Number(expeditionIntervalDraft);
        if (!Number.isInteger(parsed) || parsed < 5 || parsed > 1440) {
            setExpeditionIntervalDraft(String(settings?.autoExpeditionIntervalMinutes ?? 30));
            return;
        }
        void onChangeAutoExpeditionInterval(parsed);
    };

    const pickImport = () => {
        fileInput.current?.click();
    };

    const readImport = async (file: File | null) => {
        if (!file) return;
        setDataBusy(true);
        setDataStatus(t(language, 'settings.data.busy'));
        try {
            const text = await file.text();
            const error = await onImportSettings(text);
            setDataStatus(
                error
                    ? t(language, 'settings.data.importFailed', { message: error })
                    : t(language, 'settings.data.imported'),
            );
        } catch (error) {
            setDataStatus(
                t(language, 'settings.data.importFailed', {
                    message: error instanceof Error ? error.message : String(error),
                }),
            );
        } finally {
            setDataBusy(false);
        }
    };

    const panels: SortablePanelItem[] = [
        {
            id: 'settings.basic',
            node: (
                <GameSection
                    title={t(language, 'settings.basic.title')}
                    description={t(language, 'settings.basic.description')}
                    expanded={panelOpen['settings.basic'] ?? true}
                    onOpenChange={(open) => onPanelOpenChange('settings.basic', open)}
                >
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.language')}</strong>
                            <span class="v2-muted">{t(language, 'settings.language.description')}</span>
                        </div>
                        <select
                            class="v2-settings-select"
                            value={settings?.uiLanguage ?? language}
                            disabled={!settings}
                            onChange={(event) =>
                                void onChangeLanguage((event.currentTarget as HTMLSelectElement).value as UiLanguage)
                            }
                        >
                            <option value="en">English</option>
                            <option value="zh">简体中文</option>
                        </select>
                    </div>

                    <div class="v2-divider" />

                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong class="v2-settings-inline-title">
                                {t(language, 'settings.helperMode')}
                                <InfoTip title={t(language, 'settings.helperMode.info')}>
                                    <p class="v2-warning-text">{t(language, 'settings.helperMode.warning')}</p>
                                </InfoTip>
                            </strong>
                            <span class="v2-muted">{t(language, 'settings.helperMode.description')}</span>
                        </div>
                        <ToggleSwitch
                            checked={helperMode}
                            disabled={!settings}
                            label={t(language, 'settings.helperMode')}
                            onChange={(next) => requestHelperMode(next)}
                        />
                    </div>

                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.developerMode')}</strong>
                            <span class="v2-muted">{t(language, 'settings.developerMode.description')}</span>
                        </div>
                        <ToggleSwitch
                            checked={settings?.developerMode ?? false}
                            disabled={!settings}
                            label={t(language, 'settings.developerMode')}
                            onChange={(next) => void onChangeDeveloperMode(next)}
                        />
                    </div>

                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.autoExpeditionInterval')}</strong>
                            <span class="v2-muted">{t(language, 'settings.autoExpeditionInterval.description')}</span>
                        </div>
                        <div class="v2-settings-number-wrap">
                            <input
                                class="v2-settings-number"
                                type="number"
                                min={5}
                                max={1440}
                                step={1}
                                value={expeditionIntervalDraft}
                                disabled={!settings || helperMode}
                                aria-label={t(language, 'settings.autoExpeditionInterval')}
                                onInput={(event) => setExpeditionIntervalDraft((event.currentTarget as HTMLInputElement).value)}
                                onBlur={commitExpeditionInterval}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') (event.currentTarget as HTMLInputElement).blur();
                                }}
                            />
                            <span class="v2-muted">min</span>
                        </div>
                    </div>

                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.hideWingsOfMars')}</strong>
                            <span class="v2-muted">{t(language, 'settings.hideWingsOfMars.description')}</span>
                        </div>
                        <ToggleSwitch
                            checked={settings?.hideWingsOfMars ?? true}
                            disabled={!settings}
                            label={t(language, 'settings.hideWingsOfMars')}
                            onChange={(next) => void onChangeQol('hideWingsOfMars', next)}
                        />
                    </div>

                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.mysteryEgg.title')}</strong>
                        </div>
                        <ToggleSwitch
                            checked={settings?.mysteryEggEnabled ?? false}
                            disabled={!settings}
                            label={t(language, 'settings.mysteryEgg.title')}
                            onChange={(next) => void onChangeMysteryEgg(next)}
                        />
                    </div>

                    <div class="v2-divider" />

                    <div class="v2-settings-block">
                        <strong>{t(language, 'settings.data.title')}</strong>
                        <p class="v2-muted">{t(language, 'settings.data.description')}</p>
                        <div class="v2-actions v2-settings-data-actions">
                            <ActionButton disabled={dataBusy || !settings} onClick={() => void runDataAction('export')}>
                                {t(language, 'settings.data.export')}
                            </ActionButton>
                            <ActionButton disabled={dataBusy || !settings} onClick={pickImport}>
                                {t(language, 'settings.data.import')}
                            </ActionButton>
                            <ActionButton
                                tone={resetArmed ? 'warning' : 'default'}
                                disabled={dataBusy || !settings}
                                onClick={() => {
                                    if (!resetArmed) {
                                        setResetArmed(true);
                                        return;
                                    }
                                    setResetArmed(false);
                                    void runDataAction('reset');
                                }}
                            >
                                {resetArmed
                                    ? t(language, 'settings.data.resetConfirm')
                                    : t(language, 'settings.data.reset')}
                            </ActionButton>
                            {settings?.developerMode && onOpenDeveloper ? (
                                <ActionButton onClick={onOpenDeveloper}>{t(language, 'nav.developer')}</ActionButton>
                            ) : null}
                        </div>
                        <div class="v2-divider" />
                        <div class="v2-settings-row">
                            <div class="v2-settings-copy">
                                <strong>{t(language, 'settings.data.resetPanelOrder')}</strong>
                            </div>
                            <ActionButton
                                tone={orderResetArmed ? 'warning' : 'default'}
                                disabled={dataBusy || !settings}
                                onClick={() => {
                                    if (!orderResetArmed) {
                                        setOrderResetArmed(true);
                                        return;
                                    }
                                    setOrderResetArmed(false);
                                    void runDataAction('reset-order');
                                }}
                            >
                                {orderResetArmed
                                    ? t(language, 'settings.data.resetPanelOrderConfirm')
                                    : t(language, 'settings.data.resetPanelOrder')}
                            </ActionButton>
                        </div>
                        <input
                            ref={fileInput}
                            type="file"
                            accept="application/json,.json"
                            class="v2-hidden-input"
                            onChange={(event) => {
                                const input = event.currentTarget as HTMLInputElement;
                                const file = input.files?.[0] ?? null;
                                input.value = '';
                                void readImport(file);
                            }}
                        />
                        {dataStatus ? <p class="v2-muted">{dataStatus}</p> : null}
                    </div>
                </GameSection>
            ),
        },
        {
            id: 'settings.notifications',
            node: (
                <GameSection
                    title={t(language, 'settings.notifications.title')}
                    description={t(language, 'settings.notifications.description')}
                    expanded={panelOpen['settings.notifications'] ?? true}
                    onOpenChange={(open) => onPanelOpenChange('settings.notifications', open)}
                >
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.notifications.enabled')}</strong>
                            <span class="v2-muted">{t(language, 'settings.notifications.enabled.desc')}</span>
                        </div>
                        <ToggleSwitch
                            checked={settings?.inPageNotificationsEnabled ?? false}
                            disabled={!settings}
                            label={t(language, 'settings.notifications.enabled')}
                            onChange={(next) => void onChangeInPageNotifications(next)}
                        />
                    </div>
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.notifications.compact')}</strong>
                            <span class="v2-muted">{t(language, 'settings.notifications.compact.desc')}</span>
                        </div>
                        <ToggleSwitch
                            checked={settings?.inPageNotificationsCompact ?? false}
                            disabled={!settings}
                            label={t(language, 'settings.notifications.compact')}
                            onChange={(next) => void onChangeInPageNotificationsCompact(next)}
                        />
                    </div>
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.notifications.showAutomationStates')}</strong>
                            <span class="v2-muted">{t(language, 'settings.notifications.showAutomationStates.desc')}</span>
                        </div>
                        <ToggleSwitch
                            checked={settings?.inPageNotificationsShowAutomationStates ?? true}
                            disabled={!settings || (settings?.inPageNotificationsCompact ?? false)}
                            label={t(language, 'settings.notifications.showAutomationStates')}
                            onChange={(next) => void onChangeInPageNotificationsShowAutomationStates(next)}
                        />
                    </div>
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.notifications.position')}</strong>
                            <span class="v2-muted">{t(language, 'settings.notifications.position.desc')}</span>
                        </div>
                        <select
                            value={settings?.inPageNotificationPosition ?? 'bottom-left'}
                            disabled={!settings}
                            onInput={(event) => void onChangeInPageNotificationPosition(
                                (event.currentTarget as HTMLSelectElement).value as InPageNotificationPosition,
                            )}
                        >
                            <option value="bottom-left">{t(language, 'settings.notifications.position.left')}</option>
                            <option value="bottom-right">{t(language, 'settings.notifications.position.right')}</option>
                        </select>
                    </div>
                    <div class="v2-settings-row">
                        <div class="v2-settings-copy">
                            <strong>{t(language, 'settings.notifications.scale')}</strong>
                            <span class="v2-muted">{t(language, 'settings.notifications.scale.desc')}</span>
                        </div>
                        <input
                            type="range"
                            min={0.75}
                            max={3}
                            step={0.05}
                            value={settings?.inPageNotificationScale ?? 1}
                            disabled={!settings}
                            onInput={(event) => void onChangeInPageNotificationScale(Number((event.currentTarget as HTMLInputElement).value))}
                        />
                    </div>
                </GameSection>
            ),
        },
        {
            id: 'settings.qol',
            node: (
                <GameSection
                    title={t(language, 'settings.qol.title')}
                    description={t(language, 'settings.qol.description')}
                    expanded={panelOpen['settings.qol'] ?? true}
                    onOpenChange={(open) => onPanelOpenChange('settings.qol', open)}
                >
                    {(
                        [
                            ['disableNetworkFog', 'settings.qol.networkFog', 'settings.qol.networkFog.desc'],
                            ['disableBackground', 'settings.qol.background', 'settings.qol.background.desc'],
                            ['moveNotificationsLeft', 'settings.qol.notifications', 'settings.qol.notifications.desc'],
                            ['antiAfkEnabled', 'settings.qol.antiAfk', 'settings.qol.antiAfk.desc'],
                        ] as const
                    ).map(([key, label, description]) => (
                        <div class="v2-settings-row" key={key}>
                            <div class="v2-settings-copy">
                                <strong>{t(language, label)}</strong>
                                <span class="v2-muted">{t(language, description)}</span>
                            </div>
                            <ToggleSwitch
                                checked={settings?.[key] ?? false}
                                disabled={!settings}
                                label={t(language, label)}
                                onChange={(next) => void onChangeQol(key, next)}
                            />
                        </div>
                    ))}
                </GameSection>
            ),
        },
        {
            id: 'settings.session',
            node: (
                <GameSection
                    title={t(language, 'settings.session.title')}
                    description={t(language, 'settings.session.description')}
                    expanded={panelOpen['settings.session'] ?? true}
                    onOpenChange={(open) => onPanelOpenChange('settings.session', open)}
                >
                    <div class="v2-session-grid">
                        <div class="v2-session-row">
                            <span>{t(language, 'settings.session.auth')}</span>
                            <strong class={auth?.authenticated ? 'v2-text-ok' : 'v2-text-error'}>
                                {auth?.authenticated
                                    ? t(language, 'settings.session.connected')
                                    : t(language, 'settings.session.needsRefresh')}
                            </strong>
                        </div>
                        {!auth?.authenticated ? (
                            <p class="v2-muted">{t(language, 'settings.session.refreshHint')}</p>
                        ) : null}
                        <div class="v2-session-row">
                            <span>{t(language, 'settings.session.endpoint')}</span>
                            <strong class={hasEndpoint ? 'v2-text-ok' : 'v2-text-warn'}>
                                {hasEndpoint
                                    ? t(language, 'settings.session.endpointAvailable')
                                    : t(language, 'settings.session.endpointMissing')}
                            </strong>
                        </div>
                        <div class="v2-session-row">
                            <span>{t(language, 'settings.session.snapshot')}</span>
                            <strong>{formatAge(language, snapshotAgeMs)}</strong>
                        </div>
                        <div class="v2-session-row">
                            <span>{t(language, 'settings.session.readiness')}</span>
                            <strong class={gameTabReady ? 'v2-text-ok' : 'v2-text-warn'}>
                                {gameTabReady
                                    ? t(language, 'settings.session.readinessReady')
                                    : t(language, 'settings.session.readinessMissing')}
                            </strong>
                        </div>
                    </div>
                </GameSection>
            ),
        },
    ];

    return (
        <>
            <SortablePanelGroup
                pageKey="settings"
                items={panels}
                order={panelOrder.settings}
                onReorder={(ids) => onReorderPanels('settings', ids)}
            />

            <footer class="v2-about">
                <div class="v2-about-line">
                    <span>COR3 Helper</span>
                    <span class="v2-muted">{versionName ?? '2.0'}</span>
                </div>
                <UpdateStatus
                    language={language}
                    result={updateResult}
                    statusError={updateStatusError}
                    checking={updateChecking}
                    onCheck={onCheckUpdates}
                />
                <div class="v2-about-line">
                    <span>{t(language, 'settings.about.fork')}</span>
                    <strong>{FORK_DISPLAY_NAME}</strong>
                </div>
                <p class="v2-muted">
                    {t(language, 'settings.about.upstream')}
                    <a href={UPSTREAM_REPO_URL} target="_blank" rel="noreferrer">{UPSTREAM_REPO}</a>
                </p>
                <div class="v2-about-links">
                    <a href={FORK_REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
                    <a href={FORK_RELEASES_URL} target="_blank" rel="noreferrer">{t(language, 'settings.about.releases')}</a>
                    <a href={FORK_ISSUES_URL} target="_blank" rel="noreferrer">Issues</a>
                    <a href={UPSTREAM_REPO_URL} target="_blank" rel="noreferrer">Upstream</a>
                </div>
            </footer>

            <Modal
                open={confirmOpen}
                title={t(language, 'settings.helperMode.confirmTitle')}
                onClose={() => setConfirmOpen(false)}
            >
                <div class="v2-helper-warning">
                    <p class="v2-warning-text">{t(language, 'settings.helperMode.warning')}</p>
                    <p class="v2-muted">{t(language, 'settings.helperMode.confirmPrompt')}</p>
                    <p class="v2-confirm-word">{t(language, 'settings.helperMode.confirmWord')}</p>
                    <input
                        class="v2-wide-input"
                        value={confirmText}
                        placeholder={t(language, 'settings.helperMode.confirmPlaceholder')}
                        onInput={(event) => {
                            setConfirmText((event.currentTarget as HTMLInputElement).value);
                            setConfirmError(false);
                        }}
                    />
                    {confirmError ? <p class="v2-text-error">{t(language, 'settings.helperMode.mismatch')}</p> : null}
                    <div class="v2-actions">
                        <button type="button" class="v2-danger" onClick={confirmDisable}>
                            {t(language, 'settings.helperMode.confirmButton')}
                        </button>
                        <button type="button" onClick={() => setConfirmOpen(false)}>
                            {t(language, 'settings.helperMode.cancel')}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
