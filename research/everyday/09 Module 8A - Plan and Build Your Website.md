---
type: playbook
author: ai
reviewed: false
status: draft
created: 2026-11-29
summary: Module 8A of AI for Everyday Life. Plan a simple personal website, write its words with AI (using the second brain and yes-man checks), have AI build the HTML and CSS files, set up the project folder, and preview it on your own computer. Part B publishes it with GitHub and Cloudflare.
tags: [ai, training, individuals, course, module, website]
---

# Module 8A — Build your own website, part A: plan and build

**Part of** → [[01 Course Overview]]
**Preceded by** → [[08 Module 7 - Your Second Brain]]
**Followed by** → [[10 Module 8B - Publish with GitHub and Cloudflare]]
**Derived from** → [[09 Website]] (the route Dean used for the academy site)

**Promise:** In 60–90 minutes, plan your website, write it with AI's help, and see it working on your own computer — without learning to code.

> [!warning] You need a laptop or desktop computer for Module 8
> You can plan and write on a phone (steps 1–3), but you need a computer to build and publish the files.

## You will be able to

1. Decide what your website is for and which pages it needs.
2. Write the words with AI, using your second brain, and check them for flattery and mistakes.
3. Ask AI to build the website files.
4. Set up the project folder correctly.
5. Open the website on your own computer and check it.

## Meet Thabo

Thabo was quoted R8,000 to build a portfolio website, plus a monthly hosting fee. He wanted something simple: his best photos, a short story about his work, and a way to contact him. In this module, he builds it himself in an afternoon. In part B, he publishes it for free, and adds his own web address for about R100 a year.

## How a simple website works (2-minute version)

A simple website is a set of files in a folder:

- **HTML files** hold the words and the structure. `index.html` is always the home page.
- **A CSS file** holds the look: colours, fonts, spacing.
- **Images** are your photos.

When someone visits your site, their browser downloads these files and shows them. In part B you will store your files on **GitHub** (a free online home for project files, with a full history of every change) and publish them with **Cloudflare** (a free service that serves your site quickly and securely around the world).

This kind of site is called a **static website**. It has no database and no login. That makes it cheap, fast and very hard to hack — perfect for a portfolio, a CV, a family history or a small side-hustle page.

## Step 1 — Decide what the site is for (10 minutes)

Answer three questions in one sentence each:

1. **Who** will visit? (Possible clients, employers, family, customers.)
2. **What** should they learn or do? (See my work, hire me, read our family story, place an order.)
3. **How** should they contact you? (Email is safest. See the privacy box.)

Typical first sites:

| Site type | Example | Pages |
|---|---|---|
| Portfolio | Thabo's photography | Home, Work (gallery), About, Contact |
| Online CV | Ayesha's job search | One page: profile, experience, skills, contact |
| Family history | Nomsa's family | Home, Our story, Family tree, Photos |
| Side-hustle | Ayesha's baking | Home, Menu and prices, How to order |

> [!tip] Start small
> One to four pages. You can add more later. A finished small site beats an unfinished big one.

> [!warning] Privacy on a public website
> Anyone in the world can read your website. Do **not** publish your home address, ID number, your children's names or school, or your daily routine. Use a dedicated email address for the contact link, not your personal one, if you prefer. Only publish photos of other people if they have agreed.

## Step 2 — Write the words with AI (20 minutes)

Use your second brain from Module 7. Paste your **About me** page, then:

```
I am building a simple personal website. Here is my "About me" note: [paste].
The site is for: [who, what, how — from step 1].
Pages: [list].
Write the text for each page. Use South African English. Keep it short and warm, in my voice. Use headings. Do not invent facts, clients, awards or numbers — where you need a detail you do not have, write [ASK ME] instead.
```

Then apply the yes-man check (Module 4):

```
Now act as a sceptical visitor who has never heard of me. What is unclear, boring or hard to believe on these pages? What is missing that would make you contact me? Be direct.
```

Fix the issues. Fill in every `[ASK ME]`. Then do the 60-second checklist (Module 5) — especially facts and promises.

Save the final text in your second brain under a new page: **Website text**.

## Step 3 — Prepare your images (10 minutes)

1. Choose your best 3–10 photos. Use only photos you took, or have permission to use.
2. Make them smaller. Large photos make a site slow on mobile data. Aim for about 1,600 pixels wide and under 500 KB each. Free tools such as Squoosh (squoosh.app) do this in your browser.
3. Rename each file in lowercase, with dashes and no spaces: `wedding-umhlanga.jpg`, not `IMG 2034 FINAL(2).JPG`.
4. For each photo, write one short sentence describing it. This is the **alt text**: blind visitors' screen readers read it aloud.

