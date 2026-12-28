// Course catalogue. Each lesson is a Markdown file in /site-content.
//
// To add a lesson: create the .md file, add an import line below, and add it
// to the right module's `lessons` list as ["url-slug", importName] or
// ["url-slug", importName, { free: true, label: "..." }].
// Lesson titles, reading times and summaries come from each file's front matter
// (title, track, stage, order, reading_time, summary — see site-content/README.md).
//
// Life withAI Academy is free and for individuals. Without an account, anyone can
// read the first lesson of every course and any lesson marked FREE; reference
// sets need an account (see isOpenLesson in learn.js). A free account opens the
// rest and saves progress (lessons done, ticks, quiz scores and second-brain
// notes).
//
// A module with `optional: true` (e.g. the weekend project) doesn't count
// towards course completion. A course with `reference: true` (the Toolbox and
// Free Tools) is a set of reference pages, not a course to complete: no lesson
// numbers, progress, "mark done" or next-course links. `pages` names its pages
// ("resources", "guides").
//
// The business courses (Stage 1, Stage 2, Automation, the Business Toolbox, the
// AI Agents workshop and "AI for Your Small Business") moved to Future Forward
// Skills. Their lesson files stay in site-content/business/ and
// site-content/advanced-workshop/ for reference, but the site no longer serves
// them; old links go to the home page (see RETIRED_COURSES below).

import { parseFrontMatter, renderMarkdown } from "./markdown.js";
import { SMME_COURSES } from "./smme-courses.js";
import { NEW_COURSES } from "./new-courses.js";

import personal_01 from "../site-content/personal/01-how-ai-works.md";
import personal_02 from "../site-content/personal/02-how-to-ask-well.md";
import personal_03 from "../site-content/personal/03-ai-in-everyday-life.md";
import personal_04 from "../site-content/personal/04-stay-safe-and-spot-fakes.md";
import personal_05 from "../site-content/personal/05-overcoming-the-yes-man.md";
import personal_06 from "../site-content/personal/06-your-personal-second-brain.md";
import personal_07 from "../site-content/personal/07-your-30-day-habit-plan.md";
import personal_08 from "../site-content/personal/bonus-project-build-a-website.md";
import personal_toolbox_01 from "../site-content/personal/toolbox/prompt-cheat-sheet.md";
import personal_toolbox_02 from "../site-content/personal/toolbox/second-brain-templates.md";
import personal_toolbox_03 from "../site-content/personal/toolbox/glossary-and-faq.md";

// Marks a lesson that anyone can read without an account. The first lesson of
// every course is open anyway; use FREE for another lesson that a public page
// promises as free (Lesson 4 of AI for Everyday Life is the free safety guide).
const FREE = { free: true };

const CATALOGUE = [
  // ---------- Personal Track (individuals) ----------
  {
    slug: "personal",
    price: "Free",
    track: "individual",
    title: "AI for Everyday Life",
    short: "Everyday Life",
    access: "free",
    tagline: "The deeper version, best after the Start here courses: use AI safely, honestly and on your own terms. Quick wins first, then the habits that keep you safe, honest answers, and a personal second brain.",
    result: "Practical prompts for your week, safe AI habits and a second brain that grows over time",
    time: "About 3 hours with the try-it tasks (about 45 minutes to read), self-paced. Most lessons work on a phone; Lesson 6 is easier on a computer. Optional weekend project: 2–3 hours on a computer.",
    modules: [
      { title: "Core lessons: do these in order", lessons: [["how-ai-works", personal_01, FREE], ["how-to-ask-well", personal_02], ["ai-in-everyday-life", personal_03], ["stay-safe-and-spot-fakes", personal_04, FREE], ["overcoming-the-yes-man", personal_05], ["your-personal-second-brain", personal_06], ["your-30-day-habit-plan", personal_07]] },
      { title: "Optional weekend project, when you're ready", optional: true, lessons: [["build-a-website", personal_08, { label: "Weekend project" }]] },
    ],
  },
  {
    slug: "personal-toolbox",
    price: "Free",
    track: "individual",
    title: "Personal Toolbox",
    short: "Toolbox",
    access: "free",
    reference: true,
    // What to call each page of a reference set, singular and plural.
    pages: ["resource", "resources"],
    tagline: "The prompt cheat sheet, your second-brain templates, the glossary, the FAQ and our sources.",
    result: "Everything you need to keep going on your own",
    time: "Dip in whenever you need it",
    modules: [{ title: "", lessons: [["prompt-cheat-sheet", personal_toolbox_01], ["second-brain-templates", personal_toolbox_02], ["glossary-and-faq", personal_toolbox_03]] }],
  },

  // ---------- Short courses (generated from app/content) ----------
  // Four courses of 3–5 minute lessons. Edit the course pack, then run
  // python3 tools/import-smme-courses.py — see src/smme-courses.js.
  ...SMME_COURSES,

  // ---------- Short courses for people new to AI or wary of it ----------
  // See src/new-courses.js.
  ...NEW_COURSES,
];

