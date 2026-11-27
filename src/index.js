// SMME AI Academy — Cloudflare Worker.
// Static pages in /public are served by Cloudflare's asset handling before this
// script runs. This script only receives requests that don't match a file:
// the form endpoint (/api/register) and anything else (passed back to assets,
// which returns the 404 page).
//
// Bindings (set in wrangler.jsonc):
//   ASSETS  — the static site
//   SIGNUPS — KV namespace "academy-signups"
//
// Privacy:
// - Records expire after 90 days (matches the privacy notice).
// - The redirect only carries the interest type, never personal details.

const ALLOWED_INTERESTS = [
  "masterclass",
  "kickstart",
  "sprint-brain",
  "sprint-automation",
  "sprint-agents",
  "coaching",
];

const RETENTION_SECONDS = 60 * 60 * 24 * 90; // 90 days
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function redirect(requestUrl, path) {
  return Response.redirect(new URL(path, requestUrl).toString(), 303);
}

function errorPage(message, status = 400) {
  const html = `<!doctype html><html lang="en-ZA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Please check the form — SMME AI Academy</title>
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
    return redirect(request.url, "/thanks");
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

  return redirect(request.url, `/thanks?i=${encodeURIComponent(interest)}`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/register") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
      }
      return handleRegister(request, env);
    }

    // Anything else: let the static assets answer (including the 404 page).
    return env.ASSETS.fetch(request);
  },
};
