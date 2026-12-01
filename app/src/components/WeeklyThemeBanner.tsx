import type { ReactNode } from 'react';
import s from './WeeklyThemeBanner.module.css';

interface Props {
  title: string;
  overline?: string;
  children?: ReactNode;
}

export function WeeklyThemeBanner({ title, overline = 'This week', children }: Props) {
  return (
    <section className={s.banner} aria-label={`${overline}: ${title}`}>
      <p className="overline">{overline}</p>
      <h2 className="title">{title}</h2>
      {children}
    </section>
  );
}
