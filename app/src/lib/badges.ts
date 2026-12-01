import type { Progress } from './types.ts';

export type BadgeKind = 'quest' | 'week';

export interface BadgeDef {
  id: string;
  kind: BadgeKind;
  name: string;
  /** First-person line, written about the learner. */
  line: string;
  howToEarn: string;
  week?: number;
}

export const BADGES: BadgeDef[] = [
  { id: 'quest-reminder', kind: 'quest', name: 'Time set', line: 'I set a time to learn every day', howToEarn: 'Pick a reminder time' },
  { id: 'quest-lesson-1', kind: 'quest', name: 'First lesson', line: 'I finished my first AI lesson', howToEarn: 'Finish lesson 1' },
  { id: 'quest-first-prompt', kind: 'quest', name: 'First prompt', line: 'I typed my first prompt into an AI app', howToEarn: 'Do a "Try it now" task' },
  { id: 'week-1', kind: 'week', week: 1, name: 'First conversation', line: 'I had my first real conversation with AI', howToEarn: 'Finish the week 1 real task' },
  { id: 'week-2', kind: 'week', week: 2, name: 'Prompt builder', line: 'I wrote my first strong prompt', howToEarn: 'Finish the week 2 real task' },
  { id: 'week-3', kind: 'week', week: 3, name: 'Done and sent', line: "I sent the message I'd been putting off", howToEarn: 'Finish the week 3 real task' },
  { id: 'week-4', kind: 'week', week: 4, name: 'Admin sorted', line: 'I turned a confusing letter into 5 clear points', howToEarn: 'Finish the week 4 real task' },
  { id: 'week-5', kind: 'week', week: 5, name: 'Sharp checker', line: 'I checked an AI answer against real sources', howToEarn: 'Finish the week 5 real task' },
  { id: 'week-6', kind: 'week', week: 6, name: 'Toolkit ready', line: 'I built my own AI toolkit', howToEarn: 'Finish the week 6 real task' },
];

export const QUESTS = BADGES.filter((b) => b.kind === 'quest');

export function badgeDef(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}

/** Badges a finished lesson earns. */
export function badgesForLesson(lessonId: string): string[] {
  const out: string[] = [];
  if (lessonId === 'w1-l1') out.push('quest-lesson-1');
  const m = /^w(\d+)-l8$/.exec(lessonId);
  if (m) out.push(`week-${m[1]}`);
  return out;
}

/** Number of finished lessons, for stats on the back of cards. */
export function lessonsDone(progress: Progress[]): number {
  return progress.filter((p) => p.status === 'done').length;
}
