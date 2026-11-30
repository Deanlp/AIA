---
title: "Chatbot, automation or agent? Choose your candidate"
track: "business"
stage: "advanced-workshop"
order: 1
reading_time: "3 min"
summary: "The AI ladder, the agent-or-automation decision tree, and how to pick one safe, useful agent candidate for your business."
---

> **The promise of this sprint:** hire your first digital team member, safely. In about a month, design, build and test one AI agent that handles a real part of your business — under your supervision.

> [!info] Before you start
> You need: a working automation (or a placement check), your Business Brain v1, and a **paid plan** on your main AI tool, set up before you start building in Lesson 5. Agents need connectors and higher limits that free plans don't offer.

## The ladder

| Rung | What it is | Who decides the steps? |
|---|---|---|
| 1. **Chat assistant** | You ask, it answers | You, each time |
| 2. **Reusable assistant** | Saved instructions + the Brain, one job | You designed it; you run it |
| 3. **Automation** | Trigger → fixed steps → result | You designed every step |
| 4. **Agent** | Given a goal, it plans, uses tools, checks results, and decides the next step — or asks you | **The agent** |

An agent is closer to a **staff member** than a recipe. That's why this sprint treats it like a hire: a job description, limits, supervision, a probation period.

## Agent or automation? The decision tree

1. **Are the steps the same every time, following clear rules?** → **Automation.** (Cheaper, more predictable.)
2. **Does the task vary, and need judgement about text** (reading messages, deciding what's missing, choosing a reply)? → Possibly an **agent** — go to 3.
3. **Would a mistake cost serious money, legal trouble or a customer's trust, and be hard to undo?** → **Not an agent** (or not yet). Keep a person doing it, with AI drafting.
4. **Can every outgoing action wait for your approval?** → **Agent candidate**, at Level 2 (drafts for approval).

## Realistic scope for a 1–5 person business

The agent that works today is your **main AI assistant with connectors** — Gmail, Drive, Calendar, CRM — working under supervision. Multi-agent systems and specialist agent platforms exist, but they change every few months; this sprint teaches **design, guardrails and testing**, which last.

## Candidate examples

| Persona | Agent candidate |
|---|---|
| Sipho | **Booking agent:** reads enquiries, asks for missing details, proposes slots, creates the CRM job |
| Thandi | **Month-end chaser:** finds clients with missing documents, drafts tailored reminders, updates the tracker |
| Marike | **Guest concierge:** answers guest questions from the Brain, escalates complaints |
| Lerato | **Order support:** checks order status, answers delivery questions, flags refunds for approval |

**Reject a candidate** if it really needs an automation (fixed steps), or if it carries high stakes (payments, credit, contracts, hiring, medical or legal decisions).

> [!tip] Want a second opinion?
> The **1:1 agent design review** (sold separately) is strongly recommended. In earlier pilots, it prevented most failed agents. See [coaching](/coaching.html).

## Do it now

- [ ] My paid AI plan is set up, with connectors available.
- [ ] I've written down one agent candidate.
- [ ] I ran it through the decision tree, and it's not really an automation and not high-stakes.
- [ ] I've decided whether I want a 1:1 design review (optional [coaching](/coaching.html), sold separately).

```quiz
? The task is the same every time and follows clear rules. What should you build?
+ An automation
- An agent
- A multi-agent system
> Fixed, rule-based steps are cheaper and more predictable as an automation.

? Which is a poor agent candidate?
- Answering guest questions from the Brain, escalating complaints
+ Deciding which customers get credit
- Drafting reminders for missing documents
> High-stakes decisions about people stay with people (and POPIA section 71 limits automated decisions).

? What makes an agent different from an automation?
+ It decides its own next steps towards a goal
- It's always cheaper
- It never needs supervision
> That freedom is why it needs a job card, limits and supervision.
```
