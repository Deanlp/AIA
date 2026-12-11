// Learner accounts: sign up, log in, log out, change or reset a password,
// download data, delete account. Passwords are hashed with PBKDF2-SHA256; sessions are random
// tokens in an HttpOnly cookie, stored in KV only as a SHA-256 hash.

import { esc } from "./markdown.js";
import { layout, html, redirect, messagePage, readForm, CONTACT } from "./views.js";
import { ADMIN_LINK } from "./admin.js";
import { canSendMail, sendMail } from "./mail.js";
import {
  hasStore, getUser, putUser, deleteUser, createSession, readSession, endSession,
  hashPassword, verifyPassword, getProgress, tooMany, hit, clearHits, SESSION_TTL,
  createReset, readReset, endReset, RESET_TTL,
} from "./store.js";

const COOKIE = "aia_session";
const MARKER = "aia_in";

// ---------- Testing phase: sign in with email + promo code ----------
//
// While PROMO_CODES is set (a secret in Cloudflare: Settings → Variables and
// Secrets), learners sign in with their email address and a promo code instead
// of a password. Progress is still saved per email address. Codes are
// separated by commas or spaces and are not case sensitive.
// To go back to email and password: delete the PROMO_CODES secret. Nothing
// else changes, and every account and its progress stays as it is.
export function promoCodes(env) {
  return String((env && env.PROMO_CODES) || "")
    .split(/[\s,]+/)
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
}

export function promoMode(env) {
  return promoCodes(env).length > 0;
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function promoCodeOk(env, code) {
  const c = String(code || "").trim().toUpperCase();
  if (!c) return false;
  let ok = false;
  for (const p of promoCodes(env)) ok = sameText(c, p) || ok;
  return ok;
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 10;

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function getCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return "";
}

function sessionCookie(token, request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL}${secure}`;
}

function clearCookie(request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

// Only allow redirects back into the learning area or account pages.
export function safeNext(value) {
  const v = typeof value === "string" ? value : "";
  return /^\/(learn|account)(\/[\w\-/]*)?(\?[\w=&-]*)?$/.test(v) ? v : "/learn";
}

// Whether currentUser() found a signed-in learner for a request. index.js reads
// it to keep the "aia_in" cookie in step, which the static pages use to show
// Account instead of Log in (see public/js/nav.js).
export const authSeen = new WeakMap();

// Returns { user, token } or null.
export async function currentUser(request, env) {
  const auth = await findUser(request, env);
  authSeen.set(request, !!auth);
  return auth;
}

async function findUser(request, env) {
  if (!hasStore(env)) return null;
  const token = getCookie(request, COOKIE);
  if (!token) return null;
  const session = await readSession(env, token);
  if (!session) return null;
  const user = await getUser(env, session.email);
  if (!user || user.id !== session.uid) return null;
  // A password reset logs out every session made before it.
  if (user.sessions_valid_from && (session.created || "") < user.sessions_valid_from) return null;
  return { user, token };
}

// "aia_in=1" only says "show Account in the menu". It is readable by the page,
// holds no secret and grants nothing: the HttpOnly session cookie still decides
// who is signed in.
export function signedInMarker(request, response) {
  const setCookies = response.headers.getSetCookie ? response.headers.getSetCookie() : [];
  const session = setCookies.find((c) => c.startsWith(`${COOKIE}=`));
  let signedIn;
  if (session !== undefined) signedIn = !session.startsWith(`${COOKIE}=;`);
  else if (authSeen.has(request)) signedIn = authSeen.get(request);
  else return response;
  const has = getCookie(request, MARKER) === "1";
  if (signedIn === has) return response;
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const cookie = signedIn
    ? `${MARKER}=1; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL}${secure}`
    : `${MARKER}=; Path=/; SameSite=Lax; Max-Age=0${secure}`;
  const r = new Response(response.body, response);
  r.headers.append("set-cookie", cookie);
  return r;
}

// ---------- Pages ----------

function authShell(title, intro, form) {
  return `<section class="section auth folder"><div class="wrap auth-grid">
