// Course catalogue. Each lesson is a Markdown file in /content.
//
// To add a lesson: create the .md file, add an import line below, and add it
// to the right module's `lessons` list as ["url-slug", importName].
// Lesson titles, times and summaries come from each file's front matter.
//
// track: "business" (SMME programme) or "individual" (AI for Everyday Life).
// Each learner account belongs to one track and only sees that track's courses.
//
// access:
//   "free"    — any signed-in learner
//   "paid"    — needs an access code for this course (once codes are switched on)
//   "member"  — open to anyone who has unlocked at least one paid course in the same track

import { parseFrontMatter, renderMarkdown } from "./markdown.js";

import start_here_01 from "../content/start-here/01-why-generic-answers.md";
import start_here_02 from "../content/start-here/02-three-quick-wins.md";
import start_here_03 from "../content/start-here/03-brain-starter.md";
import start_here_04 from "../content/start-here/04-three-safety-rules.md";
import kickstart_01 from "../content/kickstart/01-welcome-and-setup.md";
import kickstart_02 from "../content/kickstart/02-what-ai-is.md";
import kickstart_03 from "../content/kickstart/03-five-tasks.md";
import kickstart_04 from "../content/kickstart/04-safe-use.md";
import kickstart_05 from "../content/kickstart/05-how-to-ask.md";
import kickstart_06 from "../content/kickstart/06-first-win.md";
import kickstart_07 from "../content/kickstart/07-pick-your-workflow.md";
import kickstart_08 from "../content/kickstart/08-ai-across-the-business.md";
import kickstart_09 from "../content/kickstart/09-build-your-brain.md";
import kickstart_10 from "../content/kickstart/10-test-your-brain.md";
import kickstart_11 from "../content/kickstart/11-rules-for-staff-and-customers.md";
import kickstart_12 from "../content/kickstart/12-your-30-day-plan.md";
import brain_assistants_01 from "../content/brain-assistants/01-the-business-brief.md";
import brain_assistants_02 from "../content/brain-assistants/02-tone-of-voice.md";
import brain_assistants_03 from "../content/brain-assistants/03-grow-the-brain.md";
import brain_assistants_04 from "../content/brain-assistants/04-connect-and-test.md";
import brain_assistants_05 from "../content/brain-assistants/05-one-assistant-one-job.md";
import brain_assistants_06 from "../content/brain-assistants/06-build-a-quote-writer.md";
import brain_assistants_07 from "../content/brain-assistants/07-assistants-two-and-three.md";
import brain_assistants_08 from "../content/brain-assistants/08-documents-numbers-photos.md";
import brain_assistants_09 from "../content/brain-assistants/09-content-that-sounds-human.md";
import brain_assistants_10 from "../content/brain-assistants/10-direct-marketing-rules.md";
import brain_assistants_11 from "../content/brain-assistants/11-weekly-ai-rhythm.md";
import automation_01 from "../content/automation/01-think-in-processes.md";
import automation_02 from "../content/automation/02-your-stack.md";
import automation_03 from "../content/automation/03-security-baseline.md";
import automation_04 from "../content/automation/04-pick-your-automation.md";
import automation_05 from "../content/automation/05-building-blocks.md";
import automation_06 from "../content/automation/06-the-ai-step.md";
import automation_07 from "../content/automation/07-when-personal-information-flows.md";
import automation_08 from "../content/automation/08-build-siphos-automation.md";
import automation_09 from "../content/automation/09-troubleshooting.md";
import automation_10 from "../content/automation/10-run-it-safely.md";
import automation_11 from "../content/automation/11-thirty-day-review.md";
import agents_01 from "../content/agents/01-chatbot-automation-or-agent.md";
import agents_02 from "../content/agents/02-what-an-agent-is.md";
import agents_03 from "../content/agents/03-the-agent-job-card.md";
import agents_04 from "../content/agents/04-autonomy-and-access.md";
import agents_05 from "../content/agents/05-build-v1.md";
import agents_06 from "../content/agents/06-guardrails-and-injection.md";
import agents_07 from "../content/agents/07-agents-and-the-law.md";
import agents_08 from "../content/agents/08-red-team-and-test-set.md";
import agents_09 from "../content/agents/09-shadow-mode.md";
import agents_10 from "../content/agents/10-go-live-and-operating-manual.md";
import toolkit_01 from "../content/toolkit/01-quick-reference-card.md";
import toolkit_02 from "../content/toolkit/02-prompt-library.md";
import toolkit_03 from "../content/toolkit/03-business-brain-template.md";
import toolkit_04 from "../content/toolkit/04-ai-use-policy-template.md";
import toolkit_05 from "../content/toolkit/05-popia-and-ai-checklist.md";
import toolkit_06 from "../content/toolkit/06-tool-selection-guide.md";
import toolkit_07 from "../content/toolkit/07-glossary.md";
import toolkit_08 from "../content/toolkit/08-task-diary-and-time-tracker.md";
import safety_01 from "../content/safety-guide/01-staying-safe-with-ai.md";
import everyday_01 from "../content/everyday/01-meet-ai.md";
import everyday_02 from "../content/everyday/02-stay-safe.md";
import everyday_03 from "../content/everyday/03-ask-well.md";
import everyday_04 from "../content/everyday/04-the-yes-man-hurdle.md";
import everyday_05 from "../content/everyday/05-check-before-you-trust.md";
import everyday_06 from "../content/everyday/06-ai-in-everyday-life.md";
import everyday_07 from "../content/everyday/07-your-second-brain.md";
import everyday_08 from "../content/everyday/08-plan-and-build-your-website.md";
import everyday_09 from "../content/everyday/09-publish-your-website.md";
import everyday_10 from "../content/everyday/10-your-30-day-plan.md";
import everyday_res_01 from "../content/everyday-resources/01-prompt-cheat-sheet.md";
import everyday_res_02 from "../content/everyday-resources/02-templates.md";
import everyday_res_03 from "../content/everyday-resources/03-glossary.md";
import everyday_res_04 from "../content/everyday-resources/04-faq.md";
import everyday_res_05 from "../content/everyday-resources/05-sources.md";

