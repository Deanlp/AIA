// The learning area: dashboard, course pages, lessons, progress and the
// completion record.

import { esc, renderMarkdown } from "./markdown.js";
import { DEVICES, LEVELS, courses, findCourse, findLesson, SECOND_BRAIN_PAGES, TRACKS } from "./content.js";
import { layout, html, json, redirect, progressBar, messagePage, readForm, BRAND } from "./views.js";
import { getProgress, putProgress } from "./store.js";
import { promoMode, safeNext } from "./account.js";
import { shareBox } from "./share.js";
import { inviteBox } from "./invite.js";
import { canSendMail } from "./mail.js";
import { SECTIONS, START_HERE, beforeCourse, nextCourses, sectionKey, sectionName, startStep } from "./paths.js";

// ---------- Access ----------

// Life withAI Academy is free. Course pages are open to everyone. Without an
// account, a visitor can read the first lesson of each course and any lesson
// marked FREE in content.js (the free safety guide). Reference sets (Personal
// Toolbox, Free Tools List and Quick Guides) need an account for every page.
// A free account opens everything and saves progress.
export function isOpenLesson(course, lesson) {
  return Boolean(!course.reference && lesson.free);
}

function courseState(progress, slug) {
  const c = (progress.courses[slug] ||= {});
  c.lessons ||= {};
  return c;
}

function stats(course, progress) {
  const st = progress.courses[course.slug] || {};
  const ls = st.lessons || {};
  const done = course.core.filter((l) => ls[l.slug]?.done).length;
  const total = course.core.length;
  const next = course.core.find((l) => !ls[l.slug]?.done) || null;
  return { done, total, pct: total ? (done / total) * 100 : 0, next, complete: total > 0 && done === total };
}

// ---------- Favourites ----------
// progress.favourites = { courseSlug: dateStarred }. Saved per learner.

function isFavourite(progress, slug) {
  return Boolean(progress.favourites && progress.favourites[slug]);
}

function favouriteButton(course, on, next, compact = false) {
  const words = on ? "Favourite" : "Add to favourites";
  return `<form class="fav-form" method="post" action="/learn/favourite">
  <input type="hidden" name="course" value="${esc(course.slug)}">
  <input type="hidden" name="next" value="${esc(next)}">
  <button class="fav-btn${on ? " on" : ""}${compact ? " fav-compact" : ""}" type="submit" aria-pressed="${on ? "true" : "false"}" title="${on ? "Remove from your favourites" : "Add to your favourites"}"><span aria-hidden="true">${on ? "★" : "☆"}</span> ${compact ? `<span class="sr-only">${words}</span>` : words}<span class="sr-only">: ${esc(course.title)}</span></button>
</form>`;
}

export async function toggleFavourite(request, env, auth) {
  const form = await readForm(request);
  const course = findCourse(String(form.get("course") || ""));
  const next = safeNext(String(form.get("next") || ""));
  if (!course || course.hidden) return redirect(next);
  const progress = await getProgress(env, auth.user.id);
  const favs = (progress.favourites ||= {});
  if (favs[course.slug]) delete favs[course.slug];
  else favs[course.slug] = new Date().toISOString();
  await putProgress(env, auth.user.id, progress);
  return redirect(next);
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
}

