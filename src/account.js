// Learner accounts: sign up, log in, log out, change or reset a password,
// download data, delete account. Passwords are hashed with PBKDF2-SHA256; sessions are random
// tokens in an HttpOnly cookie, stored only as a SHA-256 hash.
//
// When email is set up (see mail.js), three more things switch on:
// - "Email me a sign-in link": sign in with no password. For an address with
//   no account yet, the link opens a short "finish your account" form.
// - New accounts made with a password get a "confirm your email address" link.
// - Forgotten password emails a reset link.
// Every emailed link is random, stored only as a hash, works once and expires
// (see LINK_TTL and RESET_TTL in store.js). Opening a link shows a page with a
// button; nothing happens until the button is pressed, so email scanners that
// open links can't use them up.

import { esc } from "./markdown.js";
import { layout, html, redirect, messagePage, readForm, CONTACT } from "./views.js";
import { ADMIN_LINK } from "./admin.js";
import { canSendMail, sendMail, devMail } from "./mail.js";
import {
  hasStore, getUser, putUser, deleteUser, createSession, readSession, endSession,
  hashPassword, verifyPassword, getProgress, tooMany, hit, clearHits, SESSION_TTL,
  createReset, readReset, takeReset, RESET_TTL, createLink, readLink, takeLink, LINK_TTL,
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

// The "skip the password" form under the log-in form, when email is set up.
function linkForm(next, email = "") {
  return `<form class="form email-link" id="email-link" method="post" action="/account/email-link">
  <h2 class="h3">Or skip the password</h2>
  <p class="small">We'll email you a link that signs you in. It works once, for ${LINK_TTL.signin / 60} minutes. New here? The same link sets up your free account.</p>
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="link_email">Email address</label>
  <input id="link_email" name="email" type="email" autocomplete="email" required maxlength="120" value="${esc(email)}">
  <button class="btn btn-ghost" type="submit">Email me a sign-in link</button>
</form>`;
}

export function loginPage(request, { error = "", email = "", status = 200, env = null } = {}) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const mail = canSendMail(env, request);
  if (promoMode(env)) return promoLoginPage(next, { error, email, status, mail });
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
</form>${mail ? linkForm(next, email) : ""}`;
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

// Step 1 of the testing-phase sign-in: email and promo code. When email is set
// up, the code is checked and then a sign-in link is emailed, so knowing the
// code and someone's email address is no longer enough to open their account.
function promoLoginPage(next, { error = "", email = "", code = "", status = 200, mail = false } = {}) {
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/login">
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${esc(email)}">
  <label for="promo_code">Tester code <span class="hint">(the code you were given to test the academy)</span></label>
  <input id="promo_code" name="promo_code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="60" value="${esc(code)}">
  <button class="btn btn-primary" type="submit">${mail ? "Email me a sign-in link" : "Sign in"}</button>
  <p class="small">${mail
    ? "We'll email you a link that signs you in. First time? The link sets up your account, and asks for your first name."
    : "First time? Use the same form. We'll ask for your first name, and your progress is saved to your email address from then on."}</p>
</form>`;
  return html(
    layout({
      title: "Sign in",
      active: "login",
      scripts: false,
      body: authShell(
        "Sign in to your learning",
        mail
          ? "We're testing the academy. Enter your email address and your tester code, and we'll email you a link to sign in. Your progress is saved to your email address."
          : "We're testing the academy. Sign in with your email address and your tester code. Your progress is saved to your email address.",
        form
      ),
    }),
    status
  );
}

// Age. Under 18s may learn here with a parent or guardian's agreement
// (POPIA section 35). They get no marketing emails.
function readAge(form) {
  const a = form.get("age");
  return a === "adult" || a === "minor" ? a : "";
}

function ageFields(values, now) {
  if (values.age === "minor") return { age_group: "under_18", guardian_consent_at: now, consent_marketing: false };
  return { age_group: "18_plus", consent_marketing: values.consent_marketing };
}

