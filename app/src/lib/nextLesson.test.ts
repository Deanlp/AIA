import { describe, expect, it } from 'vitest';
import { openNextLesson } from './nextLesson.ts';

const plan = ['a', 'b', 'c'];
const lesson = async (id: string) => ({ id });
const unsaved = async (): Promise<{ id: string }> => {
  throw new Error('Week 2 is not saved on this phone yet.');
};

describe('"Keep going" to the next lesson (#84)', () => {
  it('opens the next lesson of the session', async () => {
    expect(await openNextLesson(plan, 0, lesson, () => true)).toEqual({ kind: 'opened', index: 1, lesson: { id: 'b' } });
  });

  it('says why when the next lesson is not on the phone and there is no signal', async () => {
    const result = await openNextLesson(plan, 0, unsaved, () => false);
    expect(result).toEqual({
      kind: 'stuck',
      message: 'The next lesson didn’t open. Week 2 is not saved on this phone yet. Connect to the internet once and it will download.',
    });
  });

  it('does not tell a learner who is online to connect', async () => {
    const result = await openNextLesson(plan, 0, unsaved, () => true);
    expect(result).toEqual({
      kind: 'stuck',
      message: 'The next lesson didn’t open. We couldn’t load it just now. Check your internet connection, then try again.',
    });
  });

  it('opens the same lesson on the next try, and skips none', async () => {
    let at = 0;
    for (const load of [unsaved, unsaved, lesson]) {
      const result = await openNextLesson(plan, at, load, () => true);
      // A failed try gives no new place, so the session stays where it was.
      if (result?.kind === 'opened') at = result.index;
    }
    expect(plan[at]).toBe('b');
  });

  it('has nothing to open after the last lesson', async () => {
    expect(await openNextLesson(plan, 2, lesson, () => true)).toBeUndefined();
  });
});
