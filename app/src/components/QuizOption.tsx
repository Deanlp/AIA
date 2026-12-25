import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import s from './QuizOption.module.css';

export interface QuizChoice {
  key: string;
  /** The letter to show, when it isn't the key. */
  letter?: string;
  label: ReactNode;
  /** Shown under a wrong choice once answered. */
  why?: string;
  showKey?: boolean;
}

interface Props {
  labelledBy: string;
  options: QuizChoice[];
  value: string | null;
  onChange: (key: string) => void;
  /** When set, the group is locked and shows correct/wrong states. */
  correctKey?: string | null;
  answered?: boolean;
}

/**
 * Accessible single-choice group: role="radiogroup" with role="radio" rows.
 * States: default, selected, correct (icon + "Correct"), wrong (icon + "Close" + why).
 */
export function QuizOptionGroup({ labelledBy, options, value, onChange, correctKey, answered }: Props) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const focusIndex = Math.max(0, options.findIndex((o) => o.key === value));

  const onKey = (e: KeyboardEvent, i: number) => {
    if (answered) return;
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % options.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + options.length) % options.length;
    if (next >= 0) {
      e.preventDefault();
      const opt = options[next];
      if (opt) onChange(opt.key);
      refs.current[next]?.focus();
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const opt = options[i];
      if (opt) onChange(opt.key);
    }
  };

  return (
    <div className={`paper ${s.group}`} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((o, i) => {
        const selected = value === o.key;
        const isCorrect = answered && correctKey != null && o.key === correctKey;
        const isWrong = answered && selected && correctKey != null && o.key !== correctKey;
        const cls = [s.option, o.showKey === false && s.noKey, selected && s.selected, isCorrect && s.correct, isWrong && s.wrong, answered && s.done]
          .filter(Boolean)
          .join(' ');
        return (
          <div
            key={o.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={cls}
            role="radio"
            aria-checked={selected}
            aria-disabled={answered || undefined}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={() => !answered && onChange(o.key)}
            onKeyDown={(e) => onKey(e, i)}
            data-state={isCorrect ? 'correct' : isWrong ? 'wrong' : selected ? 'selected' : 'default'}
          >
            {o.showKey !== false && <span className={s.key}>{o.letter ?? o.key}</span>}
            <span className={s.label}>
              <span>{o.label}</span>
              {isCorrect && (
                <span className={s.status}>
                  <Check size={24} strokeWidth={2} aria-hidden="true" /> Correct
                </span>
              )}
              {isWrong && (
                <span className={s.status}>
                  <X size={24} strokeWidth={2} aria-hidden="true" /> Not quite
                </span>
              )}
            </span>
            {isWrong && o.why && <span className={s.why}>{o.why}</span>}
          </div>
        );
      })}
    </div>
  );
}
