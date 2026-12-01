import { courses } from './course.ts';
import type { Progress } from './types.ts';

export type BadgeKind = 'quest' | 'week';

export interface BadgeDef {
  id: string;
  kind: BadgeKind;
  name: string;
  /** First-person line, written about the learner. */
  line: string;
  howToEarn: string;
  courseId?: string;
  week?: number;
}

export const QUESTS: BadgeDef[] = [
  { id: 'quest-reminder', kind: 'quest', name: 'Time set', line: 'I set a time to learn every day', howToEarn: 'Pick a reminder time' },
  { id: 'quest-lesson-1', kind: 'quest', name: 'First lesson', line: 'I finished my first AI lesson', howToEarn: 'Finish your first lesson' },
  { id: 'quest-first-prompt', kind: 'quest', name: 'First try', line: 'I tried AI for real, not just read about it', howToEarn: 'Do a "Try it now" task' },
];

/** One badge per course week, from the course pack. Earned by finishing all lessons of that week. */
export const WEEK_BADGES: BadgeDef[] = courses.flatMap((c) =>
  c.weeks.map((w) => ({
    id: w.badge.id,
    kind: 'week' as const,
    name: w.badge.name,
    line: w.badge.line,
    howToEarn: `Finish week ${w.week} of ${c.title.split(':')[0]}`,
    courseId: c.id,
    week: w.week,
  })),
);

export const BADGES: BadgeDef[] = [...QUESTS, ...WEEK_BADGES];

export function badgeDef(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}

export function courseBadges(courseId: string): BadgeDef[] {
  return WEEK_BADGES.filter((b) => b.courseId === courseId);
}

/**
 * Badges earned by finishing `lessonId`, given the ids of all done lessons (including this one)
 * and the ids of the lessons in that week.
 */
export function badgesForLesson(lessonId: string, doneIds: Set<string>, weekLessonIds: string[], courseId: string, week: number, firstEver: boolean): string[] {
  const out: string[] = [];
  if (firstEver) out.push('quest-lesson-1');
  if (weekLessonIds.length > 0 && weekLessonIds.every((id) => id === lessonId || doneIds.has(id))) {
    const b = WEEK_BADGES.find((x) => x.courseId === courseId && x.week === week);
    if (b) out.push(b.id);
  }
  return out;
}

export function lessonsDone(progress: Progress[]): number {
  return progress.filter((p) => p.status === 'done').length;
}
