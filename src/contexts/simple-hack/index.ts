import { settingsV1Schema } from '../../contracts/storage.js';
import { isSimpleHackUrl, parseSimpleDecryptProgress, scoreSimpleDecryptButton } from '../../domains/minigame/simple-decrypt.js';
import { SETTINGS_STORAGE_KEY } from '../../infrastructure/storage/settings-repository.js';

const POLL_MS = 300;
const GAME_TIMEOUT_MS = 120_000;
const EXTERNAL_COMPLETE_DELAY_MS = 3_000;
const APP_SELECTOR = [
    '[data-component-name="SimpleDecryptApplication"]',
    '[data-sentry-component="SimpleDecryptApplication"]',
    '[data-component-name="SimpleDecryptionApplication"]',
    '[data-sentry-component="SimpleDecryptionApplication"]',
    '[data-component-name*="SimpleDecrypt"]',
    '[data-sentry-component*="SimpleDecrypt"]',
    '[data-component-name*="SimpleHack"]',
    '[data-sentry-component*="SimpleHack"]',
].join(', ');

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

interface FoundApp {
    readonly app: HTMLElement;
    readonly doc: Document;
}

function getDocuments(): readonly Document[] {
    const docs: Document[] = [document];
    for (const frame of Array.from(document.querySelectorAll('iframe'))) {
        try {
            const frameDocument = frame.contentDocument;
            if (frameDocument && !docs.includes(frameDocument)) docs.push(frameDocument);
        } catch {
            // Cross-origin frames are injected separately.
        }
    }
    return docs;
}

function findApp(): FoundApp | null {
    for (const doc of getDocuments()) {
        const app = doc.querySelector<HTMLElement>(APP_SELECTOR);
        if (app) return { app, doc };
    }
    if (isSimpleHackUrl(location.href)) {
        const root = document.querySelector<HTMLElement>('#root, #app, main') ?? document.body;
        if (root) return { app: root, doc: document };
    }
    return null;
}

function findDecryptButton(app: HTMLElement): HTMLElement | null {
    let best: HTMLElement | null = null;
    let bestScore = 0;
    const nodes = Array.from(app.querySelectorAll<HTMLElement>(
        'button, [role="button"], input[type="button"], input[type="submit"], [data-sentry-element="DecryptButtonStyled"]',
    ));
    for (const element of nodes) {
        const text = element instanceof HTMLInputElement ? element.value : element.textContent ?? '';
        const meta = ['aria-label', 'title', 'data-sentry-element', 'data-component-name', 'class']
            .map((name) => element.getAttribute(name) ?? '')
            .join(' ');
        const disabled = (element as HTMLButtonElement).disabled === true || element.getAttribute('aria-disabled') === 'true';
        const score = scoreSimpleDecryptButton({ text, meta, disabled });
        if (score > bestScore) {
            best = element;
            bestScore = score;
        }
    }
    return best;
}

function getProgress(app: HTMLElement): number | null {
    const bars = Array.from(app.querySelectorAll<HTMLElement>('[style*="width"], [role="progressbar"]')).map((element) => ({
        style: element.getAttribute('style'),
        ariaValueNow: element.getAttribute('aria-valuenow'),
    }));
    return parseSimpleDecryptProgress(app.textContent ?? '', bars);
}

async function readEnabled(): Promise<boolean> {
    try {
        const stored = await chrome.storage.local.get(SETTINGS_STORAGE_KEY);
        const envelope = stored[SETTINGS_STORAGE_KEY] as { schemaVersion?: unknown; data?: unknown } | undefined;
        if (envelope?.schemaVersion !== 1) return false;
        const parsed = settingsV1Schema.safeParse(envelope.data);
        return parsed.success && parsed.data.autoSimpleDecryptEnabled && !parsed.data.helperMode;
    } catch {
        return false;
    }
}

let enabled = false;
let generation = 0;
let handledApp: HTMLElement | null = null;
let handledDocument: Document | null = null;

function setEnabled(next: boolean): void {
    if (enabled === next) return;
    enabled = next;
    generation += 1;
    handledApp = null;
    handledDocument = null;
}

async function solveOnce(app: HTMLElement, doc: Document, runGeneration: number): Promise<void> {
    const started = Date.now();
    let clicked = false;
    let clickedAt = 0;
    console.info('[COR3 Simple Decrypt] external game detected');

    while (Date.now() - started < GAME_TIMEOUT_MS) {
        if (!enabled || generation !== runGeneration) return;
        const found = findApp();
        if (!found) {
            if (clicked) return;
            await sleep(POLL_MS);
            continue;
        }
        if (found.doc !== doc) return;

        if (!clicked) {
            const button = findDecryptButton(found.app);
            if (!button) {
                await sleep(POLL_MS);
                continue;
            }
            button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            clicked = true;
            clickedAt = Date.now();
        }

        const progress = getProgress(found.app);
        if (progress !== null && progress >= 100 && Date.now() - clickedAt >= EXTERNAL_COMPLETE_DELAY_MS) {
            console.info('[COR3 Simple Decrypt] external game reached 100%');
            return;
        }
        await sleep(POLL_MS);
    }
}

async function watch(): Promise<void> {
    while (true) {
        await sleep(POLL_MS);
        if (!enabled) {
            handledApp = null;
            handledDocument = null;
            continue;
        }
        const found = findApp();
        if (!found) {
            handledApp = null;
            handledDocument = null;
            continue;
        }
        if (found.app === handledApp && found.doc === handledDocument) continue;
        handledApp = found.app;
        handledDocument = found.doc;
        generation += 1;
        await solveOnce(found.app, found.doc, generation);
    }
}

void readEnabled().then((initial) => {
    enabled = initial;
    void watch();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || changes[SETTINGS_STORAGE_KEY] === undefined) return;
    void readEnabled().then(setEnabled);
});
