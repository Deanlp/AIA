import type { CheckOption, Lesson, LessonQuestion, LessonStatus, TextScreen } from './types.ts';

export interface ParseIssue {
  file: string;
  message: string;
}

export interface ParseResult {
  lesson: Lesson;
  issues: ParseIssue[];
}

export const HOOK_MAX_WORDS = 40;
export const SCREEN_MAX_WORDS = 60;
export const WEEK4_DISCLAIMER =
  "AI isn't a financial adviser or lawyer, so check with a person before you act.";

/** Count words the learner reads: strips Markdown markers first. */
export function countWords(text: string): number {
  const plain = text
    .replace(/[*_`#>]/g, ' ')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .trim();
  if (!plain) return 0;
  return plain.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

function parseFrontMatter(src: string): { data: Record<string, string>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  if (!m) return { data: {}, body: src };
  const data: Record<string, string> = {};
  for (const line of (m[1] ?? '').split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (kv?.[1]) data[kv[1]] = unquote(kv[2] ?? '');
  }
  return { data, body: m[2] ?? '' };
}

function unquote(v: string): string {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseList(v: string | undefined): string[] {
  if (!v) return [];
  const t = v.trim().replace(/^\[/, '').replace(/\]$/, '');
  return t
    .split(',')
    .map((s) => unquote(s))
    .filter(Boolean);
}

interface Section {
  name: string;
  body: string;
}

function splitSections(body: string): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;
  for (const line of body.split(/\r?\n/)) {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h?.[1]) {
      if (current) sections.push(current);
      current = { name: h[1].toLowerCase(), body: '' };
    } else if (current) {
      current.body += line + '\n';
    }
  }
  if (current) sections.push(current);
  return sections.map((s) => ({ ...s, body: s.body.trim() }));
}

/**
 * Parses the "## Check" block:
 *   question: ...
 *   options:
 *     - A) ...
 *   correct: B
 *   why:
 *     A: ...
 */
function parseCheck(
  body: string,
  lessonId: string,
  week: number,
  questionId: string,
  issue: (m: string) => void,
): LessonQuestion | null {
  let question = '';
  const options: CheckOption[] = [];
  let correct = '';
  const why: Record<string, string> = {};
  let mode: 'none' | 'options' | 'why' = 'none';
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    let m: RegExpExecArray | null;
    if ((m = /^question:\s*(.*)$/.exec(line))) {
      question = unquote(m[1] ?? '');
      mode = 'none';
    } else if (/^options:\s*$/.test(line)) {
      mode = 'options';
    } else if ((m = /^correct:\s*([A-Za-z])\s*$/.exec(line))) {
      correct = (m[1] ?? '').toUpperCase();
      mode = 'none';
    } else if (/^why:\s*$/.test(line)) {
      mode = 'why';
    } else if (mode === 'options' && (m = /^\s*-\s*([A-Za-z])\)\s*(.+)$/.exec(line))) {
      options.push({ key: (m[1] ?? '').toUpperCase(), text: unquote(m[2] ?? '') });
    } else if (mode === 'why' && (m = /^\s+([A-Za-z]):\s*(.+)$/.exec(line))) {
      why[(m[1] ?? '').toUpperCase()] = unquote(m[2] ?? '');
    } else {
      issue(`Check: could not read the line "${line.trim()}"`);
    }
  }
  if (!question) issue('Check: missing "question:"');
  if (options.length < 2 || options.length > 4) issue('Check: needs 2 to 4 options');
  if (!options.some((o) => o.key === correct)) issue('Check: "correct:" must name one of the options');
  for (const o of options) {
    if (o.key !== correct && !why[o.key]?.trim()) issue(`Check: wrong option ${o.key} has no "why"`);
  }
  if (!question) return null;
  return { id: questionId, lessonId, week, question, options, correct, why };
}

export function parseLesson(file: string, src: string): ParseResult {
  const issues: ParseIssue[] = [];
  const issue = (message: string) => issues.push({ file, message });
  const { data, body } = parseFrontMatter(src);

  const id = data.id ?? '';
  const week = Number(data.week);
  const nMatch = /^w\d+-l(\d+)$/.exec(id);
  const status: LessonStatus = data.status === 'ready' ? 'ready' : 'draft';
  if (!id) issue('Front matter: missing id');
  if (!nMatch) issue(`Front matter: id "${id}" must look like w1-l1`);
  if (!Number.isInteger(week) || week < 1 || week > 6) issue('Front matter: week must be 1 to 6');
  if (!data.title) issue('Front matter: missing title');
  if (!data.theme) issue('Front matter: missing theme');
  if (!data.outcome) issue('Front matter: missing outcome');
  if (data.status !== 'ready' && data.status !== 'draft') issue('Front matter: status must be ready or draft');

  const reviewQuestionIds = parseList(data.reviewQuestionIds);
  const qid = reviewQuestionIds[0] ?? `${id}-q1`;

  const sections = splitSections(body);
  const screens: TextScreen[] = [];
  let question: LessonQuestion | null = null;
  let tryIt: string | null = null;
  let recap = '';
  for (const s of sections) {
    if (s.name === 'hook') screens.push({ kind: 'hook', body: s.body });
    else if (s.name === 'teach') screens.push({ kind: 'teach', body: s.body });
    else if (s.name === 'check') question = parseCheck(s.body, id, week, qid, issue);
    else if (s.name === 'try it') tryIt = s.body || null;
    else if (s.name === 'recap') recap = s.body.replace(/\s+/g, ' ');
    else issue(`Unknown section "## ${s.name}"`);
  }

  const lesson: Lesson = {
    id,
    week,
    n: nMatch ? Number(nMatch[1]) : 0,
    theme: data.theme ?? '',
    title: data.title ?? '',
    minutes: Number(data.minutes) || 4,
    outcome: data.outcome ?? '',
    status,
    recap,
    reviewQuestionIds: question ? [qid] : [],
    question,
    screens,
    tryIt,
    screenCount: screens.length + (question ? 1 : 0) + (tryIt ? 1 : 0),
  };
  return { lesson, issues };
}

/** Template rules for status: ready lessons. Returns human-readable problems; empty means valid. */
export function validateLesson(lesson: Lesson, parseIssues: ParseIssue[], file: string): string[] {
  const problems = parseIssues.map((i) => i.message);
  const expectedFile = `${lesson.id}.md`;
  if (!file.endsWith(expectedFile)) problems.push(`File name should be ${expectedFile}`);
  if (lesson.status !== 'ready') {
    // Drafts only need valid front matter.
    return problems.filter((p) => p.startsWith('Front matter') || p.startsWith('File name'));
  }
  const hooks = lesson.screens.filter((s) => s.kind === 'hook');
  const teaches = lesson.screens.filter((s) => s.kind === 'teach');
  if (hooks.length !== 1) problems.push('Needs exactly one ## Hook');
  if (lesson.screens[0]?.kind !== 'hook') problems.push('## Hook must come first');
  for (const h of hooks) {
    const w = countWords(h.body);
    if (w > HOOK_MAX_WORDS) problems.push(`Hook has ${w} words (max ${HOOK_MAX_WORDS})`);
  }
  if (teaches.length < 2 || teaches.length > 4) {
    problems.push(`Has ${teaches.length} Teach screens (needs 2 to 4)`);
  }
  teaches.forEach((t, i) => {
    const w = countWords(t.body);
    if (w > SCREEN_MAX_WORDS) problems.push(`Teach screen ${i + 1} has ${w} words (max ${SCREEN_MAX_WORDS})`);
    if (w === 0) problems.push(`Teach screen ${i + 1} is empty`);
  });
  if (!lesson.question) problems.push('No ## Check');
  else {
    const w = countWords(lesson.question.question);
    if (w > SCREEN_MAX_WORDS) problems.push(`Check question has ${w} words (max ${SCREEN_MAX_WORDS})`);
  }
  if (lesson.tryIt) {
    const w = countWords(lesson.tryIt);
    if (w > SCREEN_MAX_WORDS) problems.push(`Try it has ${w} words (max ${SCREEN_MAX_WORDS})`);
  }
  if (!lesson.recap) problems.push('No ## Recap');
  if (lesson.week === 4) {
    const all = lesson.screens.map((s) => s.body).join(' ') + ' ' + (lesson.tryIt ?? '');
    if (!all.replace(/\s+/g, ' ').includes(WEEK4_DISCLAIMER)) {
      problems.push(`Week 4 lessons must include: "${WEEK4_DISCLAIMER}"`);
    }
  }
  return problems;
}
