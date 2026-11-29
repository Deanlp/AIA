---
title: Think in processes
minutes: 30
summary: Map your enquiry-to-payment process, score each step for automation, and learn what never to automate.
---

> **The promise of this sprint:** make one boring job run by itself. In three weeks, connect AI to your email, forms, calendar or accounting, and leave with an automation working in your business — with you approving anything risky.

> [!note] What this sprint doesn't cover
> **WhatsApp integration is out of scope for now.** Connecting automations to WhatsApp needs provider accounts, business verification, message templates and fees. This sprint uses email, web forms, calendar, CRM and accounting tools. You can still paste an AI-drafted reply into WhatsApp by hand.

## An automation is a process, written down for a machine

Before you automate anything, you need to see the process. Most small businesses run the same chain:

**Enquiry → reply → quote → follow-up → booking → job → invoice → payment → review**

Every arrow is a hand-off where something can be forgotten, delayed or done twice.

## Map your process

```prompt
Help me map one process in my business. Ask me questions one at a time.
The process: from a new enquiry to getting paid.
For each step, find out:
- what starts it (the trigger),
- what I do,
- which tool I use (email, phone, notebook, CRM, accounting app…),
- how long it takes,
- what goes wrong.
At the end, give me a table with one row per step.
```

> [!example] Sipho's map (fictional, extract)
> | Step | Trigger | What happens | Tool | Time | What goes wrong |
> |---|---|---|---|---|---|
> | 1 | Website form or email | Read enquiry, work out the job and area | Gmail | 5 min | Missed at night |
> | 2 | After reading | Reply with call-out price and slots | Gmail / phone | 10 min | Slow reply = lost job |
> | 3 | Customer agrees | Book in diary | Paper diary | 3 min | Double bookings |
> | 4 | After job | Write invoice | Zoho Books | 15 min | Done late at night |
> | 5 | 7 days unpaid | Chase payment | Phone | 10 min | Forgotten |

## The automation scorecard

Score each step 1–3:

| Question | 1 | 3 |
|---|---|---|
| **How often?** | Monthly | Daily |
| **How long?** | 2 minutes | 20+ minutes |
| **How error-prone?** | Rarely goes wrong | Often forgotten or done wrong |
| **How risky if the automation gets it wrong?** | Very risky | Harmless |

Highest total = best automation candidate. Notice the last row is **reversed**: low risk scores high.

## What never to automate

- **Rare tasks** — not worth the setup and maintenance.
- **Emotional conversations** — complaints, bad news, condolences. AI can draft; a person sends.
- **Anything involving changes to bank details or making payments.**
- **Decisions about people** — hiring, credit, cancelling contracts (you'll see why in the Agents Sprint: POPIA section 71).

## Do it now

- [ ] I mapped my enquiry-to-payment process as a table.
- [ ] I scored each step with the automation scorecard.
- [ ] I have a shortlist of 2–3 steps worth automating.

```quiz
? On the scorecard, which step scores highest?
+ Daily, slow, often forgotten, harmless if wrong
- Monthly, quick, rarely wrong, very risky
- Daily, quick, never wrong, very risky
> Frequent, painful, error-prone and low-risk is the sweet spot.

? A customer complains angrily. Should an automation send the reply?
- Yes, if it's polite
+ No — AI may draft it, but a person sends emotional replies
> Emotional conversations need a human.
```
