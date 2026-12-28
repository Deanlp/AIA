# Life withAI Academy — website

Life withAI Academy (LwAI): **free**, practical and safe AI courses for South African individuals. Anyone can read the course pages and the first lesson of every course without an account; a free account opens the other lessons, the Personal Toolbox and the Free Tools guides, saves progress and gives a completion record (see **Free lessons and the sign-in wall** below).

Small-business courses and the agency live on the MAI site. Every page's footer links to them; the addresses are in `src/sister-sites.json`.

- **Static pages:** plain HTML and CSS in `public/`. No build step, no framework, no external fonts, so it is fast on mobile data.
- **Learning area:** a Cloudflare Worker (`src/`) serves `/learn`, `/account` and `/api/*`.
- **Hosting:** its own Cloudflare Worker, named `aia`. Settings live in `wrangler.jsonc`.
- **Address:** https://aia.dean-lepere.workers.dev

## What's in it

| Path | What it is |
|---|---|
| `public/index.html` | Home: the free course list |
| `public/safe-ai.html` | Landing page for the free "Stay safe and spot fakes" lesson |
| `public/about.html` | About (host bio is a placeholder) |
| `public/privacy.html` | Privacy notice (**draft**) |
| `public/thanks.html`, `public/404.html` | Thank-you and not-found pages |
| `public/css/styles.css`, `public/css/learn.css`, `public/js/learn.js` | Styles and small learning-area scripts |
| `tools/site-chrome.py` | Rewrites the header, footer and link-preview tags on the static pages |
| `src/sister-sites.json` | Names and addresses of the small-business sites in the footer |
| `src/paths.js` | Recommended path between courses: what to do first and what to do next |
| `src/index.js` | Worker router, plus 301 redirects for retired pages (`MOVED`) |
| `src/account.js`, `src/learn.js`, `src/store.js`, `src/mail.js`, `src/views.js`, `src/markdown.js`, `src/content.js` | Accounts and password reset, courses and progress, storage (D1 or KV), email, page layout, lesson renderer, course catalogue |
| `site-content/` | Course lessons (Markdown). `site-content/smme/` is generated from `app/content/` by `tools/import-smme-courses.py` |
| `site-content/business/`, `site-content/advanced-workshop/` | The old business courses. **No longer served**; kept for the Skills site |
| `tools/make-share-images.py` | Draws the link-preview pictures for shared courses (`public/img/share/`) |
| `tools/build-content.py` | Checks lesson front matter, updates reading times, builds the `plain-text/` export |
| `wrangler.jsonc` | Worker settings: static pages, KV, optional D1, redirects |
| `/sitemap.xml` | Made by the Worker from the catalogue: public pages, every course page and the lessons open without an account. Those pages can be found on Google; everything else is `noindex` |

## Courses (`/learn`)

All free, in this order on the home page and dashboard (set in `ORDER` in `src/content.js`):

| Course | URL | Source |
|---|---|---|
| Start Here: AI Without the Fear | `/learn/ai-without-fear` | `site-content/courses/ai-without-fear/` |
| The Yes-Man Trap | `/learn/yes-man-trap` | `site-content/courses/yes-man-trap/` |
| Safe and Unsafe Uses of AI, Checking AI's Answers | `/learn/safe-and-unsafe`, `/learn/check-ai` | `site-content/courses/` |
| Stay Safe from AI Scams | `/learn/stay-safe` | `app/content/` → `site-content/smme/stay-safe/` |
| AI for Beginners | `/learn/beginner-ai` | `app/content/` → `site-content/smme/beginner-ai/` |
| The other short courses, then Get more out of AI | `/learn/<course>` | `site-content/courses/` |
| AI for Everyday Life | `/learn/personal` | `site-content/personal/` |
| AI Words in Plain English | `/learn/ai-words` | `app/content/` → `site-content/smme/ai-words/` |
| The Unofficial AI Periodic Table | `/learn/ai-periodic-table` | `app/content/` → `site-content/smme/ai-periodic-table/` |
| Personal Toolbox | `/learn/personal-toolbox` | `site-content/personal/toolbox/` |

