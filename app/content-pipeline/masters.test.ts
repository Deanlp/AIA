import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { loadCourses } from './load.ts';
import { loadMasters, RECHECK_DAYS, validateMaster, type RawMaster } from './masters.ts';

const { courses, lessons, masters, errors } = loadCourses('content');
const good = () => JSON.parse(readFileSync('content/masters/ask-well.json', 'utf8')) as RawMaster;
/** The real topic with one thing broken. */
const broken = (change: (m: RawMaster) => void) => {
  const m = good();
  change(m);
  return validateMaster(m, courses, lessons).join('\n');
};

describe('Master this topics', () => {
  it('loads every topic in the repo without problems', () => {
    expect(errors).toEqual([]);
    expect(masters.map((m) => m.id)).toContain('ask-well');
    for (const m of masters) {
      expect(m.steps.map((s) => s.id)).toEqual([1, 2, 3, 4].map((n) => `master-${m.id}-${n}`));
      const questions = m.steps.flatMap((s) => [...s.screens.flatMap((x) => (x.kind === 'check' ? [x.question] : [])), ...(s.final?.questions ?? [])]);
      expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
      expect(questions.every((q) => q.topicId === m.id)).toBe(true);
    }
  });

  it.each<[string, (m: RawMaster) => void, RegExp]>([
    ['an unknown course', (m) => (m.courseId = 'nope'), /unknown course "nope"/],
    ['a week that does not exist', (m) => (m.week = 9), /has no week 9/],
    ['an unknown lesson', (m) => m.lessons.push('w9-l9'), /unknown lesson "w9-l9"/],
    ['an offer from another course', (m) => (m.offerAfter = 'w3-l1'), /offerAfter "w3-l1" isn't in beginner-ai week 2/],
    ['a wrong badge id', (m) => (m.badge.id = 'asks-well'), /badge id should be "master-ask-well"/],
    ['a missing step', (m) => m.steps.pop(), /has 3 steps \(needs 4\)/],
    ['a wrong step id', (m) => (m.steps[0]!.id = 'step-1'), /step 1: id should be "master-ask-well-1"/],
    ['no last check', (m) => delete m.steps[3]!.final, /step 4: the last step needs a last check/],
    ['a last check too early', (m) => (m.steps[1]!.final = m.steps[3]!.final), /step 2: only the last step has a last check/],
    ['a pass mark that nobody can reach', (m) => (m.steps[3]!.final!.pass = 5), /pass must be 1 to 4/],
    ['a wrong option without a reason', (m) => (m.steps[3]!.final!.questions[0]!.why = {}), /step 4, “.*Durban/],
    ['too many words on a screen', (m) => (m.steps[0]!.summary = 'word '.repeat(61)), /summary has 61 words \(max 60\)/],
    ['a turn with nothing on its button', (m) => m.steps[0]!.screens[0]!.kind === 'build' && delete m.steps[0]!.screens[0]!.turns[0]!.next, /turn 1: no "next"/],
    ['a right answer that stands out', (m) => (m.steps[3]!.final!.questions[0]!.options[1] = 'Your dates, your budget, who is going, how you travel and what each of you likes to do'), /Durban/],
  ])('stops the build on %s', (_, change, message) => {
    expect(broken(change)).toMatch(message);
  });

  describe('files', () => {
    const root = mkdtempSync(join(tmpdir(), 'masters-'));
    afterAll(() => rmSync(root, { recursive: true, force: true }));
    const folder = (files: Record<string, unknown>) => {
      const dir = mkdtempSync(join(root, 'c-'));
      mkdirSync(join(dir, 'masters'));
      for (const [name, raw] of Object.entries(files)) writeFileSync(join(dir, 'masters', name), typeof raw === 'string' ? raw : JSON.stringify(raw));
      return dir;
    };

    it('needs no folder', () => {
      expect(loadMasters(join(root, 'missing'), courses, lessons)).toEqual({ masters: [], errors: [], warnings: [] });
    });
    it('names a file that cannot be read, and one with the wrong name', () => {
      expect(loadMasters(folder({ 'ask-well.json': '{' }), courses, lessons).errors[0]).toMatch(/masters\/ask-well\.json: could not read/);
      expect(loadMasters(folder({ 'other.json': good() }), courses, lessons).errors.join()).toMatch(/doesn't match the file name/);
    });
    it('a lesson leads to one topic only', () => {
      const text = JSON.stringify(good()).replaceAll('ask-well', 'ask-again');
      expect(loadMasters(folder({ 'ask-well.json': good(), 'ask-again.json': text }), courses, lessons).errors.join()).toMatch(/lesson "w1-l3" is already in/);
    });
    it('asks for a new check of old facts, without stopping the build', () => {
      const checked = Date.parse(good().checkedOn);
      const at = (days: number) => loadMasters(folder({ 'ask-well.json': good() }), courses, lessons, checked + days * 86_400_000);
      expect(at(RECHECK_DAYS).warnings).toEqual([]);
      expect(at(RECHECK_DAYS + 1)).toMatchObject({ errors: [], warnings: [expect.stringMatching(/^Asking well: last checked on/)] });
    });
  });
});
