import { describe, expect, it } from 'vitest';
import { cleanSnapshot, EMPTY_SNAPSHOT, mergeSnapshots, toSnapshot, type SyncSnapshot } from './syncMerge.ts';

const snap = (p: Partial<SyncSnapshot>): SyncSnapshot => ({ ...EMPTY_SNAPSHOT, settings: {}, ...p });

describe('progress sync merge', () => {
  it('keeps each lesson at its furthest status, then the newest', () => {
    const a = snap({ progress: [{ lessonId: 'l1', status: 'done', lastScreen: 9, updatedAt: 1 }, { lessonId: 'l2', status: 'in_progress', lastScreen: 2, updatedAt: 5 }] });
    const b = snap({ progress: [{ lessonId: 'l1', status: 'in_progress', lastScreen: 3, updatedAt: 9 }, { lessonId: 'l2', status: 'in_progress', lastScreen: 4, updatedAt: 6 }, { lessonId: 'l3', status: 'not_started', lastScreen: 0, updatedAt: 1 }] });
    const m = mergeSnapshots(a, b);
    const by = Object.fromEntries(m.progress.map((p) => [p.lessonId, p]));
    expect(by.l1?.status).toBe('done');
    expect(by.l2?.lastScreen).toBe(4);
    expect(by.l3).toBeDefined();
  });

  it('keeps sessions from both phones and the first date of each badge', () => {
    const a = snap({ sessions: [{ id: 's1', startedAt: 10, lengthChoice: 'quick', blocksDone: 1 }], badges: [{ badgeId: 'b1', earnedAt: 50 }] });
    const b = snap({ sessions: [{ id: 's2', startedAt: 5, lengthChoice: 'standard', blocksDone: 2 }, { id: 's1', startedAt: 10, lengthChoice: 'quick', blocksDone: 2, ended: 'finished' }], badges: [{ badgeId: 'b1', earnedAt: 20 }, { badgeId: 'b2', earnedAt: 70 }] });
    const m = mergeSnapshots(a, b);
    expect(m.sessions.map((s) => s.id)).toEqual(['s2', 's1']);
    expect(m.sessions[1]?.ended).toBe('finished');
    expect(m.badges.find((x) => x.badgeId === 'b1')?.earnedAt).toBe(20);
    expect(m.badges).toHaveLength(2);
  });

  it('keeps the newest review answer', () => {
    const a = snap({ reviews: [{ questionId: 'q', nextDue: 100, intervalDays: 1, lastResult: 'wrong', lastReviewedAt: 10 }] });
    const b = snap({ reviews: [{ questionId: 'q', nextDue: 50, intervalDays: 3, lastResult: 'correct', lastReviewedAt: 20 }] });
    expect(mergeSnapshots(a, b).reviews[0]?.lastResult).toBe('correct');
    expect(mergeSnapshots(b, a).reviews[0]?.lastResult).toBe('correct');
  });

  it('takes the newest fast track answers as a whole, whichever phone they came from', () => {
    const track = (at: number, known: string[]) => snap({ settings: { fastTrack: { courseId: 'beginner-ai', at, known, learn: [] } } });
    const older = track(10, ['l1', 'l2']);
    const newer = track(20, []); // went back to the full course
    expect(mergeSnapshots(older, newer).settings.fastTrack).toEqual(newer.settings.fastTrack);
    expect(mergeSnapshots(newer, older).settings.fastTrack).toEqual(newer.settings.fastTrack);
    // A phone from before the fast track sends nothing, and loses nothing.
    expect(mergeSnapshots(older, snap({ settings: { goal: 'home' } })).settings.fastTrack).toEqual(older.settings.fastTrack);
  });

  it('keeps how it is going, and an answer over a question that was only shown', () => {
    const pace = (p: unknown) => cleanSnapshot({ settings: { pace: p } });
    expect(pace('easy').settings.pace).toBe('easy');
    expect(pace('great').settings).toEqual({});
    expect(mergeSnapshots(pace('much'), pace('asked')).settings.pace).toBe('much');
    expect(mergeSnapshots(pace('asked'), pace('right')).settings.pace).toBe('right');
    expect(mergeSnapshots(pace('easy'), snap({})).settings.pace).toBe('easy');
  });

  it('keeps only fast track answers of the right shape', () => {
    const clean = (fastTrack: unknown) => cleanSnapshot({ settings: { fastTrack } }).settings.fastTrack;
    expect(clean({ courseId: 'c', at: 5, known: ['a', 'a', 7, 'x'.repeat(200)], learn: ['a', 'b'], finishedAt: 6, extra: 1 })).toEqual({ courseId: 'c', at: 5, known: ['a'], learn: ['b'], finishedAt: 6 });
    expect(clean({ courseId: 'c', at: 5, known: Array.from({ length: 500 }, (_, i) => `l${i}`), learn: [] })?.known).toHaveLength(100);
    for (const bad of [null, 'x', [], {}, { courseId: 'c', at: 5 }, { courseId: 'c', at: 'now', known: [], learn: [] }, { at: 5, known: [], learn: [] }]) expect(clean(bad)).toBeUndefined();
  });

  it('lets the phone in hand keep its settings, but never un-onboards', () => {
    const server = snap({ settings: { firstName: 'Thandi', goal: 'business', onboarded: true, rewardsSeenAt: 90 } });
    const phone = snap({ settings: { goal: 'safety', rewardsSeenAt: 10 } });
    const m = mergeSnapshots(server, phone);
    expect(m.settings).toMatchObject({ firstName: 'Thandi', goal: 'safety', onboarded: true, rewardsSeenAt: 90 });
  });

  it('drops anything it does not know or that is malformed', () => {
    const c = cleanSnapshot({
      settings: { firstName: 'Sam', theme: 'dark', reminderTime: '08:00', buddyAuth: 'nope', onboarded: 'yes' },
      progress: [{ lessonId: 'l1', status: 'done', lastScreen: 2, updatedAt: 3, extra: 1 }, { lessonId: 'l2', status: 'finished', lastScreen: 0, updatedAt: 0 }],
      sessions: [{ id: 's', startedAt: -1, lengthChoice: 'quick', blocksDone: 0 }],
      badges: 'x',
    });
    expect(c.settings).toEqual({ firstName: 'Sam' });
    expect(c.progress).toEqual([{ lessonId: 'l1', status: 'done', lastScreen: 2, updatedAt: 3 }]);
    expect(c.sessions).toEqual([]);
    expect(c.badges).toEqual([]);
    expect(cleanSnapshot('junk')).toEqual(EMPTY_SNAPSHOT);
  });

  it('builds a snapshot from the phone without learner ids or per-phone settings', () => {
    const s = toSnapshot({
      settings: { learnerId: 'guest-1', goal: 'g', comfort: 'c', theme: 'dark', notificationsAsked: true, reminderTime: '07:00', firstName: 'Lee' },
      progress: [{ learnerId: 'guest-1', lessonId: 'l', status: 'done', lastScreen: 1, updatedAt: 2 }],
      reviews: [],
      sessions: [],
      badges: [{ learnerId: 'guest-1', badgeId: 'b', earnedAt: 3 }],
    });
    expect(s.settings).toEqual({ goal: 'g', comfort: 'c', firstName: 'Lee' });
    expect(s.progress[0]).not.toHaveProperty('learnerId');
    expect(s.badges).toEqual([{ badgeId: 'b', earnedAt: 3 }]);
  });
});
