---
id: pt-w3-l7
course: ai-periodic-table
week: 3
theme: Emerging elements and reactions
title: Reaction: the private assistant
minutes: 4
outcome: Design a privacy-friendly AI setup
reviewQuestionIds: [pt-w3-l7-q1]
task: false
status: ready
---

## Hook
Third recipe: an assistant for sensitive information, like client records, where privacy comes first.

## Teach
Recipe: Sm + Em + Vx + Gr, run on the business's own computers. A small model keeps data in-house.

## Teach
Trade-off: less capable than big cloud models, but client data never leaves the building, which helps with POPIA.

## Teach
Predicted failure: staff paste sensitive data into public AI tools anyway. Fix: a clear policy and an approved tool they actually like using.

## Check
question: Why choose a small, local model for sensitive records?
options:
  - A) Data stays on your own device
  - B) It gives more detailed answers
  - C) It never makes mistakes
correct: A
why:
  B: Small models are usually less capable.
  C: It can still be wrong, so it still needs checks.

## Try it
Think of the most sensitive information you handle. Would you put it in a public AI chat? What would you need instead?

## Recap
Private assistant = small local model + retrieval + guardrails; trade some power for privacy.
