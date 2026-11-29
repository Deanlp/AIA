---
title: Run it safely — monitoring, registers and breaches
minutes: 30
summary: Failure alerts and a weekly check, load-shedding plans, the kill rule, Brain page 09 (automation register) and page 10 (POPIA basics and breach steps).
---

Most automation failures happen in months 2–4, not week 1 — when logins expire, fields get renamed and nobody's watching. This lesson is how you keep watching without it becoming a job.

## Monitoring

- **Turn on failure alerts** in your automation platform (email or push when a run fails).
- **Weekly 10-minute check** (put it in your Friday rhythm):
  - Any failed runs? Why?
  - Any drafts waiting that you forgot to approve?
  - Spot-check 3 AI outputs — still right?
  - Task usage — near the limit?

## Outages and load-shedding

Decide now what happens when the power or internet is down:

- Cloud automations usually keep running — but **you** can't approve drafts. Are customers told you'll reply when you're back?
- A form submitted during an outage still arrives; an email sent from your laptop doesn't.
- Keep the **offline PDF of your Brain** on your phone.

## Cost and the kill rule

Each month: does this automation save more than it costs — in money *and* in time spent fixing it? If not, **switch it off.** An automation you don't trust is worse than none.

## Brain page 09 — Automation and agent register

One entry per automation (and later, per agent):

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

## Brain page 10 — POPIA basics and breach steps

```prompt
POPIA BASICS — [Business]                     Last checked: [date]

Information Officer: [name]  Registered with the Information Regulator: [yes / date / not yet]
Where client data lives (systems, not the data): [e.g. Bigin CRM, Zoho Books, Gmail]
Who can access it: [see page 08]

IF PERSONAL INFORMATION IS COMPROMISED (lost, stolen, accessed by someone who shouldn't have it):
1. Contain it: lock accounts, change passwords, revoke access, switch off affected automations.
2. Notify the Information Regulator and the affected people as soon as reasonably possible (POPIA section 22) — verify the current process and forms on the Regulator's website.
3. Record what happened: date, what data, how many people, what you did.
4. Fix the cause, and update pages 08–10.
```

> [!note] Education, not legal advice
> Verify the section wording and the Information Regulator's current notification process. Get professional help for a real breach.

## Do it now

- [ ] Failure alerts are on.
- [ ] A weekly 10-minute automation check is in my calendar.
- [ ] I've decided what happens during an outage.
- [ ] Brain page 09 has a register entry for my automation, naming the vendors and personal information.
- [ ] Brain page 10 has my POPIA basics and breach steps.

```quiz
? When do most automation failures happen?
+ Months 2–4, as logins expire and fields change
- In the first hour
- Never, once tested
> That's why the weekly check matters more than the build.

? A laptop with access to your CRM is stolen. What's the first step on page 10?
+ Contain it: lock accounts, change passwords, revoke access
- Wait to see if anything happens
- Email all customers a discount
> Contain first; then notify, record and fix.

? What belongs on page 09 for each automation?
+ Purpose, trigger, vendors, personal information, approval point, failure plan
- The API key
- Customer names
> A register entry, never secrets or client data.
```
