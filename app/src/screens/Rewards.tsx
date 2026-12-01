import { useEffect, useRef, useState } from 'react';
import { Gift, Share2 } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { AchievementCard } from '../components/AchievementCard.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { QUESTS, courseBadges, badgeDef, lessonsDone, type BadgeDef } from '../lib/badges.ts';
import { courses, shortTitle } from '../lib/course.ts';
import { formatDate, now, DAY_MS } from '../lib/time.ts';
import { shareAchievement, shareGift, type ShareFormat } from '../lib/share.ts';
import type { Badge, Progress, Session } from '../lib/types.ts';
import s from './Rewards.module.css';

export function Rewards() {
  const { store, settings, saveSettings } = useApp();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [sharing, setSharing] = useState<BadgeDef | null>(null);
  const [shared, setShared] = useState(false);
  const seenBefore = useRef<number | null>(null);

  useEffect(() => {
    void (async () => {
      const [b, p, ss] = await Promise.all([store.allBadges(), store.allProgress(), store.allSessions()]);
      setBadges(b);
      setProgress(p);
      setSessions(ss);
    })();
  }, [store]);

  // Remember what was new on arrival, then clear the tab badge.
  useEffect(() => {
    if (settings && seenBefore.current === null) {
      seenBefore.current = settings.rewardsSeenAt ?? 0;
      void saveSettings({ rewardsSeenAt: now() });
    }
  }, [settings, saveSettings]);

  const earned = new Map(badges.map((b) => [b.badgeId, b]));
  const firstSession = sessions[0]?.startedAt ?? now();
  const info = (b: Badge) => {
    const def = badgeDef(b.badgeId);
    const week = def?.week ?? Math.min(6, Math.floor((b.earnedAt - firstSession) / (7 * DAY_MS)) + 1);
    return {
      dateText: formatDate(b.earnedAt),
      weekText: def?.courseId ? `${shortTitle(def.courseId)}, week ${week}` : `Week ${week}`,
      stat: `${lessonsDone(progress)} ${lessonsDone(progress) === 1 ? "lesson" : "lessons"} done so far`,
    };
  };

  const doShare = async (format: ShareFormat) => {
    if (!sharing) return;
    const b = earned.get(sharing.id);
    await shareAchievement(sharing, b ? formatDate(b.earnedAt) : '', format);
    setSharing(null);
    setShared(true);
  };

  const section = (title: string, defs: BadgeDef[]) => (
    <section className="stack" aria-label={title}>
      <h2 className="heading">{title}</h2>
      <div className={s.grid} tabIndex={0} role="group" aria-label={`${title}: scroll sideways for more`}>
        {defs.map((d) => {
          const b = earned.get(d.id);
          return (
            <AchievementCard
              key={d.id}
              badge={d}
              earned={b ? info(b) : undefined}
              isNew={b ? b.earnedAt > (seenBefore.current ?? Infinity) : false}
              flipped={flipped === d.id}
              onFlip={() => setFlipped((f) => (f === d.id ? null : d.id))}
              onShare={() => setSharing(d)}
            />
          );
        })}
      </div>
    </section>
  );

  return (
    <>
      <Screen
        nav
        actions={
          // A flipped card's "Share my win" is the screen's one primary while it is open.
          <Button full variant={flipped ? 'secondary' : 'primary'} onClick={() => navigate('/learn')}>
            Keep learning
          </Button>
        }
      >
        <div className="stack">
          <h1 className="display-lg">Rewards</h1>
          <p className="body muted">
            {badges.length === 0 ? 'Your first badge is one lesson away.' : `${badges.length} earned. Tap a badge to see it and share it.`}
          </p>
        </div>
        {shared && (
          <section className={`paper ${s.gift}`} aria-labelledby="gift-h">
            <h2 className="heading" id="gift-h">
              Give a friend week 1, free
            </h2>
            <p className="body">Know someone who'd like this? Send them free access to the first week.</p>
            <Button variant="secondary" full icon={Gift} onClick={() => void shareGift()}>
              Send the gift
            </Button>
          </section>
        )}
        {section('First steps', QUESTS)}
        {courses.map((c) => (
          <div key={c.id}>{section(shortTitle(c.id), courseBadges(c.id))}</div>
        ))}
      </Screen>
      {sharing && (
        <Sheet
          title="Share my win"
          onClose={() => setSharing(null)}
          actions={
            <>
              <Button full icon={Share2} onClick={() => void doShare('status')}>
                WhatsApp status
              </Button>
              <Button variant="quiet" full onClick={() => void doShare('linkedin')}>
                LinkedIn size instead
              </Button>
            </>
          }
        >
          <p className="body">We'll make an image of “{sharing.line}”. Nothing is uploaded: you choose where it goes.</p>
        </Sheet>
      )}
    </>
  );
}
