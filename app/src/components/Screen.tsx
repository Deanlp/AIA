import { useEffect, type ReactNode } from 'react';
import { BottomNav } from './BottomNav.tsx';
import s from './Screen.module.css';

interface Props {
  children: ReactNode;
  /** The thumb zone: one full-width primary, plus any quiet options. */
  actions?: ReactNode;
  nav?: boolean;
  /** "home" (the dark gallery) or a course id: each course has its own coloured room. */
  room?: string;
  /** The room's two colours turned around, for Master this. */
  swap?: boolean;
  className?: string;
}

const ROOM_COLOURS: Record<string, string> = {
  home: '#211a1d',
  'beginner-ai': '#fbb162',
  'ai-words': '#2e2e2e',
  'ai-small-business': '#b8ad6b',
  'stay-safe': '#6f2338',
  'ai-at-work': '#c5d8e8',
  'side-hustle': '#f3d396',
  'whatsapp-business': '#b8dac6',
  'everyday-ai': '#f2b8a2',
};

/** Each course's ink, which is the ground when the room is swapped. */
const SWAPPED_COLOURS: Record<string, string> = {
  'beginner-ai': '#16204d',
  'ai-words': '#eeece7',
  'ai-small-business': '#24210f',
  'stay-safe': '#f8e4e8',
  'ai-at-work': '#142c3b',
  'side-hustle': '#3b2810',
  'whatsapp-business': '#123a2a',
  'everyday-ai': '#3d1f14',
};

export function Screen({ children, actions, nav = false, room = 'home', swap = false, className }: Props) {
  // Paint the page and the browser bar in the room's colour too.
  useEffect(() => {
    const c = (swap ? SWAPPED_COLOURS[room] : undefined) ?? ROOM_COLOURS[room] ?? ROOM_COLOURS.home!;
    document.body.style.background = c;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c);
  }, [room, swap]);
  return (
    <div className={s.room} data-room={room} data-swap={swap || undefined}>
      <div className={`${s.screen} ${nav ? s.withNav : ''} ${className ?? ''}`}>
        <main className={s.main} id="main">
          {children}
        </main>
        {actions && <div className={s.actions}>{actions}</div>}
        {nav && <BottomNav />}
      </div>
    </div>
  );
}
