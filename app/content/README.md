# SMME AI Academy: course content pack

Five courses, 136 lessons, ready to load into the learning app. Every lesson follows the same template, so the app's lesson player works for all of them.

| Course | id | Level | Weeks | Lessons | Needs first |
|---|---|---|---|---|---|
| AI for Beginners: Learn AI in the Queue | beginner-ai | Beginner | 6 | 48 | none |
| AI Words in Plain English | ai-words | Beginner | 3 | 24 | none |
| AI for Your Small Business | ai-small-business | Beginner to intermediate | 3 | 24 | beginner-ai |
| Stay Safe from AI Scams | stay-safe | Beginner | 2 | 16 | none |
| The Unofficial AI Periodic Table | ai-periodic-table | Intermediate | 3 | 24 | beginner-ai, ai-words |

## Files

- `catalogue.json`: the course list (id, title, level, audience, description, prerequisites, counts, file path). Build the course picker from this.
- `courses/<id>.json`: one file per course. **This is the source of truth.**
- `lessons/<course-id>/<lesson-id>.md`: the same lessons as Markdown with front matter, in case the build prefers one file per lesson. They're generated from the JSON; if you edit content, edit the JSON.

## Course JSON shape

```
course: id, title, level, audience, description, prerequisites[], weeks[]
  (ai-periodic-table also has: credit, elements[] with symbol, name, row, family)
week: week, theme, intro, badge {id, name, line}, lessons[8]
lesson: id, title, minutes (3 to 5), outcome, hook, teach[2 to 4], check, try, recap, task? (true on lesson 8), element? (periodic table only)
check: q, options[2 to 4], correct (0-based index), why {"<wrong index>": "one kind sentence"}
```

## How the player uses a lesson

Screens in order: Hook → each Teach → Check (select, then a Check button; wrong answers show “Not quite” + the why, and the right answer) → Try it (with a Skip option) → Recap. Lesson 8 of each week is a real task (`task: true`): show the teach screens as “Step 1 of 3”. Finishing all 8 lessons of a week earns that week's `badge`. Each lesson's check question goes into the spaced-review warm-up (1, 3, 7, 14, 30 days; a wrong answer resets to 1 day).

## Content rules already applied (keep them when editing)

- Hook at most 40 words, each Teach screen at most 60 words, one idea per screen.
- Every wrong option has a "why". South African English, rand amounts, local examples.
- Money, tax and legal lessons say AI isn't an adviser and point to a qualified person.
- No lesson asks learners to paste ID numbers, bank details or OTPs into AI.

## Before publishing: check these

- **Menu paths and app features** change often. Recheck any lesson that names where something sits in an app, such as WhatsApp Business quick replies (ai-small-business w1-l2), Meta AI in WhatsApp (beginner-ai w1-l2) and memory settings (ai-words w2-l3).
- **Periodic table:** inspired by the AI periodic table framework explained by Martin Keen (IBM Technology). Credit it as unofficial, and draw your own table graphic rather than copying IBM's. The row and family placement in `elements[]` is our simplified version; confirm it against the original video if you want it to match exactly.
- **Stay Safe** (w2-l5): keep the advice to contact the bank's fraud line and the police general. Add specific reporting numbers only after checking them with official sources.

## Design tokens (current palette: black, grey, navy, chocolate)

```css
:root,[data-theme="light"]{--surface-100:#f7f5f2; --surface-200:#ffffff; --surface-300:#ecebe8; --line:#dcd9d4; --control:#8a8580; --ink:#1a1a1a; --ink-muted:#5c5a57; --brand:#1f3a5f; --on-brand:#ffffff; --brand-tint:#e6ecf3; --link:#1f3a5f; --accent:#2e6b47; --accent-ink:#2e6b47; --on-accent:#ffffff; --accent-tint:#e5efe8; --progress:#1f3a5f; --highlight:#6b4226; --on-highlight:#ffffff; --highlight-tint:#f3ebe4; --danger:#a3311f; --danger-tint:#f8e6e2; --focus:#1a1a1a; --press:#d6d2cc; --shadow-press:0 4px 0 #d6d2cc; --shadow-card:0 1px 3px rgba(20,20,20,.08);}
[data-theme="dark"]{--surface-100:#121417; --surface-200:#1b1e22; --surface-300:#262a2f; --line:#33383e; --control:#7d838a; --ink:#f2f2f0; --ink-muted:#a9adb2; --brand:#8fb0d9; --on-brand:#0f1a2a; --brand-tint:#1d2a3b; --link:#8fb0d9; --accent:#7fc39a; --accent-ink:#7fc39a; --on-accent:#10241a; --accent-tint:#1d2e24; --progress:#8fb0d9; --highlight:#c79a72; --on-highlight:#1a120c; --highlight-tint:#2e231b; --danger:#f08f80; --danger-tint:#3a201c; --focus:#f2f2f0; --press:#050607; --shadow-press:0 4px 0 #050607; --shadow-card:0 1px 3px rgba(0,0,0,.4);}
```

Roles: navy `brand` is the one primary button per screen and `link` is for text links; chocolate `highlight` is for rewards only, with white text; muted green `accent` is for correct answers only; `progress` is for progress bars. Fonts: Fredoka (titles) and Nunito (body), self-hosted.
