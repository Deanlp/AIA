---
id: pt-w3-l6
course: ai-periodic-table
week: 3
theme: Emerging elements and reactions
title: Reaction: the action agent
minutes: 4
outcome: Predict the risks of an action-taking agent
reviewQuestionIds: [pt-w3-l6-q1]
task: false
status: ready
---

## Hook
Second recipe: an agent that takes real actions. More power, more to go wrong.

## Teach
Recipe: Lg (or Th) + Fc + Fw + Gr. The model plans, tools act, a framework connects them, guardrails limit them.

## Teach
Predicted failure: the agent does something costly without asking. Fix: require human approval for payments, sending and deleting.

## Teach
Predicted failure: a tricky message tricks it into ignoring rules. Fix: red teaming (Rt) before launch and strict guardrails.

## Check
question: What's the best protection against an agent making a costly mistake?
options:
  - A) Human approval before payments or sending
  - B) A faster model
  - C) More tools
correct: A
why:
  B: Speed doesn't prevent mistakes.
  C: More tools can mean more ways to go wrong.

## Try it
Write down three actions you'd always want an agent to ask you about first.

## Recap
Action agent = model + tools + framework + guardrails; keep a human in the loop.