const CATALOGUE = [
  {
    slug: "start-here",
    track: "business",
    title: "Start here: Teach AI your business",
    short: "Start here",
    access: "free",
    tagline: "The free masterclass as a self-paced mini-course. See why AI gives generic answers, try three quick wins, and write a one-page Brain Starter.",
    result: "A one-page Brain Starter tested in two AI tools",
    time: "About 1 hour",
    modules: [
      { title: "", lessons: [["why-generic-answers", start_here_01], ["three-quick-wins", start_here_02], ["brain-starter", start_here_03], ["three-safety-rules", start_here_04]] },
    ],
  },
  {
    slug: "kickstart",
    track: "business",
    title: "AI Kickstart",
    short: "Kickstart",
    access: "paid",
    tagline: "Use AI safely on the jobs you do every week, then build the first five pages of your Business Brain and a 30-day plan.",
    result: "Business Brain seed (pages 00–04) + AI task diary + 30-day plan",
    time: "About 6 hours, including homework",
    modules: [
      { title: "Session 1 — Understand it, use it safely, see it done", lessons: [["welcome-and-setup", kickstart_01], ["what-ai-is", kickstart_02], ["five-tasks", kickstart_03], ["safe-use", kickstart_04], ["how-to-ask", kickstart_05], ["first-win", kickstart_06]] },
      { title: "Session 2 — Pick your workflow and build your Business Brain", lessons: [["pick-your-workflow", kickstart_07], ["ai-across-the-business", kickstart_08], ["build-your-brain", kickstart_09], ["test-your-brain", kickstart_10], ["rules-for-staff-and-customers", kickstart_11], ["your-30-day-plan", kickstart_12]] },
    ],
  },
  {
    slug: "brain-assistants",
    track: "business",
    title: "Brain & Assistants Sprint",
    short: "Brain & Assistants",
    access: "paid",
    prereq: "kickstart",
    tagline: "Stop re-explaining your business. Grow your Brain to version 1 and build three assistants that read from it — and keep working when you change AI tools.",
    result: "Business Brain v1 + three assistants that read it + a weekly AI rhythm",
    time: "About 10–12 hours over three weeks",
    modules: [
      { title: "Week 1 — Ask like a pro, and grow your Business Brain", lessons: [["the-business-brief", brain_assistants_01], ["tone-of-voice", brain_assistants_02], ["grow-the-brain", brain_assistants_03], ["connect-and-test", brain_assistants_04]] },
      { title: "Week 2 — Assistants that read your Brain", lessons: [["one-assistant-one-job", brain_assistants_05], ["build-a-quote-writer", brain_assistants_06], ["assistants-two-and-three", brain_assistants_07], ["documents-numbers-photos", brain_assistants_08]] },
      { title: "Week 3 — Content, rhythm and showcase", lessons: [["content-that-sounds-human", brain_assistants_09], ["direct-marketing-rules", brain_assistants_10], ["weekly-ai-rhythm", brain_assistants_11]] },
    ],
  },
  {
    slug: "automation",
    track: "business",
    title: "Automation Sprint",
    short: "Automation",
    access: "paid",
    prereq: "brain-assistants",
    tagline: "Make one boring job run by itself. Connect AI to your email, forms, calendar or accounting, with an approval step where a mistake would cost you.",
    result: "One automation live, with an AI step that reads the Brain + Brain pages 08–10",
    time: "About 12 hours over three weeks",
    modules: [
      { title: "Week 1 — Map it, check your stack, lock it down", lessons: [["think-in-processes", automation_01], ["your-stack", automation_02], ["security-baseline", automation_03], ["pick-your-automation", automation_04]] },
      { title: "Week 2 — Build it, with an AI step and an approval step", lessons: [["building-blocks", automation_05], ["the-ai-step", automation_06], ["when-personal-information-flows", automation_07], ["build-siphos-automation", automation_08]] },
      { title: "Week 3 — Run it safely", lessons: [["troubleshooting", automation_09], ["run-it-safely", automation_10], ["thirty-day-review", automation_11]] },
    ],
  },
  {
    slug: "agents",
    track: "business",
    title: "AI Agents Sprint",
    short: "AI Agents",
    access: "paid",
    prereq: "automation",
    tagline: "Hire your first digital team member, safely. Design, build and test one supervised AI agent that drafts for your approval.",
    result: "One agent at Level 2 (drafts for approval) + a passed test set + an Agent Operating Manual",
    time: "About 10–12 hours over 4–5 weeks",
    modules: [
      { title: "Before Session A — Choose your candidate", lessons: [["chatbot-automation-or-agent", agents_01]] },
      { title: "Session A — Design it like a hire", lessons: [["what-an-agent-is", agents_02], ["the-agent-job-card", agents_03], ["autonomy-and-access", agents_04]] },
      { title: "Session B — Build, guard and test", lessons: [["build-v1", agents_05], ["guardrails-and-injection", agents_06], ["agents-and-the-law", agents_07], ["red-team-and-test-set", agents_08]] },
      { title: "Go-live — Shadow mode and the operating manual", lessons: [["shadow-mode", agents_09], ["go-live-and-operating-manual", agents_10]] },
    ],
  },
  {
    slug: "toolkit",
    track: "business",
    title: "Learner Toolkit",
    short: "Toolkit",
    access: "member",
    reference: true,
    tagline: "The learner pack, online: quick reference card, prompt library, templates, checklists and glossary. Come back to it any time.",
    result: "Everything you need to keep going on your own",
    time: "Reference — dip in when you need it",
    modules: [
      { title: "", lessons: [["quick-reference-card", toolkit_01], ["prompt-library", toolkit_02], ["business-brain-template", toolkit_03], ["ai-use-policy-template", toolkit_04], ["popia-and-ai-checklist", toolkit_05], ["tool-selection-guide", toolkit_06], ["glossary", toolkit_07], ["task-diary-and-time-tracker", toolkit_08]] },
    ],
  },
  {
    slug: "safety-guide",
    track: "individual",
    title: "Free guide: Staying safe with AI",
    short: "Safety guide",
    access: "free",
    tagline: "Five habits that protect you and your family: what never to type into AI, a family safe word, spotting scams and deepfakes, and checking AI answers.",
    result: "Five safety habits for you and your family",
    time: "About 10 minutes",
    modules: [{ title: "", lessons: [["staying-safe-with-ai", safety_01]] }],
  },
  {
    slug: "everyday",
    track: "individual",
    title: "AI for Everyday Life",
    short: "Everyday Life",
    access: "paid",
    tagline: "Use AI with confidence — safely, honestly and on your own terms. Get useful answers, spot when AI just tells you what you want to hear, build a personal second brain and publish your own website.",
    result: "Safe AI habits, your own second brain and a live personal website",
    time: "About 8–10 hours, self-paced. Laptop needed for the optional website project.",
    modules: [
      { title: "Lessons 1–5 — do these in order", lessons: [["meet-ai", everyday_01], ["ask-well", everyday_03], ["ai-in-everyday-life", everyday_06], ["stay-safe", everyday_02], ["check-before-you-trust", everyday_05], ["the-yes-man-hurdle", everyday_04]] },
      { title: "Build on it", lessons: [["your-second-brain", everyday_07], ["your-30-day-plan", everyday_10]] },
      { title: "Optional weekend project — your own website (laptop needed)", lessons: [["plan-and-build-your-website", everyday_08], ["publish-your-website", everyday_09]] },
    ],
  },
  {
    slug: "everyday-resources",
    track: "individual",
    title: "Everyday AI Resources",
    short: "Resources",
    access: "member",
    reference: true,
    tagline: "The prompt cheat sheet, your second-brain templates, the glossary, the FAQ and our sources.",
    result: "Everything you need to keep going on your own",
    time: "Reference — dip in when you need it",
    modules: [
      { title: "", lessons: [["prompt-cheat-sheet", everyday_res_01], ["templates", everyday_res_02], ["glossary", everyday_res_03], ["faq", everyday_res_04], ["sources", everyday_res_05]] },
    ],
  },
];

