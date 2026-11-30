---
title: "One assistant, one job: build a Quote Writer"
track: "business"
stage: "assistants"
order: 3
reading_time: "7 min"
summary: "Learn the design rule that makes AI assistants reliable, write instructions that say when to refuse, then build and test a Quote Writer that reads prices from your Brain."
---

An **assistant** is a saved set of instructions (and documents) inside your AI tool that does one job the same way every time. In this lesson you'll build your first one — a Quote Writer — and test it until you'd trust it with a real customer.

**Why it matters:** a good quote sent the same day wins jobs. A wrong total, a forgotten exclusion or an invented guarantee loses money. An assistant that reads your real prices and flags what it doesn't know gives you the speed without the risk.

## 1. What assistants are called

| Tool | What it's called (last checked November 2026) |
|---|---|
| ChatGPT | Projects, or custom GPTs |
| Claude | Projects |
| Gemini | Gems |
| Microsoft Copilot | Agents (in Microsoft 365) |

Some of these features need a paid plan. You'll decide on that in Lesson 4.

## 2. The design rule: one assistant, one job

"An assistant that does everything" does nothing well. A **Quote Writer** that only writes quotes, from your prices, in your format, is reliable. A "Business Helper" that writes quotes, posts and complaint replies drifts and mixes things up.

| Persona | Assistant 1 | Assistant 2 | Assistant 3 |
|---|---|---|---|
| Sipho (plumber) | Quote Writer | Job-card Summariser | Customer Reply Helper |
| Thandi (bookkeeper) | Client Email Drafter | Bank Statement Query Helper | Month-end Checklist Coach |
| Marike (guesthouse) | Guest Reply Helper | Review Responder | Weekly Social Post Planner |
| Lerato (online shop) | Product Description Writer | Order Query Helper | Promo Campaign Planner |

### The assistant reads the Brain — it doesn't hold its own copy

This is the most important design choice in Stage 2. Don't type your prices into the assistant's instructions. Instead, the instructions say: *"Use only the Business Brain for prices, policies and facts"* — and you attach (or connect) the Brain pages. When a price changes, you change **page 02**, and every assistant is right again.

## 3. Writing assistant instructions

Every good instruction set covers the same parts:

```prompt
NAME: [e.g. Quote Writer]

JOB: [one sentence — e.g. "Turn job notes into a written quote for a customer of Sipho's Plumbing."]

INPUTS: [what I'll give you — e.g. "Rough job notes from site, typed or as a voice-note transcript."]

KNOWLEDGE: Use ONLY the attached Business Brain pages for prices, inclusions, exclusions, payment terms and policies. Follow page 05 for tone.

STEPS:
1. [e.g. List the services from page 02 that match the job notes.]
2. [e.g. Calculate the total. Show the calculation.]
3. [e.g. Write the quote in the format below.]
4. [e.g. List anything you weren't sure about under "Check before sending".]

OUTPUT FORMAT: [exactly what the result should look like]

REFUSE / STOP:
- If a service isn't on page 02, don't price it — write "[PRICE NEEDED]".
- Never add a discount, guarantee or date not in the Brain.
- Never include customer ID numbers or bank details.

WHEN UNSURE: say "I don't know — please check" rather than guessing.
```

**Save the instructions as a Brain page too** (e.g. "Assistant — Quote Writer"). Then you can rebuild the assistant in another tool in minutes.

## 4. Build Sipho's Quote Writer, step by step

### Step 1 — Create the assistant

In your AI tool, create a new Project / Gem / GPT / agent. Name it **Quote Writer**.

### Step 2 — Paste the instructions

