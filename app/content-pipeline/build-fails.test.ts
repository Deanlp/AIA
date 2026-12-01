import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { build } from 'vite';
import { coursePlugin } from './vitePlugin.ts';

const root = mkdtempSync(join(tmpdir(), 'courses-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function project(teach: string[]) {
  const dir = mkdtempSync(join(root, 'p-'));
  mkdirSync(join(dir, 'content/courses'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), '<script type="module">import { lessons } from "virtual:course-index"; console.log(lessons)</script>');
  writeFileSync(
    join(dir, 'content/catalogue.json'),
    JSON.stringify({ courses: [{ id: 't', title: 'T', level: 'Beginner', audience: 'a', description: 'd', prerequisites: [], file: 'courses/t.json' }] }),
  );
  const lesson = { id: 't-w1-l1', title: 'Test', minutes: 4, outcome: 'o', hook: 'Hook.', teach, check: { q: 'Q?', options: ['One', 'Two'], correct: 0, why: { '1': 'Because.' } }, try: null, recap: 'Done.' };
  writeFileSync(
    join(dir, 'content/courses/t.json'),
    JSON.stringify({ id: 't', title: 'T', level: 'Beginner', audience: 'a', description: 'd', prerequisites: [], weeks: [{ week: 1, theme: 'W', intro: 'i', badge: { id: 'b', name: 'B', line: 'l' }, lessons: [lesson] }] }),
  );
  return dir;
}

const run = (dir: string) => build({ root: dir, configFile: false, logLevel: 'silent', plugins: [coursePlugin('content')], build: { write: false } });

describe('build-time validation', () => {
  it('builds when lessons follow the template', async () => {
    await expect(run(project(['One.', 'Two.']))).resolves.toBeDefined();
  });
  it('fails the build when a lesson breaks the rules', async () => {
    await expect(run(project(['Only one teach screen.']))).rejects.toThrow(/Lesson validation failed/);
  });
});
