import { useEffect, useRef, useState } from 'react';
import { CircleCheck, Circle, Flame, Play, Download, Star, MessageCircle } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { Cover } from '../components/Cover.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate } from '../router.tsx';
import { courses, courseLessons, course, lessonMeta, shortTitle, DEFAULT_COURSE, withKnownLessons } from '../lib/course.ts';
import { coveredLessons } from '../lib/fastTrack.ts';
import { countLabel } from '../lib/format.ts';
import { masterTopics, topicState } from '../lib/masters.ts';
import { nextCourse } from '../lib/nextCourse.ts';
import { currentLesson } from '../lib/sessionPlan.ts';
import { learnedDays, streakFromDays } from '../lib/streak.ts';
import { QUESTS, badgeDef } from '../lib/badges.ts';
import { BuddyCard } from '../components/BuddyCard.tsx';
import { now } from '../lib/time.ts';
import { connectionType, autoDownload } from '../lib/offline.ts';
import { canAskForRating } from '../lib/ratingPrompt.ts';
import { config } from '../config.ts';
import type { Badge, Progress, Session } from '../lib/types.ts';
import s from './Learn.module.css';

const SPINE: Record<string, [string, string]> = {
  'beginner-ai': ['var(--beginner-ink)', 'var(--beginner-bg)'],
  'ai-words': ['#1c1c1c', 'var(--words-ink)'],
  'ai-small-business': ['var(--business-ink)', 'var(--business-bg)'],
  'stay-safe': ['#4d1726', 'var(--safe-ink)'],
  'everyday-ai': ['#3d1f14', '#f2b8a2'],
};

