/**
 * Optional sign-in, so a learner's progress can follow them to another phone.
 * Nobody has to sign in: the app works the same without an account.
 *
 *   GET    /api/auth/config                 -> {google: clientId | null, email: boolean}
 *   POST   /api/auth/google  {credential}   -> {account}            (Google ID token from the "Continue with Google" button)
 *   POST   /api/auth/email   {email}        -> {sent: true}         (emails a 6-digit code and a sign-in link)
 *   POST   /api/auth/verify  {email, code} | {token} -> {account}
 *   POST   /api/auth/signout                -> {signedOut: true}
 *   GET    /api/account                     -> {account}
 *   POST   /api/account/sync {snapshot}     -> {snapshot}           (merges with what's saved and returns the result)
 *   DELETE /api/account                     -> {deleted: true}
 *
 * The session is an HttpOnly cookie; the database keeps only a hash of it. Same D1 database as buddy mode.
 * Google sign-in needs the GOOGLE_CLIENT_ID variable; email needs RESEND_API_KEY (secret) and EMAIL_FROM.
 * Without them that way of signing in is simply not offered.
 */
import { cleanSnapshot, mergeSnapshots, type SyncSnapshot } from '../src/lib/syncMerge.ts';
import {
  CODE_TTL_MS,
  MAX_CODE_TRIES,
  MAX_EMAILS_PER_ADDRESS_HOUR,
  MAX_EMAILS_PER_DAY,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  checkGoogleClaims,
  cleanEmail,
  cleanSixDigits,
  clearedSessionCookie,
  escapeHtml,
  parseJwt,
  readCookie,
  sameOrigin,
  sessionCookie,
  sixDigits,
} from './accountLogic.ts';
import { sameHex, toHex } from './logic.ts';
import type { D1Database, Env } from './index.ts';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, google_sub TEXT UNIQUE, first_name TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS account_sessions (
    token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS account_sessions_account ON account_sessions (account_id)`,
  `CREATE TABLE IF NOT EXISTS sign_in_codes (
    id TEXT PRIMARY KEY, email TEXT NOT NULL, code_hash TEXT NOT NULL, link_hash TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, used_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS sign_in_codes_email ON sign_in_codes (email, created_at)`,
  `CREATE INDEX IF NOT EXISTS sign_in_codes_created ON sign_in_codes (created_at)`,
  `CREATE TABLE IF NOT EXISTS account_progress (
    account_id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)`,
];

let schemaReady = false;
async function ensureSchema(db: D1Database) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  schemaReady = true;
}

interface AccountRow {
  id: string;
  email: string;
  google_sub: string | null;
  first_name: string;
}

const publicAccount = (a: AccountRow) => ({ email: a.email, firstName: a.first_name, google: Boolean(a.google_sub) });

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
  });
}
const fail = (status: number, error: string) => json({ error }, status);

const sha256 = async (text: string) => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const randomHex = (bytes: number) => toHex(crypto.getRandomValues(new Uint8Array(bytes)));

async function readJson(request: Request, max: number): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > max) return {};
  try {
    const v: unknown = JSON.parse(text || '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// ---------- Google ----------

interface Jwk {
  kid: string;
  kty: string;
  n: string;
  e: string;
  alg?: string;
}
let googleKeys: { keys: Jwk[]; until: number } | null = null;

async function googleKey(kid: string, at: number): Promise<Jwk | undefined> {
  if (!googleKeys || googleKeys.until < at || !googleKeys.keys.some((k) => k.kid === kid)) {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/certs');
    if (!res.ok) throw new Error('google-keys');
    const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') ?? '')?.[1] ?? 3600);
    googleKeys = { keys: ((await res.json()) as { keys: Jwk[] }).keys, until: at + Math.min(maxAge, 86400) * 1000 };
  }
  return googleKeys.keys.find((k) => k.kid === kid);
}

async function verifyGoogleToken(credential: unknown, clientId: string, at: number) {
  const jwt = parseJwt(credential);
  if (!jwt || jwt.header.alg !== 'RS256' || !jwt.header.kid) return null;
  const jwk = await googleKey(jwt.header.kid, at);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, [
    'verify',
  ]);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, jwt.signature, jwt.signed);
  return ok ? checkGoogleClaims(jwt.claims, clientId, at) : null;
}

// ---------- accounts and sessions ----------

async function findOrCreateAccount(db: D1Database, email: string, at: number, google?: { sub: string; givenName: string }): Promise<AccountRow> {
  let acc = google ? await db.prepare('SELECT * FROM accounts WHERE google_sub = ?').bind(google.sub).first<AccountRow>() : null;
  acc ??= await db.prepare('SELECT * FROM accounts WHERE email = ?').bind(email).first<AccountRow>();
  if (!acc) {
    const id = randomHex(16);
    await db
      .prepare('INSERT INTO accounts (id, email, google_sub, first_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, email, google?.sub ?? null, google?.givenName ?? '', at, at)
      .run();
    return { id, email, google_sub: google?.sub ?? null, first_name: google?.givenName ?? '' };
  }
  if (google && (!acc.google_sub || !acc.first_name)) {
    // Same confirmed email as an email-link account: link Google to it.
    const sub = acc.google_sub ?? google.sub;
    const name = acc.first_name || google.givenName;
    await db.prepare('UPDATE accounts SET google_sub = ?, first_name = ?, updated_at = ? WHERE id = ?').bind(sub, name, at, acc.id).run();
    acc = { ...acc, google_sub: sub, first_name: name };
  }
  return acc;
}

async function startSession(db: D1Database, acc: AccountRow, at: number): Promise<Response> {
  const token = randomHex(32);
  await db.batch([
    db.prepare('DELETE FROM account_sessions WHERE expires_at < ?').bind(at),
    db.prepare('INSERT INTO account_sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(token), acc.id, at, at + SESSION_TTL_MS),
  ]);
  return json({ account: publicAccount(acc) }, 200, { 'set-cookie': sessionCookie(token, SESSION_TTL_MS) });
}

async function signedIn(request: Request, db: D1Database, at: number): Promise<{ acc: AccountRow; tokenHash: string } | null> {
  const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = await sha256(token);
  const acc = await db
    .prepare('SELECT a.* FROM account_sessions s JOIN accounts a ON a.id = s.account_id WHERE s.token_hash = ? AND s.expires_at > ?')
    .bind(tokenHash, at)
    .first<AccountRow>();
  return acc ? { acc, tokenHash } : null;
}

// ---------- email ----------

async function sendSignInEmail(env: Env, to: string, code: string, link: string): Promise<boolean> {
  const text = `Your Life withAI Academy sign-in code is ${code}\n\nOr open this link on the phone you're signing in on:\n${link}\n\nThe code and link work for 20 minutes. If you didn't ask to sign in, you can ignore this email.`;
  const html = `<p>Your Life withAI Academy sign-in code is</p><p style="font-size:28px;font-weight:600;letter-spacing:4px">${escapeHtml(code)}</p>
<p>Or <a href="${escapeHtml(link)}">sign in with this link</a> on the phone you're signing in on.</p>
<p>The code and link work for 20 minutes. If you didn't ask to sign in, you can ignore this email.</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject: 'Your Life withAI Academy sign-in code', text, html }),
  });
  return res.ok;
}

