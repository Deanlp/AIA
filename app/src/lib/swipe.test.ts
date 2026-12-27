import { describe, expect, it } from 'vitest';
import { EDGE_PX, isSwipeLeft, MAX_SWIPE_MS, MIN_SWIPE_PX, startsClearOfEdge } from './swipe.ts';

const from = { x: 300, y: 400, t: 1000 };
const move = (dx: number, dy = 0, ms = 200) => ({ x: from.x + dx, y: from.y + dy, t: from.t + ms });

describe('swipe left to move on', () => {
  it('accepts a quick move to the left', () => {
    expect(isSwipeLeft(from, move(-120))).toBe(true);
    expect(isSwipeLeft(from, move(-120, 40))).toBe(true);
    expect(isSwipeLeft(from, move(-MIN_SWIPE_PX, 0, MAX_SWIPE_MS))).toBe(true);
  });

  it('ignores a tap, a wobble and a swipe right', () => {
    expect(isSwipeLeft(from, move(0))).toBe(false);
    expect(isSwipeLeft(from, move(-MIN_SWIPE_PX + 1))).toBe(false);
    expect(isSwipeLeft(from, move(200))).toBe(false);
  });

  it('ignores scrolling, up or down, even when the thumb drifts left', () => {
    expect(isSwipeLeft(from, move(-80, -300))).toBe(false);
    expect(isSwipeLeft(from, move(-80, 60))).toBe(false);
  });

  it('ignores a slow drag, as when selecting text', () => {
    expect(isSwipeLeft(from, move(-200, 0, MAX_SWIPE_MS + 1))).toBe(false);
  });

  it("leaves the screen's edges to the phone's own gestures", () => {
    expect(startsClearOfEdge(EDGE_PX - 1, 390)).toBe(false);
    expect(startsClearOfEdge(390 - EDGE_PX + 1, 390)).toBe(false);
    expect(startsClearOfEdge(EDGE_PX, 390)).toBe(true);
    expect(startsClearOfEdge(195, 390)).toBe(true);
  });
});
