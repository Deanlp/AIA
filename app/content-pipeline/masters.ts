import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { questionFairness } from './fairness.ts';
import { countWords, SCREEN_MAX_WORDS, toQuestion, validateCheck, type RawCheck } from './parse.ts';
import type { CourseMeta, Lesson, MasterScreen, MasterStep, MasterTopic } from './types.ts';

/** Every step and badge id starts with this, so saved steps can be told from saved lessons. */
export const MASTER_PREFIX = 'master-';
export const MASTER_STEPS = 4;
/** After this long, a person should check a topic's facts again. */
export const RECHECK_DAYS = 180;

type RawQuestion = RawCheck & { tip?: string };
type RawScreen =
  | Exclude<MasterScreen, { kind: 'check' }>
  | (RawQuestion & { kind: 'check'; heading: string; text?: string; replyLabel?: string; answer?: string });
export interface RawMasterStep extends Omit<MasterStep, 'screens' | 'final'> {
  screens: RawScreen[];
  final?: { pass: number; questions: RawQuestion[] };
}
/** The raw shape of content/masters/<id>.json. */
export interface RawMaster extends Omit<MasterTopic, 'steps'> {
  steps: RawMasterStep[];
}

export interface MasterBuild {
  masters: MasterTopic[];
  errors: string[];
  /** Things a person should look at. They don't stop the build. */
  warnings: string[];
}

function questionsOf(step: RawMasterStep): RawQuestion[] {
  return [...(step.screens ?? []).filter((s) => s.kind === 'check'), ...(step.final?.questions ?? [])];
}

export function toMaster(raw: RawMaster): MasterTopic {
  return {
    ...raw,
    steps: raw.steps.map((step) => {
      let n = 0;
      const question = (q: RawQuestion) => ({
        ...toQuestion(`${step.id}-q${++n}`, { lessonId: step.id, courseId: raw.courseId, week: raw.week }, q),
        topicId: raw.id,
        ...(q.tip ? { tip: q.tip } : {}),
      });
      const screens = step.screens.map((s): MasterScreen =>
        s.kind === 'check' ? { kind: 'check', heading: s.heading, text: s.text, replyLabel: s.replyLabel, answer: s.answer, question: question(s) } : s,
      );
      return { ...step, screens, final: step.final && { pass: step.final.pass, questions: step.final.questions.map(question) } };
    }),
  };
}

/** Every piece of text in a topic with where it is, for the length rule. */
function texts(value: unknown, at: string): [string, string][] {
  if (typeof value === 'string') return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => texts(v, `${at} ${i + 1}`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => texts(v, `${at} ${k}`));
  return [];
}