function minutes(m) {
  if (!m) return "";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

// ---------- Next-course suggestions (see src/paths.js) ----------

// Short facts for a suggested course, worded like the home page's course list.
const DEVICE_SHORT = { phone: "phone", computer: "best on a computer", mixed: "phone and computer" };
// What a reference set calls its pages: "resources", "guides".
function pageWord(c, n) {
  const [one, many] = c.pages || ["page", "pages"];
  return n === 1 ? one : many;
}

function courseFacts(c) {
  if (c.reference) return [`${c.lessons.length} ${pageWord(c, c.lessons.length)}`, "dip in any time", DEVICE_SHORT[c.device] || ""].filter(Boolean).join(" · ");
  return [LEVELS[c.level] || "", `${c.core.length} short lessons`, DEVICE_SHORT[c.device] || ""]
    .filter(Boolean)
    .join(" · ");
}

// Start here's five courses as numbered steps, finished ones ticked and the
// current one marked. Signed-out visitors get the steps without ticks.
function startSteps(progress, currentSlug = "") {
  const list = START_HERE.map((slug) => courses().find((c) => c.slug === slug)).filter((c) => c && !c.hidden);
  const doneCount = list.filter((c) => stats(c, progress).complete).length;
  return `<ol class="start-steps" aria-label="Start here: ${list.length} courses, ${doneCount} finished">${list
    .map((c, i) => {
      const done = stats(c, progress).complete;
      const cur = c.slug === currentSlug;
      return `<li class="start-step${done ? " done" : ""}${cur ? " current" : ""}"><a href="/learn/${c.slug}"${cur ? ' aria-current="page"' : ""}><span class="start-step-n" aria-hidden="true">${done ? "✔" : i + 1}</span><span class="start-step-name">${esc(c.short)}</span><span class="sr-only">${done ? ", finished" : ""}${cur ? ", this course" : ""}</span></a></li>`;
    })
    .join("")}</ol>`;
}

function startDoneCount(progress) {
  return START_HERE.filter((slug) => {
    const c = courses().find((x) => x.slug === slug);
    return c && stats(c, progress).complete;
  }).length;
}

// The button for a suggested course: Start, or Continue where they left off.
function startLink(c, progress, cls = "btn btn-primary") {
  const s = stats(c, progress);
  if (s.done && s.next) {
    return `<a class="${cls}" href="/learn/${c.slug}/${s.next.slug}">Continue: lesson ${s.next.index + 1} of ${s.total}</a>`;
  }
  return `<a class="${cls}" href="/learn/${c.slug}/${c.lessons[0].slug}">${c.reference ? `Open the ${pageWord(c, 2)}` : "Start this course"}</a>`;
}

// "Up next" card: one main suggestion with its reason, and up to two others.
// Signed-out visitors (progress with no courses) get the same path, unfiltered.
function upNext(course, progress, { title = "" } = {}) {
  const isDone = (slug) => {
    const c = courses().find((x) => x.slug === slug);
    return Boolean(c && !c.reference && stats(c, progress).complete);
  };
  const list = nextCourses(course, isDone);
  if (!list.length) {
    return `<section class="card up-next" aria-labelledby="up-next-h">
  <p class="eyebrow">Up next</p>
  <h2 class="h3" id="up-next-h">You've finished every course</h2>
  <p>You've worked through every course in the academy. Well done. Come back to any of them when you need a refresher.</p>
</section>`;
  }
  const [main, ...more] = list;
  const step = startStep(main.course);
  const sec = step ? `Start here, course ${step} of ${START_HERE.length}` : sectionName(main.course);
  if (startStep(course) && startDoneCount(progress) === START_HERE.length) {
    title = `You've finished all ${START_HERE.length} Start here courses. Up next`;
  }
  return `<section class="card up-next" aria-labelledby="up-next-h">
  <p class="eyebrow">${title ? esc(title) : `Up next${sec ? ` · ${esc(sec)}` : ""}`}</p>
  <h2 class="h3" id="up-next-h"><a href="/learn/${main.course.slug}">${esc(main.course.title)}</a></h2>
  <p>${esc(main.reason)}</p>
  <p class="small muted">${esc(courseFacts(main.course))}</p>
  <div class="btn-row">${startLink(main.course, progress)}<a class="btn btn-ghost" href="/learn/${main.course.slug}">See what's in it</a></div>
  ${more.length ? `<h3 class="up-next-or">Or pick one of these</h3>
  <ul class="up-next-more">${more
    .map((m) => `<li><a href="/learn/${m.course.slug}">${esc(m.course.title)}</a><span class="small muted">${esc(m.reason)} <span class="meta">${esc(courseFacts(m.course))}</span></span></li>`)
    .join("")}</ul>` : ""}
</section>`;
}

// The second-brain tracker on the dashboard (AI for Everyday Life, Lesson 6).
const TRACKER = {
  key: "notes", pages: SECOND_BRAIN_PAGES, title: "Your second brain", noun: "notes",
  intro: "Tick each note once it exists in your own notes folder, is dated and holds no ID numbers, bank details, passwords or other people's private information.",
};

// ---------- Dashboard ----------

export async function dashboard(request, env, auth) {
  const u = auth.user;
  const progress = await getProgress(env, u.id);
  const url = new URL(request.url);
  const all = courses().filter((c) => !c.hidden);
  const tr = TRACKER;
  const marks = progress[tr.key] || {};

  // The top card: carry on with a course they're part-way through (the one
  // they touched last first). If there's none, suggest what to do next after
  // the course they finished last (src/paths.js), or Start Here for someone new.
  let cont = null;
  let suggestFrom = null;
  const last = findCourse(progress.lastCourse);
  const order = last ? [last, ...all] : all;
  for (const c of order) {
    if (c.reference) continue;
    const s = stats(c, progress);
    if (s.next && (s.done || c === last)) { cont = { c, s }; break; }
  }
  if (!cont) {
    // The finished course with the most recent "done" date.
    let latest = "";
    for (const c of all) {
      if (c.reference || !stats(c, progress).complete) continue;
      const ls = progress.courses[c.slug].lessons;
      const when = c.core.map((l) => ls[l.slug].done).sort().pop() || "";
      if (when >= latest) { latest = when; suggestFrom = c; }
    }
  }
  const starter = findCourse("ai-without-fear");
  const starterNew = !cont && !suggestFrom && starter && !stats(starter, progress).done ? starter : null;

  const totalDone = all.filter((c) => !c.reference).reduce((n, c) => n + stats(c, progress).done, 0);
  const totalLessons = all.filter((c) => !c.reference).reduce((n, c) => n + c.core.length, 0);
  const brainDone = tr.pages.filter(([n]) => marks[n]).length;

  // A compact row per course: title and short facts, status, one button and
  // the star. Much shorter than a card on a phone.
  const row = (c) => {
    const s = stats(c, progress);
    let status, btn;
    if (c.reference) {
      status = `<span class="pill">Reference</span>`;
      btn = `<a class="btn btn-ghost btn-sm" href="/learn/${c.slug}">Open<span class="sr-only"> ${esc(c.title)}</span></a>`;
    } else if (s.complete) {
      status = `<span class="pill pill-done">Complete</span>`;
      btn = `<a class="btn btn-ghost btn-sm" href="/learn/${c.slug}">Review<span class="sr-only"> ${esc(c.title)}</span></a>`;
    } else if (s.done) {
      status = `<span class="pill pill-progress">${s.done} of ${s.total} done</span>`;
      btn = `<a class="btn btn-primary btn-sm" href="/learn/${c.slug}/${s.next.slug}">Continue<span class="sr-only"> ${esc(c.title)}</span></a>`;
    } else {
      status = `<span class="pill">Not started</span>`;
      btn = `<a class="btn btn-primary btn-sm" href="/learn/${c.slug}/${c.lessons[0].slug}">Start<span class="sr-only"> ${esc(c.title)}</span></a>`;
    }
    const step = startStep(c);
    return `<li class="dash-row">
  <div class="dash-row-main"><a class="dash-row-title" href="/learn/${c.slug}">${step ? `<span class="dash-step">${step}.</span> ` : ""}${esc(c.title)}</a><span class="small muted">${esc(courseFacts(c))}</span></div>
  <div class="dash-row-side">${status}${btn}${favouriteButton(c, isFavourite(progress, c.slug), "/learn", true)}</div>
</li>`;
  };
  const rows = (list) => `<ul class="dash-rows">${list.map(row).join("")}</ul>`;

  // Group the courses under the home page's section headings. A section
  // where every course is finished starts folded shut.
  const groups = [...Object.keys(SECTIONS), ""].map((key) => {
    const list = all.filter((c) => sectionKey(c) === key);
    if (!list.length) return "";
    const counted = list.filter((c) => !c.reference);
    const finished = counted.filter((c) => stats(c, progress).complete).length;
    const allDone = counted.length > 0 && finished === counted.length;
    return `<details class="dash-group"${allDone ? "" : " open"}>
  <summary><h3 class="dash-group-h">${esc(SECTIONS[key] || "More courses")}</h3>${counted.length ? `<span class="small muted">${finished} of ${counted.length} finished</span>` : ""}</summary>
  ${key === "start" ? startSteps(progress) : ""}
  ${rows(list)}
</details>`;
  }).join("");

  const favs = all
    .filter((c) => isFavourite(progress, c.slug))
    .sort((a, b) => progress.favourites[a.slug].localeCompare(progress.favourites[b.slug]));
  const favSection = favs.length
    ? `<h2>Your favourites</h2>
<p class="muted small">The courses you starred. Tap the star again to take one off the list.</p>
${rows(favs)}`
    : `<p class="muted small fav-tip">Tip: tap the <b>☆</b> star next to any course to keep the ones you want to do at the top of this page.</p>`;

  const brain = `<form class="card brain-tracker" method="post" action="/learn/brain" data-brain-form>
  <h2 class="h3">${tr.title}</h2>
  <p class="small">${tr.intro} <span data-brain-count>${brainDone} of ${tr.pages.length} ${tr.noun} done.</span></p>
  ${progressBar((brainDone / tr.pages.length) * 100, tr.title)}
  <ul class="brain-list">${tr.pages.map(
    ([n, name]) =>
      `<li><label><input type="checkbox" name="page_${n}" value="yes" data-brain="${n}"${marks[n] ? " checked" : ""}> <b>${n}</b> ${esc(name)}</label></li>`
  ).join("")}</ul>
  <button class="btn btn-ghost js-hide" type="submit">Save</button>
  <p class="save-status small muted" aria-live="polite"></p>
</form>`;

  const welcome = url.searchParams.get("welcome")
    ? `<div class="notice" role="status"><b>Welcome, ${esc(u.first_name)}!</b> Your account is ready. Every course here is free. A good place to start is <a href="/learn/ai-without-fear">${esc(findCourse("ai-without-fear")?.title || "the starter course")}</a>.${
        u.email_verified === false && canSendMail(env, request)
          ? ` We've also emailed you a link to confirm your email address.`
          : ""}</div>`
    : "";

  const body = `<section class="section dash"><div class="wrap">
${welcome}
<span class="eyebrow">My learning</span>
<h1>Hello, ${esc(u.first_name)}</h1>
<div class="grid dash-top">
  ${
    cont
      ? `<div class="card continue"><span class="eyebrow">Continue</span><h2 class="h3">${esc(cont.s.next.title)}</h2><p class="muted">${esc(cont.c.title)} · ${cont.s.next.label ? esc(cont.s.next.label) : `lesson ${cont.s.next.index + 1} of ${cont.s.total}`}${cont.s.next.minutes ? ` · ${minutes(cont.s.next.minutes)}` : ""}</p><a class="btn btn-primary" href="/learn/${cont.c.slug}/${cont.s.next.slug}">Continue learning</a></div>`
      : suggestFrom
      ? upNext(suggestFrom, progress, { title: `You finished ${suggestFrom.short}. Up next` })
      : starterNew
      ? `<div class="card continue"><span class="eyebrow">Start here</span><h2 class="h3">${esc(starterNew.title)}</h2><p class="muted">${esc(courseFacts(starterNew))}. The best first course if you're new to AI or wary of it.</p>${startLink(starterNew, progress)}</div>`
      : `<div class="card continue"><span class="eyebrow">Nice work</span><h2 class="h3">You're up to date</h2><p class="muted">You've finished every course you've started. Pick a new one below.</p></div>`
  }
  <div class="card stat-card">
    <div class="stat"><b>${totalDone}</b><span>lessons done</span></div>
    <div class="stat"><b>${totalLessons}</b><span>lessons in the academy</span></div>
    <div class="stat"><b>${brainDone}/${tr.pages.length}</b><span>second-brain notes</span></div>
  </div>
</div>
${inviteBox(url.origin)}
${favSection}
<h2>All courses</h2>
${groups}
${brain}
</div></section>`;

  return html(layout({ title: "My learning", user: u, body }));
}

export async function saveBrainForm(request, env, auth) {
  const form = await readForm(request);
  const progress = await getProgress(env, auth.user.id);
  const tr = TRACKER;
  const marks = (progress[tr.key] ||= {});
  const now = new Date().toISOString();
  for (const [n] of tr.pages) {
    if (form.get(`page_${n}`) === "yes") marks[n] ||= now;
    else delete marks[n];
  }
  await putProgress(env, auth.user.id, progress);
  return redirect("/learn");
}

// ---------- Course page ----------


export async function coursePage(request, env, auth, course, { notice = "" } = {}) {
  // auth is null for signed-out visitors: they can read everything, but
  // nothing is saved.
  const u = auth ? auth.user : null;
  const progress = u ? await getProgress(env, u.id) : { courses: {} };
  const s = stats(course, progress);
  const ls = progress.courses[course.slug]?.lessons || {};
  const before = beforeCourse(course);
  const beforeDone = before && u && !before.reference && stats(before, progress).complete;
  const after = nextCourses(course)[0];
  const section = sectionName(course);
  const step = startStep(course);

  // A reference set is a plain list of pages: no numbers, ticks or quizzes.
  const resources = `<h2>What's inside</h2>
<ul class="resource-list">${course.lessons
    .map((l) => {
      const meta = [l.minutes ? `${minutes(l.minutes)} to read` : "", course.device !== "computer" && l.device === "computer" ? "best on a computer" : ""].filter(Boolean).join(" · ");
      return `<li><a class="resource-title" href="/learn/${course.slug}/${l.slug}">${esc(l.title)}</a><p class="small muted">${esc(l.summary)}${meta ? ` <span class="meta">${meta}</span>` : ""}</p></li>`;
    })
    .join("")}</ul>`;

  const modules = course.reference ? resources : course.modules
    .map(
      (m) => `<div class="module">
  ${m.title ? `<h2 class="h3">${esc(m.title)}</h2>` : ""}
  <ol class="lesson-list" start="${m.lessons[0].index + 1}">${m.lessons
        .map((l) => {
          const st = ls[l.slug] || {};
          const mark = !u ? "" : st.done ? `<span class="tick" aria-label="Done">✔</span>` : `<span class="tick todo" aria-hidden="true"></span>`;
          const meta = [!u && l.free ? "free to try, no account needed" : "", l.minutes ? minutes(l.minutes) : "", course.device !== "computer" && l.device === "computer" ? "best on a computer" : "", l.quizQuestions ? "quiz" : "", l.tasks ? `${l.tasks} ${l.tasks === 1 ? "check" : "checks"}` : ""]
            .filter(Boolean)
            .join(" · ");
          const name = `${l.label ? `${esc(l.label)}: ` : ""}${esc(l.title)}`;
          const title = `<a href="/learn/${course.slug}/${l.slug}">${name}</a>`;
          return `<li>${mark}<div><div class="lesson-title">${title}</div><div class="small muted">${esc(l.summary)}${meta ? ` <span class="meta">${meta}</span>` : ""}</div></div></li>`;
        })
        .join("")}</ol>
</div>`
    )
    .join("");

  const here = `/learn/${course.slug}`;
  const signup = `/account/signup?next=${encodeURIComponent(here)}`;
  const login = `/account/login?next=${encodeURIComponent(here)}`;
  const promo = promoMode(env);
  const saveBox = u
    ? ""
    : course.reference && promo
    ? `<div class="card unlock">
  <h2 class="h3">Sign in to open these ${pageWord(course, 2)}.</h2>
  <p>Everything here is free with an account. We're testing the academy: sign in with your email address and tester code to open every ${pageWord(course, 1)}.</p>
  <div class="btn-row"><a class="btn btn-primary" href="${login}">Sign in with a tester code</a></div>
</div>`
    : course.reference
    ? `<div class="card unlock">
  <h2 class="h3">Create a free account to open these ${pageWord(course, 2)}.</h2>
  <p>Everything here is free with an account. It takes a minute, and you'll also be able to read every course and save your progress.</p>
  <div class="btn-row"><a class="btn btn-primary" href="${signup}">Create a free account</a><a class="btn btn-ghost" href="${login}">Log in</a></div>
</div>`
    : promo
    ? `<div class="card unlock">
  <h2 class="h3">Lesson 1 is free to try. Sign in to read the rest.</h2>
  <p>Anyone can read the first lesson, no account needed. We're testing the academy: sign in with your email address and tester code to read the rest of the course, save your ticks, quiz scores and finished lessons, star the courses you want to do, and get a completion record at the end.</p>
  <div class="btn-row"><a class="btn btn-primary" href="${login}">Sign in with a tester code</a></div>
</div>`
    : `<div class="card unlock">
  <h2 class="h3">Lesson 1 is free to try. Create a free account to read the rest.</h2>
  <p>Anyone can read the first lesson, no account needed. A free account opens every lesson, saves your ticks, quiz scores and finished lessons, and gives you a completion record at the end. Self-paced online, on any device, and every course stays free.</p>
  <div class="btn-row"><a class="btn btn-primary" href="${signup}">Create a free account</a><a class="btn btn-ghost" href="${login}">Log in</a></div>
</div>`;
  const fav = u
    ? favouriteButton(course, isFavourite(progress, course.slug), here)
    : `<a class="fav-btn" href="${login}"><span aria-hidden="true">☆</span> Sign in to add to favourites</a>`;

  const cta = course.reference
    ? ""
    : u && s.complete
    ? `<a class="btn btn-primary" href="/learn/${course.slug}/record">See your completion record</a><a class="btn btn-ghost" href="/learn/${course.slug}/record#share">Share this course</a>`
    : `<a class="btn btn-primary" href="/learn/${course.slug}/${(s.next || course.lessons[0]).slug}">${s.done ? "Continue" : course.reference ? "Open" : "Start the course"}</a>`;

  const body = `<section class="section course-head"><div class="wrap">
<p class="crumbs">${u ? `<a href="/learn">My learning</a>` : `<a href="/">${esc(TRACKS.individual.name)}</a>`} › ${esc(course.title)}</p>
${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}
${step ? `<p class="eyebrow">Start here: course ${step} of ${START_HERE.length}</p>` : ""}
<h1>${esc(course.title)}</h1>
${course.subtitle ? `<p class="subtitle">${esc(course.subtitle)}</p>` : ""}
<p class="lead">${esc(course.tagline)}</p>
${course.reference ? `<div class="facts">
  <div><b>What it's for</b><span>${esc(course.result)}</span></div>
  <div><b>How to use it</b><span>Dip in whenever you need it. There's no order and nothing to finish.</span></div>
  <div><b>What's in it</b><span>${course.lessons.length} ${pageWord(course, course.lessons.length)}${course.device === "mixed" ? ", most of them fine on your phone" : ""}</span></div>
</div>` : `<div class="facts">
  <div><b>You leave with</b><span>${esc(course.result)}</span></div>
  <div><b>Time</b><span>${esc(course.time)}</span></div>
  <div><b>Level</b><span>${esc(LEVELS[course.level] || "")}</span></div>
  <div><b>Device</b><span>${esc(DEVICES[course.device] || "")}</span></div>
  <div><b>Lessons</b><span>${course.core.length}${course.lessons.length > course.core.length ? ` + ${course.lessons.length - course.core.length} optional` : ""}${course.minutes ? ` · about ${minutes(course.minutes)} of reading, plus the exercises` : ""}</span></div>
</div>`}
${step ? startSteps(progress, course.slug) : ""}
${(section && !step) || before || after ? `<ul class="course-path small">
  ${section && !step ? `<li><b>Part of</b><span>${esc(section)}</span></li>` : ""}
  ${before ? `<li><b>Good to do first</b><span><a href="/learn/${before.slug}">${esc(before.title)}</a>${beforeDone ? ` <span class="tick" aria-label="Done">✔</span>` : before.slug === "ai-without-fear" ? ` <span class="muted">(if you're new to AI)</span>` : ""}</span></li>` : ""}
  ${after ? `<li><b>${course.reference ? "Goes with" : "Leads on to"}</b><span><a href="/learn/${after.course.slug}">${esc(after.course.title)}</a></span></li>` : ""}
</ul>` : ""}
${u && !course.reference ? `${progressBar(s.pct, "Course progress")}<p class="small muted">${s.done} of ${s.total} lessons done</p>` : ""}
<div class="btn-row">${cta}${fav}</div>
</div></section>
<section class="section alt"><div class="wrap">
${u && s.complete && !course.reference ? upNext(course, progress, { title: "You've finished this course. Up next" }) : ""}
${saveBox}
${modules}
</div></section>`;

  return html(layout({ title: course.title, user: u, body, active: course.slug === "free-tools" ? "free-tools" : "learn", index: !course.hidden }));
}

// ---------- Lesson page ----------

export async function lessonPage(request, env, auth, course, lesson) {
  // Signed-out visitors only reach open lessons (see isOpenLesson); nothing is
  // saved for them.
  const preview = !auth;
  const u = preview ? null : auth.user;
  const progress = preview ? { courses: {} } : await getProgress(env, u.id);

  const ls = progress.courses[course.slug]?.lessons || {};
  const st = ls[lesson.slug] || {};
  const rendered = renderMarkdown(lesson.body, new Set(st.checks || []));
  const prev = course.lessons[lesson.index - 1];
  const next = course.lessons[lesson.index + 1];
  const mod = course.modules[lesson.module];
  // On the last lesson, the pager points to the suggested next course.
  const nextCourse = next || course.reference ? null : nextCourses(course, (slug) => {
    const c = courses().find((x) => x.slug === slug);
    return Boolean(c && !c.reference && stats(c, progress).complete);
  })[0];

  const toc = course.modules
    .map(
      (m) =>
        `${m.title ? `<p class="toc-mod">${esc(m.title)}</p>` : ""}<${course.reference ? "ul" : "ol"} class="toc${course.reference ? " toc-plain" : ""}" start="${m.lessons[0].index + 1}">${m.lessons
          .map(
            (l) =>
              `<li class="${l.slug === lesson.slug ? "current" : ""}${ls[l.slug]?.done ? " done" : ""}"><a href="/learn/${course.slug}/${l.slug}"${
                l.slug === lesson.slug ? ' aria-current="page"' : ""
              }>${l.label ? `${esc(l.label)}: ` : ""}${esc(l.title)}</a></li>`
          )
          .join("")}</${course.reference ? "ul" : "ol"}>`
    )
    .join("");

  const quizNote = st.quiz ? `<p class="small muted">Best quiz score so far: ${st.quiz.score} out of ${st.quiz.total}.</p>` : "";

  // After signing up from a free lesson, carry on with the next one.
  const after = `/learn/${course.slug}/${(next || lesson).slug}`;
  const signup = `/account/signup?next=${encodeURIComponent(after)}`;
  const login = `/account/login?next=${encodeURIComponent(after)}`;
  const nextOpen = next && isOpenLesson(course, next);
  const promo = promoMode(env);
  const previewTop = course.reference
    ? ""
    : preview && promo
    ? `<div class="notice" role="status">This lesson is free to try without signing in, so your ticks and quiz score won't be saved. <a href="${login}">Sign in with your email and tester code</a> to read the rest of the course and save your progress.</div>`
    : preview
    ? `<div class="notice" role="status">This lesson is free to try without an account, so your ticks and quiz score won't be saved. <a href="${signup}">Create a free account</a> or <a href="${login}">log in</a> to read the rest of the course and save your progress.</div>`
    : "";
  const doneBox = course.reference
    ? `<div class="complete-box"><p class="muted small">Keep this page handy and come back whenever you need it.</p>${
        next ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next: ${esc(next.title)}</a>` : `<a class="btn btn-ghost" href="/learn/${course.slug}">Back to ${esc(course.title)}</a>`
      }</div>`
    : preview && promo
    ? `<div class="complete-box"><h2 class="h3 mt0">${next ? "Want to keep going?" : "Want to keep track?"}</h2>
  <p>Sign in with your email address and tester code to ${next && !nextOpen ? "read the next lesson and the rest of the course, and " : ""}save the lessons you've finished, your ticks and your quiz scores.</p>
  <div class="btn-row">${nextOpen ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next lesson</a>` : ""}<a class="btn ${nextOpen ? "btn-ghost" : "btn-primary"}" href="${login}">Sign in${next && !nextOpen ? " to keep going" : ""}</a></div></div>`
    : preview
    ? `<div class="complete-box"><h2 class="h3 mt0">${next ? "Want to keep going?" : "Want to keep track?"}</h2>
  <p>Create a free account to ${next && !nextOpen ? "read the next lesson and the rest of the course, and " : ""}save the lessons you've finished, your ticks and your quiz scores. It takes a minute, and every course stays free.</p>
  <div class="btn-row">${nextOpen ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next lesson</a>` : ""}<a class="btn ${nextOpen ? "btn-ghost" : "btn-primary"}" href="${signup}">Create my free account</a><a class="btn btn-link" href="${login}">I already have an account</a></div></div>`
    : course.reference
    ? `<div class="complete-box"><p class="muted small">This is a reference page. Come back whenever you need it.</p>${
        next ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next: ${esc(next.title)}</a>` : `<a class="btn btn-ghost" href="/learn">Back to My learning</a>`
      }</div>`
    : st.done
    ? `<div class="complete-box done"><p><span class="tick">✔</span> You marked this lesson done on ${fmtDate(st.done)}.</p>${quizNote}
  <div class="btn-row">${next ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next lesson</a>` : `<a class="btn btn-primary" href="/learn/${course.slug}">Back to the course</a>`}
  <form method="post" action="/learn/${course.slug}/${lesson.slug}/complete"><input type="hidden" name="undo" value="1"><button class="btn btn-link" type="submit">Mark as not done</button></form></div></div>`
    : `<div class="complete-box"><p>Finished reading and doing the tasks? Mark the lesson done to save your progress.</p>${quizNote}
  <form method="post" action="/learn/${course.slug}/${lesson.slug}/complete"><button class="btn btn-primary" type="submit">Mark lesson done${next ? " and go to the next one" : ""}</button></form></div>`;

  const body = `<div class="wrap lesson-wrap">
