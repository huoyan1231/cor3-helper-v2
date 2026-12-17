import { describe, expect, it } from 'vitest';
import type { ExpeditionDecisionOption, ExpeditionMercenary } from './model.js';
import { chooseDecisionOption, chooseScoredDecisionOption, decisionScore, isVeteranRank, resolveEffectiveDecisionPolicy } from './model.js';
import { selectMercenary, shouldInsureMerc, visibleMarketOrder, type MercenaryCandidate } from './selection.js';

function merc(id: string, overrides: Partial<ExpeditionMercenary> = {}): ExpeditionMercenary {
    return {
        id,
        name: id,
        level: 1,
        rarity: 'COMMON',
        price: 1000,
        totalCost: 1000,
        riskScore: 10,
        status: 'AVAILABLE',
        faction: 'core',
        elite: false,
        ...overrides,
    };
}

function candidate(
    id: string,
    marketKey: MercenaryCandidate['marketKey'],
    totalCost: number,
    overrides: Partial<ExpeditionMercenary> & { readonly insurance?: boolean } = {},
): MercenaryCandidate {
    const { insurance, ...mercOverrides } = overrides;
    return {
        mercenary: merc(id, { totalCost, ...mercOverrides }),
        marketKey,
        totalCost,
        riskScore: mercOverrides.riskScore ?? 10,
        insurance: insurance ?? false,
        insuranceCost: null,
    };
}

const options: readonly ExpeditionDecisionOption[] = [
    { id: 'fast', label: 'Fast', successChance: null, risk: null, loot: null, lootModifier: 2, riskModifier: 2, requiredModuleId: null },
    { id: 'safe', label: 'Safe', successChance: null, risk: null, loot: null, lootModifier: -1, riskModifier: -2, requiredModuleId: null },
    { id: 'loot', label: 'Loot', successChance: null, risk: null, loot: null, lootModifier: 3, riskModifier: 1, requiredModuleId: null },
];

describe('chooseDecisionOption', () => {
    it('does not respond when the policy is off', () => {
        expect(chooseDecisionOption(options, 'off')).toBeNull();
    });

    it('prefers the highest risk for veterans', () => {
        expect(chooseDecisionOption(options, 'veterans')?.id).toBe('fast');
    });

    it('prefers the highest loot then the lowest risk', () => {
        expect(chooseDecisionOption(options, 'loot')?.id).toBe('loot');
    });

    it('prefers the lowest risk then the highest loot', () => {
        expect(chooseDecisionOption(options, 'risk')?.id).toBe('safe');
    });
});

describe('veteran decision policy', () => {
    it('recognises VETERAN rank case-insensitively', () => {
        expect(isVeteranRank('veteran')).toBe(true);
        expect(isVeteranRank(' VETERAN ')).toBe(true);
        expect(isVeteranRank('ELITE')).toBe(false);
        expect(isVeteranRank(null)).toBe(false);
    });

    it('uses the high-risk comparator only for veterans with the switch on', () => {
        expect(resolveEffectiveDecisionPolicy({ policy: 'loot', getRidOfVeterans: true, isVeteran: true })).toBe('veterans');
        expect(resolveEffectiveDecisionPolicy({ policy: 'loot', getRidOfVeterans: true, isVeteran: false })).toBe('loot');
        expect(resolveEffectiveDecisionPolicy({ policy: 'loot', getRidOfVeterans: false, isVeteran: true })).toBe('loot');
    });

    it('never overrides a disabled decision policy', () => {
        expect(resolveEffectiveDecisionPolicy({ policy: 'off', getRidOfVeterans: true, isVeteran: true })).toBe('off');
    });
});

describe('shouldInsureMerc', () => {
    it('never insures when the main insurance switch is off', () => {
        expect(shouldInsureMerc(20000, { enabled: false, minPriceEnabled: true, minPrice: 10000 })).toBe(false);
    });

    it('insures every mercenary when the price condition is off', () => {
        expect(shouldInsureMerc(100, { enabled: true, minPriceEnabled: false, minPrice: 10000 })).toBe(true);
    });

    it('insures only strictly above the threshold', () => {
        const policy = { enabled: true, minPriceEnabled: true, minPrice: 10000 };
        expect(shouldInsureMerc(10001, policy)).toBe(true);
        expect(shouldInsureMerc(10000, policy)).toBe(false);
        expect(shouldInsureMerc(9999, policy)).toBe(false);
    });
});