<div><h1>${title}</h1>
<p class="lead">${intro}</p></div>
<div class="auth-card">${form.replace('<form class="form"', '<form class="form tabbed" data-tab="My learning"')}</div>
</div></section>`;
}

function errorBox(msg) {
  return msg ? `<div class="notice notice-error" role="alert">${esc(msg)}</div>` : "";
}

export function loginPage(request, { error = "", email = "", status = 200, env = null } = {}) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  if (promoMode(env)) return promoLoginPage(next, { error, email, status });
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/login">
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required value="${esc(email)}">
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required>
  <button class="btn btn-primary" type="submit">Log in</button>
  <p class="small">New here? <a href="/account/signup?next=${encodeURIComponent(next)}">Create a free account</a>.<br>
  <a href="/account/forgot">Forgot your password?</a></p>
</form>`;
  return html(
    layout({
      title: "Log in",
      active: "login",
      scripts: false,
      body: authShell("Log in to your learning", "Pick up where you left off. Your progress is saved to your account.", form),
    }),
    status
  );
}

// Step 1 of the testing-phase sign-in: email and promo code.
function promoLoginPage(next, { error = "", email = "", code = "", status = 200 } = {}) {
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/login">
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${esc(email)}">
  <label for="promo_code">Promo code <span class="hint">— the code you were given to test the academy</span></label>
  <input id="promo_code" name="promo_code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="60" value="${esc(code)}">
  <button class="btn btn-primary" type="submit">Sign in</button>
  <p class="small">First time? Use the same form. We'll ask for your first name, and your progress is saved to your email address from then on.</p>
</form>`;
  return html(
    layout({
      title: "Sign in",
      active: "login",
      scripts: false,
      body: authShell("Sign in to your learning", "We're testing the academy. Sign in with your email address and your promo code. Your progress is saved to your email address.", form),
    }),
    status
  );
}

// Step 2, for an email address with no account yet: name and the consent boxes.
function promoWelcomePage(next, { error = "", values = {}, status = 200 } = {}) {
  const v = (k) => esc(values[k] || "");
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/login">
  <input type="hidden" name="step" value="create">
  <input type="hidden" name="next" value="${esc(next)}">
  <input type="hidden" name="email" value="${v("email")}">
  <input type="hidden" name="promo_code" value="${v("promo_code")}">
  <p class="small">Signing in as <b>${v("email")}</b>. <a href="/account/login?next=${encodeURIComponent(next)}">Not you?</a></p>
  <label for="first_name">First name</label>
  <input id="first_name" name="first_name" type="text" autocomplete="given-name" required maxlength="60" value="${v("first_name")}">
  <label class="check"><input type="checkbox" name="adult" value="yes" required${values.adult ? " checked" : ""}>
    <span>I am 18 or older.</span></label>
  <label class="check"><input type="checkbox" name="consent_privacy" value="yes" required${values.consent_privacy ? " checked" : ""}>
    <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a>. I agree that the academy keeps my account details and course progress so I can use the learning area.</span></label>
  <label class="check"><input type="checkbox" name="consent_marketing" value="yes"${values.consent_marketing ? " checked" : ""}>
    <span>Optional: email me about new courses and offers. I can unsubscribe at any time.</span></label>
  <button class="btn btn-primary" type="submit">Start learning</button>
</form>`;
  return html(
    layout({
      title: "Welcome",
      active: "login",
      scripts: false,
      body: authShell("Welcome to Life AI Academy", "This is your first time here, so we need your first name. Next time, your email address and promo code are all you need.", form),
    }),
    status
  );
}

export function signupPage(request, { error = "", values = {}, status = 200 } = {}) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next") || values.next);
  const v = (k) => esc(values[k] || "");
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/signup">
  <input type="hidden" name="next" value="${esc(next)}">
  <div class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <label for="first_name">First name</label>
  <input id="first_name" name="first_name" type="text" autocomplete="given-name" required maxlength="60" value="${v("first_name")}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${v("email")}">
  <label for="password">Password <span class="hint">— at least ${MIN_PASSWORD} characters. A short sentence is easy to remember.</span></label>
  <input id="password" name="password" type="password" autocomplete="new-password" required minlength="${MIN_PASSWORD}">
  <label class="check"><input type="checkbox" name="adult" value="yes" required${values.adult ? " checked" : ""}>
    <span>I am 18 or older.</span></label>
  <label class="check"><input type="checkbox" name="consent_privacy" value="yes" required${values.consent_privacy ? " checked" : ""}>
    <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a>. I agree that the academy keeps my account details and course progress so I can use the learning area.</span></label>
  <label class="check"><input type="checkbox" name="consent_marketing" value="yes"${values.consent_marketing ? " checked" : ""}>
    <span>Optional: email me about new courses and offers. I can unsubscribe at any time.</span></label>
  <button class="btn btn-primary" type="submit">Create my account</button>
  <p class="small">Already have an account? <a href="/account/login?next=${encodeURIComponent(next)}">Log in</a>.</p>
