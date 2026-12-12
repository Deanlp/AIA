---
title: "Optional weekend project: build and publish your own website"
track: "personal"
stage: "bonus"
order: 8
reading_time: "12 min"
summary: "A fun, optional weekend challenge: plan a small personal website with AI, build it without learning to code, and publish it for free with GitHub and Cloudflare."
---

> [!info] This is an optional extra, not a test
> You've finished the core course. This project is for anyone who'd enjoy a creative weekend challenge. Skip it, come back to it later, or do only Part A (plan and build). All are fine. **You need a laptop or desktop computer** for Parts A4 onwards; planning and writing work on a phone.

## What you'll make

Thabo was quoted R8,000 to build a portfolio website, plus a monthly hosting fee. He wanted something simple: his best photos, a short story about his work, and a way to contact him. He built it himself in an afternoon, published it for free, and added his own web address for about R100 a year.

**Why this is worth a weekend:** a simple website is a CV that works while you sleep, a home for your family's stories, or a shop window for a side-hustle, and building one shows you how far AI can take you when you give it clear instructions.

## How a simple website works (2-minute version)

A simple website is a set of files in a folder: **HTML files** hold the words and structure (`index.html` is always the home page), **a CSS file** holds the look, and **images** are your photos. This kind of site is called a **static website**: no database and no login, which makes it cheap, fast and very hard to hack.

**The big picture:** your folder → upload to **GitHub** (a free filing cabinet that keeps every version of your files) → **Cloudflare** publishes it automatically (a free shop window that serves your site quickly and securely) → your live website.

| Item | Cost |
|---|---|
| GitHub account, Cloudflare account and hosting | Free |
| Security padlock (HTTPS) and a `name.workers.dev` address | Free |
| Your own `.co.za` domain (optional) | About R99–R120 a year. Compare the **renewal** price |

*Prices checked on 29 November 2026. Check again before you buy.*

---

## Part A: Plan and build (about 75 minutes)

### A1. Decide what the site is for (10 minutes)

Answer in one sentence each: **Who** will visit? **What** should they learn or do? **How** should they contact you (email is safest)?

| Site type | Example | Pages |
|---|---|---|
| Portfolio | Thabo's photography | Home, Work (gallery), About, Contact |
| Online CV | Ayesha's job search | One page: profile, experience, skills, contact |
| Family history | Nomsa's family | Home, Our story, Family tree, Photos |
| Side-hustle | Ayesha's baking | Home, Menu and prices, How to order |

Start with one to four pages. A finished small site beats an unfinished big one.

> [!warning] Privacy on a public website
> Anyone in the world can read your website. Do **not** publish your home address, ID number, your children's names or school, or your daily routine. Only publish photos of other people if they have agreed.

### A2. Write the words with AI (20 minutes)

Paste your **About me** page from your second brain (Lesson 6), then:

```prompt
I am building a simple personal website. Here is my "About me" note: [paste].
The site is for: [who, what, how (from step A1)].
Pages: [list].
Write the text for each page. Use South African English. Keep it short and warm, in my voice. Use headings. Do not invent facts, clients, awards or numbers. Where you need a detail you do not have, write [ASK ME] instead.
```

Then run the yes-man check from Lesson 5:

```prompt
Now act as a sceptical visitor who has never heard of me. What is unclear, boring or hard to believe on these pages? What is missing that would make you contact me? Be direct.
```

Fix the issues, fill in every `[ASK ME]`, and do the 60-second checklist from Lesson 4. Save the final text in your second brain as **Website text**.

### A3. Prepare your images (10 minutes)

1. Choose your best 3–10 photos: only ones you took or have permission to use.
2. Make them smaller: about 1,600 pixels wide and under 500 KB each. Squoosh (squoosh.app) does this free in your browser.
3. Rename each in lowercase with dashes: `wedding-umhlanga.jpg`, not `IMG 2034 FINAL(2).JPG`.
4. Write one short sentence describing each photo. This **alt text** is read aloud to blind visitors.

### A4. Ask AI to build the files (15 minutes)

```prompt
Build a simple static website for me, as plain HTML and CSS files, with no frameworks, no build step and no external fonts.

Requirements:
- Pages: [list, e.g. index.html (home), work.html, about.html, contact.html].
- One shared stylesheet called style.css.
- Mobile-first. It must look good on a phone.
- A simple navigation menu on every page.
- Colours: [e.g. "calm navy and white", or "suggest two options"].
- Images are in a folder called images, with these file names and alt text: [list].
- Contact: an email link (mailto) to [email]. No contact form.
- Accessible: good colour contrast, alt text on every image, headings in order.
- A footer with my name and the year.
- Use exactly the text below. Do not add or change content.

[paste your final website text]

Give me each file separately, with its file name as a heading.
```

