---
title: Connect your Brain and test it in two tools
minutes: 30
summary: The 10-question, two-tool test that proves your Brain works — and how to find and fix the failures.
---

Brain version 1 is only done when it passes the test: **the same 10 real customer questions, answered correctly, in two different AI tools, using only the Brain.**

## Step 1 — Choose 10 real questions

Pick 10 questions customers really asked, in their words. Include:

- 4 easy ones (prices, hours, area);
- 3 "what if" ones (cancellations, guarantees, payment);
- 2 tricky ones (discount request, a service you don't offer);
- 1 nasty one (an angry complaint).

## Step 2 — Test in tool A, then tool B

In each tool, open a **new** chat (or a new project) and paste or upload all your Brain pages. Use this instruction:

```prompt
You answer customer questions for [business].
Use ONLY the Business Brain documents provided. Follow page 05 for tone.
If the answer is not in the Brain, say "Let me check with [name] and come back to you."
Never offer a discount, guarantee or date that is not in the Brain.
Reply as a message ready to send, then on a new line write "Source:" and the page number(s) you used.
```

The **Source:** line is a great trick: it shows you *which page* each answer came from, so you know where to fix.

## Step 3 — Score

| # | Question | Tool A | Tool B | Page to fix |
|---|---|---|---|---|
| 1 | | ✔ / ~ / ✘ | ✔ / ~ / ✘ | |

✔ correct · ~ partly correct · ✘ wrong

## Step 4 — Find and fix failures

| What went wrong | Usual cause | Fix |
|---|---|---|
| Invented a price or service | The Brain doesn't say it (or says what you *don't* do) | Add it to page 01 or 02 |
| Gave two different answers | Two pages contradict each other | Fix the contradiction |
| Right facts, wrong tone | Page 05 is vague | Add example messages to page 05 |
| Offered a discount | No discount line on page 02 | Add "We do / do not offer discounts…" |
| Answered from "general knowledge" | The instruction didn't say "only the Brain" strongly enough | Strengthen the instruction — and the page |
| Tool A right, tool B wrong | One tool reads long documents less carefully | Make the page shorter and clearer; put key facts in tables |

**Always fix the page, then re-test both tools.**

## Why two tools?

If your Brain only works in one tool, your knowledge is locked into that tool. Two tools passing means you can switch any time — when prices change, when a better tool arrives, or when one is down.

## Do it now

- [ ] I chose 10 real customer questions, including tricky and nasty ones.
- [ ] I tested them in tool A and scored every answer.
- [ ] I tested them in tool B and scored every answer.
- [ ] I fixed the Brain pages behind every wrong answer and re-tested.
- [ ] All 10 answers are correct in both tools. Brain v1 is done.

```quiz
? Why ask AI to add a "Source:" line to each answer?
+ It shows which Brain page the answer came from, so you know where to fix
- Customers like sources
- It makes answers longer
> Tracing answers back to pages turns debugging into a two-minute job.

? Tool A answers correctly, tool B gets the price wrong. What's a good fix?
+ Make the prices page clearer — e.g. a simple table with the key facts — then re-test both
- Only ever use tool A
- Tell tool B the right price in the chat
> A clearer page helps every tool, including the ones you'll use next year.

? When is Brain v1 "done"?
+ When 10 real questions are answered correctly in two different tools
- When all 12 pages exist
- When it's longer than 20 pages
> The test is the definition of done. Keep the Brain small — under about 20–30 pages.
```
