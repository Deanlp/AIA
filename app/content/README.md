# Lesson a Day: course content pack

Eight courses, 131 lessons, ready to load into the learning app. Every lesson follows the same template, so the app's lesson player works for all of them.

| Course | id | Level | Weeks | Lessons | Needs first |
|---|---|---|---|---|---|
| AI Basics | beginner-ai | Beginner | 2 | 19 | none |
| AI for Everyday Life | everyday-ai | Beginner | 4 | 35 | beginner-ai |
| Stay Safe from AI Scams | stay-safe | Beginner | 2 | 17 | none |
| AI Words in Plain English | ai-words | Beginner | 3 | 24 | none |
| AI at Work: Start Safely | ai-at-work | Beginner | 1 | 4 | none |
| Test a Side Hustle with AI | side-hustle | Beginner | 1 | 4 | none |
| AI for Your Small Business | ai-small-business | Beginner to intermediate | 3 | 24 | beginner-ai |
| WhatsApp Business for Small Sellers | whatsapp-business | Beginner | 1 | 4 | none |

## Master this: in-depth topics

A topic in `masters/<id>.json` takes one skill further, in four steps that take more and more help away: See it done, Do it with help, Fix a bad answer, On your own. The last step ends in a check of four questions and earns the topic's badge.

```
topic: id (= file name), title, promise, courseId, week, lessons[] (their recap cards lead here; each lesson leads to one topic),
       bestAfter[] (lessons to do first), offerAfter (the lesson that offers it), checkedOn (YYYY-MM-DD), sources[], badge {id: master-<id>, name, line}, steps[4]
step: id (master-<id>-<n>), title, summary, minutes (1 to 15), screens[], final? {pass, questions[]} (step 4 only)
screens, by kind:
  build    heading, askLabel, ask, replyLabel, turns[2+] {add?, answer, note, next?, good?}: an answer that gets better
  check    heading, text?, replyLabel?, answer?, q, options, correct, why, tip? (shown after answering)
  prompts  heading, text, fillHeading, fillText, jobs[2+] {name, prompt with [gaps]}
  ticks    heading, text, items[], all, some
  task     heading, text, hint, items[]
```

Every text is at most 60 words, and the quiz rules below hold for each topic as they do for a course. Badge lines say what the learner did, not what they know, because the app can't see their work. Facts go stale: put the page each fact came from in `sources` and the day someone checked it in `checkedOn`. The build prints a reminder, without failing, once that is more than 180 days ago.

## Files

- `catalogue.json`: the course list (id, title, level, audience, description, prerequisites, counts, file path). Build the course picker from this.
- `courses/<id>.json`: one file per course. **This is the source of truth.**
- `lessons/<course-id>/<lesson-id>.md`: the same lessons as Markdown with front matter, in case the build prefers one file per lesson. They cover only some courses and can be behind the JSON; if you edit content, edit the JSON.

## Course JSON shape

```
course: id, title, level, audience, description, prerequisites[], fastTrack? (true: learners can skip what they know), weeks[]
week: week, theme, intro, badge {id, name, line}, lessons[4 to 10]
lesson: id, title, minutes (reading time, 2 for a normal lesson), outcome, hook, teach[2 to 4], check, try, recap, task? (true on real tasks), readInFull? (never on a fast track card)
check: q, options[2 to 4], correct (0-based index), why {"<wrong index>": "one kind sentence"}
```

## How the player uses a lesson

Screens in order: Hook → each Teach → Check (select, then a Check button; wrong answers show “Not quite” + the why, and the right answer) → Try it (with a Skip option) → Recap. The last lesson of most weeks is a real task (`task: true`): show the teach screens as “Step 1 of 3”. Finishing every lesson of a week earns that week's `badge`. Each lesson's check question goes into the spaced-review warm-up (1, 3, 7, 14, 30 days; a wrong answer resets to 1 day).

## The fast track

In a course with `fastTrack: true`, every lesson gets a card with its `title`, its `recap` and "Can you already do this?" with its `outcome`. So write an outcome as something the learner can do ("Write a clear first request to an AI tool"), with no full stop, and a recap that makes sense to someone who hasn't read the lesson. A real task's card leaves out the recap. Mark a lesson `readInFull: true` when it protects people: it gets no card, and waits on the learner's list. Today that's "What never to share" and "When AI gets it wrong" in AI Basics.

## Content rules already applied (keep them when editing)

- Hook at most 40 words, each Teach screen at most 60 words, one idea per screen.
- The right answer never stands out by its length (see `content-pipeline/fairness.ts`), and wrong answers are things people really do.
- Every wrong option has a "why". It never mentions a letter, because the app mixes the order of the options. South African English, rand amounts, local examples.
- Money, tax and legal lessons say AI isn't an adviser and point to a qualified person.
- No lesson asks learners to paste ID numbers, bank details or OTPs into AI.

## Before publishing: check these

- **Menu paths and app features** change often. Recheck any lesson that names where something sits in an app, such as WhatsApp Business quick replies (ai-small-business w1-l2), Meta AI in WhatsApp (beginner-ai w1-l2), where to save instructions (beginner-ai w2-about-you, checked on 27 December 2026) and memory settings (ai-words w2-l3).
- **Consumer law**: recheck the six-month return rule and the note on private sales in "Before you buy something big" (everyday-ai w4-buy-big, checked on 27 December 2026).
- **Stay Safe** (w2-l5): keep the advice to contact the bank's fraud line and the police general. Add specific reporting numbers only after checking them with official sources.

## Design tokens (current palette: black, grey, navy, chocolate)

```css
:root,[data-theme="light"]{--surface-100:#f7f5f2; --surface-200:#ffffff; --surface-300:#ecebe8; --line:#dcd9d4; --control:#8a8580; --ink:#1a1a1a; --ink-muted:#5c5a57; --brand:#1f3a5f; --on-brand:#ffffff; --brand-tint:#e6ecf3; --link:#1f3a5f; --accent:#2e6b47; --accent-ink:#2e6b47; --on-accent:#ffffff; --accent-tint:#e5efe8; --progress:#1f3a5f; --highlight:#6b4226; --on-highlight:#ffffff; --highlight-tint:#f3ebe4; --danger:#a3311f; --danger-tint:#f8e6e2; --focus:#1a1a1a; --press:#d6d2cc; --shadow-press:0 4px 0 #d6d2cc; --shadow-card:0 1px 3px rgba(20,20,20,.08);}
[data-theme="dark"]{--surface-100:#121417; --surface-200:#1b1e22; --surface-300:#262a2f; --line:#33383e; --control:#7d838a; --ink:#f2f2f0; --ink-muted:#a9adb2; --brand:#8fb0d9; --on-brand:#0f1a2a; --brand-tint:#1d2a3b; --link:#8fb0d9; --accent:#7fc39a; --accent-ink:#7fc39a; --on-accent:#10241a; --accent-tint:#1d2e24; --progress:#8fb0d9; --highlight:#c79a72; --on-highlight:#1a120c; --highlight-tint:#2e231b; --danger:#f08f80; --danger-tint:#3a201c; --focus:#f2f2f0; --press:#050607; --shadow-press:0 4px 0 #050607; --shadow-card:0 1px 3px rgba(0,0,0,.4);}
```

Roles: navy `brand` is the one primary button per screen and `link` is for text links; chocolate `highlight` is for rewards only, with white text; muted green `accent` is for correct answers only; `progress` is for progress bars. Fonts: Fredoka (titles) and Nunito (body), self-hosted.
