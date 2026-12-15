/** Pure helpers for the buddy API, kept apart so they can be unit-tested without Cloudflare. */

export const MAX_DAYS = 60;
export const MAX_NAME = 30;
export const INVITE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
/** No 0/O, 1/I/L: easy to read out. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 8;

/** Trims, drops control characters and angle brackets, and caps the length. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\p{Cc}\p{Cf}<>]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
}

const DAY_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Valid, unique, sorted, newest MAX_DAYS dates. Anything else is dropped. */
export function cleanDays(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const ok = new Set(raw.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)));
  return [...ok].sort().slice(-MAX_DAYS);
}

export function parseDays(json: string | null | undefined): string[] {
  try {
    return cleanDays(JSON.parse(json ?? '[]'));
  } catch {
    return [];
  }
}

export function cleanCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const c = raw.trim().toUpperCase();
  return c.length === CODE_LENGTH && [...c].every((ch) => CODE_ALPHABET.includes(ch)) ? c : null;
}

export function randomCode(bytes: Uint8Array): string {
  return [...bytes.slice(0, CODE_LENGTH)].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

export function toHex(buf: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** "Bearer <id>.<secret>" -> parts, or null. */
export function parseAuth(header: string | null): { id: string; secret: string } | null {
  const m = /^Bearer ([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(header ?? '');
  return m ? { id: m[1]!, secret: m[2]! } : null;
}

/** Constant-time compare for equal-length hex strings. */
export function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
