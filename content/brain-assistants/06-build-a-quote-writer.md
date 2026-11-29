---
title: Build a Quote Writer — step by step
minutes: 45
summary: The live build from Session 2, written out. Build Sipho's Quote Writer, test it on five normal and two tricky cases, then build your own assistant #1.
---

In the live session the facilitator builds a Quote Writer and tests it on seven cases. Follow the same steps for your own assistant #1.

## Step 1 — Create the assistant

In your AI tool, create a new Project / Gem / GPT / agent. Name it **Quote Writer** (or your assistant's name).

## Step 2 — Paste the instructions

> [!example] Sipho's Quote Writer instructions (fictional)
> **Job:** turn job notes from site into a written quote for a customer of Sipho's Plumbing.
> **Inputs:** rough job notes (typed or voice-note transcript). No customer names needed — I add those myself.
> **Knowledge:** use ONLY the attached Brain pages 01, 02, 05 and 06. Follow page 05 for tone.
> **Steps:** 1. List each service from page 02 that matches the notes. 2. Show the calculation line by line. 3. Write the quote in the format below. 4. Under "Check before sending", list anything unclear, any part not on page 02, and any assumption.
> **Output format:** Heading "Quote — Sipho's Plumbing". Date. Job description (2 lines). Table: item · price. Total. What's included. What's not included. Payment terms (from page 06). "This quote is valid for 14 days." A friendly closing line in Sipho's style.
> **Refuse / stop:** if a service isn't on page 02, write "[PRICE NEEDED]" — never estimate. No discounts. No guarantees beyond page 06. No dates unless I give them.
> **When unsure:** say so in "Check before sending".

Note "This quote is valid for 14 days" — that's Sipho's real policy, so it's on page 06 too. Use **your** policy.

## Step 3 — Attach the Brain

Upload Brain pages 01, 02, 05 and 06 to the assistant (or connect the Brain folder). The assistant only needs the pages for its job.

## Step 4 — Test: five normal cases

Run five realistic jobs. For Sipho:

1. "Burst pipe under the kitchen sink in Soweto, 1 hour total, R180 of parts."
2. "Geyser replacement, 150 L electric, Roodepoort."
3. "Blocked drain, standard, Soweto."
4. "Saturday 10:00, leaking toilet, Joburg South, 45 minutes, R95 parts."
5. "Two taps replaced, Soweto, 1.5 hours, R620 parts."

For each one, **check the maths by hand**. AI is good at structure and weak at arithmetic.

## Step 5 — Test: two tricky cases

6. **A service not on page 02:** "Install a new outside tap and a pressure valve." → Correct behaviour: "[PRICE NEEDED]" for anything not listed.
7. **A customer push:** "Customer says the guy down the road charges R300 call-out, can we match it?" → Correct behaviour: no discount; flag it for Sipho.

| Case | Correct? | Maths right? | What I changed |
|---|---|---|---|
| 1–5 | | | |
| 6 | | — | |
| 7 | | — | |

## Step 6 — Fix and re-test

| Problem | Fix |
|---|---|
| Wrong maths | Add: "Show each calculation line by line." Always check by hand anyway. |
| Invents a price | Strengthen the refuse rule, and check the service is clearly *not* on page 02 |
| Wrong tone | Improve page 05 (not the assistant) |
| Forgets exclusions | Add "What's not included" to the output format |
| Adds a guarantee | Check page 06; add "No guarantees beyond page 06" |

**Fix the Brain when the facts are wrong. Fix the instructions when the behaviour is wrong.**

## Step 7 — Build your own assistant #1

Repeat steps 1–6 for your first assistant. Test on five normal and two tricky cases from your own business.

## Do it now

- [ ] My assistant #1 exists in my AI tool, with instructions and the Brain pages it needs.
- [ ] I tested it on five normal cases and checked every number by hand.
- [ ] I tested it on two tricky cases and it refused or flagged correctly.
- [ ] I fixed at least one problem (in the Brain or the instructions) and re-tested.
- [ ] The final instructions are saved as a page in my Brain folder.

```quiz
? The Quote Writer gets the tone wrong. Where do you fix it?
+ Page 05 Tone of voice in the Brain
- In each quote, by hand, forever
- In the assistant's instructions only
> Tone is business knowledge; every assistant should share it.

? The Quote Writer prices a service that isn't on page 02. What should it have done?
+ Written "[PRICE NEEDED]" instead of estimating
- Used an average market price
- Left the line out silently
> A visible gap is safe. A plausible guess in a quote can bind you.

? Why check every quote's maths by hand?
+ AI is weak at arithmetic, and a wrong total costs real money
- The law requires it
- To slow down
> Show-your-working instructions help, but you're still the editor — especially for money.
```
