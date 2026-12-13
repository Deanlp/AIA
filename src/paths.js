// The recommended path between courses: what to suggest before a learner
// starts a course, and what to suggest once they finish one.
//
// For each course:
//   section: the home page section it sits in (shown as "Next in Start here").
//   before:  a course that helps to do first. Shown on the course page as a
//            gentle "Good to do first" line, never as a lock.
//   next:    up to three courses to suggest afterwards, best first, each with
//            a short reason written to the learner. The first one that still
//            exists, isn't hidden and isn't finished is the main suggestion;
//            the next two that qualify are shown as "Or pick one of these".
//
// If every course in a list is finished, the suggestion falls back to the
// first unfinished course in the home page order (ORDER in src/content.js).
// Reasons are plain text. Keep them to one short sentence that says why this
// course follows on, in words a beginner understands.

import { courses, findCourse } from "./content.js";

// The home page sections, in home page order. My learning groups courses the
// same way.
export const SECTIONS = {
  start: "Start here",
  life: "Use AI in your life",
  hustle: "Free tools for your side hustle",
  more: "Get more out of AI",
  further: "Go further",
  lookup: "Look things up",
};

// Start here is the one section meant to be done in order, so its courses are
// numbered ("Start here: course 2 of 5").
export const START_HERE = ["ai-without-fear", "yes-man-trap", "safe-and-unsafe", "check-ai", "stay-safe"];

export const PATHS = {
  // ---------- Start here ----------
  "ai-without-fear": {
    section: "start",
    next: [
      ["yes-man-trap", "Lesson 5 gave you the short version. This course shows the prompts that get honest answers."],
      ["check-ai", "Quick ways to check an AI answer before you rely on it."],
      ["small-data", "If data costs worry you, do this one next."],
    ],
  },
  "yes-man-trap": {
    section: "start",
    before: "ai-without-fear",
    next: [
      ["safe-and-unsafe", "Where the line is for health, money, legal matters and other people's details."],
      ["check-ai", "Honest answers still need checking. This shows you how."],
      ["ai-your-way", "Save your \"be honest with me\" instruction so it works in every chat."],
    ],
  },
  "safe-and-unsafe": {
    section: "start",
    before: "ai-without-fear",
    next: [
      ["check-ai", "Now learn quick ways to check the answers you get."],
      ["money-and-rights", "Put the money rules to work: statements, budgets and complaints."],
      ["stay-safe", "The scams that use AI, and the habits that stop them."],
    ],
  },
  "check-ai": {
    section: "start",
    before: "ai-without-fear",
    next: [
      ["stay-safe", "The last course in Start here: the scams that use AI, and how to stop them."],
      ["research-with-sources", "Get AI to give you sources you can open and check."],
      ["studying", "Use AI as a patient tutor, and check what it tells you."],
    ],
  },
  "stay-safe": {
    section: "start",
    next: [
      ["helping-family", "Pass it on: set up an older relative safely and practise the scams together."],
      ["money-and-rights", "Loan and 'AI trading' scams, budgets and your rights as a customer."],
      ["small-data", "Use AI cheaply and safely on your phone."],
    ],
  },

  // ---------- Use AI in your life ----------
  "small-data": {
    section: "life",
    before: "ai-without-fear",
    next: [
      ["home-language", "Ask AI in your own language, and know when to check with a person."],
      ["voice-mode", "Talk to AI instead of typing, with tips to keep voice chats cheap."],
      ["helping-family", "Help an older relative get started on their phone."],
    ],
  },
  "helping-family": {
    section: "life",
    before: "stay-safe",
    next: [
      ["home-language", "Many older relatives would rather ask in their home language."],
      ["stay-safe", "The full scam course, if you haven't done it yet."],
      ["small-data", "Keep their AI use cheap on a small data budget."],
    ],
  },
  "job-seekers": {
    section: "life",
    before: "ai-without-fear",
    next: [
      ["voice-mode", "Practise your interview out loud with AI."],
      ["write-like-you", "Make your cover letters and messages sound like you, not like AI."],
      ["money-and-rights", "Budgets, debt plans and scams aimed at people who need money."],
    ],
  },
  "ai-at-work": {
    section: "life",
    before: "safe-and-unsafe",
    next: [
      ["check-ai", "Check facts, numbers and sources before anything goes out in your name."],
      ["write-like-you", "Make work emails sound like you, not like AI."],
      ["ai-your-way", "Save your instructions so AI works your way every time."],
    ],
  },
  "money-and-rights": {
    section: "life",
    before: "safe-and-unsafe",
    next: [
      ["photos-and-files", "Photograph a statement and let AI sort your spending, with checks."],
      ["stay-safe", "The scams that use AI, and how to stop them."],
      ["side-hustle", "Thinking of earning extra? Test your idea honestly first."],
    ],
  },
  studying: {
    section: "life",
    before: "ai-without-fear",
    next: [
      ["research-with-sources", "Get sources you can open and quote, not made-up ones."],
      ["voice-mode", "Explain a topic out loud and let AI quiz you."],
      ["home-language", "Study in your own language, and know when to check a translation."],
    ],
  },
  "home-language": {
    section: "life",
    before: "ai-without-fear",
    next: [
      ["helping-family", "Help an older relative use AI in the language they're most at home in."],
      ["studying", "Use AI as a patient tutor that explains things your way."],
      ["write-like-you", "Teach AI the way you write, so messages sound like you."],
    ],
  },
  "side-hustle": {
    section: "life",
    before: "ai-without-fear",
    next: [
      ["whatsapp-business", "Set up the free WhatsApp Business app for your customers."],
      ["free-tools", "Free tools for invoices, pictures and getting found on Google."],
      ["write-like-you", "Customer messages that sound like you."],
    ],
  },

  // ---------- Free tools for your side hustle ----------
  "free-tools": {
    section: "hustle",
    next: [
      ["whatsapp-business", "Set up the free WhatsApp Business app for your customers."],
      ["side-hustle", "Test your idea honestly before you spend on it."],
    ],
  },
  "whatsapp-business": {
    section: "hustle",
    before: "side-hustle",
    next: [
      ["free-tools", "Free tools for invoices, pictures and getting found on Google."],
      ["write-like-you", "Customer messages that sound like you."],
      ["side-hustle", "Test your idea honestly, if you haven't yet."],
    ],
  },

  // ---------- Get more out of AI ----------
  "ai-your-way": {
    section: "more",
    before: "yes-man-trap",
    next: [
      ["write-like-you", "Build a style guide, then save it with your instructions."],
      ["research-with-sources", "Make AI search and give you sources you can open."],
      ["photos-and-files", "Show AI a photo or a document instead of typing it all out."],
    ],
  },
  "photos-and-files": {
    section: "more",
    before: "safe-and-unsafe",
    next: [
      ["research-with-sources", "Make AI search and give you sources you can open."],
      ["voice-mode", "Talk things through out loud."],
      ["money-and-rights", "Statements, budgets and complaints that get results."],
    ],
  },
  "voice-mode": {
    section: "more",
    next: [
      ["photos-and-files", "Show AI a photo or a document instead of typing."],
      ["job-seekers", "Turn your interview practice into a full job search plan."],
      ["research-with-sources", "Make AI search and give you sources you can open."],
    ],
  },
  "research-with-sources": {
    section: "more",
    before: "check-ai",
    next: [
      ["ai-agents", "Hand AI a bigger job, with limits, and check what it did."],
      ["photos-and-files", "Get long documents summarised with quotes you can check."],
      ["check-ai", "The checking basics, if you haven't done them."],
    ],
  },
  "ai-agents": {
    section: "more",
    before: "research-with-sources",
    next: [
      ["ai-your-way", "Set up instructions and projects so AI knows how you work."],
      ["ai-periodic-table", "For the curious: how agents and other AI systems are built."],
    ],
  },
  "write-like-you": {
    section: "more",
    next: [
      ["ai-your-way", "Save your style guide with your instructions, so it works in every chat."],
      ["job-seekers", "Use your style for a CV and cover letters that stay true."],
      ["voice-mode", "Practise what you want to say out loud."],
    ],
  },

  // ---------- Go further ----------
  "beginner-ai": {
    section: "further",
    before: "ai-without-fear",
    next: [
      ["personal", "The deeper version: everyday help and a personal second brain."],
      ["ai-your-way", "Set AI up to work your way."],
      ["stay-safe", "The scams that use AI, and how to stop them."],
    ],
  },
  personal: {
    section: "further",
    before: "ai-without-fear",
    next: [
      ["ai-your-way", "Put your second brain to work with saved instructions and projects."],
      ["write-like-you", "Teach AI to write the way you do."],
      ["research-with-sources", "Make AI search and give you sources you can open."],
    ],
  },
  "ai-words": {
    section: "lookup",
    next: [
      ["ai-periodic-table", "See how those words fit together in real AI systems."],
      ["ai-your-way", "Put the words to work: set AI up to work your way."],
    ],
  },
  "ai-periodic-table": {
    section: "lookup",
    before: "ai-words",
    next: [
      ["ai-agents", "Try an agent for yourself, safely."],
      ["research-with-sources", "Make AI search and give you sources you can open."],
    ],
  },
  // Reference pages that go with AI for Everyday Life.
  "personal-toolbox": {
    section: "lookup",
    next: [["personal", "The course these pages go with."]],
  },
};

