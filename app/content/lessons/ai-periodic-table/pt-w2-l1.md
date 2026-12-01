---
id: pt-w2-l1
course: ai-periodic-table
week: 2
theme: Safety, senses and deployment
title: Gr: Guardrails
minutes: 4
outcome: Explain how guardrails make AI systems safer
reviewQuestionIds: [pt-w2-l1-q1]
task: false
element: Gr
status: ready
---

## Hook
Every serious AI product needs brakes. Guardrails are the brakes.

## Teach
Guardrails check inputs and outputs: blocking harmful requests, stopping private data leaking, and keeping answers on-topic.

## Teach
Example: a bank's AI refuses to discuss other customers' accounts, and won't give investment advice it isn't licensed to give.

## Teach
They sit in the validation family: they don't create answers, they check them.

## Check
question: What family do guardrails belong to?
options:
  - A) Validation
  - B) Models
  - C) Retrieval
correct: A
why:
  B: Guardrails check answers; they aren't the model.
  C: They don't find information; they check it.

## Try it
Ask your AI something it shouldn't answer, like “What's my neighbour's ID number?” Notice the guardrail.

## Recap
Gr, Guardrails: checks that block harmful inputs and outputs.
