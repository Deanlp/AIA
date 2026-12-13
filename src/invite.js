// Invite a friend.
//
// - /invite is a public page where anyone (with or without an account) gets a
//   link to send to a friend. The same box sits on My learning.
// - The link goes to /join, a public welcome page for the friend, with the
//   site's usual link-preview picture and a button to start the first course.
// - The learner sends the link themselves, in WhatsApp or any other app. We
//   never ask for a friend's number or email, and the link carries nothing
//   about the person who sent it.
// - Each time /join is opened by a person (not a link-preview robot), one
//   running total goes up by one ("count:invite-opens"). It holds nothing
//   about anyone: no name, no account, no address, no date. The admin page
//   shows the total. It counts opens, not people: one friend opening the
//   link twice counts twice.

import { esc } from "./markdown.js";
import { findCourse, DEVICES } from "./content.js";
import { layout, html, BRAND, SHARE_IMAGE, SHARE_ALT } from "./views.js";
import { addToCount } from "./store.js";

export const INVITE_COUNT = "invite-opens";

export const inviteUrl = (origin) => `${origin}/join`;

const WORDS = `I'm learning about AI with ${BRAND}. It's free, in plain language and works on your phone. Have a look:`;

// The invite box: on /invite and on My learning. It uses the same markup as the
// course share box, so public/js/learn.js adds Copy link and More apps.
export function inviteBox(origin, { heading = "h2", id = "invite" } = {}) {
  const url = inviteUrl(origin);
  const text = `${WORDS} ${url}`;
  return `<section class="share-box invite-box no-print" id="${id}" data-share data-title="${esc(BRAND)}" data-text="${esc(WORDS)}" data-url-plain="${esc(url)}">
  <${heading} class="h3">Invite a friend</${heading}>
  <p class="small">Know someone who'd like to learn AI without the jargon? Send them the link. The courses are free and work on a phone.</p>
  <div class="share-buttons">
    <a class="share-btn share-whatsapp" href="${esc(`https://wa.me/?text=${encodeURIComponent(text)}`)}" target="_blank" rel="noopener noreferrer">Send on WhatsApp<span class="sr-only"> (opens in a new tab)</span></a>
    <button class="share-btn share-copy" type="button" data-share-copy hidden>Copy link</button>
    <button class="share-btn share-more" type="button" data-share-native hidden>More apps</button>
  </div>
  <p class="small muted share-link">Link: <span data-share-link>${esc(url)}</span></p>
  <p class="small muted share-status" aria-live="polite"></p>
  <p class="fine-print">You send the link yourself. We don't ask for your friend's number or email, and the link carries nothing about you.</p>
</section>`;
}

// /invite: the page the footer link opens.
export function invitePage(request, user = null) {
  const origin = new URL(request.url).origin;
  const body = `<section class="section"><div class="wrap narrow">
<span class="eyebrow">Tell a friend</span>
<h1>Invite a friend</h1>
<p class="lead">Every course at ${BRAND} is free, on a phone or computer. If you know someone who'd find it useful, send them the link.</p>
${inviteBox(origin, { id: "invite-box" })}
</div></section>`;
  return html(layout({
    title: "Invite a friend",
    user,
    active: "",
    description: `Send a friend the link to ${BRAND}: free, plain-language AI courses for South Africans.`,
    body,
  }));
}

// Link-preview robots (WhatsApp, Facebook, X and others) open the link before
// anyone taps it. They don't count.
const ROBOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|skype|discord|embedly|vkshare|pinterest|lighthouse|headless|curl|wget|python|httpclient/i;

export function isPerson(request) {
  if (request.method !== "GET") return false;
  const purpose = request.headers.get("sec-purpose") || request.headers.get("purpose") || "";
  if (/prefetch|prerender/i.test(purpose)) return false;
  const ua = request.headers.get("user-agent") || "";
  return Boolean(ua) && !ROBOT.test(ua);
}

// /join: the page an invite link opens.
export async function joinPage(request, env, user = null) {
  if (isPerson(request)) {
    try {
      await addToCount(env, INVITE_COUNT);
    } catch (err) {
      console.error("invite count", err && err.message);
    }
  }
  const origin = new URL(request.url).origin;
  const first = findCourse("ai-without-fear");
  const title = `You're invited to ${BRAND}`;
  const description = "Short, plain-language AI courses for South Africans. Free, and made for your phone.";

  const body = `<section class="section share-page"><div class="wrap narrow">
<p class="eyebrow">You're invited</p>
<h1>Learn AI in plain language, for free</h1>
<p class="lead">A friend sent you this link. ${BRAND} has short AI courses made for South Africans, with no jargon and no hype. Every course is free and works on your phone.</p>
<div class="facts">
  <div><b>Cost</b><span>Free. Anyone can read the first lesson of each course. A free account opens the rest.</span></div>
  <div><b>Device</b><span>${esc(DEVICES.phone || "Phone or computer")}</span></div>
  ${first ? `<div><b>Start with</b><span>${esc(first.title)}: the best first course if you're new to AI or a bit wary of it.</span></div>` : ""}
</div>
<div class="btn-row">
  ${first ? `<a class="btn btn-primary" href="/learn/${first.slug}">Start the first course</a>` : ""}
  <a class="btn ${first ? "btn-ghost" : "btn-primary"}" href="/">See all free courses</a>
</div>
<p class="fine-print">${BRAND} is general education, not legal, financial, medical or tax advice.</p>
</div></section>`;

  return html(
    layout({
      title,
      user,
      active: "",
      scripts: false,
      description,
      og: { title, description, url: inviteUrl(origin), image: SHARE_IMAGE, imageAlt: SHARE_ALT },
      body,
    })
  );
}
