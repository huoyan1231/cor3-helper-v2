import { describe, expect, it, vi } from 'vitest';
import type { BackgroundEvent } from '../../../application/popup/portal.js';
import { dispatchPortalEvent, type PortalEventHandlers } from './usePortalConnection.js';

function harness(): PortalEventHandlers {
    return {
        activePage: 'game',
        reloadSettings: vi.fn(),
        reloadAuth: vi.fn(),
        reloadNetwork: vi.fn(),
        reloadAutoFinish: vi.fn(),
        reloadDebugLogs: vi.fn(),
        reloadCredits: vi.fn(),
        reloadMarketProgress: vi.fn(),
        mergeMarketProgress: vi.fn(),
        reloadAutoJobs: vi.fn(),
        reloadAutoJobsSnapshot: vi.fn(),
        reloadJobHistory: vi.fn(),
        reloadDaily: vi.fn(),
        reloadAutoDaily: vi.fn(),
        reloadAutoExpedition: vi.fn(),
        reloadExpeditions: vi.fn(),
        reloadDroneMission: vi.fn(),
        applyQueueProgress: vi.fn(),
    };
}

function readinessEvent(readiness: Record<string, unknown>): BackgroundEvent {
    return { type: 'game.readiness', at: 1, payload: { readiness } };
}

describe('dispatchPortalEvent drone-mission readiness refresh', () => {
    it('re-fetches the drone-build snapshot as soon as the game socket opens', () => {
        const handlers = harness();
        dispatchPortalEvent(readinessEvent({ socketOpen: true, ready: false }), handlers);
        expect(handlers.reloadDroneMission).toHaveBeenCalledTimes(1);
    });

    it('re-fetches the snapshot when the game is fully ready', () => {
        const handlers = harness();
        dispatchPortalEvent(readinessEvent({
            socketOpen: true,
            authenticated: true,
            mapLoaded: true,
            ready: true,
        }), handlers);
        expect(handlers.reloadDroneMission).toHaveBeenCalledTimes(1);
        expect(handlers.reloadSettings).toHaveBeenCalledTimes(1);
    });

    it('does not re-fetch while the game socket is still down', () => {
        const handlers = harness();
        dispatchPortalEvent(readinessEvent({ socketOpen: false, ready: false }), handlers);
        expect(handlers.reloadDroneMission).not.toHaveBeenCalled();
    });

    it('keeps the existing auth and network refreshes on every readiness event', () => {
        const handlers = harness();
        dispatchPortalEvent(readinessEvent({ socketOpen: false, ready: false }), handlers);
        expect(handlers.reloadAuth).toHaveBeenCalledTimes(1);
        expect(handlers.reloadNetwork).toHaveBeenCalledTimes(1);
    });

    it('ignores unrelated events for the drone-build snapshot', () => {
        const handlers = harness();
        dispatchPortalEvent({ type: 'network.queue', at: 1 }, handlers);
        expect(handlers.reloadDroneMission).not.toHaveBeenCalled();
        expect(handlers.reloadNetwork).toHaveBeenCalledTimes(1);
    });
});
