export const ONBOARDING_STEPS = 5;

/** The first answer picks the course the learner starts with (each answer changes what they see). */
export const GOALS = [
  { key: 'home', label: 'Everyday life and home', course: 'beginner-ai', feedback: "We'll start with AI Basics, then AI for Everyday Life: short lessons for the queue, the taxi or the waiting room." },
  { key: 'business', label: 'My small business', course: 'beginner-ai', feedback: "We'll start with AI Basics, then AI for Your Small Business: quotes, customers and admin." },
  { key: 'safe', label: 'Staying safe from scams', course: 'stay-safe', feedback: "We'll start with Stay Safe from AI Scams: habits that protect your money and family." },
  { key: 'words', label: 'Understanding the AI words I hear', course: 'ai-words', feedback: "We'll start with AI Words in Plain English: one word a lesson, with local examples." },
] as const;

export const COMFORT = [
  { key: 'new', label: 'Never used it', feedback: "We'll start gently, with no jargon." },
  { key: 'some', label: 'Tried it a bit', feedback: "We'll build on what you've tried." },
  { key: 'often', label: 'I use it often', feedback: 'Good. You can open any lesson, in any order.' },
] as const;

/** Someone who uses AI often can take the fast track, when their first course has one. */
export function comfortFeedback(comfort: string, fastTrack: boolean): string {
  if (comfort === 'often' && fastTrack) return 'Good. You can skip the basics you already know.';
  return COMFORT.find((c) => c.key === comfort)?.feedback ?? '';
}

export const REMINDER_TIMES = ['07:00', '12:30', '17:30', '20:00', '21:00'] as const;

export function goalCourse(goal: string | undefined): string {
  return GOALS.find((g) => g.key === goal)?.course ?? 'beginner-ai';
}
/**
 * AI Basics is the first step for most learners. Once it's finished, carry on with the course their goal
 * points to, so people who started the old six-week beginner course land on its later weeks.
 */
export function followOnCourse(courseId: string, goal: string | undefined): string | undefined {
  if (courseId !== 'beginner-ai') return undefined;
  return goal === 'business' ? 'ai-small-business' : 'everyday-ai';
}
export function goalFeedback(goal: string | undefined): string {
  return GOALS.find((g) => g.key === goal)?.feedback ?? '';
}
