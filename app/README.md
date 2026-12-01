# SMME AI Academy: learning app (v1)

A mobile-first Progressive Web App (PWA) for the 6-week beginner AI course. Learners use it in 10–20 minute sessions made of 3–5 minute lessons, often on mid-range Android phones and paid mobile data.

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
| `content/lessons/` | One Markdown file per lesson (48: 9 `ready`, 39 `draft`) |
| `content-pipeline/` | Parser, validator and the Vite plugin that turns lessons into `virtual:course-index` + `/lessons/week-N.json` |
| `src/components/` | Button, ProgressBar, WeeklyThemeBanner, LessonCard, QuizOption, AchievementCard, CelebrationToast, PermissionPrompt (+ Sheet, Screen, BottomNav) |
| `src/screens/` | Welcome, Onboarding, Journey, Learn, Session, Rewards, Me, Privacy, dev pages |
| `src/lib/` | `progressStore.ts` (the `ProgressStore` interface + Dexie implementation), `scheduler.ts`, `sessionPlan.ts`, `badges.ts`, `metrics.ts`, `offline.ts`, `notifications.ts`, `share.ts` |
| `src/config.ts` | WhatsApp community URL, rating URL, referral path, feature flags |
| `e2e/` | Playwright: guest flow, resume (<24h and >24h), Stop here, toast queue, permission order, rating timing, axe (both themes), 48px targets, reduced motion, Fast 3G load, offline week, Delete everything |

## Add a lesson

1. Create `content/lessons/w{week}-l{n}.md` (or fill in an existing draft). Use the template in the brief: front matter, then `## Hook`, 2–4 `## Teach`, `## Check`, optional `## Try it`, `## Recap`.
2. Set `status: ready`.
3. Run `npm run validate:content`. The build **fails** if a ready lesson has a screen over 60 words (40 for the Hook), fewer than 2 or more than 4 Teach screens, no Check, a wrong option without a "why", or no Recap. Week-4 lessons must also include the adviser/lawyer line word for word.
4. Draft lessons are skipped by the player, and a week with no ready lessons shows "Coming soon" on the Journey screen.

The check question becomes the review question (`<id>-q1`) automatically.

## What's stubbed in v1

- **Accounts and sync:** there is no backend. Everything goes through the `ProgressStore` interface (`src/lib/progressStore.ts`), so a server-backed store can replace `DexieProgressStore` later. "Save my progress" is behind `config.features.signupStub`. It shows a fake success and **stores nothing that was typed** (TODO in `SignupStubSheet.tsx`).
- **Push reminders:** reliable push needs a backend (Web Push + VAPID keys + a scheduler), which is out of scope for v1. In v1, when the app is opened it checks whether today's reminder time has passed with no session yet and, if so, the service worker shows one notification (at most one a day). While the app stays open, a timer covers later today. **Learners who don't open the app won't get a reminder.**
- **Referral:** "Give a friend week 1" shares `/?gift=week1`. Nothing honours the code yet, and it needs accounts.
- **Rating:** links to `config.ratingUrl` (placeholder until the app is listed).
- **WhatsApp community:** `config.whatsappCommunityUrl` is a placeholder.
- **Privacy notice:** the information officer contact is a TODO.

## Decisions the brief left open

1. **Where the app lives.** The repo already holds the live marketing site and learning area (static HTML + Cloudflare Worker, deployed from `main`). The new app is a different product and stack, so it sits in `app/` and doesn't touch the live site. To host it, give it its own Worker or Pages project (build `npm run build`, output `app/dist`, SPA fallback to `index.html`).
2. **Lesson delivery.** Light metadata (titles, recaps, check questions) is bundled, so menus, resume and reviews work instantly. Full lesson text ships per week as `/lessons/week-N.json`, which lets weeks be precached (week 1), auto-downloaded on Wi-Fi, or downloaded by hand in Me.
3. **Data-model extensions.** These optional fields were added so the required metrics and rules can be computed locally: `Session.lastActiveAt/endedAt/resumedAt/blocksPlanned`, `ReviewItem.lastReviewedAt`, and Settings flags (`onboarded`, `lengthChoice`, `notificationsDenied`, `lastReminderDay`, `ratingAskedAt`, `rewardsSeenAt`, `downloadAsked`, `signupStubDone`). The guest ID lives in `localStorage`.
4. **Quests are badges.** "Set a reminder", "Finish lesson 1" and "Try your first prompt" are stored in the Badge table (`quest-*`), so session 1 can earn a reward. "Try your first prompt" is earned by tapping **I tried it** on a Try-it screen.
5. **The first session is lesson 1 only.** "Start lesson 1" on the Journey screen runs a one-block session, and its wrap-up offers **Save my progress** as the primary action.
6. **Resume.** Reopening the app with an open session from the last 24 hours jumps straight to `/session`, shows "Last time: …" (the lesson recap), and then the exact screen. After 24 hours the open session is counted as *interrupted*, and the next session restarts that lesson at screen 1. Leaving with the X also counts as interrupted, and Learn then shows **Continue where you left off**.
7. **Wrong answers.** These show the kind "why", reveal the correct option and let the learner continue (no forced retry). The first-try result feeds the review scheduler.
8. **Primary buttons.** A Me/Rewards screen has one page-level primary. When a badge is flipped, its **Share my win** becomes the primary and the page button turns secondary. Sheets make the page behind them `inert`.
9. **Week-1 Try-it tasks** never ask for personal details before Lesson 6 ("What never to share"). Lessons 2–5 say so explicitly.
10. **Download prompt.** Where the Network Information API is missing (iOS, desktop), Learn asks once whether to save this week and next for offline use.
11. **Week-2 lesson 1** is the worked example verbatim. The Hook, three Teach screens, Check, Try it and Recap follow the brief.

## Measured (production build, Playwright, Pixel 7 profile)

- First load on throttled Fast 3G: about 2.0 s (budget 3 s). JS is 132 KB gzipped, CSS 4.5 KB.
- Week 1 (8 lessons) is about 12.5 KB, so a lesson is about 1.6 KB (budget 1 MB). There are no images in lessons. Illustrations are inline SVG.
- axe (WCAG 2.2 AA, including contrast and target size) passes on every screen in light and dark themes.
