import { describe, expect, it } from 'vitest';
import { canAskForRating } from './ratingPrompt.ts';
import { DAY_MS } from './time.ts';

const now = 1_800_000_000_000;
const ready = { ratingUrl: 'https://example.com/app', hasWeekBadge: true, now };

describe('canAskForRating', () => {
  it('asks after a week badge when there is a link', () => {
    expect(canAskForRating(ready)).toBe(true);
  });

  it('never asks without a link', () => {
    expect(canAskForRating({ ...ready, ratingUrl: '' })).toBe(false);
  });

  it('never asks before a week badge', () => {
    expect(canAskForRating({ ...ready, hasWeekBadge: false })).toBe(false);
  });

  it('asks at most once per 30 days', () => {
    expect(canAskForRating({ ...ready, askedAt: now - 29 * DAY_MS })).toBe(false);
    expect(canAskForRating({ ...ready, askedAt: now - 31 * DAY_MS })).toBe(true);
  });
});
