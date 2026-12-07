import type { SettingsV1 } from '../../../contracts/storage.js';
import { expeditionMysteryEggSchema } from '../../../contracts/expedition.js';
import { readPauseNotice } from '../../../application/expeditions/pause.js';
import { mercDecisionAutoActive } from '../../../application/expeditions/decision-settings.js';
import type { ActiveExpedition } from '../../../domains/expeditions/model.js';
import { jobMarketByKey } from '../../../domains/jobs/markets.js';
import type { AutomationState } from '../../../infrastructure/storage/automation-state-store.js';
import type { Result } from '../../../kernel/result.js';
import { AUTO_EXPEDITION_ALARM, AUTO_EXPEDITION_RETRY_ALARM } from './alarm-ids.js';
import { ExpeditionCycle } from './expedition-cycle.js';
import { AUTO_EXPEDITION_CREDIT_WAIT_REASON, AUTO_EXPEDITION_DISABLE_NOTICE_KEY, MYSTERY_EGG_STATE_KEY } from './expedition-types.js';
import type {
    AutoExpeditionDeps,
    AutoExpeditionLast,
    ExpeditionDecisionState,
    ExpeditionDisableNotice,
    ExpeditionPreparation,
    ExpeditionRunState,
} from './expedition-types.js';

export type { AutoExpeditionLast, ExpeditionPreparation } from './expedition-types.js';

export class AutoExpeditionCoordinator {
    private readonly state: ExpeditionRunState = {
        running: false,
        last: null,
        preparation: null,
        preparationCancelled: false,
        lastViewAt: 0,
        lastDecision: null,
    };
    private readonly cycle: ExpeditionCycle;
    private lastDecisionNudge: { readonly key: string; readonly at: number } | null = null;

    constructor(private readonly deps: AutoExpeditionDeps) {
        this.cycle = new ExpeditionCycle(deps, this.state);
    }

    isRunning(): boolean {
        return this.state.running;
    }

    /**
     * The background worker that owned the lease is gone after a browser or
     * extension restart. Without this, the first cycle after an update waits
     * out the full ten-minute lease and can miss a short-lived decision.
     */
    async releaseLeakedLease(): Promise<void> {
        const stored = await this.deps.state.get('auto-expedition');
        const owner = stored.leaseOwner;
        if (typeof owner !== 'string' || owner.length === 0) return;
        await this.deps.state.releaseLease('auto-expedition', owner);
        this.deps.logger.info('auto-expedition', 'Released a stale expedition lease from a previous worker');
    }

    /**
     * A decision is time-sensitive and can be visible for only a few minutes.
     * The UI poll and the socket event both call this so the interval alarm is
     * not the only way to notice it.
     */
    async onDecisionsSeen(decisions: readonly unknown[]): Promise<void> {
        if (decisions.length === 0) return;
        const current = await this.deps.settings.get();
        if (current.helperMode || !mercDecisionAutoActive(current)) return;
        if (this.state.running) return;
        const now = this.deps.clock.now();
        const decision = (decisions[0] ?? {}) as { id?: unknown; messageId?: unknown; expeditionId?: unknown };
        const decisionId = typeof decision.id === 'string'
            ? decision.id
            : typeof decision.messageId === 'string' ? decision.messageId : null;
        const expeditionId = typeof decision.expeditionId === 'string' ? decision.expeditionId : null;
        const existing = this.state.lastDecision;
        if (decisionId !== null && existing !== null && existing.id === decisionId) {
            if (existing.chosenOptionId !== null || existing.resolvedAt !== null) return;
            if (existing.autoRespondAt !== null && existing.autoRespondAt > now) {
                this.deps.scheduler.create(AUTO_EXPEDITION_RETRY_ALARM, { when: existing.autoRespondAt });
                return;
            }
        }
        const key = `${expeditionId ?? ''}:${decisionId ?? 'unknown'}`;
        if (this.lastDecisionNudge?.key === key && now - this.lastDecisionNudge.at < 10_000) return;
        this.lastDecisionNudge = { key, at: now };
        this.deps.logger.info('auto-expedition', 'Expedition decision seen; running an immediate check', {
            decisionId,
            expeditionId,
        });
        // Force bypasses a pause/preparation gate; a decision still needs an
        // answer even while a launch is being prepared.
        void this.run({ force: true });
    }

    lastRun(): AutoExpeditionLast | null {
        return this.state.last;
    }

    preparation(): ExpeditionPreparation | null {
        return this.state.preparation;
    }

    markViewSeen(): void {
        this.state.lastViewAt = this.deps.clock.now();
    }

    lastViewedAt(): number {
        return this.state.lastViewAt;
    }

