import { describe, expect, it } from 'vitest';
import { analyzeLogLine, isStyleVisible, pickActionButton } from './daily-solver.js';

function fakeButton(text: string): Element {
    return { textContent: text } as Element;
}

describe('daily log analysis', () => {
    it('accepts a valid log line', () => {
        expect(analyzeLogLine('[12:34:56] AUTH /sector=12 /status=OK')).toEqual([]);
    });

    it('detects malformed time, type, sector and status', () => {
        expect(analyzeLogLine('[99:99:99] NOPE /sector=0 /status=BAD').sort()).toEqual([
            'SECTOR_BAD',
            'STATUS_BAD',
            'TIME',
            'TYPE',
        ]);
    });

    it('detects missing parameters', () => {
        expect(analyzeLogLine('[01:02:03] PING').sort()).toEqual(['MISSING_SECTOR', 'MISSING_STATUS']);
    });
});

describe('daily solver element availability', () => {
    it('treats a styled element as available even without layout', () => {
        expect(isStyleVisible({ display: 'block', visibility: 'visible' })).toBe(true);
    });

    it('still rejects hidden elements', () => {
        expect(isStyleVisible({ display: 'none', visibility: 'visible' })).toBe(false);
        expect(isStyleVisible({ display: 'block', visibility: 'hidden' })).toBe(false);
    });
});

describe('daily action button selection (v1 background parity)', () => {
    const pattern = /get\s*signal/i;
    const neverPreferred = (): boolean => false;

    it('returns the direct button by DOM presence even when style is hidden', () => {
        const direct = fakeButton('Get Signal');
        expect(pickActionButton(direct, [], pattern, neverPreferred)).toBe(direct);
    });

    it('returns a present candidate when every candidate is style-hidden', () => {
        const hidden = fakeButton('Get Signal');
        const candidates = [fakeButton('Unrelated'), hidden];
        expect(pickActionButton(null, candidates, pattern, neverPreferred)).toBe(hidden);
    });

    it('prefers a style-visible candidate when several match', () => {
        const hidden = fakeButton('Get Signal');
        const visible = fakeButton('Get Signal');
        const candidates = [hidden, visible];
        const preferred = (element: Element): boolean => element === visible;
        expect(pickActionButton(null, candidates, pattern, preferred)).toBe(visible);
    });

    it('returns null when no candidate matches', () => {
        expect(pickActionButton(null, [fakeButton('Start Task')], pattern, neverPreferred)).toBeNull();
    });
});
