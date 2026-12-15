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
  className?: string;
}

const ROOM_COLOURS: Record<string, string> = {
  home: '#211a1d',
  'beginner-ai': '#fbb162',
  'ai-words': '#2e2e2e',
  'ai-small-business': '#b8ad6b',
  'stay-safe': '#6f2338',
  'ai-periodic-table': '#c9966f',
  'ai-at-work': '#c5d8e8',
  'side-hustle': '#f3d396',
  'whatsapp-business': '#b8dac6',
};

export function Screen({ children, actions, nav = false, room = 'home', className }: Props) {
  // Paint the page and the browser bar in the room's colour too.
  useEffect(() => {
    const c = ROOM_COLOURS[room] ?? ROOM_COLOURS.home!;
    document.body.style.background = c;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c);
  }, [room]);
  return (
    <div className={s.room} data-room={room}>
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