function ageChoice(values) {
  const on = (a) => (values.age === a ? " checked" : "");
  return `  <fieldset class="age-choice">
    <legend>Your age</legend>
    <label class="check"><input type="radio" name="age" value="adult" required${on("adult")}>
      <span>I am 18 or older.</span></label>
    <label class="check"><input type="radio" name="age" value="minor"${on("minor")}>
      <span>I am under 18, and my parent or guardian has read the <a href="/privacy#under-18" target="_blank" rel="noopener">privacy notice</a> and agrees that I may use Life withAI Academy.</span></label>
  </fieldset>`;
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
${ageChoice(values)}
  <label class="check"><input type="checkbox" name="consent_privacy" value="yes" required${values.consent_privacy ? " checked" : ""}>
    <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a>. I agree that the academy keeps my account details and course progress so I can use the learning area.</span></label>
  <label class="check"><input type="checkbox" name="consent_marketing" value="yes"${values.consent_marketing ? " checked" : ""}>
    <span>Optional, 18 or older only: email me about new courses and offers. I can unsubscribe at any time.</span></label>
  <button class="btn btn-primary" type="submit">Start learning</button>
</form>`;
  return html(
    layout({
      title: "Welcome",
      active: "login",
      scripts: false,
      body: authShell("Welcome to Life withAI Academy", "This is your first time here, so we need your first name. Next time, your email address and tester code are all you need.", form),
    }),
    status
  );
}

export function signupPage(request, { error = "", values = {}, status = 200, env = null } = {}) {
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
${ageChoice(values)}
  <label class="check"><input type="checkbox" name="consent_privacy" value="yes" required${values.consent_privacy ? " checked" : ""}>
    <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a>. I agree that the academy keeps my account details and course progress so I can use the learning area.</span></label>
  <label class="check"><input type="checkbox" name="consent_marketing" value="yes"${values.consent_marketing ? " checked" : ""}>
    <span>Optional, 18 or older only: email me about new courses and offers. I can unsubscribe at any time.</span></label>
  <button class="btn btn-primary" type="submit">Create my account</button>
  <p class="small">Already have an account? <a href="/account/login?next=${encodeURIComponent(next)}">Log in</a>.${
    canSendMail(env, request)
      ? `<br>Rather not have a password? <a href="/account/login?next=${encodeURIComponent(next)}#email-link">Get a sign-in link by email</a> instead.`
      : ""}</p>
</form>`;
  return html(
    layout({
      title: "Create your account",
      active: "learn",
      scripts: false,
      body: authShell(
        "Create your free account",
        "Every course is free. A free account opens every lesson, saves the lessons you finish, your ticks and quiz scores, and gives you a completion record for each course.",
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
    age: readAge(form),
    consent_privacy: form.get("consent_privacy") === "yes",
    consent_marketing: form.get("consent_marketing") === "yes",
    next: safeNext(form.get("next")),
  };
  const password = typeof form.get("password") === "string" ? form.get("password") : "";

  if (clean(form.get("website"), 200) !== "") return redirect("/learn");

  const fail = (error) => signupPage(request, { error, values, status: 400, env });
  if (!values.first_name) return fail("Please enter your first name.");
  if (!EMAIL_RE.test(values.email)) return fail("Please enter a valid email address.");
  if (password.length < MIN_PASSWORD) return fail(`Please choose a password of at least ${MIN_PASSWORD} characters.`);
  if (password.length > 200) return fail("That password is too long.");
  if (!values.age) return fail("Please tell us whether you are 18 or older, or under 18 with a parent or guardian's agreement.");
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
    email_verified: false,
    consent_privacy_at: now,
    ...ageFields(values, now),
    created: now,
  };
  await putUser(env, user);
  await hit(env, "signup", ip, 3600);
  // Ask them to confirm the address. They can learn straight away either way.
  if (canSendMail(env, request)) await emailLink(request, env, "confirm", { email: user.email, user });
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

  if (!EMAIL_RE.test(email) || !code) return fail("Please enter your email address and tester code.");
  if ((await tooMany(env, "promo", email, 8)) || (await tooMany(env, "promo-ip", ip, 30))) {
    return fail("Too many attempts. Please wait 15 minutes and try again.", 429);
  }
  if (!promoCodeOk(env, code)) {
    await hit(env, "promo", email, 900);
    await hit(env, "promo-ip", ip, 900);
    return fail("That tester code isn't right. Please check it and try again.");
  }

  const existing = await getUser(env, email);

  // Email is set up: the right code earns a sign-in link, not a session.
  if (canSendMail(env, request)) {
    if ((await tooMany(env, "link", email, 3)) || (await tooMany(env, "link-ip", ip, 20))) {
      return fail("Too many sign-in links for this address. Please wait an hour, or use the last link we sent.", 429);
    }
    await hit(env, "link", email, 3600);
    await hit(env, "link-ip", ip, 3600);
    await clearHits(env, "promo", email);
    const { sent, url } = await emailLink(request, env, existing ? "signin" : "signup", {
      email, user: existing, next, promo_code: code.toUpperCase(),
    });
    if (!sent) return fail("We couldn't send the email just now. Please try again in a few minutes.", 503);
    return checkEmailPage(request, env, { email, url, next });
  }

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
    age: readAge(form),
    consent_privacy: form.get("consent_privacy") === "yes",
    consent_marketing: form.get("consent_marketing") === "yes",
  };
  if (form.get("step") !== "create") return promoWelcomePage(next, { values });
  const again = (error) => promoWelcomePage(next, { error, values, status: 400 });
  if (clean(form.get("website"), 200) !== "") return redirect("/learn");
  if (!values.first_name) return again("Please enter your first name.");
  if (!values.age) return again("Please tell us whether you are 18 or older, or under 18 with a parent or guardian's agreement.");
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
    email_verified: false,
    promo_code: code.toUpperCase(),
    consent_privacy_at: now,
    ...ageFields(values, now),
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

export function accountPage(request, auth, { error = "", notice = "", link = "", env = null } = {}) {
  const u = auth.user;
  const promo = promoMode(env);
  const mail = canSendMail(env, request);
  if (!notice && !error && new URL(request.url).searchParams.get("password_removed")) {
    notice = "You're signed in with your email link. Your account had a password that was chosen before this email address was confirmed, so to keep your account safe we removed it and signed out every other device. You can set a new password below.";
  }
  // Legacy accounts (made before email confirmation) have no email_verified.
  const emailState = u.email_verified === true
    ? ` <span class="small muted">(confirmed)</span>`
    : u.email_verified === false && mail ? ` <span class="small muted">(not confirmed yet)</span>` : "";
  const confirmForm = u.email_verified === false && mail
    ? `<form class="form flat" method="post" action="/account/confirm-email"><p class="small">Please confirm your email address with the link we emailed you, so you can always get back into your account.</p><button class="btn btn-ghost" type="submit">Send the confirmation email again</button></form>`
    : "";
  const created = new Date(u.created).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
  const body = `<section class="section"><div class="wrap narrow">
<span class="eyebrow">Account</span>
<h1>Your account</h1>
${errorBox(error)}${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}${devBox(request, env, link)}
<div class="card">
  <h2 class="h3">Your details</h2>
  <dl class="details">
    <dt>Name</dt><dd>${esc(u.first_name)}</dd>
    <dt>Email</dt><dd>${esc(u.email)}${emailState}</dd>
    <dt>Course emails</dt><dd>${u.consent_marketing ? "Yes — you can unsubscribe from any email" : "No"}</dd>
    <dt>Member since</dt><dd>${esc(created)}</dd>
  </dl>
  ${confirmForm}
  <form method="post" action="/account/logout"><button class="btn btn-ghost" type="submit">Log out</button></form>
  ${env ? ADMIN_LINK(env, u) : ""}
</div>

${hasPassword(u) ? `<div class="card">
  <h2 class="h3">Change your password</h2>
  ${promo ? `<p class="small muted">While we're testing, you sign in with your tester code. Your password still works once testing ends.</p>` : ""}
  <form class="form flat" method="post" action="/account/password">
    <label for="current">Current password</label>
    <input id="current" name="current" type="password" autocomplete="current-password" required>
    <label for="new_password">New password <span class="hint">— at least ${MIN_PASSWORD} characters</span></label>
    <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="${MIN_PASSWORD}" required>
    <button class="btn btn-primary" type="submit">Change password</button>
  </form>
</div>` : `<div class="card">
  <h2 class="h3">Set a password</h2>
  <p class="small">${promo
    ? "You sign in with your tester code while we're testing. Set a password now so you can still sign in when testing ends."
    : mail
    ? "You don't have a password, and you don't need one: you can sign in with a link we email you. Set one if you'd rather sign in with your email address and password."
    : "You don't have a password yet. Set one to sign in with your email address and password."}</p>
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
  // Setting a first password on an account whose address isn't confirmed yet
  // would let whoever is signed in keep a way back in, so ask for the
  // confirmation first when email is set up.
  if (!had && auth.user.email_verified === false && canSendMail(env, request)) {
    return accountPage(request, auth, { error: "Please confirm your email address first, then set a password.", env });
  }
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

// ---------- Emailed links: sign in, new account, confirm email ----------

const LINK_EMAILS = {
  signin: (name, url, mins) => ({
    subject: "Your sign-in link for Life withAI Academy",
    text: `Hi ${name},

Here's your link to sign in to Life withAI Academy. It works once, within the next ${mins} minutes:

${url}

If you didn't ask for this, you can ignore this email. Nobody can sign in without the link.

Life withAI Academy`,
  }),
  signup: (name, url, mins) => ({
    subject: "Finish setting up your Life withAI Academy account",
    text: `Hi there,

Open this link within the next ${mins} minutes to finish setting up your free Life withAI Academy account. It works once:

${url}

If you didn't ask for this, you can ignore this email. No account is made without the link.

Life withAI Academy`,
  }),
  confirm: (name, url) => ({
    subject: "Confirm your email address for Life withAI Academy",
    text: `Hi ${name},

Thanks for creating your Life withAI Academy account. Please confirm that this is your email address by opening this link within the next 24 hours:

${url}

If you didn't create an account, you can ignore this email.

Life withAI Academy`,
  }),
};

// Makes a single-use link and emails it. Returns { sent, url }.
async function emailLink(request, env, purpose, { email, user = null, next = "/learn", promo_code = "" }) {
  const data = { email, next: safeNext(next) };
  if (user) data.uid = user.id;
  if (promo_code) data.promo_code = promo_code;
  const token = await createLink(env, purpose, data);
  const url = `${new URL(request.url).origin}/account/link?token=${token}`;
  const { subject, text } = LINK_EMAILS[purpose]((user && user.first_name) || "there", url, LINK_TTL[purpose] / 60);
  const sent = await sendMail(env, request, { to: email, subject, text });
  return { sent, url };
}

// On localhost with DEV_MAIL, show the link that would have been emailed.
function devBox(request, env, url) {
  return url && devMail(env, request)
    ? `<div class="notice notice-info"><b>Local testing only:</b> <a href="${esc(url)}">open the emailed link</a>.</div>`
    : "";
}

const LINK_HEADERS = { "referrer-policy": "no-referrer", "cache-control": "no-store" };

// The same page whether or not the address has an account.
function checkEmailPage(request, env, { email, url, next }) {
  const form = `<div class="notice" role="status">We've emailed a sign-in link to <b>${esc(email)}</b>. It works once, for ${LINK_TTL.signin / 60} minutes. Check your spam folder if it doesn't arrive in a few minutes.</div>
${devBox(request, env, url)}
<div class="form"><p class="small">Wrong address, or no email after 10 minutes? <a href="/account/login?next=${encodeURIComponent(next)}">Try again</a>.</p></div>`;
  return html(
    layout({ title: "Check your email", active: "login", scripts: false, body: authShell("Check your email", "Open the link in the email on this phone or computer to sign in.", form) }),
    200,
    LINK_HEADERS
  );
}

// "Email me a sign-in link" (POST /account/email-link).
export async function handleEmailLink(request, env) {
  if (!hasStore(env)) return messagePage({ title: "Accounts aren't switched on yet", message: "Please try again later.", status: 503 });
  const form = await readForm(request);
  const email = clean(form.get("email"), 120).toLowerCase();
  const next = safeNext(form.get("next"));
  const loginReq = new Request(new URL(`/account/login?next=${encodeURIComponent(next)}`, request.url));
  if (!canSendMail(env, request)) return redirect(new URL(loginReq.url).pathname + new URL(loginReq.url).search);
  const fail = (error, status = 400) => loginPage(loginReq, { error, email, status, env });

  if (!EMAIL_RE.test(email)) return fail("Please enter a valid email address for your sign-in link.");
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if ((await tooMany(env, "link", email, 3)) || (await tooMany(env, "link-ip", ip, 20))) {
    return fail("Too many sign-in links for this address. Please wait an hour, or use the last link we sent.", 429);
  }
  await hit(env, "link", email, 3600);
  await hit(env, "link-ip", ip, 3600);

  const user = await getUser(env, email);
  const { sent, url } = await emailLink(request, env, user ? "signin" : "signup", { email, user, next });
  if (!sent) return fail("We couldn't send the email just now. Please try again in a few minutes, or log in with your password.", 503);
  return checkEmailPage(request, env, { email, url, next });
}

function expiredEmailLink() {
  return messagePage({
    title: "This link has expired",
    message: "Email links work once, for a short time. Please ask for a new one.",
    status: 400,
    backHref: "/account/login#email-link",
    backLabel: "Get a new link",
  });
}

function welcomeForm(token, link, { error = "", values = {}, status = 200 } = {}) {
  const v = (k) => esc(values[k] || "");
  const form = `${errorBox(error)}
<form class="form" method="post" action="/account/link">
  <input type="hidden" name="token" value="${esc(token)}">
  <div class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <p class="small">Your email address: <b>${esc(link.email)}</b></p>
  <label for="first_name">First name</label>
  <input id="first_name" name="first_name" type="text" autocomplete="given-name" required maxlength="60" value="${v("first_name")}">
${ageChoice(values)}
  <label class="check"><input type="checkbox" name="consent_privacy" value="yes" required${values.consent_privacy ? " checked" : ""}>
    <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a>. I agree that the academy keeps my account details and course progress so I can use the learning area.</span></label>
  <label class="check"><input type="checkbox" name="consent_marketing" value="yes"${values.consent_marketing ? " checked" : ""}>
    <span>Optional, 18 or older only: email me about new courses and offers. I can unsubscribe at any time.</span></label>
  <button class="btn btn-primary" type="submit">Start learning</button>
</form>`;
  return html(
    layout({
      title: "Finish your account",
      active: "login",
      scripts: false,
      body: authShell("Welcome to Life withAI Academy", "Your email address is confirmed. We just need your first name to set up your free account. Next time, ask for a sign-in link again, or set a password on your account page.", form),
    }),
    status,
    LINK_HEADERS
  );
}

function buttonPage(token, { title, intro, button }) {
  const form = `<form class="form" method="post" action="/account/link">
  <input type="hidden" name="token" value="${esc(token)}">
  <button class="btn btn-primary" type="submit">${esc(button)}</button>
</form>`;
  return html(layout({ title, active: "login", scripts: false, body: authShell(esc(title), intro, form) }), 200, LINK_HEADERS);
}

// GET /account/link?token=… — the page an emailed link opens. It only shows a
// button (or the new-account form); the link is used up when that is sent.
export async function linkPage(request, env) {
  const token = new URL(request.url).searchParams.get("token") || "";
  const link = hasStore(env) ? await readLink(env, token) : null;
  if (!link) return expiredEmailLink();
  const user = await getUser(env, link.email);
  if (link.uid && (!user || user.id !== link.uid)) return expiredEmailLink();
  if (link.purpose === "confirm") {
    return buttonPage(token, { title: "Confirm your email address", intro: `Press the button to confirm <b>${esc(link.email)}</b>.`, button: "Confirm my email address" });
  }
  if (link.purpose === "signup" && !user) return welcomeForm(token, link);
  return buttonPage(token, { title: "Sign in", intro: `You're signing in as <b>${esc(link.email)}</b>.`, button: "Sign in" });
}

// A link proves the person owns the address. If the account was made with a
// password before the address was confirmed, someone else may have chosen that
// password, so it is removed and every other session ends.
function proveEmail(user, now) {
  let changed = false;
  let dropped = false;
  if (user.email_verified === false && hasPassword(user)) {
    user.password = null;
    user.sessions_valid_from = now;
    dropped = true;
  }
  if (user.email_verified !== true) {
    user.email_verified = true;
    user.email_confirmed_at = now;
    changed = true;
  }
  return { changed, dropped };
}

// POST /account/link — uses the link up.
export async function handleLink(request, env, auth) {
  if (!hasStore(env)) return expiredEmailLink();
  const form = await readForm(request);
  const token = clean(form.get("token"), 100);
  const peek = await readLink(env, token);
  if (!peek) return expiredEmailLink();
  const now = new Date().toISOString();
  const ip = request.headers.get("cf-connecting-ip") || "unknown";

  // New account: check the form before using the link up.
  if (peek.purpose === "signup" && !(await getUser(env, peek.email))) {
    const values = {
      first_name: clean(form.get("first_name"), 60),
      age: readAge(form),
      consent_privacy: form.get("consent_privacy") === "yes",
      consent_marketing: form.get("consent_marketing") === "yes",
    };
    if (clean(form.get("website"), 200) !== "") return redirect("/learn");
    const again = (error) => welcomeForm(token, peek, { error, values, status: 400 });
    if (!values.first_name) return again("Please enter your first name.");
    if (!values.age) return again("Please tell us whether you are 18 or older, or under 18 with a parent or guardian's agreement.");
    if (!values.consent_privacy) return again("Please tick the box to confirm you have read the privacy notice.");
    if (await tooMany(env, "signup", ip, 10)) return again("Too many new accounts from this connection. Please try again in an hour.");

    const link = await takeLink(env, token);
    if (!link || link.purpose !== "signup") return expiredEmailLink();
    if (!(await getUser(env, link.email))) {
      const user = {
        id: crypto.randomUUID(),
        email: link.email,
        first_name: values.first_name,
        track: "individual",
        password: null,
        email_verified: true,
        email_confirmed_at: now,
        consent_privacy_at: now,
        ...ageFields(values, now),
        created: now,
      };
      if (link.promo_code) user.promo_code = link.promo_code;
      await putUser(env, user);
      await hit(env, "signup", ip, 3600);
      if (auth) await endSession(env, auth.token);
      const session = await createSession(env, user);
      const next = safeNext(link.next);
      return redirect(next === "/learn" ? "/learn?welcome=1" : next, { "set-cookie": sessionCookie(session, request) });
    }
    // Someone made the account in the meantime: sign in to it below.
    return signInWithLink(request, env, auth, link, now);
  }

  const link = await takeLink(env, token);
  if (!link) return expiredEmailLink();
  return signInWithLink(request, env, auth, link, now);
}

async function signInWithLink(request, env, auth, link, now) {
  const user = await getUser(env, link.email);
  if (!user || (link.uid && user.id !== link.uid)) return expiredEmailLink();
  // A password reset since the link was sent cancels it.
  if (user.sessions_valid_from && (link.created || "") < user.sessions_valid_from) return expiredEmailLink();

  if (link.purpose === "confirm") {
    if (user.email_verified !== true) {
      user.email_verified = true;
      user.email_confirmed_at = now;
      await putUser(env, user);
    }
    const here = auth && auth.user.id === user.id;
    return messagePage({
      title: "Your email address is confirmed",
      message: `Thank you. ${esc(user.email)} is confirmed.`,
      user: auth ? auth.user : null,
      status: 200,
      backHref: here ? "/learn" : "/account/login",
      backLabel: here ? "Go to My learning" : "Log in",
    });
  }

  // "signin", or "signup" for an address that has an account by now.
  const { changed, dropped } = proveEmail(user, now);
  if (changed) await putUser(env, user);
  await clearHits(env, "login", user.email);
  if (auth) await endSession(env, auth.token);
  const session = await createSession(env, user);
  return redirect(dropped ? "/account?password_removed=1" : safeNext(link.next), { "set-cookie": sessionCookie(session, request) });
}

// "Send the confirmation email again" on the account page.
export async function handleConfirmEmail(request, env, auth) {
  const u = auth.user;
  if (!canSendMail(env, request) || u.email_verified !== false) return accountPage(request, auth, { env });
  if (await tooMany(env, "confirm", u.id, 3)) {
    return accountPage(request, auth, { error: "We've sent a few confirmation emails already. Please wait an hour, or use the last one.", env });
  }
  await hit(env, "confirm", u.id, 3600);
  const { sent, url } = await emailLink(request, env, "confirm", { email: u.email, user: u });
  if (!sent) return accountPage(request, auth, { error: "We couldn't send the email just now. Please try again in a few minutes.", env });
  return accountPage(request, auth, { notice: `We've emailed a confirmation link to ${u.email}. It works for 24 hours.`, link: url, env });
}

// ---------- Forgotten password ----------

const SAME_ANSWER =
  "If there's an account for that address, we've emailed it a link to choose a new password. The link works for one hour. Check your spam folder if it doesn't arrive in a few minutes.";

export function forgotPage(request, env, { error = "", notice = "", email = "", link = "", status = 200 } = {}) {
  const mail = canSendMail(env, request);
  const form = mail
    ? `${errorBox(error)}${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}${devBox(request, env, link)}
<form class="form" method="post" action="/account/forgot">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" required maxlength="120" value="${esc(email)}">
  <button class="btn btn-primary" type="submit">Email me a reset link</button>
  <p class="small">Remembered it? <a href="/account/login">Log in</a>. Or <a href="/account/login#email-link">get a sign-in link by email</a> instead.</p>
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

export async function handleForgot(request, env) {
  if (!hasStore(env) || !canSendMail(env, request)) return forgotPage(request, env);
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
    link = url;
    await sendMail(env, request, {
      to: user.email,
      subject: "Choose a new password for Life withAI Academy",
      text: `Hi ${user.first_name},

Someone asked to reset the password for your Life withAI Academy account. To choose a new password, open this link within the next hour:

${url}

If it wasn't you, you can ignore this email. Your password stays the same.

Life withAI Academy`,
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
  if (!(await readReset(env, token))) return expiredLink();
  if (password.length < MIN_PASSWORD || password.length > 200) {
    return resetForm(request, token, { error: `Please choose a password of at least ${MIN_PASSWORD} characters.`, status: 400 });
  }
  // Use the link up first, so it can't be used twice at the same moment.
  const reset = await takeReset(env, token);
  if (!reset) return expiredLink();
  const user = await getUser(env, reset.email);
  if (!user || user.id !== reset.uid) return expiredLink();
  const now = new Date().toISOString();
  user.password = await hashPassword(password);
  user.password_changed = now;
  user.sessions_valid_from = now;
  // The link came to their inbox, so the address is theirs.
  if (user.email_verified !== true) {
    user.email_verified = true;
    user.email_confirmed_at = now;
  }
  await putUser(env, user);
  await clearHits(env, "login", user.email);
  const session = await createSession(env, user);
  return redirect("/learn", { "set-cookie": sessionCookie(session, request) });
}