/** Home: the dark gallery. Each course is a book on the shelf. */
export function Learn() {
  const { store, settings, saveSettings } = useApp();
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [rateShown, setRateShown] = useState(false);
  const [inView, setInView] = useState(0);
  const books = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    void (async () => {
      const [p, ss, b] = await Promise.all([store.allProgress(), store.allSessions(), store.allBadges()]);
      setProgress(p);
      setSessions(ss);
      setBadges(b);
    })();
  }, [store]);

  useEffect(() => {
    if (!progress || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setInView(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    books.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, [progress]);

  // Rating: only after a week's badge, never mid-lesson, at most once per 30 days.
  const weekBadge = badges.some((b) => badgeDef(b.badgeId)?.kind === 'week');
  const canAskRating = canAskForRating({
    ratingUrl: config.ratingUrl,
    hasWeekBadge: weekBadge,
    askedAt: settings?.ratingAskedAt,
    now: now(),
  });
  useEffect(() => {
    if (canAskRating && !rateShown) {
      setRateShown(true);
      void saveSettings({ ratingAskedAt: now() });
    }
  }, [canAskRating, rateShown, saveSettings]);

  if (!progress) return <Screen nav>{null}</Screen>;

  const done = new Set(progress.filter((p) => p.status === 'done').map((p) => p.lessonId));
  // For what comes next, a lesson the learner said they know is out of the way too. Counts use `done`.
  const covered = coveredLessons(progress, settings?.fastTrack);
  const busyTopics = masterTopics.map((topic) => ({ topic, state: topicState(topic, progress) })).filter(({ state }) => state.started && !state.finished);
  const cur = currentLesson(withKnownLessons(progress));
  const curMeta = cur ? lessonMeta(cur.lessonId) : undefined;
  const lastCourse = course(settings?.courseId) ?? course(DEFAULT_COURSE)!;
  const finished = (id: string) => courseLessons(id).every((l) => covered.has(l.id));
  // Once a course is finished, the page leads on to the next one.
  const nextId = finished(lastCourse.id) ? nextCourse(lastCourse.id, settings?.goal, covered) : lastCourse.id;
  const myCourse = course(nextId) ?? lastCourse;
  const topicLeft = masterTopics.find((topic) => !topicState(topic, progress).finished);
  const streakInfo = streakFromDays(learnedDays(sessions, progress), now());
  // Streaks only show from 2 days: lead with badges, not things to lose.
  const streak = streakInfo.days >= 2 ? streakInfo.days : null;
  const earnedIds = new Set(badges.map((b) => b.badgeId));
  const askDownload = nextId !== undefined && connectionType() === 'unknown' && !settings?.downloadAsked;
  const nextWeek = courseLessons(myCourse.id).find((l) => !covered.has(l.id))?.week ?? 1;

  return (
    <Screen
      nav
      actions={
        curMeta ? (
          <Button full icon={Play} onClick={() => navigate(`/session?course=${curMeta.courseId}`)}>
            Continue
          </Button>
        ) : nextId ? (
          <Button full icon={Play} onClick={() => navigate(`/course/${nextId}`)}>
            {`Open ${shortTitle(nextId)}`}
          </Button>
        ) : topicLeft ? (
          <Button full icon={Play} onClick={() => navigate(`/master/${topicLeft.id}`)}>
            {`Master this: ${topicLeft.title}`}
          </Button>
        ) : (
          <Button full onClick={() => navigate('/rewards')}>
            See my badges
          </Button>
        )
      }
    >
      <div className="stack">
        {settings?.firstName && <p className="caption">{`Hi ${settings.firstName}`}</p>}
        <h1 className={s.brand}><img src="/brand/lessonaday-logo.svg" alt="Lesson a Day" width={280} height={59} /></h1>
        <p className="subtitle muted">Lesson a day keeps the brain fog away.</p>
        {streak && (
          <p className={`body-strong ${s.streak}`}>
            <Flame size={24} aria-hidden="true" /> {streak}-day streak
            {streakInfo.restUsed && <span className="caption"> (rest day used this week)</span>}
          </p>
        )}
      </div>

      <BuddyCard place="learn" />

      {curMeta && (
        <section className={`paper ${s.continue}`} aria-labelledby="continue-h" data-room={curMeta.courseId} style={{ background: 'var(--paper)' }}>
          <h2 className="title" id="continue-h">
            {curMeta.title}
          </h2>
          <p className="overline">Continue where you left off in {shortTitle(curMeta.courseId)}</p>
          <p className="body">You were on screen {Math.min(cur!.lastScreen + 1, curMeta.screenCount)} of {curMeta.screenCount}.</p>
        </section>
      )}

      {busyTopics.length > 0 && (
        <ul className={s.topics} aria-label="Topics you’re mastering">
          {busyTopics.map(({ topic, state }) => (
            <li key={topic.id}>
              <Link href={`/master/${topic.id}`} className="body-strong">
                Carry on: {topic.title}, step {state.next} of {state.total}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className={s.layout}>
        <div className={s.rail} aria-hidden="true">
          {courses.map((c, i) => (
            <span key={c.id} className={`${s.railTick} ${i === inView ? s.railNow : ''}`} />
          ))}
        </div>
        <ul className={s.shelf} aria-label="Courses">
          {courses.map((c, i) => {
            const total = c.lessonCount;
            const n = courseLessons(c.id).filter((l) => done.has(l.id)).length;
            // Someone on the fast track finishes a course without doing every lesson.
            const viaTrack = n < total && finished(c.id);
            const [spineBg, spineInk] = SPINE[c.id] ?? ['var(--home)', 'var(--home-ink)'];
            const needs = c.prerequisites.filter((p) => !courseLessons(p).every((l) => covered.has(l.id)));
            return (
              <li
                key={c.id}
                data-i={i}
                ref={(el) => {
                  books.current[i] = el;
                }}
              >
                <Link href={`/course/${c.id}`} className={s.book} aria-label={`${c.title}. ${c.level}, ${countLabel(c.weekCount, 'week')}. ${viaTrack ? 'Fast track done' : `${n} of ${countLabel(total, 'lesson')} done`}.`}>
                  <span className={s.object}>
                    <span className={s.spine} style={{ background: spineBg, color: spineInk }}>
                      {shortTitle(c.id)}
                    </span>
                    <Cover courseId={c.id} width={104} className={s.cover} />
                  </span>
                  <span className={s.text}>
                    <span className="heading">{shortTitle(c.id)}</span>
                    {c.title.split(':')[1]?.trim() && (
                      <span className="subtitle" style={{ fontSize: 17, lineHeight: '24px', color: 'var(--home-muted)' }}>
                        {c.title.split(':')[1]?.trim()}
                      </span>
                    )}
                    <hr className="rule" />
                    <span className={s.meta}>
                      {c.level}, {countLabel(c.weekCount, 'week')}, {viaTrack ? 'fast track done' : n > 0 ? `${n} of ${total} done` : countLabel(total, 'lesson')}
                    </span>
                    {needs.length > 0 && <span className={s.meta}>Best after: {needs.map(shortTitle).join(', ')}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Gone once all of them are done. */}
      {QUESTS.some((q) => !earnedIds.has(q.id)) && (
        <section className={s.card} aria-labelledby="quests-h">
          <h2 className="heading" id="quests-h">
            First steps
          </h2>
          <ul className={s.quests}>
            {QUESTS.map((q) => {
              const ok = earnedIds.has(q.id);
              return (
                <li key={q.id} className={s.quest}>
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
      )}

      {askDownload && (
        <section className={s.card} aria-labelledby="dl-h">
          <h2 className="heading" id="dl-h">
            Learn without data?
          </h2>
          <p className="body">Save this week and next of {shortTitle(myCourse.id)} on your phone once, then lessons work in airplane mode. Each week is smaller than one photo.</p>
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
                  const got = await autoDownload(myCourse.id, nextWeek);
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

      {config.whatsappCommunityUrl && (
        <Button variant="quiet" icon={MessageCircle} href={config.whatsappCommunityUrl} external>
          Join the WhatsApp community
        </Button>
      )}
    </Screen>
  );
}
