// Life AI Academy — Cloudflare Worker.
// Static pages in /public are served by Cloudflare's asset handling before this
// script runs. This script receives everything that doesn't match a file:
//   /api/register        marketing forms → KV (unchanged)
//   /learn/...           the logged-in learning area (courses, lessons, progress)
//   /account/...         sign up, log in, log out, password, data export, delete
//   anything else        passed back to assets (which returns the 404 page)
//
// Bindings (set in wrangler.jsonc):
//   ASSETS   — the static site
//   SIGNUPS  — KV namespace "academy-signups" (also holds learner accounts
//              unless you add a separate ACADEMY namespace)
// Optional secret:
//   ACCESS_CODES — turns on access codes for paid courses (see README)
//
// Privacy:
// - Form records expire after 90 days (matches the privacy notice).
// - The redirect only carries the interest type, never personal details.

import {
  currentUser, loginPage, signupPage, handleSignup, handleLogin, handleLogout,
  accountPage, handlePassword, handleExport, handleDelete,
} from "./account.js";
import {
  dashboard, saveBrainForm, coursePage, unlockCourse, lessonPage, completeLesson,
  progressApi, brainApi, recordPage,
} from "./learn.js";
import { findCourse, findLesson, COURSE_ALIASES, LESSON_ALIASES } from "./content.js";
import { isAdmin, adminPage, learnersCsv, formsCsv } from "./admin.js";
import { json, redirect } from "./views.js";

const ALLOWED_INTERESTS = [
  "masterclass",
  "kickstart",
  "sprint-brain",
  "sprint-automation",
  "sprint-agents",
  "coaching",
  "everyday",
];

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
<title>Please check the form — Life AI Academy</title>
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

  if (path === "/api/register") {
    if (method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
    }
    return handleRegister(request, env);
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
    return auth ? redirect("/learn") : loginPage(request);
  }
  if (path === "/account/signup") {
    if (method === "POST") return handleSignup(request, env);
    const auth = await currentUser(request, env);
    return auth ? redirect("/learn") : signupPage(request);
  }

  const auth = await currentUser(request, env);

  if (path === "/account/logout" && method === "POST") return handleLogout(request, env, auth);

  // Old /learn links from before the two-track refactor: send them to the new
  // home, signed in or not.
  if (method === "GET" && path.startsWith("/learn/")) {
    const [, , oldCourse, oldLesson] = path.split("/");
    const moved = !findCourse(oldCourse) && COURSE_ALIASES[oldCourse];
    if (moved) {
      const target = (oldLesson && LESSON_ALIASES[`${oldCourse}/${oldLesson}`]) || moved;
      return Response.redirect(new URL(`/learn/${target}`, request.url).toString(), 301);
    }
  }

  if (!auth) {
    if (isApi) return json({ ok: false, error: "signed out" }, 401);
    // Free preview lessons can be read without an account.
    const [, , cSlug, lSlug, extra] = path.split("/");
    const pc = cSlug && !extra ? findCourse(cSlug) : null;
    const pl = pc && lSlug ? findLesson(pc, lSlug) : null;
    if (pl && pl.free && method !== "POST") {
      const res = await lessonPage(request, env, null, pc, pl);
      if (res) return res;
    }
    // Course outlines are public (except hidden courses), so visitors can see
    // what's inside before they sign up.
    if (pc && !lSlug && !pc.hidden && method === "GET") {
      return coursePage(request, env, null, pc);
    }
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
  if (path === "/account/export") return handleExport(request, env, auth);
  if (path === "/account/delete" && method === "POST") return handleDelete(request, env, auth);

  if (path === "/api/progress" && method === "POST") return progressApi(request, env, auth);
  if (path === "/api/brain" && method === "POST") return brainApi(request, env, auth);

  if (path === "/learn") return dashboard(request, env, auth);
  if (path === "/learn/brain" && method === "POST") return saveBrainForm(request, env, auth);

  const parts = path.split("/").slice(2); // after /learn
  const course = findCourse(parts[0]);
  if (!course) return null;
  if (parts.length === 1) return coursePage(request, env, auth, course);
  if (parts.length === 2 && parts[1] === "unlock" && method === "POST") return unlockCourse(request, env, auth, course);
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
      if (res) return res;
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
