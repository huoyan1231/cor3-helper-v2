import { describe, expect, it } from 'vitest';
import { isSimpleHackUrl, parseSimpleDecryptProgress, scoreSimpleDecryptButton } from './simple-decrypt.js';

describe('scoreSimpleDecryptButton', () => {
    it('prefers decrypt controls over generic start controls', () => {
        expect(scoreSimpleDecryptButton({ text: 'Decrypt', meta: 'DecryptButtonStyled', disabled: false })).toBe(16);
        expect(scoreSimpleDecryptButton({ text: 'Start', meta: '', disabled: false })).toBe(5);
    });

    it('never accepts disabled or destructive controls', () => {
        expect(scoreSimpleDecryptButton({ text: 'Decrypt', meta: '', disabled: true })).toBe(-1);
        expect(scoreSimpleDecryptButton({ text: 'Cancel', meta: '', disabled: false })).toBe(-1);
        expect(scoreSimpleDecryptButton({ text: 'Force decrypt', meta: '', disabled: false })).toBe(-1);
    });

    it('supports localized labels', () => {
        expect(scoreSimpleDecryptButton({ text: '解密', meta: '', disabled: false })).toBe(10);
        expect(scoreSimpleDecryptButton({ text: '开始', meta: '', disabled: false })).toBe(5);
    });
});

describe('parseSimpleDecryptProgress', () => {
    it('reads text first and clamps to 0..100', () => {
        expect(parseSimpleDecryptProgress('Decrypting 42%')).toBe(42);
        expect(parseSimpleDecryptProgress('Decrypting 130%')).toBe(100);
    });

    it('falls back to inline width and aria value', () => {
        expect(parseSimpleDecryptProgress('', [{ style: 'width: 73.4%' }])).toBe(73);
        expect(parseSimpleDecryptProgress('', [{ ariaValueNow: '88' }])).toBe(88);
        expect(parseSimpleDecryptProgress('', [])).toBeNull();
    });
});

describe('isSimpleHackUrl', () => {
    it('matches only the isolated game page', () => {
        expect(isSimpleHackUrl('https://svc-corie.cor3.gg/games/simple-hack?attempt=1')).toBe(true);
        expect(isSimpleHackUrl('https://cor3.gg/games/simple-hack')).toBe(false);
        expect(isSimpleHackUrl('not a url')).toBe(false);
    });
});
