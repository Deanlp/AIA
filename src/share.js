// Sharing a finished course on WhatsApp, Facebook, LinkedIn, X or anywhere else.
//
// - The share box sits on the completion record (/learn/<course>/record), which
//   only shows once every lesson is done.
// - Every share link points to a public page, /share/<course>, that anyone can
//   open without an account. It shows the course and a "Start this free
//   course" button, and gives WhatsApp and the other apps a title, a short
//   description and a picture for the link preview.
// - Nothing about the learner is shared unless they choose it: by default the
//   link carries only the course. If they tick "Add my first name", the link
//   also carries their first name (?n=Thandi), which the public page shows.
//   No email, no account details, no quiz scores, no dates.
// - The name in a share link is only what the link says. Anyone could type a
//   link with any name, so the public page says it doesn't confirm who
//   finished the course.
//
// Preview pictures live in public/img/share/<course>.png (1200 × 630). Make
// them with: python3 tools/make-share-images.py. A course without its own
// picture uses public/img/share/default.png.

import { esc } from "./markdown.js";
import { findCourse, DEVICES } from "./content.js";
import { layout, html, BRAND } from "./views.js";

// A first name as it may appear in a share link: letters, apostrophes and
// hyphens, at most two words and 24 characters. Anything else is dropped, so a
// link can't carry a sentence or a web address in place of a name.
export function shareName(value) {
  return String(value || "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} '’-]/gu, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(" ")
    .slice(0, 24)
    .trim();
}

export function shareUrl(origin, course, name = "") {
  const n = shareName(name);
  return `${origin}/share/${course.slug}${n ? `?n=${encodeURIComponent(n)}` : ""}`;
}

// The words that go with the link. WhatsApp and the phone's share sheet take
// the whole message; X takes the words and the link separately; Facebook and
// LinkedIn take only the link and build the preview from the public page.
function messages(course) {
  const words = `I just finished "${course.title}", a free course from ${BRAND}. Plain-language AI lessons for South Africans, free to read on your phone or computer.`;
  const short = `I just finished "${course.title}", a free AI course from ${BRAND}.`;
  return { words, short };
}

function links(course, url) {
  const { words, short } = messages(course);
  const u = encodeURIComponent(url);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${words} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    x: `https://x.com/intent/tweet?text=${encodeURIComponent(short)}&url=${u}`,
  };
}

const APPS = [
  ["whatsapp", "WhatsApp"],
  ["facebook", "Facebook"],
  ["linkedin", "LinkedIn"],
  ["x", "X"],
];

// The share box on the completion record. `withName` comes from ?name=1, so the
// box works without JavaScript; with JavaScript the tick box swaps the links
// straight away.
export function shareBox(request, course, user, withName) {
  const origin = new URL(request.url).origin;
  const first = shareName(user.first_name);
  const plainUrl = shareUrl(origin, course);
  const namedUrl = first ? shareUrl(origin, course, first) : plainUrl;
  const plain = links(course, plainUrl);
  const named = links(course, namedUrl);
  const on = Boolean(withName && first);
  const { words } = messages(course);
  const here = `/learn/${course.slug}/record`;

  const buttons = APPS.map(
    ([key, label]) =>
      `<a class="share-btn share-${key}" href="${esc(on ? named[key] : plain[key])}" data-plain="${esc(plain[key])}" data-named="${esc(named[key])}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (opens in a new tab)</span></a>`
  ).join("");

  return `<section class="share-box no-print" id="share" data-share data-title="${esc(`${course.title} | ${BRAND}`)}" data-text="${esc(words)}" data-url-plain="${esc(plainUrl)}" data-url-named="${esc(namedUrl)}">
  <h2 class="h3">Share your finished course</h2>
  <p class="small">Tell your friends and family about the course. They get a link to a free page about it, where they can start it themselves.</p>
  ${first ? `<form class="share-name" method="get" action="${here}#share">
    <label><input type="checkbox" name="name" value="1"${on ? " checked" : ""} data-share-name> Add my first name (${esc(first)}) to the shared page</label>
    <button class="btn btn-link js-hide" type="submit">Update the links</button>
  </form>` : ""}
  <div class="share-buttons">
    ${buttons}
    <button class="share-btn share-copy" type="button" data-share-copy hidden>Copy link</button>
    <button class="share-btn share-more" type="button" data-share-native hidden>More apps</button>
  </div>
  <p class="small muted share-link">Link: <span data-share-link>${esc(on ? namedUrl : plainUrl)}</span></p>
  <p class="small muted share-status" aria-live="polite"></p>
  <p class="fine-print">We only share the course${first ? ", and your first name if you tick the box" : ""}. Never your email address, your quiz scores or anything else from your account. Nothing is posted until you press send or post in the app.</p>
</section>`;
}

// ---------- The public page a share link opens ----------

async function previewImage(env, origin, slug) {
  const own = `/img/share/${slug}.png`;
  try {
    const res = await env.ASSETS.fetch(new Request(`${origin}${own}`, { method: "HEAD" }));
    if (res.ok) return own;
  } catch {
    // fall through to the default picture
  }
  return "/img/share/default.png";
}

export async function sharePage(request, env, slug, user = null) {
  const course = findCourse(slug);
  if (!course || course.hidden || course.reference) return null;
  const url = new URL(request.url);
  const origin = url.origin;
  const name = shareName(url.searchParams.get("n"));
  const image = await previewImage(env, origin, course.slug);

  const title = name ? `${name} finished "${course.title}"` : `Course finished: ${course.title}`;
  const description = `A free course from ${BRAND}. ${course.tagline}`;
  const pageUrl = shareUrl(origin, course, name);
  const start = `/learn/${course.slug}`;

  const body = `<section class="section share-page"><div class="wrap narrow">
<p class="eyebrow">Course finished <span aria-hidden="true">✔</span></p>
<h1>${name ? `${esc(name)} finished ${esc(course.title)}` : esc(course.title)}</h1>
${course.subtitle ? `<p class="subtitle">${esc(course.subtitle)}</p>` : ""}
<p class="lead">${esc(course.tagline)}</p>
<div class="facts">
  <div><b>You leave with</b><span>${esc(course.result)}</span></div>
  <div><b>Time</b><span>${esc(course.time)}</span></div>
  <div><b>Device</b><span>${esc(DEVICES[course.device] || "")}</span></div>
  <div><b>Cost</b><span>Free. Lesson 1 is open to everyone; a free account opens the rest.</span></div>
</div>
<div class="btn-row">
  <a class="btn btn-primary" href="${start}">Start this free course</a>
  <a class="btn btn-ghost" href="/">See all free courses</a>
</div>
<p class="fine-print">${name ? "This page comes from a share link. It shows the name the person who shared it chose, and doesn't confirm who finished the course. " : ""}${BRAND} is general education, not legal, financial, medical or tax advice.</p>
</div></section>`;

  return html(
    layout({
      title,
      user,
      active: "",
      scripts: false,
      description,
      og: {
        title,
        description,
        url: pageUrl,
        image: `${origin}${image}`,
        imageAlt: `${course.title}: a free course from ${BRAND}.`,
      },
      body,
    }),
    200,
    { "cache-control": "public, max-age=300" }
  );
}
