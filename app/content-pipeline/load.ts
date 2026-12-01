import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseLesson, validateLesson } from './parse.ts';
import type { Lesson, LessonMeta, WeekFile } from './types.ts';

export interface CourseBuild {
  lessons: Lesson[];
  errors: string[];
}

export function loadCourse(dir: string): CourseBuild {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort();
  const lessons: Lesson[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const f of files) {
    const { lesson, issues } = parseLesson(f, readFileSync(join(dir, f), 'utf8'));
    for (const p of validateLesson(lesson, issues, f)) errors.push(`${f}: ${p}`);
    if (seen.has(lesson.id)) errors.push(`${f}: duplicate id ${lesson.id}`);
    seen.add(lesson.id);
    lessons.push(lesson);
  }
  lessons.sort((a, b) => a.week - b.week || a.n - b.n);
  return { lessons, errors };
}

export function toMeta(l: Lesson): LessonMeta {
  const { screens: _s, tryIt: _t, ...meta } = l;
  void _s;
  void _t;
  return meta;
}

export function weekFiles(lessons: Lesson[]): WeekFile[] {
  const weeks = new Map<number, Lesson[]>();
  for (const l of lessons) {
    if (l.status !== 'ready') continue;
    weeks.set(l.week, [...(weeks.get(l.week) ?? []), l]);
  }
  return [...weeks.entries()].map(([week, ls]) => ({ week, lessons: ls }));
}
