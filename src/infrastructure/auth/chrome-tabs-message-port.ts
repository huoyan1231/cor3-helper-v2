import type { TabMessagePort } from './chrome-tab-auth-adapter.js';
import { encodeTabRequest, tabDocumentSchema, tabResponseSchema } from '../../contracts/tab.js';

type GamePage = { tabId: number; documentInstance: string; unavailable: boolean };

const PAGE_CHANGED = { code: 'GAME_PAGE_CHANGED', message: 'The game page changed during the operation' };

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

interface QueriedTab {
    readonly id?: number | undefined;
    readonly url?: string | undefined;
    readonly active?: boolean | undefined;
}

async function queryGameTabs(): Promise<readonly QueriedTab[]> {
    return new Promise((resolve) => {
        const returned: unknown = chrome.tabs.query({ url: [...GAME_TAB_URLS] }, (tabs: readonly QueriedTab[]) => resolve(tabs));
        if (returned && typeof (returned as Promise<readonly QueriedTab[]>).then === 'function') {
            void (returned as Promise<readonly QueriedTab[]>).then(resolve, () => resolve([]));
        } else if (Array.isArray(returned)) {
            resolve(returned as readonly QueriedTab[]);
        }
    });
}

export class ChromeTabsMessagePort implements TabMessagePort {
    private operation: { page: GamePage | null } | null = null;
    private preferredTabId: number | null = null;

    setPreferredTabId(tabId: number): void {
        this.preferredTabId = tabId;
    }

    private async findSingleTab(): Promise<number | null> {
        const tabs = await queryGameTabs();
        return tabs.length === 1 ? tabs[0]?.id ?? null : null;
    }

    async findCor3Tab(): Promise<number | null> {
        if (this.operation) {
            const page = this.operation.page;
            return page && !page.unavailable ? page.tabId : null;
        }
        const tabs = await queryGameTabs();
        const gameTabs = tabs.filter((tab) => isGameTabUrl(tab.url));
        // The preferred tab is set only by a ready game page, but it may
        // have navigated since; confirm it is still a game host.
        if (this.preferredTabId !== null
            && gameTabs.some((tab) => tab.id === this.preferredTabId)) {
            return this.preferredTabId;
        }
        // Prefer the tab the user is looking at when it is a game page;
        // otherwise fall back to the first game tab like v1 did.
        const active = gameTabs.find((tab) => tab.active);
        return active?.id ?? gameTabs[0]?.id ?? null;
    }

    async runInGamePage<T>(run: () => Promise<T>): Promise<T> {
        // Snapshot the tab list once. Asking findCor3Tab() again here would
        // adopt a tab opened between the query and the operation snapshot.
        const tabId = await this.findSingleTab();
        let page: GamePage | null = null;
        if (tabId !== null) {
            const response = await this.sendToFrame(tabId, { type: 'V2_GAME_DOCUMENT' }).catch(() => null);
            const result = response as { ok?: unknown; value?: unknown } | null;
            const document = tabDocumentSchema.safeParse(result?.value);
            if (result?.ok === true && document.success) {
                page = { tabId, documentInstance: document.data, unavailable: false };
            }
        }
        this.operation = { page };
        try {
            return await run();
        } finally {
            this.operation = null;
        }
    }

    invalidateTab(tabId: number): void {
        const page = this.operation?.page;
        if (page?.tabId === tabId) page.unavailable = true;
    }

    gamePageUnavailable(): boolean {
        return this.operation !== null && (!this.operation.page || this.operation.page.unavailable);
    }

    async acceptsGameNotice(tabId: number, documentInstance?: string, readiness = false): Promise<boolean> {
        const page = this.operation?.page;
        if (this.operation && !readiness) {
            return !!page && !page.unavailable && page.tabId === tabId && page.documentInstance === documentInstance;
        }
        return await this.findCor3Tab() === tabId;
    }

    async send(tabId: number, message: unknown, timeoutMs?: number): Promise<unknown> {
        const page = this.operation?.page ?? null;
        if (this.operation && (!page || page.unavailable || page.tabId !== tabId)) {
            return { ok: false, error: PAGE_CHANGED };
        }
        try {
            const result = await this.sendWithTimeout(tabId, message, page?.documentInstance, timeoutMs);
            const code = (result as { error?: { code?: unknown } } | null)?.error?.code;
            if (code === PAGE_CHANGED.code && page) page.unavailable = true;
            return result;
        } catch (error) {
            if (page) page.unavailable = true;
            throw error;
        }
    }

    private async sendWithTimeout(
        tabId: number,
        message: unknown,
        documentInstance: string | undefined,
        timeoutMs?: number,
    ): Promise<unknown> {
        const timeout = resolveTabMessageTimeout(message, timeoutMs);
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
            return await Promise.race([
                this.sendToFrame(tabId, message, documentInstance),
                new Promise<never>((_resolve, reject) => {
                    timer = setTimeout(() => reject(new Error(`Tab message timed out after ${timeout}ms`)), timeout);
                }),
            ]);
        } finally {
            if (timer !== undefined) clearTimeout(timer);
        }
    }

    private async sendToFrame(tabId: number, message: unknown, documentInstance?: string): Promise<unknown> {
        const envelope = encodeTabRequest(message, documentInstance);
        if (!envelope) throw new Error('Invalid tab request');
        const raw: unknown = await chrome.tabs.sendMessage(tabId, envelope);
        const response = tabResponseSchema.safeParse(raw);
        if (!response.success || response.data.requestId !== envelope.requestId) {
            throw new Error('Game page response was not confirmed');
        }
        return response.data.response;
    }

    async reload(tabId: number): Promise<void> {
        this.invalidateTab(tabId);
        await chrome.tabs.reload(tabId);
    }
}
