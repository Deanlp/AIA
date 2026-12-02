// Course catalogue. Each lesson is a Markdown file in /site-content.
//
// To add a lesson: create the .md file, add an import line below, and add it
// to the right module's `lessons` list as ["url-slug", importName] or
// ["url-slug", importName, { free: true, label: "..." }].
// Lesson titles, reading times and summaries come from each file's front matter
// (title, track, stage, order, reading_time, summary — see site-content/README.md).
//
// track: "business" (Business Track) or "individual" (Personal Track).
// A module with `optional: true` (e.g. the weekend project) doesn't count
// towards course completion. A course with `hidden: true` only shows on the
// dashboard once it has been unlocked.
//
// access:
//   "free"    — any signed-in learner
//   "paid"    — needs an access code for this course (once codes are switched on)
//   "member"  — open to anyone who has unlocked at least one paid course in the same track

import { parseFrontMatter, renderMarkdown } from "./markdown.js";
import { SMME_COURSES } from "./smme-courses.js";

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
import foundation_01 from "../site-content/business/foundation/01-setup-safety-and-popia.md";
import foundation_02 from "../site-content/business/foundation/02-how-to-ask-and-first-win.md";
import foundation_03 from "../site-content/business/foundation/03-spot-your-top-5-tasks.md";
import foundation_04 from "../site-content/business/foundation/04-build-your-business-brain.md";
import foundation_05 from "../site-content/business/foundation/05-stress-test-your-brain.md";
import foundation_06 from "../site-content/business/foundation/06-your-30-day-rollout-plan.md";
import assistants_01 from "../site-content/business/assistants/01-brand-voice-and-human-writing.md";
import assistants_02 from "../site-content/business/assistants/02-connect-and-grow-your-brain.md";
import assistants_03 from "../site-content/business/assistants/03-build-a-quote-writer.md";
import assistants_04 from "../site-content/business/assistants/04-build-customer-and-admin-assistants.md";
import assistants_05 from "../site-content/business/assistants/05-working-with-documents-and-photos.md";
import assistants_06 from "../site-content/business/assistants/06-marketing-compliance-and-weekly-rhythm.md";
import automation_01 from "../site-content/business/automation/01-processes-and-tool-stack.md";
import automation_02 from "../site-content/business/automation/02-security-and-popia-in-flows.md";
import automation_03 from "../site-content/business/automation/03-building-blocks-and-ai-steps.md";
import automation_04 from "../site-content/business/automation/04-case-study-siphos-automation.md";
import automation_05 from "../site-content/business/automation/05-troubleshooting-and-30-day-review.md";
import business_toolbox_01 from "../site-content/business/toolbox/business-brain-template.md";
import business_toolbox_02 from "../site-content/business/toolbox/business-prompt-library.md";
import business_toolbox_03 from "../site-content/business/toolbox/popia-and-ai-policy-pack.md";
import business_toolbox_04 from "../site-content/business/toolbox/quick-reference-and-tools.md";
import agents_01 from "../site-content/advanced-workshop/agents/01-chatbot-automation-or-agent.md";
import agents_02 from "../site-content/advanced-workshop/agents/02-what-an-agent-is.md";
import agents_03 from "../site-content/advanced-workshop/agents/03-the-agent-job-card.md";
import agents_04 from "../site-content/advanced-workshop/agents/04-autonomy-and-access.md";
import agents_05 from "../site-content/advanced-workshop/agents/05-build-v1.md";
import agents_06 from "../site-content/advanced-workshop/agents/06-guardrails-and-injection.md";
import agents_07 from "../site-content/advanced-workshop/agents/07-agents-and-the-law.md";
import agents_08 from "../site-content/advanced-workshop/agents/08-red-team-and-test-set.md";
import agents_09 from "../site-content/advanced-workshop/agents/09-shadow-mode.md";
import agents_10 from "../site-content/advanced-workshop/agents/10-go-live-and-operating-manual.md";

// Free previews: readable without an account, and by any learner in the track
// without an access code. They replace the old free "Start here" mini-course
// and the free "Staying safe with AI" guide.
const FREE = { free: true };

