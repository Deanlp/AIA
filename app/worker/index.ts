/**
 * Life withAI Academy Worker. It only runs for /api/* (see wrangler.jsonc "run_worker_first");
 * every other path is served straight from the static assets.
 *
 * Buddy API (D1 "bettergetter-buddies", schema in ./schema.sql). A learner gets a row only when
 * they invite or join a buddy. The row holds a random id, a hash of the phone's secret, a first name
 * and the dates they learned (last 60). Lessons, answers and badges stay on the phone.
 *
 *   POST   /api/buddy/register      {firstName}         -> {id, secret}
 *   POST   /api/buddy/invite        (auth)              -> {code}
 *   GET    /api/buddy/invite/:code                      -> {firstName}
 *   POST   /api/buddy/accept        (auth) {code}       -> {buddy}
 *   POST   /api/buddy/sync          (auth) {days, firstName?} -> {buddy}
 *   POST   /api/buddy/leave         (auth)              -> {buddy: null}
 *   DELETE /api/buddy/me            (auth)              -> {deleted: true}
 *
 * Optional sign-in and progress sync (/api/auth/*, /api/account*) are in ./account.ts.
 */
import { cleanCode, cleanDays, cleanName, INVITE_TTL_MS, parseAuth, parseDays, randomCode, sameHex, toHex } from './logic.ts';
import { handleAccountApi } from './account.ts';

// Minimal Cloudflare types, so the app needs no extra packages.
export interface D1Result<T> {
  results: T[];
}
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<unknown>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
export interface Env {
  DB: D1Database;
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Optional sign-in (worker/account.ts). Each way of signing in is offered only when its settings are there. */
  GOOGLE_CLIENT_ID?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

interface LearnerRow {
  id: string;
  secret_hash: string;
  first_name: string;
  days: string;
  buddy_id: string | null;
}

type Buddy = { firstName: string; days: string[] } | null;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  });
const fail = (status: number, error: string) => json({ error }, status);

