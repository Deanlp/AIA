# BetterGetter: learning app (v1)

BetterGetter was called SMME AI Academy until December 2026.

A mobile-first Progressive Web App (PWA) for the BetterGetter courses (the SMME AI Academy course pack): 7 courses, 124 lessons. Learners use it in 10–20 minute sessions made of 3–5 minute lessons, often on mid-range Android phones and paid mobile data.

This folder is **separate from the live Life AI Academy website** (`../public`, `../src`, `../wrangler.jsonc`). Nothing here changes or deploys the live site.

## Run it

```bash
cd app
npm install
npm run dev            # http://localhost:5173 (no service worker in dev)
```

Production build and preview (service worker and offline mode work here):

```bash
npm run build && npm run preview   # http://localhost:4173
```

Checks:

```bash
npm run lint
npm run typecheck
npm test                 # unit: scheduler, progress store, parser/validator, build-fail, resume, metrics
npm run test:e2e         # Playwright against the production build
npm run validate:content # lesson rules only, without a build
```

Hidden dev pages: `/dev/components` (all 8 components, light/dark toggle) and `/dev/metrics` (local metrics, plus "Jump 25 hours" to test resume rules).

## Stack

The stack is Vite + React + TypeScript (strict), with `vite-plugin-pwa` (injectManifest, `src/sw.ts`) and Dexie (IndexedDB). It uses plain CSS and CSS Modules on top of `src/styles/tokens.css`, with no UI framework. Icons are `lucide-react`. Fredoka and Nunito are self-hosted as variable woff2 files in `public/fonts/`, about 69 KB together, and nothing is loaded from Google.

| Path | What it is |
|---|---|
| `content/catalogue.json`, `content/courses/*.json` | The course pack: **source of truth** (7 courses, 124 lessons). `content/lessons/` holds the same lessons as Markdown, for reading only. |
| `content-pipeline/` | Loader, validator and the Vite plugin that turns the pack into `virtual:course-index` + `/lessons/<course>/week-N.json` |
| `src/components/` | Button, ProgressBar, WeeklyThemeBanner, LessonCard, QuizOption, AchievementCard, CelebrationToast, PermissionPrompt (+ Sheet, Screen, BottomNav) |
| `src/screens/` | Welcome, Onboarding, Journey, Learn, Session, Rewards, Me, Privacy, dev pages |
| `src/lib/` | `progressStore.ts` (the `ProgressStore` interface + Dexie implementation), `scheduler.ts`, `sessionPlan.ts`, `badges.ts`, `metrics.ts`, `offline.ts`, `notifications.ts`, `share.ts` |
| `src/config.ts` | WhatsApp community URL, rating URL, referral path, feature flags |
| `e2e/` | Playwright: guest flow, resume (<24h and >24h), Stop here, toast queue, permission order, rating timing, axe (both themes), 48px targets, reduced motion, Fast 3G load, offline week, Delete everything |

## Design

The design follows the **BetterGetter design system** (formerly the SMME AI Academy design system): a shelf of books in a dark gallery.

- **Logo.** The name is spelled on a shelf of twelve books, one letter per spine, in the cover colours and Newsreader (`public/brand/bettergetter-logo.svg`). The app and browser-tab icon is the navy B and red G books on an apricot tile (`public/icons/`). The maskable and Apple touch icons are full-bleed versions with the books inside the safe zone.

- **Home is "Your shelf".** It has an aubergine-black background, and each course is a book with its own original geometric cover and a spine. The books turn slightly as you scroll (a scroll-driven CSS animation that stays still under reduced motion), and a tick rail on the left shows which book is in view.
- **Course rooms.** Each course opens into a full-height room in its cover colours: apricot and navy, charcoal and off-white, olive gold and dark olive, burgundy and pink, terracotta and navy.
- **Paper cards.** Lessons, quiz options, sheets and forms sit on warm paper, so the right and wrong answer colours always read against the same background.
- **Type:** Newsreader for anything you read, Instrument Sans for anything you operate. Both are self-hosted woff2 files.
- **Controls:** buttons are pill-shaped, the progress inside a lesson shows as tick marks, motion is slow and eased with no bounce, and rewards are chocolate with white text.
- **Tokens.** `src/styles/tokens.css` holds the design system's tokens unchanged (layer 1). On top of that, a semantic layer maps them onto each room and onto `.paper`, so the components stay the same.

