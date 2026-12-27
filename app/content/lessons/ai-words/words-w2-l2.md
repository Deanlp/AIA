---
id: words-w2-l2
course: ai-words
week: 2
theme: How it works
title: Context window
minutes: 2
outcome: Explain why long chats can “forget” earlier details
reviewQuestionIds: [words-w2-l2-q1]
task: false
status: ready
---

## Hook
Ever noticed AI forgetting something you said at the start of a long chat? That's the context window.

## Teach
The context window is how much the AI can “see” at once, measured in tokens: your messages, its replies and any documents.

## Teach
Some apps add more: facts saved about you (memory), and skills, which are saved instructions for a type of job. A skill's full instructions usually load only when they're needed.

## Teach
When the window fills up, the app may drop or summarise the earliest parts, so details get lost.

## Teach
For long tasks, start a fresh chat with a short summary of the key details.

## Check
question: The AI forgot your budget from the start of a very long chat. Why?
options:
  - A) It decided that the budget wasn't important
  - B) That message fell outside the context window
  - C) It deletes every message after an hour
correct: B
why:
  A: It has no opinion. It just can't see that part any more.
  C: Time isn't the reason. A very long chat is.

## Try it
Next long task, start with a 3-line summary of the key details at the top.

## Recap
The context window is what AI can see at once, including any memory and skills in use. Long chats push details out.
