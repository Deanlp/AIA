# SMME AI Academy — website

Marketing site for the SMME AI Academy: practical, safe AI training for South African solopreneurs and small businesses.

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
| `src/index.js` | Worker: form handler → KV (90-day retention); everything else → static pages |
| `wrangler.jsonc` | Worker settings: name, static pages folder, KV binding, workers.dev address |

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

## Honest-selling rules (from the course plan)

- No fake testimonials, countdown timers or "only 3 seats left" messages.
- Show the real normal price. Any masterclass discount must really end when it says.
- Marketing emails go only to people who ticked the optional box. Every email has an unsubscribe link.

## Possible next steps

- Add Cloudflare Turnstile to the forms if spam gets past the hidden trap field.
- Connect an email tool (e.g. Brevo or Mailchimp) to send the masterclass emails automatically.
- Add payment links (PayFast or Yoco) to the Kickstart page once dates are set.
