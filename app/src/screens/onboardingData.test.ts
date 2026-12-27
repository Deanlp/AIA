import { describe, expect, it } from 'vitest';
import { comfortFeedback, goalCourse } from './onboardingData.ts';

describe('the words after "How much have you used AI?"', () => {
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
  it('starts everyday, business and work learners on AI Basics', () => {
    expect(goalCourse('home')).toBe('beginner-ai');
    expect(goalCourse('business')).toBe('beginner-ai');
    expect(goalCourse('work')).toBe('beginner-ai');
  });
});
