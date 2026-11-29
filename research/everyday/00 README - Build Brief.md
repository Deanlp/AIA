---
type: reference
author: ai
reviewed: false
status: draft
created: 2026-11-29
summary: Handoff brief for the agent that builds the website for "AI for Everyday Life", the SMME AI Academy course for private individuals who are new to AI. Lists every page, the page structure, the design and tone rules, the facts to re-check, and Dean's open decisions.
tags: [ai, training, individuals, course, website, handoff]
---

# AI for Everyday Life — Build Brief (read this first)

**Part of** → [[00 SMME AI Academy - Overview]] (a new course line: individuals, not businesses)
**Derived from** → [[05 Business Brain]] (the "second brain" module is the personal version of the Business Brain)
**Derived from** → [[09 Website]] (Module 8 teaches the same GitHub + Cloudflare route that Dean used for the academy site)
**Depends on** → [[16 Sources and Fact-Check List]]

> [!info] Working title
> "AI for Everyday Life" is a placeholder. The brand name of the academy is also still open (see the overview).

## What this folder is

This folder holds the full content for a beginner AI course for private individuals in South Africa. Each file is one web page or one downloadable resource. A second agent uses these files to build the course pages on a website.

The content is written for the learner. Each page also has a **Builder notes** section at the end. That section is for the build agent only. Do not publish it.

## Who the course is for

Adults in South Africa who have tried AI a few times, or not at all, and want to use it safely and well in their personal lives. No technical background is assumed.

Evidence that the audience exists:

- A Google/Ipsos survey (online adults, Sep–Oct 2025, n = 1,000) found that 70% of South African adults have used an AI chatbot.
- Microsoft's AI Diffusion report put working-age generative AI use at 23.1% in Q1 2026.
- The two numbers measure different things. The gap is the market: many people have *tried* AI, far fewer use it *well*.
- Adults over 45 are less likely to see AI as useful, and more than half of them do not use it at all (OECD–Cisco).

### Running personas (use them in examples, images and quizzes)

| Persona | Who | What they want from AI |
|---|---|---|
| **Nomsa** | 62, retired teacher, Mamelodi | Write down her family history; stay safe from scams; help grandchildren with homework |
| **Ayesha** | 24, junior admin clerk, Cape Town; studies part-time | A better CV, study help, and a small website for her baking side-hustle |
| **Johan** | 45, shift supervisor, Bloemfontein; two children | Household budget, school admin, plain-language help with forms and letters |
| **Thabo** | 33, photographer, Durban | A portfolio website and help writing about his work |

## The course at a glance

| # | File | Page title | Learner time |
|---|---|---|---|
| — | [[01 Course Overview]] | Course landing page | — |
| 1 | [[02 Module 1 - Meet AI]] | Meet AI: what it is and what it is not | 30 min |
| 2 | [[03 Module 2 - Stay Safe]] | Stay safe: privacy, scams and deepfakes | 40 min |
| 3 | [[04 Module 3 - Ask Well]] | Ask well: how to get useful answers | 45 min |
| 4 | [[05 Module 4 - The Yes-Man Hurdle]] | The yes-man hurdle: when AI just agrees with you | 45 min |
| 5 | [[06 Module 5 - Check Before You Trust]] | Check before you trust | 35 min |
| 6 | [[07 Module 6 - AI in Everyday Life]] | AI in everyday life | 50 min |
| 7 | [[08 Module 7 - Your Second Brain]] | Your second brain: context that grows over time | 60 min |
| 8A | [[09 Module 8A - Plan and Build Your Website]] | Build your own website, part A: plan and build | 60–90 min |
| 8B | [[10 Module 8B - Publish with GitHub and Cloudflare]] | Build your own website, part B: publish it | 60–90 min |
| 9 | [[11 Module 9 - Your 30-Day Plan]] | Your 30-day plan | 25 min |

Resources (downloadable or as pages):

- [[12 Prompt Cheat Sheet]] — one printable page.
- [[13 Templates - About Me and Second Brain Starter]] — the templates used in Module 7.
- [[14 Glossary]]
- [[15 FAQ]]
- [[16 Sources and Fact-Check List]] — internal; do not publish as-is.
- [[17 Public Sources Page]] — the public version; safe to publish.

Total learner time: about 8–10 hours, self-paced. The website module (8A + 8B) is about a third of that.

