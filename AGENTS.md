# Notes for agents working on this repo

Life withAI Academy. `main` is the website (Cloudflare Worker `aia`); the learning app lives in `app/` on the `smme-ai-academy-app` branch (see `app/AGENTS.md` there). Dean approves every merge himself.

## Writing on screens

- **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.** (Dean's rule, 30 Dec 2026.) No eyebrow, sub-line, label or helper sentence that repeats what the heading, button, link text or layout already says. Keep the facts a learner needs to act or stay safe: cost, sign-in and age rules, privacy notes, device needs, time.
- Say a fact once per page. Don't repeat "free" or "no account needed" in every block.
- Labels that only help screen readers go in `<span class="sr-only">`, not on screen.

## Before you push

- `python3 tools/build-content.py` after lesson changes; `python3 tools/site-chrome.py` after header or footer changes.
