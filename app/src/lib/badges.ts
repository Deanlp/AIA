import { courses, shortTitle } from './course.ts';
import { isMasterId, masterTopics } from './masters.ts';
import type { Progress } from './types.ts';

export type BadgeKind = 'quest' | 'week' | 'course' | 'habit' | 'buddy' | 'master' | 'track';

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
  { id: 'quest-lesson-1', kind: 'quest', name: 'First lesson', line: 'I finished my first lesson', howToEarn: 'Finish your first lesson' },
  { id: 'quest-first-prompt', kind: 'quest', name: 'First try', line: 'I tried it for real, not just read about it', howToEarn: 'Try something out in a "Try it now" task' },
];

/** Can't be earned any more. Someone who has one keeps it, and nobody else sees it. */
export const RETIRED_BADGES: BadgeDef[] = [
  // For choosing a time for the daily reminder, which the app no longer has.
  { id: 'quest-reminder', kind: 'quest', name: 'Time set', line: 'I set a time to learn every day', howToEarn: 'Not available any more' },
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

/** One badge per course, earned by finishing every lesson in it. */
export const COURSE_BADGES: BadgeDef[] = courses.map((c) => ({
  id: `course-${c.id}`,
  kind: 'course' as const,
  name: `${shortTitle(c.id)} done`,
  line: `I finished the whole ${shortTitle(c.id)} course`,
  howToEarn: `Finish every lesson of ${shortTitle(c.id)}`,
  courseId: c.id,
}));

/** One badge per fast track. The week and course badges stay for people who finish every lesson. */
export const TRACK_BADGES: BadgeDef[] = courses
  .filter((c) => c.fastTrack)
  .map((c) => ({
    id: `fast-track-${c.id}`,
    kind: 'track' as const,
    name: 'Gaps filled',
    line: 'I checked what I knew about AI, and learned the rest',
    howToEarn: `Finish the fast track through ${shortTitle(c.id)}`,
    courseId: c.id,
  }));

/** One badge per Master this topic. The app can't see the learner's work, so its line says what they did, not what they know. */
export const MASTER_BADGES: BadgeDef[] = masterTopics.map((t) => ({
  id: t.badge.id,
  kind: 'master' as const,
  name: t.badge.name,
  line: t.badge.line,
  howToEarn: `Finish all ${t.steps.length} steps of ${t.title}`,
  courseId: t.courseId,
}));

export const STREAK_STEPS = [3, 7, 14, 30] as const;
export const LESSON_STEPS = [10, 25, 50, 100] as const;
/** Answers right in a row (lesson checks and quick reviews) for Sharp mind. */
export const SHARP_MIND_RUN = 5;
/** Days away before a session counts as a comeback. */
export const COMEBACK_DAYS = 7;
/** Days learned on the same day as a buddy, in a row, for Buddy week. */
export const BUDDY_STREAK_STEP = 7;

const STREAK_NAMES: Record<number, [string, string]> = {
  3: ['3 days in a row', 'I learned 3 days in a row'],
  7: ['A week strong', 'I learned every day for a week'],
  14: ['Two weeks strong', 'I learned every day for two weeks'],
  30: ['A month strong', 'I learned every day for a month'],
};

export const HABITS: BadgeDef[] = [
  ...STREAK_STEPS.map((n) => ({
    id: `streak-${n}`,
    kind: 'habit' as const,
    name: STREAK_NAMES[n]![0],
    line: STREAK_NAMES[n]![1],
    howToEarn: `Learn ${n} days in a row (one rest day a week is fine)`,
  })),
  ...LESSON_STEPS.map((n) => ({
    id: `lessons-${n}`,
    kind: 'habit' as const,
    name: `${n} lessons`,
    line: `I finished ${n} AI lessons`,
    howToEarn: `Finish ${n} lessons`,
  })),
  { id: 'explorer', kind: 'habit', name: 'Explorer', line: 'I learned in 3 different courses', howToEarn: 'Finish a lesson in 3 different courses' },
  { id: 'sharp-mind', kind: 'habit', name: 'Sharp mind', line: `I got ${SHARP_MIND_RUN} answers right in a row`, howToEarn: `Get ${SHARP_MIND_RUN} answers right in a row` },
  { id: 'comeback', kind: 'habit', name: 'Welcome back', line: 'I came back to learning after a week away', howToEarn: 'Learn again after a week or more away' },
  { id: 'early-bird', kind: 'habit', name: 'Early bird', line: 'I learned before 8 in the morning', howToEarn: 'Finish a session before 08:00' },
  { id: 'night-owl', kind: 'habit', name: 'Night owl', line: 'I learned after 8 at night', howToEarn: 'Finish a session after 20:00' },
  { id: 'proud-of-it', kind: 'habit', name: 'Proud of it', line: 'I shared a win', howToEarn: 'Share one of your badges' },
];

export const BUDDY_BADGES: BadgeDef[] = [
  { id: 'buddy-joined', kind: 'buddy', name: 'Study buddy', line: "I'm learning with a buddy", howToEarn: 'Invite a friend who joins you, or join a friend' },
  {
    id: 'buddy-streak-7',
    kind: 'buddy',
    name: 'Buddy week',
    line: 'My buddy and I learned on the same days for a week',
    howToEarn: `Learn on the same day as your buddy, ${BUDDY_STREAK_STEP} days in a row`,
  },
];

export const BADGES: BadgeDef[] = [...QUESTS, ...WEEK_BADGES, ...COURSE_BADGES, ...TRACK_BADGES, ...MASTER_BADGES, ...HABITS, ...BUDDY_BADGES, ...RETIRED_BADGES];

export function badgeDef(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}

/** A course's week badges, then its finisher badge. */
export function courseBadges(courseId: string): BadgeDef[] {
  return [...WEEK_BADGES, ...COURSE_BADGES].filter((b) => b.courseId === courseId);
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
  return progress.filter((p) => p.status === 'done' && !isMasterId(p.lessonId)).length;
}
