---
title: Lock it down — the security baseline
minutes: 30
summary: Before you connect anything: one login per person, a password manager, 2FA everywhere, a dedicated automation account, and the rule automations never break.
---

Automations connect your tools to each other. That's powerful — and it means one stolen password can now reach everything. Do this lesson **before** you connect any accounts.

## The baseline

### 1. One login per person

No shared staff passwords. Each person gets their own account (even a part-timer). When someone leaves, you switch off their login — not change a password everyone knows.

### 2. A password manager

Use a reputable password manager (many have free or cheap plans). One strong master password; unique random passwords for everything else.

### 3. 2FA on every account

Turn on 2-step verification on email, Drive, CRM, accounting, payment providers, the AI tool, and the automation platform. **Email first** — whoever controls your email can reset everything else.

### 4. A dedicated automation account, with narrow access

Where you can, connect automations using a dedicated account (e.g. automation@yourbusiness.co.za) that only has access to what the automation needs.

**Read the permission screen.** When you connect a tool, it shows what access it's asking for. Connectors often ask for your *whole* Drive or *whole* mailbox. If you can, choose narrower access — a single folder, a single label, read-only.

### 5. API keys stay in the platform

An **API key** is a secret password that lets one tool use another (for example, your automation using OpenAI). Paste it only into the platform's secure key field. **Never** put API keys in the Business Brain, in a chat, in an email or in a shared document.

### 6. The rule automations never break

> [!danger] No automation ever acts on a change of bank details
> Not "update supplier bank details from email", not "pay the invoice in this message". Bank detail changes are verified by a person, by phone, on a number you already have. Every time.

## Brain page 08 — Tools and access register

Record who has access to what. **No passwords** on this page.

| Tool | What we use it for | Who has access | Admin | 2FA on? | Holds client data? | Vendor stores data in |
|---|---|---|---|---|---|---|
| Gmail (Workspace) | Email | Sipho, Thabo | Sipho | ✔ | Yes | Outside SA (check) |
| Zoho Books | Invoices | Sipho | Sipho | ✔ | Yes | Check terms |
| Zapier | Automations | automation@ account | Sipho | ✔ | Passes through | US (check) |

You'll use the "holds client data" and "stores data in" columns in week 2.

## Do it now

- [ ] Every person has their own login; no shared passwords.
- [ ] I'm using a password manager.
- [ ] 2FA is on for email, Drive, CRM, accounting, payments, AI and the automation platform.
- [ ] I've decided which account the automation will use, with the narrowest access I can.
- [ ] Brain page 08 Tools and access register is filled in — with no passwords.

```quiz
? Which account should you secure with 2FA first?
+ Your email — it can reset every other account
- Your social media
- Your AI tool
> Whoever controls your email controls your password resets.

? Where may an API key be stored?
+ Only in the platform's secure key field
- In Brain page 08
- In a chat with the AI so it remembers
> API keys are passwords. Treat them like passwords.

? An email from a supplier says their bank details changed. Your automation could update them automatically. Should it?
- Yes, if the email looks genuine
+ Never — a person verifies by phone on a known number
> That rule never bends, for people or automations.
```