const CATALOGUE = [
  // ---------- Personal Track (individuals) ----------
  {
    slug: "personal",
    price: "R990 once-off", enrol: "/everyday#enrol",
    track: "individual",
    title: "Personal Track: AI for Everyday Life",
    short: "Personal Track",
    access: "paid",
    tagline: "Use AI with confidence — safely, honestly and on your own terms. Quick wins first, then the habits that keep you safe, honest answers, and a personal second brain.",
    result: "Practical prompts for your week, safe AI habits and a second brain that grows over time",
    time: "About 6–8 hours, self-paced, on any phone. Optional weekend project: 2–3 hours on a computer.",
    modules: [
      { title: "Core lessons — do these in order", lessons: [["how-ai-works", personal_01, FREE], ["how-to-ask-well", personal_02], ["ai-in-everyday-life", personal_03], ["stay-safe-and-spot-fakes", personal_04, FREE], ["overcoming-the-yes-man", personal_05], ["your-personal-second-brain", personal_06], ["your-30-day-habit-plan", personal_07]] },
      { title: "Optional weekend project — unlocked when you're ready", optional: true, lessons: [["build-a-website", personal_08, { label: "Weekend project" }]] },
    ],
  },
  {
    slug: "personal-toolbox",
    price: "Included with the Personal Track", enrol: "/everyday#enrol",
    track: "individual",
    title: "Personal Toolbox",
    short: "Toolbox",
    access: "member",
    reference: true,
    tagline: "The prompt cheat sheet, your second-brain templates, the glossary, the FAQ and our sources.",
    result: "Everything you need to keep going on your own",
    time: "Reference — dip in when you need it",
    modules: [{ title: "", lessons: [["prompt-cheat-sheet", personal_toolbox_01], ["second-brain-templates", personal_toolbox_02], ["glossary-and-faq", personal_toolbox_03]] }],
  },

  // ---------- Business Track (SMMEs) ----------
  {
    slug: "business-foundation",
    price: "R1,590 once-off", enrol: "/kickstart#enrol",
    track: "business",
    title: "Stage 1: The Business Foundation",
    short: "Foundation",
    access: "paid",
    tagline: "Use AI safely on the jobs you do every week, save real time on one of them, and build the first five pages of your Business Brain — POPIA-safe from day one.",
    result: "Safe tools + staff rules + one measured first win + Business Brain pages 00–04 + a 30-day rollout plan",
    time: "About 5 hours, plus 1–2 hours of practice",
    modules: [
      { title: "Get set up and get a first win", lessons: [["setup-safety-and-popia", foundation_01, FREE], ["how-to-ask-and-first-win", foundation_02, FREE], ["spot-your-top-5-tasks", foundation_03]] },
      { title: "Build your Business Brain and roll it out", lessons: [["build-your-business-brain", foundation_04], ["stress-test-your-brain", foundation_05], ["your-30-day-rollout-plan", foundation_06]] },
    ],
  },
  {
    slug: "business-assistants",
    price: "R1,990 once-off", enrol: "/sprints#notify",
    track: "business",
    title: "Stage 2: Practical AI Assistants",
    short: "Assistants",
    access: "paid",
    prereq: "business-foundation",
    tagline: "Stop re-explaining your business. Grow your Brain to version 1 and build three assistants that read from it — in your own voice, and POPIA-safe for marketing.",
    result: "Business Brain v1 + three assistants that read it + a 30-minute weekly AI rhythm",
    time: "About 8–10 hours over two to three weeks",
    modules: [
      { title: "Your voice and your Brain", lessons: [["brand-voice-and-human-writing", assistants_01], ["connect-and-grow-your-brain", assistants_02]] },
      { title: "Assistants that read your Brain", lessons: [["build-a-quote-writer", assistants_03], ["build-customer-and-admin-assistants", assistants_04], ["working-with-documents-and-photos", assistants_05]] },
      { title: "Stay compliant and make it a habit", lessons: [["marketing-compliance-and-weekly-rhythm", assistants_06]] },
    ],
  },
  {
    slug: "business-automation",
    price: "Price to be announced", enrol: "/sprints#notify",
    track: "business",
    title: "Level 2: Workflows & Automation (optional)",
    short: "Automation",
    access: "paid",
    optional: true,
    prereq: "business-assistants",
    tagline: "Optional and more technical: make one boring job run by itself. Connect AI to your email, forms, calendar or accounting, with an approval step where a mistake would cost you.",
    result: "One automation live, with an AI step that reads the Brain + Brain pages 08–10",
    time: "About 8–10 hours over two to three weeks",
    modules: [
      { title: "Plan it and lock it down", lessons: [["processes-and-tool-stack", automation_01], ["security-and-popia-in-flows", automation_02]] },
      { title: "Build it", lessons: [["building-blocks-and-ai-steps", automation_03], ["case-study-siphos-automation", automation_04]] },
      { title: "Run it safely", lessons: [["troubleshooting-and-30-day-review", automation_05]] },
    ],
  },
  {
    slug: "business-toolbox",
    price: "Included with any paid business course", enrol: "/#pricing",
    track: "business",
    title: "Business Toolbox",
    short: "Toolbox",
    access: "member",
    reference: true,
    tagline: "The Business Brain template, the prompt library, the POPIA and AI policy pack, and a quick reference with tools, glossary and time tracker.",
    result: "Everything you need to keep going on your own",
    time: "Reference — dip in when you need it",
    modules: [{ title: "", lessons: [["business-brain-template", business_toolbox_01], ["business-prompt-library", business_toolbox_02], ["popia-and-ai-policy-pack", business_toolbox_03], ["quick-reference-and-tools", business_toolbox_04]] }],
  },

  // ---------- Advanced workshop (archive) ----------
  // Hidden from beginner navigation: it only appears on the dashboard once a
  // learner has unlocked it with an access code. Reachable at /learn/advanced-agents.
  {
    slug: "advanced-agents",
    price: "Price to be announced", enrol: "/sprints#notify",
    track: "business",
    title: "Advanced workshop: AI Agents",
    short: "AI Agents",
    access: "paid",
    hidden: true,
    prereq: "business-automation",
    tagline: "Hire your first digital team member, safely. Design, build and test one supervised AI agent that drafts for your approval.",
    result: "One agent at Level 2 (drafts for approval) + a passed test set + an Agent Operating Manual",
    time: "About 10–12 hours over 4–5 weeks",
    modules: [
      { title: "Choose your candidate", lessons: [["chatbot-automation-or-agent", agents_01]] },
      { title: "Design it like a hire", lessons: [["what-an-agent-is", agents_02], ["the-agent-job-card", agents_03], ["autonomy-and-access", agents_04]] },
      { title: "Build, guard and test", lessons: [["build-v1", agents_05], ["guardrails-and-injection", agents_06], ["agents-and-the-law", agents_07], ["red-team-and-test-set", agents_08]] },
      { title: "Shadow mode and the operating manual", lessons: [["shadow-mode", agents_09], ["go-live-and-operating-manual", agents_10]] },
    ],
  },

  // ---------- SMME AI Academy short courses (generated from app/content) ----------
  // Five courses of 3–5 minute lessons. Edit the course pack, then run
  // python3 tools/import-smme-courses.py — see src/smme-courses.js.
  ...SMME_COURSES,
];

