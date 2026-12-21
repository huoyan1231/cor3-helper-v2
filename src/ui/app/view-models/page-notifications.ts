import { isGameReady } from '../../../application/game/readiness.js';
import type { OverviewAutomation, OverviewState } from '../../../application/popup/portal.js';
import { formatAge, formatRemaining } from '../../format.js';
import {
    automationTone,
    extensionHealth,
    recentAutomationError,
    type StatusTone,
} from './extension-status.js';

export interface PageNotificationLine {
    readonly label: string;
    readonly value: string;
    readonly tone: StatusTone;
    readonly vars?: Readonly<Record<string, string | number>>;
}

export interface PageNotificationSnapshot {
    readonly lines: readonly PageNotificationLine[];
}

function line(
    label: string,
    value: string,
    tone: StatusTone,
    vars?: Readonly<Record<string, string | number>>,
): PageNotificationLine {
    return {
        label,
        value,
        tone,
        ...(vars ? { vars } : {}),
    };
}

function automationValue(automation: OverviewAutomation, now: number): string {
    const recent = automation.lastError !== null
        && automation.lastAt !== null
        && now - automation.lastAt < 10 * 60_000;
    if (recent) return 'Error';
    if (automation.running) return 'Running';
    if (automation.waiting) return 'Attention';
    if (automation.enabled) return 'Enabled';
    return 'Off';
}

/** Builds the in-page overlay view from the same state used by the Overview tab. */
export function buildPageNotificationSnapshot(
    overview: OverviewState | null,
    now = Date.now(),
    compact = false,
    showAutomationStates = true,
): PageNotificationSnapshot {
    if (compact) {
        if (!overview) return { lines: [] };
        return {
            lines: overview.automations
                .filter((automation) => automation.running)
                .map((automation) => line(automation.label, 'Running', 'ok')),
        };
    }
    if (!overview) {
        return { lines: [line('Extension status', 'Status unavailable', 'muted')] };
    }

    const health = extensionHealth({ overview, activity: null, now });
    const healthTone: StatusTone = health === 'ok'
        ? 'ok'
        : health === 'warn'
            ? 'warn'
            : health === 'error'
                ? 'error'
                : 'muted';
    const healthValue = health === 'ok'
        ? 'Healthy'
        : health === 'warn'
            ? 'Attention'
            : health === 'error'
                ? 'Error'
                : 'Idle';
    const lines: PageNotificationLine[] = [line('Extension status', healthValue, healthTone)];
    lines.push(line(
        'Session',
        overview.auth.authenticated ? 'Connected' : 'No session',
        overview.auth.authenticated ? 'ok' : 'error',
    ));

    const ready = overview.readiness.some((entry) => isGameReady(entry.readiness));
    const socketOpen = overview.readiness.some((entry) => entry.readiness.socketOpen);
    lines.push(line(
        'Game tab',
        ready ? 'Ready' : socketOpen ? 'Socket open' : overview.readiness.length === 0 ? 'No game tab' : 'Not ready',
        ready ? 'ok' : 'warn',
    ));

    lines.push(line(
        'Queue',
        overview.queue.running ? 'Running' : 'Idle',
        overview.queue.running ? 'ok' : 'muted',
    ));
    if (overview.queue.waiting.length > 0) {
        lines.push(line('Queue', '{count} waiting', 'warn', { count: overview.queue.waiting.length }));
    }
    if (overview.networkAgeMs !== null && overview.networkAgeMs > 5 * 60_000) {
        lines.push(line('Network', '{age} stale', 'warn', { age: formatAge(overview.networkAgeMs) }));
    }
    if (overview.autoJobs.nextRefreshAt) {
        lines.push(line(
            'Auto Jobs',
            'Next refresh in {time}',
            'ok',
            { time: formatRemaining(new Date(overview.autoJobs.nextRefreshAt).toISOString(), now) },
        ));
    }

    const recentError = recentAutomationError(overview, now);
    if (showAutomationStates) {
        for (const automation of overview.automations) {
            lines.push(line(automation.label, automationValue(automation, now), automationTone(automation, now)));
        }
    }
    if (recentError?.automation.lastError) {
        lines.push(line('Last error', '{message}', 'error', { message: recentError.automation.lastError }));
    }

    return { lines };
}
