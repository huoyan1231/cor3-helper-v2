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

    send(tabId: number, message: unknown, timeoutMs = DEFAULT_TAB_MESSAGE_TIMEOUT_MS): Promise<unknown> {
        return new Promise((resolve, reject) => {
            const envelope = encodeTabRequest(message) ?? message;
            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                reject(new Error(`Tab message timed out after ${timeoutMs}ms`));
            }, timeoutMs);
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
