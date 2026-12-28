// HTML layout shared by every page the Worker renders (learning area and account).
// Matches the static marketing site: same header, footer and stylesheet.

import { esc } from "./markdown.js";
import { TRACKS } from "./content.js";
import SISTER from "./sister-sites.json";

export const BRAND = "Life withAI Academy";
// Placeholder until the real contact address is chosen. Change it here and in
// tools/site-chrome.py (CONTACT), then run the script to update the static pages.
export const CONTACT = "hello@example.com";
const SITE_URL = "https://aia.dean-lepere.workers.dev"; // keep in step with tools/site-chrome.py
// Site-wide link preview (the WhatsApp post, made wide by tools/make-og-image.py).
// Pages with their own preview (course share pages) pass `og` to layout().
// Keep in step with SHARE_IMAGE and SHARE_ALT in tools/site-chrome.py.
export const SHARE_IMAGE = `${SITE_URL}/img/og-life-ai-academy.jpg`;
export const SHARE_ALT = "Life withAI Academy. AI is not magic, it is a tool. Free, plain-language courses: AI without the fear, Spot AI scams, Get more out of AI, WhatsApp Business for a side hustle.";

// Links to the small-business sites, shown in every footer.
export function sisterLinks() {
  return SISTER.sites
    .map((s) => `<li>${s.url ? `<a href="${esc(s.url)}">${esc(s.name)}</a>` : `<b>${esc(s.name)}</b>`}<br><span class="small">${esc(s.about)}</span></li>`)
    .join("");
}

// Main menu, in this order on phone and computer. Keep in step with NAV in
// tools/site-chrome.py (the static pages), then run that script.
const NAV = [
  ["/#courses", "Start here", "start"],
  ["/#get-more", "Get more out of AI", "get-more"],
  ["/learn/free-tools", "Free tools <small>(account needed)</small>", "free-tools"],
  ["/safe-ai", "Free safety guide", "safe-ai"],
  ["/about", "About", "about"],
];

function navItems(active, user) {
  const cur = (key) => (active === key ? ' aria-current="page"' : "");
  const items = [`<li><a class="nav-learn" href="/learn"${cur("learn")}>My learning</a></li>`];
  for (const [href, label, key] of NAV) items.push(`<li><a href="${href}"${cur(key)}>${label}</a></li>`);
  items.push(
    user
      ? `<li><a class="nav-auth" href="/account"${cur("account")}>Account</a></li>`
      : `<li><a class="nav-auth" href="/account/login"${cur("login")}>Log in</a></li>`
  );
  return items.join("");
}

// `og` (optional) sets the link preview for pages that are made to be shared:
// { title, description, url, image (full address), imageAlt }.
// `index` lets search engines list the page. Leave it off for account pages,
// locked lessons and anything personal; course pages and open lessons turn it on.
export function layout({ title, body, user = null, active = "learn", description = "", scripts = true, og = null, index = false }) {
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title.length > 46 ? title : `${title} | ${BRAND}`)}</title>
<meta name="description" content="${esc(description || "Free, plain-language AI lessons for South Africans. Read, practise and track your progress.")}">
${index ? "" : `<meta name="robots" content="noindex">\n`}<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
${og ? `<meta property="og:title" content="${esc(og.title)}">
<meta property="og:description" content="${esc(og.description)}">
<meta property="og:url" content="${esc(og.url)}">
<meta property="og:image" content="${esc(og.image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(og.imageAlt || og.title)}">
<meta name="twitter:title" content="${esc(og.title)}">
<meta name="twitter:description" content="${esc(og.description)}">
<meta name="twitter:image" content="${esc(og.image)}">` : `<meta property="og:title" content="${esc(title)} | ${BRAND}">
<meta property="og:description" content="${esc(description || "Free, practical and safe AI courses for South Africans.")}">
<meta property="og:image" content="${SHARE_IMAGE}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(SHARE_ALT)}">
<meta name="twitter:image" content="${SHARE_IMAGE}">
<meta name="twitter:image:alt" content="${esc(SHARE_ALT)}">`}
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/display-400_900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/styles.css">
<link rel="stylesheet" href="/css/learn.css">
${scripts ? '<script src="/js/learn.js" defer></script>' : ""}
</head>
<body class="app theme-personal">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/"><span class="brand-mark">LwAI</span>${BRAND}</a>
    <nav class="nav nav-desktop" aria-label="Main"><ul>${navItems(active, user)}</ul></nav>
    <details class="menu">
      <summary>Menu</summary>
      <nav class="nav" aria-label="Mobile"><ul>${navItems(active, user)}</ul></nav>
    </details>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div>
      <strong>${BRAND}</strong>
      <p>Free, practical and safe AI courses for South Africans.</p>
    </div>
    <ul>
      <li><a href="/learn">My learning</a></li>
      <li><a href="/">All courses</a></li>
      <li><a href="/learn/personal-toolbox">Toolbox</a></li>
      <li><a href="/invite">Invite a friend</a></li>
    </ul>
    <ul>
      <li><a href="/about">About</a></li>
      <li><a href="/privacy">Privacy notice</a></li>
      <li><a href="mailto:${CONTACT}">Contact</a></li>
    </ul>
${SISTER.show === false ? "" : `    <div class="sister">
      <strong>${esc(SISTER.heading)}</strong>
      <ul>${sisterLinks()}</ul>
    </div>
`}    <p class="fine">${TRACKS.individual.disclaimer} © 2026 ${BRAND}.</p>
  </div>
</footer>
</body>
</html>`;
}

const SECURITY_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin",
  "content-security-policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
};

export function html(body, status = 200, extra = {}) {
  return new Response(body, { status, headers: { ...SECURITY_HEADERS, ...extra } });
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export function redirect(location, extraHeaders = {}) {
  return new Response(null, { status: 303, headers: { location, ...extraHeaders } });
}

export function progressBar(pct, label) {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${esc(
    label || "Progress"
  )}"><span style="width:${p}%"></span></div>`;
}

export function messagePage({ title, message, user, status = 400, backHref = "/learn", backLabel = "Back to My learning" }) {
  return html(
    layout({
      title,
      user,
      scripts: false,
      body: `<section class="section"><div class="wrap narrow"><h1>${esc(title)}</h1><p class="lead">${message}</p><p><a class="btn btn-primary" href="${backHref}">${esc(backLabel)}</a></p></div></section>`,
    }),
    status
  );
}

// Read a submitted form; an empty or malformed body gives an empty form.
export async function readForm(request) {
  try {
    return await request.formData();
  } catch {
    return new FormData();
  }
}
