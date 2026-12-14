import { describe, expect, it, vi } from 'vitest';
import { settingsV1Schema, type SettingsV1 } from '../../../contracts/storage.js';
import type { ExpeditionOverview } from '../../../domains/expeditions/model.js';
import { jobMarketByKey } from '../../../domains/jobs/markets.js';
import { AutomationStateStore } from '../../../infrastructure/storage/automation-state-store.js';
import { MemoryStorageArea } from '../../../infrastructure/storage/storage-area.js';
import { ok } from '../../../kernel/result.js';
import { AUTO_EXPEDITION_RETRY_ALARM } from './alarm-ids.js';
import { AutoExpeditionCoordinator } from './auto-expedition.js';
import { expeditionConnectionError } from './expedition-cycle.js';
import type { AutoExpeditionDeps } from './expedition-types.js';
import { AUTO_EXPEDITION_CREDIT_WAIT_REASON, AUTO_EXPEDITION_LEASE_RETRY_MS } from './expedition-types.js';

const homeMarketId = jobMarketByKey('home')!.marketId;
const darkMarketId = jobMarketByKey('dark')!.marketId;
const NOW = 1_000;
const DECISION_NOW = 1_000_000;

function harness(overrides: { readonly settings?: Partial<SettingsV1> } = {}) {
    const settings: SettingsV1 = {
        ...settingsV1Schema.parse({}),
        helperMode: false,
        autoExpeditionEnabled: true,
        mercDecisionPolicy: 'off',
        mercDecisionMode: 'simple',
        mercMinCreditsEnabled: true,
        mercMinCredits: 5_000,
        mercAutoPayEnabled: false,
        ...overrides.settings,
    };
    const state = new AutomationStateStore(new MemoryStorageArea(), () => NOW);
    const clear = vi.fn(async () => undefined);
    const create = vi.fn();
    const overview = vi.fn(async () => ok({
        active: [{
            id: 'active-1',
            status: 'IN_PROGRESS',
            outcome: null,
            locationName: 'Mars',
            mercenaryName: 'Merc',
            totalCost: null,
            riskScore: null,
            lootScore: null,
            hasInsurance: null,
            endsAt: null,
            containerOpenedAt: null,
        }],
        archived: [],
        mercenaries: [],
        locations: [],
        decisions: [],
    } satisfies ExpeditionOverview));
    const marketCacheGet = vi.fn(async () => ({ at: 0, view: { credits: 1_000 } }) as never);
    const coordinator = new AutoExpeditionCoordinator({
        settings: {
            get: async () => settings,
            update: async (patch) => ({ ...settings, ...patch }),
        },
        scheduler: { create, clear, get: async () => null },
        logger: { debug: () => undefined, info: () => undefined, warn: () => undefined, error: () => undefined },
        clock: { now: () => NOW },
        events: { publish: () => undefined },
        state,
        snapshots: { get: async () => ok(null as never) },
        service: {
            autoRespond: async () => ok(0),
            respond: async () => ok(undefined),
            payout: async () => ok({ ready: 0, opened: 0, failed: [], payouts: [] }),
            overview,
            locations: async () => ok([]),
            candidates: async () => ok([]),
            configure: async () => ok(undefined),
            launch: async () => ok(undefined),
        } as never,
        configCache: { get: async () => null, set: async () => undefined } as never,
        marketCache: { get: marketCacheGet } as never,
        marketSync: { fetchOptionsView: async () => ok({} as never) } as never,
        routing: { routeToServer: async () => ok(undefined) } as never,
        runAutoMail: async () => undefined,
    });
    return { coordinator, state, clear, create, overview, marketCacheGet };
}

async function seedWait(state: AutomationStateStore, waitReason: string = AUTO_EXPEDITION_CREDIT_WAIT_REASON): Promise<void> {
    await state.set('auto-expedition', {
        phase: 'waiting',
        nextActionAt: NOW + 3 * 60 * 60_000,
        lastError: 'Credits 1,000 below threshold 5,000',
        payload: {
            waitReason,
            last: { at: NOW, decisions: 0, launched: false, error: 'Credits 1,000 below threshold 5,000' },
        },
    });
}