describe('selectMercenary', () => {
    it('uses the first market in the configured order', () => {
        const candidates = [
            candidate('core-expensive', 'core', 12000),
            candidate('usol-cheap', 'usol', 8000),
        ];
        expect(selectMercenary(candidates, { mode: 'market', marketOrder: ['core', 'usol'], maxPrice: null })?.mercenary.id).toBe('core-expensive');
    });

    it('ignores market order in global mode', () => {
        const candidates = [
            candidate('core-expensive', 'core', 12000),
            candidate('usol-cheap', 'usol', 8000),
        ];
        expect(selectMercenary(candidates, { mode: 'global', marketOrder: ['core', 'usol'], maxPrice: null })?.mercenary.id).toBe('usol-cheap');
    });

    it('respects the max price and availability filters', () => {
        const candidates = [
            candidate('too-expensive', 'core', 20000),
            candidate('unavailable', 'core', 5000, { status: 'RESTING' }),
            candidate('ok', 'core', 9000),
        ];
        expect(selectMercenary(candidates, { mode: 'global', marketOrder: ['core'], maxPrice: 15000 })?.mercenary.id).toBe('ok');
    });

    it('prefers an affordable candidate when a costly one would break the credit floor', () => {
        const candidates = [
            candidate('costly', 'core', 16953, { riskScore: 5 }),
            candidate('affordable', 'core', 4750, { riskScore: 40 }),
        ];
        expect(selectMercenary(candidates, {
            mode: 'global',
            marketOrder: ['core'],
            maxPrice: 20000,
            maxAffordableCost: 11243,
        })?.mercenary.id).toBe('affordable');
    });

    it('does not apply the price cap to an estimated initial cost', () => {
        const candidates = [
            { ...candidate('estimated-cheap', 'core', 3000), costEstimated: true },
            candidate('verified', 'core', 9000),
        ];
        expect(selectMercenary(candidates, { mode: 'global', marketOrder: ['core'], maxPrice: 15000 })?.mercenary.id).toBe('verified');
    });

    it('separates USOL elite from normal USOL when elite is in the order', () => {
        const candidates = [
            candidate('usol-normal', 'usol', 7000),
            candidate('usol-elite', 'usol-elite', 9000, { elite: true }),
        ];
        expect(selectMercenary(candidates, { mode: 'market', marketOrder: ['usol', 'usol-elite'], maxPrice: null })?.mercenary.id).toBe('usol-normal');
    });
});

describe('selectMercenary highest price', () => {
    it('walks the market order and picks the most expensive candidate in the first market', () => {
        const candidates = [
            candidate('core-cheap', 'core', 5000),
            candidate('core-expensive', 'core', 12000),
            candidate('usol-higher', 'usol', 18000),
        ];
        expect(selectMercenary(candidates, { mode: 'market-highest', marketOrder: ['core', 'usol'], maxPrice: null })?.mercenary.id)
            .toBe('core-expensive');
    });

    it('still respects the maximum price and availability', () => {
        const candidates = [
            candidate('core-too-expensive', 'core', 20000),
            candidate('core-resting', 'core', 16000, { status: 'RESTING' }),
            candidate('core-ok', 'core', 12000),
            candidate('usol-ok', 'usol', 14000),
        ];
        expect(selectMercenary(candidates, { mode: 'market-highest', marketOrder: ['core', 'usol'], maxPrice: 15000 })?.mercenary.id)
            .toBe('core-ok');
    });

    it('excludes elite candidates even when the saved order still has the elite bucket', () => {
        const candidates = [
            candidate('normal', 'usol', 9000),
            candidate('elite', 'usol-elite', 20000, { elite: true }),
        ];
        expect(selectMercenary(candidates, { mode: 'market-highest', marketOrder: ['usol', 'usol-elite'], maxPrice: null })?.mercenary.id)
            .toBe('normal');
    });

    it('breaks a price tie by lower risk', () => {
        const candidates = [
            candidate('risky', 'core', 12000, { riskScore: 40 }),
            candidate('safe', 'core', 12000, { riskScore: 5 }),
        ];
        expect(selectMercenary(candidates, { mode: 'market-highest', marketOrder: ['core'], maxPrice: null })?.mercenary.id)
            .toBe('safe');
    });
});

describe('visibleMarketOrder', () => {
    it('hides the elite bucket only in the highest-price mode', () => {
        expect(visibleMarketOrder('market-highest', ['core', 'usol', 'usol-elite'])).toEqual(['core', 'usol']);
        expect(visibleMarketOrder('market', ['core', 'usol', 'usol-elite'])).toEqual(['core', 'usol', 'usol-elite']);
        expect(visibleMarketOrder('global', ['usol-elite', 'core'])).toEqual(['usol-elite', 'core']);
    });
});

describe('score decision', () => {
    it('uses the v1 formula and keeps the first option on a tie', () => {
        const tied: readonly ExpeditionDecisionOption[] = [
            { id: 'first', label: 'First', successChance: null, risk: null, loot: null, lootModifier: 2, riskModifier: 1, requiredModuleId: null },
            { id: 'second', label: 'Second', successChance: null, risk: null, loot: null, lootModifier: 2, riskModifier: 1, requiredModuleId: null },
        ];
        expect(decisionScore(tied[0]!, 20, { loot: 1, risk: -5 })).toBe(decisionScore(tied[1]!, 20, { loot: 1, risk: -5 }));
        expect(chooseScoredDecisionOption(tied, 20, { loot: 1, risk: -5 })?.id).toBe('first');
    });

    it('prefers high loot when the risk weight is zero', () => {
        expect(chooseScoredDecisionOption(options, 20, { loot: 1, risk: 0 })?.id).toBe('loot');
    });

    it('keeps module-locked options behind usable ones', () => {
        const locked = { ...options[2]!, id: 'locked', requiredModuleId: 'module-1', lootModifier: 999 };
        expect(chooseScoredDecisionOption([...options, locked], 20, { loot: 1, risk: -5 })?.id).not.toBe('locked');
    });
});