<aside class="lesson-side">
  <details class="toc-box" data-toc>
    <summary>${course.reference ? `Everything in ${esc(course.title)}` : `All lessons in ${esc(course.short)}`}</summary>
    <p class="small"><a href="/learn/${course.slug}">${course.reference ? `Back to ${esc(course.title)}` : "Course overview"}</a></p>
    ${toc}
  </details>
</aside>
<article class="lesson" data-course="${course.slug}" data-lesson="${lesson.slug}"${preview ? " data-preview" : ""}>
  ${previewTop}
  <p class="crumbs">${preview ? `<a href="/">${esc(TRACKS.individual.name)}</a>` : `<a href="/learn">My learning</a>`} › <a href="/learn/${course.slug}">${esc(course.short)}</a>${mod.title ? ` › ${esc(mod.title.split(" — ")[0])}` : ""}</p>
  <h1>${esc(lesson.title)}</h1>
  ${course.reference
    ? `<p class="lesson-meta">${[lesson.minutes ? `About ${minutes(lesson.minutes)} to read` : "", lesson.device === "computer" ? "best on a computer" : ""].filter(Boolean).join(" · ")}</p>`
    : `<p class="lesson-meta">${lesson.optional ? esc(lesson.label || "Optional") : `${lesson.label ? esc(lesson.label) : "Lesson"} ${lesson.index + 1} of ${course.core.length}`}${lesson.minutes ? ` · about ${minutes(lesson.minutes)} reading` : ""}${lesson.device === "computer" ? " · best on a computer" : ""}${
    rendered.tasks ? ` · <span data-task-count>${(st.checks || []).length} of ${rendered.tasks} checks ticked</span>` : ""
  }</p>`}
  ${lesson.summary ? `<p class="lead">${esc(lesson.summary)}</p>` : ""}
  <div class="lesson-body">${rendered.html}</div>
  <p class="save-status small muted" aria-live="polite"></p>
  ${doneBox}
  <nav class="pager" aria-label="${course.reference ? "Pages" : "Lessons"}">
    ${prev ? `<a href="/learn/${course.slug}/${prev.slug}">← ${esc(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a href="/learn/${course.slug}/${next.slug}">${esc(next.title)} →</a>` : nextCourse ? `<a class="pager-course" href="/learn/${nextCourse.course.slug}"><span class="small muted">Next course</span> ${esc(nextCourse.course.title)} →</a>` : "<span></span>"}
  </nav>