Plus the short courses in `src/new-courses.js` (`site-content/courses/`). Five of them make up the **Get more out of AI** track for people who already use AI (`series: "more"`): Set Up AI to Work Your Way, Photos Screenshots and Files, Talk It Through: Voice Mode, Research with Sources, and Hand Bigger Jobs to AI Agents. They mention app features and free-plan limits "last checked December 2026"; recheck them every few months.

- **Levels:** every course shows **Beginner** or **Regular user** (`LEVELS` in `src/content.js`). Courses in `src/new-courses.js` set `level`; others are set in `COURSE_LEVEL`. The home page labels are typed into `public/index.html`, so change both.
- **Edit lessons** in `site-content/` (plain Markdown, works in Obsidian). Format and writing rules: `site-content/README.md`.
- **Before you push:** run `python3 tools/build-content.py`.
- **Old links still work:** `/personal`, `/everyday` and the old personal-course URLs go to their new place. The business pages (`/kickstart`, `/sprints`, `/coaching`, `/masterclass`) and business course URLs go to the Skills site.
- Ticks are saved by position. Adding a checklist item in the middle of a lesson shifts later ticks, so add new items at the end.

### Testing phase: sign in with email + tester code

- While the secret `PROMO_CODES` is set, learners sign in with their **email address and a tester code** instead of a password. Their progress is saved to their email address as usual.
- **Switch on:** Cloudflare → `aia` → **Settings** → **Variables and Secrets** → add a secret `PROMO_CODES`, e.g. `TESTER2026` or several separated by commas (`TESTER2026, FRIENDS`). Codes are not case sensitive.
- **Switch off:** delete the `PROMO_CODES` secret. The site goes back to email and password at once.
- New email address: after the code is accepted, the learner gives a first name and chooses their age group and ticks the privacy box, then lands on My learning. The code they used is saved on their account (`promo_code`).
- Existing learners keep their account and progress. They can sign in with email + code; their password still works when testing ends.
- Accounts made in the testing phase have no password. The account page asks them to set one, which they'll need once `PROMO_CODES` is removed (or they can use Forgot password).
- Sign-up and Forgot password redirect to the sign-in page while the testing phase is on.
- **Without email set up**, anyone with a tester code and a learner's email address can open that learner's account, so share codes only with testers.
- **With email set up** (see below), the right code doesn't sign anyone in by itself: it emails a sign-in link to the address typed. So the code decides who may join the test, and the link proves the address is theirs. A new address gets a link to a short "finish your account" form (first name, age group, privacy).

### Free lessons and the sign-in wall

- Signed out, anyone can open every course page, the **first lesson** of each course and any lesson marked `FREE` in the catalogue. The free safety guide (Lesson 4 of AI for Everyday Life, promoted at `/safe-ai`) is marked `FREE`.
- The reference sets (**Personal Toolbox** and **Free Tools List and Quick Guides**) need a free account for every page. Their overview pages stay open and show what's inside.
- Any other lesson shows a short "Create a free account to keep going" page with Create account and Log in buttons (Sign in with a tester code in the testing phase). After signing up or in, the learner lands on that lesson.
- The rule is `isOpenLesson` in `src/learn.js`; the `free` flag is set in `src/content.js`. To open another lesson to everyone, add `FREE` to it in the catalogue.
- Signed-out readers' ticks and quiz scores were never saved (not even in the browser), so nothing is lost.
- Sign-up asks for an age: 18 or older, or under 18 with a parent or guardian's agreement (POPIA section 35). Under-18 accounts are saved with `age_group: "under_18"` and `guardian_consent_at`, and never get marketing emails.

### Favourite courses

- Signed-in learners can star a course (on the course page and on each card in My learning). Starred courses show under **Your favourites** at the top of My learning. Saved in the learner's progress as `favourites` (course slug → date starred).

### Next-course suggestions

