import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toLesson, validateLesson, validateWeek, weekInfo, type RawCourse } from './parse.ts';
import { loadMasters } from './masters.ts';
import type { CourseMeta, Lesson, LessonMeta, MasterTopic, WeekFile } from './types.ts';

interface Catalogue {
  courses: { id: string; title: string; level: string; audience: string; description: string; prerequisites: string[]; file: string }[];
}

export interface CourseBuild {
  courses: CourseMeta[];
  lessons: Lesson[];
  /** Master this topics. */
  masters: MasterTopic[];
  errors: string[];
  warnings: string[];
}

/** Loads content/catalogue.json, every course file and every Master this topic. `dir` is the content folder. */
export function loadCourses(dir: string): CourseBuild {
  const errors: string[] = [];
  const courses: CourseMeta[] = [];
  const lessons: Lesson[] = [];
  const seen = new Set<string>();
  const cat = JSON.parse(readFileSync(join(dir, 'catalogue.json'), 'utf8')) as Catalogue;
  const ids = new Set(cat.courses.map((c) => c.id));
  for (const entry of cat.courses) {
    let raw: RawCourse;
    try {
      raw = JSON.parse(readFileSync(join(dir, entry.file), 'utf8')) as RawCourse;
    } catch (e) {
      errors.push(`${entry.file}: could not read (${(e as Error).message})`);
      continue;
    }
    if (raw.id !== entry.id) errors.push(`${entry.file}: id "${raw.id}" doesn't match the catalogue ("${entry.id}")`);
    for (const pre of raw.prerequisites ?? []) if (!ids.has(pre)) errors.push(`${entry.id}: unknown prerequisite "${pre}"`);
    let count = 0;
    for (const w of raw.weeks ?? []) {
      for (const p of validateWeek(w)) errors.push(`${entry.id} week ${w.week}: ${p}`);
      (w.lessons ?? []).forEach((rl, i) => {
        for (const p of validateLesson(rl)) errors.push(`${entry.id} ${rl.id ?? `week ${w.week} lesson ${i + 1}`}: ${p}`);
        if (rl.readInFull && !raw.fastTrack) errors.push(`${entry.id} ${rl.id}: "readInFull" only means something in a course with "fastTrack"`);
        if (seen.has(rl.id)) errors.push(`${entry.id}: duplicate lesson id ${rl.id}`);
        seen.add(rl.id);
        lessons.push(toLesson(raw.id, w, rl, i + 1));
        count++;
      });
    }
    courses.push({
      id: raw.id,
      title: raw.title,
      level: raw.level,
      audience: raw.audience,
      description: raw.description,
      prerequisites: raw.prerequisites ?? [],
      ...(raw.fastTrack ? { fastTrack: true } : {}),
      weekCount: (raw.weeks ?? []).length,
      lessonCount: count,
      weeks: (raw.weeks ?? []).map(weekInfo),
    });
  }
  const m = loadMasters(dir, courses, lessons);
  return { courses, lessons, masters: m.masters, errors: [...errors, ...m.errors], warnings: m.warnings };
}

export function toMeta(l: Lesson): LessonMeta {
  const { screens: _s, tryIt: _t, ...meta } = l;
  void _s;
  void _t;
  return meta;
}

export function weekFiles(lessons: Lesson[]): WeekFile[] {
  const map = new Map<string, WeekFile>();
  for (const l of lessons) {
    const k = `${l.courseId}/${l.week}`;
    const wf = map.get(k) ?? { courseId: l.courseId, week: l.week, lessons: [] };
    wf.lessons.push(l);
    map.set(k, wf);
  }
  return [...map.values()];
}

export function weekFileName(courseId: string, week: number): string {
  return `lessons/${courseId}/week-${week}.json`;
}
