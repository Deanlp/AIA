import { lessons as allLessons } from 'virtual:course-index';
import type { Lesson, LessonMeta, LessonQuestion, WeekFile } from '../../content-pipeline/types.ts';

export type { Lesson, LessonMeta, LessonQuestion };

export const WEEKS = [
  { week: 1, theme: 'Meet your AI assistant', badge: 'First conversation' },
  { week: 2, theme: 'Asking well', badge: 'Prompt builder' },
  { week: 3, theme: 'Everyday writing', badge: 'Done and sent' },
  { week: 4, theme: 'Life admin and money', badge: 'Admin sorted' },
  { week: 5, theme: 'Check before you trust', badge: 'Sharp checker' },
  { week: 6, theme: 'Your AI toolkit', badge: 'Toolkit ready' },
] as const;

export const lessons: LessonMeta[] = allLessons;
/** Draft lessons are skipped by the player. */
export const readyLessons: LessonMeta[] = allLessons.filter((l) => l.status === 'ready');

const byId = new Map(allLessons.map((l) => [l.id, l]));
export function lessonMeta(id: string): LessonMeta | undefined {
  return byId.get(id);
}

const questions = new Map<string, LessonQuestion>();
for (const l of allLessons) if (l.question) questions.set(l.question.id, l.question);
export function questionById(id: string): LessonQuestion | undefined {
  return questions.get(id);
}

export function weekOfQuestion(id: string): number {
  return questions.get(id)?.week ?? 0;
}

export function readyCount(week: number): number {
  return readyLessons.filter((l) => l.week === week).length;
}

export function weekUrl(week: number): string {
  return `/lessons/week-${week}.json`;
}

const weekCache = new Map<number, Promise<WeekFile>>();
export function loadWeek(week: number): Promise<WeekFile> {
  let p = weekCache.get(week);
  if (!p) {
    p = fetch(weekUrl(week)).then((r) => {
      if (!r.ok) throw new Error(`Week ${week} is not available offline yet.`);
      return r.json() as Promise<WeekFile>;
    });
    p.catch(() => weekCache.delete(week));
    weekCache.set(week, p);
  }
  return p;
}

export async function loadLesson(id: string): Promise<Lesson> {
  const meta = byId.get(id);
  if (!meta) throw new Error(`Unknown lesson ${id}`);
  const wf = await loadWeek(meta.week);
  const l = wf.lessons.find((x) => x.id === id);
  if (!l) throw new Error(`Lesson ${id} is not ready yet.`);
  return l;
}
