import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { isSwipeLeft, startsClearOfEdge, type SwipePoint } from '../lib/swipe.ts';
import s from './SwipeNext.module.css';

interface Props {
  /** What the forward button on this screen does. Leave it out where a swipe should do nothing. */
  onNext?: () => void;
  className?: string;
  children: ReactNode;
}

/** The page is pinch-zoomed, so a sideways finger is looking around. */
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

/**
 * Lets a one-finger swipe left do the same as the screen's forward button, which always stays.
 * Moves on once at most: give it a new `key` for each screen.
 */
export function SwipeNext({ onNext, className = '', children }: Props) {
  const start = useRef<(SwipePoint & { id: number }) | null>(null);
  const moved = useRef(false);
  const [free, setFree] = useState(zoomed);

  useEffect(() => {
    const vv = window.visualViewport;
    const update = () => setFree(zoomed());
    vv?.addEventListener('resize', update);
    return () => vv?.removeEventListener('resize', update);
  }, []);

  const down = (e: PointerEvent) => {
    // A second finger also ends a swipe that has begun.
    start.current = null;
    if (!e.isPrimary || !onNext || moved.current || e.pointerType !== 'touch' || zoomed()) return;
    if (!startsClearOfEdge(e.clientX, window.innerWidth)) return;
    // Sliding off a copy button cancels the tap. The forward button does the same as a swipe, so it can start one.
    if ((e.target as Element).closest('a, button:not([data-primary])')) return;
    start.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  };

  const up = (e: PointerEvent) => {
    const from = start.current;
    if (!from || from.id !== e.pointerId) return;
    start.current = null;
    if (!onNext || !isSwipeLeft(from, { x: e.clientX, y: e.clientY, t: e.timeStamp })) return;
    if (window.getSelection()?.isCollapsed === false) return;
    moved.current = true;
    onNext();
    window.scrollTo(0, 0);
  };

  return (
    <div
      className={`${free ? '' : s.area} ${className}`}
      onPointerDown={down}
      onPointerUp={up}
      // The browser took the touch over, to scroll or zoom.
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      {children}
    </div>
  );
}

/** Tells learners on a touch screen that swiping works. Screen readers use swipes for something else, so they skip it. */
export function SwipeHint() {
  return (
    <p className={`caption ${s.hint}`} aria-hidden="true">
      or swipe left
    </p>
  );
}
