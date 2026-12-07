import { describe, expect, it } from 'vitest';
import { buildNavPages, buildNavigationPages, navArrowState } from './AppShell.js';

const pages = (helper: boolean, developer: boolean) => buildNavigationPages('en', helper, developer).map(([page]) => page);

describe('buildNavPages', () => {
    const base = { language: 'en' as const, helperMode: false, developerMode: false };

    it('hides Wings of Mars by default and places it right after Auto Refresh when shown', () => {
        const hidden = buildNavPages({ ...base, hideWingsOfMars: true });
        expect(hidden.map(([page]) => page)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings', 'faq', 'community',
        ]);

        const shown = buildNavPages({ ...base, hideWingsOfMars: false });
        const order = shown.map(([page]) => page);
        expect(order).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'droneMission', 'settings', 'faq', 'community',
        ]);
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
    });

    it('uses the localized names for Wings of Mars, FAQ and Branch', () => {
        const shown = buildNavPages({ ...base, language: 'en', hideWingsOfMars: false });
        expect(shown.find(([page]) => page === 'droneMission')?.[1]).toBe('Wings of Mars');
        expect(shown.find(([page]) => page === 'faq')?.[1]).toBe('FAQ');
        expect(shown.find(([page]) => page === 'community')?.[1]).toBe('Branch');

        const shownZh = buildNavPages({ ...base, language: 'zh', hideWingsOfMars: false });
        expect(shownZh.find(([page]) => page === 'droneMission')?.[1]).toBe('火星之翼');
        expect(shownZh.find(([page]) => page === 'faq')?.[1]).toBe('常见问题');
        expect(shownZh.find(([page]) => page === 'community')?.[1]).toBe('分支');
    });

    it('still respects helper and developer mode visibility', () => {
        const entries = buildNavPages({ language: 'en', helperMode: true, developerMode: true, hideWingsOfMars: false });
        const order = entries.map(([page]) => page);
        expect(order).not.toContain('automation');
        expect(order).toContain('developer');
        expect(order.indexOf('droneMission')).toBe(order.indexOf('autoRefresh') + 1);
        expect(order.indexOf('community')).toBe(order.indexOf('developer') - 1);
    });
});

describe('buildNavigationPages', () => {
    it('puts FAQ after Settings and Branch before Developer', () => {
        expect(pages(false, true)).toEqual([
            'overview', 'progress', 'automation', 'game', 'autoRefresh', 'settings', 'faq', 'community', 'developer',
        ]);
    });

    it('hides Automation and Developer when they are disabled', () => {
        expect(pages(true, false)).toEqual([
            'overview', 'progress', 'game', 'autoRefresh', 'settings', 'faq', 'community',
        ]);
    });

    it('uses the selected language for the labels', () => {
        const entries = buildNavigationPages('zh', false, false);
        expect(entries.find(([page]) => page === 'faq')?.[1]).toBe('常见问题');
        expect(entries.find(([page]) => page === 'community')?.[1]).toBe('分支');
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
