import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { Award, X } from 'lucide-react';
import { iconFor } from './AchievementCard.tsx';
import { Button } from './Button.tsx';
import { Fireworks, reducedMotion, type FireworksHandle } from './Fireworks.tsx';
import { badgeDef, type BadgeDef } from '../lib/badges.ts';
import { getStore } from '../lib/progressStore.ts';
import { formatDate } from '../lib/time.ts';
import type { Badge } from '../lib/types.ts';
import s from './BadgeCelebration.module.css';

interface Props {
  /** The badge to float up. Without one, it opens on the shelf of every earned badge. */
  badge?: BadgeDef;
  onClose: () => void;
}

/** Full screen: one badge floating among fireworks, or a shelf of every badge earned. */
export function BadgeCelebration({ badge, onClose }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState<BadgeDef | null>(badge ?? null);
  const [earned, setEarned] = useState<{ def: BadgeDef; row: Badge }[]>([]);

  useEffect(() => {
    void getStore()
      .allBadges()
      .then((rows) =>
        setEarned(
          rows
            .flatMap((row) => {
              const def = badgeDef(row.badgeId);
              return def ? [{ def, row }] : [];
            })
            .sort((a, b) => b.row.earnedAt - a.row.earnedAt),
        ),
      );
  }, []);

  useEffect(() => {
    const d = dialog.current;
    const root = document.querySelector<HTMLElement>('[data-app-root]');
    const prev = document.activeElement as HTMLElement | null;
    if (d && !d.open) d.showModal();
    if (root) root.inert = true;
    return () => {
      if (root) root.inert = false;
      d?.close();
      prev?.focus?.();
    };
  }, []);

  // Where the back button leaves the page instead of closing the dialog, don't stay behind on top of it.
  useEffect(() => {
    window.addEventListener('popstate', onClose);
    return () => window.removeEventListener('popstate', onClose);
  }, [onClose]);

  // Each view starts at its heading, for screen readers and the keyboard.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo?.(0, 0);
  }, [shown]);

  const row = earned.find((e) => e.def.id === shown?.id)?.row;
  const others = earned.filter((e) => e.def.id !== shown?.id).length;

  return (
    <dialog
      ref={dialog}
      className={s.sky}
      data-room="home"
      data-testid="celebration"
      aria-labelledby={id}
      // Escape, and the back button where the browser supports it.
      onClose={() => {
        if (!dialog.current?.open) onClose();
      }}
    >
      <div className={s.inner}>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close">
          <X size={24} strokeWidth={2} aria-hidden="true" />
        </button>
        {shown ? (
          <div className={s.stage} key={shown.id}>
            <FloatingBadge badge={shown} />
            <div className={s.words}>
              <p className="overline">Badge earned</p>
              <h2 className={`display-lg ${s.name}`} id={id} ref={heading} tabIndex={-1}>
                {shown.name}
              </h2>
              <p className="subtitle">“{shown.line}”</p>
              {/* Keeps its line while the date loads, so the badge doesn't jump. */}
              <p className="caption">{row ? formatDate(row.earnedAt) : '\u00a0'}</p>
            </div>
          </div>
        ) : (
          <div className={s.grow}>
            <h2 className={`display-lg ${s.name}`} id={id} ref={heading} tabIndex={-1}>
              Your badges
            </h2>
            <p className="body muted">{earned.length} earned. Tap one to see it again.</p>
            <ul className={s.shelf}>
              {earned.map(({ def }) => {
                const Icon = iconFor(def);
                return (
                  <li key={def.id}>
                    <button type="button" className={s.item} onClick={() => setShown(def)}>
                      <span className={s.small}>
                        <Icon size={32} strokeWidth={2} aria-hidden="true" />
                      </span>
                      {def.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className={s.actions}>
          <Button full onClick={onClose}>
            Carry on
          </Button>
          {shown && others > 0 && (
            <Button variant="secondary" full icon={Award} onClick={() => setShown(null)}>
              See my other badges
            </Button>
          )}
        </div>
      </div>
    </dialog>
  );
}

/** The badge itself, among fireworks. Tapping it sets off another burst from behind it. */
function FloatingBadge({ badge }: { badge: BadgeDef }) {
  const fireworks = useRef<FireworksHandle>(null);
  const Icon = iconFor(badge);
  const face = (
    <>
      <svg className={s.sparks} viewBox="0 0 256 256" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <line
            key={i}
            x1="128"
            x2="128"
            y1={i % 2 ? 14 : 6}
            y2={i % 2 ? 22 : 24}
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${i * 22.5} 128 128)`}
          />
        ))}
      </svg>
      <Icon size={72} strokeWidth={1.75} aria-hidden="true" />
    </>
  );
  // Nothing moves with reduced motion, so there is nothing to tap for.
  if (reducedMotion()) return <div className={s.medal}>{face}</div>;
  const again = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    fireworks.current?.burst({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
  };
  return (
    <>
      <Fireworks kind="badge" className={s.canvas} ref={fireworks} />
      <button type="button" className={s.medal} onClick={again} aria-label={`${badge.name} badge: more fireworks`}>
        {face}
      </button>
    </>
  );
}
