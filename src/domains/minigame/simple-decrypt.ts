export interface SimpleDecryptButtonCandidate {
    readonly text: string;
    readonly meta: string;
    readonly disabled: boolean;
}

export interface SimpleDecryptProgressBar {
    readonly style?: string | null;
    readonly ariaValueNow?: string | null;
}

const DISALLOWED_BUTTON = /close|cancel|取消|关闭|强制|暴力|brute|force[-_ ]?(?:decrypt|hack)|bypass|skip/i;
const DECRYPT_BUTTON = /decrypt|解密/i;
const START_BUTTON = /start|begin|run|hack|开始|确认|继续|crack|взлом/i;
const PERCENT_TEXT = /(\d{1,3})\s*%/;
const WIDTH_STYLE = /width\s*:\s*(\d{1,3}(?:\.\d+)?)\s*%/i;

function clampPercent(value: number): number {
    return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Scores a candidate control in a Simple Decrypt dialog. Positive means the
 * control is plausible enough to click; non-positive means never click it.
 */
export function scoreSimpleDecryptButton(candidate: SimpleDecryptButtonCandidate): number {
    const { text, meta } = candidate;
    const haystack = `${text} ${meta}`;
    if (candidate.disabled || DISALLOWED_BUTTON.test(haystack)) return -1;
    let score = 0;
    if (DECRYPT_BUTTON.test(haystack)) score += 10;
    else if (START_BUTTON.test(haystack)) score += 5;
    if (/decryptbutton/i.test(meta)) score += 6;
    if (!text.trim() && !meta.trim()) score -= 2;
    return score;
}

/** Reads Simple Decrypt progress from visible text or a progress bar. */
export function parseSimpleDecryptProgress(text: string, bars: readonly SimpleDecryptProgressBar[] = []): number | null {
    const textual = text.match(PERCENT_TEXT);
    if (textual?.[1]) return clampPercent(Number(textual[1]));

    for (const bar of bars) {
        const width = bar.style?.match(WIDTH_STYLE);
        if (width?.[1]) return clampPercent(Number(width[1]));
        const value = bar.ariaValueNow;
        if (value !== null && value !== undefined && value.trim() !== '' && Number.isFinite(Number(value))) {
            return clampPercent(Number(value));
        }
    }
    return null;
}

/** True for the isolated Simple Decrypt game page used by the relay build. */
export function isSimpleHackUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        return parsed.hostname === 'svc-corie.cor3.gg' && parsed.pathname.startsWith('/games/simple-hack');
    } catch {
        return false;
    }
}