/** Rules for one topic. Returns human-readable problems; empty means valid. */
export function validateMaster(raw: RawMaster, courses: CourseMeta[], lessons: Pick<Lesson, 'id' | 'courseId' | 'week'>[]): string[] {
  const p: string[] = [];
  for (const k of ['id', 'title', 'promise', 'courseId', 'offerAfter', 'checkedOn'] as const) if (!raw[k]) p.push(`missing ${k}`);
  const course = courses.find((c) => c.id === raw.courseId);
  if (!course) p.push(`unknown course "${raw.courseId}"`);
  else if (!course.weeks.some((w) => w.week === raw.week)) p.push(`${raw.courseId} has no week ${raw.week}`);
  if (!raw.lessons?.length) p.push('needs at least one lesson');
  for (const id of [...(raw.lessons ?? []), ...(raw.bestAfter ?? [])]) if (!lessons.some((l) => l.id === id)) p.push(`unknown lesson "${id}"`);
  const offer = lessons.find((l) => l.id === raw.offerAfter);
  if (raw.offerAfter && (offer?.courseId !== raw.courseId || offer?.week !== raw.week)) p.push(`offerAfter "${raw.offerAfter}" isn't in ${raw.courseId} week ${raw.week}`);
  if (raw.checkedOn && Number.isNaN(Date.parse(raw.checkedOn))) p.push(`checkedOn "${raw.checkedOn}" isn't a date`);
  if (!raw.badge?.id || !raw.badge?.name || !raw.badge?.line) p.push('badge needs id, name and line');
  else if (raw.badge.id !== `${MASTER_PREFIX}${raw.id}`) p.push(`badge id should be "${MASTER_PREFIX}${raw.id}"`);

  const steps = raw.steps ?? [];
  if (steps.length !== MASTER_STEPS) p.push(`has ${steps.length} steps (needs ${MASTER_STEPS})`);
  steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    if (step.id !== `${MASTER_PREFIX}${raw.id}-${i + 1}`) p.push(`${at}: id should be "${MASTER_PREFIX}${raw.id}-${i + 1}"`);
    if (!step.title || !step.summary) p.push(`${at}: needs a title and a summary`);
    if (!(step.minutes >= 1 && step.minutes <= 15)) p.push(`${at}: minutes should be 1 to 15`);
    if (!step.screens?.length) p.push(`${at}: has no screens`);
    const last = i === MASTER_STEPS - 1;
    if (last && !step.final) p.push(`${at}: the last step needs a last check`);
    if (!last && step.final) p.push(`${at}: only the last step has a last check`);
    if (step.final && !(step.final.pass >= 1 && step.final.pass <= step.final.questions.length)) p.push(`${at}: pass must be 1 to ${step.final.questions.length}`);
    (step.screens ?? []).forEach((s, j) => {
      if (s.kind === 'build' && s.turns.length < 2) p.push(`${at} screen ${j + 1}: needs at least 2 turns`);
      if (s.kind === 'build') s.turns.forEach((t, k) => k < s.turns.length - 1 && !t.next && p.push(`${at} screen ${j + 1} turn ${k + 1}: no "next"`));
      if (s.kind === 'prompts' && s.jobs.length < 2) p.push(`${at} screen ${j + 1}: needs at least 2 jobs`);
    });
    for (const q of questionsOf(step)) for (const problem of validateCheck(q)) p.push(`${at}, “${q.q ?? '?'}”: ${problem}`);
    for (const [where, text] of texts(step, at)) {
      const w = countWords(text);
      if (w > SCREEN_MAX_WORDS) p.push(`${where} has ${w} words (max ${SCREEN_MAX_WORDS})`);
    }
  });
  const checks = steps.flatMap((step) => questionsOf(step)).filter((q) => Array.isArray(q.options));
  p.push(...questionFairness(raw.id, checks.map((check) => ({ id: `“${check.q}”`, check }))).problems);
  return p;
}

/** Loads content/masters/*.json. No folder, or an empty one, means no topics. */
export function loadMasters(dir: string, courses: CourseMeta[], lessons: Lesson[], today = Date.now()): MasterBuild {
  const folder = join(dir, 'masters');
  const out: MasterBuild = { masters: [], errors: [], warnings: [] };
  if (!existsSync(folder)) return out;
  const badgeIds = new Set(courses.flatMap((c) => c.weeks.map((w) => w.badge.id)));
  const taken = new Map<string, string>();
  for (const l of lessons) if (l.id.startsWith(MASTER_PREFIX)) out.errors.push(`${l.id}: lesson ids can't start with "${MASTER_PREFIX}"`);
  for (const file of readdirSync(folder).filter((f) => f.endsWith('.json')).sort()) {
    const at = `masters/${file}`;
    let raw: RawMaster;
    try {
      raw = JSON.parse(readFileSync(join(folder, file), 'utf8')) as RawMaster;
    } catch (e) {
      out.errors.push(`${at}: could not read (${(e as Error).message})`);
      continue;
    }
    const problems = validateMaster(raw, courses, lessons);
    if (`${raw.id}.json` !== file) problems.push(`id "${raw.id}" doesn't match the file name`);
    if (badgeIds.has(raw.badge?.id)) problems.push(`badge id "${raw.badge.id}" is used twice`);
    for (const id of raw.lessons ?? []) {
      const other = taken.get(id);
      if (other) problems.push(`lesson "${id}" is already in ${other}`);
      taken.set(id, raw.id);
    }
    out.errors.push(...problems.map((p) => `${at}: ${p}`));
    if (today - Date.parse(raw.checkedOn) > RECHECK_DAYS * 86_400_000) out.warnings.push(`${raw.title}: last checked on ${raw.checkedOn}. Check its facts again, then update checkedOn.`);
    if (problems.length === 0) out.masters.push(toMaster(raw));
  }
  // The order of the courses, then of their weeks.
  const place = (t: MasterTopic) => courses.findIndex((c) => c.id === t.courseId) * 100 + t.week;
  out.masters.sort((a, b) => place(a) - place(b) || a.title.localeCompare(b.title));
  return out;
}
