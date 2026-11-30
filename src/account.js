// Learner accounts: sign up, log in, log out, change password, download data,
// delete account. Passwords are hashed with PBKDF2-SHA256; sessions are random
// tokens in an HttpOnly cookie, stored in KV only as a SHA-256 hash.

import { esc } from "./markdown.js";
import { layout, html, redirect, messagePage, readForm, CONTACT } from "./views.js";
import { TRACKS, trackOf } from "./content.js";
import { ADMIN_LINK } from "./admin.js";
import {
  hasStore, getUser, putUser, deleteUser, createSession, readSession, endSession,
  hashPassword, verifyPassword, getProgress, tooMany, hit, clearHits, SESSION_TTL,
} from "./store.js";

const COOKIE = "aia_session";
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

// Returns { user, token } or null.
export async function currentUser(request, env) {
  if (!hasStore(env)) return null;
  const token = getCookie(request, COOKIE);
  if (!token) return null;
  const session = await readSession(env, token);
  if (!session) return null;
  const user = await getUser(env, session.email);
  if (!user || user.id !== session.uid) return null;
  return { user, token };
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

export function loginPage(request, { error = "", email = "", status = 200 } = {}) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/login">
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required value="${esc(email)}">
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required>
  <button class="btn btn-primary" type="submit">Log in</button>
  <p class="small">New here? <a href="/account/signup?next=${encodeURIComponent(next)}">Create a free account</a>.<br>
  Forgot your password? Email <a href="mailto:${CONTACT}?subject=Password%20reset">${CONTACT}</a> from the address you signed up with and we'll reset it.</p>
</form>`;
  return html(
    layout({
      title: "Log in",
      active: "learn",
      scripts: false,
      body: authShell("Log in to your learning", "Pick up where you left off. Your progress is saved to your account.", form),
    }),
    status
  );
}

export function signupPage(request, { error = "", values = {}, status = 200 } = {}) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next") || values.next);
  const v = (k) => esc(values[k] || "");
  const pre = values.track || (["business", "individual"].includes(url.searchParams.get("track")) ? url.searchParams.get("track") : "");
  const programme = `<fieldset class="programme">
    <legend>Where would you like to start?</legend>
    <label class="prog"><input type="radio" name="track" value="business" required${pre === "business" ? " checked" : ""}>
      <span><b>AI for your business</b><br><span class="hint">For owners of small businesses: Stage 1 (the AI Kickstart), Stage 2 and the optional automation course.</span></span></label>
    <label class="prog"><input type="radio" name="track" value="individual" required${pre === "individual" ? " checked" : ""}>
      <span><b>AI for Everyday Life</b><br><span class="hint">For individuals: use AI safely in your personal life, build a second brain and your own website.</span></span></label>
    <p class="hint">One account covers both. After you log in, switch between the business courses and the personal course with the toggle at the top.</p>
  </fieldset>`;
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/signup">
  <input type="hidden" name="next" value="${esc(next)}">
  ${programme}
  <div class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <label for="first_name">First name</label>
  <input id="first_name" name="first_name" type="text" autocomplete="given-name" required maxlength="60" value="${v("first_name")}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${v("email")}">
  <label for="password">Password <span class="hint">— at least ${MIN_PASSWORD} characters. A short sentence is easy to remember.</span></label>
  <input id="password" name="password" type="password" autocomplete="new-password" required minlength="${MIN_PASSWORD}">
  <label for="business_type">What kind of business do you run? <span class="hint">(business programme only, optional)</span></label>
  <select id="business_type" name="business_type">
    <option value="">Choose one</option>
    ${["Trades and services", "Professional practice", "Hospitality", "Retail or online shop", "Creative or content", "Other"]
      .map((o) => `<option${values.business_type === o ? " selected" : ""}>${o}</option>`)
      .join("")}
  </select>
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
      theme: pre === "individual" ? "personal" : "",
      body: authShell(
        "Create your account",
        pre === "individual"
          ? "Free with your account: Lessons 1 and 4 of the <b>Personal Track</b>, including <b>Stay safe and spot fakes</b>, with your progress saved. Enrolled already? You'll enter your access code once, on the course page."
          : pre === "business"
          ? "Your account saves your progress through every business course. Lessons 1 and 2 of Stage 1 are free to read straight away."
          : "One free account covers both programmes and saves your progress in every course.",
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
    business_type: clean(form.get("business_type"), 60),
    track: ["business", "individual"].includes(form.get("track")) ? form.get("track") : "",
    adult: form.get("adult") === "yes",
    consent_privacy: form.get("consent_privacy") === "yes",
    consent_marketing: form.get("consent_marketing") === "yes",
    next: safeNext(form.get("next")),
  };
  const password = typeof form.get("password") === "string" ? form.get("password") : "";

  if (clean(form.get("website"), 200) !== "") return redirect("/learn");

  const fail = (error) => signupPage(request, { error, values, status: 400 });
  if (!values.track) return fail("Please choose where you would like to start.");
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
    track: values.track,
    business_type: values.track === "business" ? values.business_type : "",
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

export async function handleLogout(request, env, auth) {
  if (auth) await endSession(env, auth.token);
  return redirect("/", { "set-cookie": clearCookie(request) });
}

export function accountPage(request, auth, { error = "", notice = "", env = null } = {}) {
  const u = auth.user;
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
    <dt>Started with</dt><dd>${esc(TRACKS[trackOf(u)].name)}</dd>
    ${trackOf(u) === "business" ? `<dt>Business type</dt><dd>${esc(u.business_type || "Not given")}</dd>` : ""}
    <dt>Course emails</dt><dd>${u.consent_marketing ? "Yes — you can unsubscribe from any email" : "No"}</dd>
    <dt>Member since</dt><dd>${esc(created)}</dd>
  </dl>
  <form method="post" action="/account/logout"><button class="btn btn-ghost" type="submit">Log out</button></form>
  ${env ? ADMIN_LINK(env, u) : ""}
</div>

<div class="card">
  <h2 class="h3">Change your password</h2>
  <form class="form flat" method="post" action="/account/password">
    <label for="current">Current password</label>
    <input id="current" name="current" type="password" autocomplete="current-password" required>
    <label for="new_password">New password <span class="hint">— at least ${MIN_PASSWORD} characters</span></label>
    <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" required>
    <button class="btn btn-primary" type="submit">Change password</button>
  </form>
</div>

<div class="card">
  <h2 class="h3">Your information (POPIA)</h2>
  <p>You can download everything we hold about you in your learning account, or delete it.</p>
  <p><a class="btn btn-ghost" href="/account/export">Download my data</a></p>
  <details class="danger">
    <summary>Delete my account</summary>
    <p>This deletes your account and all your course progress. It cannot be undone.</p>
    <form class="form flat" method="post" action="/account/delete">
      <label for="confirm_password">Type your password to confirm</label>
      <input id="confirm_password" name="password" type="password" autocomplete="current-password" required>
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
  if (!(await verifyPassword(current, auth.user.password))) return accountPage(request, auth, { error: "Your current password is not right." });
  if (next.length < MIN_PASSWORD || next.length > 200) return accountPage(request, auth, { error: `Please choose a new password of at least ${MIN_PASSWORD} characters.` });
  auth.user.password = await hashPassword(next);
  auth.user.password_changed = new Date().toISOString();
  await putUser(env, auth.user);
  return accountPage(request, auth, { notice: "Your password has been changed." });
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
  if (!(await verifyPassword(String(form.get("password") || ""), auth.user.password))) {
    return accountPage(request, auth, { error: "That password is not right, so nothing was deleted." });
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