// ---------- Build the catalogue once per Worker instance ----------

function build() {
  return CATALOGUE.map((c) => {
    const lessons = [];
    const modules = c.modules.map((m, mi) => {
      const ls = m.lessons.map(([slug, src]) => {
        const { meta, body } = parseFrontMatter(src);
        const probe = renderMarkdown(body);
        const lesson = {
          slug,
          course: c.slug,
          module: mi,
          title: meta.title || slug,
          label: meta.label || "",
          free: /^(yes|true)$/i.test(meta.free || ""),
          minutes: parseInt(meta.minutes || "0", 10) || null,
          summary: meta.summary || "",
          body,
          tasks: probe.tasks,
          quizQuestions: probe.quizQuestions,
          index: lessons.length,
        };
        lessons.push(lesson);
        return lesson;
      });
      return { title: m.title, lessons: ls };
    });
    const minutes = lessons.reduce((n, l) => n + (l.minutes || 0), 0);
    return { ...c, modules, lessons, minutes };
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
    long: "the SMME programme for business owners",
    landing: "/index.html",
    disclaimer: "Education, not legal, tax or financial advice. Prices in South African rand.",
  },
  individual: {
    name: "AI for Everyday Life",
    long: "the course for individuals",
    landing: "/personal.html",
    disclaimer: "This course is general education. It is not legal, financial, medical or tax advice.",
  },
};

export function trackOf(user) {
  return user && user.track === "individual" ? "individual" : "business";
}

export function coursesFor(track) {
  return courses().filter((c) => c.track === track);
}

// Second-brain notes (AI for Everyday Life, Lesson 6), tracked on the dashboard.
export const SECOND_BRAIN_PAGES = [
  ["00", "Start here", "everyday"],
  ["01", "About me", "everyday"],
  ["02", "How I want AI to work with me", "everyday"],
  ["03", "Goals and projects", "everyday"],
  ["04", "My prompts", "everyday"],
  ["05", "Decisions and lessons", "everyday"],
  ["06", "My website (live)", "everyday"],
];

// Business Brain pages, tracked on the dashboard.
export const BRAIN_PAGES = [
  ["00", "Start here", "kickstart"],
  ["01", "About us", "kickstart"],
  ["02", "Prices", "kickstart"],
  ["03", "AI rules", "kickstart"],
  ["04", "Top FAQs", "kickstart"],
  ["05", "Tone of voice", "brain-assistants"],
  ["06", "Policies and guarantees", "brain-assistants"],
  ["07", "How we do things", "brain-assistants"],
  ["08", "Tools and access register", "automation"],
  ["09", "Automation and agent register", "automation"],
  ["10", "POPIA basics", "automation"],
  ["11", "Decisions log", "brain-assistants"],
];