</form>`;
  return html(
    layout({
      title: "Create your account",
      active: "learn",
      scripts: false,
      body: authShell(
        "Create your free account",
        "Every course is free to read. A free account saves the lessons you finish, your ticks and quiz scores, and gives you a completion record for each course.",
        form
      ),
    }),
    status
  );
}

// ---------- Actions ----------

export async function handleSignup(request, env) {
  if (!hasStore(env)) return messagePage({ title: "Accounts aren't switched on yet", message: "Please try again later.", status: 503 });
  const form = await readForm(request);
  const values = {
    first_name: clean(form.get("first_name"), 60),
    email: clean(form.get("email"), 120).toLowerCase(),
    adult: form.get("adult") === "yes",
    consent_privacy: form.get("consent_privacy") === "yes",
    consent_marketing: form.get("consent_marketing") === "yes",
    next: safeNext(form.get("next")),
  };
  const password = typeof form.get("password") === "string" ? form.get("password") : "";

  if (clean(form.get("website"), 200) !== "") return redirect("/learn");

  const fail = (error) => signupPage(request, { error, values, status: 400 });
  if (!values.first_name) return fail("Please enter your first name.");
  if (!EMAIL_RE.test(values.email)) return fail("Please enter a valid email address.");
  if (password.length < MIN_PASSWORD) return fail(`Please choose a password of at least ${MIN_PASSWORD} characters.`);
  if (password.length > 200) return fail("That password is too long.");
  if (!values.adult) return fail("Please confirm that you are 18 or older.");
  if (!values.consent_privacy) return fail("Please tick the box to confirm you have read the privacy notice.");

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (await tooMany(env, "signup", ip, 10)) return fail("Too many new accounts from this connection. Please try again in an hour.");

  if (await getUser(env, values.email)) {
    return fail("An account with this email already exists. Please log in instead.");
  }

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    email: values.email,
    first_name: values.first_name,
    track: "individual",
    password: await hashPassword(password),
    consent_privacy_at: now,
    consent_marketing: values.consent_marketing,
    created: now,
  };
  await putUser(env, user);
  await hit(env, "signup", ip, 3600);
  const token = await createSession(env, user);
  return redirect(values.next === "/learn" ? "/learn?welcome=1" : values.next, { "set-cookie": sessionCookie(token, request) });
}

export async function handleLogin(request, env) {
  if (!hasStore(env)) return messagePage({ title: "Accounts aren't switched on yet", message: "Please try again later.", status: 503 });
  const form = await readForm(request);
  if (promoMode(env)) return handlePromoLogin(request, env, form);
  const email = clean(form.get("email"), 120).toLowerCase();
  const password = typeof form.get("password") === "string" ? form.get("password") : "";
  const next = safeNext(form.get("next"));

  const fail = (error, status = 400) => {
    const req = new Request(new URL(`/account/login?next=${encodeURIComponent(next)}`, request.url));
    return loginPage(req, { error, email, status });
  };

  if (!EMAIL_RE.test(email) || !password) return fail("Please enter your email address and password.");
  if (await tooMany(env, "login", email, 8)) return fail("Too many attempts. Please wait 15 minutes and try again.", 429);

  const user = await getUser(env, email);
  const ok = user && (await verifyPassword(password, user.password));
  if (!ok) {
    await hit(env, "login", email, 900);
    return fail("That email and password don't match. Please try again.");
  }
  await clearHits(env, "login", email);
  const token = await createSession(env, user);
  return redirect(next, { "set-cookie": sessionCookie(token, request) });
}

async function handlePromoLogin(request, env, form) {
  const email = clean(form.get("email"), 120).toLowerCase();
  const code = clean(form.get("promo_code"), 60);
  const next = safeNext(form.get("next"));
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const fail = (error, status = 400) => promoLoginPage(next, { error, email, code: "", status });

  if (!EMAIL_RE.test(email) || !code) return fail("Please enter your email address and promo code.");
  if ((await tooMany(env, "promo", email, 8)) || (await tooMany(env, "promo-ip", ip, 30))) {
    return fail("Too many attempts. Please wait 15 minutes and try again.", 429);
  }
  if (!promoCodeOk(env, code)) {
    await hit(env, "promo", email, 900);
    await hit(env, "promo-ip", ip, 900);
    return fail("That promo code isn't right. Please check it and try again.");
  }

  const existing = await getUser(env, email);
  if (existing) {
    await clearHits(env, "promo", email);
    const token = await createSession(env, existing);
    return redirect(next, { "set-cookie": sessionCookie(token, request) });
  }

  // New email address: ask for a first name and the consent boxes first.
  const values = {
    email,
    promo_code: code,
    first_name: clean(form.get("first_name"), 60),
    adult: form.get("adult") === "yes",
    consent_privacy: form.get("consent_privacy") === "yes",
    consent_marketing: form.get("consent_marketing") === "yes",
  };
  if (form.get("step") !== "create") return promoWelcomePage(next, { values });
  const again = (error) => promoWelcomePage(next, { error, values, status: 400 });
  if (clean(form.get("website"), 200) !== "") return redirect("/learn");
  if (!values.first_name) return again("Please enter your first name.");
  if (!values.adult) return again("Please confirm that you are 18 or older.");
  if (!values.consent_privacy) return again("Please tick the box to confirm you have read the privacy notice.");
  if (await tooMany(env, "signup", ip, 10)) return again("Too many new accounts from this connection. Please try again in an hour.");

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    email,
    first_name: values.first_name,
    track: "individual",
    // No password yet. The learner can set one on the account page, which
    // they will need once the testing phase ends.
    password: null,
    promo_code: code.toUpperCase(),
    consent_privacy_at: now,
    consent_marketing: values.consent_marketing,
    created: now,
  };
  await putUser(env, user);
  await hit(env, "signup", ip, 3600);
  await clearHits(env, "promo", email);
  const token = await createSession(env, user);
  return redirect(next === "/learn" ? "/learn?welcome=1" : next, { "set-cookie": sessionCookie(token, request) });
}

export async function handleLogout(request, env, auth) {
  if (auth) await endSession(env, auth.token);
  return redirect("/", { "set-cookie": clearCookie(request) });
}

function hasPassword(user) {
  return Boolean(user.password && user.password.hash);
}

// Confirms a risky step: the password, or for an account without one, the
// email address typed out.
async function confirmed(user, value) {
  if (hasPassword(user)) return verifyPassword(value, user.password);
  return clean(value, 120).toLowerCase() === user.email;
}

export function accountPage(request, auth, { error = "", notice = "", env = null } = {}) {
  const u = auth.user;
  const promo = promoMode(env);
  const created = new Date(u.created).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
  const body = `<section class="section"><div class="wrap narrow">
