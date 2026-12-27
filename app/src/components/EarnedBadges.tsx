import { useCallback, useEffect, useId, useState } from 'react';
import { Share2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { badgeTint, iconFor } from './AchievementCard.tsx';
import { useToast } from './CelebrationToast.tsx';
import { Fireworks } from './Fireworks.tsx';
import { ShareBadge } from './ShareBadge.tsx';
import { badgeDef, type BadgeDef } from '../lib/badges.ts';
import { getStore } from '../lib/progressStore.ts';
import s from './EarnedBadges.module.css';

/** The badges a session just earned, with fireworks. Tapping one floats it up full screen, and each can be shared. */
export function EarnedBadges({ badges }: { badges: BadgeDef[] }) {
  const { showBadge } = useToast();
  const id = useId();
  const [fire, setFire] = useState(true);
  const [others, setOthers] = useState(0);
  const [sharing, setSharing] = useState<BadgeDef | null>(null);
  const [shared, setShared] = useState<string | null>(null);
  const stopSharing = useCallback(() => setSharing(null), []);

  useEffect(() => {
    const fresh = new Set(badges.map((b) => b.id));
    void getStore()
      .allBadges()
      .then((rows) => setOthers(rows.filter((r) => badgeDef(r.badgeId) && !fresh.has(r.badgeId)).length));
  }, [badges, shared]);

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
          <div key={b.id} className={b.kind === 'master' ? s.topic : undefined} {...badgeTint(b)}>
            <button type="button" className={s.row} onClick={() => open(b)}>
              <span className={s.disc}>
                <Icon size={32} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className={s.text}>
                <span className="title">{b.name}</span>
                <span className="body">“{b.line}”</span>
                <span className={s.hint}>Tap to celebrate</span>
              </span>
            </button>
            <button type="button" className={s.share} onClick={() => setSharing(b)} aria-label={`Share “${b.name}”`}>
              <Share2 size={20} strokeWidth={2} aria-hidden="true" />
              Share
            </button>
          </div>
        );
      })}
      {shared !== null && (
        <p className={`body ${s.head}`} role="status">
          {shared}
        </p>
      )}
      {others > 0 && (
        <button type="button" className={s.others} onClick={() => open()}>
          See my other badges
        </button>
      )}
      {sharing && (
        <ShareBadge
          badge={sharing}
          onClose={stopSharing}
          onDone={(note) => {
            setSharing(null);
            setShared(note ?? 'Thanks for sharing your win.');
          }}
        />
      )}
      {fire && createPortal(<Fireworks kind="page" className={s.fireworks} onDone={() => setFire(false)} />, document.body)}
    </section>
  );
}
