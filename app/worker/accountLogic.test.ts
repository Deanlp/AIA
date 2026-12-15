import { describe, expect, it } from 'vitest';
import { checkGoogleClaims, cleanEmail, cleanSixDigits, escapeHtml, parseJwt, readCookie, sameOrigin, sessionCookie, sixDigits } from './accountLogic.ts';

const b64url = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

describe('sign-in checks', () => {
  it('cleans email addresses', () => {
    expect(cleanEmail('  Thandi@Example.CO.ZA ')).toBe('thandi@example.co.za');
    expect(cleanEmail('no-at-sign')).toBeNull();
    expect(cleanEmail('a b@x.com')).toBeNull();
    expect(cleanEmail('a@localhost')).toBeNull();
    expect(cleanEmail(5)).toBeNull();
  });

  it('makes and reads 6-digit codes', () => {
    expect(sixDigits(new Uint8Array([0, 0, 0, 7]))).toBe('000007');
    expect(sixDigits(new Uint8Array([255, 255, 255, 255]))).toMatch(/^\d{6}$/);
    expect(cleanSixDigits('123 456')).toBe('123456');
    expect(cleanSixDigits('12345')).toBeNull();
  });

  it('checks Google ID token claims', () => {
    const now = 1_800_000_000_000;
    const good = { iss: 'https://accounts.google.com', aud: 'cid', exp: now / 1000 + 600, iat: now / 1000, sub: '1234', email: 'A@b.com', email_verified: true, given_name: 'Ann' };
    expect(checkGoogleClaims(good, 'cid', now)).toEqual({ sub: '1234', email: 'a@b.com', givenName: 'Ann' });
    expect(checkGoogleClaims({ ...good, aud: 'other' }, 'cid', now)).toBeNull();
    expect(checkGoogleClaims({ ...good, iss: 'evil.com' }, 'cid', now)).toBeNull();
    expect(checkGoogleClaims({ ...good, exp: now / 1000 - 3600 }, 'cid', now)).toBeNull();
    expect(checkGoogleClaims({ ...good, email_verified: false }, 'cid', now)).toBeNull();
    expect(checkGoogleClaims(good, '', now)).toBeNull();
  });

  it('splits a JWT', () => {
    const jwt = parseJwt(`${b64url({ alg: 'RS256', kid: 'k1' })}.${b64url({ sub: 'x' })}.c2ln`);
    expect(jwt?.header).toEqual({ alg: 'RS256', kid: 'k1' });
    expect(jwt?.claims).toEqual({ sub: 'x' });
    expect(parseJwt('a.b')).toBeNull();
    expect(parseJwt('!!.??.##')).toBeNull();
  });

  it('reads and writes the session cookie', () => {
    expect(readCookie('a=1; __Host-bg_session=abc; b=2', '__Host-bg_session')).toBe('abc');
    expect(readCookie(null, 'x')).toBeNull();
    expect(sessionCookie('t', 1000)).toContain('HttpOnly; Secure; SameSite=Lax; Max-Age=1');
  });

  it('only accepts changes from the app itself', () => {
    const url = 'https://app.example/api/auth/email';
    expect(sameOrigin(url, 'https://app.example', 'same-origin')).toBe(true);
    expect(sameOrigin(url, 'https://evil.example', 'cross-site')).toBe(false);
    expect(sameOrigin(url, 'https://evil.example', null)).toBe(false);
    expect(sameOrigin(url, null, null)).toBe(false);
  });

  it('escapes text for the email', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });
});