async function sha256(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

function randomHex(bytes: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > 4096) return {};
  try {
    const v: unknown = JSON.parse(text || '{}');
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function authed(request: Request, db: D1Database): Promise<LearnerRow | null> {
  const auth = parseAuth(request.headers.get('authorization'));
  if (!auth) return null;
  const row = await db.prepare('SELECT * FROM buddy_learners WHERE id = ?').bind(auth.id).first<LearnerRow>();
  if (!row) return null;
  return sameHex(row.secret_hash, await sha256(auth.secret)) ? row : null;
}

async function buddyOf(db: D1Database, me: LearnerRow): Promise<Buddy> {
  if (!me.buddy_id) return null;
  const b = await db.prepare('SELECT first_name, days, buddy_id FROM buddy_learners WHERE id = ?').bind(me.buddy_id).first<LearnerRow>();
  // A buddy who left or deleted their data no longer counts.
  if (!b || b.buddy_id !== me.id) return null;
  return { firstName: b.first_name, days: parseDays(b.days) };
}

async function unpair(db: D1Database, me: LearnerRow, at: number) {
  const stmts = [db.prepare('UPDATE buddy_learners SET buddy_id = NULL, updated_at = ? WHERE id = ?').bind(at, me.id)];
  if (me.buddy_id) {
    stmts.push(db.prepare('UPDATE buddy_learners SET buddy_id = NULL, updated_at = ? WHERE id = ? AND buddy_id = ?').bind(at, me.buddy_id, me.id));
  }
  await db.batch(stmts);
}

async function handleApi(request: Request, env: Env, path: string): Promise<Response> {
  const db = env.DB;
  const method = request.method;
  const at = Date.now();

  if (method === 'POST' && path === '/api/buddy/register') {
    const body = await readBody(request);
    const id = randomHex(16);
    const secret = randomHex(32);
    await db
      .prepare('INSERT INTO buddy_learners (id, secret_hash, first_name, days, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, await sha256(secret), cleanName(body.firstName), '[]', at, at)
      .run();
    return json({ id, secret });
  }

  const inviteMatch = /^\/api\/buddy\/invite\/([A-Za-z0-9]+)$/.exec(path);
  if (method === 'GET' && inviteMatch) {
    const code = cleanCode(inviteMatch[1]);
    if (!code) return fail(404, 'not-found');
    const row = await db
      .prepare('SELECT l.first_name AS first_name FROM buddy_invites i JOIN buddy_learners l ON l.id = i.inviter_id WHERE i.code = ? AND i.created_at > ?')
      .bind(code, at - INVITE_TTL_MS)
      .first<{ first_name: string }>();
    return row ? json({ firstName: row.first_name }) : fail(404, 'not-found');
  }

  const me = await authed(request, db);
  if (!me) return fail(401, 'not-signed-in');

  if (method === 'POST' && path === '/api/buddy/invite') {
    if (me.buddy_id && (await buddyOf(db, me))) return fail(409, 'you-have-a-buddy');
    const code = randomCode(crypto.getRandomValues(new Uint8Array(16)));
    // One open invite per learner: a new one replaces the old.
    await db.batch([
      db.prepare('DELETE FROM buddy_invites WHERE inviter_id = ? OR created_at < ?').bind(me.id, at - INVITE_TTL_MS),
      db.prepare('INSERT INTO buddy_invites (code, inviter_id, created_at) VALUES (?, ?, ?)').bind(code, me.id, at),
    ]);
    return json({ code });
  }

  if (method === 'POST' && path === '/api/buddy/accept') {
    const body = await readBody(request);
    const code = cleanCode(body.code);
    if (!code) return fail(404, 'not-found');
    const invite = await db
      .prepare('SELECT inviter_id FROM buddy_invites WHERE code = ? AND created_at > ?')
      .bind(code, at - INVITE_TTL_MS)
      .first<{ inviter_id: string }>();
    if (!invite) return fail(404, 'not-found');
    if (invite.inviter_id === me.id) return fail(409, 'own-invite');
    if (await buddyOf(db, me)) return fail(409, 'you-have-a-buddy');
    const inviter = await db.prepare('SELECT * FROM buddy_learners WHERE id = ?').bind(invite.inviter_id).first<LearnerRow>();
    if (!inviter) return fail(404, 'not-found');
    if (await buddyOf(db, inviter)) return fail(409, 'they-have-a-buddy');
    await db.batch([
      db.prepare('UPDATE buddy_learners SET buddy_id = ?, updated_at = ? WHERE id = ?').bind(inviter.id, at, me.id),
      db.prepare('UPDATE buddy_learners SET buddy_id = ?, updated_at = ? WHERE id = ?').bind(me.id, at, inviter.id),
      db.prepare('DELETE FROM buddy_invites WHERE inviter_id IN (?, ?)').bind(inviter.id, me.id),
    ]);
    return json({ buddy: { firstName: inviter.first_name, days: parseDays(inviter.days) } });
  }

  if (method === 'POST' && path === '/api/buddy/sync') {
    const body = await readBody(request);
    const days = cleanDays(body.days);
    const name = typeof body.firstName === 'string' ? cleanName(body.firstName) : me.first_name;
    await db.prepare('UPDATE buddy_learners SET days = ?, first_name = ?, updated_at = ? WHERE id = ?').bind(JSON.stringify(days), name, at, me.id).run();
    return json({ buddy: await buddyOf(db, me) });
  }

  if (method === 'POST' && path === '/api/buddy/leave') {
    await unpair(db, me, at);
    return json({ buddy: null });
  }

  if (method === 'DELETE' && path === '/api/buddy/me') {
    await unpair(db, me, at);
    await db.batch([
      db.prepare('DELETE FROM buddy_invites WHERE inviter_id = ?').bind(me.id),
      db.prepare('DELETE FROM buddy_learners WHERE id = ?').bind(me.id),
    ]);
    return json({ deleted: true });
  }

  return fail(404, 'not-found');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return (await handleAccountApi(request, env, path)) ?? (await handleApi(request, env, path));
    } catch {
      return fail(500, 'server-error');
    }
  },
};