// Old course slugs (before the two-track refactor) → new ones. Used to redirect
// old links and bookmarks, and so existing ACCESS_CODES keep working.
export const COURSE_ALIASES = {
  "start-here": "business-foundation",
  kickstart: "business-foundation",
  "brain-assistants": "business-assistants",
  automation: "business-automation",
  agents: "advanced-agents",
  toolkit: "business-toolbox",
  everyday: "personal",
  "everyday-resources": "personal-toolbox",
  "safety-guide": "personal",
};

// Old lesson URLs → new lesson URLs (course/lesson). Anything not listed goes
// to the new course's outline.
export const LESSON_ALIASES = {
  "start-here/why-generic-answers": "business-foundation/how-to-ask-and-first-win",
  "start-here/three-quick-wins": "business-foundation/how-to-ask-and-first-win",
  "start-here/brain-starter": "business-foundation/build-your-business-brain",
  "start-here/three-safety-rules": "business-foundation/setup-safety-and-popia",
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
  "kickstart/welcome-and-setup": "business-foundation/setup-safety-and-popia",
  "kickstart/safe-use": "business-foundation/setup-safety-and-popia",
  "kickstart/rules-for-staff-and-customers": "business-foundation/setup-safety-and-popia",
  "kickstart/what-ai-is": "business-foundation/how-to-ask-and-first-win",
  "kickstart/how-to-ask": "business-foundation/how-to-ask-and-first-win",
  "kickstart/first-win": "business-foundation/how-to-ask-and-first-win",
  "kickstart/five-tasks": "business-foundation/spot-your-top-5-tasks",
  "kickstart/pick-your-workflow": "business-foundation/spot-your-top-5-tasks",
  "kickstart/ai-across-the-business": "business-foundation/spot-your-top-5-tasks",
  "kickstart/build-your-brain": "business-foundation/build-your-business-brain",
  "kickstart/test-your-brain": "business-foundation/stress-test-your-brain",
  "kickstart/your-30-day-plan": "business-foundation/your-30-day-rollout-plan",
  "toolkit/quick-reference-card": "business-toolbox/quick-reference-and-tools",
  "toolkit/prompt-library": "business-toolbox/business-prompt-library",
  "toolkit/business-brain-template": "business-toolbox/business-brain-template",
  "toolkit/ai-use-policy-template": "business-toolbox/popia-and-ai-policy-pack",
  "toolkit/popia-and-ai-checklist": "business-toolbox/popia-and-ai-policy-pack",
  "toolkit/tool-selection-guide": "business-toolbox/quick-reference-and-tools",
  "toolkit/glossary": "business-toolbox/quick-reference-and-tools",
  "toolkit/task-diary-and-time-tracker": "business-toolbox/quick-reference-and-tools",
};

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
          free: Boolean(opts.free) || /^(yes|true)$/i.test(meta.free || ""),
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
    return { ...c, modules, lessons, core, minutes };
  });
}

