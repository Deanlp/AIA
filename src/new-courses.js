// Short courses written for Life withAI Academy: most for people who are new to
// AI or wary of it, and the "Get more out of AI" track (series: "more") for
// people who already use it. Each lesson is a Markdown file in site-content/courses/<course>/.
//
// To add a lesson: create the .md file (see site-content/README.md for the
// front matter), add an import line below and add it to the course's list.
// Ticks are saved by position, so add new checklist items at the end.
//
// device: "phone" (works on a phone), "computer" (best on a computer) or
// "mixed" (mostly phone, some computer lessons). A lesson can override it with
// { device: "computer" }.
//
// level: "beginner" or "regular" (shown as "Regular user"). See LEVELS in
// src/content.js.

import ai_without_fear_01 from "../site-content/courses/ai-without-fear/01-its-okay-to-be-wary.md";
import ai_without_fear_02 from "../site-content/courses/ai-without-fear/02-what-ai-really-is.md";
import ai_without_fear_03 from "../site-content/courses/ai-without-fear/03-hype-and-reality.md";
import ai_without_fear_04 from "../site-content/courses/ai-without-fear/04-green-amber-red.md";
import ai_without_fear_05 from "../site-content/courses/ai-without-fear/05-the-yes-man-trap.md";
import ai_without_fear_06 from "../site-content/courses/ai-without-fear/06-your-first-safe-conversation.md";
import yes_man_trap_01 from "../site-content/courses/yes-man-trap/01-why-ai-agrees-with-you.md";
import yes_man_trap_02 from "../site-content/courses/yes-man-trap/02-where-it-can-hurt-you.md";
import yes_man_trap_03 from "../site-content/courses/yes-man-trap/03-spot-the-signs.md";
import yes_man_trap_04 from "../site-content/courses/yes-man-trap/04-prompts-for-honest-answers.md";
import yes_man_trap_05 from "../site-content/courses/yes-man-trap/05-practise-and-know-when-to-stop.md";
import safe_and_unsafe_01 from "../site-content/courses/safe-and-unsafe/01-what-happens-to-what-you-type.md";
import safe_and_unsafe_02 from "../site-content/courses/safe-and-unsafe/02-health-questions.md";
import safe_and_unsafe_03 from "../site-content/courses/safe-and-unsafe/03-money-and-legal-matters.md";
import safe_and_unsafe_04 from "../site-content/courses/safe-and-unsafe/04-feelings-and-friendship.md";
import safe_and_unsafe_05 from "../site-content/courses/safe-and-unsafe/05-other-people-photos-and-voices.md";
import check_ai_01 from "../site-content/courses/check-ai/01-trust-is-not-yes-or-no.md";
import check_ai_02 from "../site-content/courses/check-ai/02-what-ai-gets-wrong-most.md";
import check_ai_03 from "../site-content/courses/check-ai/03-check-a-fact-in-three-steps.md";
import check_ai_04 from "../site-content/courses/check-ai/04-check-sources-and-links.md";
import check_ai_05 from "../site-content/courses/check-ai/05-check-numbers-and-sums.md";
import check_ai_06 from "../site-content/courses/check-ai/06-check-summaries-images-and-your-trust-checklist.md";
import write_like_you_01 from "../site-content/courses/write-like-you/01-why-ai-sounds-like-ai.md";
import write_like_you_02 from "../site-content/courses/write-like-you/02-collect-your-writing-samples.md";
import write_like_you_03 from "../site-content/courses/write-like-you/03-make-your-style-guide.md";
import write_like_you_04 from "../site-content/courses/write-like-you/04-use-it-and-improve-it.md";
import write_like_you_05 from "../site-content/courses/write-like-you/05-honesty-and-your-voice.md";
import job_seekers_01 from "../site-content/courses/job-seekers/01-a-cv-that-stays-true.md";
import job_seekers_02 from "../site-content/courses/job-seekers/02-applications-and-cover-letters.md";
import job_seekers_03 from "../site-content/courses/job-seekers/03-interview-practice.md";
import job_seekers_04 from "../site-content/courses/job-seekers/04-spot-job-scams.md";
import job_seekers_05 from "../site-content/courses/job-seekers/05-your-job-search-plan.md";
import ai_at_work_01 from "../site-content/courses/ai-at-work/01-check-the-rules-first.md";
import ai_at_work_02 from "../site-content/courses/ai-at-work/02-never-type-names.md";
import ai_at_work_03 from "../site-content/courses/ai-at-work/03-popia-basics.md";
import ai_at_work_04 from "../site-content/courses/ai-at-work/04-good-uses-and-owning-the-work.md";
import studying_01 from "../site-content/courses/studying/01-study-with-ai-not-instead.md";
import studying_02 from "../site-content/courses/studying/02-explain-it-and-quiz-me.md";
import studying_03 from "../site-content/courses/studying/03-study-plans-and-exam-stress.md";
import studying_04 from "../site-content/courses/studying/04-helping-your-child.md";
import home_language_01 from "../site-content/courses/home-language/01-ai-and-our-languages.md";
import home_language_02 from "../site-content/courses/home-language/02-translate-and-check.md";
import home_language_03 from "../site-content/courses/home-language/03-ask-in-your-own-language.md";
import home_language_04 from "../site-content/courses/home-language/04-when-not-to-rely-on-ai-translation.md";
import money_and_rights_01 from "../site-content/courses/money-and-rights/01-understand-your-statements.md";
import money_and_rights_02 from "../site-content/courses/money-and-rights/02-a-budget-and-a-debt-plan.md";
import money_and_rights_03 from "../site-content/courses/money-and-rights/03-complaints-that-get-results.md";
import money_and_rights_04 from "../site-content/courses/money-and-rights/04-loan-and-investment-scams.md";
import money_and_rights_05 from "../site-content/courses/money-and-rights/05-big-money-decisions.md";
import small_data_01 from "../site-content/courses/small-data/01-how-much-data-ai-uses.md";
import small_data_02 from "../site-content/courses/small-data/02-ai-in-whatsapp.md";
import small_data_03 from "../site-content/courses/small-data/03-data-saving-habits.md";
import small_data_04 from "../site-content/courses/small-data/04-phone-or-computer.md";
import helping_family_01 from "../site-content/courses/helping-family/01-talking-about-ai-together.md";
import helping_family_02 from "../site-content/courses/helping-family/02-set-up-safely-together.md";
import helping_family_03 from "../site-content/courses/helping-family/03-scam-practice-together.md";
import helping_family_04 from "../site-content/courses/helping-family/04-a-first-project-together.md";
import helping_family_05 from "../site-content/courses/helping-family/05-for-you-using-ai-on-your-own.md";
import side_hustle_01 from "../site-content/courses/side-hustle/01-real-opportunity-or-hype.md";
import side_hustle_02 from "../site-content/courses/side-hustle/02-test-your-idea-honestly.md";
import side_hustle_03 from "../site-content/courses/side-hustle/03-first-steps-with-ai.md";
import side_hustle_04 from "../site-content/courses/side-hustle/04-grow-safely.md";

