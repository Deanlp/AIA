---
id: pt-w2-l8
course: ai-periodic-table
week: 2
theme: Safety, senses and deployment
title: Real task: map an agent
minutes: 5
outcome: Design an agent on paper using the table
reviewQuestionIds: [pt-w2-l8-q1]
task: true
status: ready
---

## Hook
This week's task: design an AI agent for a real job, element by element.

## Teach
Step 1: Pick a task, like “answer customer WhatsApps about delivery times”.

## Teach
Step 2: List the elements: which model (Lg or Sm)? Which tools (Fc)? Where does it get facts (Rg)? What guardrails (Gr)?

## Teach
Step 3: Write one red-team test: a tricky message that might break it, and how a guardrail would stop it.

## Check
question: Your parcel agent must never pay a fee without asking you. Which element handles that?
options:
  - A) Guardrails
  - B) Embeddings
  - C) Multimodal
correct: A
why:
  B: Embeddings help search, not enforce rules.
  C: Multimodal handles images, not rules.

## Try it
Do it now: one task, its elements, one red-team test.

## Recap
You designed an agent element by element, with a safety test.