// ---------- routes ----------

/** Handles /api/auth/* and /api/account*; returns null for any other path. */
export async function handleAccountApi(request: Request, env: Env, path: string): Promise<Response | null> {
  if (!path.startsWith('/api/auth/') && path !== '/api/account' && !path.startsWith('/api/account/')) return null;
  const method = request.method;
  const db = env.DB;
  const at = Date.now();
  const googleId = (env.GOOGLE_CLIENT_ID ?? '').trim();
  const emailOn = Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);

  if (method === 'GET' && path === '/api/auth/config') return json({ google: googleId || null, email: emailOn });

  if (method !== 'GET' && !sameOrigin(request.url, request.headers.get('origin'), request.headers.get('sec-fetch-site'))) return fail(403, 'wrong-origin');
  await ensureSchema(db);

  if (method === 'POST' && path === '/api/auth/google') {
    if (!googleId) return fail(404, 'not-switched-on');
    const body = await readJson(request, 8192);
    const who = await verifyGoogleToken(body.credential, googleId, at);
    if (!who) return fail(401, 'google-failed');
    return startSession(db, await findOrCreateAccount(db, who.email, at, { sub: who.sub, givenName: who.givenName }), at);
  }

  if (method === 'POST' && path === '/api/auth/email') {
    if (!emailOn) return fail(404, 'not-switched-on');
    const body = await readJson(request, 1024);
    const email = cleanEmail(body.email);
    if (!email) return fail(400, 'bad-email');
    const counts = await db
      .prepare('SELECT SUM(CASE WHEN email = ? AND created_at > ? THEN 1 ELSE 0 END) AS mine, COUNT(*) AS all_day FROM sign_in_codes WHERE created_at > ?')
      .bind(email, at - 60 * 60 * 1000, at - 24 * 60 * 60 * 1000)
      .first<{ mine: number | null; all_day: number }>();
    if ((counts?.mine ?? 0) >= MAX_EMAILS_PER_ADDRESS_HOUR) return fail(429, 'too-many');
    if ((counts?.all_day ?? 0) >= MAX_EMAILS_PER_DAY) return fail(429, 'busy');
    const id = randomHex(16);
    const code = sixDigits(crypto.getRandomValues(new Uint8Array(4)));
    const linkToken = randomHex(32);
    await db.batch([
      db.prepare('DELETE FROM sign_in_codes WHERE created_at < ?').bind(at - 2 * 24 * 60 * 60 * 1000),
      db
        .prepare('INSERT INTO sign_in_codes (id, email, code_hash, link_hash, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(id, email, await sha256(`${id}:${code}`), await sha256(linkToken), at),
    ]);
    const link = `${new URL(request.url).origin}/signin?token=${linkToken}`;
    if (!(await sendSignInEmail(env, email, code, link))) return fail(502, 'email-failed');
    return json({ sent: true });
  }

  if (method === 'POST' && path === '/api/auth/verify') {
    const body = await readJson(request, 1024);
    type CodeRow = { id: string; email: string; code_hash: string; tries: number };
    let row: CodeRow | null = null;
    if (typeof body.token === 'string' && /^[a-f0-9]{64}$/.test(body.token)) {
      row = await db
        .prepare('SELECT id, email, code_hash, tries FROM sign_in_codes WHERE link_hash = ? AND used_at IS NULL AND created_at > ?')
        .bind(await sha256(body.token), at - CODE_TTL_MS)
        .first<CodeRow>();
    } else {
      const email = cleanEmail(body.email);
      const code = cleanSixDigits(body.code);
      if (!email || !code) return fail(400, 'bad-code');
      // Only the newest code for the address counts, and only for 5 tries.
      const latest = await db
        .prepare('SELECT id, email, code_hash, tries FROM sign_in_codes WHERE email = ? AND used_at IS NULL AND created_at > ? ORDER BY created_at DESC LIMIT 1')
        .bind(email, at - CODE_TTL_MS)
        .first<CodeRow>();
      if (latest && latest.tries < MAX_CODE_TRIES) {
        await db.prepare('UPDATE sign_in_codes SET tries = tries + 1 WHERE id = ?').bind(latest.id).run();
        if (sameHex(latest.code_hash, await sha256(`${latest.id}:${code}`))) row = latest;
      }
    }
    if (!row) return fail(401, 'bad-code');
    await db.prepare('UPDATE sign_in_codes SET used_at = ? WHERE email = ? AND used_at IS NULL').bind(at, row.email).run();
    return startSession(db, await findOrCreateAccount(db, row.email, at), at);
  }

  if (method === 'POST' && path === '/api/auth/signout') {
    const token = readCookie(request.headers.get('cookie'), SESSION_COOKIE);
    if (token) await db.prepare('DELETE FROM account_sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return json({ signedOut: true }, 200, { 'set-cookie': clearedSessionCookie() });
  }

  const me = await signedIn(request, db, at);
  if (!me) return json({ error: 'not-signed-in' }, 401, { 'set-cookie': clearedSessionCookie() });

  if (method === 'GET' && path === '/api/account') return json({ account: publicAccount(me.acc) });

  if (method === 'POST' && path === '/api/account/sync') {
    const body = await readJson(request, 1_500_000);
    const incoming = cleanSnapshot(body.snapshot);
    const saved = await db.prepare('SELECT data FROM account_progress WHERE account_id = ?').bind(me.acc.id).first<{ data: string }>();
    let base: SyncSnapshot = cleanSnapshot(null);
    try {
      if (saved) base = cleanSnapshot(JSON.parse(saved.data));
    } catch {
      /* unreadable: start again from what the phone sent */
    }
    const merged = cleanSnapshot(mergeSnapshots(base, incoming));
    await db
      .prepare('INSERT INTO account_progress (account_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(account_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
      .bind(me.acc.id, JSON.stringify(merged), at)
      .run();
    return json({ snapshot: merged, account: publicAccount(me.acc) });
  }

  if (method === 'DELETE' && path === '/api/account') {
    await db.batch([
      db.prepare('DELETE FROM account_progress WHERE account_id = ?').bind(me.acc.id),
      db.prepare('DELETE FROM account_sessions WHERE account_id = ?').bind(me.acc.id),
      db.prepare('DELETE FROM sign_in_codes WHERE email = ?').bind(me.acc.email),
      db.prepare('DELETE FROM accounts WHERE id = ?').bind(me.acc.id),
    ]);
    return json({ deleted: true }, 200, { 'set-cookie': clearedSessionCookie() });
  }

  return fail(404, 'not-found');
}