<span class="eyebrow">Account</span>
<h1>Your account</h1>
${errorBox(error)}${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}
<div class="card">
  <h2 class="h3">Your details</h2>
  <dl class="details">
    <dt>Name</dt><dd>${esc(u.first_name)}</dd>
    <dt>Email</dt><dd>${esc(u.email)}</dd>
    <dt>Course emails</dt><dd>${u.consent_marketing ? "Yes — you can unsubscribe from any email" : "No"}</dd>
    <dt>Member since</dt><dd>${esc(created)}</dd>
  </dl>
  <form method="post" action="/account/logout"><button class="btn btn-ghost" type="submit">Log out</button></form>
  ${env ? ADMIN_LINK(env, u) : ""}
</div>

${hasPassword(u) ? `<div class="card">
  <h2 class="h3">Change your password</h2>
  ${promo ? `<p class="small muted">While we're testing, you sign in with your promo code. Your password still works once testing ends.</p>` : ""}
  <form class="form flat" method="post" action="/account/password">
    <label for="current">Current password</label>
    <input id="current" name="current" type="password" autocomplete="current-password" required>
    <label for="new_password">New password <span class="hint">— at least ${MIN_PASSWORD} characters</span></label>
    <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" required>
    <button class="btn btn-primary" type="submit">Change password</button>
  </form>
</div>` : `<div class="card">
  <h2 class="h3">Set a password</h2>
  <p class="small">${promo ? "You sign in with your promo code while we're testing. Set a password now so you can still sign in when testing ends." : "You don't have a password yet. Set one to sign in with your email address and password."}</p>
  <form class="form flat" method="post" action="/account/password">
    <label for="new_password">Password <span class="hint">— at least ${MIN_PASSWORD} characters. A short sentence is easy to remember.</span></label>
    <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" required>
    <button class="btn btn-primary" type="submit">Save my password</button>
  </form>
</div>`}

<div class="card">
  <h2 class="h3">Your information (POPIA)</h2>
  <p>You can download everything we hold about you in your learning account, or delete it.</p>
  <p><a class="btn btn-ghost" href="/account/export">Download my data</a></p>
  <details class="danger">
    <summary>Delete my account</summary>
    <p>This deletes your account and all your course progress. It cannot be undone.</p>
    <form class="form flat" method="post" action="/account/delete">
      ${hasPassword(u)
        ? `<label for="confirm_password">Type your password to confirm</label>
      <input id="confirm_password" name="password" type="password" autocomplete="current-password" required>`
        : `<label for="confirm_password">Type your email address to confirm</label>
      <input id="confirm_password" name="password" type="email" autocomplete="off" required>`}
      <button class="btn btn-danger" type="submit">Delete my account for good</button>
    </form>
  </details>
</div>
</div></section>`;
  return html(layout({ title: "Your account", user: u, active: "account", scripts: false, body }), error ? 400 : 200);
}