// The order courses appear in, matching the home page. Start Here: AI Without
// the Fear is the one way in for beginners; AI for Beginners (the daily
// version) and AI for Everyday Life (the deeper version) come after it. My
// learning groups these by home page section (src/paths.js). Any course not
// listed goes at the end.
const ORDER = [
  "ai-without-fear", "yes-man-trap", "safe-and-unsafe", "check-ai", "stay-safe",
  "small-data", "helping-family", "job-seekers", "ai-at-work", "money-and-rights", "studying",
  "home-language", "side-hustle", "free-tools", "whatsapp-business",
  "ai-your-way", "photos-and-files", "voice-mode", "research-with-sources", "ai-agents", "write-like-you",
  "beginner-ai", "personal", "ai-words", "ai-periodic-table", "personal-toolbox",
];

// Who each course is for. Every course shows one of these labels. Courses in
// src/new-courses.js set their own `level`; the rest are set here, and any
// course not listed counts as "beginner".
export const LEVELS = {
  beginner: "Beginner",
  regular: "Regular user",
};
const COURSE_LEVEL = {
  "beginner-ai": "beginner", "stay-safe": "beginner", "ai-words": "beginner", personal: "beginner",
  "ai-periodic-table": "regular", "personal-toolbox": "regular",
};

// Where each course works best. "phone": works on a phone. "computer": best on
// a computer. "mixed": mostly phone, with some lessons best on a computer.
// Courses in src/new-courses.js set their own `device`.
export const DEVICES = {
  phone: "Works on your phone",
  computer: "Best on a computer",
  mixed: "Mostly phone, some lessons best on a computer",
};
const COURSE_DEVICE = {
  "beginner-ai": "phone", "stay-safe": "phone", "ai-words": "phone", "ai-periodic-table": "phone",
  personal: "mixed", "personal-toolbox": "mixed",
};
// Lessons that are best on a computer, inside courses that are mostly phone.
const LESSON_DEVICE = {
  "personal/your-personal-second-brain": "computer",
  "personal/build-a-website": "computer",
  "personal-toolbox/second-brain-templates": "computer",
};

// Old course slugs → new ones, so old links and bookmarks still work.
export const COURSE_ALIASES = {
  everyday: "personal",
  "everyday-resources": "personal-toolbox",
  "safety-guide": "personal",
};

