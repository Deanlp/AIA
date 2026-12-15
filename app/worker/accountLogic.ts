/** Pure helpers for sign-in (Google and emailed code or link), kept apart so they can be unit-tested without Cloudflare. */

/** An emailed code or link works for 20 minutes, and a code allows 5 tries. */
export const CODE_TTL_MS = 20 * 60 * 1000;
export const MAX_CODE_TRIES = 5;
/** At most 5 emails an hour to one address, and 90 a day in all (Resend's free plan allows 100). */
export const MAX_EMAILS_PER_ADDRESS_HOUR = 5;
export const MAX_EMAILS_PER_DAY = 90;
/** Staying signed in on a phone. */
export const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE = '__Host-bg_session';

/** Lower-case, trimmed, one @, a dot in the domain, no spaces; else null. */
export function cleanEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const e = raw.trim().toLowerCase();
  if (e.length > 254 || /\s/.test(e)) return null;
  return /^[^@<>"(),;:]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) ? e : null;
}

/** Six digits, from random bytes. */
export function sixDigits(bytes: Uint8Array): string {
  const n = ((bytes[0]! << 24) | (bytes[1]! << 16) | (bytes[2]! << 8) | bytes[3]!) >>> 0;
  return String(n % 1_000_000).padStart(6, '0');
}

export function cleanSixDigits(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const c = raw.replace(/\s/g, '');
  return /^\d{6}$/.test(c) ? c : null;
}

export function base64UrlToBytes(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export interface Jwt {
  header: { alg?: string; kid?: string };
  claims: Record<string, unknown>;
  signed: Uint8Array<ArrayBuffer>;
  signature: Uint8Array<ArrayBuffer>;
}

/** Splits a JWT. Doesn't check the signature: see verifyGoogleToken in account.ts. */
export function parseJwt(token: unknown): Jwt | null {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const dec = new TextDecoder();
    const header = JSON.parse(dec.decode(base64UrlToBytes(parts[0]!))) as Jwt['header'];
    const claims = JSON.parse(dec.decode(base64UrlToBytes(parts[1]!))) as Record<string, unknown>;
    if (!claims || typeof claims !== 'object') return null;
    return { header, claims, signed: new TextEncoder().encode(`${parts[0]}.${parts[1]}`), signature: base64UrlToBytes(parts[2]!) };
  } catch {
    return null;
  }
}

export interface GoogleIdentity {
  sub: string;
  email: string;
  givenName: string;
}

/** Checks a Google ID token's claims: issued by Google, for this app, not expired, with a confirmed email. */
export function checkGoogleClaims(claims: Record<string, unknown>, clientId: string, nowMs: number): GoogleIdentity | null {
  const iss = claims.iss;
  if (iss !== 'accounts.google.com' && iss !== 'https://accounts.google.com') return null;
  if (!clientId || claims.aud !== clientId) return null;
  if (typeof claims.exp !== 'number' || claims.exp * 1000 < nowMs - 60_000) return null;
  if (typeof claims.iat === 'number' && claims.iat * 1000 > nowMs + 5 * 60_000) return null;
  if (claims.email_verified !== true && claims.email_verified !== 'true') return null;
  const email = cleanEmail(claims.email);
  const sub = typeof claims.sub === 'string' && /^[0-9A-Za-z_-]{1,255}$/.test(claims.sub) ? claims.sub : null;
  if (!email || !sub) return null;
  const givenName = typeof claims.given_name === 'string' ? claims.given_name.trim().slice(0, 40) : '';
  return { sub, email, givenName };
}

/** Reads one cookie's value. */
export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

export function sessionCookie(token: string, maxAgeMs: number): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(maxAgeMs / 1000)}`;
}

export function clearedSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

/** A state-changing request must come from the app's own pages. */
export function sameOrigin(requestUrl: string, origin: string | null, fetchSite: string | null): boolean {
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false;
  if (origin === null) return fetchSite === 'same-origin';
  return origin === new URL(requestUrl).origin;
}

/** Escapes text for the sign-in email's HTML. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