## Step 4 — Ask AI to build the files (15 minutes)

Use an AI tool on your computer. Paste your final text, then use this prompt:

```
Build a simple static website for me, as plain HTML and CSS files, with no frameworks, no build step and no external fonts.

Requirements:
- Pages: [list, e.g. index.html (home), work.html, about.html, contact.html].
- One shared stylesheet called style.css.
- Mobile-first. It must look good on a phone.
- A simple navigation menu on every page.
- Colours: [e.g. "calm navy and white" — or "suggest two options"].
- Images are in a folder called images, with these file names and alt text: [list].
- Contact: an email link (mailto) to [email]. No contact form.
- Accessible: good colour contrast, alt text on every image, headings in order.
- A footer with my name and the year.
- Use exactly the text below. Do not add or change content.

[paste your final website text]

Give me each file separately, with its file name as a heading.
```

If the AI tool can create downloadable files, ask it to give you a ZIP file. Otherwise you will copy and paste each file in step 5.

## Step 5 — Set up the project folder (15 minutes)

The folder must look exactly like this. Part B depends on it.

```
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

Do these steps:

1. Make a folder called `my-website` in your Documents folder.
2. Inside it, make a folder called `public`.
3. Inside `public`, make a folder called `images`. Copy your photos into it.
4. For each file that the AI gave you, open a plain-text editor. On Windows, use Notepad. On a Mac, use TextEdit and choose **Format > Make Plain Text**.
5. Paste the file content. Save it in `public` with the exact file name, for example `index.html`.
6. Make sure that Windows did not add `.txt` to the end of the file name.
7. In the `my-website` folder (not in `public`), make one more file called `wrangler.jsonc`. Paste this text into it:

```jsonc
{
  "name": "my-website",
  "compatibility_date": "2026-11-01",
  "assets": {
    "directory": "./public"
  }
}
```

8. Change `my-website` on line 2 to a short name for your site. Use only lowercase letters, numbers and dashes, for example `thabo-photography`.

> [!info] What is wrangler.jsonc?
> It is a small settings file for Cloudflare. It says: "This website's files are in the `public` folder." You do not need to understand it. Just keep it in the top folder, and do not rename it.

> [!tip] Tip for Windows users
> In File Explorer, select **View > Show > File name extensions**. Then you can see whether a file is really `index.html` or secretly `index.html.txt`.

## Step 6 — Preview it on your computer (5 minutes)

1. Open the `public` folder.
2. Double-click `index.html`. It opens in your web browser.
3. Click every menu link. Check that every page opens and every photo shows.
4. Make the browser window narrow, like a phone. Check that it still looks good.
5. Read every word once more.

**Something wrong?** Describe the problem to your AI tool and paste the file that has the problem:

```
My website has a problem: [describe what you see, e.g. "the photos do not show on the Work page"]. Here is the file: [paste]. My folder structure is: [paste the structure from step 5]. What is wrong, and what exactly should I change?
```

## Check yourself

1. **What is the name of the home page file?**
   - a) home.html
   - b) index.html ✅
2. **Where does `wrangler.jsonc` go?**
   - a) Inside the `public` folder.
   - b) In the top `my-website` folder, next to `public`. ✅
3. **Which of these should you not put on a public website?**
   - a) Your work samples.
   - b) Your home address and your children's school. ✅
4. **Why make your photos smaller?**
   - a) So the site loads quickly, especially on mobile data. ✅
   - b) Because GitHub does not accept photos.

## Key takeaways

- A simple website is a folder of HTML, CSS and image files.
- Plan first: who, what, how. Start with one to four pages.
- Write the words from your second brain, then run the yes-man check and the 60-second checklist.
- AI builds the files. You check them.
- Folder structure matters: `wrangler.jsonc` at the top, your site in `public`.

---

## Builder notes (do not publish)

- Add screenshots for steps 5 and 6 on Windows 11 and macOS. Show "File name extensions" in File Explorer.
- Provide a downloadable starter ZIP: `my-website/wrangler.jsonc` and `my-website/public/index.html`, `style.css`, `images/` with one placeholder image. This lets learners skip step 4 if they prefer and edit a template. Make the template original, accessible and phone-first.
- The `wrangler.jsonc` content must match exactly. Re-check against Cloudflare's current "assets-only" example on build day (see [[16 Sources and Fact-Check List]]).
- Show the folder tree as an image as well as text: beginners find the text tree hard to read.
