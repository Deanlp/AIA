---
title: "Troubleshoot, run it safely and do your 30-day review"
track: "business"
stage: "automation"
order: 5
reading_time: "7 min"
summary: "Fix the failures you'll actually hit, keep your automation safe with a 10-minute weekly check and a breach plan, then decide after 30 days whether to keep, fix or stop it."
---

Most automation failures happen in months 2–4, not week 1 — when logins expire, fields get renamed and nobody's watching. This lesson is how you keep watching without it becoming a job, and how you decide — with numbers — whether it was worth it.

## Part 1 — Troubleshooting

**Always start with the run history:** which step, what data, what error.

| Symptom | Likely cause | Fix |
|---|---|---|
| Nothing happens at all | Trigger not firing: wrong form, wrong label, automation switched off | Check the automation is on; send a fresh test; check the trigger settings |
| "Authentication failed" / "reconnect" | An expired login or a changed password | Reconnect the account; check 2FA prompts |
| A step fails with "field not found" | Someone renamed a form question or CRM field | Re-map the field; avoid renaming fields once live |
| The AI step returns rubbish | The Brain content didn't load, or the format instructions are loose | Check the "get document" step output; tighten the format |
| Duplicates in the CRM | The trigger fired twice, or there's no "find existing contact" step | Use "find or create" instead of "create" |
| Stopped mid-month | Hit the plan's **task limit** | Check usage; reduce steps or upgrade — weigh the cost |
| Email drafts not appearing | Mailbox full, or the draft went to another account | Check storage; check which account is connected |

> [!tip] Ask AI to read the error for you
> Copy the error message and the step's input data from the run history (remove any client details first) and ask: "This step in my [Zapier / Make / Power Automate] automation failed with this error. What does it mean, and what exactly should I check?"

### Edge cases to test on your live automation

- An enquiry with no email address (only a phone number).
- An enquiry in Afrikaans or isiZulu.
- A very long message, or one with an attachment.
- Two enquiries from the same person, five minutes apart.

## Part 2 — Run it safely

### Monitoring

- **Turn on failure alerts** in your automation platform (email or push when a run fails).
- **Weekly 10-minute check** — add it to your Friday slot from the weekly AI rhythm:
  - Any failed runs? Why?
  - Any drafts waiting that you forgot to approve?
  - Spot-check 3 AI outputs — still right?
  - Task usage — near the limit?

### Outages and load-shedding

Decide now what happens when the power or internet is down. Cloud automations usually keep running — but **you** can't approve drafts, so tell customers you'll reply when you're back. A form submitted during an outage still arrives; an email sent from your laptop doesn't. Keep the **offline PDF of your Brain** on your phone.

### Brain page 09 — Automation and agent register

One entry per automation:

```prompt
AUTOMATION: [name]                     Owner: [you]       Live since: [date]
Purpose: [one sentence]
Trigger: [what starts it]
Tools / vendors: [list — matches page 08]
Personal information handled: [fields]
AI step: [what it does; which Brain pages it reads]
Approval point: [where you approve before anything leaves the business]
Failure plan: [how you'll know it failed; what you do]
Last reviewed: [date]
```

### Brain page 10 — POPIA basics and breach steps

```prompt
POPIA BASICS — [Business]                     Last checked: [date]

Information Officer: [name]  Registered with the Information Regulator: [yes / date / not yet]
Where client data lives (systems, not the data): [e.g. Bigin CRM, Zoho Books, Gmail]
Who can access it: [see page 08]
Operators and their data agreements: [vendor — DPA accepted (date) — data stored in]

IF PERSONAL INFORMATION IS COMPROMISED (lost, stolen, accessed by someone who shouldn't have it):
1. Contain it: lock accounts, change passwords, revoke access, switch off affected automations.
2. Notify the Information Regulator and the affected people as soon as reasonably possible (POPIA section 22) — verify the current process and forms on the Regulator's website.
3. Record what happened: date, what data, how many people, what you did.
4. Fix the cause, and update pages 08–10.
```

