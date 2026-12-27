import { WEEK_BADGES } from './badges.ts';
import { courseDone, shortTitle, weekProgress, type LessonMeta } from './course.ts';
import { countLabel } from './format.ts';

export interface ProgressNote {
  done: number;
  total: number;
  /** How far the learner is in the course. */
  main: string;
  /** What comes next: what's left for the week's badge, or what they've just finished. */
  detail: string;
}

/** What the note after a lesson says. `doneIds` includes that lesson; `badgeIds` are all the badges the learner has. */
export function progressNote(lesson: Pick<LessonMeta, 'courseId' | 'week'>, doneIds: Set<string>, badgeIds: Set<string>): ProgressNote {
  const { courseId, week } = lesson;
  const { done, total } = courseDone(courseId, doneIds);
  const title = shortTitle(courseId);
  if (done === total) {
    return { done, total, main: `All ${countLabel(total, 'lesson')} done in ${title}.`, detail: 'You’ve finished the whole course!' };
  }
  const main = `${done} of ${countLabel(total, 'lesson')} done in ${title}.`;
  const w = weekProgress(courseId, week, doneIds);
  const left = w.total - w.done;
  const badge = WEEK_BADGES.find((b) => b.courseId === courseId && b.week === week);
  const earned = badge !== undefined && badgeIds.has(badge.id);
  let detail: string;
  if (left === 0) detail = `You’ve finished week ${week}${earned ? `, and the “${badge.name}” badge is yours` : ''}.`;
  // A lesson can be added to a week after its badge was earned, and the badge stays theirs.
  else if (!badge || earned) detail = `${left} more to finish week ${week}.`;
  else detail = `${left} more in week ${week} for your “${badge.name}” badge.`;
  return { done, total, main, detail };
}
