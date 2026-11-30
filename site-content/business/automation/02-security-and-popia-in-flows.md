---
title: "Lock it down: security and POPIA when data flows"
track: "business"
stage: "automation"
order: 2
reading_time: "6 min"
summary: "Set a security baseline before you connect anything, then run four POPIA checks — purpose, minimum, operator and cross-border — on every automation that moves client details."
---

Automations connect your tools to each other. That's powerful — and it means one stolen password can now reach everything, and client names and addresses now move between systems without you touching them. Do this lesson **before** you connect any accounts.

**Why it matters:** in Stage 1 the traffic light kept client data out of AI chats. Automations are different: to create a CRM record or send a reply, they **must** move personal information. That's allowed under POPIA — if you do it properly, and if the accounts doing it are locked down.

## Part 1 — The security baseline

### 1. One login per person

No shared staff passwords. Each person gets their own account (even a part-timer). When someone leaves, you switch off their login — not change a password everyone knows.

### 2. A password manager

Use a reputable password manager (many have free or cheap plans). One strong master password; unique random passwords for everything else.

### 3. 2FA on every account

Turn on 2-step verification on email, Drive, CRM, accounting, payment providers, the AI tool, and the automation platform. **Email first** — whoever controls your email can reset everything else.

### 4. A dedicated automation account, with narrow access

Where you can, connect automations using a dedicated account (e.g. automation@yourbusiness.co.za) that only has access to what the automation needs.

**Read the permission screen.** Connectors often ask for your *whole* Drive or *whole* mailbox. If you can, choose narrower access — a single folder, a single label, read-only.

### 5. API keys stay in the platform

An **API key** is a secret password that lets one tool use another (for example, your automation using OpenAI). Paste it only into the platform's secure key field. **Never** put API keys in the Business Brain, in a chat, in an email or in a shared document.

### 6. The rule automations never break

> [!danger] No automation ever acts on a change of bank details
> Not "update supplier bank details from email", not "pay the invoice in this message". Bank detail changes are verified by a person, by phone, on a number you already have. Every time.

### Brain page 08 — Tools and access register

Record who has access to what. **No passwords** on this page.

| Tool | What we use it for | Who has access | Admin | 2FA on? | Holds client data? | Vendor stores data in |
|---|---|---|---|---|---|---|
| Gmail (Workspace) | Email | Sipho, Thabo | Sipho | ✔ | Yes | Outside SA (check) |
| Zoho Books | Invoices | Sipho | Sipho | ✔ | Yes | Check terms |
| Zapier | Automations | automation@ account | Sipho | ✔ | Passes through | US (check) |

Now go back to Lesson 1, step 4, and connect your accounts.

## Part 2 — When personal information must flow

> [!note] Education, not legal advice
> Verify section wording against POPIA and Information Regulator guidance. For your specific situation, consult a POPIA practitioner.

### The four checks

**1. Purpose — is the data needed for this job?** You collected the customer's details to quote and do the job. Using them to create a job record and send a quote is within that purpose. Using them to add the customer to a marketing list is **not** — that's direct marketing (Stage 2, Lesson 6).

**2. Minimum — move only the fields you need.** If the CRM needs name, email, suburb and job description, don't also map their full address, ID number or the whole email thread. **Fewer fields = less to leak.**

**3. Operator — does the vendor process data for you? (section 21).** Zapier, Make, your CRM, your email provider and your AI provider all **process personal information on your behalf**. POPIA calls them **operators**. You need a written agreement that they'll keep it secure — usually their **data processing agreement (DPA)** or data processing terms. Check that each vendor offers one and that you've accepted it (often a tick-box or a page in their terms).

**4. Cross-border — where is the data stored? (section 72).** Most of these vendors store data **outside South Africa**. POPIA allows this under conditions in section 72 — for example, if the recipient is bound by laws or binding agreements that give adequate protection, or the person has consented, or the transfer is needed to perform a contract with them. Many vendors address this in their terms (look for "international transfers" or "standard contractual clauses"). Record where each vendor stores data on page 08.

### Fill in the checks for your automation

| Tool in the automation | Personal info it receives | Needed? (purpose) | Fields minimised? | DPA in place? (s21) | Stored outside SA? Basis? (s72) |
|---|---|---|---|---|---|
| | | | | | |

### Brain page 10 — POPIA basics

Keep a short page that pulls this together: who the Information Officer is, which tools are operators and where their DPAs are, your four-check table for each automation, and what you'll do if personal information is compromised (tell the Information Regulator and the people affected as soon as reasonably possible — section 22). The full checklist is in the toolbox: [POPIA and AI policy pack](/learn/business-toolbox/popia-and-ai-policy-pack).

## Part 3 — The owner-approval pattern

Where a mistake would cost money or reputation, the automation **never sends on its own**:

**AI saves a draft** (an email draft, or a CRM note) → **you get a notification** → **you tap approve** (send the draft) → **it sends.**

On a phone, this usually means: open Gmail or Outlook drafts, read, tap send. Simple — and it keeps you accountable.

## Do it now

- [ ] Every person has their own login; I'm using a password manager.
- [ ] 2FA is on for email, Drive, CRM, accounting, payments, AI and the automation platform.
- [ ] I've decided which account the automation will use, with the narrowest access I can.
- [ ] Brain page 08 Tools and access register is filled in — with no passwords.
- [ ] I've listed every tool in my automation, the personal information it receives, and removed every field it doesn't need.
- [ ] I've checked each vendor has a DPA (s21) and recorded where it stores data (s72).
- [ ] My automation saves a draft for my approval instead of sending.

```quiz
? Which account should you secure with 2FA first?
+ Your email — it can reset every other account
- Your social media
- Your AI tool

? Where may an API key be stored?
+ Only in the platform's secure key field
- In Brain page 08
- In a chat with the AI so it remembers
> API keys are passwords. Treat them like passwords.

? Your automation copies the customer's full email thread into the CRM, though only the job description is needed. Which check does this fail?
+ Minimum
- Operator
- Cross-border

? What does POPIA call a vendor like Zapier that processes personal information for you?
+ An operator
- An Information Officer
- A responsible party
> You're the responsible party; they're your operator, and you need a written agreement with them (s21).
```
