import { courses as allCourses, lessons as allLessons } from 'virtual:course-index';
import type { CourseMeta, Lesson, LessonMeta, LessonQuestion, WeekFile, WeekInfo } from '../../content-pipeline/types.ts';
import { masterTopics } from './masters.ts';

export type { CourseMeta, Lesson, LessonMeta, LessonQuestion, WeekInfo };

export const courses: CourseMeta[] = allCourses;
export const lessons: LessonMeta[] = allLessons;
export const DEFAULT_COURSE = 'beginner-ai';

const courseById = new Map(allCourses.map((c) => [c.id, c]));
export function course(id: string | undefined): CourseMeta | undefined {
  return id ? courseById.get(id) : undefined;
}

/** Lessons of a course in order (week, then n). */
export function courseLessons(courseId: string): LessonMeta[] {
  return allLessons.filter((l) => l.courseId === courseId);
}

/** Find what remains after a session without suggesting previously completed lessons. */
export function nextUnfinishedLesson(courseId: string, doneIds: Set<string>): LessonMeta | undefined {
  return courseLessons(courseId).find((l) => !doneIds.has(l.id));
}

const byId = new Map(allLessons.map((l) => [l.id, l]));
export function lessonMeta(id: string): LessonMeta | undefined {
  return byId.get(id);
}

/** Drops saved rows for lessons that are no longer in the course pack (for example a removed course). */
export function withKnownLessons<T extends { lessonId: string }>(rows: T[]): T[] {
  return rows.filter((r) => byId.has(r.lessonId));
}

const questions = new Map<string, LessonQuestion>();
for (const l of allLessons) if (l.question) questions.set(l.question.id, l.question);
// A Master this topic's last check comes back in the quick review too.
for (const t of masterTopics) for (const q of t.steps.flatMap((step) => step.final?.questions ?? [])) questions.set(q.id, q);
export function questionById(id: string): LessonQuestion | undefined {
  return questions.get(id);
}

/** Warm-up mixing key: course + week, or the Master this topic. */
export function weekKeyOfQuestion(id: string): string {
  const q = questions.get(id);
  if (q?.topicId) return `master:${q.topicId}`;
  return q ? `${q.courseId}:${q.week}` : '';
}

export function weekInfo(courseId: string, week: number): WeekInfo | undefined {
  return course(courseId)?.weeks.find((w) => w.week === week);
}

export function weekLessons(courseId: string, week: number): LessonMeta[] {
  return allLessons.filter((l) => l.courseId === courseId && l.week === week);
}

/** Count the actual lessons in a week; weeks need not have the same length. */
export function weekProgress(courseId: string, week: number, doneIds: Set<string>): { done: number; total: number } {
  const items = weekLessons(courseId, week);
  return { done: items.filter((l) => doneIds.has(l.id)).length, total: items.length };
}

/** Where a lesson is in its whole course, so it has the same number wherever it shows and however it was opened. */
export function lessonPosition(lesson: Pick<LessonMeta, 'id' | 'courseId'>): string {
  const ids = courseLessons(lesson.courseId).map((l) => l.id);
  return `Lesson ${ids.indexOf(lesson.id) + 1} of ${ids.length}`;
}

/** Count the finished lessons in a whole course. */
export function courseDone(courseId: string, doneIds: Set<string>): { done: number; total: number } {
  const items = courseLessons(courseId);
  return { done: items.filter((l) => doneIds.has(l.id)).length, total: items.length };
}

export function weekUrl(courseId: string, week: number): string {
  return `/lessons/${courseId}/week-${week}.json`;
}

// Share simultaneous loads, but don't keep the response after it settles:
// a week opened offline may be refreshed by the worker before it is next opened.
const loadingWeeks = new Map<string, Promise<WeekFile>>();
export function loadWeek(courseId: string, week: number): Promise<WeekFile> {
  const url = weekUrl(courseId, week);
  let pending = loadingWeeks.get(url);
  if (!pending) {
    pending = fetch(url, { cache: 'no-cache' }).then((res) => {
      if (!res.ok) throw new Error(`Week ${week} is not saved on this phone yet.`);
      return res.json() as Promise<WeekFile>;
    }).finally(() => loadingWeeks.delete(url));
    loadingWeeks.set(url, pending);
  }
  return pending;
}

export async function loadLesson(id: string): Promise<Lesson> {
  const meta = byId.get(id);
  if (!meta) throw new Error(`Unknown lesson ${id}`);
  const wf = await loadWeek(meta.courseId, meta.week);
  const l = wf.lessons.find((x) => x.id === id);
  if (!l) throw new Error(`Lesson ${id} is not available.`);
  return l;
}

export function courseTitle(id: string): string {
  return course(id)?.title ?? id;
}

/** Some course titles have a short name before the colon ("AI for Your Small Business" has none). */
export function shortTitle(id: string): string {
  return courseTitle(id).split(':')[0] ?? id;
}
