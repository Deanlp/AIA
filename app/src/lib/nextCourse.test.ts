import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => {
  const ids = ['beginner-ai', 'everyday-ai', 'stay-safe', 'ai-words', 'ai-at-work', 'side-hustle', 'ai-small-business', 'whatsapp-business'];
  return {
    courses: ids.map((id) => ({ id, title: id, weeks: [], weekCount: 1, lessonCount: 1, prerequisites: [] })),
    lessons: ids.map((id) => ({ id: `${id}-1`, courseId: id, week: 1, n: 1 })),
  };
});
vi.mock('virtual:masters', () => ({ masters: [] }));

import { courses } from './course.ts';
import { nextCourse } from './nextCourse.ts';

const did = (...ids: string[]) => new Set(ids.map((id) => `${id}-1`));

describe('the course after this one', () => {
  it('follows AI Basics with the course the goal points to', () => {
    expect(nextCourse('beginner-ai', 'business', did('beginner-ai'))).toBe('ai-small-business');
    expect(nextCourse('beginner-ai', 'work', did('beginner-ai'))).toBe('ai-at-work');
    expect(nextCourse('beginner-ai', 'home', did('beginner-ai'))).toBe('everyday-ai');
    expect(nextCourse('beginner-ai', undefined, did('beginner-ai'))).toBe('everyday-ai');
  });
  it('sends someone who skipped the start to AI Basics', () => {
    expect(nextCourse('stay-safe', 'safe', did('stay-safe'))).toBe('beginner-ai');
    expect(nextCourse('ai-words', 'words', did('ai-words'))).toBe('beginner-ai');
  });
  it('never leads back to a finished course', () => {
    expect(nextCourse('everyday-ai', 'home', did('beginner-ai', 'everyday-ai', 'stay-safe'))).toBe('ai-words');
    expect(nextCourse('whatsapp-business', 'business', did('beginner-ai', 'ai-small-business', 'whatsapp-business'))).toBe('everyday-ai');
  });
  it('leads through every course, one after the other, and then stops', () => {
    for (const goal of ['home', 'business', 'work', 'safe', 'words']) {
      let id: string | undefined = 'beginner-ai';
      const seen: string[] = [];
      while (id) {
        seen.push(id);
        id = nextCourse(id, goal, did(...seen));
      }
      expect(new Set(seen).size).toBe(courses.length);
    }
  });
});
