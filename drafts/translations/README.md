# Translation drafts (not on the site)

AI-drafted translations of **Start Here: AI Without the Fear** (6 lessons) in:

- `af/`: Afrikaans
- `zu/`: isiZulu
- `xh/`: isiXhosa

**These are unchecked drafts.** A first-language speaker must read and correct each one before it goes on the site. isiZulu and isiXhosa drafts need the closest check, since AI translation into these languages is weaker.

They sit outside `site-content/`, so the site doesn't build or show them. Once a language is checked:

1. Move its folder to `site-content/courses/ai-without-fear-<lang>/`.
2. Add a course entry in `src/new-courses.js` (copy the `ai-without-fear` entry, translate title, tagline, result and time).
3. Link it from the Start Here course page and the home page.

Each file keeps the same structure as the English lesson (front matter, headings, prompt and quiz blocks), so the quiz and checklist markup works unchanged. Course links still point to the English courses.

Stay Safe from AI Scams is not translated yet. Check these Start Here drafts first, so any wording fixes carry over before the longer course is done.
