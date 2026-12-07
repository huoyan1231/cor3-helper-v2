import { afterEach, describe, expect, it, vi } from 'vitest';
import { isSidePanelAvailable, openWorkspaceSidePanel } from './workspace-opener.js';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('openWorkspaceSidePanel', () => {
    it('falls back to a detached window when the browser has no sidePanel API', async () => {
        const create = vi.fn(async () => ({ id: 9 }));
        vi.stubGlobal('chrome', {
            runtime: { getURL: (path: string) => `moz-extension://test/${path}` },
            sidePanel: undefined,
            windows: {
                getAll: async () => [],
                create,
            },
        });

        expect(isSidePanelAvailable()).toBe(false);
        expect(await openWorkspaceSidePanel()).toBe(true);
        expect(create).toHaveBeenCalledWith(expect.objectContaining({
            url: 'moz-extension://test/sidepanel.html?mode=window',
            type: 'popup',
        }));
    });

    it('uses the native side panel when available', async () => {
        const open = vi.fn(async () => undefined);
        vi.stubGlobal('chrome', {
            sidePanel: { open },
            windows: { getCurrent: async () => ({ id: 7 }) },
        });

        expect(isSidePanelAvailable()).toBe(true);
        expect(await openWorkspaceSidePanel()).toBe(true);
        expect(open).toHaveBeenCalledWith({ windowId: 7 });
    });
});
