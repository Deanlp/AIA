// Storage for learner accounts, sessions, password resets and progress.
//
// Two back ends:
//
// - Cloudflare D1 (the DB binding), when you add one. Recommended: the free
//   plan allows 100,000 writes a day, so ticks and quiz scores never run out.
// - Cloudflare KV otherwise: the ACADEMY binding if you add one, or the
//   existing SIGNUPS namespace. The KV free plan allows only 1,000 writes a
//   day, and every tick, quiz score and finished lesson is one write.
//
// When D1 is added to a site that already has learners in KV, nothing needs
// copying by hand: an account or its progress that isn't in D1 yet is read
// from KV and copied into D1 the first time it is used. Website form sign-ups
// stay in KV.
//
// Keys:
//   user:<email>       account record (password stored as a PBKDF2 hash)
//   session:<sha256>   login session, expires after 30 days
//   reset:<sha256>     password-reset link, expires after 1 hour, single use
//   link:<sha256>      emailed sign-in, new-account or confirm-email link,
//                      single use (see LINK_TTL)
//   progress:<userId>  everything the learner has done, in one JSON value
//   rl:<kind>:<id>     short-lived rate-limit counters

const enc = new TextEncoder();

export const SESSION_TTL = 60 * 60 * 24 * 30; // 30 days
export const RESET_TTL = 60 * 60; // 1 hour
// How long each kind of emailed link works, in seconds.
export const LINK_TTL = {
  signin: 20 * 60, // "email me a sign-in link"
  signup: 20 * 60, // same, for an address with no account yet
  confirm: 24 * 60 * 60, // "confirm your email address" after signing up
};

function kv(env) {
  return env.ACADEMY || env.SIGNUPS || null;
}

export function hasStore(env) {
  return Boolean(env.DB || kv(env));
}

// ---------- D1 ----------

// Created on first use, once per Worker instance. Safe to run again.
let tableReady = null;
function d1(env) {
  if (!env.DB) return null;
  tableReady ||= env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, meta TEXT, exp INTEGER)"
  ).run().catch((err) => { tableReady = null; throw err; });
  return tableReady.then(() => env.DB);
}

// Keys copied from KV into D1 the first time they're read.
const MIGRATE = ["user:", "progress:"];
// Keys whose old KV copy is also deleted (they may have been made before D1).
const LEGACY = ["user:", "progress:", "session:"];
const starts = (key, list) => list.some((p) => key.startsWith(p));
const nowSec = () => Math.floor(Date.now() / 1000);

async function rawGet(env, key) {
  const db = await d1(env);
  if (db) {
    const row = await db.prepare("SELECT v, exp FROM kv WHERE k = ?").bind(key).first();
    if (row) {
      if (row.exp && row.exp <= nowSec()) {
        await db.prepare("DELETE FROM kv WHERE k = ?").bind(key).run();
        return null;
      }
      return row.v;
    }
    const ns = kv(env);
    if (!ns) return null;
    const old = await ns.getWithMetadata(key);
    if (old.value !== null && starts(key, MIGRATE)) {
      await db.prepare("INSERT OR IGNORE INTO kv (k, v, meta, exp) VALUES (?, ?, ?, NULL)")
        .bind(key, old.value, old.metadata ? JSON.stringify(old.metadata) : null).run();
    }
    return old.value;
  }
  const ns = kv(env);
  if (!ns) throw new Error("No storage bound (DB, ACADEMY or SIGNUPS).");
  return ns.get(key);
}

async function rawPut(env, key, value, opts = {}) {
  const db = await d1(env);
  if (db) {
    const exp = opts.expirationTtl ? nowSec() + opts.expirationTtl : null;
    await db.prepare("INSERT OR REPLACE INTO kv (k, v, meta, exp) VALUES (?, ?, ?, ?)")
      .bind(key, value, opts.metadata ? JSON.stringify(opts.metadata) : null, exp).run();
    // Now and then, clear out expired sessions, links and counters.
    if (Math.random() < 0.02) {
      await db.prepare("DELETE FROM kv WHERE exp IS NOT NULL AND exp <= ?").bind(nowSec()).run();
    }
    return;
  }
  const ns = kv(env);
  if (!ns) throw new Error("No storage bound (DB, ACADEMY or SIGNUPS).");
  await ns.put(key, value, opts);
}

