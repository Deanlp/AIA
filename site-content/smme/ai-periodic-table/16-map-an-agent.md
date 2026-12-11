---
title: "Real task: map an agent"
track: "personal"
stage: "smme"
order: 16
reading_time: "1 min"
summary: "Design an agent on paper using the table."
source: "ai-periodic-table pt-w2-l8"
---
This week's task: design an AI agent for a real job, element by element.

## You will be able to

Design an agent on paper using the table.

## Real task

Step 1: Pick a task from your own life, like “track my parcels and tell me when each one will arrive”.

Step 2: List the elements: which model (Lg or Sm)? Which tools (Fc)? Where does it get facts (Rg)? What guardrails (Gr)?

Step 3: Write one red-team test: a tricky message that might break it, and how a guardrail would stop it.

```quiz
? Your parcel agent must never pay a fee without asking you. Which element handles that?
+ Guardrails
- Embeddings
- Multimodal
> **Answer:** “Guardrails”. Why not “Embeddings”? Embeddings help search, not enforce rules. Why not “Multimodal”? Multimodal handles images, not rules.
```

## Try it now

- [ ] Do it now: one task, its elements, one red-team test.

> [!tip] Remember
> You designed an agent element by element, with a safety test.
