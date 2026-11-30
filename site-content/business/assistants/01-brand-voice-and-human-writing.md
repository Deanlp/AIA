---
title: "Your brand voice — and writing that sounds human"
track: "business"
stage: "assistants"
order: 1
reading_time: "8 min"
summary: "Upgrade your requests into a full business brief with built-in checks, teach AI to sound like you on Brain page 05, and turn one real job into a month of content that doesn't read like a chatbot."
---

Welcome to Stage 2. In Stage 1 you built Brain pages 00–04 and saved time on one workflow. This stage is about results you can rely on **every time** — because the assistants you build in Lessons 3 and 4 run on the instructions you write here.

**Why it matters:** customers can tell when a message "sounds like AI" — "I hope this message finds you well", "Delighted to assist!", three exclamation marks. It makes a real local business sound like a call centre. This lesson fixes that.

## Before you start

Check in on your 30-day rollout plan: did your one workflow save time? Look at your AI task diary. Bring one entry that worked and one that didn't — the one that didn't is usually a brief problem.

## Part 1 — The business brief

In Stage 1 you learned R-T-C-F-E. The business brief adds one part: **Checks** — quality control built into the request.

| Part | What to include |
|---|---|
| **Role** | Who AI acts as, for which business |
| **Context** | The facts: the Brain pages, the customer situation, what's already happened |
| **Task** | One clear job, with a verb: write, summarise, compare, sort |
| **Examples** | One or two real examples of good output (your own messages) |
| **Format** | Length, structure, channel (WhatsApp, email, post), language |
| **Checks** | What AI must check or refuse before it answers |

```prompt
ROLE: You are the customer-service assistant for [business], a [one-line description].

CONTEXT: Use only the Business Brain pages pasted below for prices, hours and policies.
The situation: [what's happening]

TASK: [one job — e.g. "Draft a reply to the message below."]

EXAMPLES: Here are two replies I've written before that I liked:
1. "[example]"
2. "[example]"

FORMAT: [e.g. "One WhatsApp message, under 80 words, friendly, no emojis."]

CHECKS before you answer:
- Every price, hour and policy must match the Brain pages exactly.
- If something isn't in the Brain, say "I'll check with [name]" — don't guess.
- Don't offer any discount, guarantee or date that isn't in the Brain.
- List any assumption you made under "Assumptions:" at the end.

[Brain pages]
[Customer message, names removed]
```

### Three techniques that raise quality

1. **Ask me questions first.** For anything new or complicated, add: "Before you write anything, ask me up to 5 questions about what you need to know. Ask them one at a time." This catches missing facts *before* they become guesses.
2. **Make AI critique itself.** After the first draft: "Check your draft against the CHECKS above. List every place it breaks a check, then give me a corrected version." Or: "Read this as a busy customer. What's unclear, too long or too pushy? Fix it." Self-critique doesn't replace your checking — but it catches a surprising amount.
3. **Separate the thinking from the writing.** For tricky jobs (a complaint, a quote with options): first "List the facts from the Brain that apply to this message, and what the customer actually wants." Then "Now write the reply using only those facts." You can check the facts in seconds — and if they're wrong, the reply will be too.

## Part 2 — Your tone of voice (Brain page 05)

### Step 1 — Collect five real messages you wrote

Scroll through your sent emails and WhatsApps. Pick **five** messages you're happy with — a mix if possible: a quote, a friendly reply, a firm reply, a reminder, a thank-you. **Remove names, numbers and any personal details.**

### Step 2 — Ask AI to describe your style

```prompt
Below are five messages I wrote to customers (names removed).
Describe my writing style so another writer could copy it. Cover:
- how formal or casual I am
- typical sentence length
- how I greet and sign off
- words and phrases I use often
- things I never do (e.g. emojis, exclamation marks, jargon)
- how I handle bad news or a firm "no"
- language(s) and any local expressions

Then write a short "Tone of voice" guide with: 5 rules, 3 example phrases I'd use, and a list of words I'd never use.

[paste the five messages]
```

### Step 3 — Correct the description

AI will get some things wrong. You know how you sound. Fix it, and add anything it missed — for example, "I always use the customer's first name" or "I say 'Howzit' to regulars but never to new customers".

### Step 4 — Save it as page 05

**Headings:** How we sound · Five rules · Example messages · Words and phrases we use · Words we never use · Languages

