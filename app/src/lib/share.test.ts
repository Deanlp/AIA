import { describe, expect, it } from 'vitest';
import { fitSize } from './share.ts';

describe('the web address on a shared badge', () => {
  /** A font where every letter is half as wide as it is tall. */
  const widthOf = (text: string) => (size: number) => text.length * size * 0.5;

  it('keeps its size when it fits', () => {
    expect(fitSize(48, 900, widthOf('a-short-name.co.za'))).toBe(48);
  });

  it('shrinks to fit when it is long, so no letter is cut off', () => {
    const width = widthOf('a-very-long-name-for-a-site.some-account.workers.dev');
    const size = fitSize(48, 900, width);
    expect(size).toBeLessThan(48);
    expect(width(size)).toBeLessThanOrEqual(900);
    expect(width(size + 1)).toBeGreaterThan(900);
  });
});
