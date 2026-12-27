import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCourses } from '../../content-pipeline/load.ts';
import { shareInvite } from './buddy.ts';
import { lessonTime } from './format.ts';
import { LESSON_MINUTES } from './sessionPlan.ts';
import { shareApp, shareMessage } from './share.ts';

const app = join(import.meta.dirname, '../..');
const { lessons, errors } = loadCourses(join(app, 'content'));

afterEach(() => vi.unstubAllGlobals());

describe('lesson times', () => {
  it('every lesson takes the time a session counts for it', () => {
    expect(errors).toEqual([]);
    expect(lessons.filter((l) => l.minutes !== LESSON_MINUTES).map((l) => l.id)).toEqual([]);
  });
  it('a real task shows its own time as well', () => {
    expect(lessonTime({ minutes: 2, task: false })).toBe('about 2 min');
    expect(lessonTime({ minutes: 2, task: true })).toBe('about 2 min, then a 10 min task');
  });
  it('no real task promises five minutes and then asks for ten', () => {
    const text = (l: (typeof lessons)[number]) => l.screens.map((s) => s.body).join(' ');
    expect(lessons.filter((l) => l.task && /\b(five|5)[- ]minutes?\b/i.test(text(l))).map((l) => l.id)).toEqual([]);
  });
});

describe('the time in messages and descriptions', () => {
  it('says a few minutes a day in badge messages and invites', async () => {
    const sent: string[] = [];
    vi.stubGlobal('location', { origin: 'https://example.test', host: 'example.test' });
    vi.stubGlobal('navigator', { share: async (d: { text: string }) => void sent.push(d.text) });
    sent.push(shareMessage({ line: 'I did it' } as Parameters<typeof shareMessage>[0]));
    await shareInvite('https://example.test/?buddy=x', 'Thandi');
    await shareApp();
    expect(sent).toHaveLength(3);
    for (const text of sent) {
      expect(text).toContain('a few minutes a day');
      expect(text).not.toMatch(/\d+[- ]min/);
    }
  });
  it('shares the app as free, at its own address, and says when it could only copy or failed', async () => {
    const copied: string[] = [];
    vi.stubGlobal('location', { origin: 'https://example.test', host: 'example.test' });
    vi.stubGlobal('navigator', { clipboard: { writeText: async (text: string) => void copied.push(text) } });
    expect(await shareApp()).toBe('copied');
    expect(copied[0]).toMatch(/It's free: https:\/\/example\.test$/);
    vi.stubGlobal('navigator', {});
    expect(await shareApp()).toBe('failed');
  });
  it('gives no number of minutes in the page and app descriptions', () => {
    for (const file of ['index.html', 'vite.config.ts']) {
      const line = readFileSync(join(app, file), 'utf8').split('\n').find((l) => l.includes('brain fog away'));
      expect(line).toContain('in a few minutes wherever you wait');
    }
  });
});
