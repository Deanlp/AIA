import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Download, Gift, MessageCircle, Share2 } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { AchievementCard, iconFor } from '../components/AchievementCard.tsx';
import { BuddyCard } from '../components/BuddyCard.tsx';
import { ChoiceGroup } from '../components/ChoiceGroup.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { BUDDY_BADGES, HABITS, QUESTS, courseBadges, badgeDef, lessonsDone, type BadgeDef } from '../lib/badges.ts';
import { courseLessons, courses, shortTitle } from '../lib/course.ts';
import { formatDate, now, DAY_MS } from '../lib/time.ts';
import { streakFromDays, learnedDays } from '../lib/streak.ts';
import {
  SHARE_FORMATS,
  canShareImage,
  copyMessage,
  renderAchievementPng,
  saveImage,
  shareFileName,
  shareGift,
  shareImage,
  shareMessage,
  whatsAppLink,
  type ShareFormat,
} from '../lib/share.ts';
import type { Badge, Progress, Session } from '../lib/types.ts';
import s from './Rewards.module.css';

export function Rewards() {
  const { store, settings, saveSettings, award } = useApp();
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
  const streak = streakFromDays(learnedDays(sessions), now());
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
  const groups: { title: string; defs: BadgeDef[]; started: boolean }[] = [
    { title: 'First steps', defs: QUESTS, started: true },
    { title: 'Habits', defs: HABITS, started: true },
    { title: 'Learning together', defs: BUDDY_BADGES, started: true },
    ...courses.map((c) => ({
      title: shortTitle(c.id),
      defs: courseBadges(c.id),
      started: courseLessons(c.id).some((l) => touched.has(l.id)),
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

  const goal = (d: BadgeDef, group?: string) => {
    const Icon = iconFor(d);
    return (
      <li key={d.id} className={s.goal} data-testid={`badge-${d.id}`} data-locked="true">
        <span className={s.goalIcon}>
          <Icon size={24} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className={s.goalText}>
          <span className="heading">{d.name}</span>
          <span className="caption">{group ? `${d.howToEarn}. ${group}.` : `${d.howToEarn}.`}</span>
        </span>
      </li>
    );
  };

  const afterShare = async (note: string | null) => {
    setSharing(null);
    setShared(true);
    setShareNote(note);
    const fresh = await award(['proud-of-it'], true);
    if (fresh.length) setBadges(await store.allBadges());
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
              {streak.days}-day streak.{' '}
              {streak.restUsed ? "You've had this week's rest day, so learn today to keep it going." : "One rest day a week won't break it."}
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
            <ul className={s.goals}>{upNext.map((x) => goal(x.def, x.group))}</ul>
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
        <ShareSheet
          badge={sharing}
          dateText={sharingBadge ? formatDate(sharingBadge.earnedAt) : ''}
          firstName={settings?.firstName}
          onClose={() => setSharing(null)}
          onDone={(note) => void afterShare(note)}
        />
      )}
    </>
  );
}

interface ShareSheetProps {
  badge: BadgeDef;
  dateText: string;
  firstName?: string;
  onClose: () => void;
  onDone: (note: string | null) => void;
}

/** Share my win: a preview of the image, a size for where it's going, and ways to send it. WhatsApp first. */
function ShareSheet({ badge, dateText, firstName, onClose, onDone }: ShareSheetProps) {
  const id = useId();
  const [format, setFormat] = useState<ShareFormat>('status');
  const [withName, setWithName] = useState(Boolean(firstName));
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canShare = canShareImage();
  const text = shareMessage(badge);
  const name = shareFileName(badge, format);

  useEffect(() => {
    let live = true;
    let url: string | null = null;
    setImage(null);
    renderAchievementPng(badge, { dateText, firstName: withName ? firstName : undefined }, format)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setImage({ blob, url });
      })
      .catch(() => {
        if (live) setError("Couldn't make the image on this phone. You can still send the message.");
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [badge, dateText, firstName, withName, format]);

  const save = () => {
    if (!image) return;
    saveImage(image.blob, name);
    onDone(format === 'status' ? 'Image saved. In WhatsApp, open Updates and add it to your status.' : 'Image saved to your phone.');
  };

  return (
    <Sheet
      title="Share my win"
      onClose={onClose}
      actions={
        <>
          {canShare ? (
            <Button
              full
              icon={Share2}
              disabled={!image}
              onClick={async () => {
                if (!image) return;
                const how = await shareImage(image.blob, name, text);
                if (how === 'shared') onDone(null);
                else if (how === 'unsupported') save();
              }}
            >
              Share image
            </Button>
          ) : (
            <Button full icon={Download} disabled={!image} onClick={save}>
              Save image
            </Button>
          )}
          <Button
            variant="secondary"
            full
            icon={MessageCircle}
            href={whatsAppLink(text)}
            external
            // Let the link open before the sheet closes.
            onClick={() => setTimeout(() => onDone(null), 0)}
          >
            Send on WhatsApp
          </Button>
          {canShare && (
            <Button variant="quiet" full icon={Download} disabled={!image} onClick={save}>
              Save image
            </Button>
          )}
          <Button
            variant="quiet"
            full
            icon={Copy}
            onClick={async () => {
              if (await copyMessage(text)) onDone('Message copied. Paste it into any chat or post.');
              else setError("Couldn't copy on this phone.");
            }}
          >
            Copy message
          </Button>
        </>
      }
    >
      <div className={s.preview} data-format={format}>
        {image ? <img src={image.url} alt={`Your ${badge.name} badge image`} /> : <p className="caption">Making your image…</p>}
      </div>
      <p className="caption" id={`${id}-size`}>
        Size: {SHARE_FORMATS.find((f) => f.key === format)?.hint}
      </p>
      <ChoiceGroup
        labelledBy={`${id}-size`}
        value={format}
        onChange={(k) => setFormat(k as ShareFormat)}
        className={s.chips}
        itemClassName={s.chip}
        options={SHARE_FORMATS.map((f) => ({ key: f.key, content: f.label, label: `${f.label}: ${f.hint}` }))}
      />
      {firstName && (
        <label className={`body ${s.check}`}>
          <input type="checkbox" checked={withName} onChange={(e) => setWithName(e.target.checked)} />
          Show my name on the image
        </label>
      )}
      <p className="caption">Send on WhatsApp sends the message with a link to {location.host}. Nothing is uploaded: you choose where it goes.</p>
      {error && (
        <p className="body" role="status">
          {error}
        </p>
      )}
    </Sheet>
  );
}
