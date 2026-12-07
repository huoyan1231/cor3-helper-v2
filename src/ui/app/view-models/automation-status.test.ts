import { describe, expect, it } from 'vitest';
import { hasOverviewTimerData, isAutoDroneSwitchDisabled, isAutoJobsSwitchDisabled, isAutomationDebugLive } from './automation-status.js';

describe('isAutomationDebugLive', () => {
    it('is false when nothing runs', () => {
        expect(isAutomationDebugLive({})).toBe(false);
        expect(isAutomationDebugLive({
            autoJobsRunning: false,
            autoFinishRunning: false,
            jobRunActive: false,
            autoDailyRunning: false,
            autoDroneRunning: false,
            autoExpeditionRunning: false,
            autoMailRunning: false,
            valuableActive: false,
        })).toBe(false);
    });

    it.each([
        'autoJobsRunning',
        'autoFinishRunning',
        'jobRunActive',
        'autoDailyRunning',
        'autoDroneRunning',
        'autoExpeditionRunning',
        'autoMailRunning',
        'valuableActive',
    ] as const)('is true while %s is active', (flag) => {
        expect(isAutomationDebugLive({ [flag]: true })).toBe(true);
    });
});

describe('hasOverviewTimerData', () => {
    it('is false without timers', () => {
        expect(hasOverviewTimerData({ daily: null, networkDiag: null })).toBe(false);
        expect(hasOverviewTimerData({
            daily: { hasClaimedToday: false, currentStreak: 0, difficulty: 'easy', nextTaskTime: null, streakBonus: null },
            networkDiag: null,
        })).toBe(false);
    });

    it('detects a daily reset or maintenance', () => {
        expect(hasOverviewTimerData({
            daily: { hasClaimedToday: false, currentStreak: 0, difficulty: 'easy', nextTaskTime: '2026-01-01T00:00:00.000Z', streakBonus: null },
            networkDiag: null,
        })).toBe(true);
        expect(hasOverviewTimerData({
            daily: null,
            networkDiag: { maintenance: [{ serverId: 's1' }] } as never,
        })).toBe(true);
    });
});

describe('automation switch gating', () => {
    it('keeps Auto Jobs usable while a background cycle is running', () => {
        expect(isAutoJobsSwitchDisabled({ localBusy: false, backgroundRunning: true })).toBe(false);
    });

    it('disables Auto Jobs only while the local toggle is in flight', () => {
        expect(isAutoJobsSwitchDisabled({ localBusy: true, backgroundRunning: false })).toBe(true);
    });

    it('keeps Auto Drone usable during a view refresh or background run', () => {
        expect(isAutoDroneSwitchDisabled({ localBusy: false, viewBusy: true })).toBe(false);
        expect(isAutoDroneSwitchDisabled({ localBusy: false, backgroundRunning: true })).toBe(false);
        expect(isAutoDroneSwitchDisabled({ localBusy: false, viewBusy: true, backgroundRunning: true })).toBe(false);
    });

    it('disables Auto Drone only while its own toggle is in flight', () => {
        expect(isAutoDroneSwitchDisabled({ localBusy: true, viewBusy: false, backgroundRunning: false })).toBe(true);
    });
});
