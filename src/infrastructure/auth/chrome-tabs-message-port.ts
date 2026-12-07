import type { TabMessagePort } from './chrome-tab-auth-adapter.js';

import { encodeTabRequest, decodeTabResponse } from '../../contracts/tab.js';

/**
 * Only these hosts receive the game content script (see manifest.json).
 * A wildcard `*.cor3.gg` also matches community/forum hosts, which have no
 * content script and must never be treated as the game tab — otherwise
 * auto page refresh reloads the forum instead of the game.
 */
const GAME_TAB_URLS = ['https://cor3.gg/*', 'https://os.cor3.gg/*'] as const;
const GAME_TAB_HOSTS = new Set<string>(['cor3.gg', 'os.cor3.gg']);
export const DEFAULT_TAB_MESSAGE_TIMEOUT_MS = 15_000;

/**
 * The content script has its own per-command game-bridge timeouts. The outer
 * chrome.tabs.sendMessage timer must outlive them, otherwise a long-running
 * command (minigame solve, hack start, daily solve) is cut off exactly when
 * the page-side work is still in progress.
 */
const TAB_COMMAND_TIMEOUT_MS: Readonly<Record<string, number>> = {
    V2_AUTH_EXECUTE: 25_000,
    V2_DAILY_OPS_GET: 25_000,
    V2_DAILY_REWARDS_GET: 25_000,
    V2_DAILY_HACK: 145_000,
    V2_DAILY_HACK_CANCEL: 25_000,
    V2_MAIL_GET: 25_000,
    V2_MAIL_CLAIM_ALL: 25_000,
    V2_MAIL_CLAIM_ITEM: 25_000,
    V2_STASH_GET: 25_000,
    V2_STASH_SELL: 20_000,
    V2_STASH_MOVE: 20_000,
    V2_LOADOUT_GET: 40_000,
    V2_DRONE_BUILD_REFRESH: 20_000,
    V2_MARKET_OPTIONS: 40_000,
    V2_FETCH_MARKET: 40_000,
    V2_REQUEST_MARKET_JOBS: 40_000,
    V2_SPECIALISTS_GET: 25_000,
    V2_SPECIALISTS_PURCHASE: 25_000,
    V2_EXPEDITION_ACTION: 30_000,
    V2_DRONE_ACTION: 30_000,
    V2_SET_ENDPOINT: 20_000,
    V2_HACK_START: 40_000,
    V2_SOLVE_MINIGAME: 200_000,
    V2_WAIT_MINIGAME_CLOSE: 190_000,
    V2_VALUABLE_ACTION: 50_000,
    V2_JOB_ACTION: 23_000,
    V2_JOB_TAKE: 23_000,
    V2_JOB_COMPLETE: 23_000,
    V2_JOB_DISMISS: 23_000,
};

export function resolveTabMessageTimeout(message: unknown, timeoutMs?: number): number {
    if (timeoutMs !== undefined) return timeoutMs;
    const type = message && typeof message === 'object'
        ? (message as { type?: unknown }).type
        : undefined;
    return typeof type === 'string'
        ? TAB_COMMAND_TIMEOUT_MS[type] ?? DEFAULT_TAB_MESSAGE_TIMEOUT_MS
        : DEFAULT_TAB_MESSAGE_TIMEOUT_MS;
}

function isGameTabUrl(url: string | undefined): boolean {
    if (typeof url !== 'string' || url.length === 0) return false;
    try {
        return GAME_TAB_HOSTS.has(new URL(url).hostname.toLowerCase());
    } catch {
        return false;
    }
}

export class ChromeTabsMessagePort implements TabMessagePort {
    private preferredTabId: number | null = null;

    setPreferredTabId(tabId: number | null): void {
        this.preferredTabId = tabId;
    }

    getPreferredTabId(): number | null {
        return this.preferredTabId;
    }

    async findCor3Tab(): Promise<number | null> {
        return new Promise((resolve) => {
            chrome.tabs.query({ url: [...GAME_TAB_URLS] }, (tabs) => {
                const gameTabs = tabs.filter((tab) => isGameTabUrl(tab.url));
                // The preferred tab is set only by a ready game page, but it may
                // have navigated since; confirm it is still a game host.
                if (this.preferredTabId !== null
                    && gameTabs.some((tab) => tab.id === this.preferredTabId)) {
                    resolve(this.preferredTabId);
                    return;
                }
                // Prefer the tab the user is looking at when it is a game page;
                // otherwise fall back to the first game tab like v1 did.
                const active = gameTabs.find((tab) => tab.active);
                resolve(active?.id ?? gameTabs[0]?.id ?? null);
            });
        });
    }

    send(tabId: number, message: unknown, timeoutMs?: number): Promise<unknown> {
        const timeout = resolveTabMessageTimeout(message, timeoutMs);
        return new Promise((resolve, reject) => {
            const envelope = encodeTabRequest(message) ?? message;
            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                reject(new Error(`Tab message timed out after ${timeout}ms`));
            }, timeout);
            chrome.tabs.sendMessage(tabId, envelope, (response: unknown) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                resolve(decodeTabResponse(response));
            });
        });
    }

    reload(tabId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            chrome.tabs.reload(tabId, {}, () => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                resolve();
            });
        });
    }
}