- Each course has a recommended path in `src/paths.js`: the home page section it belongs to, a course that's **good to do first** (a suggestion, never a lock) and up to three courses to do **next**, each with a one-line reason.
- Where learners see it: the course page ("Part of", or the Start here steps, then "Good to do first" and "Leads on to"); an **Up next** card on the completion record, on the course page once it's finished, and at the top of My learning when nothing is in progress; and a **Next course** link at the end of a course's last lesson.
- Courses the learner has finished are skipped. If every suggested course is finished, the first unfinished course in home page order is offered instead. Signed-out visitors see the same path without the skipping.
- No extra storage reads or writes: it uses the progress the page already loads.
- When you add a course, give it an entry in `PATHS`, and add it to one or two other courses' `next` lists so learners can reach it.
- **Start here** is the one way in for new learners: five short courses, numbered in order (`START_HERE` in `src/paths.js`). Their course pages say "Start here: course 2 of 5" and show the five as steps, ticked once finished. AI for Beginners (the daily version) and AI for Everyday Life (the deeper version) are both suggested after Start here.
- **My learning** groups courses under the home page section headings (`SECTIONS`), one compact row per course with its status, one button and a star for favourites. A section whose courses are all finished starts folded shut.
- **Look things up**: AI Words, the AI Periodic Table and the Personal Toolbox sit under their own heading inside Go further on the home page, and as their own group in My learning. AI Words and the Periodic Table still count as courses (they have records and progress); only the Toolbox is a reference.
- **Reference sets** (`reference: true`: the Personal Toolbox and Free Tools) are shown as resources, not lessons: no lesson numbers, progress, quizzes, "mark done", completion record or next-course links. Their `pages` field names the pages ("resources", "guides").
- The home page order of courses is `ORDER` in `src/content.js`. Keep it, `SECTIONS` and the home page in step.

### Sharing a finished course

