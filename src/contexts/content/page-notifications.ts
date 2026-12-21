import type { OverviewState } from '../../application/popup/portal.js';
import { encodeTabRequest } from '../../contracts/tab.js';
import { overviewStateSchema } from '../../infrastructure/browser/chrome-popup-portal.js';
import { z } from 'zod';
import { translate, type UiLanguage } from '../../ui/i18n.js';
import { buildPageNotificationSnapshot, type PageNotificationSnapshot } from '../../ui/app/view-models/page-notifications.js';
import { CONTENT_SETTINGS_KEY, parseContentSettings } from './settings.js';

const OVERLAY_ID = 'cor3-page-notifications';
const STYLE_ID = 'cor3-page-notifications-style';
const POLL_MS = 10_000;

const responseSchema = z.union([
    z.object({ ok: z.literal(true), overview: overviewStateSchema }).strict(),
    z.object({ ok: z.literal(false), error: z.string() }).strict(),
]);

interface RuntimeSettings {
    readonly enabled: boolean;
    readonly compact: boolean;
    readonly showAutomationStates: boolean;
    readonly position: 'bottom-left' | 'bottom-right';
    readonly scale: number;
    readonly language: UiLanguage;
}

const CSS = `
#${OVERLAY_ID} {
    position: fixed;
    bottom: 12px;
    z-index: 2147483000;
    width: calc(300px * var(--cor3-notification-scale));
    max-width: calc(100vw - 24px);
    padding: 10px 12px;
    border: 1px solid rgba(120, 180, 255, .35);
    border-radius: 8px;
    background: rgba(12, 18, 30, .92);
    box-shadow: 0 8px 24px rgba(0, 0, 0, .35);
    color: #e8eef8;
    font: calc(11px * var(--cor3-notification-scale)) / 1.45 system-ui, sans-serif;
    pointer-events: none;
}
#${OVERLAY_ID}.is-left { left: 12px; }
#${OVERLAY_ID}.is-right { right: 12px; }
#${OVERLAY_ID} .cor3-notification-title { font-size: 1.1em; font-weight: 700; margin-bottom: 6px; }
#${OVERLAY_ID} .cor3-notification-line { display: flex; justify-content: space-between; gap: 8px; padding: 1px 0; }
#${OVERLAY_ID} .cor3-notification-line span:first-child { opacity: .72; }
#${OVERLAY_ID} .cor3-notification-line.is-ok span:last-child { color: #7ee0a8; }
#${OVERLAY_ID} .cor3-notification-line.is-warn span:last-child { color: #ffd479; }
#${OVERLAY_ID} .cor3-notification-line.is-error span:last-child { color: #ff8f8f; }
#${OVERLAY_ID} .cor3-notification-line.is-muted span:last-child { opacity: .72; }
`;

function readRuntime(): Promise<RuntimeSettings> {
    return chrome.storage.local.get(CONTENT_SETTINGS_KEY).then((stored) => {
        const settings = parseContentSettings(stored[CONTENT_SETTINGS_KEY]);
        return {
            enabled: settings?.inPageNotificationsEnabled ?? false,
            compact: settings?.inPageNotificationsCompact ?? false,
            showAutomationStates: settings?.inPageNotificationsShowAutomationStates ?? true,
            position: settings?.inPageNotificationPosition ?? 'bottom-left',
            scale: settings?.inPageNotificationScale ?? 1,
            language: settings?.uiLanguage ?? 'en',
        };
    }).catch(() => ({
        enabled: false,
        compact: false,
        showAutomationStates: true,
        position: 'bottom-left',
        scale: 1,
        language: 'en',
    }));
}

function ensureStyles(): void {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
}

function removeOverlay(): void {
    document.getElementById(OVERLAY_ID)?.remove();
}

function render(snapshot: PageNotificationSnapshot, runtime: RuntimeSettings): void {
    if (snapshot.lines.length === 0) {
        removeOverlay();
        return;
    }
    ensureStyles();
    let root = document.getElementById(OVERLAY_ID);
    if (!root) {
        root = document.createElement('div');
        root.id = OVERLAY_ID;
        document.body.appendChild(root);
    }
    root.className = runtime.position === 'bottom-right' ? 'is-right' : 'is-left';
    root.style.setProperty('--cor3-notification-scale', String(runtime.scale));

    const children: Element[] = [];
    if (!runtime.compact) {
        const title = document.createElement('div');
        title.className = 'cor3-notification-title';
        title.textContent = translate(runtime.language, 'COR3 Helper');
        children.push(title);
    }
    for (const item of snapshot.lines) {
        const row = document.createElement('div');
        row.className = `cor3-notification-line is-${item.tone}`;
        const label = document.createElement('span');
        label.textContent = translate(runtime.language, item.label, item.vars);
        const value = document.createElement('span');
        value.textContent = translate(runtime.language, item.value, item.vars);
        row.append(label, value);
        children.push(row);
    }
    root.replaceChildren(...children);
}

async function requestOverview(): Promise<OverviewState | null> {
    try {
        const request = encodeTabRequest({ type: 'V2_NOTIFICATION_STATE' });
        if (!request) return null;
        const parsed = responseSchema.safeParse(await chrome.runtime.sendMessage(request));
        return parsed.success && parsed.data.ok ? parsed.data.overview as OverviewState : null;
    } catch {
        return null;
    }
}

async function refresh(runtime: RuntimeSettings, generation: number): Promise<void> {
    const overview = await requestOverview();
    if (generation !== currentGeneration) return;
    render(buildPageNotificationSnapshot(overview, Date.now(), runtime.compact, runtime.showAutomationStates), runtime);
}

let currentGeneration = 0;
let timer: number | undefined;

function stopTimer(): void {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
}

async function sync(): Promise<void> {
    stopTimer();
    const runtime = await readRuntime();
    const generation = ++currentGeneration;
    if (!runtime.enabled) {
        removeOverlay();
        return;
    }
    await refresh(runtime, generation);
    if (generation !== currentGeneration) return;
    timer = window.setTimeout(() => void sync(), POLL_MS);
}

if (window.top === window) {
    void sync();

    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local' || changes[CONTENT_SETTINGS_KEY] === undefined) return;
        void sync();
    });
}