There is no dark mode: each room has fixed colours, and the theme setting was removed from Me.

## Add or edit lessons

1. Edit `content/courses/<course>.json`. For a new course, also add it to `content/catalogue.json`.
2. Run `npm run validate:content`. The build **fails** if any lesson breaks these rules:
   - the Hook is over 40 words
   - a Teach screen is over 60 words
   - there are fewer than 2 or more than 4 Teach screens
   - there is no Check, or the `correct` index doesn't point at an option
   - a wrong option has no "why"
   - there is no Recap
   - a lesson ID is used twice
3. Each lesson's Check becomes its review question (`<lesson id>-q1`).
4. Lesson 8 of a week (`task: true`) labels its teach screens "Real task · Step n of 3".
5. Finishing all 8 lessons of a week earns that week's badge from the pack.

## Rewards, streaks and buddy mode

- **Streak** (`src/lib/streak.ts`): days in a row with a finished session, ending today or yesterday. One missed day in any 7 is a rest day: it keeps the streak but doesn't add to it. Shown on Learn from 2 days.
- **Badges** (`src/lib/badges.ts`): quests, week badges from the pack, a finisher badge per course, habit badges (3/7/14/30-day streaks, 10/25/50/100 lessons, Explorer, Sharp mind, Welcome back, Early bird, Night owl, Proud of it) and buddy badges (Study buddy, Buddy week). `src/lib/rewards.ts` works the history-based ones out from what's stored, so existing learners get the ones they've already earned the next time they open the app. Nothing new is stored except two optional Settings fields (`answerRun` and the `buddy*` fields), so saved progress stays compatible.
- **Sharing a badge** (Rewards → tap a badge → Share my win): a preview of the image in three sizes (Status 1080×1920, Square 1080×1080, Wide 1200×627), with the learner's first name if they want it. Share image opens the phone's share sheet with the picture (WhatsApp, Facebook, LinkedIn…); Send on WhatsApp opens a WhatsApp message with a link; Save image and Copy message cover everything else. Images are drawn on the phone; nothing is uploaded.
- **Buddy mode** (`src/lib/buddy.ts`, `src/components/BuddyCard.tsx`, `worker/`): a learner taps Invite a buddy in Rewards and shares a `/?buddy=CODE` link. When the friend opens it and taps Learn together, they're paired: each sees on Learn whether the other learned today and a shared buddy streak. The Worker (`worker/index.ts`) runs only for `/api/*` and stores, in the D1 database `bettergetter-buddies` (`worker/schema.sql`), a random id, a hash of the phone's secret, the first name and the last 60 learning dates. Nothing is sent until a learner invites or joins. Stop learning together (Rewards) unpairs; Delete everything also deletes the server row. Invites last 14 days and one learner has one buddy at a time. `npm run dev` has no `/api`, so test buddy mode with `npx wrangler dev` after a build.

## Deploy to Cloudflare (separate Worker)

The app is its own Worker, `smme-ai-academy` (`app/wrangler.jsonc`), and is separate from the live site's `aia` Worker.

1. In the Cloudflare dashboard, go to Workers & Pages → Create → Import a repository → Deanlp/AIA, and fill in:
   - **Project name:** `smme-ai-academy`
   - **Root directory:** `app`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
2. Go to the Worker's Settings → Build → Branch control and set **Production branch** to `smme-ai-academy-app`.
3. Every push to `smme-ai-academy-app` builds and deploys the app. To rebuild without changing code, open the Deployments tab and retry the latest build. From a computer with Wrangler logged in, `cd app && npm run deploy` also works.

`public/_headers` keeps `sw.js` and `index.html` uncached, so learners get updates straight away.

## What's stubbed in v1

