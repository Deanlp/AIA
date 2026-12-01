export const ONBOARDING_STEPS = 5;

export const GOALS = [
  { key: 'home', label: 'Running my home', feedback: "We'll use examples about running a home." },
  { key: 'business', label: 'My small business', feedback: "We'll use examples from running a small business." },
  { key: 'work', label: 'Finding work', feedback: "We'll use examples about CVs and job hunting." },
  { key: 'curious', label: "I'm just curious", feedback: "We'll use everyday examples, from taxi queues to school groups." },
] as const;

export const COMFORT = [
  { key: 'new', label: 'Never used it', feedback: "We'll start gently, with no jargon." },
  { key: 'some', label: 'Tried it a bit', feedback: "We'll build on what you've tried." },
  { key: 'often', label: 'I use it often', feedback: "We'll move quickly through the basics." },
] as const;

export const REMINDER_TIMES = ['07:00', '12:30', '17:30', '20:00', '21:00'] as const;

export function goalExample(goal: string | undefined): string {
  return GOALS.find((g) => g.key === goal)?.feedback ?? '';
}