export async function handlePassword(request, env, auth) {
  const form = await readForm(request);
  const current = String(form.get("current") || "");
  const next = String(form.get("new_password") || "");
  const had = hasPassword(auth.user);
  if (had && !(await verifyPassword(current, auth.user.password))) return accountPage(request, auth, { error: "Your current password is not right.", env });
  if (next.length < MIN_PASSWORD || next.length > 200) return accountPage(request, auth, { error: `Please choose a password of at least ${MIN_PASSWORD} characters.`, env });
  auth.user.password = await hashPassword(next);
  auth.user.password_changed = new Date().toISOString();
  await putUser(env, auth.user);
  return accountPage(request, auth, { notice: had ? "Your password has been changed." : "Your password is saved.", env });
}

export async function handleExport(request, env, auth) {
  const { password, ...profile } = auth.user;
  const progress = await getProgress(env, auth.user.id);
  const data = { exported: new Date().toISOString(), profile, progress };
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="my-academy-data.json"',
      "cache-control": "no-store",
    },
  });
}

export async function handleDelete(request, env, auth) {
  const form = await readForm(request);
  if (!(await confirmed(auth.user, String(form.get("password") || "")))) {
    const what = hasPassword(auth.user) ? "That password is not right" : "That isn't your email address";
    return accountPage(request, auth, { error: `${what}, so nothing was deleted.`, env });
  }
  await deleteUser(env, auth.user);
  await endSession(env, auth.token);
  return withCookie(
    messagePage({
      title: "Your account is deleted",
      message: "Your account and course progress have been deleted. Thank you for learning with us.",
      status: 200,
      backHref: "/",
      backLabel: "Back to the home page",
    }),
    clearCookie(request)
  );
}

function withCookie(response, cookie) {
  const r = new Response(response.body, response);
  r.headers.append("set-cookie", cookie);
  return r;
}

// ---------- Forgotten password ----------

const SAME_ANSWER =
  "If there's an account for that address, we've emailed it a link to choose a new password. The link works for one hour. Check your spam folder if it doesn't arrive in a few minutes.";

