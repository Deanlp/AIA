---
type: reference
author: ai
reviewed: false
status: draft
created: 2026-11-27
summary: Pointer to the SMME AI Academy marketing website — a static HTML/CSS site with one Cloudflare Pages Function for forms, in its own repo folder and its own Cloudflare Pages project. Lists pages, form handling, setup state and open placeholders.
tags: [ai, training, small-business, south-africa, website, cloudflare]
---

# SMME AI Academy — Website

**Part of** → [[00 SMME AI Academy - Overview]]
**Derived from** → [[08 Free Masterclass - Lead Session]], [[Registration Page Copy]], [[07 Coaching and Services]]

## Where it lives

- **Code:** `C:\Users\Dean LePere\Documents\Claude\Projects\smme-ai-academy-site\`, separate from the vault and from other sites.
- **Repo:** https://github.com/Deanlp/AIA (private), branch `main`. Pushed 2026-11-27. Git for Windows is installed, and the GitHub sign-in is saved in Git Credential Manager.
- **Hosting:** a Cloudflare **Worker** named `aia` in a separate Cloudflare account (created 2026-11-27). It is built from GitHub on every push to `main`.
- **Live address:** https://aia.dean-lepere.workers.dev
- **Settings:** `wrangler.jsonc` in the repo holds the static pages folder, the KV binding `SIGNUPS` → namespace `academy-signups` (ID `0b5efeb2113e4b359640fb4217a0abc8`, data location Standard) and the workers.dev switch. Change bindings there, not in the dashboard.

## What it is

- Plain HTML and CSS (`public/`). No build step, no external fonts, phone-first.
- **Pages:**
  - Home
  - Free masterclass (with the registration form)
  - AI Kickstart (R790; "notify me" form)
  - Sprints (Brain & Assistants, Automation, AI Agents; "notify me" form)
  - Coaching (enquiry form)
  - About
  - Privacy notice (draft)
  - Thanks and 404 pages
- **Forms:** the Worker script `src/index.js` stores submissions in Cloudflare KV, bound as `SIGNUPS`. (It replaced the first Pages-style `functions/` version: Cloudflare set the project up as a Worker, which ignores that folder.)
  - 90-day retention.
  - A hidden trap field catches simple spam.
  - Required consent is enforced.
  - No personal details in URLs.
- **Content:** follows the academy decisions: teach-and-show, coaching sold separately, WhatsApp integration parked, and the honest-selling rules (no fake testimonials or countdowns; unset prices shown as "to be announced").

## State (2026-11-27)

- Built and checked locally: all pages, all links, no horizontal scroll at phone width, and the mobile menu works.
- **Live (2026-11-27):** all 8 pages return 200. Unknown paths return the 404 page. `/api/register` rejects GET with 405, which shows the Worker script is running.
- **Not done:** a real test submission. Dean submits one and checks for a `masterclass:` entry in KV.

## Placeholders to replace before going live

- **Brand name.**
- **Contact email:** `hello@example.com` everywhere.
- **Privacy notice:** the Information Officer, the email provider and the date. Get it checked for POPIA.
- **Content:** the host bio, the masterclass date, and sprint and coaching prices.
- **Booking:** the Kickstart payment link.
