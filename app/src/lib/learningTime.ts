import { lessonMeta } from './course.ts';
import { masterTopics } from './masters.ts';
import { DAY_MS } from './time.ts';
import type { Progress } from './types.ts';

const stepMinutes = new Map(masterTopics.flatMap((t) => t.steps.map((s): [string, number] => [s.id, s.minutes])));

/**
 * Minutes of lessons and Master this steps finished in the last 7 days, by their own reading time.
 * The clock can't tell reading from a phone left open, so it isn't used.
 */
export function minutesLearned(progress: Progress[], at: number): number {
  return progress
    .filter((p) => p.status === 'done' && at - p.updatedAt < 7 * DAY_MS)
    .reduce((sum, p) => sum + (lessonMeta(p.lessonId)?.minutes ?? stepMinutes.get(p.lessonId) ?? 0), 0);
}