export function forgotPage(request, env, { error = "", notice = "", email = "", link = "", status = 200 } = {}) {
  const mail = canSendMail(env);
  const form = mail
    ? `${errorBox(error)}${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}${
        link ? `<div class="notice notice-info"><b>Local testing only:</b> <a href="${esc(link)}">open the reset link</a>.</div>` : ""
      }
<form class="form" method="post" action="/account/forgot">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${esc(email)}">
  <button class="btn btn-primary" type="submit">Email me a reset link</button>
  <p class="small">Remembered it? <a href="/account/login">Log in</a>.</p>
</form>`
    : `<div class="form"><p>Email <a href="mailto:${CONTACT}?subject=Password%20reset">${CONTACT}</a> from the address you signed up with, and we'll reset your password.</p>
  <p class="small"><a href="/account/login">Back to log in</a></p></div>`;
  return html(
    layout({
      title: "Forgot your password?",
      active: "login",
      scripts: false,
      body: authShell("Forgot your password?", "Enter the email address you signed up with. We'll send you a link to choose a new password.", form),
    }),
    status
  );
}

function devLink(request, env, token) {
  const url = new URL(request.url);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  return env.DEV_SHOW_RESET_LINK && local ? `${url.origin}/account/reset?token=${token}` : "";
}

export async function handleForgot(request, env) {
  if (!hasStore(env) || !canSendMail(env)) return forgotPage(request, env);
  const form = await readForm(request);
  const email = clean(form.get("email"), 120).toLowerCase();
  if (!EMAIL_RE.test(email)) return forgotPage(request, env, { error: "Please enter a valid email address.", email, status: 400 });

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if ((await tooMany(env, "reset-ip", ip, 10)) || (await tooMany(env, "reset", email, 3))) {
    return forgotPage(request, env, { error: "Too many reset requests. Please wait an hour and try again.", email, status: 429 });
  }
  await hit(env, "reset-ip", ip, 3600);
  await hit(env, "reset", email, 3600);

  // The answer is the same whether or not the account exists, so the page
  // can't be used to find out who has an account.
  const user = await getUser(env, email);
  let link = "";
  if (user) {
    const token = await createReset(env, user);
    const url = `${new URL(request.url).origin}/account/reset?token=${token}`;
    link = devLink(request, env, token);
    await sendMail(env, {
      to: user.email,
      subject: "Choose a new password for Life AI Academy",
      text: `Hi ${user.first_name},

Someone asked to reset the password for your Life AI Academy account. To choose a new password, open this link within the next hour:

${url}

If it wasn't you, you can ignore this email. Your password stays the same.

Life AI Academy`,
    });
  }
  return forgotPage(request, env, { notice: SAME_ANSWER, link });
}

function resetForm(request, token, { error = "", status = 200 } = {}) {
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/reset">
  <input type="hidden" name="token" value="${esc(token)}">
  <label for="new_password">New password <span class="hint">— at least ${MIN_PASSWORD} characters. A short sentence is easy to remember.</span></label>
  <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" required>
  <button class="btn btn-primary" type="submit">Save my new password</button>
</form>`;
  return html(
    layout({ title: "Choose a new password", active: "login", scripts: false, body: authShell("Choose a new password", "This logs you out on every other device.", form) }),
    status,
    { "referrer-policy": "no-referrer" }
  );
}

function expiredLink() {
  return messagePage({
    title: "This link has expired",
    message: `Reset links work once, for ${RESET_TTL / 60} minutes. Please ask for a new one.`,
    status: 400,
    backHref: "/account/forgot",
    backLabel: "Get a new link",
  });
}

export async function resetPage(request, env) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!hasStore(env) || !(await readReset(env, token))) return expiredLink();
  return resetForm(request, token);
}

export async function handleReset(request, env) {
  if (!hasStore(env)) return expiredLink();
  const form = await readForm(request);
  const token = clean(form.get("token"), 100);
  const password = typeof form.get("new_password") === "string" ? form.get("new_password") : "";
  const reset = await readReset(env, token);
  if (!reset) return expiredLink();
  if (password.length < MIN_PASSWORD || password.length > 200) {
    return resetForm(request, token, { error: `Please choose a password of at least ${MIN_PASSWORD} characters.`, status: 400 });
  }
  const user = await getUser(env, reset.email);
  if (!user || user.id !== reset.uid) {
    await endReset(env, token);
    return expiredLink();
  }
  const now = new Date().toISOString();
  user.password = await hashPassword(password);
  user.password_changed = now;
  user.sessions_valid_from = now;
  await putUser(env, user);
  await endReset(env, token);
  await clearHits(env, "login", user.email);
  const session = await createSession(env, user);
  return redirect("/learn", { "set-cookie": sessionCookie(session, request) });
}
