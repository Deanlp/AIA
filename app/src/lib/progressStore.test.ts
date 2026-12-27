import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { AcademyDB } from './db.ts';
import { DexieProgressStore } from './progressStore.ts';

let n = 0;
let store: DexieProgressStore;
beforeEach(() => {
  store = new DexieProgressStore('guest-1', new AcademyDB(`test-${n++}`));
});

describe('ProgressStore (IndexedDB)', () => {
  it('creates settings with defaults and merges patches', async () => {
    expect(await store.getSettings()).toBeUndefined();
    await store.saveSettings({ goal: 'home' });
    const s = await store.saveSettings({ firstName: 'Thandi' });
    expect(s).toMatchObject({ learnerId: 'guest-1', goal: 'home', firstName: 'Thandi', theme: 'system' });
  });

  it('opens settings from when the app had a daily reminder, and leaves those parts out', async () => {
    const old = { learnerId: 'guest-1', goal: 'home', comfort: 'some', theme: 'dark', onboarded: true, reminderTime: '20:00', notificationsAsked: true, notificationsDenied: true, lastReminderDay: '2026-12-26' };
    const db = new AcademyDB(`test-${n++}`);
    await db.settings.put(old as never);
    const onPhone = new DexieProgressStore('guest-1', db);
    const kept = { learnerId: 'guest-1', goal: 'home', comfort: 'some', theme: 'dark', onboarded: true };
    expect(await onPhone.getSettings()).toEqual(kept);
    await onPhone.saveSettings({ goal: 'business' });
    expect(await db.settings.get('guest-1')).toEqual({ ...kept, goal: 'business' });
  });

  it('saves progress after every screen and overwrites by lesson', async () => {
    await store.saveProgress({ lessonId: 'w1-l1', lastScreen: 1, status: 'in_progress', updatedAt: 1 });
    await store.saveProgress({ lessonId: 'w1-l1', lastScreen: 2, status: 'in_progress', updatedAt: 2 });
    await store.saveProgress({ lessonId: 'w1-l2', lastScreen: 0, status: 'in_progress', updatedAt: 3 });
    expect((await store.getProgress('w1-l1'))?.lastScreen).toBe(2);
    expect(await store.allProgress()).toHaveLength(2);
  });

  it('awards a badge only once', async () => {
    expect(await store.addBadge('quest-lesson-1', 10)).toBe(true);
    expect(await store.addBadge('quest-lesson-1', 20)).toBe(false);
    const badges = await store.allBadges();
    expect(badges).toHaveLength(1);
    expect(badges[0]?.earnedAt).toBe(10);
  });

  it('stores sessions and review items', async () => {
    await store.saveSession({ id: 's1', learnerId: 'x', startedAt: 5, lengthChoice: 'standard', blocksDone: 0 });
    await store.updateSession('s1', { blocksDone: 1, ended: 'stopped_at_boundary' });
    const [s] = await store.allSessions();
    expect(s).toMatchObject({ learnerId: 'guest-1', blocksDone: 1, ended: 'stopped_at_boundary' });
    await store.saveReview({ learnerId: 'x', questionId: 'w1-l1-q1', intervalDays: 1, nextDue: 9, lastResult: 'wrong' });
    expect((await store.getReview('w1-l1-q1'))?.learnerId).toBe('guest-1');
  });

  it('exports everything and deletes everything', async () => {
    await store.saveSettings({ goal: 'work' });
    await store.saveProgress({ lessonId: 'w1-l1', lastScreen: 0, status: 'done', updatedAt: 1 });
    await store.addBadge('week-1', 1);
    const data = await store.exportAll();
    expect(data.settings?.goal).toBe('work');
    expect(data.progress).toHaveLength(1);
    expect(data.badges).toHaveLength(1);
    const name = `test-${n - 1}`;
    await store.deleteAll();
    const dbs = await indexedDB.databases();
    expect(dbs.map((d) => d.name)).not.toContain(name);
    const fresh = new DexieProgressStore('guest-1', new AcademyDB(name));
    expect(await fresh.allProgress()).toEqual([]);
    expect(await fresh.getSettings()).toBeUndefined();
  });
});