import whatsapp_business_01 from "../site-content/courses/whatsapp-business/01-set-up-whatsapp-business.md";
import whatsapp_business_02 from "../site-content/courses/whatsapp-business/02-catalogue-and-quick-replies.md";
import whatsapp_business_03 from "../site-content/courses/whatsapp-business/03-labels-broadcasts-and-respect.md";
import whatsapp_business_04 from "../site-content/courses/whatsapp-business/04-scams-aimed-at-whatsapp-sellers.md";
import free_tools_01 from "../site-content/courses/free-tools/01-the-free-tools-list.md";
import free_tools_02 from "../site-content/courses/free-tools/02-invoices-with-zoho.md";
import free_tools_03 from "../site-content/courses/free-tools/03-free-ai-pictures.md";
import free_tools_04 from "../site-content/courses/free-tools/04-free-video-editing.md";
import free_tools_05 from "../site-content/courses/free-tools/05-get-found-online.md";
import free_tools_06 from "../site-content/courses/free-tools/06-free-safety-tools.md";

// "Get more out of AI": for people who already use AI and want more from it.
import ai_your_way_01 from "../site-content/courses/ai-your-way/01-tell-ai-about-yourself.md";
import ai_your_way_02 from "../site-content/courses/ai-your-way/02-memory-what-ai-keeps.md";
import ai_your_way_03 from "../site-content/courses/ai-your-way/03-projects-for-ongoing-jobs.md";
import ai_your_way_04 from "../site-content/courses/ai-your-way/04-your-prompt-library.md";
import ai_your_way_05 from "../site-content/courses/ai-your-way/05-a-monthly-tidy-up.md";
import photos_and_files_01 from "../site-content/courses/photos-and-files/01-show-it-instead-of-typing.md";
import photos_and_files_02 from "../site-content/courses/photos-and-files/02-long-documents.md";
import photos_and_files_03 from "../site-content/courses/photos-and-files/03-tables-and-numbers.md";
import photos_and_files_04 from "../site-content/courses/photos-and-files/04-what-not-to-upload.md";
import voice_mode_01 from "../site-content/courses/voice-mode/01-talk-to-ai.md";
import voice_mode_02 from "../site-content/courses/voice-mode/02-practise-out-loud.md";
import voice_mode_03 from "../site-content/courses/voice-mode/03-voice-safely.md";
import research_with_sources_01 from "../site-content/courses/research-with-sources/01-memory-or-search.md";
import research_with_sources_02 from "../site-content/courses/research-with-sources/02-sources-you-can-open.md";
import research_with_sources_03 from "../site-content/courses/research-with-sources/03-deep-research.md";
import research_with_sources_04 from "../site-content/courses/research-with-sources/04-check-the-report-and-decide.md";
import ai_agents_01 from "../site-content/courses/ai-agents/01-what-an-agent-is.md";
import ai_agents_02 from "../site-content/courses/ai-agents/02-good-first-jobs.md";
import ai_agents_03 from "../site-content/courses/ai-agents/03-write-a-clear-handoff.md";
import ai_agents_04 from "../site-content/courses/ai-agents/04-stay-in-control.md";

