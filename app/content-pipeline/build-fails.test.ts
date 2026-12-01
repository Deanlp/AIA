import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { build } from 'vite';
import { coursePlugin } from './vitePlugin.ts';

const root = mkdtempSync(join(tmpdir(), 'lessons-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function project(lessonBody: string) {
  const dir = mkdtempSync(join(root, 'p-'));
  mkdirSync(join(dir, 'content/lessons'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), '<script type="module">import { lessons } from "virtual:course-index"; console.log(lessons)</script>');
  writeFileSync(join(dir, 'content/lessons/w1-l1.md'), lessonBody);
  return dir;
}

const lesson = (teach: string) => `---
id: w1-l1
week: 1
theme: Meet your AI assistant
title: Test
minutes: 4
outcome: Test
status: ready
---

## Hook
Hook.

${teach}

## Check
question: Q?
options:
  - A) One
  - B) Two
correct: A
why:
  B: Because.

## Recap
Done.
`;

const run = (dir: string) =>
  build({ root: dir, configFile: false, logLevel: 'silent', plugins: [coursePlugin('content/lessons')], build: { write: false } });

describe('build-time validation', () => {
  it('builds when ready lessons follow the template', async () => {
    await expect(run(project(lesson('## Teach\nOne.\n\n## Teach\nTwo.')))).resolves.toBeDefined();
  });
  it('fails the build when a ready lesson breaks the rules', async () => {
    await expect(run(project(lesson('## Teach\nOnly one teach screen.')))).rejects.toThrow(/Lesson validation failed/);
  });
});
