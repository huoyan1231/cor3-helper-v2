import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChromeTabsMessagePort } from './chrome-tabs-message-port.js';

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
    vi.unstubAllGlobals();
});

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

describe('ChromeTabsMessagePort.send', () => {
    it('rejects when a game tab never answers', async () => {
        vi.stubGlobal('chrome', {
            tabs: {
                sendMessage: (_tabId: number, _message: unknown) => undefined,
            },
        });
        const port = new ChromeTabsMessagePort();

        await expect(port.send(1, { type: 'V2_TEST' }, 10)).rejects.toThrow(/timed out after 10ms/);
    });
});
