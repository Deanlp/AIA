// The learning area: dashboard, course pages, lessons, progress and the
// completion record.

import { esc, renderMarkdown } from "./markdown.js";
import { courses, findCourse, findLesson, BRAIN_PAGES, SECOND_BRAIN_PAGES, TRACKS, trackOf, coursesFor, COURSE_ALIASES } from "./content.js";
import { layout, html, json, redirect, progressBar, messagePage, readForm, BRAND } from "./views.js";
import { getProgress, putProgress, tooMany, hit } from "./store.js";

// ---------- Access ----------

// ACCESS_CODES (a Worker secret) looks like:
//   FOUND-JAN27=business-foundation; SPRINT-FEB27=business-assistants,business-automation; ALL-PILOT=all
// Old course names (kickstart, brain-assistants, automation, agents, everyday)
// still work: they are mapped to the new courses via COURSE_ALIASES.
// When it is not set, every course is open (pre-launch preview).
export function parseCodes(env) {
  const raw = (env.ACCESS_CODES || "").trim();
  if (!raw) return null;
  const map = new Map();
  for (const part of raw.split(/[;\n]+/)) {
    const [code, list] = part.split("=");
    if (!code || !list) continue;
    map.set(
      code.trim().toUpperCase(),
      list.split(",").map((s) => s.trim()).filter(Boolean).map((s) => COURSE_ALIASES[s] || s)
    );
  }
  return map;
}

function isPreview(env) {
  return parseCodes(env) === null;
}

function courseState(progress, slug) {
  const c = (progress.courses[slug] ||= {});
  c.lessons ||= {};
  return c;
}

// Every learner can see both programmes. Paid courses need an access code;
// "member" resources open once any paid course in the same programme is unlocked.
export function canAccess(course, progress, env) {
  if (course.access === "free" || isPreview(env)) return true;
  if (course.access === "member") {
    return coursesFor(course.track).some((c) => c.access === "paid" && progress.courses[c.slug]?.unlocked);
  }
  return Boolean(progress.courses[course.slug]?.unlocked);
}

// A lesson marked `free: yes` is a preview: open to anyone in the course's
// track, and readable without logging in.
export function canOpenLesson(course, lesson, progress, env) {
  return canAccess(course, progress, env) || lesson.free;
}

// Which side of the academy to show: ?view=business|individual, else the
// programme the learner chose at sign-up.
export function viewOf(request, user) {
  const v = new URL(request.url).searchParams.get("view");
  return v === "individual" || v === "business" ? v : trackOf(user);
}

