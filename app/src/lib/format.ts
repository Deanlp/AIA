/** Format a count with the correct singular or plural noun. */
export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Doing a real task, on top of reading its steps. */
export const TASK_MINUTES = 10;

/** How long a lesson takes. A real task has its own time, because doing it is the point of the lesson. */
export function lessonTime(lesson: { minutes: number; task: boolean }): string {
  return `about ${lesson.minutes} min${lesson.task ? `, then a ${TASK_MINUTES} min task` : ''}`;
}
