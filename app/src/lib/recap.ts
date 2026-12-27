import { WEEK_BADGES, type BadgeDef } from './badges.ts';
import { lessonMeta, weekLessons, type Lesson, type LessonMeta } from './course.ts';
import type { Badge, Progress } from './types.ts';

export interface LessonRecap {
  lesson: LessonMeta;
  finishedAt: number;
  /** Badges are earned per week, so this is the badge of the lesson's week. */
  badge?: BadgeDef;
  earnedAt?: number;
  weekDone: number;
  weekTotal: number;
}

/** The recap of a finished lesson, or undefined when it isn't finished or isn't in this course. */
export function lessonRecap(courseId: string | null, lessonId: string | null, progress: Progress[], badges: Badge[]): LessonRecap | undefined {
  const lesson = lessonId ? lessonMeta(lessonId) : undefined;
  if (!lesson || lesson.courseId !== courseId) return undefined;
  const done = new Map(progress.filter((p) => p.status === 'done').map((p) => [p.lessonId, p]));
  const row = done.get(lesson.id);
  if (!row) return undefined;
  const badge = WEEK_BADGES.find((b) => b.courseId === lesson.courseId && b.week === lesson.week);
  const week = weekLessons(lesson.courseId, lesson.week);
  return {
    lesson,
    finishedAt: row.updatedAt,
    badge,
    earnedAt: badges.find((b) => b.badgeId === badge?.id)?.earnedAt,
    weekDone: week.filter((l) => done.has(l.id)).length,
    weekTotal: week.length,
  };
}

/** What the lesson taught, one point per teach screen, in the lesson's own words. */
export function mainPoints(lesson: Lesson): string[] {
  return lesson.screens.filter((s) => s.kind === 'teach').map((s) => s.body);
}

export function recapUrl(lesson: Pick<LessonMeta, 'id' | 'courseId'>): string {
  return `/recap?course=${lesson.courseId}&lesson=${lesson.id}`;
}

/** The course page, opened at one lesson in its week. */
export function lessonInCourseUrl(lesson: Pick<LessonMeta, 'id' | 'courseId'>): string {
  return `/course/${lesson.courseId}?lesson=${lesson.id}`;
}
