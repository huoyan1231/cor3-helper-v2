import { describe, expect, it } from 'vitest';
import type { OverviewAutomation, OverviewState } from '../../../application/popup/portal.js';
import { buildPageNotificationSnapshot } from './page-notifications.js';

const NOW = 10_000_000;

function automation(overrides: Partial<OverviewAutomation> = {}): OverviewAutomation {
    return {
        key: 'auto-jobs',
        label: 'Auto Jobs',
        enabled: true,
        running: false,
        lastAt: NOW - 60_000,
        lastError: null,
        ...overrides,
    };
}

function overview(overrides: Partial<OverviewState> = {}): OverviewState {
    return {
        auth: { authenticated: true, source: 'content' },
        network: { serverCount: 3, connectionCount: 2, hiddenConnectionCount: 0, home: 'Home', endpoint: 'Home' },
        networkAgeMs: 1_000,
        queue: { running: null, waiting: [], updatedAt: NOW },
        readiness: [{
            tabId: 1,
            readiness: {
                socketOpen: true,
                authenticated: true,
                mapLoaded: true,
                marketLoaded: true,
                loadoutLoaded: true,
                ready: true,
                readyAt: NOW - 1_000,
                checkedAt: NOW,
            },
        }],
        helperMode: false,
        autoJobs: {
            nextRefreshAt: null,
            refreshReason: 'interval',
            scheduleState: 'disabled',
            repairAt: null,
            lastRefreshAt: NOW - 1_000,
            lastError: null,
            lastSkipReason: null,
            lastAttemptAt: NOW - 1_000,
        },
        automations: [automation()],
        timers: [],
        jobReport: null,
        ...overrides,
    };
}

describe('buildPageNotificationSnapshot', () => {
    it('reports unavailable when no overview state has arrived yet', () => {
        expect(buildPageNotificationSnapshot(null, NOW).lines).toEqual([
            { label: 'Extension status', value: 'Status unavailable', tone: 'muted' },
        ]);
    });

    it('mirrors the overview health, session and game readiness', () => {
        const lines = buildPageNotificationSnapshot(overview(), NOW).lines;
        expect(lines).toContainEqual({ label: 'Extension status', value: 'Healthy', tone: 'ok' });
        expect(lines).toContainEqual({ label: 'Session', value: 'Connected', tone: 'ok' });
        expect(lines).toContainEqual({ label: 'Game tab', value: 'Ready', tone: 'ok' });
        expect(lines).toContainEqual({ label: 'Auto Jobs', value: 'Enabled', tone: 'ok' });
    });

    it('surfaces waiting jobs and recent automation errors', () => {
        const lines = buildPageNotificationSnapshot(overview({
            queue: {
                running: null,
                waiting: [{ id: 'daily', owner: 'auto-daily', reason: 'Daily', priority: 0, enqueuedAt: NOW }],
                updatedAt: NOW,
            },
            automations: [automation({ lastError: 'socket closed', lastAt: NOW - 1_000 })],
        }), NOW).lines;
        expect(lines).toContainEqual({ label: 'Queue', value: '{count} waiting', tone: 'warn', vars: { count: 1 } });
        expect(lines).toContainEqual({ label: 'Auto Jobs', value: 'Error', tone: 'error' });
        expect(lines).toContainEqual({ label: 'Last error', value: '{message}', tone: 'error', vars: { message: 'socket closed' } });
    });

    it('compact mode lists only running automations and is empty when idle', () => {
        expect(buildPageNotificationSnapshot(overview(), NOW, true).lines).toEqual([]);
        const lines = buildPageNotificationSnapshot(overview({
            automations: [
                automation({ running: true }),
                automation({ key: 'auto-mail', label: 'Mailbox collect', enabled: true, running: false }),
            ],
        }), NOW, true).lines;
        expect(lines).toEqual([{ label: 'Auto Jobs', value: 'Running', tone: 'ok' }]);
    });

    it('can hide per-automation state lines in full mode', () => {
        const lines = buildPageNotificationSnapshot(overview(), NOW, false, false).lines;
        expect(lines).toContainEqual({ label: 'Extension status', value: 'Healthy', tone: 'ok' });
        expect(lines.some((item) => item.label === 'Auto Jobs')).toBe(false);
    });
});