### Learning path

```mermaid
flowchart LR
  M1[1 Meet AI] --> M2[2 Stay safe] --> M3[3 Ask well]
  M3 --> M4[4 Yes-man hurdle] --> M5[5 Check before you trust]
  M5 --> M6[6 Everyday life] --> M7[7 Second brain]
  M7 --> M8A[8A Plan and build site] --> M8B[8B Publish site]
  M8B --> M9[9 30-day plan]
  M7 -. "About me" page feeds the website copy .-> M8A
```

Modules 1–5 are the foundation. Learners do them in order. Modules 6–8 can be done in any order after Module 5. Module 8 uses the "About me" page from Module 7, so recommend 7 before 8.

## Page structure (use the same structure for every module page)

1. **Hero** — module number, title, one-line promise, time estimate.
2. **You will be able to** — 3–5 outcomes.
3. **Meet the persona** — a two-to-three sentence story box.
4. **Lesson sections** — the body. Keep each section short. Use callout boxes where the source uses `> [!tip]`, `> [!warning]` or `> [!example]`.
5. **Try it now** — the hands-on exercise. Prompts are in code blocks. Give each code block a **Copy** button.
6. **Check yourself** — the quiz. Build it as an interactive quiz (one question at a time, answer revealed with an explanation). Answers are in the source.
7. **Key takeaways** — 3–5 bullets.
8. **Next module** link.

## Design and tone rules

- **Phone first.** Most learners will read on a phone, often on mobile data. Keep pages light: no autoplay video, no heavy images, no external fonts. Match the existing academy site's approach (plain HTML and CSS, no build step).
- **Plain South African English.** Short sentences. Explain every technical word the first time, and link it to the glossary.
- **Model-agnostic.** The course teaches skills that work in ChatGPT, Claude, Gemini or Copilot. Screenshots may show one tool, but the text must not depend on it.
- **Rand first.** Show prices in rand, with the US dollar price and the exchange-rate date. Use the date in [[16 Sources and Fact-Check List]].
- **Calm, not scary.** The safety content is serious, but the tone is practical. No fear-selling.
- **Honest selling.** No fake testimonials, no fake countdowns, no invented learner numbers. This matches the academy site's rules.
- **Accessibility.** Meet WCAG 2.1 AA: contrast, alt text, keyboard navigation, visible focus, headings in order.
- **Disclaimer in the footer of every page:** "This course is general education. It is not legal, financial, medical or tax advice."

## What the build agent must not do

- Do not publish the **Builder notes** sections or file 16.
- Do not change facts, numbers or safety advice. If something looks wrong, flag it to Dean.
- Do not add tracking, ads or third-party chat widgets.
- Do not put any personal information from learners in URLs.

## Facts to re-check before launch

Several facts change often: AI plan prices, free-plan limits, Cloudflare dashboard steps, and domain prices. [[16 Sources and Fact-Check List]] lists each one with its source and the date it was checked (29 Nov 2026).

## Open decisions for Dean

1. **Course name and brand.** "AI for Everyday Life" is a placeholder.
2. **Where it lives.** A new section on the existing academy site (for example `/everyday-ai/`), or a separate site? Assumption: a new section on the existing site, because the brand and the form handling already exist.
3. **Format.** ✅ **Price decided (Dean, 2026-11-29): R990 for the entire course.** Still open: whether any module is a free preview, and whether live sessions are included. Assumption until Dean decides: self-paced only, no free modules.
4. **Login.** Does the paid course need a login? A login adds a lot of build work. A simple option is to email a private link after payment. Risk: links get shared.
5. **Website module scope.** It assumes a laptop or desktop. Phone-only learners can follow Module 8A partly but cannot do 8B. Decide whether to say "laptop needed" on the landing page (recommended).
6. **Certificate.** Attendance certificate only, or none? There is no accreditation.
7. **POPIA review.** Module 2 includes privacy content. Ask an attorney to review it once, as for the SMME courses.
8. **Age.** Recommend 18+ in the terms. Minors bring extra consent rules.

## Relationships

- **Part of** → [[00 SMME AI Academy - Overview]]
- **Analogous to** → [[05 Business Brain]] (Module 7 is its personal version)
- **Derived from** → [[09 Website]] (the publish route in Module 8B)
- **Followed by** → [[01 Course Overview]]