</article>
</div>`;

  return html(layout({ title: `${lesson.title} · ${course.short}`, user: u, body, index: isOpenLesson(course, lesson) }));
}

// ---------- Sign-in wall ----------

// What a signed-out visitor sees on a lesson that needs a free account. Light
// on purpose (no lesson text, no scripts) so it's quick on mobile data.
export function lessonGate(request, env, course, lesson) {
  const here = `/learn/${course.slug}/${lesson.slug}`;
  const signup = `/account/signup?next=${encodeURIComponent(here)}`;
  const login = `/account/login?next=${encodeURIComponent(here)}`;
  const promo = promoMode(env);
  const first = course.lessons.find((l) => isOpenLesson(course, l));
  const name = course.reference ? esc(lesson.title) : `${lesson.label ? `${esc(lesson.label)}: ` : `Lesson ${lesson.index + 1}: `}${esc(lesson.title)}`;
  const buttons = promo
    ? `<a class="btn btn-primary" href="${login}">Sign in with a tester code</a>`
    : `<a class="btn btn-primary" href="${signup}">Create my free account</a><a class="btn btn-ghost" href="${login}">Log in</a>`;
  const body = `<section class="section"><div class="wrap narrow">
<p class="crumbs"><a href="/">${esc(TRACKS.individual.name)}</a> › <a href="/learn/${course.slug}">${esc(course.short)}</a></p>
<h1>${promo ? "Sign in to keep going" : "Create a free account to keep going"}</h1>
<p class="lead">${course.reference ? `In ${esc(course.title)}` : `Next up in ${esc(course.title)}`}: <b>${name}</b>.</p>
<p>${promo
    ? `We're testing the academy. Sign in with your email address and tester code to read this ${course.reference ? pageWord(course, 1) : "lesson and the rest of the course"}.`
    : course.reference
    ? `Everything in ${esc(course.title)} is free with an account. It takes a minute, and you'll also be able to read every course and save your progress.`
    : "The first lesson of every course is free to try. To read the rest, create a free account. It takes a minute, every course stays free, and your ticks, quiz scores and finished lessons are saved."}</p>
