import { describe, expect, it } from 'vitest';
import { buildNavPages, buildNavigationPages, navArrowState, shouldRedirectFromRemovedNavPage } from './AppShell.js';

const pages = (helper: boolean, developer: boolean) => buildNavigationPages('en', helper, developer).map(([page]) => page);

describe('buildNavPages', () => {
    const base = { language: 'en' as const, helperMode: false, developerMode: false };

    it('hides Wings of Mars by default and places it right after Auto Refresh when shown', () => {
        const hidden = buildNavPages({ ...base, hideWingsOfMars: true });
        expect(hidden.map(([page]) => page)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings',
        ]);

        const shown = buildNavPages({ ...base, hideWingsOfMars: false });
        const order = shown.map(([page]) => page);
        expect(order).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'droneMission', 'settings',
        ]);
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
    });

    it('uses the localized name for Wings of Mars and omits removed tabs', () => {
        const shown = buildNavPages({ ...base, language: 'en', hideWingsOfMars: false });
        expect(shown.find(([page]) => page === 'droneMission')?.[1]).toBe('Wings of Mars');
        expect(shown.some(([page]) => page === 'faq')).toBe(false);
        expect(shown.some(([page]) => page === 'community')).toBe(false);

        const shownZh = buildNavPages({ ...base, language: 'zh', hideWingsOfMars: false });
        expect(shownZh.find(([page]) => page === 'droneMission')?.[1]).toBe('火星之翼');
        expect(shownZh.some(([page]) => page === 'faq')).toBe(false);
        expect(shownZh.some(([page]) => page === 'community')).toBe(false);
    });

    it('still respects helper and developer mode visibility', () => {
        const entries = buildNavPages({ language: 'en', helperMode: true, developerMode: true, hideWingsOfMars: false });
        const order = entries.map(([page]) => page);
        expect(order).not.toContain('automation');
        expect(order).toContain('developer');
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
        expect(order[order.length - 1]).toBe('developer');
        expect(order).not.toContain('faq');
        expect(order).not.toContain('community');
    });
});

describe('buildNavigationPages', () => {
    it('ends with settings unless developer mode is enabled', () => {
        expect(pages(false, true)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings', 'developer',
        ]);
    });

    it('hides Automation and Developer when they are disabled', () => {
        expect(pages(true, false)).toEqual([
            'overview', 'progress', 'game', 'autoRefresh', 'settings',
        ]);
    });

    it('uses the selected language for the labels', () => {
        const entries = buildNavigationPages('zh', false, false, false);
        expect(entries.find(([page]) => page === 'droneMission')?.[1]).toBe('火星之翼');
    });
});

describe('shouldRedirectFromRemovedNavPage', () => {
    it('matches retired FAQ and Branch pages only', () => {
        expect(shouldRedirectFromRemovedNavPage('faq')).toBe(true);
        expect(shouldRedirectFromRemovedNavPage('community')).toBe(true);
        expect(shouldRedirectFromRemovedNavPage('settings')).toBe(false);
        expect(shouldRedirectFromRemovedNavPage('overview')).toBe(false);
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