function settings(enabled = true, patch: Record<string, unknown> = {}) {
    return {
        ...settingsV1Schema.parse({}),
        helperMode: false,
        autoExpeditionEnabled: enabled,
        ...patch,
    };
}

function logger() {
    return {
        debug: () => undefined,
        info: () => undefined,
        warn: () => undefined,
        error: () => undefined,
    };
}

function makeCoordinator(
    enabled = true,
    patch: Record<string, unknown> = {},
    service: Record<string, unknown> = {},
    now = NOW,
    loggerOverride?: { warn: (scope: string, message: string) => void },
) {
    const state = new AutomationStateStore(new MemoryStorageArea(), () => now);
    const alarms: Array<{ alarm: string; when?: number }> = [];
    const deps = {
        settings: {
            get: async () => settings(enabled, patch),
            update: async (next: object) => ({ ...settings(enabled, patch), ...next }),
        },
        scheduler: {
            create: (alarm: string, timing: { when?: number }) => {
                alarms.push({ alarm, ...(timing.when !== undefined ? { when: timing.when } : {}) });
            },
            clear: async () => undefined,
            get: async () => null,
        },
        logger: loggerOverride ? { ...logger(), ...loggerOverride } : logger(),
        clock: { now: () => now },
        events: { publish: () => undefined },
        state,
        service,
    } as unknown as AutoExpeditionDeps;
    return { coordinator: new AutoExpeditionCoordinator(deps), alarms, state };
}

describe('expeditionConnectionError', () => {
    it('treats an expedition data timeout as a retryable connection error', () => {
        expect(expeditionConnectionError('Timed out waiting for expedition data')).toBe(true);
        expect(expeditionConnectionError('EXPEDITION_TIMEOUT')).toBe(true);
    });

    it('does not treat a normal launch failure as a connection error', () => {
        expect(expeditionConnectionError('insufficient-credits')).toBe(false);
        expect(expeditionConnectionError(null)).toBe(false);
    });
});

describe('AutoExpeditionCoordinator lease contention', () => {
    it('re-arms a short retry alarm when a bootstrap tick loses the lease race', async () => {
        const { coordinator, state, create, overview } = harness();
        await state.acquireLease('auto-expedition', 'another-worker', 10 * 60_000);

        await coordinator.run();

        expect(overview).not.toHaveBeenCalled();
        expect(create).toHaveBeenCalledWith(AUTO_EXPEDITION_RETRY_ALARM, { when: NOW + AUTO_EXPEDITION_LEASE_RETRY_MS });
    });
});

describe('AutoExpeditionCoordinator credit-refresh recheck', () => {
    it('ignores a refresh for a non-home market', async () => {
        const { coordinator, state, clear, overview } = harness();
        await seedWait(state);
        await coordinator.recheckCredits(darkMarketId, 10_000);
        expect(clear).not.toHaveBeenCalled();
        expect(overview).not.toHaveBeenCalled();
        expect((await state.get('auto-expedition')).phase).toBe('waiting');
    });

    it('does not interrupt a wait that is not credit-related', async () => {
        const { coordinator, state, clear, overview } = harness();
        await seedWait(state, 'active');
        await coordinator.recheckCredits(homeMarketId, 10_000);
        expect(clear).not.toHaveBeenCalled();
        expect(overview).not.toHaveBeenCalled();
    });

    it('keeps waiting when the refreshed balance is still below the floor', async () => {
        const { coordinator, state, clear, overview } = harness();
        await seedWait(state);
        await coordinator.recheckCredits(homeMarketId, 1_000);
        expect(clear).not.toHaveBeenCalled();
        expect(overview).not.toHaveBeenCalled();
        expect((await state.get('auto-expedition')).phase).toBe('waiting');
    });

    it('clears the wait and reruns with the refreshed value when credits now fit', async () => {
        const { coordinator, state, clear, overview, marketCacheGet } = harness();
        await seedWait(state);
        await coordinator.recheckCredits(homeMarketId, 10_000);
        expect(clear).toHaveBeenCalledWith(AUTO_EXPEDITION_RETRY_ALARM);
        expect(overview).toHaveBeenCalledTimes(1);
        expect(marketCacheGet).not.toHaveBeenCalled();
        expect((await state.get('auto-expedition')).phase).toBe('running');
    });

    it('does nothing when Auto Expedition is disabled', async () => {
        const { coordinator, state, clear, overview } = harness({ settings: { autoExpeditionEnabled: false } });
        await seedWait(state);
        await coordinator.recheckCredits(homeMarketId, 10_000);
        expect(clear).not.toHaveBeenCalled();
        expect(overview).not.toHaveBeenCalled();
    });

    it('does nothing outside a waiting phase', async () => {
        const { coordinator, state, clear, overview } = harness();
        await state.set('auto-expedition', {
            phase: 'running',
            nextActionAt: null,
            payload: { waitReason: AUTO_EXPEDITION_CREDIT_WAIT_REASON },
        });
        await coordinator.recheckCredits(homeMarketId, 10_000);
        expect(clear).not.toHaveBeenCalled();
        expect(overview).not.toHaveBeenCalled();
    });
});

