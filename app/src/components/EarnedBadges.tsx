import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { iconFor } from './AchievementCard.tsx';
import { useToast } from './CelebrationToast.tsx';
import { Fireworks } from './Fireworks.tsx';
import { badgeDef, type BadgeDef } from '../lib/badges.ts';
import { getStore } from '../lib/progressStore.ts';
import s from './EarnedBadges.module.css';

/** The badges a session just earned, with fireworks. Tapping one floats it up full screen. */
export function EarnedBadges({ badges }: { badges: BadgeDef[] }) {
  const { showBadge } = useToast();
  const id = useId();
  const [fire, setFire] = useState(true);
  const [others, setOthers] = useState(0);

  useEffect(() => {
    const fresh = new Set(badges.map((b) => b.id));
    void getStore()
      .allBadges()
      .then((rows) => setOthers(rows.filter((r) => badgeDef(r.badgeId) && !fresh.has(r.badgeId)).length));
  }, [badges]);

  const open = (badge?: BadgeDef) => {
    // The full screen brings its own fireworks.
    setFire(false);
    showBadge(badge);
  };

  return (
    <section className={s.earned} aria-labelledby={id} data-testid="earned-badges">
      <h2 className={`overline ${s.head}`} id={id}>
        {badges.length === 1 ? 'You earned a badge' : `You earned ${badges.length} badges`}
      </h2>
      {badges.map((b) => {
        const Icon = iconFor(b);
        return (
          <button type="button" key={b.id} className={s.row} onClick={() => open(b)}>
            <span className={s.disc}>
              <Icon size={32} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className={s.text}>
              <span className="title">{b.name}</span>
              <span className="body">“{b.line}”</span>
              <span className={s.hint}>Tap to celebrate</span>
            </span>
          </button>
        );
      })}
      {others > 0 && (
        <button type="button" className={s.others} onClick={() => open()}>
          See my other badges
        </button>
      )}
      {fire && createPortal(<Fireworks kind="page" className={s.fireworks} onDone={() => setFire(false)} />, document.body)}
    </section>
  );
}
