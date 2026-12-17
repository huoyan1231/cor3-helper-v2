import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChromeTabsMessagePort, DEFAULT_TAB_MESSAGE_TIMEOUT_MS, resolveTabMessageTimeout } from './chrome-tabs-message-port.js';
import { encodeTabResponse, type TabRequestEnvelope } from '../../contracts/tab.js';

interface FakeTab {
    readonly id: number;
    readonly url?: string;
    readonly active?: boolean;
}

function stubTabs(tabs: readonly FakeTab[]): void {
    vi.stubGlobal('chrome', {
        tabs: {
            query: (_query: unknown, callback: (tabs: readonly FakeTab[]) => void) => callback(tabs),
        },
    });
}

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

const firstDocument = '00000000-0000-4000-8000-000000000001';
const nextDocument = '00000000-0000-4000-8000-000000000002';

describe('ChromeTabsMessagePort.findCor3Tab', () => {
    it('does not return the community forum tab even when it is active', async () => {
        stubTabs([
            { id: 1, url: 'https://cor3.gg/', active: false },
            { id: 2, url: 'https://community.cor3.gg/', active: true },
        ]);
        const port = new ChromeTabsMessagePort();

        expect(await port.findCor3Tab()).toBe(1);
    });

    it('ignores a non-game cor3 subdomain that is the first tab', async () => {
        stubTabs([
            { id: 9, url: 'https://svc-corie.cor3.gg/socket.io/' },
            { id: 10, url: 'https://os.cor3.gg/' },
        ]);
        const port = new ChromeTabsMessagePort();

        expect(await port.findCor3Tab()).toBe(10);
    });

    it('prefers the active game tab over a background game tab', async () => {
        stubTabs([
            { id: 1, url: 'https://cor3.gg/', active: false },
            { id: 2, url: 'https://os.cor3.gg/', active: true },
        ]);
        const port = new ChromeTabsMessagePort();

        expect(await port.findCor3Tab()).toBe(2);
    });

    it('does not use a stale preferred tab that navigated to the forum', async () => {
        stubTabs([
            { id: 1, url: 'https://cor3.gg/' },
            { id: 2, url: 'https://community.cor3.gg/' },
        ]);
        const port = new ChromeTabsMessagePort();
        port.setPreferredTabId(2);

        expect(await port.findCor3Tab()).toBe(1);
    });

    it('keeps a preferred tab that is still on a game host', async () => {
        stubTabs([
            { id: 1, url: 'https://cor3.gg/', active: true },
            { id: 2, url: 'https://os.cor3.gg/' },
        ]);
        const port = new ChromeTabsMessagePort();
        port.setPreferredTabId(2);

        expect(await port.findCor3Tab()).toBe(2);
    });

    it('returns null when only forum or non-game tabs exist', async () => {
        stubTabs([
            { id: 1, url: 'https://community.cor3.gg/' },
            { id: 2, url: 'https://example.com/' },
        ]);
        const port = new ChromeTabsMessagePort();

        expect(await port.findCor3Tab()).toBeNull();
    });
});

describe('resolveTabMessageTimeout', () => {
    it('keeps short commands on the default timeout', () => {
        expect(resolveTabMessageTimeout({ type: 'V2_TEST' })).toBe(DEFAULT_TAB_MESSAGE_TIMEOUT_MS);
        expect(resolveTabMessageTimeout({ type: 'V2_MINIGAME_STATE' })).toBe(DEFAULT_TAB_MESSAGE_TIMEOUT_MS);
        expect(resolveTabMessageTimeout(null)).toBe(DEFAULT_TAB_MESSAGE_TIMEOUT_MS);
    });

    it('uses page-side command timeouts for long-running work', () => {
        expect(resolveTabMessageTimeout({ type: 'V2_SOLVE_MINIGAME', timeoutMs: 180_000 })).toBe(200_000);
        expect(resolveTabMessageTimeout({ type: 'V2_HACK_START', serverId: 's1' })).toBe(40_000);
        expect(resolveTabMessageTimeout({ type: 'V2_JOB_ACTION', kind: 'x', payload: {} })).toBe(23_000);
        expect(resolveTabMessageTimeout({ type: 'V2_FETCH_MARKET' })).toBe(40_000);
        expect(resolveTabMessageTimeout({ type: 'V2_MARKET_OPTIONS' })).toBe(40_000);
    });

    it('honors an explicit transport override', () => {
        expect(resolveTabMessageTimeout({ type: 'V2_SOLVE_MINIGAME' }, 10)).toBe(10);
    });
});