// Old lesson URLs → new lesson URLs (course/lesson). Anything not listed goes
// to the new course's outline.
export const LESSON_ALIASES = {
  "safety-guide/staying-safe-with-ai": "personal/stay-safe-and-spot-fakes",
  "everyday/meet-ai": "personal/how-ai-works",
  "everyday/stay-safe": "personal/stay-safe-and-spot-fakes",
  "everyday/ask-well": "personal/how-to-ask-well",
  "everyday/the-yes-man-hurdle": "personal/overcoming-the-yes-man",
  "everyday/check-before-you-trust": "personal/stay-safe-and-spot-fakes",
  "everyday/ai-in-everyday-life": "personal/ai-in-everyday-life",
  "everyday/your-second-brain": "personal/your-personal-second-brain",
  "everyday/plan-and-build-your-website": "personal/build-a-website",
  "everyday/publish-your-website": "personal/build-a-website",
  "everyday/your-30-day-plan": "personal/your-30-day-habit-plan",
  "everyday-resources/prompt-cheat-sheet": "personal-toolbox/prompt-cheat-sheet",
  "everyday-resources/templates": "personal-toolbox/second-brain-templates",
  "everyday-resources/glossary": "personal-toolbox/glossary-and-faq",
  "everyday-resources/faq": "personal-toolbox/glossary-and-faq",
  "everyday-resources/sources": "personal-toolbox/glossary-and-faq",
};

// Business courses that moved to Future Forward Skills. Any link to them (old
// or new course names) goes to the home page.
export const RETIRED_COURSES = new Set([
  "business-foundation", "business-assistants", "business-automation", "business-toolbox",
  "advanced-agents", "ai-small-business",
  "start-here", "kickstart", "brain-assistants", "automation", "agents", "toolkit",
]);

// ---------- Build the catalogue once per Worker instance ----------

function build() {
  return CATALOGUE.map((c) => {
    const lessons = [];
    const modules = c.modules.map((m, mi) => {
      const ls = m.lessons.map(([slug, src, opts = {}]) => {
        const { meta, body } = parseFrontMatter(src);
        const probe = renderMarkdown(body);
        const lesson = {
          slug,
          course: c.slug,
          module: mi,
          title: meta.title || slug,
          label: opts.label || meta.label || "",
          // Open without an account: the first lesson, or one marked FREE.
          free: lessons.length === 0 || Boolean(opts.free),
          device: opts.device || LESSON_DEVICE[`${c.slug}/${slug}`] || (c.device === "computer" || COURSE_DEVICE[c.slug] === "computer" ? "computer" : "phone"),
          optional: Boolean(m.optional),
          minutes: parseInt(meta.reading_time || meta.minutes || "0", 10) || null,
          summary: meta.summary || "",
          body,
          tasks: probe.tasks,
          quizQuestions: probe.quizQuestions,
          index: lessons.length,
        };
        lessons.push(lesson);
        return lesson;
      });
      return { title: m.title, optional: Boolean(m.optional), lessons: ls };
    });
    // `core` = the lessons that count towards completion (not optional extras).
    const core = lessons.filter((l) => !l.optional);
    const minutes = core.reduce((n, l) => n + (l.minutes || 0), 0);
    const device = c.device || COURSE_DEVICE[c.slug] || "phone";
    const level = c.level || COURSE_LEVEL[c.slug] || "beginner";
    return { ...c, device, level, modules, lessons, core, minutes };
  });
}

function ordered(list) {
  const rank = (c) => (ORDER.includes(c.slug) ? ORDER.indexOf(c.slug) : ORDER.length);
  return [...list].sort((x, y) => rank(x) - rank(y));
}

let cache;
export function courses() {
  return (cache ||= ordered(build()));
}

export function findCourse(slug) {
  return courses().find((c) => c.slug === slug) || null;
}

export function findLesson(course, slug) {
  return course.lessons.find((l) => l.slug === slug) || null;
}

// One programme: free AI courses for individuals. (Older accounts may still
// carry track "business" from before the change; it no longer matters.)
export const TRACKS = {
  individual: {
    name: "Free AI courses",
    long: "free AI courses for individuals",
    landing: "/",
    disclaimer: "General education, not legal, financial, medical or tax advice.",
  },
};

// Second-brain notes (AI for Everyday Life, Lesson 6), tracked on the dashboard.
export const SECOND_BRAIN_PAGES = [
  ["00", "Start here", "personal"],
  ["01", "About me", "personal"],
  ["02", "How I want AI to work with me", "personal"],
  ["03", "Goals and projects", "personal"],
  ["04", "My prompts", "personal"],
  ["05", "Decisions and lessons", "personal"],
  ["06", "My website (weekend project)", "personal"],
];
