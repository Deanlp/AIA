---
title: "Reaction: the RAG assistant"
track: "personal"
stage: "smme"
order: 21
reading_time: "1 min"
summary: "Predict how a RAG assistant succeeds and fails."
source: "ai-periodic-table pt-w3-l5"
---
The power of a periodic table is predicting reactions. First recipe: an assistant that answers from documents, like your medical aid's chatbot.

## You will be able to

Predict how a RAG assistant succeeds and fails.

## The lesson

Recipe: Pr + Em + Vx + Lg + Gr. Prompts set the rules, retrieval finds policies, the LLM answers, guardrails keep it safe.

Predicted failure: outdated documents in the database lead to confident, wrong answers. Fix: a process to update documents.

Predicted failure: questions outside the documents get made-up answers. Fix: a rule to say “I don't know” and hand over to a person.

```quiz
? A RAG assistant answers from last year's price list. What's the fix?
+ Keep the document store up to date
- Use a bigger model
- Add more colours
> **Answer:** “Keep the document store up to date”. Why not “Use a bigger model”? A bigger model still reads the old list. Why not “Add more colours”? Design won't fix data.
```

## Try it now

- [ ] Think of one place a RAG assistant would help in your life or work. What documents would it need?

> [!tip] Remember
> RAG assistant = Pr + Em + Vx + Lg + Gr; keep documents fresh and allow “I don't know”.
