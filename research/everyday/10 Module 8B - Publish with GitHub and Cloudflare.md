---
type: playbook
author: ai
reviewed: false
status: draft
created: 2026-11-29
summary: Module 8B of AI for Everyday Life. Step-by-step (STE-style) publishing of a static site — create GitHub and Cloudflare accounts with two-factor authentication, upload files to a GitHub repository (web upload or GitHub Desktop), connect the repository to a Cloudflare Worker with static assets, update the site, add a .co.za custom domain, costs and troubleshooting.
tags: [ai, training, individuals, course, module, website, github, cloudflare]
---

# Module 8B — Build your own website, part B: publish with GitHub and Cloudflare

**Part of** → [[01 Course Overview]]
**Preceded by** → [[09 Module 8A - Plan and Build Your Website]]
**Followed by** → [[11 Module 9 - Your 30-Day Plan]]
**Derived from** → [[09 Website]] (Dean's academy site uses this route: GitHub repository → Cloudflare Worker, rebuilt on every push)

**Promise:** In 60–90 minutes, put your website on the internet, with automatic updates and free security — and, if you want, your own web address.

## You will be able to

1. Create GitHub and Cloudflare accounts and protect them with two-factor authentication.
2. Put your website files in a GitHub repository.
3. Connect the repository to Cloudflare so that the site publishes itself.
4. Update your site by changing a file on GitHub.
5. Add your own domain name, such as `thabophoto.co.za`.

## The big picture

```mermaid
flowchart LR
  A[Your folder<br/>on your computer] -->|upload| B[GitHub<br/>stores your files<br/>and their history]
  B -->|every change| C[Cloudflare<br/>builds and publishes]
  C --> D[Your live website<br/>name.workers.dev<br/>or yourname.co.za]
```

- **GitHub** is the filing cabinet. It keeps every version of your files, so you can always undo a change.
- **Cloudflare** is the shop window. Each time your files on GitHub change, Cloudflare publishes the new version, usually within a minute or two.
- You set up the connection once. After that, you only change files on GitHub.

## What it costs

| Item | Cost | Notes |
|---|---|---|
| GitHub account | Free | Free accounts include unlimited private repositories. |
| Cloudflare account and hosting | Free | On the free plan, requests to static files are free and unlimited. Limits (for example 20,000 files, 25 MB per file) are far above what a personal site needs. |
| Security certificate (the padlock, HTTPS) | Free | Included by Cloudflare. |
| Address like `my-site.your-name.workers.dev` | Free | Good enough to start. |
| Your own `.co.za` domain | About R99–R120 a year | Optional. Prices vary by registrar. Compare the **renewal** price, not only the first-year price. |

*Prices checked on 29 November 2026. Check again before you buy.*

## Before you start

- [ ] Your `my-website` folder from Module 8A, with `wrangler.jsonc` at the top and your site in `public`.
- [ ] Your site works when you open `public/index.html` on your computer.
- [ ] An email address that you check.
- [ ] An authenticator app on your phone (for example Google Authenticator or Microsoft Authenticator).
- [ ] About an hour without interruptions.

> [!warning] Never put passwords or secrets in your files
> Anything in your website folder can end up on the internet. Do not put passwords, ID numbers, bank details or private keys in any file.

> [!info] Screens change
> GitHub and Cloudflare update their websites often. If a button has a slightly different name, look for the closest match. If you are stuck, take a screenshot and ask your AI tool: "I am on this screen and I want to [goal]. What do I click?"

## Part 1 — Create your accounts (15 minutes)

### GitHub

1. Go to `github.com` and select **Sign up**.
2. Enter your email address, a strong password and a username. Your username can appear in your site's address, so choose a sensible one.
3. Verify your email address.
4. Open **Settings > Password and authentication**.
5. Turn on **two-factor authentication**. Use your authenticator app.
6. Save the recovery codes in a safe place. Do not save them in your website folder.

### Cloudflare

1. Go to `dash.cloudflare.com/sign-up`.
2. Enter your email address and a strong password.
3. Verify your email address.
4. Open your profile settings and turn on **two-factor authentication**.

> [!tip] Use a password manager
> A password manager remembers a different strong password for every account. Many phones have one built in.

## Part 2 — Put your files on GitHub (15 minutes)

Choose **Option A** (no software, easiest) or **Option B** (GitHub Desktop, better if you will update the site often).

### Option A — Upload in the browser

1. On GitHub, select the **+** at the top right, then **New repository**.
2. Type a repository name, for example `my-website`. Use the same name as in your `wrangler.jsonc`.
3. Select **Private**. Your files are hidden; your published website is still public.
4. Select **Add a README file**.
5. Select **Create repository**.
6. In the new repository, select **Add file > Upload files**.
7. Open your `my-website` folder on your computer.
8. Select `wrangler.jsonc` **and** the `public` folder together. Drag them into the GitHub upload area.
9. Wait until every file shows in the list.
10. In the box under **Commit changes**, type `First version of my website`.
11. Select **Commit changes**.
12. Make sure that the repository now shows `wrangler.jsonc` and a `public` folder at the top level.

> [!warning] Check the top level
> If GitHub shows a `my-website` folder that contains `wrangler.jsonc`, the files are one level too deep. Cloudflare will not find them. Delete the repository and upload again: drag the *contents* of `my-website`, not the folder itself.

### Option B — GitHub Desktop

1. Download **GitHub Desktop** from `desktop.github.com` and install it.
2. Open it and sign in with your GitHub account.
3. Select **File > Add local repository**, then choose your `my-website` folder.
4. When GitHub Desktop says that the folder is not a repository, select **create a repository**. Select **Create repository**.
5. Type `First version of my website` in the **Summary** box. Select **Commit to main**.
6. Select **Publish repository**. Keep **Keep this code private** selected. Select **Publish repository**.
7. Open `github.com` and make sure that your repository shows `wrangler.jsonc` and the `public` folder.

## Part 3 — Connect Cloudflare (15 minutes)

1. Sign in to the Cloudflare dashboard.
2. Open **Workers & Pages** from the menu on the left.
3. Select **Create**. Choose the option to **import a repository** from Git (sometimes shown as **Continue with GitHub**).
4. When Cloudflare asks, select **Connect GitHub**. Give Cloudflare access to **only the selected repository** — your `my-website` repository.
5. Back in Cloudflare, select your repository.
6. Leave the build settings at their defaults. Your site has no build step. The `wrangler.jsonc` file tells Cloudflare where the files are.
7. Select **Create and deploy** (or **Save and deploy**).
8. Wait for the deployment to finish. This usually takes one to two minutes.
9. Open the address that Cloudflare shows. It ends in `.workers.dev`.
10. Click every page and every photo, on your phone and on your computer.

🎉 **Your website is live.**

> [!info] Workers or Pages?
> Cloudflare has two ways to host sites: **Pages** (older) and **Workers** (newer). Cloudflare now recommends Workers for new projects. This module uses Workers. If you follow an older video that uses Pages, the screens will look different.

## Part 4 — Update your site (5 minutes each time)

To change a word or a photo:

1. On GitHub, open your repository and then the file you want to change, for example `public/about.html`.
2. Select the **pencil** icon (Edit).
3. Make the change.
4. Select **Commit changes**. Type a short note, for example `Updated my prices`. Select **Commit changes** again.
5. Wait one to two minutes. Then refresh your website.

To add a new photo: open `public/images`, select **Add file > Upload files**, then commit. Then add the photo to the right page.

> [!tip] Ask AI to make the change for you
> Paste the page and say: "Add a new photo called `sunset-ballito.jpg` to this page, with the caption 'Sunset at Ballito'. Give me the full updated file." Paste the result into GitHub's editor.

**Made a mistake?** On GitHub, open the repository and select **Commits** (the clock icon). Every past version is there. Ask your AI tool to explain how to restore one, or ask a technical friend.

## Part 5 — Add your own domain (optional, 20 minutes plus waiting)

A domain is your address, for example `thabophoto.co.za`.

### Buy the domain

1. Choose a name that is short, easy to spell and easy to say on the phone.
2. Buy it from a South African registrar (for example 1-grid, Domains.co.za, Truehost or xneelo). Compare the yearly **renewal** price.
3. Do not buy hosting or a website builder. You only need the domain.

### Move the domain to Cloudflare

1. In the Cloudflare dashboard, select **Add a domain** (sometimes **Onboard a domain**).
2. Type your domain, for example `thabophoto.co.za`. Select **Continue**.
3. Choose the **Free** plan.
4. Cloudflare shows you two **nameservers**. They look like `anna.ns.cloudflare.com`. Write them down.
5. Sign in to your registrar's website. Find the **nameservers** setting for your domain.
6. Replace the registrar's nameservers with Cloudflare's two nameservers. Save.
7. Wait. The change can take up to 24 hours. Cloudflare sends you an email when your domain is active.

### Connect the domain to your site

1. In Cloudflare, open **Workers & Pages** and select your website.
2. Open **Settings > Domains & Routes**.
3. Select **Add**, then **Custom domain**.
4. Type your domain, for example `thabophoto.co.za`. Select **Add custom domain**.
5. Cloudflare creates the settings and the security certificate for you. Wait a few minutes.
6. Open `https://thabophoto.co.za`. Check for the padlock in the address bar.
7. Optional: repeat steps 3–4 for `www.thabophoto.co.za`.

## Troubleshooting

| Problem | Likely cause | What to do |
|---|---|---|
| The deployment failed | `wrangler.jsonc` is missing, misspelt, or not at the top level | Check that the file is at the top of the repository and matches Module 8A exactly. Open the deployment log in Cloudflare, copy the error and ask your AI tool. |
| "404 Not Found" on the home page | The home page is not called `index.html`, or it is not inside `public` | Rename it to `index.html` (all lowercase) and put it in `public`. |
| Photos do not show | The file name in the HTML does not match the real file name exactly | `Photo.JPG` and `photo.jpg` are different on the internet. Make the names match. |
| My change does not show | The change was not committed, the deployment is still running, or your browser is showing an old copy | Check GitHub for your commit. Check Cloudflare for a new deployment. Refresh with **Ctrl + F5** (Windows) or **Cmd + Shift + R** (Mac). |
| My domain does not work yet | Nameserver changes can take up to 24 hours | Wait. Check that you entered both Cloudflare nameservers exactly. |
| An old video says to use a `functions` folder | That is for Cloudflare Pages, not Workers | Ignore it. This course's site needs no server code. |

## Try it now

The whole module is the exercise. When your site is live:

1. Send the link to one person you trust. Ask: "What is the first thing you notice? Is anything unclear?"
2. Make one improvement based on their answer, using Part 4.
3. Add a page to your second brain called **My website**: the address, the GitHub repository name, where you bought the domain, and the renewal date. (No passwords.)

## Check yourself

1. **What does GitHub do in this setup?**
   - a) It stores your files and every past version. ✅
   - b) It sells your domain.