describe('AutoExpeditionCoordinator decision nudge', () => {
    it('runs a forced check when a decision is seen', async () => {
        const { coordinator, alarms } = makeCoordinator(true, { mercDecisionAutoEnabled: true, mercDecisionPolicy: 'loot' });
        const run = vi.spyOn(coordinator, 'run').mockResolvedValue(undefined);
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        expect(run).toHaveBeenCalledWith({ force: true });
        expect(alarms).toEqual([]);
    });

    it('does nothing while Auto Expedition is disabled and the switch is off', async () => {
        const { coordinator, alarms } = makeCoordinator(false, {
            mercDecisionAutoEnabled: false,
            mercDecisionPolicy: 'loot',
        });
        const run = vi.spyOn(coordinator, 'run').mockResolvedValue(undefined);
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        expect(run).not.toHaveBeenCalled();
        expect(alarms).toEqual([]);
    });

    it('still nudges decisions when Auto Expedition is off but the switch is on', async () => {
        const { coordinator } = makeCoordinator(false, {
            mercDecisionAutoEnabled: true,
            mercDecisionPolicy: 'loot',
        });
        const run = vi.spyOn(coordinator, 'run').mockResolvedValue(undefined);
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        expect(run).toHaveBeenCalledWith({ force: true });
    });

    it('deduplicates repeated polls of the same decision', async () => {
        const { coordinator } = makeCoordinator(true, { mercDecisionAutoEnabled: true, mercDecisionPolicy: 'loot' });
        const run = vi.spyOn(coordinator, 'run').mockResolvedValue(undefined);
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        expect(run).toHaveBeenCalledTimes(1);
    });

    it('honours the manual-response window already stored for the decision', async () => {
        const { coordinator, alarms, state } = makeCoordinator(
            true,
            { mercDecisionAutoEnabled: true, mercDecisionPolicy: 'loot' },
            {},
            DECISION_NOW,
        );
        await state.set('auto-expedition', {
            payload: {
                decision: {
                    id: 'm1',
                    expeditionId: 'e1',
                    options: [],
                    autoRespondAt: DECISION_NOW + 25_000,
                    chosenOptionId: null,
                    resolvedAt: null,
                },
            },
        });
        coordinator.restore(await state.get('auto-expedition'));
        await coordinator.onDecisionsSeen([{ id: 'm1', expeditionId: 'e1' }]);
        expect(alarms).toEqual([{ alarm: AUTO_EXPEDITION_RETRY_ALARM, when: DECISION_NOW + 25_000 }]);
    });
});

describe('AutoExpeditionCoordinator decision-only cycle', () => {
    it('polls decisions when Auto Expedition is off and the switch is on', async () => {
        const { coordinator, alarms, state } = makeCoordinator(false, {
            mercDecisionAutoEnabled: true,
            mercDecisionPolicy: 'loot',
        }, {
            overview: async () => ({
                ok: true as const,
                value: { decisions: [], active: [], archived: [], mercenaries: [], locations: [] },
            }),
        });
        await coordinator.run();
        expect(alarms).toContainEqual({ alarm: AUTO_EXPEDITION_RETRY_ALARM, when: NOW + 60_000 });
        expect((await state.get('auto-expedition')).payload.last).toMatchObject({
            launched: false,
            message: 'No pending in-mission decisions',
        });
    });
});

