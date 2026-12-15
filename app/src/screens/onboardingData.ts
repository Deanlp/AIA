export const ONBOARDING_STEPS = 5;

/** The first answer picks the course the learner starts with (each answer changes what they see). */
export const GOALS = [
  { key: 'home', label: 'Everyday life and home', course: 'beginner-ai', feedback: "We'll start with AI for Beginners: short lessons for the queue, the taxi or the waiting room." },
  { key: 'business', label: 'My small business', course: 'beginner-ai', feedback: 'Choose a starting point for your business. You can change courses anytime.' },
  { key: 'safe', label: 'Staying safe from scams', course: 'stay-safe', feedback: "We'll start with Stay Safe from AI Scams: habits that protect your money and family." },
  { key: 'words', label: 'Understanding the AI words I hear', course: 'ai-words', feedback: "We'll start with AI Words in Plain English: one word a lesson, with local examples." },
] as const;

/** Business learners can choose any available starting point; none is a prerequisite. */
export const BUSINESS_STARTS = [
  { id: 'whatsapp-business', detail: 'Set up and communicate with customers' },
  { id: 'side-hustle', detail: 'Test a business idea' },
  { id: 'ai-at-work', detail: 'Use AI safely at work' },
  { id: 'ai-small-business', detail: 'Explore AI for your business' },
  { id: 'beginner-ai', detail: 'Start with AI basics' },
] as const;

export function availableBusinessStarts<T extends { id: string }>(available: readonly T[]): T[] {
  return BUSINESS_STARTS.flatMap(({ id }) => {
    const item = available.find((course) => course.id === id);
    return item ? [item] : [];
  });
}

export const COMFORT = [
  { key: 'new', label: 'Never used it', feedback: "We'll start gently, with no jargon." },
  { key: 'some', label: 'Tried it a bit', feedback: "We'll build on what you've tried." },
  { key: 'often', label: 'I use it often', feedback: "We'll move quickly through the basics." },
] as const;

export const REMINDER_TIMES = ['07:00', '12:30', '17:30', '20:00', '21:00'] as const;

export function goalCourse(goal: string | undefined): string {
  return GOALS.find((g) => g.key === goal)?.course ?? 'beginner-ai';
}
export function goalFeedback(goal: string | undefined): string {
  return GOALS.find((g) => g.key === goal)?.feedback ?? '';
}
