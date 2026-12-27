import { lessonProblem } from './lessonProblem.ts';

export type NextLesson<T> = { kind: 'opened'; index: number; lesson: T } | { kind: 'stuck'; message: string };

/**
 * The next lesson of a session. The session moves on only once the lesson is here, so a failed
 * try leaves it where it was, and the next try opens the same lesson.
 */
export async function openNextLesson<T>(
  plan: string[],
  blockIdx: number,
  load: (id: string) => Promise<T>,
  online: () => boolean,
): Promise<NextLesson<T> | undefined> {
  const index = blockIdx + 1;
  const id = plan[index];
  if (!id) return undefined;
  try {
    return { kind: 'opened', index, lesson: await load(id) };
  } catch (e) {
    return { kind: 'stuck', message: `The next lesson didn’t open. ${lessonProblem((e as Error).message, online()).body}` };
  }
}
