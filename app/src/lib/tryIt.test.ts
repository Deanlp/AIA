import { describe, expect, it } from 'vitest';
import { isOnlyThinking } from './tryIt.ts';

describe('the task behind the First try badge', () => {
  it('leaves out tasks that only ask for a thought', () => {
    expect(isOnlyThinking("Think of one thing you'd like help with this week.")).toBe(true);
    expect(isOnlyThinking("Name two places AI already shows up in your day, like your phone's keyboard.")).toBe(true);
    expect(isOnlyThinking('Next time you use a bank chatbot, notice whether it follows a script.')).toBe(true);
  });
  it('counts tasks where the learner does something', () => {
    expect(isOnlyThinking('Ask for help with something real you need to do this week.')).toBe(false);
    expect(isOnlyThinking('Think of a recent complaint, describe it without names and ask AI for a calm reply.')).toBe(false);
    expect(isOnlyThinking('Next time you get two quotes, ask AI to compare them.')).toBe(false);
  });
});
