# Lesson a Day: learning app (v1)

Lesson a Day was called SMME AI Academy until December 2026, then briefly BetterGetter. Tagline: *Lesson a day keeps the brain fog away.* Brand rules: [`BRAND.md`](BRAND.md).

A mobile-first Progressive Web App (PWA) for the Lesson a Day courses (the SMME AI Academy course pack): 8 courses, 131 lessons. Learners use it one short lesson at a time (about 2 minutes), or up to three in a session, often on mid-range Android phones and paid mobile data.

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
node --test --experimental-strip-types scripts/week-cache.test.ts # standalone cache policy checks
npm run validate:content # lesson rules only, without a build
```

Hidden dev pages: `/dev/components` (all 8 components, light/dark toggle) and `/dev/metrics` (local metrics, plus "Jump 25 hours" to test resume rules).

## Stack

The stack is Vite + React + TypeScript (strict), with `vite-plugin-pwa` (injectManifest, `src/sw.ts`) and Dexie (IndexedDB). It uses plain CSS and CSS Modules on top of `src/styles/tokens.css`, with no UI framework. Icons are `lucide-react`. Fredoka and Nunito are self-hosted as variable woff2 files in `public/fonts/`, about 69 KB together, and nothing is loaded from Google.

| Path | What it is |
|---|---|
| `content/catalogue.json`, `content/courses/*.json` | The course pack: **source of truth** (8 courses, 131 lessons). `content/lessons/` holds the same lessons as Markdown, for reading only. |
| `content-pipeline/` | Loader, validator and the Vite plugin that turns the pack into `virtual:course-index` + `/lessons/<course>/week-N.json` |
| `src/components/` | Button, ProgressBar, WeeklyThemeBanner, LessonCard, QuizOption, AchievementCard, CelebrationToast, PermissionPrompt (+ Sheet, Screen, BottomNav) |
| `src/screens/` | Welcome, Onboarding, Journey, Learn, FastTrack, Session, Rewards, Me, Privacy, dev pages |
| `src/lib/` | `progressStore.ts` (the `ProgressStore` interface + Dexie implementation), `scheduler.ts`, `sessionPlan.ts`, `badges.ts`, `metrics.ts`, `offline.ts`, `notifications.ts`, `share.ts` |
| `src/config.ts` | WhatsApp community URL, rating URL, referral path, feature flags |
| `e2e/` | Playwright: guest flow, resume (<24h and >24h), Stop here, toast queue, permission order, rating timing, axe (both themes), 48px targets, reduced motion, Fast 3G load, offline week, Delete everything |

## Design

The design follows the **Lesson a Day design system** (formerly the SMME AI Academy design system): a shelf of books in a dark gallery.

- **Logo.** A day page from a tear-off calendar with the sun rising out of the fog, beside the name in Newsreader with an italic *a* (`public/brand/lessonaday-logo.svg` for dark grounds, `lessonaday-logo-light.svg` for light ones, `lessonaday-mark.svg` for the page on its own). The app and browser-tab icon is the day page on a navy tile (`public/icons/`); the maskable and Apple touch icons keep it inside the safe zone. See [`BRAND.md`](BRAND.md).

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

   It also checks that quizzes can't be guessed from length (`content-pipeline/fairness.ts`). In every course on the `FAIR_COURSES` list, the right answer may be at most 20% longer than the longest wrong answer. It may be the longest option in at most 40% of the course's quizzes, and the shortest in at most 40%. Add a new course to the list once it passes.

   The app shows quiz options in a random order, so an option or a "why" must never mention a letter or "the one above".
3. Each lesson's Check becomes its review question (`<lesson id>-q1`).
4. The last lesson of most weeks is a real task (`task: true`). It labels its teach screens "Real task, step n of 3" and its practice screen "Real task, about 10 minutes".
5. Finishing every lesson of a week earns that week's badge from the pack.

6. Example prompts get a **Copy prompt** button when they follow words like "Ask:" or "Prompt:" and have at least six words (`src/lib/prompts.ts`).

## Opening one lesson

`/session?course=<course>&lesson=<lesson id>` opens a single lesson, and the titles of unfinished lessons on a course page link to it. A finished lesson opens for reading only, and nothing is saved. An unfinished one counts as normal.

On the course page, a finished lesson goes to its **recap card** first: `/recap?course=<course>&lesson=<lesson id>` (`src/screens/Recap.tsx`, `src/lib/recap.ts`). The card shows the badge of the lesson's week (earned, or how many lessons are left), the recap sentence, the lesson's teach text as main points, and **Read the lesson again**. It saves nothing. The main points come from the week's file, so without internet they show only for saved weeks; the rest always shows. `/course/<course>?lesson=<lesson id>` opens the course page at that lesson, which is where Back goes.

**Next lesson** on the "Session done" screen opens the next lesson the same way: a new session of one lesson, with no quick review first, so due questions wait for the next normal session. It goes to the first unfinished lesson after the one just finished (`nextAfter` in `src/lib/sessionPlan.ts`). A finished course offers its follow-on course, or the shelf.

## Master this

`/master/<topic>` is an in-depth topic in four steps, and `/master/<topic>/<n>` is one step (`src/screens/Master.tsx`, `MasterStep.tsx`, `src/lib/masters.ts`, `masterProgress.ts`). The words are in `content/masters/<topic>.json` (format and rules: `content/README.md`). `npm run validate:content` and the build check them, and they come with the app, so topics work without internet.

- **Ways in:** the recap card of a lesson in the topic, "Session done" after the topic's last lesson, the course page under its week, and a "Carry on" line on Learn once a topic is started. Nothing pops up, and no lesson is locked.
- **Steps open in order.** A finished step can be read again, which saves nothing. Leaving keeps the exact screen, for as long as it takes, because learners go to their AI app in the middle of a step.
- **What's saved:** a step is a row in the same table as lessons, with an id like `master-ask-well-1`, so account sync carries it. It isn't a lesson: lesson counts, course finishes and lesson badges leave it out (`isMasterId`). A finished step counts as that day's learning. Its session is written once, already ended, so it's never picked up as an unfinished lesson.
- **The last check:** three of four right earns the topic's badge. Learners try only the missed ones again. The four questions join the quick review with the first answer given.
- **Colours:** the course's two colours, turned around (`data-swap` in `src/styles/tokens.css`).

## The fast track

`/fast-track?course=beginner-ai` (`src/screens/FastTrack.tsx`, `src/lib/fastTrack.ts`, `fastTrackProgress.ts`) lets someone who already uses AI skip what they know. One card per lesson asks "Can you already do this?", then a list shows the lessons that are left. Which courses have one, and which lessons are always read in full, is set in the course files (`content/README.md`), so a new lesson gets its own card with no change to the code.

- **Ways in:** the plan screen for someone who answers "I use it often" (`Journey.tsx`), and a panel on the course page (`FastTrackWay.tsx`) while at least 4 cards are left. "Session done" also asks "How's it going?" once (`PaceCheck.tsx`, `asksPace`), from the third finished lesson: "Too easy" leads to the cards, "Too much" sets one lesson a session. It's saved as asked when it shows. The panel leads back into the cards and back to the full course.
- **Skipped isn't done.** The answers are one optional setting, `fastTrack`, not progress rows. Only what comes *next* looks at them: the next lesson, moving on to the follow-on course, and "Best after …". Use `coveredLessons` for that, and `done` for every count, recap and badge. A skipped lesson opens as a normal lesson, and counts once it's finished.
- **Finished and started lessons have no card.** Opening a skipped lesson and leaving it halfway puts it back on the list.
- **The first full run counts as that day's learning.** It's saved as one session that has already ended, with no lessons in it (`blocksPlanned: 0`) and a fixed id, so going through the cards again adds nothing.
- **Its badge** is "Gaps filled" (`fastTrackFinished`): every card answered, at least one lesson known, and nothing left on the list. Rewards shows it only to someone who has started the fast track or earned it.
- **Their word, checked later.** The questions of the lessons they know join the quick review, two a day from the next day (`planReviews`), with `lastResult: null` until they're answered. A wrong answer offers the lesson and changes nothing else. After going back to the full course these questions wait until the lesson is finished (`reviewApplies`).
- **Two phones:** the newest change wins as a whole. Joining the lists would undo going back to the full course.
- **No swiping on a card:** a swipe means "next" everywhere else, and here it would answer for the learner.

## Rewards, streaks and buddy mode

- **Streak** (`src/lib/streak.ts`): days in a row with a finished session, ending today or yesterday. One missed day in any 7 is a rest day: it keeps the streak but doesn't add to it. Shown on Learn from 2 days.
- **Badges** (`src/lib/badges.ts`): quests, week badges from the pack, a finisher badge per course, "Gaps filled" for finishing a fast track, a badge per Master this topic, habit badges (3/7/14/30-day streaks, 10/25/50/100 lessons, Explorer, Sharp mind, Welcome back, Early bird, Night owl, Proud of it) and buddy badges (Study buddy, Buddy week). `src/lib/rewards.ts` works the history-based ones out from what's stored, so existing learners get the ones they've already earned the next time they open the app. Nothing new is stored except two optional Settings fields (`answerRun` and the `buddy*` fields), so saved progress stays compatible.
- **Celebrating a badge** (`src/components/EarnedBadges.tsx`, `BadgeCelebration.tsx`, `Fireworks.tsx`): a new badge comes with fireworks, on "Session done" or behind the message at the top. Tapping it floats it up full screen, with a shelf of the others. The fireworks are drawn on one canvas, with no package: at most 200 sparks (half on phones with little memory or few cores), at most 3 bursts in any one second, everything still within 5 seconds, and none at all with reduced motion. The numbers are in `src/lib/fireworks.ts` and tested. Try each kind on `/dev/components`.
- **Sharing a badge** (`src/components/ShareBadge.tsx`, from a new badge on "Session done", from the full screen, or Rewards → tap a badge → Share my win): a picture with the logo, the badge's own symbol and the web address, which shrinks to fit. There is a preview of the image in three sizes (Status 1080×1920, Square 1080×1080, Wide 1200×627), with the learner's first name if they want it. Share image opens the phone's share sheet with the picture (WhatsApp, Facebook, LinkedIn…); Send on WhatsApp opens a WhatsApp message with a link; Save image and Copy message cover everything else. Images are drawn on the phone; nothing is uploaded.
- **Buddy mode** (`src/lib/buddy.ts`, `src/components/BuddyCard.tsx`, `worker/`): a learner taps Invite a buddy in Rewards and shares a `/?buddy=CODE` link. When the friend opens it and taps Learn together, they're paired: each sees on Learn whether the other learned today and a shared buddy streak. The Worker (`worker/index.ts`) runs only for `/api/*` and stores, in the D1 database `bettergetter-buddies` (`worker/schema.sql`), a random id, a hash of the phone's secret, the first name and the last 60 learning dates. Nothing is sent until a learner invites or joins. Stop learning together (Rewards) unpairs; Delete everything also deletes the server row. Invites last 14 days and one learner has one buddy at a time. `npm run dev` has no `/api`, so test buddy mode with `npx wrangler dev` after a build.

## Optional sign-in (Google or email)

Nobody has to sign in: guests keep everything on the phone, as before. A learner who wants to keep their progress if they change phones, or learn on two devices, taps **Save my progress** (Me, or the first session's wrap-up) or **I already have an account** on the welcome screen, and signs in with Google or a 6-digit code emailed to them. The email also has a sign-in link (`/signin?token=…`), for when it's opened on the same phone.

- **Code:** `worker/account.ts` (API), `worker/accountLogic.ts` (checks), `src/lib/account.ts` (app side), `src/lib/syncMerge.ts` (what is saved and how two phones are combined), `src/components/SignInSheet.tsx`, `src/components/SignupStubSheet.tsx` ("About my progress" / "My account"), `src/screens/SignInLink.tsx`.
- **Data:** same D1 database as buddy mode (`bettergetter-buddies`). The Worker creates its tables (`accounts`, `account_sessions`, `sign_in_codes`, `account_progress`, see `worker/schema.sql`) the first time someone signs in. Sessions are an HttpOnly cookie; only its hash is stored. Codes and links last 20 minutes; a code allows 5 tries; at most 5 emails an hour per address and 90 a day in all.
- **Sync:** on sign-in, on opening the app and when it goes to the background, the phone sends its progress and gets back the account's merged copy. Merging keeps every phone's sessions, each lesson's furthest status, each badge's first date and the newest review. Theme and reminder settings stay per phone. Signing out keeps the progress on that phone; Delete everything also deletes the account.
- **Off until set up:** with no settings, `/api/auth/config` reports both ways off and the app shows no sign-in at all.

### Switch on Google sign-in (free)

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project (e.g. Lesson a Day).
2. **Google Auth Platform → Branding:** app name Lesson a Day, support email, logo (optional), the app's home page and privacy notice (`/privacy`) links, and the authorised domain. Audience: **External**. Data access: the default `openid`, `email` and `profile` scopes only.
3. **Clients → Create client → Web application.** Under **Authorised JavaScript origins** add the app's address, e.g. `https://smme-ai-academy.dean-lepere.workers.dev` (and your own domain later).
4. Copy the client ID into `GOOGLE_CLIENT_ID` in `wrangler.jsonc` (it isn't a secret) and push, or set it as a variable in the Cloudflare dashboard.

### Switch on email sign-in (Resend free plan: 100 emails a day)

1. Email needs a domain you own (a `workers.dev` address can't send). Create a free account at resend.com, then **Domains → Add domain** (a subdomain like `mail.lessonaday.co.za`), add the DNS records it shows and wait for **Verified**.
2. **API Keys → Create** (sending access only). In Cloudflare → `smme-ai-academy` → Settings → Variables and Secrets, add a **Secret** `RESEND_API_KEY`.
3. Set `EMAIL_FROM` in `wrangler.jsonc`, e.g. `Lesson a Day <hello@mail.lessonaday.co.za>`, and push.
4. Try it: Me → Save my progress → your email.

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

- **Accounts and sync:** optional, see **Optional sign-in** above. Progress still lives on the phone (`DexieProgressStore`); signed-in learners also get a merged copy saved to their account. Downloading data provides a copy, not a restore.
- **Push reminders:** reliable push needs a backend (Web Push + VAPID keys + a scheduler), which is out of scope for v1. In v1, when the app is opened it checks whether today's reminder time has passed with no session yet and, if so, the service worker shows one notification (at most one a day). While the app stays open, a timer covers later today. **Learners who don't open the app won't get a reminder.**
- **Referral:** "Give a friend week 1" shares `/?gift=week1`. Nothing honours the code yet.
- **Rating:** the app asks for a rating only when `config.ratingUrl` holds its store listing. It's empty until the app is listed.
- **WhatsApp community:** the button on Learn and Me shows only when `config.whatsappCommunityUrl` holds a real invite link. It's empty for now.
- **Privacy notice:** still needs the information officer's contact details (issue #23).

## Decisions the brief left open

0. **Courses and prerequisites.** "Needs first" (`prerequisites`) is shown as a soft "Best after …" note and doesn't lock the course, because learners are self-paced and there are no accounts to check. The first onboarding answer picks the starting course: everyday life → AI Basics, then AI for Everyday Life; small business → AI Basics, then AI for Your Small Business (a finished AI Basics hands the next session to that follow-on course); scams → Stay Safe; AI words → AI Words.
1. **Where the app lives.** The repo already holds the live marketing site and learning area (static HTML + Cloudflare Worker, deployed from `main`). The new app is a different product and stack, so it sits in `app/` and doesn't touch the live site. To host it, give it its own Worker or Pages project (build `npm run build`, output `app/dist`, SPA fallback to `index.html`).
2. **Lesson delivery.** Light metadata (titles, recaps, check questions) is bundled, so menus, resume and reviews work instantly. Full lesson text ships per week as `/lessons/<course>/week-N.json`. Week 1 is precached. Later weeks are saved when opened or downloaded, and checked against the installed release’s content digest. On app open, worker change or reconnect, only saved later weeks with an outdated digest are refreshed. A failed refresh leaves the last saved copy available offline. Straight after an update the previous worker can still be in charge, so a changed week that isn't saved fails its digest: that week is then shown but not saved, and the new worker saves it the next time it's opened (#82). The new worker also keeps the replaced build's `/assets` files (one build back, `src/lib/previousBuild.ts`), so a page that is still opening during the change gets its script and doesn't stay blank (#95). A screen already open is not replaced mid-lesson: reopen it to pick up the latest saved version. Progress and badges are stored separately and are not migrated.
3. **Data-model extensions.** These optional fields were added so the required metrics and rules can be computed locally: `Session.lastActiveAt/endedAt/resumedAt/blocksPlanned`, `ReviewItem.lastReviewedAt`, and Settings flags (`onboarded`, `lengthChoice`, `notificationsDenied`, `lastReminderDay`, `ratingAskedAt`, `rewardsSeenAt`, `downloadAsked`, `signupStubDone`, `fastTrack`, `pace`). The guest ID lives in `localStorage`.
4. **Week badges** come from the course pack and are earned by finishing every lesson of a week. **Quests are badges.** "Set a reminder", "Finish lesson 1" and "Try your first prompt" are stored in the Badge table (`quest-*`), so session 1 can earn a reward. "Try your first prompt" is earned by tapping **I tried it** (or **I did it** on a real task) on a Try-it screen.
5. **The first session is lesson 1 only.** "Start lesson 1" on the Journey screen runs a one-block session, and its wrap-up offers **Next lesson** as the primary action, with **About my progress** under it.
6. **Resume.** Reopening the app with an open session from the last 24 hours jumps straight to `/session`, shows "Last time: …" (the lesson recap), and then the exact screen. After 24 hours the open session is counted as *interrupted*, and the next session restarts that lesson at screen 1. Leaving with the X also counts as interrupted, and Learn then shows **Continue where you left off**.
7. **Wrong answers.** These show the kind "why", reveal the correct option and let the learner continue (no forced retry). The first-try result feeds the review scheduler. **Skip review** goes straight from the quick review to the lesson: checked answers count, and the other questions stay due for the next new session.
8. **Primary buttons.** A Me/Rewards screen has one page-level primary. When a badge is flipped, its **Share my win** becomes the primary and the page button turns secondary. Sheets make the page behind them `inert`.
9. **Week-1 Try-it tasks** never ask for personal details before Lesson 6 ("What never to share"). Lessons 2–5 say so explicitly.
10. **Download prompt.** Where the Network Information API is missing (iOS, desktop), Learn asks once whether to save this week and next for offline use.
11. **Week-2 lesson 1** is the worked example verbatim. The Hook, three Teach screens, Check, Try it and Recap follow the brief.
12. **Swiping.** A swipe left does the same as the one button that moves on (`src/components/SwipeNext.tsx`, rules in `src/lib/swipe.ts`), and the button always stays. It works on lesson text, a checked question, "Welcome back" and between two lessons. It does nothing on an unchecked question, on a Try-it screen (the learner says whether they did it), in the quick review, on a fast track card, or where the button leaves the lesson. Touches near the screen's edge are left to the phone's back gesture.

## Measured (production build, Playwright, Pixel 7 profile)

- First load on throttled Fast 3G: about 2.1 s (budget 3 s).
- A course week is about 11–14 KB, so a lesson is about 1.7 KB (budget 1 MB). There are no images in lessons. Covers are inline SVG.
- axe (WCAG 2.2 AA, including contrast and target size) passes on every screen, in the four main course rooms and on the home gallery.
- Not built from the design system's Patterns: the paywall and pricing (no payments in v1), the AI coach (needs a backend), and "hours saved" stats.
