import { describe, expect, it } from 'vitest';
import { comfortFeedback, followOnCourse, goalCourse } from './onboardingData.ts';

describe('the words after "How do you feel about AI?"', () => {
  it('promise a quicker way only where there is one', () => {
    expect(comfortFeedback('often', true)).toBe('Good. You can skip the basics you already know.');
    expect(comfortFeedback('often', false)).toBe('Good. You can open any lesson, in any order.');
  });
  it('are the same as ever for the other answers', () => {
    for (const fastTrack of [true, false]) {
      expect(comfortFeedback('new', fastTrack)).toBe("We'll start gently, with no jargon.");
      expect(comfortFeedback('some', fastTrack)).toBe("We'll build on what you've tried.");
    }
  });
});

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
