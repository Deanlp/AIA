/** Rules for "swipe left to move on". Pure, so they can be tested without a phone. */

export interface SwipePoint {
  x: number;
  y: number;
  /** Milliseconds, from any clock. */
  t: number;
}

/** Phones keep a strip at each side for their own back and forward gestures. */
export const EDGE_PX = 32;
/** Shorter than this is a tap or a wobble. */
export const MIN_SWIPE_PX = 60;
/** Slower than this is somebody dragging or selecting, not swiping. */
export const MAX_SWIPE_MS = 800;

/** A swipe can't start in the strip at the edge of the screen. */
export function startsClearOfEdge(x: number, width: number): boolean {
  return x >= EDGE_PX && x <= width - EDGE_PX;
}

/** True for a quick move to the left that is clearly more sideways than up or down. */
export function isSwipeLeft(from: SwipePoint, to: SwipePoint): boolean {
  const left = from.x - to.x;
  return left >= MIN_SWIPE_PX && left >= 2 * Math.abs(to.y - from.y) && to.t - from.t <= MAX_SWIPE_MS;
}
