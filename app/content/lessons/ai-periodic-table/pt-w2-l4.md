---
id: pt-w2-l4
course: ai-periodic-table
week: 2
theme: Safety, senses and deployment
title: Ft: Fine-tuning
minutes: 3
outcome: Compare fine-tuning and RAG
reviewQuestionIds: [pt-w2-l4-q1]
task: false
element: Ft
status: ready
---

## Hook
Should a company teach the model new skills, or give it documents to read? That's fine-tuning versus RAG.

## Teach
Fine-tuning trains a model further on specific examples, changing how it behaves: its style, format or skill at a narrow task.

## Teach
RAG gives the model documents at answer time, without changing the model. Better for facts that change often.

## Teach
Rule of thumb: fine-tune for how to answer, use RAG for what to answer.

## Check
question: A company's prices change monthly. Fine-tuning or RAG?
options:
  - A) RAG
  - B) Fine-tuning
correct: A
why:
  B: You'd have to retrain monthly. RAG just reads the latest price list.

## Try it
Think of your own business or job. What would you fine-tune for (style) and what would you RAG (facts)?

## Recap
Ft, Fine-tuning changes how a model answers; RAG changes what it knows at answer time.
