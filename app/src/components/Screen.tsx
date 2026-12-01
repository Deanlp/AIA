import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav.tsx';
import s from './Screen.module.css';

interface Props {
  children: ReactNode;
  /** The thumb zone: one full-width primary, plus any quiet options. */
  actions?: ReactNode;
  nav?: boolean;
  className?: string;
}

export function Screen({ children, actions, nav = false, className }: Props) {
  return (
    <div className={`${s.screen} ${nav ? s.withNav : ''} ${className ?? ''}`}>
      <main className={s.main} id="main">
        {children}
      </main>
      {actions && <div className={s.actions}>{actions}</div>}
      {nav && <BottomNav />}
    </div>
  );
}
