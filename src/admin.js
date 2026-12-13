// Admin: download sign-ups as CSV files (open in Excel or Google Sheets).
//
// Only logged-in accounts whose email is listed in the ADMIN_EMAILS secret
// can see these pages, e.g. ADMIN_EMAILS = "you@yourbusiness.co.za".
// Without the secret, the pages don't exist (404).

import { esc } from "./markdown.js";
import { layout, html } from "./views.js";
import { listAll, getRaw, getProgress, readCount } from "./store.js";
import { INVITE_COUNT } from "./invite.js";
import { courses } from "./content.js";

export function isAdmin(env, user) {
  const list = String(env.ADMIN_EMAILS || "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(user && list.includes(String(user.email).toLowerCase()));
}

// Website forms. The business forms are gone from the site, but their records
// are kept here so older sign-ups can still be downloaded until they expire.
const FORM_INTERESTS = {
  masterclass: "Free masterclass",
  kickstart: "AI Kickstart — enrolment enquiry",
  "sprint-brain": "Brain & Assistants Sprint — enrolment enquiry",
  "sprint-automation": "Automation Sprint — enquiry",
  "sprint-agents": "AI Agents Sprint — enquiry",
  coaching: "Coaching enquiry",
  everyday: "AI for Everyday Life — enrol / question",
};

// Quote every field; stop spreadsheet formulas (=, +, -, @) running.
function cell(v) {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function csv(rows) {
  return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

function fileResponse(name, body) {
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function adminPage(request, env, auth) {
  const keys = await listAll(env, "user:");
  // Read each record (older accounts have no programme in their key metadata).
  const learners = (await Promise.all(keys.map((k) => getRaw(env, k.name)))).filter(Boolean);
  const forms = (
    await Promise.all(Object.keys(FORM_INTERESTS).map((i) => listAll(env, `${i}:`)))
  ).flat();
  const by = (fn) => learners.filter(fn).length;
  const invites = await readCount(env, INVITE_COUNT).catch(() => 0);
  const body = `<section class="section"><div class="wrap narrow">
<span class="eyebrow">Admin</span>
<h1>Sign-ups</h1>
<div class="card">
  <h2 class="h3">Learner accounts: ${learners.length}</h2>
  <p>Invite links opened: ${invites} <span class="small muted">(each time someone opened a friend's invite link; a running total with no names)</span></p>
  <p>Opted in to course emails: ${by((u) => u.consent_marketing)}</p>
  <p><a class="btn btn-primary" href="/account/admin/learners.csv">Download learners (CSV)</a></p>
  <p>Email address confirmed: ${by((u) => u.email_verified === true)}</p>
  <p class="small muted">Name, email, whether the email address is confirmed (blank for accounts made before confirmation existed), sign-up date, marketing consent and lessons completed per course.</p>
</div>
<div class="card">
  <h2 class="h3">Website form sign-ups: ${forms.length}</h2>
  <p class="small muted">Older enquiries from the website forms. These delete themselves after 90 days.</p>
  <p><a class="btn btn-primary" href="/account/admin/forms.csv">Download form sign-ups (CSV)</a></p>
</div>
<div class="notice"><b>POPIA reminder:</b> only email course offers to people with <b>marketing consent = yes</b>. Keep downloaded files somewhere safe, and delete them when you no longer need them.</div>
</div></section>`;
  return html(layout({ title: "Admin — sign-ups", user: auth.user, active: "account", scripts: false, body }));
}

export async function learnersCsv(request, env) {
  const keys = await listAll(env, "user:");
  const list = courses().filter((c) => !c.reference);
  const rows = [[
    "First name", "Email", "Email confirmed", "Signed up", "Marketing consent",
    ...list.map((c) => `${c.title} (lessons done)`),
  ]];
  for (const k of keys) {
    const u = await getRaw(env, k.name);
    if (!u) continue;
    const p = await getProgress(env, u.id);
    rows.push([
      u.first_name,
      u.email,
      u.email_verified === true ? "yes" : u.email_verified === false ? "no" : "",
      (u.created || "").slice(0, 10),
      u.consent_marketing ? "yes" : "no",
      ...list.map((c) => {
        const ls = p.courses[c.slug]?.lessons || {};
        const done = c.core.filter((l) => ls[l.slug]?.done).length;
        return `${done}/${c.core.length}`;
      }),
    ]);
  }
  return fileResponse(`learners-${today()}.csv`, csv(rows));
}

export async function formsCsv(request, env) {
  const rows = [["Type", "Submitted", "First name", "Email", "Marketing consent", "Business type", "AI use", "Task", "Service", "Message"]];
  for (const interest of Object.keys(FORM_INTERESTS)) {
    for (const k of await listAll(env, `${interest}:`)) {
      const r = await getRaw(env, k.name);
      if (!r) continue;
      rows.push([
        FORM_INTERESTS[interest],
        (r.submitted_at || "").replace("T", " ").slice(0, 16),
        r.first_name, r.email, r.consent_marketing ? "yes" : "no",
        r.business_type, r.ai_use, r.task, r.service, r.message,
      ]);
    }
  }
  return fileResponse(`form-signups-${today()}.csv`, csv(rows));
}

export const ADMIN_LINK = (env, user) =>
  isAdmin(env, user) ? `<p><a class="btn btn-ghost" href="/account/admin">Admin: download sign-ups</a></p>` : "";
