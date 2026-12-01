import type { ReactNode } from 'react';
import s from './LessonCard.module.css';

interface Props {
  caption: string;
  heading: string;
  children?: ReactNode;
  question?: ReactNode;
  /** One full-width primary button. */
  action: ReactNode;
  headingId?: string;
}

export function LessonCard({ caption, heading, children, question, action, headingId }: Props) {
  return (
    <article className={`paper ${s.card}`} aria-labelledby={headingId}>
      <p className="caption">{caption}</p>
      <h1 className="title" id={headingId}>
        {heading}
      </h1>
      {children && <div className={s.body}>{children}</div>}
      {question && <div className={s.question}>{question}</div>}
      <div className={s.action}>{action}</div>
    </article>
  );
}
