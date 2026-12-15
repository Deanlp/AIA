import { describe, expect, it } from 'vitest';
import { CODE_LENGTH, MAX_DAYS, MAX_NAME, cleanCode, cleanDays, cleanName, parseAuth, parseDays, randomCode, sameHex } from './logic.ts';

describe('buddy API input checks', () => {
  it('cleans names', () => {
    expect(cleanName('  Thandi  ')).toBe('Thandi');
    expect(cleanName('<b>Sam</b>\u0000')).toBe('bSam/b');
    expect(cleanName('x'.repeat(50))).toHaveLength(MAX_NAME);
    expect(cleanName(42)).toBe('');
  });
  it('keeps only valid, unique, newest dates', () => {
    expect(cleanDays(['2026-12-02', '2026-12-01', '2026-12-02', 'nope', '2026-13-01', 5])).toEqual(['2026-12-01', '2026-12-02']);
    const many = Array.from({ length: 90 }, (_, i) => `2026-${String(Math.floor(i / 28) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`);
    expect(cleanDays(many)).toHaveLength(MAX_DAYS);
    expect(cleanDays('2026-12-01')).toEqual([]);
    expect(parseDays('not json')).toEqual([]);
  });
  it('makes readable invite codes and checks them', () => {
    const code = randomCode(new Uint8Array(16).map((_, i) => i * 37));
    expect(code).toHaveLength(CODE_LENGTH);
    expect(cleanCode(code.toLowerCase())).toBe(code);
    expect(cleanCode('ABC')).toBeNull();
    expect(cleanCode('ABCDEFG0')).toBeNull(); // 0 is never used
  });
  it('reads the auth header', () => {
    const id = 'a'.repeat(32);
    const secret = 'b'.repeat(64);
    expect(parseAuth(`Bearer ${id}.${secret}`)).toEqual({ id, secret });
    expect(parseAuth(`Bearer ${id}`)).toBeNull();
    expect(parseAuth(null)).toBeNull();
  });
  it('compares hashes', () => {
    expect(sameHex('abc', 'abc')).toBe(true);
    expect(sameHex('abc', 'abd')).toBe(false);
    expect(sameHex('abc', 'ab')).toBe(false);
  });
});
