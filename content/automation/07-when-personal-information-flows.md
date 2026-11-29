---
title: When personal information must flow
minutes: 25
summary: Automations move client names and addresses between tools. Check purpose, minimum, operator (section 21) and cross-border (section 72) before you switch one on.
---

The data traffic light from the Kickstart covers **pasting** into a chat. Automations are different: to create a CRM record or send a reply, they **must** move client names, emails and addresses between tools. That's allowed — if you do it properly.

> [!note] Education, not legal advice
> Verify section wording against POPIA and Information Regulator guidance. For your specific situation, consult a POPIA practitioner.

## The four checks

### 1. Purpose — is the data needed for this job?

You collected the customer's details to quote and do the job. Using them to create a job record and send a quote is within that purpose. Using them to add the customer to a marketing list is **not** (that's direct marketing — see the Brain & Assistants Sprint).

### 2. Minimum — move only the fields you need

If the CRM needs name, email, suburb and job description, don't also map their full address, ID number or the whole email thread. **Fewer fields = less to leak.**

### 3. Operator — does the vendor process data for you? (section 21)

Zapier, Make, your CRM, your email provider and your AI provider all **process personal information on your behalf**. POPIA calls them **operators**. You need a written agreement that they'll keep it secure — usually their **data processing agreement (DPA)** or data processing terms. Check that each vendor offers one and that you've accepted it (often a tick-box or a page in their terms).

### 4. Cross-border — where is the data stored? (section 72)

Most of these vendors store data **outside South Africa**. POPIA allows this under conditions in section 72 — for example, if the recipient is bound by laws or binding agreements that give adequate protection, or the person has consented, or the transfer is needed to perform a contract with them. Many vendors address this in their terms (look for "international transfers" or "standard contractual clauses"). Record where each vendor stores data on Brain page 08.

## Fill in the checks for your automation

| Tool in the automation | Personal info it receives | Needed? (purpose) | Fields minimised? | DPA in place? (s21) | Stored outside SA? Basis? (s72) |
|---|---|---|---|---|---|
| | | | | | |

## Owner-approval pattern

Where a mistake would cost money or reputation, the automation **never sends on its own**:

**AI saves a draft** (an email draft, or a CRM note) → **you get a notification** → **you tap approve** (send the draft) → **it sends.**

On a phone, this usually means: open Gmail/Outlook drafts, read, tap send. Simple — and it keeps you accountable.

## Do it now

- [ ] I've listed every tool in my automation and the personal information it receives.
- [ ] I've removed every field the automation doesn't need.
- [ ] I've checked each vendor has a data processing agreement / terms (operator, s21).
- [ ] I've recorded where each vendor stores data, on Brain page 08 (cross-border, s72).
- [ ] My automation saves a draft for my approval instead of sending.

```quiz
? Your automation copies the customer's full email thread into the CRM, though only the job description is needed. Which check does this fail?
+ Minimum
- Operator
- Cross-border
> Move only the fields you need.

? What does POPIA call a vendor like Zapier that processes personal information for you?
+ An operator
- An Information Officer
- A responsible party
> You're the responsible party; they're your operator, and you need a written agreement with them (s21).

? Under the owner-approval pattern, what does the AI do?
+ Saves a draft for you to approve and send
- Sends the reply immediately
- Calls the customer
> Draft → notify → approve → send.
```
