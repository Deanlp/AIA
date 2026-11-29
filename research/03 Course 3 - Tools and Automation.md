---
type: playbook
author: ai
reviewed: false
status: draft
created: 2026-10-24
updated: 2026-10-25
aliases: [Automation Sprint, Course 3 - Automation Sprint]
summary: Course 3 — the Automation Sprint. Three live teach-and-show sessions of 2 hours over three weeks. Setup and 30-day clinics are sold separately. Result: one automation live in the business, with an AI step that reads the Business Brain and an owner-approval step. Phone and laptop tracks. WhatsApp integration is out of scope (parked).
tags: [ai, training, small-business, south-africa, curriculum, sprint, automation]
---

# Course 3 — Automation Sprint

**Part of** → [[00 SMME AI Academy - Overview]] (Program 1)
**Preceded by** → [[02 Course 2 - Getting the Most from AI]] (Brain & Assistants Sprint)
**Depends on** → [[05 Business Brain]]
**Enables** → [[04 Program 2 - AI Agents for SMMEs]] (AI Agents Sprint)

> **Promise to the learner:** "Make one boring job run by itself. In three weeks, connect AI to your email, forms, calendar or accounting. Leave with an automation working in your business."

> [!note] WhatsApp integration is out of scope (parked 2026-10-25)
> This sprint does not connect automations to WhatsApp. Integrating WhatsApp involves more than the other tools: provider accounts, business verification, message templates and fees. Dean will research it before deciding whether to teach it. Automations here use email, web forms, calendar, CRM and accounting tools. Owners may still paste an AI-drafted reply into WhatsApp by hand.

## Sprint facts

| Item | Detail |
|---|---|
| Format | 3 live online teach-and-show sessions of 2 hours (one per week), recorded. Paid add-ons: a setup clinic and a 30-day clinic ([[07 Coaching and Services]]). |
| Honest time cost | About 3–4 hours per week including building; about 12 hours in total |
| Tracks | **Laptop track:** built-in automation + Zapier or Make. **Phone track:** Google Forms and the automation built into the CRM or accounting app, with done-with-you templates. **Each cohort runs one track only.** The tracks are never taught in the same room (second council, 2026-10-25). The pre-survey assigns each learner to a cohort. |
| Group size | Teach and show, up to ~40. No 1:1 attention. |
| Prerequisite | The Brain & Assistants Sprint (Brain v1), or a placement check |
| Price | To set. Hypothesis: anchor on R550 per session. The setup clinic, the 30-day clinic and done-for-you setup are sold separately. |
| Result | One automation live, with an AI step that reads the Brain and an owner-approval step. Brain pages 08–10 updated. |

**Stack cost box (show before sign-up; dated, in Rand; assumptions, verify for each cohort)**

