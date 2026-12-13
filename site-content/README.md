# Site content — the single source of truth

Every lesson on the site is one Markdown file in this folder. Edit a file, commit and push: the site updates on the next deploy. Works in Obsidian.

Every course is free and open to individuals. The home page and the dashboard list the courses in the order set in `ORDER` in `src/content.js`, starting with **Start Here: AI Without the Fear**.

## Structure

```
site-content/
├── courses/                          Short courses (one folder per course, listed in src/new-courses.js)
│   ├── ai-without-fear/              /learn/ai-without-fear   Start Here: AI Without the Fear
│   ├── yes-man-trap/                 /learn/yes-man-trap      The Yes-Man Trap
│   ├── safe-and-unsafe/ check-ai/ write-like-you/ small-data/ helping-family/
│   ├── job-seekers/ money-and-rights/ studying/ home-language/
│   ├── side-hustle/ whatsapp-business/ free-tools/
│   └── ai-your-way/ photos-and-files/ voice-mode/ research-with-sources/ ai-agents/
│                                     The "Get more out of AI" track (series: "more")
├── personal/                         AI for Everyday Life (/learn/personal)
│   ├── 01-how-ai-works.md … 07-your-30-day-habit-plan.md
│   ├── bonus-project-build-a-website.md   Optional weekend project (doesn't count towards completion)
│   └── toolbox/                      Personal Toolbox (/learn/personal-toolbox)
├── smme/                             GENERATED from app/content/, don't edit here
│   ├── beginner-ai/                  /learn/beginner-ai        AI for Beginners
│   ├── stay-safe/                    /learn/stay-safe          Stay Safe from AI Scams
│   ├── ai-words/                     /learn/ai-words           AI Words in Plain English
│   └── ai-periodic-table/            /learn/ai-periodic-table  The Unofficial AI Periodic Table
├── business/                         Old business courses. No longer served; kept for the Skills site
└── advanced-workshop/                Archive. No longer served
```

**Courses in `smme/`** come from the course pack in `app/content/` (the JSON files are the source of truth). To change one, edit the JSON and run:

```
python3 tools/import-smme-courses.py
python3 tools/build-content.py --check
```

That rewrites `site-content/smme/` and `src/smme-courses.js`. The first lesson of each course can be read without an account; the rest needs a free account.

Course order, module headings, free previews and descriptions live in `src/content.js`. To add a lesson: create the file, then add one import line and one entry there.

## Front matter (required on every file)

```yaml
---
title: "Lesson Title"
track: "personal"          # or "business"
stage: "core"              # core, bonus, toolbox, foundation, assistants, automation, advanced-workshop
order: 1
reading_time: "6 min"      # set automatically by tools/build-content.py
summary: "One-sentence plain-English takeaway of what the learner will achieve."
---
```

Free previews and labels ("Weekend project") are set in `src/content.js`, not in front matter.

## Build step

```
python3 tools/build-content.py
```

- Checks every file's front matter.
- Recalculates `reading_time` from the word count (about 200 words a minute).
- Regenerates `plain-text/` (one `.txt` per lesson plus a "complete course" file per track). `plain-text/` is git-ignored — **never edit it by hand**.

`python3 tools/build-content.py --check` only reports problems (exit code 1 if any) — use it before you push.

## Lesson format

Normal Markdown: `## headings`, **bold**, *italic*, lists, tables, [links](https://example.com).

```markdown
> [!tip] A callout box
> Types: tip, note, info, warning, danger, example, success.
```

````markdown
```prompt
A prompt box with a Copy button.
```

- [ ] A tracked checklist item. Ticks are saved to the learner's account.

```quiz
? The question
- A wrong option
+ The right option (starts with +)
> The explanation, shown after the learner checks their answers.
```
````

Links between lessons use `/learn/<course>/<lesson>`, e.g. `/learn/personal-toolbox/prompt-cheat-sheet`. The lesson slug is the file name without the number prefix.

## Writing rules

- **Plain South African English.** Short sentences. Rand prices with the date checked.
- **Why before how.** When you introduce a technical idea, say why it matters in real life or business first.
- **Value before warnings (AI for Everyday Life).** Practical wins in Lessons 1–3; deep safety, hallucinations and sycophancy in Lessons 4–5. Lessons 1–3 still carry a one-line "never type these" reminder.
- **Personas:** Sipho (plumber, Soweto), Thandi (bookkeeper, Durban), Marike (guesthouse, Stellenbosch), Lerato (online clothing shop, Gauteng); Nomsa, Johan, Ayesha (receptionist at a medical practice, Cape Town) and Thabo in the courses for individuals. All fictional.
- **Every lesson ends with something to do** (a checklist) and, where it helps, a short quiz.
- **Legal content** always carries "Education, not legal advice" and "verify the section wording".
- **Changing checklists:** ticks are saved by position. Inserting a box in the middle of a lesson shifts learners' later ticks — add new boxes at the end.
- **Tool details date quickly.** Anything about menus, plans or prices says "last checked" with a month.

## Where the lessons came from

Built from the original `content/` lessons and `research/` notes. Each merged lesson keeps the source's prompts, steps and examples. Mapping:

| New lesson | Source |
|---|---|
| personal/01 | everyday/01 + start-here/01 |
| personal/02 | everyday/03 + start-here/02 |
| personal/03 | everyday/06 |
| personal/04 | everyday/02 + everyday/05 + start-here/04 + safety-guide/01 |
| personal/05 | everyday/04 |
| personal/06 | everyday/07 + start-here/03 |
| personal/07 | everyday/10 |
| personal/bonus | everyday/08 + everyday/09 (condensed) |
| personal/toolbox | everyday-resources/01–05 |
| business/foundation/01–06 | kickstart/01+04+11 · 02+05+06 · 03+07+08 · 09 (+ Sipho demo assets) · 10 · 12 |
| business/assistants/01–06 | brain-assistants/01+02+09 · 03+04 · 05+06 · 07 · 08 · 10+11 |
| business/automation/01–05 | automation/01+02+04 · 03+07 · 05+06 · 08 · 09+10+11 |
| business/toolbox | toolkit/03 · 02 · 04+05 · 01+06+07+08 |
| advanced-workshop/agents | agents/01–10 (unchanged apart from links) |

Old `/learn/...` URLs redirect to the new lessons (see `COURSE_ALIASES` and `LESSON_ALIASES` in `src/content.js`).