export const NEW_COURSES = [
  {
    slug: "ai-without-fear",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Start Here: AI Without the Fear",
    subtitle: "Use AI with confidence",
    short: "Start Here",
    access: "free",
    device: "phone",
    tagline: "For anyone who is wary of AI. What it really is, without the hype; what's safe to use it for and what isn't; the yes-man trap; and one safe first conversation.",
    result: "Clear rules for deciding what AI is good for, and the confidence to try it safely (or not)",
    time: "About 15 minutes to read, plus the try-it tasks, in 6 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["its-okay-to-be-wary", ai_without_fear_01],
      ["what-ai-really-is", ai_without_fear_02],
      ["hype-and-reality", ai_without_fear_03],
      ["green-amber-red", ai_without_fear_04],
      ["the-yes-man-trap", ai_without_fear_05],
      ["your-first-safe-conversation", ai_without_fear_06],
    ] }],
  },
  {
    slug: "yes-man-trap",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "The Yes-Man Trap",
    short: "Yes-Man Trap",
    access: "free",
    device: "phone",
    tagline: "AI tends to tell you what you want to hear. Learn why, where it can hurt you, how to spot it and the prompts that get honest answers.",
    result: "Six copy-and-paste prompts for honest answers and a saved \"be honest with me\" instruction",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["why-ai-agrees-with-you", yes_man_trap_01],
      ["where-it-can-hurt-you", yes_man_trap_02],
      ["spot-the-signs", yes_man_trap_03],
      ["prompts-for-honest-answers", yes_man_trap_04],
      ["practise-and-know-when-to-stop", yes_man_trap_05],
    ] }],
  },
  {
    slug: "safe-and-unsafe",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Safe and Unsafe Uses of AI",
    short: "Safe and Unsafe",
    access: "free",
    device: "phone",
    tagline: "What happens to what you type, and where the line is for health, money, legal matters, feelings, and other people's photos and information.",
    result: "A clear sense of what to use AI for, what to check and what to keep away from it",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["what-happens-to-what-you-type", safe_and_unsafe_01],
      ["health-questions", safe_and_unsafe_02],
      ["money-and-legal-matters", safe_and_unsafe_03],
      ["feelings-and-friendship", safe_and_unsafe_04],
      ["other-people-photos-and-voices", safe_and_unsafe_05],
    ] }],
  },
  {
    slug: "check-ai",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Checking AI's Answers: When to Trust It",
    short: "Checking AI",
    access: "free",
    device: "phone",
    tagline: "Trust isn't yes or no. Learn what AI gets wrong most often and quick ways to check facts, sources, numbers, summaries and images.",
    result: "A three-step fact check, a number sense-check and a trust checklist for any AI answer",
    time: "About 10 minutes to read, plus the try-it tasks, in 6 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["trust-is-not-yes-or-no", check_ai_01],
      ["what-ai-gets-wrong-most", check_ai_02],
      ["check-a-fact-in-three-steps", check_ai_03],
      ["check-sources-and-links", check_ai_04],
      ["check-numbers-and-sums", check_ai_05],
      ["check-summaries-images-and-your-trust-checklist", check_ai_06],
    ] }],
  },
  {
    slug: "write-like-you",
    price: "Free",
    track: "individual",
    level: "regular",
    title: "Write Like You: Teach AI Your Style",
    short: "Write Like You",
    access: "free",
    device: "phone",
    tagline: "Stop AI sounding like AI. Collect samples of your writing, build a short style guide and use it so messages sound like you, honestly.",
    result: "A personal style guide you can paste into any AI app",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["why-ai-sounds-like-ai", write_like_you_01],
      ["collect-your-writing-samples", write_like_you_02],
      ["make-your-style-guide", write_like_you_03],
      ["use-it-and-improve-it", write_like_you_04],
      ["honesty-and-your-voice", write_like_you_05],
    ] }],
  },
  {
    slug: "job-seekers",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "AI for Job Seekers",
    short: "Job Seekers",
    access: "free",
    device: "mixed",
    tagline: "An honest CV, short applications, interview practice and a plan for your search, plus how to spot the fake jobs aimed at people who need work.",
    result: "A truthful CV, a practised interview and a scam check for every job advert",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons. The final CV is easier on a computer.",
    modules: [{ title: "", lessons: [
      ["a-cv-that-stays-true", job_seekers_01, { device: "computer" }],
      ["applications-and-cover-letters", job_seekers_02],
      ["interview-practice", job_seekers_03],
      ["spot-job-scams", job_seekers_04],
      ["your-job-search-plan", job_seekers_05],
    ] }],
  },
  {
    slug: "ai-at-work",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Using AI Safely at Work",
    short: "AI at Work",
    access: "free",
    device: "phone",
    tagline: "Check your workplace's rules, keep patient, client and staff details out of AI, the POPIA basics every organisation needs, and good, safe uses for everyday work.",
    result: "Your workplace's AI rules, safe templates with placeholders and a plan for what to do after a mistake",
    time: "About 13 minutes to read, plus the try-it tasks, in 4 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["check-the-rules-first", ai_at_work_01],
      ["never-type-names", ai_at_work_02],
      ["popia-basics", ai_at_work_03],
      ["good-uses-and-owning-the-work", ai_at_work_04],
    ] }],
  },
  {
    slug: "studying",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "AI for Studying",
    short: "Studying",
    access: "free",
    device: "phone",
    tagline: "For learners, students and parents: use AI as a patient tutor without breaking the rules, make a realistic study plan and help your child use AI well.",
    result: "Tutor and quiz prompts, a realistic study plan and a family safety talk",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["study-with-ai-not-instead", studying_01],
      ["explain-it-and-quiz-me", studying_02],
      ["study-plans-and-exam-stress", studying_03],
      ["helping-your-child", studying_04],
    ] }],
  },
  {
    slug: "home-language",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "AI in Your Home Language",
    short: "Home Language",
    access: "free",
    device: "phone",
    tagline: "AI works in many South African languages, but not equally well. Ask in your own language, translate and check, and know when you need a person.",
    result: "Safe ways to use AI across languages, and when to get a human translator",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["ai-and-our-languages", home_language_01],
      ["translate-and-check", home_language_02],
      ["ask-in-your-own-language", home_language_03],
      ["when-not-to-rely-on-ai-translation", home_language_04],
    ] }],
  },
  {
    slug: "money-and-rights",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Money and Your Rights",
    short: "Money and Rights",
    access: "free",
    device: "phone",
    tagline: "Understand statements and bills, make a budget, complain effectively, spot loan and 'AI trading' scams and prepare for big money decisions.",
    result: "A budget, a complaint letter that works and the checks to make before any loan or investment",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["understand-your-statements", money_and_rights_01],
      ["a-budget-and-a-debt-plan", money_and_rights_02],
      ["complaints-that-get-results", money_and_rights_03],
      ["loan-and-investment-scams", money_and_rights_04],
      ["big-money-decisions", money_and_rights_05],
    ] }],
  },
  {
    slug: "small-data",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "AI on Your Phone and a Small Data Budget",
    short: "Small Data",
    access: "free",
    device: "phone",
    tagline: "How much data AI really uses, AI in WhatsApp and the fakes to avoid, data-saving habits, and which jobs are best kept for a computer.",
    result: "Cheap, safe ways to use AI on your phone, and a sense of what's better on a computer",
    time: "About 5 minutes to read, plus the try-it tasks, in 4 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["how-much-data-ai-uses", small_data_01],
      ["ai-in-whatsapp", small_data_02],
      ["data-saving-habits", small_data_03],
      ["phone-or-computer", small_data_04],
    ] }],
  },
  {
    slug: "helping-family",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Helping Parents and Grandparents with AI",
    short: "Helping Family",
    access: "free",
    device: "phone",
    tagline: "A short course to do together with an older relative: talk about worries, set up safely, practise the scams that matter and do one useful thing. The last lesson is for them to read on their own, with a note for carers.",
    result: "A safe setup, a family code word and a card of simple AI rules by their phone",
    time: "About 13 minutes to read, plus the try-it tasks, in 5 short lessons: 4 side by side on one phone and 1 for them on their own",
    modules: [{ title: "", lessons: [
      ["talking-about-ai-together", helping_family_01],
      ["set-up-safely-together", helping_family_02],
      ["scam-practice-together", helping_family_03],
      ["a-first-project-together", helping_family_04],
      ["for-you-using-ai-on-your-own", helping_family_05],
    ] }],
  },
  {
    slug: "side-hustle",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Starting a Side Hustle with AI",
    short: "Side Hustle",
    access: "free",
    device: "phone",
    tagline: "Tell real opportunity from 'make money with AI' hype, test a new idea or a change to a business you already run, get started with AI's help and protect yourself from payment scams.",
    result: "A tested idea, a clear offer, ready customer messages and payment rules",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["real-opportunity-or-hype", side_hustle_01],
      ["test-your-idea-honestly", side_hustle_02],
      ["first-steps-with-ai", side_hustle_03],
      ["grow-safely", side_hustle_04],
    ] }],
  },
  {
    slug: "whatsapp-business",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "WhatsApp Business for Your Side Hustle",
    short: "WhatsApp Business",
    access: "free",
    device: "phone",
    tagline: "Set up the free WhatsApp Business app, add a catalogue and automatic replies, respect your customers and avoid the scams aimed at sellers.",
    result: "A business profile, a catalogue, saved replies and safe payment rules",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons, on your phone",
    modules: [{ title: "", lessons: [
      ["set-up-whatsapp-business", whatsapp_business_01],
      ["catalogue-and-quick-replies", whatsapp_business_02],
      ["labels-broadcasts-and-respect", whatsapp_business_03],
      ["scams-aimed-at-whatsapp-sellers", whatsapp_business_04],
    ] }],
  },
  {
    slug: "free-tools",
    price: "Free",
    track: "individual",
    level: "beginner",
    title: "Free Tools List and Quick Guides",
    short: "Free Tools",
    access: "free",
    reference: true,
    pages: ["guide", "guides"],
    device: "mixed",
    tagline: "Free tools that work in South Africa: invoices and books, pictures and videos, getting found on Google, and staying safe. With quick how-to guides.",
    result: "The right free tool for each job, set up safely",
    time: "Reference: dip in when you need it",
    modules: [{ title: "", lessons: [
      ["the-free-tools-list", free_tools_01],
      ["invoices-with-zoho", free_tools_02, { device: "computer" }],
      ["free-ai-pictures", free_tools_03],
      ["free-video-editing", free_tools_04],
      ["get-found-online", free_tools_05],
      ["free-safety-tools", free_tools_06],
    ] }],
  },
  // ---------- Get more out of AI: for regular users ----------
  {
    slug: "ai-your-way",
    price: "Free",
    track: "individual",
    level: "regular",
    series: "more",
    title: "Set Up AI to Work Your Way",
    short: "Work Your Way",
    access: "free",
    device: "phone",
    tagline: "Stop explaining yourself every time. Save instructions about you, check and clean up what AI remembers, keep ongoing jobs in projects and build your own prompt library.",
    result: "Saved instructions, a tidy memory, one working project and a prompt library you can use in any app",
    time: "About 10 minutes to read, plus the try-it tasks, in 5 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["tell-ai-about-yourself", ai_your_way_01],
      ["memory-what-ai-keeps", ai_your_way_02],
      ["projects-for-ongoing-jobs", ai_your_way_03],
      ["your-prompt-library", ai_your_way_04],
      ["a-monthly-tidy-up", ai_your_way_05],
    ] }],
  },
  {
    slug: "photos-and-files",
    price: "Free",
    track: "individual",
    level: "regular",
    series: "more",
    title: "Photos, Screenshots and Files",
    short: "Photos and Files",
    access: "free",
    device: "mixed",
    tagline: "Show AI a photo instead of typing, get long documents summarised with quotes you can check, sort your spending from a statement, and know what never to upload.",
    result: "Ways to get help from photos and documents, with checks that catch mistakes and keep private details out",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons. The spreadsheet lesson is easier on a computer.",
    modules: [{ title: "", lessons: [
      ["show-it-instead-of-typing", photos_and_files_01],
      ["long-documents", photos_and_files_02],
      ["tables-and-numbers", photos_and_files_03, { device: "computer" }],
      ["what-not-to-upload", photos_and_files_04],
    ] }],
  },
  {
    slug: "voice-mode",
    price: "Free",
    track: "individual",
    level: "regular",
    series: "more",
    title: "Talk It Through: Voice Mode",
    short: "Voice Mode",
    access: "free",
    device: "phone",
    tagline: "Have a spoken conversation with AI. When talking beats typing, how to practise an interview or a hard conversation out loud, and how to keep voice chats cheap and private.",
    result: "A practice routine for interviews and hard conversations, and safe voice habits",
    time: "About 5 minutes to read, plus the try-it tasks, in 3 short lessons, on any phone",
    modules: [{ title: "", lessons: [
      ["talk-to-ai", voice_mode_01],
      ["practise-out-loud", voice_mode_02],
      ["voice-safely", voice_mode_03],
    ] }],
  },
  {
    slug: "research-with-sources",
    price: "Free",
    track: "individual",
    level: "regular",
    series: "more",
    title: "Research with Sources",
    short: "Research",
    access: "free",
    device: "mixed",
    tagline: "Make AI search when facts change, get sources you can open and trust, brief a deep research report well and check the parts your decision depends on.",
    result: "Search and research prompts that give checkable sources, and a routine for checking a report",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons. Long reports are easier on a computer.",
    modules: [{ title: "", lessons: [
      ["memory-or-search", research_with_sources_01],
      ["sources-you-can-open", research_with_sources_02],
      ["deep-research", research_with_sources_03, { device: "computer" }],
      ["check-the-report-and-decide", research_with_sources_04],
    ] }],
  },
  {
    slug: "ai-agents",
    price: "Free",
    track: "individual",
    level: "regular",
    series: "more",
    title: "Hand Bigger Jobs to AI Agents",
    short: "AI Agents",
    access: "free",
    device: "computer",
    tagline: "AI agents take steps for you: opening websites, filling in tables, sorting files. Choose safe first jobs, write a clear handoff with limits, and stay in control.",
    result: "A safe-job test, a handoff template with stop points and a checking routine",
    time: "About 10 minutes to read, plus the try-it tasks, in 4 short lessons, best on a computer",
    modules: [{ title: "", lessons: [
      ["what-an-agent-is", ai_agents_01],
      ["good-first-jobs", ai_agents_02],
      ["write-a-clear-handoff", ai_agents_03],
      ["stay-in-control", ai_agents_04],
    ] }],
  },
];
