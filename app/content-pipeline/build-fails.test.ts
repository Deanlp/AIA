import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { build } from 'vite';
import { coursePlugin } from './vitePlugin.ts';
import { loadCourses, weekFiles } from './load.ts';

const root = mkdtempSync(join(tmpdir(), 'courses-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function project(teach: string[], extra: { course?: object; lesson?: object } = {}) {
  const dir = mkdtempSync(join(root, 'p-'));
  mkdirSync(join(dir, 'content/courses'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), '<script type="module">import { lessons } from "virtual:course-index"; console.log(lessons)</script>');
  writeFileSync(
    join(dir, 'content/catalogue.json'),
    JSON.stringify({ courses: [{ id: 't', title: 'T', level: 'Beginner', audience: 'a', description: 'd', prerequisites: [], file: 'courses/t.json' }] }),
  );
  const lesson = { id: 't-w1-l1', title: 'Test', minutes: 2, outcome: 'o', hook: 'Hook.', teach, check: { q: 'Q?', options: ['One', 'Two'], correct: 0, why: { '1': 'Because.' } }, try: null, recap: 'Done.', ...extra.lesson };
  writeFileSync(
    join(dir, 'content/courses/t.json'),
    JSON.stringify({ id: 't', title: 'T', level: 'Beginner', audience: 'a', description: 'd', prerequisites: [], ...extra.course, weeks: [{ week: 1, theme: 'W', intro: 'i', badge: { id: 'b', name: 'B', line: 'l' }, lessons: [lesson] }] }),
  );
  return dir;
}

const run = (dir: string) => build({ root: dir, configFile: false, logLevel: 'silent', plugins: [coursePlugin('content')], build: { write: false } });

describe('build-time validation', () => {
  it('builds when lessons follow the template', async () => {
    await expect(run(project(['One.', 'Two.']))).resolves.toBeDefined();
  });
  it('builds a one-lesson course and emits exactly one lesson in its week file', async () => {
    const dir = project(['One.', 'Two.']);
    const result = loadCourses(join(dir, 'content'));
    expect(result.errors).toEqual([]);
    expect(result.courses[0]?.lessonCount).toBe(1);
    expect(result.lessons[0]?.n).toBe(1);
    expect(weekFiles(result.lessons).map((week) => [week.week, week.lessons.length])).toEqual([[1, 1]]);
    await expect(run(dir)).resolves.toBeDefined();
  });
  it('takes "read in full" lessons only in a course with a fast track', () => {
    const load = (extra: Parameters<typeof project>[1]) => loadCourses(join(project(['One.', 'Two.'], extra), 'content'));
    const good = load({ course: { fastTrack: true }, lesson: { readInFull: true } });
    expect(good.errors).toEqual([]);
    expect(good.courses[0]?.fastTrack).toBe(true);
    expect(good.lessons[0]?.readInFull).toBe(true);
    expect(load({ lesson: { readInFull: true } }).errors.join()).toMatch(/"readInFull" only means something in a course with "fastTrack"/);
    expect(load({}).courses[0]).not.toHaveProperty('fastTrack');
  });
  it('fails the build when a lesson breaks the rules', async () => {
    await expect(run(project(['Only one teach screen.']))).rejects.toThrow(/Lesson validation failed/);
  });
});
