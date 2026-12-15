import { describe, expect, it } from 'vitest';
import { followOnCourse, goalCourse } from './onboardingData.ts';

describe('course order', () => {
  it('starts everyday and business learners on AI Basics', () => {
    expect(goalCourse('home')).toBe('beginner-ai');
    expect(goalCourse('business')).toBe('beginner-ai');
  });

  it('follows AI Basics with the course the goal points to', () => {
    expect(followOnCourse('beginner-ai', 'business')).toBe('ai-small-business');
    expect(followOnCourse('beginner-ai', 'home')).toBe('everyday-ai');
    expect(followOnCourse('beginner-ai', undefined)).toBe('everyday-ai');
    expect(followOnCourse('stay-safe', 'home')).toBeUndefined();
  });
});
