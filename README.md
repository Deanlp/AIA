# SMME AI Academy — website

Marketing site for the SMME AI Academy: practical, safe AI training for South African solopreneurs and small businesses.

- **Static site:** plain HTML and CSS in `public/`. There is no build step, no framework and no external fonts, so it is fast on mobile data.
- **Forms:** one Cloudflare Pages Function, `functions/api/register.js`, stores masterclass sign-ups, "notify me" requests and coaching enquiries in Cloudflare KV.
- **Hosting:** its own Cloudflare Pages project, separate from any other site.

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
| `functions/api/register.js` | Form handler → KV (90-day retention) |

## Preview locally

Open `public/index.html` in a browser. The pages and links work. The forms only work once the site is deployed, because they need the Cloudflare function.

---

## Set up the new GitHub repo

Git is not installed on this PC, so use GitHub's website, or install Git first (see below).

**Option A — GitHub website (no Git needed)**
1. Sign in at github.com. Select **New repository**.
2. Name it `smme-ai-academy-site`. Make it **Private**. Do not add a README.
3. On the empty repo page, select **uploading an existing file**.
4. Drag in the **contents** of this folder: `public`, `functions`, `README.md` and `.gitignore`. Keep the folder structure.
5. Commit to `main`.

**Option B — Git**
1. Install Git for Windows from git-scm.com.
2. In this folder, run:
   ```
   git init -b main
   git add .
   git commit -m "Initial academy site"
   git remote add origin https://github.com/<your-account>/smme-ai-academy-site.git
   git push -u origin main
   ```

## Set up the new Cloudflare site (Pages project)

This is a **new, separate** Pages project. It does not touch your existing site.

1. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Choose the `smme-ai-academy-site` repo.
3. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: **`public`**
   - Root directory: *(leave empty)*. Cloudflare finds `functions/` automatically.
4. **Save and Deploy.** You get a free address like `smme-ai-academy-site.pages.dev`.

> If the dashboard no longer shows a separate "Pages" option, Cloudflare may have moved Pages into Workers. Choose the option to deploy a static site with Functions from Git, and use the same settings.

### Switch on the forms (KV storage)

1. In Cloudflare, go to **Storage & Databases** → **KV** → **Create namespace**. Name it `academy-signups`.
2. In the Pages project, go to **Settings** → **Bindings** → **Add** → **KV namespace**.
   - Variable name: **`SIGNUPS`** (exactly)
   - Namespace: `academy-signups`
3. Add the binding to **Production** (and Preview if you want to test there).
4. **Redeploy** the latest deployment so the binding takes effect.
5. Test: submit the masterclass form on the live site. You should land on the thank-you page.

### See who signed up

Go to **Storage & Databases** → **KV** → `academy-signups` → **KV Pairs**.
- Keys look like `masterclass:2026-11-27T10:15:00.000Z:<id>`.
- Each value holds the full form details.
- The key's metadata shows the email and whether the person opted in to marketing.

Records delete themselves after **90 days**. Before then, copy anyone who **opted in to marketing** into your email tool, and send masterclass joining links by hand.

### Custom domain (later)

When you have the real brand and domain: **Pages project** → **Custom domains** → **Set up a custom domain**.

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