function stats(course, progress) {
  const st = progress.courses[course.slug] || {};
  const ls = st.lessons || {};
  const done = course.core.filter((l) => ls[l.slug]?.done).length;
  const total = course.core.length;
  const next = course.core.find((l) => !ls[l.slug]?.done) || null;
  return { done, total, pct: total ? (done / total) * 100 : 0, next, complete: total > 0 && done === total };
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

// The page tracker on the dashboard: Business Brain (business) or second brain (individual).
function trackerFor(track) {
  return track === "individual"
    ? { key: "notes", pages: SECOND_BRAIN_PAGES, title: "Your second brain", noun: "notes",
        intro: "Tick each note once it exists in your own notes folder, is dated and holds no ID numbers, bank details, passwords or other people's private information." }
    : { key: "brain", pages: BRAIN_PAGES, title: "Your Business Brain", noun: "pages",
        intro: "Tick each page once it exists in your own Brain folder, is dated and holds no client personal information." };
}

// ---------- Dashboard ----------

export async function dashboard(request, env, auth) {
  const u = auth.user;
  const track = viewOf(request, u);
  const progress = await getProgress(env, u.id);
  const url = new URL(request.url);
  // Hidden courses (the advanced agents workshop) only show once unlocked.
  const all = coursesFor(track).filter((c) => !c.hidden || progress.courses[c.slug]?.unlocked);
  const tr = trackerFor(track);
  const marks = progress[tr.key] || {};

  // "Continue" points at the course the learner touched most recently.
  let cont = null;
  const lastSlug = progress.lastCourse;
  const last = findCourse(lastSlug);
  const order = last && last.track === track ? [last, ...all] : all;
  for (const c of order) {
    if (c.reference || !canAccess(c, progress, env)) continue;
    const s = stats(c, progress);
    if (s.next) { cont = { c, s }; break; }
  }

  const totalDone = all.filter((c) => !c.reference).reduce((n, c) => n + stats(c, progress).done, 0);
  const totalLessons = all.filter((c) => !c.reference).reduce((n, c) => n + c.core.length, 0);
  const brainDone = tr.pages.filter(([n]) => marks[n]).length;

  const cards = all
    .map((c) => {
      const s = stats(c, progress);
      const open = canAccess(c, progress, env);
      let status, btn;
      const freeLesson = c.lessons.find((l) => l.free);
      if (!open) {
        status = `<span class="pill pill-locked">Needs an access code</span>`;
        btn = freeLesson
          ? `<a class="btn btn-primary" href="/learn/${c.slug}/${freeLesson.slug}">Try ${esc(freeLesson.label || "the first lesson")} free</a>`
          : `<a class="btn btn-ghost" href="/learn/${c.slug}">See what's inside</a>`;
      } else if (c.reference) {
        status = `<span class="pill">Reference</span>`;
        btn = `<a class="btn btn-ghost" href="/learn/${c.slug}">Open</a>`;
      } else if (s.complete) {
        status = `<span class="pill pill-done">Complete</span>`;
        btn = `<a class="btn btn-ghost" href="/learn/${c.slug}">Review</a>`;
      } else if (s.done) {
        status = `<span class="pill pill-progress">In progress</span>`;
        btn = `<a class="btn btn-primary" href="/learn/${c.slug}/${s.next.slug}">Continue</a>`;
      } else {
        status = `<span class="pill">Not started</span>`;
        btn = `<a class="btn btn-primary" href="/learn/${c.slug}/${c.lessons[0].slug}">Start</a>`;
      }
      return `<div class="card course-card${open ? "" : " locked"}">
  <div class="course-card-top">${status}<span class="muted small">${c.reference ? `${c.lessons.length} pages` : `${c.core.length} lessons${c.optional ? " · optional" : ""}`}</span></div>
  <h3><a href="/learn/${c.slug}">${esc(c.title)}</a></h3>
  <p>${esc(c.tagline)}</p>
  ${c.reference ? "" : `${progressBar(s.pct, `${c.title} progress`)}<p class="small muted">${s.done} of ${s.total} lessons done</p>`}
  ${btn}
</div>`;
    })
    .join("");

  const brain = `<form class="card brain-tracker" method="post" action="/learn/brain" data-brain-form data-view="${track}">
  <input type="hidden" name="view" value="${track}">
  <h2 class="h3">${tr.title}</h2>
  <p class="small">${tr.intro} <span data-brain-count>${brainDone} of ${tr.pages.length} ${tr.noun} done.</span></p>
  ${progressBar((brainDone / tr.pages.length) * 100, tr.title)}
  <ul class="brain-list">${tr.pages.map(
    ([n, name, course]) =>
      `<li><label><input type="checkbox" name="page_${n}" value="yes" data-brain="${n}"${marks[n] ? " checked" : ""}> <b>${n}</b> ${esc(name)}</label> <span class="muted small">${track === "business" ? esc(findCourse(course)?.short || "") : ""}</span></li>`
  ).join("")}</ul>
  <button class="btn btn-ghost js-hide" type="submit">Save</button>
  <p class="save-status small muted" aria-live="polite"></p>
</form>`;

  const welcome = url.searchParams.get("welcome")
    ? track === "individual"
      ? `<div class="notice" role="status"><b>Welcome, ${esc(u.first_name)}!</b> Your account is ready. Two lessons of the <b>Personal Track</b> are free: <a href="/learn/personal/how-ai-works">How AI works</a> and <a href="/learn/personal/stay-safe-and-spot-fakes">Stay safe and spot fakes</a>. ${isPreview(env) ? "" : "Enrolled already? Open the course and enter the access code from your enrolment email."}</div>`
      : `<div class="notice" role="status"><b>Welcome, ${esc(u.first_name)}!</b> Your account is ready. The first two lessons of <a href="/learn/business-foundation">Stage 1: The Business Foundation</a> are free — start with <a href="/learn/business-foundation/setup-safety-and-popia">Set up safely</a>.</div>`
    : "";
  const preview = isPreview(env)
    ? `<div class="notice notice-info"><b>Pre-launch preview:</b> every course is open while the academy is being tested.</div>`
    : "";

  const body = `<section class="section dash"><div class="wrap">
${welcome}${preview}
<span class="eyebrow">My learning · ${esc(TRACKS[track].name)}</span>
<h1>Hello, ${esc(u.first_name)}</h1>
<div class="grid dash-top">
  <div class="card continue">
    ${
      cont
        ? `<span class="eyebrow">Continue</span><h2 class="h3">${esc(cont.s.next.title)}</h2><p class="muted">${esc(cont.c.title)} · ${cont.s.next.label ? esc(cont.s.next.label) : `lesson ${cont.s.next.index + 1} of ${cont.s.total}`}${cont.s.next.minutes ? ` · ${minutes(cont.s.next.minutes)}` : ""}</p><a class="btn btn-primary" href="/learn/${cont.c.slug}/${cont.s.next.slug}">Continue learning</a>`
        : `<span class="eyebrow">Nice work</span><h2 class="h3">You're up to date</h2><p class="muted">${track === "individual" ? "You've finished every module you have access to." : `You've finished every lesson you have access to. Want personal help? See <a href="/coaching.html">coaching</a>.`}</p>`
    }
  </div>
  <div class="card stat-card">
    <div class="stat"><b>${totalDone}</b><span>lessons done</span></div>
    <div class="stat"><b>${totalLessons}</b><span>${track === "individual" ? "lessons in your course" : "lessons in the academy"}</span></div>
    <div class="stat"><b>${brainDone}/${tr.pages.length}</b><span>${track === "individual" ? "second-brain notes" : "Brain pages"}</span></div>
  </div>
</div>
<h2>${all.length > 2 ? "Your courses" : "Your course"}</h2>
<div class="grid three course-grid">${cards}</div>
${brain}
</div></section>`;

  return html(layout({ title: "My learning", user: u, body, view: track }));
}

export async function saveBrainForm(request, env, auth) {
  const form = await readForm(request);
  const progress = await getProgress(env, auth.user.id);
  const view = form.get("view") === "individual" ? "individual" : "business";
  const tr = trackerFor(view);
  const marks = (progress[tr.key] ||= {});
  const now = new Date().toISOString();
  for (const [n] of tr.pages) {
    if (form.get(`page_${n}`) === "yes") marks[n] ||= now;
    else delete marks[n];
  }
  await putProgress(env, auth.user.id, progress);
  return redirect(`/learn?view=${view}`);
}

// ---------- Course page ----------


export async function coursePage(request, env, auth, course, { error = "", notice = "" } = {}) {
  // auth is null for signed-out visitors: they see the public outline.
  const u = auth ? auth.user : null;
  const progress = u ? await getProgress(env, u.id) : { courses: {} };
  const open = u ? canAccess(course, progress, env) : false;
  const s = stats(course, progress);
  const ls = progress.courses[course.slug]?.lessons || {};
  const prereq = course.prereq ? findCourse(course.prereq) : null;

  const modules = course.modules
    .map(
      (m) => `<div class="module">
  ${m.title ? `<h2 class="h3">${esc(m.title)}</h2>` : ""}
  <ol class="lesson-list" start="${m.lessons[0].index + 1}">${m.lessons
        .map((l) => {
          const st = ls[l.slug] || {};
          const mark = !u ? "" : st.done ? `<span class="tick" aria-label="Done">✔</span>` : `<span class="tick todo" aria-hidden="true"></span>`;
          const meta = [l.minutes ? minutes(l.minutes) : "", l.quizQuestions ? "quiz" : "", l.tasks ? `${l.tasks} checks` : ""]
            .filter(Boolean)
            .join(" · ");
          const name = `${l.label ? `${esc(l.label)}: ` : ""}${esc(l.title)}`;
          const title = open || l.free ? `<a href="/learn/${course.slug}/${l.slug}">${name}</a>${!open && l.free ? ` <span class="pill pill-done">Free preview</span>` : ""}` : name;
          return `<li>${mark}<div><div class="lesson-title">${title}</div><div class="small muted">${esc(l.summary)}${meta ? ` <span class="meta">${meta}</span>` : ""}</div></div></li>`;
        })
        .join("")}</ol>
</div>`
    )
    .join("");

  const signup = `/account/signup?track=${course.track}&next=${encodeURIComponent(`/learn/${course.slug}`)}`;
  const freeLessons = course.lessons.filter((l) => l.free);
  const enrolBox = `<div class="card unlock">
  <h2 class="h3">${course.reference ? "What's in it" : "Course outline"}</h2>
  <p><b>${esc(course.price || "")}</b>${course.reference ? "" : ". Self-paced online — work through it at your own pace, on any device."}${freeLessons.length ? ` ${freeLessons.length === 1 ? "The lesson" : "The lessons"} marked <i>Free preview</i> ${freeLessons.length === 1 ? "is" : "are"} free to read now, no sign-up needed.` : ""}</p>
  <div class="btn-row">${course.enrol ? `<a class="btn btn-primary" href="${course.enrol}">${course.reference ? "See the courses" : "How to enrol"}</a>` : ""}<a class="btn btn-ghost" href="${signup}">Create a free account</a></div>
  <p class="small muted">Already have an account? <a href="/account/login?next=${encodeURIComponent(`/learn/${course.slug}`)}">Log in</a>.</p>
</div>`;

  const unlock = open
    ? ""
    : !u
    ? enrolBox
    : `<div class="card unlock">
  <h2 class="h3">Unlock this course</h2>
  <p>This is a paid course. When you enrol, you get an access code by email. Enter it here once and the course stays open in your account.</p>
  ${error ? `<div class="notice notice-error" role="alert">${esc(error)}</div>` : ""}
  <form class="form flat inline-form" method="post" action="/learn/${course.slug}/unlock">
    <label for="code">Access code</label>
    <input id="code" name="code" type="text" autocomplete="off" required maxlength="40" placeholder="e.g. KICK-NOV26">
    <button class="btn btn-primary" type="submit">Unlock</button>
  </form>
  <p class="small muted">No code yet? See the <a href="${course.track === "individual" ? "/everyday.html" : course.slug === "business-foundation" ? "/kickstart.html" : "/sprints.html"}">course page</a> for prices and how to enrol.</p>
</div>`;

  const cta = open
    ? s.complete
      ? `<a class="btn btn-primary" href="/learn/${course.slug}/record">See your completion record</a>`
      : `<a class="btn btn-primary" href="/learn/${course.slug}/${(s.next || course.lessons[0]).slug}">${s.done ? "Continue" : "Start the course"}</a>`
    : "";

  const body = `<section class="section course-head"><div class="wrap">
<p class="crumbs">${u ? `<a href="/learn?view=${course.track}">My learning</a>` : `<a href="${TRACKS[course.track].landing}">${esc(TRACKS[course.track].name)}</a>`} › ${esc(course.title)}</p>
${notice ? `<div class="notice" role="status">${esc(notice)}</div>` : ""}
<h1>${esc(course.title)}</h1>
<p class="lead">${esc(course.tagline)}</p>
<div class="facts">
  <div><b>You leave with</b><span>${esc(course.result)}</span></div>
  <div><b>Time</b><span>${esc(course.time)}</span></div>
  <div><b>Lessons</b><span>${course.core.length}${course.lessons.length > course.core.length ? ` + ${course.lessons.length - course.core.length} optional` : ""}${course.minutes ? ` · about ${minutes(course.minutes)} of reading, plus the exercises` : ""}</span></div>
</div>
${prereq ? `<p class="small muted">Best after: <a href="/learn/${prereq.slug}">${esc(prereq.title)}</a>.</p>` : ""}
${open && !course.reference ? `${progressBar(s.pct, "Course progress")}<p class="small muted">${s.done} of ${s.total} lessons done</p>` : ""}
<div class="btn-row">${cta}</div>
</div></section>
<section class="section alt"><div class="wrap">
${unlock}
${modules}
</div></section>`;

  return html(layout({ title: course.title, user: u, body, view: course.track }), error ? 400 : 200);
}

export async function unlockCourse(request, env, auth, course) {
  const codes = parseCodes(env);
  if (!codes) return redirect(`/learn/${course.slug}`);
  const form = await readForm(request);
  const code = String(form.get("code") || "").trim().toUpperCase().slice(0, 40);
  if (await tooMany(env, "code", auth.user.id, 10)) {
    return coursePage(request, env, auth, course, { error: "Too many tries. Please wait an hour, or email us for help." });
  }
  const list = codes.get(code);
  const fits = list && (list.includes("all") || list.includes(course.slug));
  if (!fits) {
    await hit(env, "code", auth.user.id, 3600);
    return coursePage(request, env, auth, course, { error: "That code doesn't unlock this course. Check the code in your enrolment email." });
  }
  const progress = await getProgress(env, auth.user.id);
  const track = trackOf(auth.user);
  const now = new Date().toISOString();
  const targets = list.includes("all") ? courses().filter((c) => c.access === "paid").map((c) => c.slug) : list;
  for (const slug of targets) {
    const target = findCourse(slug);
    if (!target) continue;
    const st = courseState(progress, slug);
    st.unlocked ||= { at: now, code };
  }
  await putProgress(env, auth.user.id, progress);
  return coursePage(request, env, auth, course, { notice: "Unlocked. The course is now open in your account." });
}

// ---------- Lesson page ----------

export async function lessonPage(request, env, auth, course, lesson) {
  // Signed-out visitors may read free preview lessons; nothing is saved.
  const preview = !auth;
  if (preview && !lesson.free) return null;
  const u = preview ? null : auth.user;
  const progress = preview ? { courses: {} } : await getProgress(env, u.id);
  const track = preview ? course.track : trackOf(u);
  if (!canOpenLesson(course, lesson, progress, env)) return redirect(`/learn/${course.slug}`);

  const ls = progress.courses[course.slug]?.lessons || {};
  const st = ls[lesson.slug] || {};
  const rendered = renderMarkdown(lesson.body, new Set(st.checks || []));
  const prev = course.lessons[lesson.index - 1];
  const next = course.lessons[lesson.index + 1];
  const mod = course.modules[lesson.module];

  const toc = course.modules
    .map(
      (m) =>
        `${m.title ? `<p class="toc-mod">${esc(m.title)}</p>` : ""}<ol class="toc" start="${m.lessons[0].index + 1}">${m.lessons
          .map(
            (l) =>
              `<li class="${l.slug === lesson.slug ? "current" : ""}${ls[l.slug]?.done ? " done" : ""}"><a href="/learn/${course.slug}/${l.slug}"${
                l.slug === lesson.slug ? ' aria-current="page"' : ""
              }>${l.label ? `${esc(l.label)}: ` : ""}${esc(l.title)}</a></li>`
          )
          .join("")}</ol>`
    )
    .join("");

  const quizNote = st.quiz ? `<p class="small muted">Best quiz score so far: ${st.quiz.score} out of ${st.quiz.total}.</p>` : "";

  const biz = course.track === "business";
  const signup = `/account/signup?track=${course.track}&next=${encodeURIComponent(`/learn/${course.slug}/${lesson.slug}`)}`;
  const login = `/account/login?next=${encodeURIComponent(`/learn/${course.slug}/${lesson.slug}`)}`;
  const previewTop = preview
    ? `<div class="notice" role="status"><b>Free preview.</b> You're reading ${esc(lesson.label || "this lesson")} without an account, so your ticks and quiz score won't be saved. <a href="${signup}">Create a free account</a> to save your progress. You don't need one to keep reading.</div>`
    : "";
  const doneBox = preview
    ? `<div class="complete-box"><h2 class="h3 mt0">Enjoyed ${esc(lesson.label || "this lesson")}?</h2>
  <p>${biz ? "Create a free account to save your progress. Lessons 1 and 2 of Stage 1 are free. It takes a minute." : "Create a free account to save your progress. Lessons 1 and 4 are free, including <b>Stay safe and spot fakes</b> — habits that protect you and your family. It takes a minute."}</p>
  <div class="btn-row"><a class="btn btn-primary" href="${signup}">Create my free account</a><a class="btn btn-ghost" href="${login}">I already have an account</a></div>
  <p class="small muted">${biz ? `Ready for more? <a href="/index.html#pricing">See courses and pricing</a>.` : `The rest of the course is R990. <a href="/everyday.html">See what's in it</a>.`}</p></div>`
    : course.reference
    ? `<div class="complete-box"><p class="muted small">This is a reference page. Come back whenever you need it.</p>${
        next ? `<a class="btn btn-primary" href="/learn/${course.slug}/${next.slug}">Next: ${esc(next.title)}</a>` : `<a class="btn btn-ghost" href="/learn?view=${course.track}">Back to My learning</a>`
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
    <summary>All lessons in ${esc(course.short)}</summary>
    <p class="small"><a href="/learn/${course.slug}">Course overview</a></p>
    ${toc}
  </details>
</aside>
<article class="lesson" data-course="${course.slug}" data-lesson="${lesson.slug}"${preview ? " data-preview" : ""}>
  ${previewTop}
  <p class="crumbs">${preview ? `<a href="${TRACKS[course.track].landing}">${esc(TRACKS[course.track].name)}</a>` : `<a href="/learn?view=${course.track}">My learning</a>`} › <a href="/learn/${course.slug}">${esc(course.short)}</a>${mod.title ? ` › ${esc(mod.title.split(" — ")[0])}` : ""}</p>
  <h1>${esc(lesson.title)}</h1>
  <p class="lesson-meta">${lesson.optional ? esc(lesson.label || "Optional") : `${lesson.label ? esc(lesson.label) : "Lesson"} ${lesson.index + 1} of ${course.core.length}`}${lesson.minutes ? ` · about ${minutes(lesson.minutes)} reading` : ""}${
    rendered.tasks ? ` · <span data-task-count>${(st.checks || []).length} of ${rendered.tasks} checks ticked</span>` : ""
  }</p>
  ${lesson.summary ? `<p class="lead">${esc(lesson.summary)}</p>` : ""}
  <div class="lesson-body">${rendered.html}</div>
  <p class="save-status small muted" aria-live="polite"></p>
  ${doneBox}
  <nav class="pager" aria-label="Lessons">
    ${prev ? `<a href="/learn/${course.slug}/${prev.slug}">← ${esc(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a href="/learn/${course.slug}/${next.slug}">${esc(next.title)} →</a>` : "<span></span>"}
  </nav>
</article>
</div>`;

  return html(layout({ title: `${lesson.title} · ${course.short}`, user: u, body, view: course.track }));
}

export async function completeLesson(request, env, auth, course, lesson) {
  const progress = await getProgress(env, auth.user.id);
  const track = trackOf(auth.user);
  if (!canOpenLesson(course, lesson, progress, env)) return redirect(`/learn/${course.slug}`);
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
  const track = trackOf(auth.user);
  if (!canOpenLesson(course, lesson, progress, env)) return json({ ok: false, error: "locked" }, 403);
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
  const tr = trackerFor(data.view === "individual" ? "individual" : "business");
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
  const track = trackOf(auth.user);
  if (!canAccess(course, progress, env)) return redirect(`/learn/${course.slug}`);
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
  const isNew = new URL(request.url).searchParams.get("new");

  const body = `<section class="section"><div class="wrap narrow">
${isNew ? `<div class="notice" role="status"><b>Well done!</b> You've finished every lesson in ${esc(course.title)}.</div>` : ""}
<div class="record">
  <p class="eyebrow">${BRAND}</p>
  <h1>Course completion record</h1>
  <p class="record-name">${esc(u.first_name)}</p>
  <p>worked through all ${s.total} lessons of</p>
  <p class="record-course">${esc(course.title)}</p>
  <p>between ${fmtDate(dates[0])} and ${fmtDate(dates[dates.length - 1])}${qTotal ? `, scoring ${qScore} out of ${qTotal} on the self-check quizzes` : ""}.</p>
  <p class="record-result"><b>Result the course builds towards:</b> ${esc(course.result)}</p>
  <p class="fine-print">This is a record of self-paced study in the academy's learning area. It is not a qualification, and it does not certify any skill, system, automation or agent as safe or compliant. The business owner stays accountable for how AI is used in their business.</p>
</div>
<div class="btn-row no-print">
  <button class="btn btn-primary" type="button" data-print>Print or save as PDF</button>
  <a class="btn btn-ghost" href="/learn?view=${course.track}">Back to My learning</a>
</div>
${course.track === "business" && course.slug !== "advanced-agents" ? `<p class="no-print muted">Ready for more? See <a href="/learn">what's next</a>, or book <a href="/coaching.html">coaching</a> for help with your own setup.</p>` : ""}
</div></section>`;
  return html(layout({ title: `Completion record · ${course.short}`, user: u, body, view: course.track }));
}
