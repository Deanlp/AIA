---
title: "What an agent is — and where agents fail"
track: "business"
stage: "advanced-workshop"
order: 2
reading_time: "3 min"
summary: "The agent loop, why agents fail on long tasks and wrong access, connectors and MCP, and two demos you can try on a demo business."
---

## The agent loop

**Goal → plan → use a tool → look at the result → next step → done, or ask a human.**

> [!example] Sipho's booking agent, one run
> **Goal:** "Handle new enquiries in the Enquiries label."
> 1. **Plan:** read the newest enquiry.
> 2. **Tool (Gmail):** read it. It says "geyser leaking, Soweto, can you come tomorrow?" — no address, no time preference.
> 3. **Look:** details missing.
> 4. **Next step — tool (Brain):** check page 02 for the call-out price and page 07 for the booking procedure.
> 5. **Tool (Calendar):** find free slots tomorrow.
> 6. **Tool (Gmail):** **draft** a reply asking for the street and a morning/afternoon preference, quoting R450 call-out and offering two slots.
> 7. **Done** — draft waiting for Sipho's approval.

## Where agents fail

| Failure | Why | Design response |
|---|---|---|
| **Long tasks** | Small errors compound over many steps | Keep the job short and narrow |
| **Unclear instructions** | The agent fills gaps with guesses | A precise Job Card (lesson 3) |
| **Wrong access** | It can read or change things it shouldn't | Least access (lesson 4) |
| **Trusting incoming text** | A message tells it to do something | Incoming content is information, never orders (lesson 6) |
| **Over-confidence** | It says "done" when it isn't | A run log and spot-checks (lesson 9) |

## Connectors and MCP

**Connectors** let your AI tool reach other tools: Gmail, Drive, Calendar, a CRM. **MCP** (Model Context Protocol) is a standard way of building those connectors — think of it as **a standard plug for AI tools**. You don't need to build MCP servers; you need to know that every connector you switch on is a door, and to **read what each door opens**.

## Demo 1 — Compare three supplier quotes

Use a **demo folder** with three made-up quotes (no real client data):

```prompt
Look in the Drive folder "DEMO – supplier quotes". There are three quotes for the same job.
Compare them in a table: supplier, total incl. VAT, what's included, what's excluded, lead time, payment terms, validity.
Then tell me the 3 biggest differences and any line that looks unusual.
Don't contact any supplier. Don't create or change any files.
```

Watch how it plans, opens each file, and builds the table. Then **check one number against the original quote.**

## Demo 2 — Draft replies across an inbox

Use a **test mailbox** with five made-up customer emails:

```prompt
Read the 5 newest emails in this test inbox. For each one, using only my Business Brain:
- classify it (booking, price question, complaint, spam, other),
- draft a reply in Gmail drafts (do NOT send),
- if it's a complaint, don't draft — list it for me to handle personally.
Finish with a short summary table.
```

**A human sends.** Always, in this sprint.

## Do it now

- [ ] I can describe the agent loop for my own candidate, step by step.
- [ ] I ran at least one of the two demos on demo data and checked the result.
- [ ] I listed which connectors my agent would need — and what each can open.

```quiz
? Why do agents fail more on long tasks?
+ Small errors compound over many steps
- They get tired
- Long tasks cost nothing
> Keep agent jobs short and narrow.

? What is MCP, in plain terms?
+ A standard plug that connects AI tools to other software
- A type of AI model
- A South African regulation
> Each connector is a door. Know what it opens.

? In Demo 2, what does the agent do with a complaint?
+ Lists it for the owner to handle personally
- Drafts a discount offer
- Sends an apology automatically
> Emotional, high-stakes messages go to a human.
```