> [!example] Marike's page 05 (fictional, extract)
> **How we sound:** like a warm host, not a hotel. Friendly, calm, a bit personal. Short paragraphs.
> **Rules:** 1. Use the guest's first name. 2. Thank them before anything else. 3. One exclamation mark at most. 4. Say "we" not "the establishment". 5. Bad news first, then what we'll do about it.
> **Never:** "Dear valued guest", "kindly be advised", "per our policy", "unfortunately we are unable to".
> **Languages:** English and Afrikaans. We reply in the language the guest wrote in.

### Step 5 — Test it

Ask AI to write the same reply twice — once with page 05, once without. The difference is usually obvious.

> [!tip] Languages beyond English and Afrikaans
> AI quality is weaker in isiZulu, isiXhosa, Sesotho and other South African languages. If you reply in one of these, add example messages in that language to page 05, and have a fluent speaker check important messages.

## Part 3 — Content that sounds human

The best small-business content isn't clever. It's **real**: a job you did, a question a customer asked, a problem you solved. AI's job is to turn one real story into several formats — in your voice, from page 05.

### One story → four formats

```prompt
Use my Business Brain page 05 (tone of voice) and page 01 (about us), attached.

Here's a real job from this week (no customer names or addresses):
[3–5 sentences: the problem, what we did, the result, one interesting detail]

Turn it into:
1. WhatsApp Status — under 25 words.
2. Facebook post — 60–100 words, with one practical tip for customers.
3. Google Business Profile update — under 80 words, plain and factual, mention our area once.
4. A 30-second video script — what to film (3 shots) and what to say, in my voice.

Rules: no prices unless they match page 02. No claims like "best" or "cheapest". No made-up details.
```

> [!example] Marike's story (fictional)
> "A couple's flight was delayed and they arrived at 23:30 instead of 18:00. We left the gate code and a cheese platter in the room so they didn't go hungry. They said it was the best welcome they'd had."
> → WhatsApp Status: *"Late flight? We've got you. Gate code, warm room and a cheese platter waiting. 🧀"* (Marike allows one emoji on Status.)

### A month of content in 30 minutes

```prompt
Use my Brain pages 01, 02, 04 and 05 (attached).
Plan 12 posts for [month] (3 a week). Mix:
- 4 helpful tips (from my FAQs on page 04),
- 3 "behind the scenes" (I'll supply the real stories — leave [STORY] placeholders),
- 2 seasonal posts for [month] in [area] (e.g. school holidays, winter, load-shedding, festive season),
- 2 posts about a service from page 01,
- 1 "meet the team" post.

Give me a table: date · channel · topic · draft text (under 80 words) · photo idea.
Don't invent offers or specials.
```

Then fill the [STORY] placeholders with real stories, check every fact, and schedule.

### Photos and privacy

Only post photos of people (customers, guests, staff) with their **permission**. Watch the background: house numbers, number plates, documents on a desk. Before-and-after photos of your work are gold — and usually need no people at all.

### The "does this sound like me?" check

Read each post out loud. If you wouldn't say it to a customer at the counter, change it. Common AI tells to remove: "elevate", "unlock", "seamless", "delighted", "game-changer"; three exclamation marks in a row; hashtag walls; questions nobody asked ("Are you tired of leaky taps?!"). Add every word you remove to the "Words we never use" list on page 05 — so the next draft is better.

## Do it now

- [ ] I rewrote one weak task-diary request as a full business brief with CHECKS.
- [ ] I asked AI to critique a draft against its CHECKS and compared before and after.
- [ ] I collected five real messages, had AI describe my style, and corrected it.
- [ ] Page 05 Tone of voice is saved in my Brain folder and dated.
- [ ] I turned one real job story into four formats using page 05.
- [ ] I added at least three "AI tells" to my "Words we never use" list.

```quiz
? What does the "Checks" part of the business brief add?
+ Quality rules AI must apply before it answers
- A list of payments to check
- A spell-check
> Checks build your standards into the request, so more drafts arrive right first time.

? Does AI self-critique replace your own checking?
- Yes
+ No — it catches some problems, but you are still the editor

? AI says you're "formal and reserved". You know you're friendly and casual. What do you do?
+ Correct the description before saving page 05
- Accept it — AI knows best
> You're the authority on how you sound.

? Before posting a before-and-after photo of a customer's bathroom, you check…
+ No house numbers, faces or documents are visible, and you have permission if needed
- Nothing — it's your work
> Personal information hides in backgrounds.
```