async function rawDelete(env, key) {
  const db = await d1(env);
  if (db) {
    await db.prepare("DELETE FROM kv WHERE k = ?").bind(key).run();
    if (!starts(key, LEGACY) || !kv(env)) return;
  }
  await kv(env).delete(key);
}

// Reads a key and deletes it in one step, so a single-use link can't be used
// twice at the same moment. (On KV, which has no such step, it's best effort.)
async function takeRaw(env, key) {
  const db = await d1(env);
  if (db) {
    const row = await db.prepare("DELETE FROM kv WHERE k = ? RETURNING v, exp").bind(key).first();
    if (row) return row.exp && row.exp <= nowSec() ? null : row.v;
  }
  const ns = kv(env);
  if (!ns) return null;
  const v = await ns.get(key);
  if (v !== null) await ns.delete(key);
  return v;
}

async function getJSON(env, key) {
  const v = await rawGet(env, key);
  if (!v) return null;
  try { return JSON.parse(v); } catch { return null; }
}

async function putJSON(env, key, value, opts) {
  await rawPut(env, key, JSON.stringify(value), opts);
}

// ---------- Crypto helpers ----------

function b64(buf) {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function b64url(buf) {
  return b64(buf).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// Workers caps PBKDF2 at 100,000 iterations.
const ITERATIONS = 100000;

export async function hashPassword(password, saltB64, iterations = ITERATIONS) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return { salt: b64(salt), hash: b64(bits), iter: iterations };
}

export async function verifyPassword(password, pw) {
  if (!pw || !pw.salt || !pw.hash) return false;
  const h = await hashPassword(password, pw.salt, pw.iter || ITERATIONS);
  return safeEqual(h.hash, pw.hash);
}

// ---------- Users ----------

export function getUser(env, email) {
  return getJSON(env, `user:${email}`);
}

export function putUser(env, user) {
  return putJSON(env, `user:${user.email}`, user, {
    metadata: {
      kind: "learner",
      first_name: user.first_name,
      consent_marketing: Boolean(user.consent_marketing),
      created: user.created,
    },
  });
}

export async function deleteUser(env, user) {
  await rawDelete(env, `user:${user.email}`);
  await rawDelete(env, `progress:${user.id}`);
}

// ---------- Sessions ----------

export async function createSession(env, user) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const key = `session:${await sha256Hex(token)}`;
  await putJSON(env, key, { email: user.email, uid: user.id, created: new Date().toISOString() }, {
    expirationTtl: SESSION_TTL,
  });
  return token;
}

export async function readSession(env, token) {
  if (!token || token.length > 100) return null;
  return getJSON(env, `session:${await sha256Hex(token)}`);
}

export async function endSession(env, token) {
  if (!token) return;
  await rawDelete(env, `session:${await sha256Hex(token)}`);
}

// ---------- Password reset links ----------

// Returns the token to put in the emailed link. Only its hash is stored.
export async function createReset(env, user) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await putJSON(env, `reset:${await sha256Hex(token)}`, { email: user.email, uid: user.id, created: new Date().toISOString() }, {
    expirationTtl: RESET_TTL,
  });
  return token;
}

export async function readReset(env, token) {
  if (!token || token.length > 100) return null;
  return getJSON(env, `reset:${await sha256Hex(token)}`);
}

export async function endReset(env, token) {
  if (!token) return;
  await rawDelete(env, `reset:${await sha256Hex(token)}`);
}

// Takes a reset link (single use). Returns null if it is unknown or used.
export async function takeReset(env, token) {
  if (!token || token.length > 100) return null;
  const v = await takeRaw(env, `reset:${await sha256Hex(token)}`);
  try { return v ? JSON.parse(v) : null; } catch { return null; }
}

// ---------- Emailed links (sign in, new account, confirm email) ----------

// `data` is { email, uid?, next?, promo_code? }. Returns the token to put in
// the emailed link. Only its hash is stored.
export async function createLink(env, purpose, data) {
  if (!LINK_TTL[purpose]) throw new Error(`Unknown link purpose: ${purpose}`);
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await putJSON(env, `link:${await sha256Hex(token)}`, { ...data, purpose, created: new Date().toISOString() }, {
    expirationTtl: LINK_TTL[purpose],
  });
  return token;
}