| Item | Typical cost |
|---|---|
| Automation built into tools you already pay for | R0 extra |
| Zapier or Make paid plan (needed for multi-step automations; Zapier's free plan allows two steps only) | about $10–30 per month (≈ R180–R550) |
| AI step: the platform's own AI credits, **or** your own OpenAI / Anthropic API key (a separate account billed in USD by card) | Usage-based; usually small. Use the platform's credits first; an API key is optional. |
## Learning outcomes

1. Map a business process and pick the step worth automating.
2. Explain triggers, actions, filters and data fields in plain words.
3. Build, test and monitor an automation with an AI step that reads the Business Brain.
4. Add an owner-approval step where an error would cost money or reputation.
5. Check personal-information flows and set up a security baseline.

---

## Session 1 — Map it, check your stack, lock it down

| Time | Segment |
|---|---|
| 0:00–0:30 | **Think in processes.** Trigger → steps → outcome (enquiry → reply → quote → follow-up → invoice → payment). Automation scorecard: how often, how long, how error-prone, how risky if wrong. Do not automate rare tasks or emotional conversations. |
| 0:30–1:00 | **Your stack.** Email, calendar, forms, CRM (Bigin, HubSpot free), accounting (Sage, Xero, Zoho Books), payments (Yoco, PayFast, SnapScan, Ozow). How tools talk, without code. **Built-in automation first** (Zoho Flow / Bigin workflows, Gmail filters, Xero or Sage rules, Power Automate). Use Zapier or Make only to join tools that do not talk to each other. |
| 1:00–1:10 | **Break** |
| 1:10–1:40 | **Security baseline** (see below) |
| 1:40–2:00 | Pick your one automation; homework |

**Security baseline:**
- One login per person, with no shared staff passwords.
- A password manager.
- 2FA on every account.
- A dedicated automation account with narrow access. Read the permission screen, because connectors often ask for the whole Drive or mailbox.
- API keys stay in the platform. Never put them in the Brain or in chats.
- **Rule:** no automation ever acts on a change of bank details.

**Homework:** map your enquiry-to-payment process. Fill in Brain page 08 (tools and access register). Connect your accounts with the step-by-step setup guide in the pack. Connections and permissions cause most early failures. If you get stuck, the paid **setup clinic** is available.

---

## Session 2 — Build it with an AI step and an approval step

| Time | Segment |
|---|---|
| 0:00–0:30 | Building blocks: trigger → filter → action → notification. Data fields and mapping. Test with fake data; check the run history. |
| 0:30–1:00 | **The AI step:** classify, extract, draft or summarise. A "get document content" step reads the **Brain**, so the automation uses the same facts as your assistants. It gets read-only access to the Brain folder only. Ask for fixed output formats. |
| 1:00–1:10 | **Break** |
| 1:10–1:30 | **When personal information must flow** (see below) |
| 1:30–2:00 | The facilitator builds Sipho's automation live, end to end. Learners follow along on their own track. |

**When personal information must flow.** The traffic light covers pasting into a chat. Automations must move client names and addresses between tools, so check four things first:
- **Purpose:** the data is needed for this job.
- **Minimum:** move only the fields you need.
- **Operator:** the vendor processes data for you and must offer a data processing agreement (POPIA section 21).
- **Cross-border:** if the vendor stores data outside South Africa, check the section 72 conditions, usually in its terms.

Verify the section wording. *Education, not legal advice.*

**Owner-approval pattern:** AI saves a draft (email draft or CRM note) → the owner taps approve → it sends.

**Example (Sipho):**
1. An enquiry arrives by website form or email.
2. AI extracts the job details and urgency.
3. A CRM record is created.
4. AI drafts a reply with prices from the Brain and the open time slots.
5. Sipho approves the email draft on his phone, and it sends.

**Homework:** turn it on with real data; check the run history every day.

---

## Session 3 — Run it safely and show it

| Time | Segment |
|---|---|
| 0:00–0:30 | **Troubleshooting showcase:** the facilitator walks through the most common failures from the chat and fixes 2 live |
| 0:30–1:00 | **Pick your next automation** (see the ideas below) |
| 1:00–1:10 | **Break** |
| 1:10–1:45 | **Run it safely** (see below) |
| 1:45–2:00 | Offer coaching (clinic, done-for-you setup) and the AI Agents Sprint |

**Ideas for your next automation, by area:**

| Area | Next automation |
|---|---|
| Leads and sales | Enquiry triage → CRM → AI draft reply → follow-up reminder after 3 days |
| Invoicing | Job done → draft invoice → payment reminders |
| Customer service | Email and form questions get AI drafts from the Brain FAQs, for approval |
| Reviews | New Google review → AI drafts a reply → the owner approves |
| Admin | Weekly summary of bookings, sales and unpaid invoices |
| Bookkeeping | Receipt photo → supplier, date, amount and VAT → expense sheet |

Follow-up sequences are direct marketing: they need consent or an existing customer, plus an opt-out (see the Brain & Assistants Sprint).

**Run it safely:**
- **Monitoring:** turn on failure alerts and do a weekly 10-minute check.
- **Common breaks:** expired logins, renamed fields, task limits, full mailboxes.
- **Outages:** decide what happens during load-shedding.
- **Cost:** kill any automation that does not save more than it costs.
- **Register entry** on Brain page 09: purpose, trigger, data, vendor, approval point, failure plan.
- **Breach one-pager** on Brain page 10:
  1. Lock accounts and change passwords.
  2. Tell the Information Regulator and the affected people as soon as reasonably possible (section 22; verify).
  3. Record what happened.

## 30-day review (self-guided; the clinic is a paid add-on)

- Review two weeks of run history with the checklist in the pack.
- Fix what broke, using the fix-it checklist.
- Decide whether to add a second automation or to stop.
- If you are stuck, book the 30-day clinic or done-for-you setup ([[07 Coaching and Services]]).

---

## Self-check (in the pack)

There is no facilitator assessment. Learners tick their own progress. The certificate is for attendance.

- [ ] One automation runs on real data, with an AI step that reads the Brain and an owner-approval step.
- [ ] The Brain page 09 entry names the vendor and the personal information the automation handles.
- [ ] The breach one-pager is on Brain page 10.
- [ ] I can explain one failure or edge case and the fix.

## Facilitator notes

- Most failures come in months 2–4, after the sprint. Offer a paid monthly **fix-it clinic** or retainer. It helps learners and gives the academy recurring revenue.
- Keep ready-made templates (blueprints) for each idea in the table above, for learners to import.
- n8n is mentioned only as a technical option: self-hosting needs security hardening that this audience cannot maintain.
- Possible real case study: Happy Home Appliance Repairs (Bigin CRM, Zoho Books, Gmail). This is Dean's decision.
- Bridge to the AI Agents Sprint: an automation follows fixed steps; an agent decides its own steps.