// ---------- Helpers ----------

function usable(c) {
  return c && !c.hidden;
}

// A course's "before" course, if it has one (falls back to the catalogue's
// own `prereq`).
export function beforeCourse(course) {
  const slug = PATHS[course.slug]?.before || course.prereq;
  const c = slug && slug !== course.slug ? findCourse(slug) : null;
  return usable(c) ? c : null;
}

export function sectionName(course) {
  return SECTIONS[PATHS[course.slug]?.section] || "";
}

export function sectionKey(course) {
  return PATHS[course.slug]?.section || "";
}

// Where a course sits in Start here: 1 to 5, or 0 if it isn't a Start here course.
export function startStep(course) {
  return START_HERE.indexOf(course.slug) + 1;
}

// Suggestions after `course`, best first. `isDone(slug)` says whether the
// learner has finished a course (always false for signed-out visitors).
// Returns [{ course, reason, fallback }], at most `limit` long.
export function nextCourses(course, isDone = () => false, limit = 3) {
  const out = [];
  const seen = new Set([course.slug]);
  const add = (c, reason, fallback = false) => {
    if (out.length >= limit || !usable(c) || seen.has(c.slug) || isDone(c.slug)) return;
    seen.add(c.slug);
    out.push({ course: c, reason, fallback });
  };
  for (const [slug, reason] of PATHS[course.slug]?.next || []) add(findCourse(slug), reason);
  // Nothing left on the list: the first unfinished courses in home page order.
  if (!out.length) {
    for (const c of courses()) {
      if (!c.reference) add(c, c.tagline, true);
    }
  }
  return out;
}
