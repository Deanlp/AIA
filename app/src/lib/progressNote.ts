import { TRACK_BADGES, WEEK_BADGES } from './badges.ts';
import { courseDone, courseLessons, shortTitle, weekProgress, type LessonMeta } from './course.ts';
import { countLabel } from './format.ts';

export interface ProgressNote {
  /** How full the bar is, 0 to 1. */
  value: number;
  /** How far the learner is. */
  main: string;
  /** What comes next: what's left for a badge, or what they've just finished. */
  detail: string;
}

export interface Learner {
  /** Finished lessons, the one the note comes after included. */
  doneIds: Set<string>;
  /** Every badge they have. */
  badgeIds: Set<string>;
  /** Lessons they said they know, on the fast track. */
  skippedIds?: Set<string>;
  /** The course whose fast track cards they've all answered, so its badge can still be earned. */
  trackCourseId?: string;
}

/** What the note after a lesson says. */
export function progressNote(lesson: Pick<LessonMeta, 'courseId' | 'week'>, learner: Learner): ProgressNote {
  const { courseId, week } = lesson;
  const { doneIds, badgeIds, skippedIds } = learner;
  const { done, total } = courseDone(courseId, doneIds);
  const skipped = courseLessons(courseId).filter((l) => skippedIds?.has(l.id) && !doneIds.has(l.id)).length;
  if (skipped > 0) return listNote(courseId, done, total - skipped - done, learner);

  const title = shortTitle(courseId);
  const value = done / total;
  if (done === total) return { value, main: `All ${countLabel(total, 'lesson')} done in ${title}.`, detail: 'You’ve finished the whole course!' };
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
  return { value, main, detail };
}

/** Someone who skipped lessons isn't going for the week's badge, so the note counts what's left on their own list. */
function listNote(courseId: string, done: number, left: number, { badgeIds, trackCourseId }: Learner): ProgressNote {
  const list = `your ${shortTitle(courseId)} list`;
  const value = done / (done + left);
  const badge = TRACK_BADGES.find((b) => b.courseId === courseId);
  const earned = badge !== undefined && badgeIds.has(badge.id);
  if (left === 0) return { value, main: `You’ve finished ${list}.`, detail: earned ? `The “${badge.name}” badge is yours.` : 'You can still open any lesson you skipped.' };
  const goingForIt = badge && !earned && trackCourseId === courseId;
  return {
    value,
    main: `${countLabel(left, 'lesson')} left on ${list}.`,
    detail: goingForIt ? `Finish ${left === 1 ? 'it' : 'them'} for your “${badge.name}” badge.` : `You’ve done ${countLabel(done, 'lesson')} so far.`,
  };
}
