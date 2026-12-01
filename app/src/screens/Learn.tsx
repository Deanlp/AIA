import { useEffect, useState } from 'react';
import { CircleCheck, Circle, Flame, Play, Download, Star, MessageCircle } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { WeeklyThemeBanner } from '../components/WeeklyThemeBanner.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { lessonMeta, readyLessons, WEEKS } from '../lib/course.ts';
import { currentLesson, LENGTH_LABEL, LENGTH_MINUTES, BLOCKS } from '../lib/sessionPlan.ts';
import { visibleStreak } from '../lib/streak.ts';
import { QUESTS } from '../lib/badges.ts';
import { DAY_MS, now } from '../lib/time.ts';
import { connectionType, autoDownload } from '../lib/offline.ts';
import { config } from '../config.ts';
import type { Badge, LengthChoice, Progress, Session } from '../lib/types.ts';
import s from './Learn.module.css';

export function Learn() {
  const { store, settings, saveSettings } = useApp();
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [rateShown, setRateShown] = useState(false);

  useEffect(() => {
    void (async () => {
      const [p, ss, b] = await Promise.all([store.allProgress(), store.allSessions(), store.allBadges()]);
      setProgress(p);
      setSessions(ss);
      setBadges(b);
    })();
  }, [store]);

  // Rating: only after a week's badge, never mid-lesson, at most once per 30 days.
  const weekBadge = badges.some((b) => b.badgeId.startsWith('week-'));
  const canAskRating = weekBadge && (!settings?.ratingAskedAt || now() - settings.ratingAskedAt > 30 * DAY_MS);
  useEffect(() => {
    if (canAskRating && !rateShown) {
      setRateShown(true);
      void saveSettings({ ratingAskedAt: now() });
    }
  }, [canAskRating, rateShown, saveSettings]);

  if (!progress) return <Screen nav>{null}</Screen>;

  const done = new Set(progress.filter((p) => p.status === 'done').map((p) => p.lessonId));
  const cur = currentLesson(progress);
  const curMeta = cur ? lessonMeta(cur.lessonId) : undefined;
  const nextMeta = curMeta ?? readyLessons.find((l) => !done.has(l.id));
  const week = nextMeta?.week ?? 1;
  const theme = WEEKS.find((w) => w.week === week);
  const weekDone = readyLessons.filter((l) => l.week === week && done.has(l.id)).length;
  const streak = visibleStreak(sessions, now());
  const preferred: LengthChoice = settings?.lengthChoice ?? 'standard';
  const earnedIds = new Set(badges.map((b) => b.badgeId));
  const askDownload = connectionType() === 'unknown' && !settings?.downloadAsked;

  return (
    <Screen nav>
      <div className="stack">
        <p className="caption">{settings?.firstName ? `Hi ${settings.firstName}` : 'Welcome back'}</p>
        <h1 className="display-lg">Learn</h1>
        {streak && (
          <p className={`body-strong ${s.streak}`}>
            <Flame size={24} aria-hidden="true" /> {streak}-day streak
          </p>
        )}
      </div>

      {theme && (
        <WeeklyThemeBanner title={theme.theme}>
          <ProgressBar value={weekDone / 8} caption={`Week ${week}: ${weekDone} of 8 lessons`} started={weekDone > 0} />
        </WeeklyThemeBanner>
      )}

      {curMeta && (
        <section className={s.continue} aria-labelledby="continue-h">
          <p className="overline">Continue where you left off</p>
          <h2 className="title" id="continue-h">
            {curMeta.title}
          </h2>
          <p className="body">{curMeta.recap}</p>
          <Button full icon={Play} onClick={() => navigate('/session')}>
            Continue
          </Button>
        </section>
      )}

      {nextMeta ? (
        <section className="stack" aria-labelledby="start-h">
          <h2 className="heading" id="start-h">
            {curMeta ? 'Or start a new session' : 'Start a session'}
          </h2>
          {!curMeta && (
            <p className="caption">
              Next: {nextMeta.title} · {nextMeta.minutes} min
            </p>
          )}
          <div className={s.lengths}>
            {(['quick', 'standard', 'long'] as const).map((k) => (
              <Button
                key={k}
                full
                variant={!curMeta && k === preferred ? 'primary' : 'secondary'}
                onClick={() => {
                  void saveSettings({ lengthChoice: k });
                  navigate(`/session?length=${k}`);
                }}
              >
                {`${LENGTH_LABEL[k]} · ${LENGTH_MINUTES[k]} min · ${BLOCKS[k]} lessons`}
              </Button>
            ))}
          </div>
        </section>
      ) : (
        <section className={s.card}>
          <h2 className="heading">You're up to date</h2>
          <p className="body">You've finished every lesson that's ready. New lessons are coming soon.</p>
          <Button full onClick={() => navigate('/rewards')}>
            See my rewards
          </Button>
        </section>
      )}

      <section className={s.card} aria-labelledby="quests-h">
        <h2 className="heading" id="quests-h">
          First steps
        </h2>
        <ul className={s.quests}>
          {QUESTS.map((q) => {
            const ok = earnedIds.has(q.id);
            return (
              <li key={q.id} className={`${s.quest} ${ok ? s.questDone : ''}`}>
                {ok ? <CircleCheck size={24} aria-hidden="true" /> : <Circle size={24} aria-hidden="true" />}
                <span className="body">
                  {q.howToEarn}
                  <span className="sr-only">{ok ? ' (done)' : ' (to do)'}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {askDownload && (
        <section className={s.card} aria-labelledby="dl-h">
          <h2 className="heading" id="dl-h">
            Learn without data?
          </h2>
          <p className="body">Save this week and next on your phone once, then lessons work in airplane mode. Each week is smaller than one photo.</p>
          {downloadMsg ? (
            <p className="body" role="status">
              {downloadMsg}
            </p>
          ) : (
            <>
              <Button
                variant="secondary"
                full
                icon={Download}
                onClick={async () => {
                  await saveSettings({ downloadAsked: true });
                  const got = await autoDownload(week);
                  setDownloadMsg(got.length ? `Saved week ${got.join(' and ')} for offline.` : 'Already saved for offline.');
                }}
              >
                Save for offline
              </Button>
              <Button variant="quiet" full onClick={() => void saveSettings({ downloadAsked: true })}>
                No thanks
              </Button>
            </>
          )}
        </section>
      )}

      {rateShown && (
        <section className={s.card} aria-labelledby="rate-h">
          <h2 className="heading" id="rate-h">
            Enjoying the course?
          </h2>
          <p className="body">A quick rating helps other South Africans find it. It takes 20 seconds.</p>
          <Button variant="secondary" full icon={Star} href={config.ratingUrl} external>
            Rate the app
          </Button>
          <Button variant="quiet" full onClick={() => setRateShown(false)}>
            Not now
          </Button>
        </section>
      )}

      <Button variant="quiet" icon={MessageCircle} href={config.whatsappCommunityUrl} external>
        Join the WhatsApp community
      </Button>
    </Screen>
  );
}
