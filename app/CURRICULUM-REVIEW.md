# SMME AI Academy: curriculum review and proposed pathways

Reviewed against the five app courses at branch `smme-ai-academy-app` (`09bcc2b`) and the Life AI Academy source at `main` (`80117e1`). This is a draft for review; it is not a statement that every unchanged claim has been verified.

## What the courses do

| Course | Role | Suggested next step |
|---|---|---|
| AI Basics | 16-lesson, two-week starting point for everyone (weeks 1 and 2 of the old AI for Beginners) | AI for Your Small Business or AI for Everyday Life, by goal |
| AI for Everyday Life | 30 lessons on everyday writing, life admin, checking AI and a personal toolkit (weeks 3 to 6 of the old AI for Beginners) | Stay Safe, or AI Words as a companion |
| AI Words in Plain English | Vocabulary reference and practice; no need to finish before other courses | Use alongside another course |
| AI for Your Small Business | 24 lessons on customer communication, quotes, admin and marketing | WhatsApp Business for a focused setup clinic, or Stay Safe for broader scam practice |
| Stay Safe from AI Scams | 16-lesson standalone scam-protection route | A relevant business, workplace or personal course |
| AI at Work: Start Safely | New four-lesson introduction to workplace rules, private information and responsibility | AI for Your Small Business if applicable, or Stay Safe |
| Test a Side Hustle with AI | New four-lesson idea test and first offer | WhatsApp Business for selling, then Small Business for wider practice |
| WhatsApp Business for Small Sellers | New four-lesson setup, catalogue, customer respect and scam clinic | AI for Your Small Business for wider operations |

All recommendations are optional, not locked prerequisites. An established seller does not need to complete the side-hustle idea course first. Privacy and payment warnings recur at the point of use; this is intentional reinforcement, not a demand to repeat a course.

## Different versions, not interchangeable certificates

The SMME app's AI for Beginners has 48 lessons; Life AI Academy's same-named daily course has 16 lessons. The app's Stay Safe has 16; Life's edition has 20, including additional examples. Life's AI for Everyday Life has seven longer core lessons and is a deeper course despite its smaller count. These are different products and progress is not synchronised. Explain purpose and scope rather than implying that fewer lessons always means less depth.

## Findings addressed in this draft

- Earlier business exercises requested customer messages or actual records before the privacy lesson. Exercises now use fictional or non-sensitive examples and repeat safeguards at the point of use.
- Corrected important overstatements around payment finality, entering sensitive information, AI guardrails, local systems, retrieval-augmented generation and emergency responses.
- Added three short four-lesson courses adapted from Life's `site-content/courses/ai-at-work`, `side-hustle` and `whatsapp-business`, each with a different job rather than duplicating the existing business course.
- Made short-course lesson counts dynamic. The pathways above are editorial suggestions; the app does not present an onboarding course picker or completion recommendations. Existing lesson IDs remain stable.
- Preserved the baseline offline implementation and its existing saved-week interactions; the experimental offline migration was reverted. Previously cached lessons may remain stale and may contain obsolete safety content. A saved status does not establish freshness. Safe migration and updating of existing offline lessons are not yet solved, and the baseline behavior has not been verified on a real device.

## Still to do before release

1. Do not release until a safe offline update is designed and tested, including an upgrade from a populated old offline cache, preservation of previously saved weeks, freshness of safety content, and real-device offline behavior. Verify build, typecheck, lint, unit tests and Playwright, including accessibility and mobile fixed navigation. Content validation alone does not validate factual accuracy or app behavior.
2. Review every revised lesson and its quiz/feedback on a phone; independently verify current product features and advice. Check current emergency and fraud guidance against official sources.
3. Review assessment quality: a prior audit found a strong answer-position bias. Rebalance correct options and wrong-answer feedback together, and consider adding explanations for correct answers. Preserve old progress and spaced-review history.
4. Learner testing found that fixed navigation could cover session controls, shared `/learn` links could resume unexpectedly, and lesson listings were not direct links. These findings need reproduction and fixes; the present draft does not claim they are resolved.
5. Confirm privacy notice contact details, remove the placeholder WhatsApp community link, and check the account/save-progress placeholder before release. Do not claim online AI tools work without data.
6. Further Life AI Academy topics (including checking AI answers, the yes-man trap and research) need a course-by-course fit assessment before importing. This draft adds three priority courses, not the entire Life catalogue.

Source material: [SMME shelf](https://smme-ai-academy.dean-lepere.workers.dev/learn), [Life AI Academy](https://aia.dean-lepere.workers.dev/), [SMME app source](https://github.com/Deanlp/AIA/tree/smme-ai-academy-app/app), [Life course source](https://github.com/Deanlp/AIA/tree/main/site-content/courses).

## Update, December 2026

A full read of all 122 lessons led to the plan in issue #17:

- **Safety and facts:** 18 lessons corrected.
- **Quizzes:** 103 rewritten, options shown in random order, and a fairness check added.
- **Path for private individuals:** AI for Everyday Life moved to second on the shelf, and five lessons added: "Get the real app and set it up", "Ask AI to look it up", "Fake bank calls and QR codes", "AI likes to agree with you" and "When AI feels like a friend". There are now 127 lessons.