- When a learner finishes every lesson in a course, the completion record (`/learn/<course>/record`) shows **Share your finished course**: WhatsApp, Facebook, LinkedIn and X buttons, **Copy link**, and **More apps** (the phone's own share menu, where the browser offers it). The course page also gets a **Share this course** button once it's finished.
- Each button shares a link to a public page, `/share/<course>`, that anyone can open without an account. It shows the course, what you leave with and a **Start this free course** button. WhatsApp and the other apps use its title, description and picture for the link preview.
- Only the course is shared by default. The learner can tick **Add my first name** to put their first name on the shared page (`/share/<course>?n=Thandi`). Never their email, scores or other account details. Names in a link are limited to two words of letters, and the page says it doesn't confirm who finished the course.
- Preview pictures (1200 × 630) are in `public/img/share/`, one per course plus `default.png` for a course without its own. After adding or renaming a course, or when the custom domain is set up (change `HOST` first), run `python3 tools/make-share-images.py` (needs Pillow).
- Code: `src/share.js`; the buttons' small script is in `public/js/learn.js`.

### Accounts, progress and password reset

- Sign up, log in, change password, download data and delete account are under `/account`. A password reset logs the learner out on every other device.
- Email is sent through [Resend](https://resend.com) once two settings are added (see **Switch on email** below). Until then everything keeps working without email: log in with a password (or tester code), and the forgotten-password page asks people to email you.
- With email on:
  - **Forgotten password** (`/account/forgot`) emails a reset link (one hour, single use).
  - **Email me a sign-in link** (under the log-in form, `/account/email-link`) signs in with no password (20 minutes, single use). For an address with no account yet, the link opens a short form that sets up a free account with no password.
  - **Confirm your email address**: an account made with a password gets a confirmation link (24 hours, single use). Learners can use the site straight away; the account page shows whether the address is confirmed and can send the link again. A sign-in link or a password reset also confirms the address.
  - If an account was made with a password and the address was never confirmed, and then someone signs in with an emailed link, the password is removed and every other device is signed out (someone else may have signed up with that address). The account page explains this and lets them set a new password.
- Every emailed link is a random token stored only as a hash, works once, and runs out. Opening the link shows a page with a button, and the link is only used when the button is pressed, so email scanners that open links can't use them up. Requests are limited (3 links an hour per address, 20 an hour per connection; 3 reset emails an hour per address).
- Accounts made before this have no confirmed/unconfirmed mark and are treated as before.

### Switch on email (Resend free plan)

The free plan allows 100 emails a day and 3,000 a month, on up to 3 of your own domains ([resend.com/pricing](https://resend.com/pricing), checked December 2026). You need a domain you own (for example a `.co.za`); a free `workers.dev` address can't send email.

1. Create a free account at resend.com.
2. **Domains → Add domain.** Use a subdomain such as `mail.yourdomain.co.za` (Resend recommends a subdomain). Resend shows a few DNS records (TXT and MX for SPF and DKIM). Add them where your domain's DNS is managed. If that's Cloudflare, set any CNAME records to **DNS only** (grey cloud). Wait until Resend says **Verified**.
3. **API Keys → Create API key** with **Sending access** only. Copy it.
4. Cloudflare → Workers & Pages → `aia` → **Settings** → **Variables and Secrets**:
   - add a **Secret** `RESEND_API_KEY` = the key
   - add a **Text** variable `MAIL_FROM` = `Life withAI Academy <hello@mail.yourdomain.co.za>` (any name before the @, on the verified domain)
5. Try it: on the log-in page, use **Email me a sign-in link** with your own address.

To try Resend before you have a domain: `MAIL_FROM` = `Life withAI Academy <onboarding@resend.dev>` sends only to the email address of your own Resend account, so it's good for one test and not for learners.

To switch email off again, delete `RESEND_API_KEY` (or `MAIL_FROM`).

### Where learner data lives

- **D1 (on since 11 December 2026).** Database `academy`, binding `DB`, set in `wrangler.jsonc`. The KV free plan allows only 1,000 writes a day, and every tick, quiz score and finished lesson is one write; D1's free plan allows 100,000. The table creates itself, and learners who signed up before D1 are copied from KV to D1 the first time they're used.
- **KV**: website form sign-ups, and learners from before D1 until they're copied over: the `academy-signups` namespace, under `user:<email>`, `session:<hash>`, `reset:<hash>`, `progress:<id>` and `rl:` (rate limits).

### Downloading learners (admin)

Add a secret `ADMIN_EMAILS` with your own email address, log in, and open **Account** → **Admin**. You get a CSV of learners (name, email, whether the email is confirmed, sign-up date, marketing consent, lessons done per course) and of any older website form sign-ups.

### Test locally

```
npx wrangler dev
```

Then open http://localhost:8787. To test the email features without sending email, put `DEV_MAIL="1"` in a `.dev.vars` file. Emails are then printed in the terminal instead of sent, and sign-in and reset links show on the page. This only works on localhost; never add `DEV_MAIL` in Cloudflare.

## Edit the header and footer

Run `python3 tools/site-chrome.py` after changing the menu (`NAV`), the footer, `CONTACT` or `src/sister-sites.json`. **When the custom domain is live, change `SITE_URL` in the script and in `src/views.js`, and run it again.**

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

### See who signed up

Use the admin page (`/account/admin`, see above) to download learners as a spreadsheet. Older website form sign-ups stay in KV until they expire after 90 days.

### Custom domain (later)

When you have the real brand and domain: **Workers & Pages** → `aia` → **Domains** → add a custom domain.

---

## Before going live — replace the placeholders

- [x] Brand name: **Life withAI Academy (LwAI)** (Dean renamed it from Life AI Academy, 2026-12-28)
- [x] Free for individuals; business courses moved to the Skills site (Dean, 2026-12-11)
- [ ] Contact email: `hello@example.com` in `src/views.js`, `tools/site-chrome.py` (then run it), `public/about.html` and `public/privacy.html`
- [ ] Privacy notice: Information Officer name, email provider, "last updated" date, retention for inactive accounts. **Have it checked by a POPIA practitioner.**
- [ ] About page: host bio (see the HTML comment)
- [ ] Email (password reset, sign-in links, confirm email): a domain verified in Resend, then `RESEND_API_KEY` and `MAIL_FROM`
- [x] D1 database for accounts and progress
- [ ] The facts in `research/everyday/16 Sources and Fact-Check List.md`, and fresh Cloudflare screenshots for the weekend website project
- [ ] Tool names, plans and Rand prices in lessons re-checked (marked "last checked November 2026")

## Honest rules

- No fake testimonials or "only 3 seats left" messages.
- Marketing emails go only to people who ticked the optional box. Every email has an unsubscribe link.
