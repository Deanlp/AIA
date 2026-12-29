import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AcademyDB } from './db.ts';
import { answerMove, pathInApp, takeIn } from './moveProgress.ts';
import { DexieProgressStore, type ExportedData } from './progressStore.ts';

const saved = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) });

let n = 0;
let store: DexieProgressStore;
beforeEach(() => {
  saved.clear();
  store = new DexieProgressStore('guest-new', new AcademyDB(`move-${n++}`));
});

/** The rows as the old address reads them, with its own learner id and settings the app no longer has. */
const learnerId = 'guest-old';
const old = {
  settings: { learnerId, goal: 'home', comfort: 'never', theme: 'system', firstName: 'Test', onboarded: true, courseId: 'beginner-ai', reminderTime: '20:00' },
  progress: [
    { learnerId, lessonId: 'w1-l1', lastScreen: 5, status: 'done', updatedAt: 100 },
    { learnerId, lessonId: 'w1-l2', lastScreen: 3, status: 'in_progress', updatedAt: 200 },
  ],
  reviews: [{ learnerId, questionId: 'w1-l1-q', nextDue: 900, intervalDays: 1, lastResult: 'correct', lastReviewedAt: 100 }],
  sessions: [{ id: 's-old', learnerId, startedAt: 90, lengthChoice: 'quick', blocksDone: 1, ended: 'finished', endedAt: 100 }],
  badges: [{ learnerId, badgeId: 'quest-lesson-1', earnedAt: 100 }],
};
const rows = (d: ExportedData) => ({ ...d, exportedAt: '' });

describe('progress from the old address', () => {
  it('comes in whole for someone with nothing here', async () => {
    expect(await answerMove(store, { type: 'move', snapshot: old })).toEqual({ type: 'moved' });
    const now = await store.exportAll();
    expect(now.settings).toMatchObject({ learnerId: 'guest-new', firstName: 'Test', onboarded: true, courseId: 'beginner-ai' });
    expect(now.settings).not.toHaveProperty('reminderTime');
    expect(now.progress).toHaveLength(2);
    expect([now.reviews.length, now.sessions.length, now.badges.length]).toEqual([1, 1, 1]);
    expect(now.progress.every((p) => p.learnerId === 'guest-new')).toBe(true);
  });

  it('keeps everything done here since', async () => {
    await store.saveSettings({ goal: 'job', courseId: 'ai-at-work', onboarded: true });
    await store.saveProgress({ lessonId: 'w1-l1', lastScreen: 1, status: 'in_progress', updatedAt: 500 });
    await store.saveProgress({ lessonId: 'w1-l2', lastScreen: 5, status: 'done', updatedAt: 600 });
    await store.saveSession({ id: 's-new', learnerId: 'guest-new', startedAt: 590, lengthChoice: 'long', blocksDone: 1 });
    await store.addBadge('quest-lesson-1', 600);
    await takeIn(store, old);
    expect(await store.getSettings()).toMatchObject({ goal: 'job', courseId: 'ai-at-work', firstName: 'Test' });
    // The furthest status wins, whichever address it was reached at.
    expect(await store.getProgress('w1-l1')).toMatchObject({ status: 'done', updatedAt: 100 });
    expect(await store.getProgress('w1-l2')).toMatchObject({ status: 'done', updatedAt: 600 });
    expect((await store.allSessions()).map((s) => s.id)).toEqual(['s-old', 's-new']);
    expect(await store.allBadges()).toEqual([{ learnerId: 'guest-new', badgeId: 'quest-lesson-1', earnedAt: 100 }]);
  });

  it('changes nothing the second time', async () => {
    await takeIn(store, old);
    const once = rows(await store.exportAll());
    await takeIn(store, old);
    expect(rows(await store.exportAll())).toEqual(once);
  });

  it('only says "moved" once it is saved', async () => {
    vi.spyOn(store, 'importSnapshot').mockRejectedValueOnce(new Error('no space'));
    expect(await answerMove(store, { type: 'move', snapshot: old })).toEqual({ type: 'failed' });
    expect(saved.size).toBe(0);
    expect(await store.allProgress()).toEqual([]);
  });

  it('ignores anything else, and drops what it doesn’t know', async () => {
    expect(await answerMove(store, { type: 'other' })).toBeUndefined();
    expect(await answerMove(store, null)).toBeUndefined();
    await takeIn(store, { progress: [{ lessonId: 'w1-l1' }, 'x'], badges: 'no' });
    expect(await store.allProgress()).toEqual([]);
  });

  it('opens the page they came for, and never another site', () => {
    expect(pathInApp('/course/stay-safe?x=1#y')).toBe('/course/stay-safe?x=1#y');
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', undefined, 7]) expect(pathInApp(bad)).toBe('/');
  });
});
