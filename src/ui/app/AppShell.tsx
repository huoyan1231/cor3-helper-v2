import type { ComponentChildren } from 'preact';
import type { WorkspacePage } from '../../contracts/workspace-view.js';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { BrandHeader } from '../components/BrandHeader.js';
import { t, type UiLanguage } from '../i18n.js';

export type PopupPage = WorkspacePage;

export interface NavVisibility {
    readonly language: UiLanguage;
    readonly helperMode: boolean;
    readonly developerMode: boolean;
    readonly hideWingsOfMars: boolean;
}

export interface NavArrowState {
    readonly left: boolean;
    readonly right: boolean;
}

export function navArrowState(scrollLeft: number, clientWidth: number, scrollWidth: number): NavArrowState {
    const max = Math.max(0, scrollWidth - clientWidth);
    return {
        left: max > 1 && scrollLeft > 1,
        right: max > 1 && scrollLeft < max - 1,
    };
}

/** Navigation order and visibility, kept pure so it can be tested without a DOM. */
export function buildNavPages({ language, helperMode, developerMode, hideWingsOfMars }: NavVisibility): readonly (readonly [PopupPage, string])[] {
    return [
        ['overview', t(language, 'nav.overview')],
        ['progress', t(language, 'nav.progress')],
        ...(helperMode ? [] : [['automation', t(language, 'nav.automation')] as const]),
        ['game', t(language, 'nav.game')],
        ['autoRefresh', t(language, 'nav.autoRefresh')],
        ...(hideWingsOfMars ? [] : [['droneMission', t(language, 'nav.droneMission')] as const]),
        ['settings', t(language, 'nav.settings')],
        ...(developerMode ? [['developer', t(language, 'nav.developer')] as const] : []),
    ];
}

/** Upstream-compatible alias; hidden Wings of Mars is the fork default. */
export function buildNavigationPages(
    language: UiLanguage,
    helperMode: boolean,
    developerMode: boolean,
    hideWingsOfMars = true,
): readonly (readonly [PopupPage, string])[] {
    return buildNavPages({ language, helperMode, developerMode, hideWingsOfMars });
}

/** Retired tabs stay in the persisted page union so old saved views can be normalized. */
export function shouldRedirectFromRemovedNavPage(page: PopupPage): boolean {
    return page === 'faq' || page === 'community';
}

export interface AppShellProps {
    readonly language: UiLanguage;
    readonly ping: string;
    readonly authenticated: boolean;
    readonly hasEndpoint: boolean;
    readonly helperMode: boolean;
    readonly activePage: PopupPage;
    readonly developerMode: boolean;
    readonly hideWingsOfMars: boolean;
    readonly windowMode?: boolean;
    readonly popupMode?: boolean;
    readonly onOpenSidePanel?: (() => void) | undefined;
    readonly onOpenWindow?: (() => void) | undefined;
    readonly onRefreshAuth?: (() => void | Promise<void>) | undefined;
    readonly onPageChange: (page: PopupPage) => void;
    readonly children: ComponentChildren;
}

