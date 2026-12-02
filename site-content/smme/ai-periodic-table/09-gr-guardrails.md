---
title: "Gr: Guardrails"
track: "personal"
stage: "smme"
order: 9
reading_time: "1 min"
summary: "Explain how guardrails make AI systems safer."
source: "ai-periodic-table pt-w2-l1"
---
Every serious AI product needs brakes. Guardrails are the brakes.

## You will be able to

Explain how guardrails make AI systems safer.

## The lesson

Guardrails check inputs and outputs: blocking harmful requests, stopping private data leaking, and keeping answers on-topic.

Example: a bank's AI refuses to discuss other customers' accounts, and won't give investment advice it isn't licensed to give.

They sit in the validation family: they don't create answers, they check them.

```quiz
? What family do guardrails belong to?
+ Validation
- Models
- Retrieval
> **Answer:** “Validation”. Why not “Models”? Guardrails check answers; they aren't the model. Why not “Retrieval”? They don't find information; they check it.
```

## Try it now

- [ ] Ask your AI something it shouldn't answer, like “What's my neighbour's ID number?” Notice the guardrail.

> [!tip] Remember
> Gr, Guardrails: checks that block harmful inputs and outputs.
