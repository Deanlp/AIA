# Original course content (reference only)

> [!warning] The site no longer reads this folder
> The lessons were refactored into two tracks in `site-content/` (see `site-content/README.md`). **Edit lessons there.** This folder is kept only as the source the new lessons were built from, and can be deleted once you're happy with the new tracks — it stays in git history either way.

## Folders

| Folder | Course | Access |
|---|---|---|
| `start-here/` | Start here: Teach AI your business (the masterclass as a mini-course) | Free with an account |
| `kickstart/` | AI Kickstart | Paid (access code) |
| `brain-assistants/` | Brain & Assistants Sprint | Paid |
| `automation/` | Automation Sprint | Paid |
| `agents/` | AI Agents Sprint | Paid |
| `toolkit/` | Learner Toolkit (the learner pack, online) | Anyone who has unlocked a paid business course |
| `everyday/` | AI for Everyday Life — the course for individuals | Paid (access code); Lesson 1 is a free preview |
| `everyday-resources/` | Cheat sheet, templates, glossary, FAQ, sources for individuals | Anyone who has unlocked AI for Everyday Life |

Each course belongs to one programme (`track` in `src/content.js`): business or individual. Every learner can see both; the toggle switches between them.

Optional front matter: `label: Lesson 4A` replaces "Lesson 8" in the lesson header and outline. `free: yes` makes a lesson a free preview: anyone can read it without logging in (nothing is saved), and learners in that programme can use it without an access code.

The order of lessons, the module headings and the course descriptions live in `src/content.js`. To add a lesson: create the file, then add one import line and one entry in `src/content.js`.

## Lesson format

~~~markdown
---
title: What AI is and is not
minutes: 15
summary: One sentence shown under the title and in the course outline.
---

Normal Markdown: ## headings, **bold**, *italic*, lists, tables, [links](https://example.com).

> [!tip] A callout box
> Types: tip, note, info, warning, danger, example, success.

```prompt
A prompt box with a Copy button.
```

- [ ] A tracked checklist item. Ticks are saved to the learner's account.
~~~

### Self-check quiz

Put a fenced block with the language `quiz`. Leave a blank line between questions.

```quiz
? The question
- A wrong option
+ The right option (starts with +)
- Another wrong option
> The explanation, shown after the learner checks their answers.
```

## Rules for writing lessons

- **Plain South African English.** Short sentences. Rand prices with the date checked.
- **Use the personas:** Sipho (plumber, Soweto), Thandi (bookkeeper, Durban), Marike (guesthouse, Stellenbosch), Lerato (online clothing shop, Gauteng). All fictional.
- **Every lesson ends with something to do** (a checklist) and, where it helps, a short quiz.
- **Legal content** always carries "Education, not legal advice" and "verify the section wording".
- **Changing checklists:** ticks are saved by position (first box, second box …). If you insert a box in the middle of a lesson that learners have already used, their later ticks shift by one. Add new boxes at the end where possible.
- **Tool details date quickly.** Anything about menus, plans or prices says "last checked" with a month.
