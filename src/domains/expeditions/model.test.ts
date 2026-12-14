import { describe, expect, it } from 'vitest';
import {
    isExpeditionFailedOrExpired,
    isExpeditionLive,
    isExpeditionPastEnd,
    isExpeditionReady,
    isExpeditionSettled,
    occupiesExpeditionSlot,
    type ActiveExpedition,
} from './model.js';

function expedition(overrides: Partial<ActiveExpedition> = {}): ActiveExpedition {
    return {
        id: 'exp-1',
        status: 'COMPLETED',
        outcome: null,
        locationName: 'Skylift Remains',
        mercenaryName: 'Nova',
        totalCost: null,
        riskScore: null,
        lootScore: null,
        hasInsurance: null,
        endsAt: null,
        containerOpenedAt: null,
        completedAt: null,
        loot: [],
        ...overrides,
    };
}

describe('expedition payout state', () => {
    it('treats a completed expedition with no container opened as ready', () => {
        const entry = expedition({ containerOpenedAt: null });
        expect(isExpeditionSettled(entry)).toBe(false);
        expect(isExpeditionReady(entry)).toBe(true);
    });

    it('treats a completed expedition with an opened container as settled, not ready', () => {
        const entry = expedition({ containerOpenedAt: '2026-11-20T06:29:14.010Z', outcome: 'FULL_SUCCESS' });
        expect(isExpeditionSettled(entry)).toBe(true);
        expect(isExpeditionReady(entry)).toBe(false);
    });

    it('does not treat an empty containerOpenedAt string as settled', () => {
        const entry = expedition({ containerOpenedAt: '' });
        expect(isExpeditionSettled(entry)).toBe(false);
        expect(isExpeditionReady(entry)).toBe(true);
    });

    it('does not treat in-progress expeditions as ready', () => {
        const entry = expedition({ status: 'IN_PROGRESS', containerOpenedAt: null });
        expect(isExpeditionSettled(entry)).toBe(false);
        expect(isExpeditionReady(entry)).toBe(false);
    });
});

describe('isExpeditionPastEnd', () => {
    const now = Date.parse('2026-11-29T14:00:00.000Z');

    it('marks a stale in-progress row whose end time has passed', () => {
        const entry = expedition({
            status: 'IN_PROGRESS',
            endsAt: '2026-11-29T08:00:00.000Z',
        });
        expect(isExpeditionPastEnd(entry, now)).toBe(true);
    });

    it('keeps a genuinely running expedition whose end time is in the future', () => {
        const entry = expedition({
            status: 'IN_PROGRESS',
            endsAt: '2026-11-29T20:00:00.000Z',
        });
        expect(isExpeditionPastEnd(entry, now)).toBe(false);
    });

    it('does not guess when endsAt is missing or invalid', () => {
        expect(isExpeditionPastEnd(expedition(), now)).toBe(false);
        expect(isExpeditionPastEnd(expedition({ endsAt: 'not-a-date' }), now)).toBe(false);
    });
});

describe('expedition slot occupancy', () => {
    it('treats a running expedition as occupying the slot', () => {
        expect(occupiesExpeditionSlot(expedition({ status: 'RUNNING' }))).toBe(true);
    });

    it('keeps a completed but unclaimed expedition in the slot', () => {
        const completed = expedition({ status: 'COMPLETED' });
        expect(isExpeditionReady(completed)).toBe(true);
        expect(occupiesExpeditionSlot(completed)).toBe(true);
    });

    it('keeps the slot when containerOpenedAt is absent rather than null', () => {
        const completed = expedition({ status: 'COMPLETED' });
        delete (completed as { containerOpenedAt?: string | null }).containerOpenedAt;
        expect(isExpeditionReady(completed)).toBe(true);
        expect(occupiesExpeditionSlot(completed)).toBe(true);
    });

    it('frees the slot once the container was collected', () => {
        expect(occupiesExpeditionSlot(expedition({ status: 'COMPLETED', containerOpenedAt: '2026-11-28T10:00:00.000Z' }))).toBe(false);
    });

    it('does not let failed or expired rows occupy the slot', () => {
        expect(occupiesExpeditionSlot(expedition({ status: 'FAILED' }))).toBe(false);
        expect(occupiesExpeditionSlot(expedition({ status: 'EXPIRED' }))).toBe(false);
        expect(isExpeditionFailedOrExpired(expedition({ status: 'FAILED' }))).toBe(true);
        expect(isExpeditionFailedOrExpired(expedition({ status: 'COMPLETED' }))).toBe(false);
    });

    it('treats FAILURE, DEATH, IDLE and UNKNOWN as finished, not live', () => {
        for (const status of ['FAILURE', 'DEATH', 'LOST', 'ABANDONED', 'IDLE', 'UNKNOWN']) {
            const entry = expedition({ status });
            expect(isExpeditionFailedOrExpired(entry)).toBe(true);
            expect(isExpeditionLive(entry)).toBe(false);
            expect(occupiesExpeditionSlot(entry)).toBe(false);
        }
    });

    it('recognises explicit live statuses only', () => {
        expect(isExpeditionLive(expedition({ status: 'RUNNING' }))).toBe(true);
        expect(isExpeditionLive(expedition({ status: 'RUNNING_EVENT' }))).toBe(true);
        expect(isExpeditionLive(expedition({ status: 'IN_PROGRESS' }))).toBe(true);
        expect(isExpeditionLive(expedition({ status: 'DECISION_PENDING' }))).toBe(true);
        expect(isExpeditionLive(expedition({ status: 'COMPLETED' }))).toBe(false);
    });

    it('keeps an expedition with a pending in-mission event in the slot', () => {
        const event = expedition({ status: 'EVENT' });
        expect(isExpeditionLive(event)).toBe(true);
        expect(occupiesExpeditionSlot(event)).toBe(true);
    });
});
