---
type: playbook
author: ai
reviewed: false
status: draft
created: 2026-10-24
summary: The Business Brain — one business-owned folder of plain documents (rules, prices, policies, FAQs, procedures, AI rules) that every AI tool, automation, agent and staff member reads from. Threads through all academy courses. Business facts only; no client personal information.
tags: [ai, training, small-business, south-africa, curriculum, business-brain]
---

# The Business Brain

**Part of** → [[00 SMME AI Academy - Overview]] — the thread through every course
**Derived from** → [[06 Council Review - Academy and Business Brain]] (unanimous yes, modified)
**Analogous to** → a personal "second brain", built for a business

## What it is

One folder that the business owns. It holds plain documents that describe how the business works. Every AI assistant, automation, agent and new staff member reads from it.

**The learner promise:** "Write your business down once. Every AI tool, every automation and every new staff member gives the same answers. Change chatbots any time and keep your knowledge."

Do not use "second brain" or "model-independent" in buyer-facing copy. Those terms suit the facilitator, not the owner.

## Why it matters

- **No lock-in.** Knowledge kept only in one chatbot's memory or Projects is lost if you switch tools, or if prices change.
- **One source of truth.** Assistants, automations and agents give the same price and the same policy.
- **Valuable without AI.** It doubles as a staff onboarding manual. It makes the business less dependent on the owner, and adds value if the business is sold.
- **Compliance in one place.** The AI rules, the POPIA basics and the tools register sit in the Brain.

## The template (keep it under about 20–30 pages)

| # | Document | Contents | Built in |
|---|---|---|---|
| 00 | Start here | Index, owner, "last checked" date for each page | Course 1 |
| 01 | About us | Services, service area, hours, contact, what we do not do | Course 1 |
| 02 | Prices (Sheet) | Services, prices, call-out fees, VAT, valid-from date | Course 1 |
| 03 | AI rules | Data traffic light, checking rule, disclosure line; AI use policy if there are staff | Course 1 |
| 04 | Top FAQs | The 10–20 questions customers ask, with real answers | Course 1 (top 10) → Course 2 |
| 05 | Tone of voice | How we sound, example messages, words we never use | Course 2 |
| 06 | Policies and guarantees | Payment terms, cancellations, warranties. **Written or checked by the owner (or an attorney), not by AI** | Course 2 |
| 07 | How we do things | Short procedures: quote, booking, job completion, invoice follow-up | Course 2 |
| 08 | Tools and access register | Which tools we use, who has access, which vendors hold our data. **No passwords** | Course 3 |
| 09 | Automation and agent register | One entry per automation or agent: purpose, data, approval point, failure plan | Course 3 / Program 2 |
| 10 | POPIA basics | Information Officer name, where client data lives (the systems, not the data), breach steps | Course 1 → Course 3 |
| 11 | Decisions log | Date, decision, reason (e.g. "Stopped weekend call-outs, March 2027") | Course 2 |

The Kickstart seed is built live: 01 and 02 by interview, names on 00, page 03 prefilled plus two lines, and the first 3 FAQs on 04. The rest of 04 is homework.

**Customer-safe vs internal pages.**
- **Customer-safe:** 01, 02, 04, 05, 06. A customer-facing assistant or agent may read these.
- **Internal:** 03, 07, 08, 09, 10, 11. Only the owner, staff and internal tools read these.
- When the Brain is connected to a customer-facing agent, keep the customer-safe pages in their own subfolder. Give the agent that subfolder only, because an agent can leak only what it can see.
- Source: second council, 2026-10-25.

## Never put these in the Brain

- Client, guest or customer personal information (names, numbers, addresses, job histories)
- Staff HR or payroll information
- ID numbers, bank details, health information
- Passwords, API keys, tokens

Client data stays in the CRM, accounting or booking system. The Brain links to those systems; it never copies from them.

## Where to keep it

- **Format:** one Google Drive or OneDrive folder of Google Docs or Word files, plus one Sheet for prices. Use Notion only if the owner already uses it. Do not use Obsidian or Markdown tools for this audience.
- **Account:** a business-owned account (Google Workspace or Microsoft 365), not a personal Gmail. Turn on 2FA, keep the owner as the only admin, and leave version history on.
- **Offline copy:** export a PDF each month for load-shedding and outages.

## How AI tools connect to it (taught in tiers)

| Tier | How | Course | Watch out |
|---|---|---|---|
| 1 | Paste the page, or upload the file, into any chat | Course 1–2 | Uploaded copies go stale. Re-upload after each change |
| 2 | Live Drive or OneDrive connector in ChatGPT, Claude, Gemini or Copilot | Course 2 | Connectors often reach the whole Drive. Use a separate folder or account |
| 3 | An automation step that reads the Doc ("Get document content") and passes it to the AI step | Course 3 | Gives read-only access to the Brain folder only |
| 4 | Agent knowledge source (connector or MCP — "the standard plug") | Program 2 | Agents read, never write |

Because the Brain stays small, it fits inside an AI tool's working memory. There is no need for databases or "RAG" setups.

## How to build it (the owner does not start from a blank page)

1. Open the template with headings already filled in.
2. Let AI interview you, one section at a time, by voice note or chat ("Ask me 10 questions about my prices and policies").
3. AI drafts the page. You correct it.
4. Put a "last checked" date on the page.
5. Test it: ask the same 10 real customer questions in **two different AI tools** using only the Brain. Both must answer correctly.

## Keeping it current

- **Rule:** change the Brain first, then the price list, the website or the assistant.
- **Monthly 15-minute review**, part of the weekly AI rhythm in Course 2. Check every page dated more than 90 days ago.
- **Staff edits** go through the owner.

## Risks

- **A stale Brain is worse than none.** An AI that quotes an old price with confidence harms customers. Every page carries a date.
- **One error spreads everywhere.** A wrong term reaches every channel at once. The owner checks policies and guarantees. Risk: statements may bind the business under the CPA (verify).
- **Persistent prompt injection.** If an agent could write to the Brain, one bad email could poison every assistant. Agents get read-only access.
- **Scope creep.** The Brain can quietly gather client data. Use the "never" list above and check it in the monthly review.
- **Abandonment.** Keep it small. Build it by interview, and tie it to a fixed review habit.
- **Overselling portability.** The content moves with you; integrations must be rebuilt.

## Ideas to test (not decided)

- A done-for-you "Business Brain interview" service (market hypothesis: about R1,500–R2,500 per business).
- *(Decided 2026-10-25: the Brain seed is built in AI Kickstart Session 2, module M8.)*
- Success measure: the pilot learner keeps the Brain current for 60+ days.
