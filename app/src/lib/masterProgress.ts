import { badgeDef, type BadgeDef } from './badges.ts';
import { awardHabits } from './finish.ts';
import type { MasterStep, MasterTopic } from './masters.ts';
import { newId, type ProgressStore } from './progressStore.ts';
import { scheduleAnswer } from './scheduler.ts';

/**
 * Finishes a step: it counts as that day's learning, and the last one earns the topic's badge.
 * The session is written once, already ended. An open one would be picked up later as an unfinished lesson.
 * Returns the badges it earned. A step that was already done changes nothing.
 */
export async function finishStep(store: ProgressStore, topic: MasterTopic, step: MasterStep, openedAt: number, at: number, screens: number): Promise<BadgeDef[]> {
  if ((await store.getProgress(step.id))?.status === 'done') return [];
  await store.saveProgress({ lessonId: step.id, lastScreen: screens, status: 'done', updatedAt: at });
  await store.saveSession({
    id: newId(),
    learnerId: store.learnerId,
    startedAt: Math.min(openedAt, at),
    lastActiveAt: at,
    endedAt: at,
    ended: 'finished',
    lengthChoice: 'quick',
    courseId: topic.courseId,
    blocksPlanned: 1,
    blocksDone: 1,
  });
  const fresh: BadgeDef[] = [];
  if (step.id === topic.steps.at(-1)?.id) {
    const def = badgeDef(topic.badge.id);
    if (def && (await store.addBadge(def.id, at))) fresh.push(def);
  }
  return [...fresh, ...(await awardHabits(store, at))];
}

/** The last check's questions join the quick review, with the learner's first answer. Trying again doesn't change it. */
export async function recordFinalAnswer(store: ProgressStore, questionId: string, correct: boolean, at: number): Promise<void> {
  if (await store.getReview(questionId)) return;
  await store.saveReview(scheduleAnswer(undefined, store.learnerId, questionId, correct ? 'correct' : 'wrong', at));
}

const jobKey = (stepId: string) => `aia.${stepId}.job`;

/** The job picked in "Do it with help", kept on this phone while the learner is in their AI app. */
export function savedJob(stepId: string): number {
  try {
    return Number(localStorage.getItem(jobKey(stepId))) || 0;
  } catch {
    return 0;
  }
}
export function saveJob(stepId: string, job: number): void {
  try {
    localStorage.setItem(jobKey(stepId), String(job));
  } catch {
    /* private mode: they pick again */
  }
}
