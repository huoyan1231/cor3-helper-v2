import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBackgroundReady, startSchedulers } from './bootstrap.js';
import { registerAlarmRouter } from './alarms.js';
import { AUTO_FINISH_RETRY_ALARM, WORKSPACE_WARM_ALARM } from './automation/alarm-ids.js';
import type { AutomationRuntime } from './composition/automation.js';

afterEach(() => vi.unstubAllGlobals());

describe('startSchedulers', () => {
    it('clears a stale workspace warm alarm instead of recreating it', async () => {
        const clear = vi.fn(async (_alarm: string) => undefined);
        const create = vi.fn((_alarm: string, _info: unknown) => undefined);
        const refresh = vi.fn(async () => undefined);
        const core = {
            settings: { get: async () => ({ helperMode: true }) },
            syncAutoSolvers: vi.fn(),
            logger: {},
        };
        const automation = {
            scheduler: { clear, create, get: async () => null },
            workspaceBootstrap: { refresh },
            autoJobs: { scheduleNextRefresh: vi.fn(), ensureInfo: vi.fn() },
        };

        await startSchedulers(core as never, automation as never, true);

        expect(clear).toHaveBeenCalledWith(WORKSPACE_WARM_ALARM);
        expect(create.mock.calls.every(([alarm]) => alarm !== WORKSPACE_WARM_ALARM)).toBe(true);
        expect(refresh).toHaveBeenCalledOnce();
    });
});

it('holds an alarm and simultaneous callers behind the same recovery', async () => {
    let release!: () => void;
    const restore = vi.fn(() => new Promise<void>((resolve) => { release = resolve; }));
    const ready = createBackgroundReady(restore);
    const runDue = vi.fn(async () => undefined);
    const register = vi.fn();
    vi.stubGlobal('chrome', { alarms: { onAlarm: { addListener: register } } });
    const logger = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() };
    registerAlarmRouter({ autoFinish: { runDue } } as unknown as AutomationRuntime, logger, ready);

    register.mock.calls[0]![0]({ name: AUTO_FINISH_RETRY_ALARM });
    const first = ready();
    expect(ready()).toBe(first);
    await Promise.resolve();
    expect(restore).toHaveBeenCalledOnce();
    expect(runDue).not.toHaveBeenCalled();
    release();
    await first;
    expect(runDue).toHaveBeenCalledOnce();
});

it('allows a later event to retry failed recovery', async () => {
    const restore = vi.fn<() => Promise<void>>()
        .mockRejectedValueOnce(new Error('storage unavailable'))
        .mockResolvedValue(undefined);
    const ready = createBackgroundReady(restore);
    await expect(ready()).rejects.toThrow('storage unavailable');
    await expect(ready()).resolves.toBeUndefined();
    expect(restore).toHaveBeenCalledTimes(2);
});
