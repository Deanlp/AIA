import type { ProgressNote as Note } from '../lib/progressNote.ts';
import bar from './ProgressBar.module.css';
import s from './ProgressNote.module.css';

/** How far the learner is, on one small card after a lesson. The words carry it; the bar is only a picture of them. */
export function ProgressNote({ note }: { note: Note }) {
  return (
    <section className={`paper ${s.note}`} aria-label="Your progress" data-testid="progress-note">
      <p className="heading">{note.main}</p>
      <div className={bar.track} aria-hidden="true">
        <div className={bar.fill} style={{ transform: `translateX(${(note.done / note.total) * 100 - 100}%)` }} />
      </div>
      <p className="body">{note.detail}</p>
    </section>
  );
}
