// HTML layout shared by every page the Worker renders (learning area and account).
// Matches the static marketing site: same header, footer and stylesheet.

import { esc } from "./markdown.js";
import { TRACKS, trackOf } from "./content.js";

export const BRAND = "Life AI Academy";
export const CONTACT = "hello@example.com";
const SITE_URL = "https://aia.dean-lepere.workers.dev"; // keep in step with tools/site-chrome.py

const NAV = [
  ["/masterclass", "Free masterclass", "masterclass"],
  ["/kickstart", "AI Kickstart", "kickstart"],
  ["/sprints", "Sprints", "sprints"],
  ["/coaching", "Coaching", "coaching"],
  ["/about", "About", "about"],
];

const NAV_INDIVIDUAL = [
  ["/everyday", "The course", "everyday"],
  ["/safe-ai", "Free safety guide", "safe-ai"],
  ["/about", "About", "about"],
];

const NAV_SIGNED_OUT = [
  ["/", "For business", "business"],
  ["/personal", "For individuals", "personal"],
  ["/about", "About", "about"],
];

// The business / individual toggle above the header. Signed out, it switches
// between the two marketing home pages; logged in, between the two sides of
// My learning. `side` is "business", "individual" or null.
function audienceBar(user, side) {
  const cur = (k) => (side === k ? ' aria-current="true"' : "");
  const [b, i] = user
    ? [["/learn?view=business", "Business courses"], ["/learn?view=individual", "Personal course"]]
    : [["/", "For my business"], ["/personal", "For myself"]];
  return `<div class="audience-bar"><div class="wrap"><nav class="audience" aria-label="Choose: AI for your business or for yourself"><span class="audience-label">${user ? "My learning" : "AI training"}</span><a href="${b[0]}"${cur("business")}>${b[1]}</a><a href="${i[0]}"${cur("individual")}>${i[1]}</a></nav></div></div>`;
}

function navItems(active, user, side) {
  let nav = NAV;
  if (!user) nav = NAV_SIGNED_OUT;
  else if (side === "individual") nav = NAV_INDIVIDUAL;
  const items = nav.map(
    ([href, label, key]) =>
      `<li><a href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a></li>`
  );
  items.push(
    `<li><a class="nav-learn" href="/learn${user && side ? `?view=${side}` : ""}"${active === "learn" ? ' aria-current="page"' : ""}>My learning</a></li>`
  );
  if (user) {
    items.push(`<li><a href="/account"${active === "account" ? ' aria-current="page"' : ""}>Account</a></li>`);
  }
  return items.join("");
}

export function layout({ title, body, user = null, active = "learn", description = "", scripts = true, theme = "", view = "" }) {
  // Which side of the academy this page belongs to. Individuals' pages use the
  // grey "personal" theme; business pages stay navy.
  const side = view || (theme === "personal" ? "individual" : user ? trackOf(user) : null);
  const personal = side === "individual";
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title.length > 46 ? title : `${title} | ${BRAND}`)}</title>
<meta name="description" content="${esc(description || (personal ? "AI for Everyday Life: plain-language, self-paced AI lessons for South Africans. Read, practise and track your progress." : "Life AI Academy learning area: self-paced AI lessons for South African small businesses. Read, practise and track your progress."))}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)} | ${BRAND}">
<meta property="og:description" content="${esc(description || "Practical, safe AI training for South Africans: small businesses and individuals.")}">
<meta property="og:image" content="${SITE_URL}/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/display-400_900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/styles.css">
<link rel="stylesheet" href="/css/learn.css">
${scripts ? '<script src="/js/learn.js" defer></script>' : ""}
</head>
<body class="app${personal ? " theme-personal" : ""}">
<a class="skip" href="#main">Skip to content</a>
${audienceBar(user, side)}
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${personal ? "/personal" : "/"}"><span class="brand-mark">LAIA</span>${BRAND}</a>
    <nav class="nav nav-desktop" aria-label="Main"><ul>${navItems(active, user, side)}</ul></nav>
    <details class="menu">
      <summary>Menu</summary>
      <nav class="nav" aria-label="Mobile"><ul>${navItems(active, user, side)}</ul></nav>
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
      <p>Practical, safe AI for South African solopreneurs and small businesses.</p>
    </div>
    <ul>
      <li><a href="/learn">My learning</a></li>
      ${
        personal
          ? `<li><a href="/learn/personal-toolbox">Toolbox</a></li><li><a href="/everyday">About the course</a></li>`
          : `<li><a href="/learn/business-toolbox">Business Toolbox</a></li><li><a href="/coaching">Coaching</a></li>`
      }
    </ul>
    <ul>
      <li><a href="/about">About</a></li>
      <li><a href="/privacy">Privacy notice</a></li>
      <li><a href="mailto:${CONTACT}">Contact</a></li>
    </ul>
    <p class="fine">${TRACKS[side || "business"].disclaimer} © 2026 ${BRAND}.</p>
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