<div class="btn-row">${buttons}</div>
${first && first.slug !== lesson.slug ? `<p class="small muted">Haven't started yet? <a href="/learn/${course.slug}/${first.slug}">Try ${first.index === 0 ? "the first lesson" : esc(first.title)} free</a>, or <a href="/learn/${course.slug}">see what's in the course</a>.</p>` : `<p class="small muted"><a href="/learn/${course.slug}">See what's in ${esc(course.short)}</a></p>`}
</div></section>`;
  return html(layout({ title: `${lesson.title} · ${course.short}`, body, scripts: false }), 200, { "X-Robots-Tag": "noindex" });
}

export async function completeLesson(request, env, auth, course, lesson) {
  const progress = await getProgress(env, auth.user.id);
  const form = await readForm(request);
  const st = courseState(progress, course.slug);
  const l = (st.lessons[lesson.slug] ||= {});
  const undo = form.get("undo") === "1";
  if (undo) delete l.done;
  else l.done ||= new Date().toISOString();
  progress.lastCourse = course.slug;
  await putProgress(env, auth.user.id, progress);
  if (undo) return redirect(`/learn/${course.slug}/${lesson.slug}`);
  const s = stats(course, progress);
  if (s.complete) return redirect(`/learn/${course.slug}/record?new=1`);
  const next = course.lessons[lesson.index + 1];
  return redirect(next ? `/learn/${course.slug}/${next.slug}` : `/learn/${course.slug}`);
}

// ---------- JSON progress API (ticks and quiz scores) ----------

export async function progressApi(request, env, auth) {
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }
  const course = findCourse(String(data.course || ""));
  const lesson = course && findLesson(course, String(data.lesson || ""));
  if (!lesson) return json({ ok: false, error: "unknown lesson" }, 404);
  const progress = await getProgress(env, auth.user.id);
  const st = courseState(progress, course.slug);
  const l = (st.lessons[lesson.slug] ||= {});

  if (Array.isArray(data.checks)) {
    l.checks = [...new Set(data.checks.map(Number))]
      .filter((n) => Number.isInteger(n) && n >= 0 && n < lesson.tasks)
      .sort((a, b) => a - b);
  }
  if (data.quiz && Number.isInteger(data.quiz.score) && Number.isInteger(data.quiz.total)) {
    const total = Math.min(Math.max(data.quiz.total, 0), lesson.quizQuestions);
    const score = Math.min(Math.max(data.quiz.score, 0), total);
    if (!l.quiz || score >= l.quiz.score) l.quiz = { score, total, at: new Date().toISOString() };
  }
  progress.lastCourse = course.slug;
  await putProgress(env, auth.user.id, progress);
  return json({ ok: true, checks: l.checks || [], quiz: l.quiz || null });
}

export async function brainApi(request, env, auth) {
  let data;
  try { data = await request.json(); } catch { return json({ ok: false }, 400); }
  const page = String(data.page || "");
  const tr = TRACKER;
  if (!tr.pages.some(([n]) => n === page)) return json({ ok: false }, 404);
  const progress = await getProgress(env, auth.user.id);
  const marks = (progress[tr.key] ||= {});
  if (data.done) marks[page] ||= new Date().toISOString();
  else delete marks[page];
  await putProgress(env, auth.user.id, progress);
  return json({ ok: true, done: tr.pages.filter(([n]) => marks[n]).length, total: tr.pages.length, noun: tr.noun });
}

// ---------- Completion record ----------

export async function recordPage(request, env, auth, course) {
  const u = auth.user;
  const progress = await getProgress(env, u.id);
  const s = stats(course, progress);
  if (course.reference || !s.complete) {
    return messagePage({
      title: "Not finished yet",
      message: `Your completion record appears once every lesson in ${esc(course.title)} is marked done. You have done ${s.done} of ${s.total}.`,
      user: u,
      status: 200,
      backHref: `/learn/${course.slug}`,
      backLabel: "Back to the course",
    });
  }
  const ls = progress.courses[course.slug].lessons;
  const dates = course.core.map((l) => ls[l.slug].done).sort();
  const quizzes = course.core.map((l) => ls[l.slug].quiz).filter(Boolean);
  const qScore = quizzes.reduce((n, q) => n + q.score, 0);
  const qTotal = quizzes.reduce((n, q) => n + q.total, 0);
  const params = new URL(request.url).searchParams;
  const isNew = params.get("new");

  const body = `<section class="section"><div class="wrap narrow">