If your AI tool can create downloadable files, ask for a ZIP file instead.

### A5. Set up the project folder (15 minutes)

The folder must look exactly like this. Part B depends on it:

```prompt
my-website/
├── wrangler.jsonc
└── public/
    ├── index.html
    ├── about.html        (and your other pages)
    ├── style.css
    └── images/
        ├── photo-one.jpg
        └── photo-two.jpg
```

1. Make a folder called `my-website` in your Documents folder. Inside it, make `public`, and inside that, `images`. Copy your photos into `images`.
2. For each file the AI gave you, open a plain-text editor (Windows: Notepad; Mac: TextEdit, then **Format > Make Plain Text**), paste the content, and save it in `public` with the exact file name, e.g. `index.html`.
3. Make sure Windows did not add `.txt` to the end. (In File Explorer, select **View > Show > File name extensions** to see.)
4. In the top `my-website` folder (not in `public`), make one more file called `wrangler.jsonc` with this text:

```jsonc
{
  "name": "my-website",
  "compatibility_date": "2026-11-01",
  "assets": {
    "directory": "./public"
  }
}
```

5. Change `my-website` on line 2 to a short name for your site: lowercase letters, numbers and dashes only, e.g. `thabo-photography`.

> [!info] What is wrangler.jsonc?
> A small settings file for Cloudflare. It says: "This website's files are in the `public` folder." Keep it in the top folder and do not rename it.

### A6. Preview it on your computer (5 minutes)

Double-click `public/index.html`. Click every link, check every photo, make the window narrow like a phone, and read every word once more. If something is wrong, paste the problem file into your AI tool:

```prompt
My website has a problem: [describe what you see, e.g. "the photos do not show on the Work page"]. Here is the file: [paste]. My folder structure is: [paste the structure from step A5]. What is wrong, and what exactly should I change?
```

---

## Part B: Publish with GitHub and Cloudflare (about 60 minutes)

> [!warning] Never put passwords or secrets in your files
> Anything in your website folder can end up on the internet.

> [!info] Screens change
> GitHub and Cloudflare update their websites often. If a button has a slightly different name, look for the closest match. Stuck? Take a screenshot and ask your AI tool: "I am on this screen and I want to [goal]. What do I click?"

### B1. Create your accounts (15 minutes)