2. **What happens after you commit a change on GitHub?**
   - a) Nothing until you phone Cloudflare.
   - b) Cloudflare publishes the new version automatically, usually within a minute or two. ✅
3. **Why choose a private repository?**
   - a) It keeps your files hidden. Your published site is still public. ✅
   - b) Private repositories cost money.
4. **Your domain does not work two hours after you changed the nameservers. What now?**
   - a) Wait — it can take up to 24 hours — and check both nameservers. ✅
   - b) Buy a new domain.

## Key takeaways

- GitHub stores your files. Cloudflare publishes them. You connect them once.
- Hosting a personal static site is free. A `.co.za` domain costs about R100–R120 a year.
- Turn on two-factor authentication for both accounts.
- To update: change the file on GitHub, commit, wait a minute, refresh.
- Record your site details (not passwords) in your second brain.

---

## Builder notes (do not publish)

- This page needs annotated screenshots for every numbered step. **Take them fresh on build day.** Cloudflare's dashboard changes often. Dean's own build (27 Nov 2026) found that Cloudflare set the project up as a **Worker**, which ignores a Pages-style `functions/` folder — that is why this module standardises on Workers with `wrangler.jsonc`.
- Verify on build day: (1) the exact dashboard path for importing a GitHub repository into Workers; (2) that an assets-only `wrangler.jsonc` deploys with default build settings; (3) the free-plan limits; (4) the 24-hour nameserver guidance. Sources in [[16 Sources and Fact-Check List]].
- Do the full flow once with a test account and a throwaway repository before publishing the page. Record a short silent screen recording (under 3 minutes, captioned) as an optional extra.
- Do not name a "recommended" registrar. List several, in alphabetical order, with no affiliate links unless Dean decides otherwise and discloses it.
- Mermaid diagram: render as a static SVG for performance.