let cache;
export function courses() {
  return (cache ||= build());
}

export function findCourse(slug) {
  return courses().find((c) => c.slug === slug) || null;
}

export function findLesson(course, slug) {
  return course.lessons.find((l) => l.slug === slug) || null;
}

// The two programmes. A learner account belongs to one of them.
export const TRACKS = {
  business: {
    name: "AI for your business",
    long: "the Business Track for small business owners",
    landing: "/",
    disclaimer: "Education, not legal, tax or financial advice. Prices in South African rand.",
  },
  individual: {
    name: "AI for Everyday Life",
    long: "the Personal Track for individuals",
    landing: "/personal",
    disclaimer: "This course is general education. It is not legal, financial, medical or tax advice.",
  },
};

export function trackOf(user) {
  return user && user.track === "individual" ? "individual" : "business";
}

export function coursesFor(track) {
  return courses().filter((c) => c.track === track);
}

// Second-brain notes (Personal Track, Lesson 6), tracked on the dashboard.
export const SECOND_BRAIN_PAGES = [
  ["00", "Start here", "personal"],
  ["01", "About me", "personal"],
  ["02", "How I want AI to work with me", "personal"],
  ["03", "Goals and projects", "personal"],
  ["04", "My prompts", "personal"],
  ["05", "Decisions and lessons", "personal"],
  ["06", "My website (weekend project)", "personal"],
];

// Business Brain pages, tracked on the dashboard.
export const BRAIN_PAGES = [
  ["00", "Start here", "business-foundation"],
  ["01", "About us", "business-foundation"],
  ["02", "Prices", "business-foundation"],
  ["03", "AI rules", "business-foundation"],
  ["04", "Top FAQs", "business-foundation"],
  ["05", "Tone of voice", "business-assistants"],
  ["06", "Policies and guarantees", "business-assistants"],
  ["07", "How we do things", "business-assistants"],
  ["08", "Tools and access register", "business-automation"],
  ["09", "Automation and agent register", "business-automation"],
  ["10", "POPIA basics", "business-automation"],
  ["11", "Decisions log", "business-assistants"],
];
