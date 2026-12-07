import { describe, expect, it } from 'vitest';
import { buildNavPages, buildNavigationPages, navArrowState } from './AppShell.js';

describe('buildNavPages', () => {
    const base = { language: 'en' as const, helperMode: false, developerMode: false };

    it('hides Wings of Mars by default and places it right after Auto Refresh when shown', () => {
        const hidden = buildNavPages({ ...base, hideWingsOfMars: true });
        expect(hidden.map(([page]) => page)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings', 'faq',
        ]);

        const shown = buildNavPages({ ...base, hideWingsOfMars: false });
        const order = shown.map(([page]) => page);
        expect(order).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'droneMission', 'settings', 'faq',
        ]);
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
    });

    it('uses the localized names for Wings of Mars and FAQ', () => {
        const shown = buildNavPages({ ...base, language: 'en', hideWingsOfMars: false });
        expect(shown.find(([page]) => page === 'droneMission')?.[1]).toBe('Wings of Mars');
        expect(shown.find(([page]) => page === 'faq')?.[1]).toBe('FAQ');

        const shownZh = buildNavPages({ ...base, language: 'zh', hideWingsOfMars: false });
        expect(shownZh.find(([page]) => page === 'droneMission')?.[1]).toBe('火星之翼');
        expect(shownZh.find(([page]) => page === 'faq')?.[1]).toBe('常见问题');
    });

    it('still respects helper and developer mode visibility', () => {
        const pages = buildNavPages({ language: 'en', helperMode: true, developerMode: true, hideWingsOfMars: false });
        const order = pages.map(([page]) => page);
        expect(order).not.toContain('automation');
        expect(order).toContain('developer');
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
        expect(order.indexOf('faq')).toBe(order.indexOf('developer') - 1);
    });
});

describe('buildNavigationPages', () => {
    it('keeps the upstream order with FAQ before Developer and Wings of Mars hidden', () => {
        expect(buildNavigationPages('en', false, true).map(([page]) => page)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings', 'faq', 'developer',
        ]);
        expect(buildNavigationPages('en', true, false).map(([page]) => page)).toEqual([
            'overview', 'progress', 'game', 'autoRefresh', 'settings', 'faq',
        ]);
    });
});

describe('navArrowState', () => {
    it('shows the right arrow at the start of an overflowing nav', () => {
        expect(navArrowState(0, 300, 600)).toEqual({ left: false, right: true });
    });

    it('shows both arrows in the middle', () => {
        expect(navArrowState(150, 300, 600)).toEqual({ left: true, right: true });
    });

    it('shows the left arrow at the end', () => {
        expect(navArrowState(300, 300, 600)).toEqual({ left: true, right: false });
    });

    it('hides both arrows when the nav fits', () => {
        expect(navArrowState(0, 300, 300)).toEqual({ left: false, right: false });
    });
});
