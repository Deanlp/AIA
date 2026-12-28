// Life withAI Academy — Cloudflare Worker.
// Static pages in /public are served by Cloudflare's asset handling before this
// script runs. This script receives everything that doesn't match a file:
//   /api/register        website forms → KV (no page posts to it any more; kept
//                        so older links don't break)
//   /learn/...           the learning area: everything is free. Course pages and
//                        each course's first lesson are open to all; a free
//                        account opens the other lessons and saves progress
//   /share/<course>      public page a "share my finished course" link opens
//   /invite              public "invite a friend" page (see src/invite.js)
//   /join                public page an invite link opens; adds one to a
//                        running total of opens that holds nothing personal
//   /account/...         sign up, log in, log out, password and password reset,
//                        emailed sign-in and confirm-email links, data export,
//                        delete. While PROMO_CODES is set (testing phase),
//                        sign-in is email + promo code instead (and, with email
//                        set up, the code earns an emailed sign-in link).
//   retired pages        301 redirects (see MOVED)
//   anything else        passed back to assets (which returns the 404 page)
//
// Bindings (set in wrangler.jsonc):
//   ASSETS   — the static site
//   SIGNUPS  — KV namespace "academy-signups" (also holds learner accounts
//              unless you add DB or a separate ACADEMY namespace)
//   DB       — optional D1 database for accounts and progress (recommended)
// Optional settings: RESEND_API_KEY and MAIL_FROM for emails (password reset,
// sign-in links, confirm email),
// ADMIN_EMAILS for the admin downloads, PROMO_CODES (secret) for the
// testing-phase sign-in. See README.
//
// Privacy:
// - Form records expire after 90 days (matches the privacy notice).
// - The redirect only carries the interest type, never personal details.

import {
  currentUser, loginPage, signupPage, handleSignup, handleLogin, handleLogout,
  accountPage, handlePassword, handleExport, handleDelete,
  forgotPage, handleForgot, resetPage, handleReset, promoMode, safeNext, signedInMarker,
  handleEmailLink, linkPage, handleLink, handleConfirmEmail,
} from "./account.js";
import {
  dashboard, saveBrainForm, coursePage, lessonPage, lessonGate, isOpenLesson, completeLesson,
  progressApi, brainApi, recordPage, toggleFavourite,
} from "./learn.js";
import { courses, findCourse, findLesson, COURSE_ALIASES, LESSON_ALIASES, RETIRED_COURSES } from "./content.js";
import { isAdmin, adminPage, learnersCsv, formsCsv } from "./admin.js";
import { json, redirect } from "./views.js";
import { sharePage } from "./share.js";
import { invitePage, joinPage } from "./invite.js";
import SISTER from "./sister-sites.json";

const ALLOWED_INTERESTS = [
  "masterclass",
  "kickstart",
  "sprint-brain",
  "sprint-automation",
  "sprint-agents",
  "coaching",
  "everyday",
];

// Pages that left the site when the academy became free for individuals. The
// business pages and courses go to the small-business Skills site (its address
// is in sister-sites.json), or to the home page if that is empty. Keep these
// paths in run_worker_first in wrangler.jsonc.
const SKILLS = (SISTER.show !== false && SISTER.sites.find((s) => s.key === "skills")?.url) || "/";
const MOVED = {
  "/personal": "/",
  "/everyday": "/learn/personal",
  "/kickstart": SKILLS,
  "/sprints": SKILLS,
  "/coaching": SKILLS,
  "/masterclass": SKILLS,
};

const RETENTION_SECONDS = 60 * 60 * 24 * 90; // 90 days
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function formRedirect(requestUrl, path) {
  return Response.redirect(new URL(path, requestUrl).toString(), 303);
}