// Looks at a link without using it up (for the page the link opens).
export async function readLink(env, token) {
  if (!token || token.length > 100) return null;
  return getJSON(env, `link:${await sha256Hex(token)}`);
}

// Uses a link up. Returns its record, or null if it is unknown, expired or
// already used.
export async function takeLink(env, token) {
  if (!token || token.length > 100) return null;
  const v = await takeRaw(env, `link:${await sha256Hex(token)}`);
  try { return v ? JSON.parse(v) : null; } catch { return null; }
}

// ---------- Progress ----------

export async function getProgress(env, uid) {
  const p = (await getJSON(env, `progress:${uid}`)) || {};
  p.courses = p.courses || {};
  p.brain = p.brain || {};
  p.notes = p.notes || {};
  return p;
}

export function putProgress(env, uid, progress) {
  progress.updated = new Date().toISOString();
  return putJSON(env, `progress:${uid}`, progress);
}

// ---------- Rate limiting (best effort; KV is eventually consistent) ----------

export async function tooMany(env, kind, id, limit) {
  const key = `rl:${kind}:${await sha256Hex(id)}`;
  const n = parseInt((await rawGet(env, key)) || "0", 10);
  return n >= limit;
}

export async function hit(env, kind, id, windowSeconds) {
  const key = `rl:${kind}:${await sha256Hex(id)}`;
  const n = parseInt((await rawGet(env, key)) || "0", 10);
  await rawPut(env, key, String(n + 1), { expirationTtl: Math.max(60, windowSeconds) });
}

export async function clearHits(env, kind, id) {
  await rawDelete(env, `rl:${kind}:${await sha256Hex(id)}`);
}

// ---------- Listing (admin export) ----------

// Every key with a prefix, with its metadata, from D1 and KV together (each
// key once). KV returns up to 1,000 per page.
export async function listAll(env, prefix) {
  const out = [];
  const seen = new Set();
  const db = await d1(env);
  if (db) {
    const like = prefix.replace(/[\\%_]/g, (c) => "\\" + c) + "%";
    const { results } = await db
      .prepare("SELECT k, meta FROM kv WHERE k LIKE ? ESCAPE '\\' AND (exp IS NULL OR exp > ?) ORDER BY k")
      .bind(like, nowSec())
      .all();
    for (const r of results) {
      seen.add(r.k);
      out.push({ name: r.k, metadata: r.meta ? JSON.parse(r.meta) : undefined });
    }
  }
  const ns = kv(env);
  if (!ns) return out;
  let cursor;
  do {
    const page = await ns.list({ prefix, cursor });
    for (const k of page.keys) if (!seen.has(k.name)) out.push(k);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out;
}

export async function getRaw(env, key) {
  return getJSON(env, key);
}

// ---------- Counts ----------
// Plain running totals that hold nothing about any person, such as how many
// times invite links were opened. Key "count:<name>". With D1 the add is done
// in one statement, so two visits at once both count; with KV alone a rare
// clash can lose one.
export async function addToCount(env, name) {
  const key = `count:${name}`;
  const db = await d1(env);
  if (db) {
    await db.prepare(
      "INSERT INTO kv (k, v, meta, exp) VALUES (?, '1', NULL, NULL) ON CONFLICT(k) DO UPDATE SET v = CAST(CAST(v AS INTEGER) + 1 AS TEXT)"
    ).bind(key).run();
    return;
  }
  const ns = kv(env);
  if (!ns) return;
  const now = parseInt((await ns.get(key)) || "0", 10) || 0;
  await ns.put(key, String(now + 1));
}

export async function readCount(env, name) {
  const key = `count:${name}`;
  const db = await d1(env);
  if (db) {
    const row = await db.prepare("SELECT v FROM kv WHERE k = ?").bind(key).first();
    return parseInt((row && row.v) || "0", 10) || 0;
  }
  const ns = kv(env);
  return ns ? parseInt((await ns.get(key)) || "0", 10) || 0 : 0;
}
