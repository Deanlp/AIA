---
title: "Ft: Fine-tuning"
track: "personal"
stage: "smme"
order: 12
reading_time: "1 min"
summary: "Compare fine-tuning and RAG."
source: "ai-periodic-table pt-w2-l4"
---
Should a company teach the model new skills, or give it documents to read? That's fine-tuning versus RAG.

## You will be able to

Compare fine-tuning and RAG.

## The lesson

Fine-tuning trains a model further on specific examples, changing how it behaves: its style, format or skill at a narrow task.

RAG gives the model documents at answer time, without changing the model. Better for facts that change often.

Rule of thumb: fine-tune for how to answer, use RAG for what to answer.

```quiz
? A company's prices change monthly. Fine-tuning or RAG?
+ RAG
- Fine-tuning
> **Answer:** “RAG”. Why not “Fine-tuning”? You'd have to retrain monthly. RAG just reads the latest price list.
```

## Try it now

- [ ] Think of a chatbot you use, like your bank's or your cellphone network's. What would its makers fine-tune for (style), and what should it look up with RAG (facts)?

> [!tip] Remember
> Ft, Fine-tuning changes how a model answers; RAG changes what it knows at answer time.