describe('AutoExpeditionCoordinator empty active list', () => {
    const emptyOverview = {
        active: [],
        archived: [],
        mercenaries: [],
        locations: [],
        decisions: [],
    };

    const completedRow = {
        id: 'exp-1',
        status: 'COMPLETED',
        outcome: 'FULL_SUCCESS',
        locationName: 'Surface',
        mercenaryName: 'Byte',
        totalCost: 5000,
        riskScore: 45,
        lootScore: null,
        hasInsurance: false,
        endsAt: '2026-12-08T13:29:51.699Z',
        containerOpenedAt: null,
        completedAt: '2026-12-08T13:30:00.000Z',
        loot: [],
    };

    it('confirms an empty active list before starting a preparation', async () => {
        const warnings: string[] = [];
        const service = {
            payout: async () => ({ ok: true, value: { ready: 0, opened: 0, terminal: 0, failed: [], payouts: [] } }),
            overview: vi.fn()
                .mockResolvedValueOnce({ ok: true, value: emptyOverview })
                .mockResolvedValueOnce({ ok: true, value: { ...emptyOverview, active: [completedRow] } }),
            configure: vi.fn(async () => ({ ok: true, value: undefined })),
            launch: vi.fn(async () => ({ ok: true, value: undefined })),
        };
        const { coordinator, alarms } = makeCoordinator(true, { mercAutoPayEnabled: false }, service, NOW, {
            warn: (_scope: string, message: string) => warnings.push(message),
        });

        await coordinator.run();

        // The second read saw the expedition, so no mercenary was configured and
        // no 30 s preparation window was started.
        expect(service.overview).toHaveBeenCalledTimes(2);
        expect(service.configure).not.toHaveBeenCalled();
        expect(service.launch).not.toHaveBeenCalled();
        expect(warnings).toContain('Active expedition list was empty on the first read; launch postponed');
        expect(alarms.some((entry) => entry.alarm === AUTO_EXPEDITION_RETRY_ALARM)).toBe(true);
    });

    it('does not launch when the confirmation read fails', async () => {
        const warnings: string[] = [];
        const service = {
            payout: async () => ({ ok: true, value: { ready: 0, opened: 0, terminal: 0, failed: [], payouts: [] } }),
            overview: vi.fn()
                .mockResolvedValueOnce({ ok: true, value: emptyOverview })
                .mockResolvedValueOnce({ ok: false, error: { code: 'GAME_TIMEOUT', message: 'timed out' } }),
            configure: vi.fn(async () => ({ ok: true, value: undefined })),
            launch: vi.fn(async () => ({ ok: true, value: undefined })),
        };
        const { coordinator, alarms, state } = makeCoordinator(true, { mercAutoPayEnabled: false }, service, NOW, {
            warn: (_scope: string, message: string) => warnings.push(message),
        });

        await coordinator.run();

        // An unconfirmed empty list must never authorise the irreversible launch.
        expect(service.overview).toHaveBeenCalledTimes(2);
        expect(service.configure).not.toHaveBeenCalled();
        expect(service.launch).not.toHaveBeenCalled();
        expect(warnings).toContain('Could not confirm the empty active expedition list; launch postponed');
        expect((await state.get('auto-expedition')).phase).toBe('waiting');
        expect(alarms.some((entry) => entry.alarm === AUTO_EXPEDITION_RETRY_ALARM)).toBe(true);
    });
});

describe('AutoExpeditionCoordinator stale lease', () => {
    it('releases a lease left by a previous worker', async () => {
        const { coordinator, state } = makeCoordinator();
        await state.acquireLease('auto-expedition', 'old-worker', 10 * 60_000);
        await coordinator.releaseLeakedLease();
        expect((await state.get('auto-expedition')).leaseOwner).toBeNull();
    });
});
