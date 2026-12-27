import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight, BookOpen, Check, Play, Undo2, X } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { EarnedBadges } from '../components/EarnedBadges.tsx';
import { LessonCard } from '../components/LessonCard.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { useApp } from '../AppState.tsx';
import { navigate, useLocation } from '../router.tsx';
import type { BadgeDef } from '../lib/badges.ts';
import { course, shortTitle } from '../lib/course.ts';
import { answerCard, cardsLeft, coveredLessons, fastTrackCards, hasFastTrack, lessonsLeft, marksFor, skippedLessons } from '../lib/fastTrack.ts';
import { finishCards } from '../lib/fastTrackProgress.ts';
import { countLabel, lessonTime } from '../lib/format.ts';
import { autoDownload, connectionType } from '../lib/offline.ts';
import { nextCourse } from '../lib/nextCourse.ts';
import { now } from '../lib/time.ts';
import type { Progress } from '../lib/types.ts';
import s from './FastTrack.module.css';

/**
 * One card per lesson: the learner says what they already know, then sees the lessons that are left.
 * The words are all in the app itself, so it works offline. A swipe does nothing here: everywhere else
 * it means "next", and on a card that would answer for them.
 */
export function FastTrackScreen() {
  const { store, settings, saveSettings } = useApp();
  const { search } = useLocation();
  const courseId = search.get('course') ?? '';
  const valid = hasFastTrack(courseId);
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const [earned, setEarned] = useState<BadgeDef[]>([]);
  const [openedAt] = useState(now);
  const saving = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!valid) navigate(course(courseId) ? `/course/${courseId}` : '/learn', { replace: true });
    else void store.allProgress().then(setProgress);
  }, [store, courseId, valid]);

  const track = marksFor(courseId, settings?.fastTrack);
  const cards = progress ? fastTrackCards(courseId, progress) : [];
  const left = progress ? cardsLeft(courseId, progress, track) : [];
  const card = left[0];

  // Each new card, and the list, starts at its heading: for screen readers, the keyboard and a scrolled page.
  const where = !progress ? undefined : (card?.id ?? 'list');
  useEffect(() => {
    if (!where) return;
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [where]);

  if (!valid || !progress) return <Screen room={valid ? courseId : 'home'}>{null}</Screen>;

  const answer = async (lessonId: string, value: 'known' | 'learn' | null) => {
    if (saving.current) return;
    saving.current = true;
    try {
      const at = now();
      const next = answerCard(courseId, track, lessonId, value, at);
      const last = cardsLeft(courseId, progress, next).length === 0;
      await saveSettings({ courseId, fastTrack: last ? { ...next, finishedAt: at } : next });
      if (last) {
        const known = skippedLessons(progress, next);
        const questions = cards.flatMap((l) => (known.has(l.id) && l.question ? [l.question.id] : []));
        setEarned(await finishCards(store, courseId, questions, openedAt, at));
        // The lessons on the list can be in any week.
        if (connectionType() === 'wifi') void autoDownload(courseId, 1);
      }
    } finally {
      saving.current = false;
    }
  };

  if (card) {
    const i = cards.indexOf(card);
    const before = cards[i - 1];
    // The second tap of a double tap would land on the next card, before anyone has read it.
    const tap = (value: 'known' | 'learn') => (e: MouseEvent) => {
      if (e.detail < 2) void answer(card.id, value);
    };
    return (
      <Screen room={courseId}>
        <div className={s.wrap}>
          <div className={s.top}>
            <ProgressBar value={i / cards.length} caption={`Card ${i + 1} of ${cards.length}`} label="Fast track" ticks={{ total: cards.length, current: i }} />
            <button type="button" className={s.close} onClick={() => navigate(`/course/${courseId}`)} aria-label="Leave the fast track (your place is saved)">
              <X size={24} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <div key={card.id} className={`${s.cardArea} enter`} ref={top} tabIndex={-1} role="group" aria-label={`Card ${i + 1} of ${cards.length}: ${card.title}`} data-testid="fast-track-card">
            <LessonCard
              caption={`${shortTitle(courseId)}, week ${card.week}`}
              heading={card.title}
              headingId="card-heading"
              question={
                <div className={s.ask}>
                  <h2 className="overline">{card.task ? 'Have you done something like this?' : 'Can you already do this?'}</h2>
                  <p className="body-lg">{card.outcome}.</p>
                </div>
              }
              action={
                <div className={s.answers}>
                  <Button full icon={Check} onClick={tap('known')}>
                    {card.task ? 'I’ve done this' : 'I know this'}
                  </Button>
                  <Button full variant="secondary" icon={BookOpen} onClick={tap('learn')}>
                    {card.task ? 'Give me the task' : 'Teach me this'}
                  </Button>
                  {before && (
                    <Button full variant="quiet" icon={Undo2} onClick={() => void answer(before.id, null)}>
                      Back one card
                    </Button>
                  )}
                </div>
              }
            >
              {/* A real task's recap says what the learner did, which isn't true yet. */}
              {card.task ? undefined : <p>{card.recap}</p>}
            </LessonCard>
          </div>
        </div>
      </Screen>
    );
  }

  const list = lessonsLeft(courseId, progress, track);
  const skipped = skippedLessons(progress, track);
  const known = cards.filter((l) => skipped.has(l.id)).length;
  const followOn = nextCourse(courseId, settings?.goal, coveredLessons(progress, track));
  const name = shortTitle(courseId);
  const goOn = () => {
    if (!followOn) return navigate('/learn');
    void saveSettings({ courseId: followOn });
    navigate(`/course/${followOn}`);
  };
  const start = () => {
    void saveSettings({ courseId });
    navigate(`/session?course=${courseId}`);
  };
  const first = list[0];
  return (
    <Screen
      room={courseId}
      actions={
        first ? (
          <>
            <Button full icon={Play} onClick={start}>
              {known > 0 ? 'Start my list' : first.week === 1 && first.n === 1 ? 'Start lesson 1' : 'Next lesson'}
            </Button>
            {known > 0 && followOn && (
              <Button full variant="quiet" onClick={goOn}>
                Go to {shortTitle(followOn)}
              </Button>
            )}
          </>
        ) : (
          <Button full iconAfter={ArrowRight} onClick={goOn}>
            {followOn ? 'Next course' : 'Choose a course'}
          </Button>
        )
      }
    >
      <div className={s.list} ref={top} tabIndex={-1} role="group" aria-labelledby="list-heading" data-testid="fast-track-list">
        <h1 className="display-lg" id="list-heading">
          {!first ? `You’ve covered ${name}` : known === 0 ? 'The full course suits you' : known === cards.length ? `You know all ${known}` : `You know ${known} of the ${cards.length}`}
        </h1>
        <p className="body-lg">
          {!first
            ? followOn && `Next is ${shortTitle(followOn)}.`
            : known === 0
              ? 'That’s fine. Every lesson is short, and you can stop after any of them.'
              : `We took ${known === 1 ? 'that one' : 'those'} off your list. This is what’s left of ${name}${followOn ? `, then you go on to ${shortTitle(followOn)}` : ''}.`}
        </p>
        {earned.length > 0 && <EarnedBadges badges={earned} />}
        {first && (
          <section className={`paper ${s.sheet}`} aria-labelledby="sheet-heading">
            <h2 className="heading" id="sheet-heading">
              Your list: {countLabel(list.length, 'lesson')}
            </h2>
            <ul className={s.lessons}>
              {list.map((l) => (
                <li key={l.id}>
                  <span className="body-strong">{l.title}</span>
                  <span className="caption">
                    {lessonTime(l)}
                    {l.readInFull && known > 0 && '. Everyone reads this one: it keeps you safe'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Screen>
  );
}
