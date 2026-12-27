import type { BadgeDef } from './badges.ts';
import { syncBuddy } from './buddy.ts';
import { awardHabits } from './finish.ts';
import type { ProgressStore } from './progressStore.ts';
import { planReviews } from './scheduler.ts';

/** One id per course, so going through the cards again never adds a second learning day. */
export const fastTrackSessionId = (courseId: string) => `fast-track-${courseId}`;

/**
 * The last card is answered. The questions of the lessons they know (`questionIds`) come back in the quick review over
 * the next days. The first run counts as that day's learning, with no lesson in it.
 * The session is written once, already ended: an open one would be picked up later as an unfinished lesson.
 */
export async function finishCards(store: ProgressStore, courseId: string, questionIds: string[], openedAt: number, at: number): Promise<BadgeDef[]> {
  const id = fastTrackSessionId(courseId);
  if (!(await store.allSessions()).some((s) => s.id === id)) {
    await store.saveSession({
      id,
      learnerId: store.learnerId,
      startedAt: Math.min(openedAt, at),
      lastActiveAt: at,
      endedAt: at,
      ended: 'finished',
      lengthChoice: 'quick',
      courseId,
      blocksPlanned: 0,
      blocksDone: 0,
    });
  }
  for (const item of planReviews(store.learnerId, questionIds, await store.allReviews(), at)) await store.saveReview(item);
  const fresh = await awardHabits(store, at);
  void syncBuddy(store);
  return fresh;
}