- **Accounts and sync:** there is no backend for progress. Everything goes through the `ProgressStore` interface (`src/lib/progressStore.ts`), so a server-backed store can replace `DexieProgressStore` later. The progress information sheet explains that learning data stays in the current browser on this device and may be lost; it collects no phone number. Downloading data provides a copy, not a restore.
- **Push reminders:** reliable push needs a backend (Web Push + VAPID keys + a scheduler), which is out of scope for v1. In v1, when the app is opened it checks whether today's reminder time has passed with no session yet and, if so, the service worker shows one notification (at most one a day). While the app stays open, a timer covers later today. **Learners who don't open the app won't get a reminder.**
- **Referral:** "Give a friend week 1" shares `/?gift=week1`. Nothing honours the code yet, and it needs accounts. (Buddy mode is the one feature with a server; it isn't an account and doesn't sync progress.)
- **Rating:** links to `config.ratingUrl` (placeholder until the app is listed).
- **WhatsApp community:** `config.whatsappCommunityUrl` is a placeholder.
- **Privacy notice:** the information officer contact is a TODO.

## Decisions the brief left open

0. **Courses and prerequisites.** "Needs first" (`prerequisites`) is shown as a soft "Best after …" note and doesn't lock the course, because learners are self-paced and there are no accounts to check. The first onboarding answer picks the starting course: everyday life → AI for Beginners; small business → AI for Beginners, then AI for Your Small Business; scams → Stay Safe; AI words → AI Words.
1. **Where the app lives.** The repo already holds the live marketing site and learning area (static HTML + Cloudflare Worker, deployed from `main`). The new app is a different product and stack, so it sits in `app/` and doesn't touch the live site. To host it, give it its own Worker or Pages project (build `npm run build`, output `app/dist`, SPA fallback to `index.html`).
2. **Lesson delivery.** Light metadata (titles, recaps, check questions) is bundled, so menus, resume and reviews work instantly. Full lesson text ships per week as `/lessons/week-N.json`, which lets weeks be precached (week 1), auto-downloaded on Wi-Fi, or downloaded by hand in Me.
3. **Data-model extensions.** These optional fields were added so the required metrics and rules can be computed locally: `Session.lastActiveAt/endedAt/resumedAt/blocksPlanned`, `ReviewItem.lastReviewedAt`, and Settings flags (`onboarded`, `lengthChoice`, `notificationsDenied`, `lastReminderDay`, `ratingAskedAt`, `rewardsSeenAt`, `downloadAsked`, `signupStubDone`). The guest ID lives in `localStorage`.
4. **Week badges** come from the course pack and are earned by finishing all 8 lessons of a week. **Quests are badges.** "Set a reminder", "Finish lesson 1" and "Try your first prompt" are stored in the Badge table (`quest-*`), so session 1 can earn a reward. "Try your first prompt" is earned by tapping **I tried it** on a Try-it screen.
5. **The first session is lesson 1 only.** "Start lesson 1" on the Journey screen runs a one-block session, and its wrap-up offers **About my progress** as the primary action.
6. **Resume.** Reopening the app with an open session from the last 24 hours jumps straight to `/session`, shows "Last time: …" (the lesson recap), and then the exact screen. After 24 hours the open session is counted as *interrupted*, and the next session restarts that lesson at screen 1. Leaving with the X also counts as interrupted, and Learn then shows **Continue where you left off**.
7. **Wrong answers.** These show the kind "why", reveal the correct option and let the learner continue (no forced retry). The first-try result feeds the review scheduler.
8. **Primary buttons.** A Me/Rewards screen has one page-level primary. When a badge is flipped, its **Share my win** becomes the primary and the page button turns secondary. Sheets make the page behind them `inert`.
9. **Week-1 Try-it tasks** never ask for personal details before Lesson 6 ("What never to share"). Lessons 2–5 say so explicitly.
10. **Download prompt.** Where the Network Information API is missing (iOS, desktop), Learn asks once whether to save this week and next for offline use.
11. **Week-2 lesson 1** is the worked example verbatim. The Hook, three Teach screens, Check, Try it and Recap follow the brief.

## Measured (production build, Playwright, Pixel 7 profile)

- First load on throttled Fast 3G: about 2.1 s (budget 3 s).
- A course week is about 11–14 KB, so a lesson is about 1.7 KB (budget 1 MB). There are no images in lessons. Covers are inline SVG.
- axe (WCAG 2.2 AA, including contrast and target size) passes on every screen, in the four main course rooms and on the home gallery.
- Not built from the design system's Patterns: the paywall and pricing (no payments in v1), the AI coach (needs a backend), and "hours saved" stats.
