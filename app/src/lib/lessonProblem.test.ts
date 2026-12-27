import { describe, expect, it } from 'vitest';
import { lessonProblem } from './lessonProblem.ts';

const msg = 'Week 3 is not saved on this phone yet.';

describe('what a learner reads when a lesson does not open (#82)', () => {
  it('keeps the message for a phone that is offline', () => {
    expect(lessonProblem(msg, false)).toEqual({
      title: 'This lesson isn’t on your phone yet',
      body: 'Week 3 is not saved on this phone yet. Connect to the internet once and it will download.',
      retry: false,
    });
  });

  it('never tells an online learner to connect, and lets them try again', () => {
    const online = lessonProblem(msg, true);
    expect(online.title).toBe('This lesson didn’t open');
    expect(`${online.title} ${online.body}`).not.toMatch(/on your phone|Connect to the internet/);
    expect(online.retry).toBe(true);
  });
});
