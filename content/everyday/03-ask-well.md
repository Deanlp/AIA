---
label: Module 3
title: Ask well: how to get useful answers
minutes: 45
summary: Learn one simple method that turns vague answers into useful ones.
---

## You will be able to

1. Write a request using the five parts: Role, Task, Context, Format, Example.
2. Steer an answer with follow-up messages instead of starting again.
3. Ask the AI to interview you when you do not know what to say.
4. Save your best prompts for reuse.

## Meet Ayesha

Ayesha typed "write me a CV" and got a generic CV for a person who does not exist. It used American spelling and a "career objective" that sounded like a greeting card. She wondered why everyone else seemed to get great results.

## 1. Why short questions get weak answers

AI fills every gap in your request with a guess. "Write me a CV" leaves almost everything out: which job, which country, what experience, what length, what tone. So the AI guesses the most average CV it can. The more of *your* situation you give it, the less it has to guess.

## 2. The five-part request method

You do not need all five parts every time. For anything that matters, use at least Task, Context and Format.

| Part | Question it answers | Example (Ayesha) |
|---|---|---|
| **Role** | Who should the AI act as? | "Act as a South African recruiter who hires admin staff." |
| **Task** | What exactly do you want? | "Rewrite my CV for a junior office administrator job." |
| **Context** | What does it need to know? | "I have two years' experience at a medical practice, I am studying a part-time bookkeeping diploma, and the job ad is pasted below." |
| **Format** | What should the answer look like? | "Two pages maximum, South African English, plain layout, no photo, a short profile at the top." |
| **Example** | What does good look like? | "Here is a profile paragraph I like the style of: …" |

Put together:

```prompt
Act as a South African recruiter who hires admin staff.
Rewrite my CV for the junior office administrator job below.
Context: I have two years' experience as a receptionist at a medical practice, and I am studying a part-time bookkeeping diploma. My current CV and the job ad are pasted below.
Format: two pages maximum, South African English, plain layout, no photo, with a three-line profile at the top.
Do not invent any experience or qualifications I do not have.

[paste CV — remove your ID number and home address first]
[paste job ad]
```

> [!tip] The most useful sentence in this module
> "Do not invent anything. If you need information you do not have, ask me."

## 3. Steer, do not restart

The first answer is a draft. Treat the chat like a conversation with a helper. Useful steering messages:

- "Shorter." / "Half the length."
- "Warmer." / "More formal." / "Less salesy."
- "Use simpler words. I want my 10-year-old to understand it."
- "Keep paragraph one. Rewrite paragraph two."
- "Give me three different versions."
- "Explain why you chose that."

Only start a new chat when you change topic, or when the chat has gone badly off track. (In Module 4 you will learn one more reason: a long chat can drift towards agreeing with you.)

## 4. Let the AI interview you

When you do not know what to write, ask the AI to ask *you*:

```prompt
I want to [goal]. Before you answer, interview me. Ask me one question at a time, up to seven questions, until you understand my situation. Then give me your answer.
```

This works well for big tasks: planning a trip, writing a speech for a wedding, preparing for a job interview, or the "About me" page in Module 7.

## 5. Give it the material

AI is far more accurate when it works from material you give it than from its own memory. Paste the letter you received, the job ad, the school newsletter, the recipe. Many tools also let you upload a PDF or a photo.

Remember the traffic light from Module 2: remove red information before you paste or upload.

## 6. Save what works

When a prompt works well, save it. Keep a note on your phone called "My prompts". In Module 7, this becomes part of your second brain.

## Try it now (20 minutes)

- [ ] Choose a real task from your week: a letter, a message, a plan, an explanation.
- [ ] First, ask for it in one short sentence. Save the answer.
- [ ] Now ask again in a new chat, using at least Task, Context and Format.
- [ ] Compare the two answers. Which would you actually use?
- [ ] Steer the better one twice with follow-up messages.
- [ ] Save the prompt in your "My prompts" note.

### Five ready prompts to adapt

```prompt
- [ ] Explain [topic] to me as if I am a smart 14-year-old. Use one everyday South African example. Then ask me two questions to check I understood.
```
```prompt
- [ ] Here is a letter I received: [paste, remove personal details]. Explain what it means in plain language, what I must do, and by when.
```
```prompt
- [ ] Help me write a reply to this message: [paste]. I want to be polite but firm. Give me two versions: one short, one detailed.
```
```prompt
- [ ] I want to [goal]. Interview me one question at a time, up to seven questions. Then make a step-by-step plan.
```
```prompt
- [ ] Turn these messy notes into a clear list I can follow: [paste notes].
```

```quiz
? Which part of the method tells the AI what the answer should look like?
- Role
+ Format
- Context

? The first answer is too long. What is the best next step?
- Start a new chat with the same question.
+ Reply "Half the length, keep the main points."
- Give up.

? Why does pasting the actual job ad help?
+ The AI works from real material instead of guessing.
- It makes the AI faster.

? Which sentence most reduces invented content?
- "Be creative."
+ "Do not invent anything. If you need information you do not have, ask me."
```

## Key takeaways

- The more of your situation you give, the less AI guesses.
- Use Role, Task, Context, Format, Example — at least the middle three.
- The first answer is a draft. Steer it.
- Paste real material. Ask the AI to interview you when you are stuck.
- Save prompts that work.