describe('ChromeTabsMessagePort.send', () => {
    it('rejects when a game tab never answers', async () => {
        vi.stubGlobal('chrome', {
            tabs: {
                sendMessage: (_tabId: number, _message: unknown) => new Promise(() => undefined),
            },
        });
        const port = new ChromeTabsMessagePort();

        await expect(port.send(1, { type: 'V2_TEST' }, 10)).rejects.toThrow(/timed out after 10ms/);
    });

    it('does not cut off a minigame solve at the default 15s timeout', async () => {
        vi.useFakeTimers();
        vi.stubGlobal('chrome', {
            tabs: {
                sendMessage: (_tabId: number, _message: unknown) => new Promise(() => undefined),
            },
        });
        const port = new ChromeTabsMessagePort();
        let error: unknown = null;
        const pending = port.send(1, { type: 'V2_SOLVE_MINIGAME', timeoutMs: 180_000 })
            .then(() => undefined, (reason: unknown) => { error = reason; });

        await vi.advanceTimersByTimeAsync(DEFAULT_TAB_MESSAGE_TIMEOUT_MS);
        expect(error).toBeNull();

        await vi.advanceTimersByTimeAsync(200_000 - DEFAULT_TAB_MESSAGE_TIMEOUT_MS);
        await pending;
        expect(error).toBeInstanceOf(Error);
        expect(String((error as Error).message)).toMatch(/timed out after 200000ms/);
    });
});

it('keeps a run on its original document when the same tab reloads', async () => {
    let current = firstDocument;
    const dispatched: string[] = [];
    const sendMessage = vi.fn(async (_tabId: number, envelope: TabRequestEnvelope) => {
        if (envelope.type === 'V2_GAME_DOCUMENT') return encodeTabResponse(envelope.requestId, { ok: true, value: current });
        if (envelope.documentInstance !== current) {
            return encodeTabResponse(envelope.requestId, { ok: false, error: { code: 'GAME_PAGE_CHANGED' } });
        }
        dispatched.push(envelope.type);
        return encodeTabResponse(envelope.requestId, { ok: true });
    });
    vi.stubGlobal('chrome', { tabs: { query: async () => [{ id: 1 }], sendMessage } });
    const port = new ChromeTabsMessagePort();
    await port.runInGamePage(async () => {
        expect(await port.findCor3Tab()).toBe(1);
        await port.send(1, { type: 'V2_JOB_TAKE' });
        current = nextDocument;
        expect(await port.acceptsGameNotice(1, nextDocument)).toBe(false);
        expect(await port.send(1, { type: 'V2_JOB_COMPLETE' })).toMatchObject({ ok: false, error: { code: 'GAME_PAGE_CHANGED' } });
        expect(port.gamePageUnavailable()).toBe(true);
        expect(await port.findCor3Tab()).toBeNull();
    });
    expect(dispatched).toEqual(['V2_JOB_TAKE']);
    await port.runInGamePage(async () => {
        expect(await port.findCor3Tab()).toBe(1);
        expect(await port.acceptsGameNotice(1, nextDocument)).toBe(true);
        port.invalidateTab(1);
        expect(port.gamePageUnavailable()).toBe(true);
        expect(await port.send(1, { type: 'V2_JOB_COMPLETE' })).toMatchObject({ ok: false, error: { code: 'GAME_PAGE_CHANGED' } });
    });
});

it('does not adopt a newly opened tab midway through an operation that started without a page', async () => {
    const query = vi.fn<() => Promise<{ id: number; url: string }[]>>()
        .mockResolvedValueOnce([])
        .mockResolvedValue([{ id: 1, url: 'https://cor3.gg/' }]);
    const sendMessage = vi.fn();
    vi.stubGlobal('chrome', { tabs: { query, sendMessage } });
    const port = new ChromeTabsMessagePort();
    await port.runInGamePage(async () => {
        expect(await port.findCor3Tab()).toBeNull();
        expect(await port.send(1, { type: 'V2_JOB_TAKE' })).toMatchObject({ ok: false });
    });
    expect(sendMessage).not.toHaveBeenCalled();
    expect(await port.findCor3Tab()).toBe(1);
});
