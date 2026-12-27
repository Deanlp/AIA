import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';

vi.mock('virtual:course-index', () => {
  const badge = (id: string) => ({ id, name: id, line: 'I did it' });
  const week = (n: number, id: string) => ({ week: n, theme: `Theme ${n}`, intro: 'Intro', badge: badge(id) });
  const meta = (id: string, courseId: string, week: number, n: number) => ({
    id, courseId, week, n, theme: `Theme ${week}`, title: id, minutes: 4, outcome: 'Done', task: false,
    recap: 'Done', reviewQuestionIds: [], question: null, screenCount: 4,
  });
  return {
    courses: [
      { id: 'single', title: 'Single', level: 'Beginner', audience: 'All', description: 'Short', prerequisites: [], weekCount: 1, lessonCount: 1, weeks: [week(1, 'single-badge')] },
      { id: 'mixed', title: 'Mixed', level: 'Beginner', audience: 'All', description: 'Short', prerequisites: [], weekCount: 2, lessonCount: 4, weeks: [week(1, 'mixed-1'), week(2, 'mixed-2')] },
    ],
    lessons: [meta('s1', 'single', 1, 1), meta('m1', 'mixed', 1, 1), meta('m2', 'mixed', 2, 1), meta('m3', 'mixed', 2, 2), meta('m4', 'mixed', 2, 3)],
  };
});
vi.mock('../AppState.tsx', () => ({ useApp: () => ({ settings: { courseId: 'single' } }) }));

import { courseDone, lessonMeta, lessonPosition, loadLesson, nextUnfinishedLesson, weekProgress } from './course.ts';
import { badgesForLesson } from './badges.ts';
import { countLabel } from './format.ts';
import { autoDownload, isWeekDownloaded } from './offline.ts';
import { planBlocks } from './sessionPlan.ts';
import { Journey } from '../screens/Journey.tsx';

afterEach(() => vi.unstubAllGlobals());

describe('short and uneven courses', () => {
  it('renders a single-week journey with the actual first-week lesson count', () => {
    const html = renderToStaticMarkup(createElement(Journey));
    expect(html).toContain('Here’s your plan');
    expect(html).toContain('Lesson 1 of 1');
    expect(html).not.toContain('1 weeks');
  });

  it('numbers a lesson through the whole course, not within its week', () => {
    expect(lessonPosition(lessonMeta('s1')!)).toBe('Lesson 1 of 1');
    expect(['m1', 'm2', 'm3', 'm4'].map((id) => lessonPosition(lessonMeta(id)!))).toEqual(['Lesson 1 of 4', 'Lesson 2 of 4', 'Lesson 3 of 4', 'Lesson 4 of 4']);
  });

  it('counts finished lessons in the whole course, leaving out other courses', () => {
    expect(courseDone('mixed', new Set(['m1', 'm3', 's1']))).toEqual({ done: 2, total: 4 });
    expect(courseDone('single', new Set())).toEqual({ done: 0, total: 1 });
  });

  it('uses each week’s actual lesson count for week progress', () => {
    expect(weekProgress('mixed', 2, new Set(['m2', 'm3', 's1']))).toEqual({ done: 2, total: 3 });
    expect(weekProgress('single', 1, new Set(['s1']))).toEqual({ done: 1, total: 1 });
    expect(countLabel(1, 'lesson')).toBe('1 lesson');
    expect(countLabel(3, 'lesson')).toBe('3 lessons');
  });

  it('awards a one-lesson week immediately but a longer week only when all are done', () => {
    expect(badgesForLesson('s1', new Set(), ['s1'], 'single', 1, true)).toEqual(['quest-lesson-1', 'single-badge']);
    expect(badgesForLesson('m3', new Set(['m2']), ['m2', 'm3', 'm4'], 'mixed', 2, false)).toEqual([]);
    expect(badgesForLesson('m4', new Set(['m2', 'm3']), ['m2', 'm3', 'm4'], 'mixed', 2, false)).toEqual(['mixed-2']);
  });

  it('plans only available lessons, including across uneven weeks and after resume', () => {
    const progress = [{ learnerId: 'me', lessonId: 'm1', status: 'done' as const, lastScreen: 4, updatedAt: 1 }];
    expect(planBlocks(['s1'], [], 4)).toEqual(['s1']);
    expect(planBlocks(['m1', 'm2', 'm3', 'm4'], progress, 4)).toEqual(['m2', 'm3', 'm4']);
    expect(planBlocks(['m1'], progress, 4)).toEqual([]);
    expect(nextUnfinishedLesson('mixed', new Set(['m1', 'm2', 'm3', 'm4']))).toBeUndefined();
    expect(nextUnfinishedLesson('mixed', new Set(['m1', 'm2', 'm3']))?.id).toBe('m4');
  });

  it('downloads only real weeks and loads the full short-week file offline', async () => {
    const saved = new Map<string, Response>();
    const fetch = vi.fn(async () => new Response(JSON.stringify({
      courseId: 'single', week: 1, lessons: [{
        id: 's1', courseId: 'single', week: 1, n: 1, theme: 'Theme 1', title: 'Offline lesson',
        minutes: 4, outcome: 'Done', task: false, recap: 'Done',
        reviewQuestionIds: [], question: null, screenCount: 2,
        screens: [{ kind: 'hook', body: 'Introduction' }, { kind: 'teach', body: 'First idea' }, { kind: 'teach', body: 'Second idea' }, { kind: 'teach', body: 'Third idea' }], tryIt: null,
      }],
    }), { headers: { 'Content-Type': 'application/json' } }));
    const match = vi.fn(async (url: string, options?: { ignoreSearch?: boolean }) => {
      const entry = [...saved.entries()].find(([key]) =>
        options?.ignoreSearch ? key.split('?')[0] === url.split('?')[0] : key === url,
      );
      return entry?.[1].clone();
    });
    const put = vi.fn(async (url: string, res: Response) => { saved.set(url, res.clone()); });
    const open = vi.fn(async () => ({ put }));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('caches', { match, open });

    expect(await autoDownload('single', 1)).toEqual([1]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('/lessons/single/week-1.json', { cache: 'reload' });
    expect(open).toHaveBeenCalledWith('lessons-v2');
    expect(put).toHaveBeenCalledWith('/lessons/single/week-1.json', expect.any(Response));
    expect(await isWeekDownloaded('single', 1)).toBe(true);
    expect(match).toHaveBeenCalledWith('/lessons/single/week-1.json', { ignoreSearch: true });
    expect(await autoDownload('single', 1)).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(1);
    // Precached weeks can have a revision query string.
    saved.set('/lessons/mixed/week-1.json?__WB_REVISION__=revision', new Response('{}'));
    expect(await isWeekDownloaded('mixed', 1)).toBe(true);
    // Simulate the service worker satisfying a lesson fetch from the saved week.
    fetch.mockImplementation(async () => saved.get('/lessons/single/week-1.json')!.clone());
    expect((await loadLesson('s1')).title).toBe('Offline lesson');
  });
});
