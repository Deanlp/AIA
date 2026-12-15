import { describe, expect, it } from 'vitest';
import { isCourseComplete, recommendedCourses } from './recommendations.ts';
import { availableBusinessStarts, goalCourse, goalFeedback } from '../screens/onboardingData.ts';

const courses = [
  'beginner-ai', 'ai-words', 'stay-safe', 'ai-small-business', 'ai-periodic-table',
  'ai-at-work', 'side-hustle', 'whatsapp-business',
].map((id) => ({ id, title: `Title ${id}` }));
const lessons = courses.flatMap(({ id }) => [1, 2, 3].map((n) => ({ id: `${id}-${n}`, courseId: id })));
const finished = (id: string) => [1, 2, 3].map((n) => `${id}-${n}`);

describe('course recommendations', () => {
  it('waits for every actual lesson, even in a short course', () => {
    const almost = new Set(['side-hustle-1', 'side-hustle-2', 'unrelated']);
    expect(isCourseComplete('side-hustle', lessons, almost)).toBe(false);
    expect(recommendedCourses('side-hustle', courses, lessons, almost)).toEqual([]);
    almost.add('side-hustle-3');
    expect(isCourseComplete('side-hustle', lessons, almost)).toBe(true);
    expect(recommendedCourses('side-hustle', courses, lessons, almost).map((c) => c.id)).toEqual(['whatsapp-business', 'ai-small-business', 'stay-safe']);
  });

  it('only suggests available, playable and unfinished courses in editorial order', () => {
    const done = new Set([...finished('beginner-ai'), ...finished('ai-words'), 'stay-safe-1']);
    const available = courses.filter((c) => c.id !== 'ai-at-work');
    const published = lessons.filter((l) => l.courseId !== 'ai-small-business');
    expect(recommendedCourses('beginner-ai', available, published, done).map((c) => c.id)).toEqual(['stay-safe']);
  });

  it('does not treat an empty or missing source as completed', () => {
    expect(isCourseComplete('missing', lessons, new Set())).toBe(false);
    expect(recommendedCourses('beginner-ai', courses, [], new Set())).toEqual([]);
    expect(recommendedCourses('beginner-ai', [], lessons, new Set(finished('beginner-ai')))).toEqual([]);
  });

  it('provides relevant options for each of the eight courses without recommending itself', () => {
    for (const { id } of courses) {
      const result = recommendedCourses(id, courses, lessons, new Set(finished(id)));
      expect(result.length, id).toBeGreaterThan(0);
      expect(result.some((c) => c.id === id), id).toBe(false);
    }
  });
});

describe('business onboarding starts', () => {
  it('offers available business paths and basics without requiring a previous course', () => {
    expect(availableBusinessStarts(courses).map((c) => c.id)).toEqual([
      'whatsapp-business', 'side-hustle', 'ai-at-work', 'ai-small-business', 'beginner-ai',
    ]);
    expect(availableBusinessStarts(courses.filter((c) => c.id === 'beginner-ai')).map((c) => c.id)).toEqual(['beginner-ai']);
    expect(goalCourse('business')).toBe('beginner-ai');
    expect(goalFeedback('business')).toContain('Choose');
  });
});
