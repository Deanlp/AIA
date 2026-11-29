# SMME AI Academy — website

Marketing site **and logged-in learning area** for the SMME AI Academy: practical, safe AI training for South African solopreneurs and small businesses.

- **Static site:** plain HTML and CSS in `public/`. There is no build step, no framework and no external fonts, so it is fast on mobile data.
- **Forms:** a small Cloudflare Worker script, `src/index.js`, stores masterclass sign-ups, "notify me" requests and coaching enquiries in Cloudflare KV.
- **Hosting:** its own Cloudflare Worker, named `aia`, in its own Cloudflare account. It is separate from any other site. Settings live in `wrangler.jsonc`.
- **Address:** https://aia.dean-lepere.workers.dev

Course content source (Dean's vault): `Personal/SMME AI Academy/`.

## What's in it

| Path | What it is |
|---|---|
| `public/index.html` | Home |
| `public/masterclass.html` | Free masterclass + registration form |
| `public/kickstart.html` | AI Kickstart (R790) + "notify me" form |
| `public/sprints.html` | Brain & Assistants, Automation and AI Agents sprints + "notify me" form |
| `public/coaching.html` | Coaching and services + enquiry form |
| `public/about.html` | About (host bio is a placeholder) |
| `public/privacy.html` | Privacy notice (**draft**) |
| `public/thanks.html` | Thank-you page after a form |
| `public/404.html` | Not-found page |
| `public/css/styles.css` | All styles |
| `src/index.js` | Worker router: form handler → KV (90-day retention); `/learn`, `/account`, `/api/progress`; everything else → static pages |
| `src/account.js`, `src/learn.js`, `src/store.js`, `src/views.js`, `src/markdown.js`, `src/content.js` | Learning area: accounts, courses, progress, storage, page layout, lesson renderer, course catalogue |
| `content/` | All course lessons (Markdown) |
| `research/` | Course research, plans and materials (source for the lessons) |
| `public/css/learn.css`, `public/js/learn.js` | Learning-area styles and small scripts (copy buttons, saved ticks, quizzes) |
| `wrangler.jsonc` | Worker settings: name, static pages folder, KV binding, workers.dev address |

## The learning area (`/learn`)

There are **two separate programmes**. At sign-up, each learner chooses one, and their account only ever shows that programme's courses:

- **AI for your business** (SMME courses below), and
- **AI for Everyday Life** — the course for individuals (R990), with its public page at `public/everyday.html`. Sign-up link: `/account/signup?track=individual`.

Someone who wants both uses a second account with a different email address.

Learners create a free account, then work through the courses online. Progress (lessons done, checklist ticks, quiz scores, Business Brain pages) saves to their account.

| Course | Folder | Lessons | Access |
|---|---|---|---|
| Start here: Teach AI your business | `content/start-here/` | 4 | Free with an account |
| AI Kickstart | `content/kickstart/` | 12 | Paid — access code |
| Brain & Assistants Sprint | `content/brain-assistants/` | 11 | Paid — access code |
| Automation Sprint | `content/automation/` | 11 | Paid — access code |
| AI Agents Sprint | `content/agents/` | 10 | Paid — access code |
| Learner Toolkit (the learner pack) | `content/toolkit/` | 8 | Anyone who unlocked a paid business course |
| **AI for Everyday Life** (individuals) | `content/everyday/` | 10 (Modules 1–9, with 8A/8B) | Paid — access code |
| Everyday AI Resources | `content/everyday-resources/` | 5 | Anyone who unlocked AI for Everyday Life |

- **Edit lessons** in `content/` (plain Markdown — works in Obsidian). Format and writing rules: `content/README.md`. Course order and descriptions: `src/content.js`.
- **Pages:** `/learn` dashboard · `/learn/<course>` outline · `/learn/<course>/<lesson>` · `/learn/<course>/record` completion record · `/account` (log out, change password, download data, delete account).
- **Source research and plans:** `research/` (copied from the vault, `Personal/SMME AI Academy/`). The individuals course source, including its build brief and internal fact-check list, is in `research/everyday/`; the lessons in `content/everyday/` were converted from it with the "Builder notes" removed.

### Access codes (switch on before launch)

While no codes are set, **every course is open** ("pre-launch preview" shows on the dashboard). To lock paid courses:

1. Cloudflare → **Workers & Pages** → `aia` → **Settings** → **Variables and Secrets** → **Add** → type **Secret**, name `ACCESS_CODES`.
2. Value, e.g. `KICK-JAN27=kickstart; SPRINT2-FEB27=brain-assistants; LIFE-JAN27=everyday; ALL-PILOT=all`. Course names: `kickstart`, `brain-assistants`, `automation`, `agents`, `everyday`, or `all`. A code only works inside the learner's own programme: `all` unlocks every paid course in *their* programme, never the other one.
3. Send the code in the booking confirmation. Learners enter it once on the course page. Change codes per cohort; old unlocks stay unlocked.

Secrets survive deploys (unlike dashboard bindings).

### Where learner data lives

In the same KV namespace (`academy-signups`), under separate prefixes: `user:<email>` (password stored as a PBKDF2 hash), `session:<hash>` (30 days), `progress:<id>`, `rl:` (rate limits). To use a separate namespace later, create one and bind it as `ACADEMY` in `wrangler.jsonc` — the code prefers it automatically (existing accounts would need moving).

**Limits to know:**
- **KV free plan: 1,000 writes a day.** Each tick, quiz, "mark done" and login is a write. Fine for a pilot; for several live cohorts, move to the Workers Paid plan (US$5/month) or D1.
- **No password-reset email yet.** Learners email you; you delete their `user:` key in KV and ask them to sign up again (progress is lost), or add an email provider and a reset flow.
- Ticks are saved by position. Adding a checklist item in the middle of a lesson shifts later ticks — add new items at the end.

### Test locally

```
npx wrangler dev
```

Then open http://localhost:8787/learn. Put `ACCESS_CODES="TEST=all"` in a `.dev.vars` file to test locked courses.

## Preview locally

Open `public/index.html` in a browser. The pages and links work. The forms only work once the site is deployed, because they need the Worker.

---

## GitHub repo

The code lives at **https://github.com/Deanlp/AIA**, branch `main`. The local folder is `Documents\Claude\Projects\smme-ai-academy-site`.

To publish changes:

```
git add .
git commit -m "Describe the change"
git push
```

## Cloudflare setup (done 2026-11-27)

- **Worker:** `aia`, connected to `Deanlp/AIA` with Workers Builds. Every push to `main` deploys automatically.
- **KV namespace:** `academy-signups` (data location: Standard). It is bound as `SIGNUPS` in `wrangler.jsonc`, **not** in the dashboard. A dashboard-only binding is replaced on the next deploy, so always change bindings in `wrangler.jsonc`.
- **Free address:** turned on by `"workers_dev": true`.
- **Test:** submit the masterclass form on the live site. You should land on the thank-you page, and a `masterclass:` entry should appear in KV.

### See who signed up

Go to **Storage & Databases** → **KV** → `academy-signups` → **KV Pairs**.
- Keys look like `masterclass:2026-11-27T10:15:00.000Z:<id>`.
- Each value holds the full form details.
- The key's metadata shows the email and whether the person opted in to marketing.

Records delete themselves after **90 days**. Before then, copy anyone who **opted in to marketing** into your email tool, and send masterclass joining links by hand.

### Custom domain (later)

When you have the real brand and domain: **Workers & Pages** → `aia` → **Domains** → add a custom domain.

---

## Before going live — replace the placeholders

- [ ] Brand name "SMME AI Academy" (all pages) — still a placeholder
- [ ] `hello@example.com` (footer on every page, about, privacy)
- [ ] Privacy notice: Information Officer name, email provider, "last updated" date. **Have it checked by a POPIA practitioner.**
- [ ] About page: host bio (see the HTML comment)
- [ ] Masterclass date (currently "to be announced")
- [ ] Sprint and coaching prices (currently "to be announced" / "on request")
- [ ] Kickstart payment or booking link, when dates are set
- [ ] Set the `ACCESS_CODES` secret so paid courses lock (add an `everyday` code before selling AI for Everyday Life)
- [ ] AI for Everyday Life: payment link (enrolment currently goes through the interest form), the facts in `research/everyday/16 Sources and Fact-Check List.md`, and fresh Cloudflare screenshots for Module 8B
- [ ] Decide retention for inactive learner accounts (privacy notice placeholder)
- [ ] Legal content in the lessons (POPIA s19/21/22/69/71/72, CPA, ECTA) reviewed by a POPIA practitioner
- [ ] Tool names, plans and Rand prices in lessons re-checked (marked "last checked November 2026")

## Honest-selling rules (from the course plan)

- No fake testimonials, countdown timers or "only 3 seats left" messages.
- Show the real normal price. Any masterclass discount must really end when it says.
- Marketing emails go only to people who ticked the optional box. Every email has an unsubscribe link.

## Possible next steps

- Add Cloudflare Turnstile to the forms if spam gets past the hidden trap field.
- Connect an email tool (e.g. Brevo or Mailchimp) to send the masterclass emails automatically.
- Add payment links (PayFast or Yoco) to the Kickstart page once dates are set.
