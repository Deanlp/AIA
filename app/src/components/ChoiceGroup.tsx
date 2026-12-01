import { useRef, type KeyboardEvent, type ReactNode } from 'react';

interface Props {
  labelledBy: string;
  options: { key: string; content: ReactNode; label?: string }[];
  value: string | null;
  onChange: (key: string) => void;
  className?: string;
  itemClassName?: string;
}

/** A radiogroup with free layout (tiles, tall cards, chips). Arrow keys move and select. */
export function ChoiceGroup({ labelledBy, options, value, onChange, className, itemClassName }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusIndex = Math.max(0, options.findIndex((o) => o.key === value));
  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % options.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + options.length) % options.length;
    if (next < 0) return;
    e.preventDefault();
    const o = options[next];
    if (o) onChange(o.key);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={className}>
      {options.map((o, i) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          aria-label={o.label}
          tabIndex={i === focusIndex ? 0 : -1}
          className={itemClassName}
          onClick={() => onChange(o.key)}
          onKeyDown={(e) => onKey(e, i)}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          {o.content}
        </button>
      ))}
    </div>
  );
}
