import { course, courseLessons, lessonMeta, type LessonMeta } from './course.ts';
import type { FastTrack, Progress, Settings } from './types.ts';

/** How long one card takes: a title, one line and a tap. An estimate until real people have tried it. */
export const CARD_SECONDS = 10;
/** With fewer cards than this left, the fast track saves nothing worth offering. */
export const LEAST_CARDS = 4;

/** Lessons finished in the course before we ask "How's it going?". */
export const PACE_AFTER = 3;

type Marks = FastTrack | undefined;

const idsWith = (progress: Progress[], status: Progress['status']) => new Set(progress.filter((p) => p.status === status).map((p) => p.lessonId));

export function hasFastTrack(courseId: string | undefined): boolean {
  return Boolean(course(courseId)?.fastTrack);
}

/**
 * Lessons the learner said they know and hasn't done. One they've since opened and left halfway isn't skipped
 * any more, and a lesson everyone reads in full never is.
 */
export function skippedLessons(progress: Progress[], track: Marks): Set<string> {
  if (!track) return new Set();
  const touched = new Set([...idsWith(progress, 'done'), ...idsWith(progress, 'in_progress')]);
  return new Set(track.known.filter((id) => !touched.has(id) && !lessonMeta(id)?.readInFull));
}

/** Lessons to leave out when looking for the next one: done or skipped. Never use it to count what someone did. */
export function coveredLessons(progress: Progress[], track: Marks): Set<string> {
  return new Set([...idsWith(progress, 'done'), ...skippedLessons(progress, track)]);
}

/** The course's lessons that are still to do. */
export function lessonsLeft(courseId: string, progress: Progress[], track: Marks): LessonMeta[] {
  const covered = coveredLessons(progress, track);
  return courseLessons(courseId).filter((l) => !covered.has(l.id));
}

/** One card per lesson, except the lessons everyone reads in full and any the learner has finished or started. */
export function fastTrackCards(courseId: string, progress: Progress[]): LessonMeta[] {
  if (!hasFastTrack(courseId)) return [];
  const touched = new Set([...idsWith(progress, 'done'), ...idsWith(progress, 'in_progress')]);
  return courseLessons(courseId).filter((l) => !l.readInFull && !touched.has(l.id));
}

const answered = (track: Marks) => new Set([...(track?.known ?? []), ...(track?.learn ?? [])]);

export function cardsLeft(courseId: string, progress: Progress[], track: Marks): LessonMeta[] {
  const has = answered(marksFor(courseId, track));
  return fastTrackCards(courseId, progress).filter((l) => !has.has(l.id));
}

/** The learner's answers for this course. */
export function marksFor(courseId: string, track: Marks): Marks {
  return track?.courseId === courseId ? track : undefined;
}

/** No answers: a new run, or back to the full course. */
export function clearedTrack(courseId: string, at: number): FastTrack {
  return { courseId, at, known: [], learn: [] };
}

/** Saves one card's answer, or takes it back with null. */
export function answerCard(courseId: string, track: Marks, lessonId: string, answer: 'known' | 'learn' | null, at: number): FastTrack {
  const now = marksFor(courseId, track) ?? clearedTrack(courseId, at);
  const known = now.known.filter((id) => id !== lessonId);
  const learn = now.learn.filter((id) => id !== lessonId);
  if (answer === 'known') known.push(lessonId);
  if (answer === 'learn') learn.push(lessonId);
  return { ...now, at, known, learn };
}

export function cardMinutes(cards: number): number {
  return Math.max(1, Math.ceil((cards * CARD_SECONDS) / 60));
}

/** Every card answered, something known, and nothing left to do. The lessons everyone reads can't be known, so they're finished. */
export function fastTrackFinished(progress: Progress[], track: Marks): boolean {
  if (!track?.finishedAt || !hasFastTrack(track.courseId)) return false;
  return track.known.some((id) => lessonMeta(id)?.courseId === track.courseId && !lessonMeta(id)?.readInFull) && lessonsLeft(track.courseId, progress, track).length === 0;
}

/** Whether this learner has answered any card of the course. */
export function onFastTrack(courseId: string, track: Marks): boolean {
  return answered(marksFor(courseId, track)).size > 0;
}

/** "How's it going?" is asked once, to someone who has tried the course and still has enough cards left to save time. */
export function asksPace(courseId: string, progress: Progress[], settings: Pick<Settings, 'pace' | 'fastTrack'> | undefined): boolean {
  if (!hasFastTrack(courseId) || settings?.pace) return false;
  const done = idsWith(progress, 'done');
  return (
    courseLessons(courseId).filter((l) => done.has(l.id)).length >= PACE_AFTER &&
    !onFastTrack(courseId, settings?.fastTrack) &&
    fastTrackCards(courseId, progress).length >= LEAST_CARDS
  );
}

/**
 * What the course page shows: the offer, the way back into the cards, or where the learner is now.
 * Nothing for a course without a fast track, with too few cards left, or once nothing is skipped.
 */
export function fastTrackState(courseId: string, progress: Progress[], track: Marks): 'offer' | 'busy' | 'on' | null {
  if (!hasFastTrack(courseId)) return null;
  const mine = marksFor(courseId, track);
  if (!onFastTrack(courseId, mine)) return fastTrackCards(courseId, progress).length >= LEAST_CARDS ? 'offer' : null;
  if (!mine?.finishedAt && cardsLeft(courseId, progress, mine).length > 0) return 'busy';
  return skippedLessons(progress, mine).size > 0 ? 'on' : null;
}