> [!note] Education, not legal advice
> Verify the section wording and the Information Regulator's current notification process. Get professional help for a real breach.

## Part 3 — Your 30-day review

Thirty days after going live, sit down for half an hour with your run history.

### 1. Run history (last two weeks)

How many runs? How many failed, and why? How many drafts did you approve **unchanged**, **edit** or **reject**? What were the most common edits? Repeated edits are free feedback: they point to a Brain page or an AI instruction that needs fixing at the source.

### 2. Time and money

```prompt
AUTOMATION 30-DAY REVIEW — [name]

Runs: ____   Failed: ____   Drafts approved unchanged: ____   Edited: ____   Rejected: ____
Time it used to take per enquiry: ____ min   Time now (incl. approving): ____ min
Time saved this month: ____ hours × R____ = R____
Costs this month (platform + AI): R____
Net value: R____
Keep / fix / stop?
```

### 3. Fix-it checklist

- [ ] Reconnected any expired accounts.
- [ ] Re-mapped any broken fields.
- [ ] Updated the Brain for the most common edits.
- [ ] Tightened the AI instructions for any odd outputs.
- [ ] Updated Brain page 09 ("Last reviewed" date).

### 4. Decide — and apply the kill rule

- **Add a second automation** — if this one is reliable and worth it, and has run cleanly for about two weeks.
- **Fix and wait** — if it's useful but still breaking.
- **Stop** — if it doesn't save more than it costs, in money *and* in time spent fixing it. That's a good decision, not a failure. An automation you don't trust is worse than none.

### Choosing automation number two

| Area | Next automation |
|---|---|
| Leads and sales | Enquiry triage → CRM → AI draft reply → follow-up reminder after 3 days |
| Invoicing | Job done → draft invoice → payment reminders |
| Customer service | Email and form questions get AI drafts from Brain FAQs, for approval |
| Reviews | New Google review → AI drafts a reply → owner approves |
| Admin | Weekly summary of bookings, sales and unpaid invoices |
| Bookkeeping | Receipt photo → supplier, date, amount, VAT → expense sheet (check every amount) |

> [!warning] Follow-up sequences can be direct marketing
> A "3-day follow-up" to someone who enquired is usually fine as a service reply. Repeated promotional follow-ups need consent or an existing-customer relationship, plus an opt-out (POPIA section 69 — Stage 2, Lesson 6).

Use the value / effort matrix: high value, low effort first.

> [!info] Automations vs agents — and where to get help
> Your automation follows **fixed steps you designed**. An **agent** gets a goal and decides its own steps — more powerful, and riskier. Agents are covered in a separate advanced workshop for owners with a working automation. Stuck with a build? The paid 30-day clinic or done-for-you setup is on the [coaching](/coaching.html) page.

## Do it now

- [ ] I tested at least two edge cases on my live automation, and fixed at least one failure using the run history.
- [ ] Failure alerts are on, and a weekly 10-minute check is in my calendar.
- [ ] I've decided what happens during an outage.
- [ ] Brain page 09 has a register entry for my automation; page 10 has my POPIA basics and breach steps.
- [ ] I completed the 30-day review and decided: add, fix and wait, or stop.

```quiz
? Your automation stops working after you renamed a question on your form. Why?
+ The field mapping still points to the old field name
- Forms can't be renamed
- The AI got confused
> Renaming fields is one of the commonest silent breaks.

? A laptop with access to your CRM is stolen. What's the first step on page 10?
+ Contain it: lock accounts, change passwords, revoke access
- Wait to see if anything happens
- Email all customers a discount
> Contain first; then notify, record and fix.

? Many drafts need the same edit. What does that tell you?
+ The Brain or the AI instructions need updating
- The automation should send without approval
- Nothing

? An automation costs more than it saves. What's the right call?
+ Switch it off — that's a good decision
- Keep it because you built it
- Add more steps
> The kill rule protects your time and money.
```
