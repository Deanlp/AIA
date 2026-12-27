import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { AcademyDB } from './db.ts';
import { DexieProgressStore } from './progressStore.ts';
import { finishStep, recordFinalAnswer } from './masterProgress.ts';
import { isMasterId, isStepOpen, masterTopic, masterTopics, resumeFrame, stepFrames, topicMinutes, topicOfferedAfter, topicsForWeek, topicState } from './masters.ts';
import { questionById, weekKeyOfQuestion } from './course.ts';
import { badgeDef } from './badges.ts';
import { habitBadges } from './rewards.ts';
import { streakDays } from './streak.ts';
import type { Progress } from './types.ts';

const topic = masterTopic('ask-well')!;
const HOUR = 3_600_000;
const noon = (d: number) => new Date(2026, 11, d, 12).getTime();
const done = (...ids: string[]) => ids.map((lessonId) => ({ lessonId, status: 'done' as const }));

let n = 0;
let store: DexieProgressStore;
beforeEach(() => {
  store = new DexieProgressStore('guest-1', new AcademyDB(`masters-${n++}`));
});
const finish = (step: number, at: number) => finishStep(store, topic, topic.steps[step - 1]!, at - HOUR, at, 3);

describe('where a learner is in a topic', () => {
  it('opens the steps one by one', () => {
    const fresh = topicState(topic, []);
    expect(fresh).toEqual({ done: 0, total: 4, started: false, finished: false, next: 1 });
    expect([1, 2, 3, 4].map((s) => isStepOpen(fresh, s))).toEqual([true, false, false, false]);
    const two = topicState(topic, done('master-ask-well-1', 'master-ask-well-2'));
    expect(two).toMatchObject({ done: 2, started: true, next: 3 });
    expect([1, 2, 3, 4].map((s) => isStepOpen(two, s))).toEqual([true, true, true, false]);
    expect([0, 5, 1.5, NaN].some((s) => isStepOpen(two, s))).toBe(false);
  });
  it('is started by opening step 1, and finished after step 4', () => {
    expect(topicState(topic, [{ lessonId: 'master-ask-well-1', status: 'in_progress' }])).toMatchObject({ done: 0, started: true, next: 1 });
    expect(topicState(topic, done(...topic.steps.map((s) => s.id)))).toEqual({ done: 4, total: 4, started: true, finished: true, next: undefined });
  });
  it('is offered after its lesson, in its week', () => {
    expect(topicOfferedAfter(['w2-l7', 'w2-l8'])?.id).toBe('ask-well');
    expect(topicOfferedAfter(['w2-l7'])).toBeUndefined();
    expect(topicsForWeek('beginner-ai', 2).map((t) => t.id)).toContain('ask-well');
    expect(topicMinutes(topic) % 5).toBe(0);
  });
  it('opens a step where it was left, and the last check at its first question', () => {
    const last = stepFrames(topic.steps[3]!);
    expect(last.map((f) => f.kind)).toEqual(['task', 'final', 'final', 'final', 'final']);
    expect([undefined, 0, 1, 3, 99].map((saved) => resumeFrame(last, saved))).toEqual([0, 0, 1, 1, 1]);
    expect(resumeFrame(stepFrames(topic.steps[1]!), 1)).toBe(1);
  });
});

describe('finishing a step', () => {
  it('counts as that day’s learning, and leaves no lesson to carry on', async () => {
    await finish(1, noon(10));
    const [session, ...more] = await store.allSessions();
    expect(more).toEqual([]);
    expect(session).toMatchObject({ endedAt: noon(10), startedAt: noon(10) - HOUR, ended: 'finished', courseId: 'beginner-ai' });
    expect(streakDays([session!], [], noon(10))).toBe(1);
    expect(await store.getProgress('master-ask-well-1')).toMatchObject({ status: 'done' });
  });
  it('gives the topic badge once, after step 4', async () => {
    for (const s of [1, 2, 3]) expect((await finish(s, noon(9 + s))).map((b) => b.id)).not.toContain('master-ask-well');
    expect((await finish(4, noon(13))).map((b) => b.id)).toContain('master-ask-well');
    const before = await Promise.all([store.allSessions(), store.allProgress(), store.allBadges()]);
    expect(await finish(4, noon(14))).toEqual([]);
    expect(await Promise.all([store.allSessions(), store.allProgress(), store.allBadges()])).toEqual(before);
    expect(badgeDef('master-ask-well')).toMatchObject({ name: 'Asks well', kind: 'master' });
  });
  it('doesn’t count as a lesson', () => {
    const rows = (ids: string[]): Progress[] => ids.map((lessonId) => ({ learnerId: 'x', lessonId, status: 'done', lastScreen: 3, updatedAt: 0 }));
    const lessonIds = ['w1-l1', 'w1-l2', 'w1-l3', 'w1-l4', 'w1-l5', 'w1-l6'];
    const steps = masterTopics.flatMap((t) => t.steps.map((s) => s.id));
    expect(steps.every(isMasterId)).toBe(true);
    expect(habitBadges([], rows([...lessonIds, ...steps]), noon(10))).toEqual(habitBadges([], rows(lessonIds), noon(10)));
  });
});

describe('the last check', () => {
  const q = topic.steps[3]!.final!.questions[0]!;
  it('brings its questions back in the quick review, with the first answer', async () => {
    await recordFinalAnswer(store, q.id, false, noon(10));
    const first = await store.getReview(q.id);
    expect(first).toBeDefined();
    await recordFinalAnswer(store, q.id, true, noon(10) + 1000);
    expect(await store.getReview(q.id)).toEqual(first);
  });
  it('is known to the quick review, as a subject of its own', () => {
    expect(questionById(q.id)?.question).toBe(q.question);
    expect(weekKeyOfQuestion(q.id)).toBe('master:ask-well');
    // The questions inside a step teach. They aren't asked again.
    const inside = topic.steps[2]!.screens.flatMap((s) => (s.kind === 'check' ? [s.question.id] : []));
    expect(inside.map(questionById)).toEqual(inside.map(() => undefined));
  });
});
