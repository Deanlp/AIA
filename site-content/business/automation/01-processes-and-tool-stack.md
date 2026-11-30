---
title: "Map your process, check your tools, pick one automation"
track: "business"
stage: "automation"
order: 1
reading_time: "7 min"
summary: "Map your enquiry-to-payment process, score each step for automation, find the automation your tools already include, and choose one job to make run by itself — with you approving anything risky."
---

> [!info] Optional Level 2: Workflows & Automation
> This stage is for owners who've finished Stages 1 and 2 and have one assistant they wish "just ran by itself". It's more technical: you'll connect tools to each other. Take it at your own pace — or skip it. Everything in Stages 1 and 2 keeps working without it.

**The promise of this stage:** make one boring job run by itself. Connect AI to your email, forms, calendar or accounting, and leave with one automation working in your business — with you approving anything risky.

> [!note] What this stage doesn't cover
> **WhatsApp integration is out of scope for now.** Connecting automations to WhatsApp needs provider accounts, business verification, message templates and fees. This stage uses email, web forms, calendar, CRM and accounting tools. You can still paste an AI-drafted reply into WhatsApp by hand.

## 1. Think in processes

**Why it matters:** an automation is a process written down for a machine. If you can't describe the steps, the machine can't follow them — and you'll automate a mess.

Most small businesses run the same chain:

**Enquiry → reply → quote → follow-up → booking → job → invoice → payment → review**

Every arrow is a hand-off where something can be forgotten, delayed or done twice.

### Map your process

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

### The automation scorecard

Score each step 1–3:

| Question | 1 | 3 |
|---|---|---|
| **How often?** | Monthly | Daily |
| **How long?** | 2 minutes | 20+ minutes |
| **How error-prone?** | Rarely goes wrong | Often forgotten or done wrong |
| **How risky if the automation gets it wrong?** | Very risky | Harmless |

Highest total = best candidate. The last row is **reversed**: low risk scores high.

### What never to automate

- **Rare tasks** — not worth the setup and maintenance.
- **Emotional conversations** — complaints, bad news, condolences. AI can draft; a person sends.
- **Anything involving changes to bank details or making payments.**
- **Decisions about people** — hiring, credit, cancelling contracts. POPIA section 71 limits decisions made about people purely by automated means.

## 2. Your stack — built-in automation first

| Job | Common small-business tools in SA |
|---|---|
| Email & calendar | Gmail / Google Workspace, Outlook / Microsoft 365 |
| Forms | Google Forms, Microsoft Forms, your website's form |
| CRM (customers and jobs) | Zoho Bigin, HubSpot (free CRM), a spreadsheet |
| Accounting | Sage Business Cloud, Xero, Zoho Books, QuickBooks |
| Payments | Yoco, PayFast, SnapScan, Ozow |
| Files | Google Drive, OneDrive |

### How tools talk, without code

Every automation is the same shape: **When [trigger] happens in tool A → do [action] in tool B.**

- "When a form is submitted → create a contact in Bigin."
- "When an invoice is 7 days overdue → send a reminder email."
- "When an email arrives with 'quote' in the subject → label it and add a task."

Tools connect through **connectors** (also called integrations or apps) that you switch on with a login — no programming.

### Check what you already pay for

| Tool | Built-in automation (last checked November 2026) |
|---|---|
| Gmail | Filters and labels; templates; scheduled send |
| Outlook / Microsoft 365 | Rules; **Power Automate** (included in many business plans) |
| Zoho Bigin / Zoho apps | Workflows; **Zoho Flow** for joining Zoho and other apps |
| HubSpot (free) | Basic follow-up tasks and email templates (more on paid plans) |
| Xero / Sage / Zoho Books | Invoice reminders; recurring invoices; bank rules |
| Google Forms + Sheets | Responses into a sheet; email notifications |

**Use Zapier or Make only to join tools that don't talk to each other.** They're excellent — but every extra tool is another login, another bill and another thing that can break.

### The stack cost box

| Item | Typical cost (check current prices) |
|---|---|
| Automation built into tools you already pay for | **R0 extra** |
| Zapier or Make paid plan (needed for multi-step automations — Zapier's free plan allows two-step automations only) | about **US$10–30 a month ≈ R165–R500** |
| The AI step: the platform's built-in AI credits **or** your own OpenAI/Anthropic API key (separate account, billed in USD by card) | Usage-based; usually small for a small business. Try the platform's credits first. |

> [!tip] The kill rule
> If an automation doesn't save more than it costs — in money *and* in time spent fixing it — switch it off.

**Phone or laptop?** On a laptop you can use built-in automation plus Zapier or Make. On a phone only, stick to Google Forms and the automation built into your CRM or accounting app, using ready-made templates.

## 3. Pick your one automation

From your scorecard shortlist, pick **one**. Good first automations:

- **Enquiry triage:** form or email enquiry → AI extracts details → CRM record → AI drafts a reply → you approve.
- **Review replies:** new Google review → AI drafts a reply → you approve.
- **Invoice reminders:** invoice overdue → AI drafts a polite reminder → you approve.
- **Weekly summary:** every Friday → bookings, sales and unpaid invoices summarised in one email to you.

Write it as one sentence:

> "**When** [trigger] **in** [tool], AI **[classifies / extracts / drafts / summarises]** using the Brain, **then** [action] **in** [tool], **and I approve** before [anything leaves the business]."

> [!example] Sipho's sentence
> "When an enquiry arrives by website form or email, AI extracts the job details and urgency, a contact and job are created in Bigin, and AI drafts a reply with prices from the Brain and open time slots — and I approve the email draft on my phone before it's sent."

## 4. Connect your accounts — after Lesson 2

Connections and permissions cause most early failures, so get them working **before** you build. But do Lesson 2's security baseline first, because connecting tools means one stolen password can reach everything. Then:

1. Sign in to your automation platform (built-in tool, Zapier or Make) with your chosen account.
2. Connect each tool your automation needs: email, form, CRM, calendar, Drive (for the Brain).
3. Read every permission screen. Choose the narrowest access offered.
4. Run each connector's **test** ("test connection").
5. Record each connection on Brain page 08 (Lesson 2).

Stuck? The paid **setup clinic** can help — see [coaching](/coaching.html).

## Do it now

- [ ] I mapped my enquiry-to-payment process as a table and scored each step.
- [ ] I listed every tool in my stack and checked what built-in automation each offers.
- [ ] I filled in my own stack cost box, in Rand.
- [ ] I've chosen one automation and written it as one sentence, including the approval step.

```quiz
? On the scorecard, which step scores highest?
+ Daily, slow, often forgotten, harmless if wrong
- Monthly, quick, rarely wrong, very risky
- Daily, quick, never wrong, very risky
> Frequent, painful, error-prone and low-risk is the sweet spot.

? A customer complains angrily. Should an automation send the reply?
- Yes, if it's polite
+ No — AI may draft it, but a person sends emotional replies

? When should you use Zapier or Make?
- For every automation
+ To join tools that don't already talk to each other
- Never
> Built-in automation first — fewer logins, bills and breakages.

? What should every first automation sentence include?
+ An approval step before anything leaves the business
- A WhatsApp integration
- At least five tools
```