${isNew ? `<div class="notice" role="status"><b>Well done!</b> You've finished every lesson in ${esc(course.title)}. <a href="#share">Share it with friends</a> if you like.</div>` : ""}
<div class="record">
  <p class="eyebrow">${BRAND}</p>
  <h1>Course completion record</h1>
  <p class="record-name">${esc(u.first_name)}</p>
  <p>worked through all ${s.total} lessons of</p>
  <p class="record-course">${esc(course.title)}</p>
  <p>between ${fmtDate(dates[0])} and ${fmtDate(dates[dates.length - 1])}${qTotal ? `, scoring ${qScore} out of ${qTotal} on the self-check quizzes` : ""}.</p>
  <p class="record-result"><b>Result the course builds towards:</b> ${esc(course.result)}</p>
  <p class="fine-print">This is a record of self-paced study in the academy's learning area. It is not a qualification and does not certify any skill. It is general education, not legal, financial, medical or tax advice.</p>
</div>
<div class="btn-row no-print">
  <button class="btn btn-primary" type="button" data-print>Print or save as PDF</button>
  <a class="btn btn-ghost" href="/learn">Back to My learning</a>
</div>
<div class="no-print">${upNext(course, progress)}</div>
${shareBox(request, course, u, params.get("name") === "1")}
<p class="no-print muted">Or see <a href="/learn">all your courses</a>.</p>
</div></section>`;
  return html(layout({ title: `Completion record · ${course.short}`, user: u, body }));
}
