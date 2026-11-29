// Storage for learner accounts, sessions and progress, in Cloudflare KV.
//
// Uses the ACADEMY binding if you add one (a dedicated KV namespace), otherwise
// the existing SIGNUPS namespace. Keys are prefixed so they never clash with
// form sign-ups:
//
//   user:<email>       account record (password stored as a PBKDF2 hash)
//   session:<sha256>   login session, expires after 30 days
//   progress:<userId>  everything the learner has done, in one JSON value
//   rl:<kind>:<id>     short-lived rate-limit counters
//
// KV free plan: 100,000 reads and 1,000 writes per day. Every tick, quiz and
// "mark complete" is one write. Enough for a pilot cohort; move to the Workers
// paid plan (or D1) before running several cohorts at once. See README.

const enc = new TextEncoder();

export const SESSION_TTL = 60 * 60 * 24 * 30; // 30 days

function db(env) {
  const ns = env.ACADEMY || env.SIGNUPS;
  if (!ns) throw new Error("No KV namespace bound (ACADEMY or SIGNUPS).");
  return ns;
}

export function hasStore(env) {
  return Boolean(env.ACADEMY || env.SIGNUPS);
}

async function getJSON(env, key) {
  const v = await db(env).get(key);
  if (!v) return null;
  try { return JSON.parse(v); } catch { return null; }
}

async function putJSON(env, key, value, opts) {
  await db(env).put(key, JSON.stringify(value), opts);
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
      track: user.track || "business",
      consent_marketing: Boolean(user.consent_marketing),
      created: user.created,
    },
  });
}

export async function deleteUser(env, user) {
  await db(env).delete(`user:${user.email}`);
  await db(env).delete(`progress:${user.id}`);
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
  await db(env).delete(`session:${await sha256Hex(token)}`);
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

export async function tooMany(env, kind, id, limit, windowSeconds) {
  const key = `rl:${kind}:${await sha256Hex(id)}`;
  const n = parseInt((await db(env).get(key)) || "0", 10);
  return n >= limit;
}

export async function hit(env, kind, id, windowSeconds) {
  const key = `rl:${kind}:${await sha256Hex(id)}`;
  const n = parseInt((await db(env).get(key)) || "0", 10);
  await db(env).put(key, String(n + 1), { expirationTtl: Math.max(60, windowSeconds) });
}

export async function clearHits(env, kind, id) {
  await db(env).delete(`rl:${kind}:${await sha256Hex(id)}`);
}

// ---------- Listing (admin export) ----------

// Every key with a prefix, with its metadata. KV returns up to 1,000 per page.
export async function listAll(env, prefix) {
  const out = [];
  let cursor;
  do {
    const page = await db(env).list({ prefix, cursor });
    out.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out;
}

export async function getRaw(env, key) {
  return getJSON(env, key);
}