function errorPage(message, status = 400) {
  const html = `<!doctype html><html lang="en-ZA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Please check the form — Life withAI Academy</title>
<link rel="stylesheet" href="/css/styles.css"></head><body>
<main class="section"><div class="wrap" style="max-width:640px">
<h1>Please check the form</h1><p class="lead">${message}</p>
<p><a class="btn btn-primary" href="javascript:history.back()">Go back</a></p>
</div></main></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

async function handleRegister(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return errorPage("We couldn't read your form. Please try again.");
  }

  const interest = clean(form.get("interest"), 40);

  // Honeypot: real people never fill the hidden "website" field.
  if (clean(form.get("website"), 200) !== "") {
    return formRedirect(request.url, "/thanks");
  }

  if (!ALLOWED_INTERESTS.includes(interest)) {
    return errorPage("Please choose what you're interested in.");
  }

  const firstName = clean(form.get("first_name"), 60);
  const email = clean(form.get("email"), 120).toLowerCase();

  if (!firstName) return errorPage("Please enter your first name.");
  if (!EMAIL_RE.test(email)) return errorPage("Please enter a valid email address.");
  if (form.get("consent_required") !== "yes") {
    return errorPage("Please tick the box that lets us email you about your request.");
  }

  if (!env.SIGNUPS) {
    return errorPage("Sign-ups aren't switched on yet. Please email us instead.", 503);
  }

  const now = new Date().toISOString();
  const record = {
    interest,
    first_name: firstName,
    email,
    business_type: clean(form.get("business_type"), 60),
    ai_use: clean(form.get("ai_use"), 30),
    task: clean(form.get("task"), 200),
    service: clean(form.get("service"), 60),
    message: clean(form.get("message"), 1000),
    consent_required: true,
    consent_marketing: form.get("consent_marketing") === "yes",
    submitted_at: now,
    page: clean(request.headers.get("referer") || "", 200),
  };

  const key = `${interest}:${now}:${crypto.randomUUID()}`;

  try {
    await env.SIGNUPS.put(key, JSON.stringify(record), {
      expirationTtl: RETENTION_SECONDS,
      metadata: {
        email,
        first_name: firstName,
        consent_marketing: record.consent_marketing,
      },
    });
  } catch {
    return errorPage("Something went wrong saving your details. Please try again.", 500);
  }

  return formRedirect(request.url, `/thanks?i=${encodeURIComponent(interest)}`);
}

const SITEMAP_PAGES = ["/", "/safe-ai", "/about", "/privacy"];

function sitemap(origin) {
  const paths = [...SITEMAP_PAGES];
  for (const c of courses()) {
    if (c.hidden) continue;
    paths.push(`/learn/${c.slug}`);
    for (const l of c.lessons) if (isOpenLesson(c, l)) paths.push(`/learn/${c.slug}/${l.slug}`);
  }
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${esc(origin + p)}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}

// Reject cross-site form posts (SameSite=Lax cookies already block most).
function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return origin === new URL(request.url).origin;
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;

  const moved = MOVED[path.replace(/\.html$/, "")];
  if (moved && (method === "GET" || method === "HEAD")) {
    return Response.redirect(new URL(moved, request.url).toString(), 301);
  }

  if (path === "/api/register") {
    if (method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
    }
    return handleRegister(request, env);
  }

  // Public page a "share my finished course" link opens (see src/share.js).
  if (path.startsWith("/share/") && (method === "GET" || method === "HEAD")) {
    const [, , slug, extra] = path.split("/");
    if (!slug || extra) return null;
    return sharePage(request, env, slug, await currentUser(request, env));
  }

  // Sitemap for search engines, built from the course catalogue so new courses
  // appear by themselves. Lists the public pages, every course page and the
  // lessons anyone can read without an account.
  if (path === "/sitemap.xml" && (method === "GET" || method === "HEAD")) {
    return sitemap(new URL(request.url).origin);
  }

  // Invite a friend (see src/invite.js).
  if ((path === "/invite" || path === "/join") && (method === "GET" || method === "HEAD")) {
    const user = await currentUser(request, env);
    return path === "/invite" ? invitePage(request, user) : joinPage(request, env, user);
  }

  const isLearn = path === "/learn" || path.startsWith("/learn/");
  const isAccount = path === "/account" || path.startsWith("/account/");
  const isApi = path === "/api/progress" || path === "/api/brain";
  if (!isLearn && !isAccount && !isApi) return null;

  if (method === "POST" && !sameOrigin(request)) {
    return new Response("Forbidden", { status: 403 });
  }
  if (method !== "GET" && method !== "HEAD" && method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Public account pages
  if (path === "/account/login") {
    if (method === "POST") return handleLogin(request, env);
    const auth = await currentUser(request, env);
    return auth ? redirect("/learn") : loginPage(request, { env });
  }
  // Testing phase (PROMO_CODES is set): new learners start on the sign-in page,
  // and there are no passwords to forget.
  if (promoMode(env) && (path === "/account/signup" || path === "/account/forgot" || path === "/account/email-link")) {
    const next = safeNext(url.searchParams.get("next"));
    return redirect(`/account/login?next=${encodeURIComponent(next)}`);
  }
  if (path === "/account/signup") {
    if (method === "POST") return handleSignup(request, env);
    const auth = await currentUser(request, env);
    return auth ? redirect("/learn") : signupPage(request, { env });
  }
  if (path === "/account/forgot") {
    return method === "POST" ? handleForgot(request, env) : forgotPage(request, env);
  }
  if (path === "/account/reset") {
    return method === "POST" ? handleReset(request, env) : resetPage(request, env);
  }
  if (path === "/account/email-link") {
    return method === "POST" ? handleEmailLink(request, env) : redirect("/account/login#email-link");
  }
  if (path === "/account/link") {
    if (method === "POST") return handleLink(request, env, await currentUser(request, env));
    return linkPage(request, env);
  }

  const auth = await currentUser(request, env);

  if (path === "/account/logout" && method === "POST") return handleLogout(request, env, auth);

  // Old /learn links: renamed courses go to their new home, and the business
  // courses that left the site go to the Skills site, signed in or not.
  if (method === "GET" && path.startsWith("/learn/")) {
    const [, , oldCourse, oldLesson] = path.split("/");
    if (!findCourse(oldCourse) && RETIRED_COURSES.has(oldCourse)) {
      return Response.redirect(new URL(SKILLS, request.url).toString(), 301);
    }
    const renamed = !findCourse(oldCourse) && COURSE_ALIASES[oldCourse];
    if (renamed) {
      const target = (oldLesson && LESSON_ALIASES[`${oldCourse}/${oldLesson}`]) || renamed;
      return Response.redirect(new URL(`/learn/${target}`, request.url).toString(), 301);
    }
  }

  if (!auth) {
    if (isApi) return json({ ok: false, error: "signed out" }, 401);
    // Course pages are open to everyone. Lessons: the first of each course and
    // any marked FREE can be read without an account; the rest show a short
    // "create a free account to keep going" page (see isOpenLesson).
    const [, , cSlug, lSlug, extra] = path.split("/");
    const pc = cSlug && !extra ? findCourse(cSlug) : null;
    const pl = pc && lSlug ? findLesson(pc, lSlug) : null;
    if (pl && method === "GET") {
      return isOpenLesson(pc, pl) ? lessonPage(request, env, null, pc, pl) : lessonGate(request, env, pc, pl);
    }
    if (pc && !lSlug && !pc.hidden && method === "GET") return coursePage(request, env, null, pc);
    const next = url.pathname + (url.search || "");
    return redirect(`/account/login?next=${encodeURIComponent(next)}`);
  }

  // Signed-in only
  if (path === "/account") return accountPage(request, auth, { env });
  if (path.startsWith("/account/admin")) {
    if (!isAdmin(env, auth.user)) return null;
    if (path === "/account/admin") return adminPage(request, env, auth);
    if (path === "/account/admin/learners.csv") return learnersCsv(request, env);
    if (path === "/account/admin/forms.csv") return formsCsv(request, env);
    return null;
  }
  if (path === "/account/password" && method === "POST") return handlePassword(request, env, auth);
  if (path === "/account/confirm-email" && method === "POST") return handleConfirmEmail(request, env, auth);
  if (path === "/account/export") return handleExport(request, env, auth);
  if (path === "/account/delete" && method === "POST") return handleDelete(request, env, auth);

  if (path === "/api/progress" && method === "POST") return progressApi(request, env, auth);
  if (path === "/api/brain" && method === "POST") return brainApi(request, env, auth);

  if (path === "/learn") return dashboard(request, env, auth);
  if (path === "/learn/brain" && method === "POST") return saveBrainForm(request, env, auth);
  if (path === "/learn/favourite" && method === "POST") return toggleFavourite(request, env, auth);

  const parts = path.split("/").slice(2); // after /learn
  const course = findCourse(parts[0]);
  if (!course) return null;
  if (parts.length === 1) return coursePage(request, env, auth, course);
  if (parts.length === 2 && parts[1] === "record") return recordPage(request, env, auth, course);
  const lesson = findLesson(course, parts[1]);
  if (!lesson) return null;
  if (parts.length === 2) return lessonPage(request, env, auth, course, lesson);
  if (parts.length === 3 && parts[2] === "complete" && method === "POST") return completeLesson(request, env, auth, course, lesson);
  return null;
}

export default {
  async fetch(request, env) {
    try {
      const res = await route(request, env);
      if (res) return signedInMarker(request, res);
    } catch (err) {
      console.error(err && err.stack ? err.stack : err);
      return new Response("Something went wrong. Please try again.", {
        status: 500,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    // Anything else: let the static assets answer (including the 404 page).
    return env.ASSETS.fetch(request);
  },
};
