import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Gift } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { AchievementCard, iconFor } from '../components/AchievementCard.tsx';
import { BuddyCard } from '../components/BuddyCard.tsx';
import { ShareBadge } from '../components/ShareBadge.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { BUDDY_BADGES, HABITS, MASTER_BADGES, QUESTS, RETIRED_BADGES, TRACK_BADGES, courseBadges, badgeDef, lessonsDone, type BadgeDef } from '../lib/badges.ts';
import { courseLessons, courses, shortTitle } from '../lib/course.ts';
import { onFastTrack } from '../lib/fastTrack.ts';
import { masterTopics } from '../lib/masters.ts';
import { dayKey, formatDate, now, DAY_MS } from '../lib/time.ts';
import { learnedDays, streakFromDays, streakNote } from '../lib/streak.ts';
import { shareGift } from '../lib/share.ts';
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
  const [shareNote, setShareNote] = useState<string | null>(null);
  const seenBefore = useRef<number | null>(null);

  // Reloads when a buddy joins or leaves, so the buddy badges show straight away.
  useEffect(() => {
    void (async () => {
      const [b, p, ss] = await Promise.all([store.allBadges(), store.allProgress(), store.allSessions()]);
      setBadges(b.filter((x) => badgeDef(x.badgeId)));
      setProgress(p);
      setSessions(ss);
    })();
  }, [store, settings?.buddyName]);

  // Remember what was new on arrival, then clear the tab badge.
  useEffect(() => {
    if (settings && seenBefore.current === null) {
      seenBefore.current = settings.rewardsSeenAt ?? 0;
      void saveSettings({ rewardsSeenAt: now() });
    }
  }, [settings, saveSettings]);

  const earned = new Map(badges.map((b) => [b.badgeId, b]));
  const firstSession = sessions[0]?.startedAt ?? now();
  const days = learnedDays(sessions, progress);
  const streak = streakFromDays(days, now());
  const info = (b: Badge) => {
    const def = badgeDef(b.badgeId);
    const week = def?.week ?? Math.min(6, Math.floor((b.earnedAt - firstSession) / (7 * DAY_MS)) + 1);
    const weekText = def?.courseId && def.week ? `${shortTitle(def.courseId)}, week ${week}` : def?.courseId ? shortTitle(def.courseId) : `Week ${week}`;
    return {
      dateText: formatDate(b.earnedAt),
      weekText,
      stat: `${lessonsDone(progress)} ${lessonsDone(progress) === 1 ? 'lesson' : 'lessons'} done so far`,
    };
  };

  // Badge groups, in the order a new learner meets them. Course groups only once the course is started.
  const touched = new Set(progress.map((p) => p.lessonId));
  // Topics the learner has started come first, so "Up next" names the one they're busy with.
  const topicStarted = new Set(masterTopics.filter((t) => t.steps.some((step) => touched.has(step.id))).map((t) => t.badge.id));
  const topicBadges = [...MASTER_BADGES].sort((x, y) => Number(topicStarted.has(y.id)) - Number(topicStarted.has(x.id)));
  const groups: { title: string; defs: BadgeDef[]; started: boolean }[] = [
    { title: 'First steps', defs: [...QUESTS, ...RETIRED_BADGES.filter((b) => earned.has(b.id))], started: true },
    { title: 'Habits', defs: HABITS, started: true },
    { title: 'Learning together', defs: BUDDY_BADGES, started: true },
    ...(topicBadges.length ? [{ title: 'Topics', defs: topicBadges, started: topicBadges.some((d) => topicStarted.has(d.id) && !earned.has(d.id)) }] : []),
    ...courses.map((c) => ({
      title: shortTitle(c.id),
      // Only someone on the fast track sees its badge, and it comes first: it's the one they're closest to.
      defs: [...TRACK_BADGES.filter((b) => b.courseId === c.id && (earned.has(b.id) || onFastTrack(c.id, settings?.fastTrack))), ...courseBadges(c.id)],
      started: courseLessons(c.id).some((l) => touched.has(l.id)) || onFastTrack(c.id, settings?.fastTrack),
    })),
  ];
  const allDefs = groups.flatMap((g) => g.defs);
  // Newest first, so a fresh win is the first card on the shelf.
  const earnedDefs = allDefs
    .filter((d) => earned.has(d.id))
    .sort((x, y) => earned.get(y.id)!.earnedAt - earned.get(x.id)!.earnedAt);
  const upNext = groups
    .filter((g) => g.started)
    .map((g) => ({ group: g.title, def: g.defs.find((d) => !earned.has(d.id)) }))
    .filter((x): x is { group: string; def: BadgeDef } => Boolean(x.def));

  const goal = (d: BadgeDef) => {
    const Icon = iconFor(d);
    return (
      <li key={d.id} className={s.goal} data-testid={`badge-${d.id}`} data-locked="true">
        <span className={s.goalIcon}>
          <Icon size={24} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className={s.goalText}>
          <span className="heading">{d.name}</span>
          <span className="caption">{d.howToEarn}.</span>
        </span>
      </li>
    );
  };

  const afterShare = async (note: string | null) => {
    setSharing(null);
    setShared(true);
    setShareNote(note);
    setBadges(await store.allBadges());
  };

  const sharingBadge = sharing ? earned.get(sharing.id) : undefined;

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
          {streak.days >= 2 && (
            <p className="caption">
              {streak.days}-day streak. {streakNote(streak, days.has(dayKey(now())))}
            </p>
          )}
        </div>
        {shareNote && (
          <p className="body" role="status">
            {shareNote}
          </p>
        )}
        {shared && (
          <section className={`paper ${s.gift}`} aria-labelledby="gift-h">
            <h2 className="heading" id="gift-h">
              Give a friend week 1, free
            </h2>
            <p className="body">Know someone who’d like this? Send them free access to the first week.</p>
            <Button variant="secondary" full icon={Gift} onClick={() => void shareGift()}>
              Send the gift
            </Button>
          </section>
        )}
        <BuddyCard place="rewards" />
        {earnedDefs.length > 0 && (
          <section className="stack" aria-labelledby="earned-h">
            <h2 className="heading" id="earned-h">
              Your badges
            </h2>
            <div className={s.grid} tabIndex={0} role="group" aria-label="Your badges: scroll sideways for more">
              {earnedDefs.map((d) => {
                const b = earned.get(d.id)!;
                return (
                  <AchievementCard
                    key={d.id}
                    badge={d}
                    earned={info(b)}
                    isNew={b.earnedAt > (seenBefore.current ?? Infinity)}
                    flipped={flipped === d.id}
                    onFlip={() => setFlipped((f) => (f === d.id ? null : d.id))}
                    onShare={() => setSharing(d)}
                  />
                );
              })}
            </div>
          </section>
        )}
        {upNext.length > 0 && (
          <section className="stack" aria-labelledby="next-h">
            <h2 className="heading" id="next-h">
              Up next
            </h2>
            <ul className={s.goals}>{upNext.map((x) => goal(x.def))}</ul>
          </section>
        )}
        <details className={s.all}>
          <summary className={s.summary}>
            <span className="body-strong">All badges</span>
            <span className={`caption ${s.count}`}>
              {earnedDefs.length} of {allDefs.length} earned
            </span>
            <ChevronDown className={s.chev} size={24} strokeWidth={2} aria-hidden="true" />
          </summary>
          <div className="stack">
            {groups.map((g) => (
              <section key={g.title} aria-label={g.title}>
                <h3 className={`body-strong ${s.groupHead}`}>{g.title}</h3>
                <ul className={s.list}>
                  {g.defs.map((d) => (
                    <li key={d.id} className={s.item}>
                      <span className={earned.has(d.id) ? s.tick : s.tickOff}>
                        {earned.has(d.id) && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                      </span>
                      <span>
                        <span className="body">{d.name}</span>
                        <span className="caption">{earned.has(d.id) ? `Earned ${formatDate(earned.get(d.id)!.earnedAt)}` : d.howToEarn}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      </Screen>
      {sharing && (
        <ShareBadge
          badge={sharing}
          earnedAt={sharingBadge?.earnedAt}
          onClose={() => setSharing(null)}
          onDone={(note) => void afterShare(note)}
        />
      )}
    </>
  );
}