**GitHub:** go to `github.com` → **Sign up** → email, strong password and a sensible username (it can appear in your site's address) → verify your email → **Settings > Password and authentication** → turn on **two-factor authentication** with an authenticator app → save the recovery codes somewhere safe (not in your website folder).

**Cloudflare:** go to `dash.cloudflare.com/sign-up` → email and strong password → verify your email → in your profile settings, turn on **two-factor authentication**.

### B2. Put your files on GitHub by browser upload (15 minutes)

1. On GitHub, select **+** (top right) → **New repository**. A repository is your project folder on GitHub.
2. Name it the same as in your `wrangler.jsonc`, e.g. `my-website`. Select **Private** (your files are hidden; the published site is still public). Tick **Add a README file**. Select **Create repository**.
3. Select **Add file > Upload files**.
4. Open your `my-website` folder. Select `wrangler.jsonc` **and** the `public` folder together and drag them into the upload area.
5. Wait until every file shows. Committing saves a version of your files. Under **Commit changes**, type `First version of my website`, then select **Commit changes**.
6. Check the repository shows `wrangler.jsonc` and a `public` folder at the **top level**.

> [!warning] Check the top level
> If GitHub shows a `my-website` folder that contains `wrangler.jsonc`, the files are one level too deep and Cloudflare won't find them. Delete the repository and upload again. Drag the *contents* of `my-website`, not the folder itself.

*Prefer an app?* **GitHub Desktop** (`desktop.github.com`) does the same thing: **File > Add local repository** → choose your folder → **create a repository** → **Commit to main** → **Publish repository** (keep it private). It's handier if you'll update your site often.

### B3. Connect Cloudflare (15 minutes)

1. In the Cloudflare dashboard, open **Workers & Pages** → **Create** → the option to **import a repository** from Git (sometimes **Continue with GitHub**).
2. Select **Connect GitHub** and give Cloudflare access to **only the selected repository**.
3. Select your repository. Leave the build settings at their defaults: `wrangler.jsonc` tells Cloudflare where the files are.
4. Select **Create and deploy** (or **Save and deploy**). Wait one to two minutes.
5. Open the address Cloudflare shows (ending in `.workers.dev`). Check every page and photo on your phone and computer.

🎉 **Your website is live.**

> [!info] Workers or Pages?
> Cloudflare has two ways to host sites: **Pages** (older) and **Workers** (newer, recommended for new projects). This project uses Workers. Older videos that use Pages will look different.

### B4. Update your site (5 minutes each time)

On GitHub, open the file (e.g. `public/about.html`) → **pencil** icon → make the change → **Commit changes** with a short note like `Updated my prices` → wait a minute or two → refresh your site. To add a photo, open `public/images` → **Add file > Upload files** → commit.

> [!tip] Let AI make the edit
> Paste the page and say: "Add a new photo called `sunset-ballito.jpg` to this page, with the caption 'Sunset at Ballito'. Give me the full updated file." Paste the result into GitHub's editor.

**Made a mistake?** Open **Commits** (the clock icon) on GitHub: every past version is there.

### B5. Add your own domain (optional, 20 minutes plus waiting)

1. **Buy the domain** from a South African registrar (for example 1-grid, Domains.co.za, Truehost or xneelo). Short, easy to spell and say. Buy only the domain: no hosting or website builder.
2. **Move it to Cloudflare:** in Cloudflare, select **Add a domain** → type it → choose the **Free** plan → write down the two **nameservers** it shows (like `anna.ns.cloudflare.com`).
3. At your registrar, replace their nameservers with Cloudflare's two. Save. Then wait: it can take up to 24 hours. Cloudflare emails you when it's active.
4. **Connect it:** in **Workers & Pages**, select your site → **Settings > Domains & Routes** → **Add** → **Custom domain** → type your domain → **Add custom domain**.
5. After a few minutes, open `https://yourdomain.co.za` and check for the padlock. Optionally repeat for `www.yourdomain.co.za`.

### Troubleshooting

| Problem | Likely cause | What to do |
|---|---|---|
| Deployment failed | `wrangler.jsonc` missing, misspelt or not at the top level | Check it matches step A5. Copy the error from Cloudflare's deployment log and ask your AI tool. |
| "404 Not Found" on the home page | Home page isn't `index.html`, or isn't inside `public` | Rename to `index.html` (all lowercase) and put it in `public`. |
| Photos don't show | File name in the HTML doesn't match exactly | `Photo.JPG` and `photo.jpg` are different online. Make them match. |
| My change doesn't show | Not committed, still deploying, or your browser has an old copy | Check GitHub and Cloudflare, then refresh with **Ctrl + F5** (Windows) or **Cmd + Shift + R** (Mac). |
| Domain doesn't work yet | Nameserver changes take up to 24 hours | Wait, and check both nameservers are exactly right. |

## Finish line

- [ ] My site works on my own computer.
- [ ] My site is live on a `.workers.dev` address (or my own domain).
- [ ] I sent the link to one person I trust and asked: "What is the first thing you notice? Is anything unclear?"
- [ ] I made one improvement based on their answer.
- [ ] I added a **My website** page to my second brain: the address, the GitHub repository name, where I bought the domain and the renewal date. (No passwords.)

```quiz
? Where does `wrangler.jsonc` go?
- Inside the `public` folder.
+ In the top `my-website` folder, next to `public`.

? Which of these should you not put on a public website?
- Your work samples.
+ Your home address and your children's school.

? What happens after you commit a change on GitHub?
- Nothing until you phone Cloudflare.
+ Cloudflare publishes the new version automatically, usually within a minute or two.

? Your domain does not work two hours after you changed the nameservers. What now?
+ Wait (it can take up to 24 hours) and check both nameservers.
- Buy a new domain.
```

## Key takeaways

- A simple website is a folder of HTML, CSS and image files. Plan first, start small.
- Write the words from your second brain, then run the yes-man check and the 60-second checklist.
- GitHub stores your files; Cloudflare publishes them. Connect them once, then just edit and commit.
- Hosting is free. A `.co.za` domain costs about R100–R120 a year.
- Turn on two-factor authentication. Record your site details (not passwords) in your second brain.
