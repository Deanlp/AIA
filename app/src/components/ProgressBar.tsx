import s from './ProgressBar.module.css';

interface Props {
  /** 0..1 */
  value: number;
  caption: string;
  label?: string;
  /** Once the learner has answered anything, the bar never shows 0%. */
  started?: boolean;
}

export function ProgressBar({ value, caption, label = 'Progress', started = true }: Props) {
  let pct = Math.max(0, Math.min(1, value)) * 100;
  if (started && pct < 4) pct = 4;
  const now = Math.round(pct);
  return (
    <div className={s.wrap}>
      <div
        className={s.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={now}
        aria-valuetext={caption}
      >
        <div className={s.fill} style={{ width: `${pct}%` }} />
      </div>
      <p className="caption">{caption}</p>
    </div>
  );
}