    restore(state: AutomationState): void {
        const storedLast = state.payload.last;
        if (storedLast && typeof storedLast === 'object') {
            const entry = storedLast as Partial<AutoExpeditionLast>;
            if (typeof entry.at === 'number' && typeof entry.decisions === 'number' && typeof entry.launched === 'boolean') {
                this.state.last = {
                    at: entry.at,
                    decisions: entry.decisions,
                    launched: entry.launched,
                    error: typeof entry.error === 'string' ? entry.error : null,
                    ...(typeof entry.message === 'string' ? { message: entry.message } : {}),
                    ...(typeof entry.paid === 'number' ? { paid: entry.paid } : {}),
                    ...(typeof entry.selectedMerc === 'string' || entry.selectedMerc === null ? { selectedMerc: entry.selectedMerc } : {}),
                };
            }
        }
        const storedDecision = state.payload.decision;
        if (storedDecision && typeof storedDecision === 'object') {
            const entry = storedDecision as Partial<ExpeditionDecisionState>;
            if (typeof entry.id === 'string' && typeof entry.expeditionId === 'string' && Array.isArray(entry.options)) {
                this.state.lastDecision = entry as ExpeditionDecisionState;
            }
        }
        if (state.phase === 'preparing'
            && state.nextActionAt !== null
            && state.nextActionAt > this.deps.clock.now()) {
            const payload = state.payload;
            this.state.preparation = {
                id: state.runId ?? `expedition-prep-${state.startedAt}`,
                startedAt: state.startedAt || this.deps.clock.now(),
                until: state.nextActionAt,
                mercenaryName: typeof payload.mercenaryName === 'string' ? payload.mercenaryName : 'Mercenary',
                marketKey: typeof payload.marketKey === 'string' ? payload.marketKey : 'core',
                marketLabel: typeof payload.marketLabel === 'string' ? payload.marketLabel : 'CORE',
                totalCost: typeof payload.totalCost === 'number' ? payload.totalCost : 0,
                riskScore: typeof payload.riskScore === 'number' ? payload.riskScore : 0,
                insurance: payload.insurance === true,
                insuranceCost: typeof payload.insuranceCost === 'number' ? payload.insuranceCost : null,
                locationName: typeof payload.locationName === 'string' ? payload.locationName : 'Unknown location',
            };
        }
    }

    private async readDisableNotice(): Promise<ExpeditionDisableNotice | null> {
        const stored = await this.deps.state.get(AUTO_EXPEDITION_DISABLE_NOTICE_KEY);
        const notice = stored.payload.notice;
        if (!notice || typeof notice !== 'object') return null;
        const entry = notice as { at?: unknown; reason?: unknown };
        return typeof entry.at === 'number' && typeof entry.reason === 'string'
            ? { at: entry.at, reason: entry.reason }
            : null;
    }

    async dismissDisableNotice(): Promise<void> {
        await this.deps.state.clear(AUTO_EXPEDITION_DISABLE_NOTICE_KEY);
    }

    async dismissPauseNotice(): Promise<void> {
        const stored = await this.deps.state.get('auto-expedition');
        if (!stored.payload.pause) return;
        await this.deps.state.set('auto-expedition', {
            phase: stored.phase,
            nextActionAt: stored.nextActionAt,
            payload: { ...stored.payload, pause: null },
        });
    }

    async status() {
        const current = await this.deps.settings.get();
        const storedEgg = await this.deps.state.get(MYSTERY_EGG_STATE_KEY);
        const storedCycle = await this.deps.state.get('auto-expedition');
        const parsedEgg = expeditionMysteryEggSchema.safeParse(storedEgg.payload.egg);
        const stored = parsedEgg.success ? parsedEgg.data : null;
        return {
            enabled: current.autoExpeditionEnabled,
            intervalMinutes: current.autoExpeditionIntervalMinutes,
            running: this.state.running,
            dataStale: this.state.lastViewAt === 0 || this.deps.clock.now() - this.state.lastViewAt > 5 * 60_000,
            preparation: this.state.preparation,
            last: this.state.last,
            decision: this.state.lastDecision,
            egg: stored,
            disableNotice: await this.readDisableNotice(),
            phase: storedCycle.phase,
            nextActionAt: storedCycle.nextActionAt,
            pauseNotice: readPauseNotice(storedCycle.payload),
        };
    }

    /** Hide the easter egg once a new expedition has actually started. */
    async clearMysteryEggIfExpeditionStarted(expeditions: readonly ActiveExpedition[]): Promise<void> {
        const stored = await this.deps.state.get(MYSTERY_EGG_STATE_KEY);
        const parsed = expeditionMysteryEggSchema.safeParse(stored.payload.egg);
        if (!parsed.success) return;
        const started = expeditions.some((entry) =>
            entry.id !== parsed.data.expeditionId
            && /PREPAR|IN_PROGRESS|RUNNING|ACTIVE/.test(entry.status.toUpperCase()));
        if (started) await this.deps.state.clear(MYSTERY_EGG_STATE_KEY);
    }