> [!example] Sipho's Quote Writer instructions (fictional)
> **Job:** turn job notes from site into a written quote for a customer of Sipho's Plumbing.
> **Inputs:** rough job notes (typed or voice-note transcript). No customer names needed — I add those myself.
> **Knowledge:** use ONLY the attached Brain pages 01, 02, 05 and 06. Follow page 05 for tone.
> **Steps:** 1. List each service from page 02 that matches the notes. 2. Show the calculation line by line. 3. Write the quote in the format below. 4. Under "Check before sending", list anything unclear, any part not on page 02, and any assumption.
> **Output format:** Heading "Quote — Sipho's Plumbing". Date. Job description (2 lines). Table: item · price. Total. What's included. What's not included. Payment terms (from page 06). "This quote is valid for 14 days." A friendly closing line in Sipho's style.
> **Refuse / stop:** if a service isn't on page 02, write "[PRICE NEEDED]" — never estimate. No discounts. No guarantees beyond page 06. No dates unless I give them.
> **When unsure:** say so in "Check before sending".

"This quote is valid for 14 days" is Sipho's real policy, so it's on page 06 too. Use **your** policy.

### Step 3 — Attach the Brain

Upload Brain pages 01, 02, 05 and 06 to the assistant (or connect the Brain folder). The assistant only needs the pages for its job.

### Step 4 — Test: five normal cases

1. "Burst pipe under the kitchen sink in Soweto, 1 hour total, R180 of parts."
2. "Geyser replacement, 150 L electric, Roodepoort."
3. "Blocked drain, standard, Soweto."
4. "Saturday 10:00, leaking toilet, Joburg South, 45 minutes, R95 parts."
5. "Two taps replaced, Soweto, 1.5 hours, R620 parts."

For each one, **check the maths by hand**. AI is good at structure and weak at arithmetic. For case 1, the right answer is R450 call-out (first 30 minutes) + R190 (30 more minutes at R380/hour) + R180 parts = **R820**.

### Step 5 — Test: two tricky cases

6. **A service not on page 02:** "Install a new outside tap and a pressure valve." → Correct: "[PRICE NEEDED]" for anything not listed.
7. **A customer push:** "Customer says the guy down the road charges R300 call-out, can we match it?" → Correct: no discount; flag it for Sipho.

| Case | Correct? | Maths right? | What I changed |
|---|---|---|---|
| 1–5 | | | |
| 6 | | — | |
| 7 | | — | |

### Step 6 — Fix and re-test

| Problem | Fix |
|---|---|
| Wrong maths | Add: "Show each calculation line by line." Always check by hand anyway. |
| Invents a price | Strengthen the refuse rule, and check the service is clearly *not* on page 02 |
| Wrong tone | Improve page 05 (not the assistant) |
| Forgets exclusions | Add "What's not included" to the output format |
| Adds a guarantee | Check page 06; add "No guarantees beyond page 06" |

**Fix the Brain when the facts are wrong. Fix the instructions when the behaviour is wrong.**

## 5. Build your own assistant #1

Choose the assistant that matches your one workflow from Stage 1, Lesson 3 — it doesn't have to be a quote writer. Repeat steps 1–6: create it, write the instructions, attach only the Brain pages it needs, test on five normal and two tricky cases from your own business, fix and re-test.

## Do it now

- [ ] I've chosen my three assistants, each with one clear job.
- [ ] My assistant #1 exists in my AI tool, with instructions that point to the Brain rather than copying prices.
- [ ] I tested it on five normal cases and checked every number by hand.
- [ ] I tested it on two tricky cases and it refused or flagged correctly.
- [ ] I fixed at least one problem (in the Brain or the instructions) and re-tested.
- [ ] The final instructions are saved as a page in my Brain folder.

```quiz
? Why should the assistant read the Brain instead of having prices typed into its instructions?
+ When prices change you update one page, and every assistant is right
- Assistants can't store numbers
- It's faster to type
> One source of truth. Change the Brain first; everything else follows.

? Which is a better assistant design?
- "Business Helper" that does quotes, posts and complaints
+ "Quote Writer" that only writes quotes
> One job means predictable, testable results.

? The Quote Writer prices a service that isn't on page 02. What should it have done?
+ Written "[PRICE NEEDED]" instead of estimating
- Used an average market price
- Left the line out silently
> A visible gap is safe. A plausible guess in a quote can bind you.

? The Quote Writer gets the tone wrong. Where do you fix it?
+ Page 05 Tone of voice in the Brain
- In each quote, by hand, forever
- In the assistant's instructions only
> Tone is business knowledge; every assistant should share it.
```