export function AppShell({
    language,
    ping,
    authenticated,
    hasEndpoint,
    helperMode,
    activePage,
    developerMode,
    hideWingsOfMars,
    windowMode = false,
    popupMode = false,
    onOpenSidePanel,
    onOpenWindow,
    onRefreshAuth,
    onPageChange,
    children,
}: AppShellProps) {
    const pages = buildNavPages({ language, helperMode, developerMode, hideWingsOfMars });
    const navScrollRef = useRef<HTMLDivElement>(null);
    const [navArrows, setNavArrows] = useState<NavArrowState>({ left: false, right: false });

    const updateNavArrows = useCallback(() => {
        const element = navScrollRef.current;
        if (!element) return;
        const next = navArrowState(element.scrollLeft, element.clientWidth, element.scrollWidth);
        setNavArrows((current) => (
            current.left === next.left && current.right === next.right ? current : next
        ));
    }, []);

    useEffect(() => {
        const element = navScrollRef.current;
        if (!element) return;
        updateNavArrows();
        element.addEventListener('scroll', updateNavArrows, { passive: true });
        window.addEventListener('resize', updateNavArrows);
        const observer = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(updateNavArrows)
            : null;
        observer?.observe(element);
        return () => {
            element.removeEventListener('scroll', updateNavArrows);
            window.removeEventListener('resize', updateNavArrows);
            observer?.disconnect();
        };
    }, [updateNavArrows]);

    useEffect(() => {
        const frame = requestAnimationFrame(updateNavArrows);
        return () => cancelAnimationFrame(frame);
    }, [language, helperMode, developerMode, hideWingsOfMars, updateNavArrows]);

    const scrollNav = (direction: -1 | 1) => {
        const element = navScrollRef.current;
        if (!element) return;
        element.scrollBy({
            left: direction * Math.max(80, Math.round(element.clientWidth * 0.8)),
            behavior: 'smooth',
        });
    };

    const handleNavWheel = (event: WheelEvent) => {
        const element = navScrollRef.current;
        if (!element) return;
        if (element.scrollWidth - element.clientWidth <= 1) return;
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        event.preventDefault();
        element.scrollLeft += event.deltaY;
    };


    return (
        <main class={`v2-shell${windowMode ? ' v2-window-shell' : ''}${popupMode ? ' v2-popup-shell' : ''}`}>
            <BrandHeader>
                <span class={`v2-status v2-status-${ping === 'ok' ? 'ok' : ping === 'error' ? 'error' : ''}`} title={t(language, 'status.pingHint')}>
                    {ping === 'ok' ? t(language, 'status.ok') : ping === 'error' ? t(language, 'status.offline') : '…'}
                </span>
                <button
                    type="button"
                    class={`v2-status v2-status-action ${authenticated ? 'v2-status-ok' : 'v2-status-bad'}`}
                    title={t(language, 'status.authHint')}
                    onClick={() => void onRefreshAuth?.()}
                >
                    {authenticated ? t(language, 'status.auth') : t(language, 'status.needsRefresh')}
                </button>
                <span class={`v2-status ${hasEndpoint ? 'v2-status-ok' : 'v2-status-muted'}`} title={t(language, 'status.endpointHint')}>
                    {hasEndpoint ? t(language, 'status.endpoint') : t(language, 'status.noEndpoint')}
                </span>
                {onOpenSidePanel ? (
                    <button
                        type="button"
                        class="v2-header-action"
                        title={t(language, 'header.openSidePanel')}
                        aria-label={t(language, 'header.openSidePanel')}
                        onClick={onOpenSidePanel}
                    >
                        ▣
                    </button>
                ) : null}
                {onOpenWindow ? (
                    <button
                        type="button"
                        class="v2-header-action"
                        title={t(language, 'header.openWindow')}
                        aria-label={t(language, 'header.openWindow')}
                        onClick={onOpenWindow}
                    >
                        ⧉
                    </button>
                ) : null}
            </BrandHeader>

            <nav class="v2-top-nav">
                <button
                    type="button"
                    class={`v2-nav-arrow${navArrows.left ? '' : ' is-hidden'}`}
                    aria-label={t(language, 'nav.scrollLeft')}
                    title={t(language, 'nav.scrollLeft')}
                    aria-hidden={!navArrows.left}
                    tabIndex={navArrows.left ? 0 : -1}
                    onClick={() => scrollNav(-1)}
                >
                    ‹
                </button>
                <div class="v2-top-nav-scroll" ref={navScrollRef} onWheel={handleNavWheel}>
                    {pages.map(([page, label]) => (
                        <button key={page} type="button" class={activePage === page ? 'active' : ''} onClick={() => onPageChange(page)}>{label}</button>
                    ))}
                </div>
                <button
                    type="button"
                    class={`v2-nav-arrow${navArrows.right ? '' : ' is-hidden'}`}
                    aria-label={t(language, 'nav.scrollRight')}
                    title={t(language, 'nav.scrollRight')}
                    aria-hidden={!navArrows.right}
                    tabIndex={navArrows.right ? 0 : -1}
                    onClick={() => scrollNav(1)}
                >
                    ›
                </button>
            </nav>

            {children}
        </main>
    );
}