    async enable(intervalMinutes?: number): Promise<Result<SettingsV1, { readonly code: string; readonly message: string }>> {
        await this.releaseLeakedLease();
        const next = await this.deps.settings.update({
            autoExpeditionEnabled: true,
            ...(intervalMinutes !== undefined ? { autoExpeditionIntervalMinutes: intervalMinutes } : {}),
        });
        await this.deps.state.clear(AUTO_EXPEDITION_DISABLE_NOTICE_KEY);
        await this.deps.state.set('auto-expedition', {
            phase: 'idle',
            runId: null,
            nextActionAt: null,
            lastError: null,
            payload: { last: this.state.last },
        });
        this.deps.scheduler.create(AUTO_EXPEDITION_ALARM, { periodInMinutes: next.autoExpeditionIntervalMinutes });
        // Apply the switch immediately; the 30 s preparation window follows.
        void this.run({ force: true });
        return { ok: true, value: next };
    }

    async disable(): Promise<SettingsV1> {
        this.state.preparationCancelled = true;
        const next = await this.deps.settings.update({ autoExpeditionEnabled: false });
        await this.deps.scheduler.clear(AUTO_EXPEDITION_ALARM);
        await this.deps.scheduler.clear(AUTO_EXPEDITION_RETRY_ALARM);
        // A manual toggle-off is not an error notice.
        await this.deps.state.clear(AUTO_EXPEDITION_DISABLE_NOTICE_KEY);
        await this.deps.state.set('auto-expedition', {
            phase: 'idle',
            runId: null,
            nextActionAt: null,
            lastError: null,
            payload: { last: this.state.last },
        });
        const current = await this.deps.settings.get();
        if (!current.helperMode && mercDecisionAutoActive(current)) {
            this.deps.scheduler.create(AUTO_EXPEDITION_RETRY_ALARM, { when: this.deps.clock.now() + 30_000 });
        }
        return next;
    }

    cancelPreparation(): void {
        if (this.state.preparation) {
            this.state.preparationCancelled = true;
            this.deps.logger.info('auto-expedition', 'Expedition preparation cancellation requested');
        }
        // Cancelling the preparation is a user decision to stop the automation,
        // not just to skip the current launch.
        void this.disable();
    }

    /** Helper Mode / disable cancels the preparation window even before it starts. */
    cancelRun(): void {
        this.state.preparationCancelled = true;
    }

    async run(options: { readonly force?: boolean; readonly creditOverride?: number | null } = {}): Promise<void> {
        await this.cycle.run(options);
    }

    /**
     * The Overview refreshes its CR through `market.options`. Feed that exact
     * value back into Auto Expedition so a credits wait ends as soon as the
     * balance allows a launch, instead of sleeping until the 3-hour fallback.
     */
    async recheckCredits(marketId: string, credits: number): Promise<void> {
        const home = jobMarketByKey('home');
        if (!home || marketId !== home.marketId) return;
        const current = await this.deps.settings.get();
        if (!current.autoExpeditionEnabled || current.helperMode) return;
        const stored = await this.deps.state.get('auto-expedition');
        if (stored.phase !== 'waiting' || stored.payload.waitReason !== AUTO_EXPEDITION_CREDIT_WAIT_REASON) return;
        if (current.mercMinCreditsEnabled && credits < current.mercMinCredits) {
            this.deps.logger.debug('auto-expedition', 'Overview credits refreshed but still below threshold', {
                credits,
                threshold: current.mercMinCredits,
            });
            return;
        }
        this.deps.logger.info('auto-expedition', 'Overview credits refreshed; rechecking Auto Expedition', {
            credits,
            threshold: current.mercMinCredits,
            enabled: current.mercMinCreditsEnabled,
        });
        await this.deps.scheduler.clear(AUTO_EXPEDITION_RETRY_ALARM);
        await this.deps.state.set('auto-expedition', {
            phase: 'idle',
            runId: null,
            nextActionAt: null,
            lastError: null,
            payload: { ...stored.payload, waitReason: null },
        });
        await this.cycle.run({ force: true, creditOverride: credits });
    }

    async respondDecision(expeditionId: string, messageId: string, optionId: string): Promise<Result<void, { readonly code: string; readonly message: string }>> {
        const result = await this.deps.service.respond(expeditionId, messageId, optionId);
        if (!result.ok) return result;
        const decision = this.state.lastDecision;
        if (decision && decision.id === messageId && decision.expeditionId === expeditionId) {
            this.state.lastDecision = {
                ...decision,
                chosenOptionId: optionId,
                resolvedAt: this.deps.clock.now(),
                resolvedBy: 'manual',
                autoRespondAt: null,
            };
            await this.deps.scheduler.clear(AUTO_EXPEDITION_RETRY_ALARM);
            await this.deps.state.set('auto-expedition', {
                phase: 'running',
                nextActionAt: null,
                payload: { last: this.state.last, decision: this.state.lastDecision },
            });
        }
        return result;
    }
}
