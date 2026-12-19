import s from './ProgressBar.module.css';

interface Props {
  /** 0..1 */
  value: number;
  caption: string;
  label?: string;
  /** Once the learner has answered anything, the bar never shows 0%. */
  started?: boolean;
  /** Tick mode (inside a lesson): one tick per screen, the current one taller. */
  ticks?: { total: number; current: number };
}

export function ProgressBar({ value, caption, label = 'Progress', started = true, ticks }: Props) {
  let pct = Math.max(0, Math.min(1, value)) * 100;
  if (started && pct < 4) pct = 4;
  const now = Math.round(pct);
  return (
    <div className={s.wrap}>
      <div
        className={ticks ? s.ticks : s.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={now}
        aria-valuetext={caption}
      >
        {ticks ? (
          Array.from({ length: ticks.total }, (_, i) => (
            <span key={i} className={`${s.tick} ${i < ticks.current ? s.tickDone : ''} ${i === ticks.current ? s.tickNow : ''}`} />
          ))
        ) : (
          <div className={s.fill} style={{ transform: `translateX(${pct - 100}%)` }} />
        )}
      </div>
      <p className="caption">{caption}</p>
    </div>
  );
}
