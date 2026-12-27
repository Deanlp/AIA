import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => ({ courses: [], lessons: ['a1', 'a2', 'a3'].map((id) => ({ id, courseId: 'a', week: 1, minutes: 2 })) }));
vi.mock('virtual:masters', () => ({ masters: [{ id: 't', lessons: [], steps: [{ id: 'master-t-1', minutes: 4, screens: [] }] }] }));

import { minutesLearned } from './learningTime.ts';
import { DAY_MS } from './time.ts';
import type { Progress } from './types.ts';

const T = Date.UTC(2026, 11, 20, 12);
const row = (lessonId: string, status: Progress['status'], daysAgo: number): Progress => ({ learnerId: 'me', lessonId, status, lastScreen: 0, updatedAt: T - daysAgo * DAY_MS });

describe('minutes this week', () => {
  it('adds up what was finished in the last 7 days, whatever the clock said', () => {
    expect(minutesLearned([row('a1', 'done', 0), row('a2', 'done', 6), row('master-t-1', 'done', 1)], T)).toBe(8);
  });
  it('leaves out older, unfinished and removed lessons', () => {
    expect(minutesLearned([row('a1', 'done', 8), row('a2', 'in_progress', 0), row('gone', 'done', 0)], T)).toBe(0);
  });
});
