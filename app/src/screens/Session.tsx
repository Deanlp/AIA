import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, BellOff, CircleCheck, Lightbulb, X, Check, Sparkles, Save, FastForward, BookOpen } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { ProgressNote } from '../components/ProgressNote.tsx';
import { LessonCard } from '../components/LessonCard.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { Markdown } from '../components/Markdown.tsx';
import { CopyPrompts } from '../components/CopyPrompt.tsx';
import { MasterWay } from '../components/MasterWay.tsx';
import { PaceCheck, type PaceAnswer } from '../components/PaceCheck.tsx';
import { fastTrackUrl } from '../components/FastTrackWay.tsx';
import { SwipeHint, SwipeNext } from '../components/SwipeNext.tsx';
import { ProgressInfoSheet } from '../components/SignupStubSheet.tsx';
import { signInAvailable, useProgressButtonLabel, useSignInOptions } from '../lib/account.ts';
import { useApp } from '../AppState.tsx';
import { EarnedBadges } from '../components/EarnedBadges.tsx';
import { navigate, useLocation } from '../router.tsx';
import { course, courseLessons, DEFAULT_COURSE, loadLesson, lessonMeta, lessonPosition, nextUnfinishedLesson, questionById, shortTitle, weekKeyOfQuestion, weekLessons, withKnownLessons, type Lesson, type LessonQuestion } from '../lib/course.ts';
import { lessonProblem, type LessonProblem } from '../lib/lessonProblem.ts';
import { lessonTime, TASK_MINUTES } from '../lib/format.ts';
import { BLOCKS, carryingOn, currentLesson, DEFAULT_LENGTH, isResumable, lessonRequest, nextAfter, openSession, planBlocks, resumePoint } from '../lib/sessionPlan.ts';
import { pickWarmup, reviewApplies, scheduleAnswer } from '../lib/scheduler.ts';
import { coveredLessons, skippedLessons } from '../lib/fastTrack.ts';
import { optionOrders } from '../lib/optionOrder.ts';
import { badgeDef, badgesForLesson, SHARP_MIND_RUN, type BadgeDef } from '../lib/badges.ts';
import { nextCourse } from '../lib/nextCourse.ts';
import { isOnlyThinking } from '../lib/tryIt.ts';
import { openNextLesson } from '../lib/nextLesson.ts';
import { awardHabits } from '../lib/finish.ts';
import { isMasterId, masterTopic, topicOfferedAfter } from '../lib/masters.ts';
import { progressNote } from '../lib/progressNote.ts';
import { syncBuddy } from '../lib/buddy.ts';
import { newId } from '../lib/progressStore.ts';
import { now } from '../lib/time.ts';
import { ShareApp } from '../components/ShareApp.tsx';
import type { LengthChoice, ReviewItem, Session as SessionRow } from '../lib/types.ts';
import s from './Session.module.css';

type Phase =
  | { k: 'loading' }
  | { k: 'empty' }
  | { k: 'error'; problem: LessonProblem }
  | { k: 'warmup'; i: number }
  | { k: 'recap'; screen: number }
  | { k: 'lesson'; screen: number }
  | { k: 'boundary' }
  | { k: 'wrapup' };


/** Questions answered: state of the current check (lesson or warm-up). */
interface Answer {
  selected: string | null;
  checked: boolean;
}

export function SessionScreen() {
  const { store, settings, saveSettings, award, refresh } = useApp();
  const { search } = useLocation();
  const qid = useId();

  const [phase, setPhase] = useState<Phase>({ k: 'loading' });
  const [session, setSession] = useState<SessionRow | null>(null);
  const [plan, setPlan] = useState<string[]>([]);
  const [blockIdx, setBlockIdx] = useState(0);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  /** Why "Keep going" couldn't open the next lesson. */
  const [stuck, setStuck] = useState<string | null>(null);
  const [warmup, setWarmup] = useState<ReviewItem[]>([]);
  const [answer, setAnswer] = useState<Answer>({ selected: null, checked: false });
  // One random order per question, kept while this session is open.
  const [optionsFor] = useState(() => optionOrders());
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  /** Lessons the learner said they know: left out when choosing the next one, never counted as done. */
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const [earned, setEarned] = useState<BadgeDef[]>([]);
  /** Every badge the learner has, for the note after a lesson. */
  const [badgeIds, setBadgeIds] = useState<Set<string>>(new Set());
  const [showTip, setShowTip] = useState(true);
  const [signup, setSignup] = useState(false);
  const [pace, setPace] = useState<PaceAnswer | null>(null);
  const progressLabel = useProgressButtonLabel();
  const canSignIn = signInAvailable(useSignInOptions());
  const [isFirstSession, setFirstSession] = useState(false);
  const [courseId, setCourseId] = useState<string>(DEFAULT_COURSE);
  /** Reading a finished lesson again: nothing is saved. */
  const [reread, setReread] = useState(false);
  const started = useRef(false);

  // ---------- start or resume ----------
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const at = now();
        const [sessions, progress, reviews] = await Promise.all([store.allSessions(), store.allProgress(), store.allReviews()]);
        const explicit = search.get('length') as LengthChoice | null;
        const first = search.get('first') === '1';
        const open = openSession(sessions);
        if (carryingOn(sessions, at)) setShowTip(false);
        const asked = search.get('course');
        const inProgress = currentLesson(withKnownLessons(progress));
        let cid =
          (asked && course(asked)?.id) ??
          (open && isResumable(open, at) ? course(open.courseId)?.id : undefined) ??
          (inProgress ? lessonMeta(inProgress.lessonId)?.courseId : undefined) ??
          course(settings?.courseId)?.id ??
          DEFAULT_COURSE;
        if (!asked && !(open && isResumable(open, at))) {
          // A finished course hands over to the next one.
          const doneSet = coveredLessons(progress, settings?.fastTrack);
          if (!nextUnfinishedLesson(cid, doneSet)) cid = nextCourse(cid, settings?.goal, doneSet) ?? cid;
        }
        setCourseId(cid);
        const readyIds = courseLessons(cid).map((l) => l.id);
        const courseProgress = progress.filter((p) => readyIds.includes(p.lessonId));
        const doneAlready = new Set(progress.filter((p) => p.status === 'done').map((p) => p.lessonId));
        setCompletedIds(doneAlready);
        const skipped = skippedLessons(progress, settings?.fastTrack);
        const covered = coveredLessons(progress, settings?.fastTrack);
        setSkippedIds(skipped);
        const request = lessonRequest(search.get('lesson'), readyIds, doneAlready);
        if (request.kind === 'unknown') {
          navigate(`/course/${cid}`, { replace: true });
          return;
        }
        if (request.kind === 'reread') {
          const l = await loadLesson(request.lessonId);
          setReread(true);
          setPlan([l.id]);
          setLesson(l);
          setShowTip(false);
          setPhase({ k: 'lesson', screen: 0 });
          return;
        }
        const single = request.kind === 'single' ? request.lessonId : undefined;
        let row: SessionRow;
        let resuming = false;

        if (!single && open && isResumable(open, at) && !explicit && !first && (open.courseId ?? DEFAULT_COURSE) === cid) {
          row = { ...open, resumedAt: open.resumedAt ?? at, lastActiveAt: at };
          resuming = true;
        } else {
          // Opening one lesson from the list leaves a session that's still open where it was.
          if (open && !(single && isResumable(open, at))) {
            await store.updateSession(open.id, { ended: 'interrupted', endedAt: open.lastActiveAt ?? open.startedAt });
          }
          const length: LengthChoice = explicit ?? settings?.lengthChoice ?? DEFAULT_LENGTH;
          row = {
            id: newId(),
            learnerId: store.learnerId,
            startedAt: at,
            lastActiveAt: at,
            lengthChoice: length,
            courseId: cid,
            blocksDone: 0,
            blocksPlanned: first || single ? 1 : BLOCKS[length],
          };
        }
        await store.saveSession(row);
        setSession(row);
        // The fast track's cards are saved as a session with no lessons planned. The first lesson comes after them.
        setFirstSession(sessions.filter((x) => x.id !== row.id && x.blocksPlanned !== 0).length === 0);

        const remaining = (row.blocksPlanned ?? BLOCKS[row.lengthChoice]) - row.blocksDone;
        const lessons = single ? [single] : planBlocks(readyIds.filter((id) => !skipped.has(id)), courseProgress, Math.max(remaining, 0));
        setPlan(lessons);
        if (lessons.length === 0) {
          if (row.blocksDone > 0) {
            await store.updateSession(row.id, { ended: 'finished', endedAt: at });
            setPhase({ k: 'wrapup' });
          } else {
            await store.updateSession(row.id, { ended: 'finished', endedAt: at });
            setPhase({ k: 'empty' });
          }
          return;
        }

        const firstLesson = lessons[0]!;
        const rp = resumePoint(progress.find((p) => p.lessonId === firstLesson), at);
        const midLesson = rp.showRecap && rp.screen > 0;

        // Warm-up: never in the very first session, never when nothing is due, and not when
        // we're reopening the exact screen of an interrupted lesson.
        const priorSessions = sessions.filter((x) => x.id !== row.id).length;
        const applies = reviews.filter((r) => {
          const q = questionById(r.questionId);
          return q && reviewApplies(r, q.lessonId, covered);
        });
        const items = !single && !resuming && !midLesson && priorSessions > 0 ? pickWarmup(applies, at, weekKeyOfQuestion) : [];
        const l = await loadLesson(firstLesson);
        setLesson(l);
        if (items.length > 0) {
          setWarmup(items);
          setPhase({ k: 'warmup', i: 0 });
        } else if (midLesson) {
          setPhase({ k: 'recap', screen: Math.min(rp.screen, l.screenCount - 1) });
        } else {
          await store.saveProgress({ lessonId: l.id, lastScreen: rp.screen, status: 'in_progress', updatedAt: at });
          setPhase({ k: 'lesson', screen: rp.screen });
        }
      } catch (e) {
        setPhase({ k: 'error', problem: lessonProblem((e as Error).message, navigator.onLine) });
      }
    })();
  }, [store, settings, search]);

  // ---------- save after every screen ----------
  const sessionRef = useRef<SessionRow | null>(null);
  sessionRef.current = session;
  const saveScreen = useCallback(
    async (lessonId: string, screen: number) => {
      if (reread) return;
      const at = now();
      await store.saveProgress({ lessonId, lastScreen: screen, status: 'in_progress', updatedAt: at });
      const sid = sessionRef.current?.id;
      if (sid) await store.updateSession(sid, { lastActiveAt: at });
    },
    [store, reread],
  );

  const resetAnswer = () => setAnswer({ selected: null, checked: false });

  const goScreen = (screen: number, lessonId = lesson?.id) => {
    resetAnswer();
    setShowTip(false);
    if (lessonId) void saveScreen(lessonId, screen);
    setPhase({ k: 'lesson', screen });
  };

  const recordAnswer = async (q: LessonQuestion, correct: boolean) => {
    if (reread) return;
    const saved = await store.getReview(q.id);
    // Answered in its lesson for the first time, although it was planned for the quick review: start as after any lesson.
    const existing = phase.k === 'lesson' && saved?.lastResult === null ? undefined : saved;
    await store.saveReview(scheduleAnswer(existing, store.learnerId, q.id, correct ? 'correct' : 'wrong', now()));
    // Sharp mind: answers right in a row, across lesson checks and quick reviews.
    const run = correct ? ((await store.getSettings())?.answerRun ?? 0) + 1 : 0;
    await store.saveSettings({ answerRun: run });
    if (run >= SHARP_MIND_RUN) await award(['sharp-mind'], true);
  };

  const loadBadges = useCallback(async () => setBadgeIds(new Set((await store.allBadges()).map((b) => b.badgeId))), [store]);

  const endSession = useCallback(
    async (how: 'finished' | 'stopped_at_boundary', fresh: BadgeDef[]) => {
      if (!session) return;
      const at = now();
      await store.updateSession(session.id, { ended: how, endedAt: at, lastActiveAt: at });
      setEarned([...fresh, ...(await awardHabits(store, at))]);
      await loadBadges();
      setPhase({ k: 'wrapup' });
      // Let a buddy see today's learning. Works offline too: it simply tries again next time.
      void syncBuddy(store);
    },
    [session, store, loadBadges],
  );

  const finishBlock = async (triedIt: boolean) => {
    if (reread) {
      navigate(`/course/${courseId}`);
      return;
    }
    if (!lesson || !session) return;
    const at = now();
    const before = await store.allProgress();
    const doneIds = new Set(before.filter((p) => p.status === 'done' && !isMasterId(p.lessonId)).map((p) => p.lessonId));
    const firstEver = doneIds.size === 0;
    await store.saveProgress({ lessonId: lesson.id, lastScreen: lesson.screenCount, status: 'done', updatedAt: at });
    const weekIds = weekLessons(lesson.courseId, lesson.week).map((l) => l.id);
    const ids = [...badgesForLesson(lesson.id, doneIds, weekIds, lesson.courseId, lesson.week, firstEver), ...(triedIt && !isOnlyThinking(lesson.tryIt ?? '') ? ['quest-first-prompt'] : [])];
    const fresh: BadgeDef[] = [];
    for (const id of ids) {
      const def = badgeDef(id);
      if (def && (await store.addBadge(id, at))) fresh.push(def);
    }
    const allEarned = [...earned, ...fresh];
    setEarned(allEarned);
    await loadBadges();
    const blocksDone = session.blocksDone + 1;
    const nextSession = { ...session, blocksDone, lastActiveAt: at };
    setSession(nextSession);
    await store.updateSession(session.id, { blocksDone, lastActiveAt: at });
    setDoneIds((d) => [...d, lesson.id]);
    setCompletedIds((d) => new Set([...d, lesson.id]));
    resetAnswer();
    const nextIdx = blockIdx + 1;
    if (nextIdx < plan.length) {
      setPhase({ k: 'boundary' });
    } else {
      await endSession('finished', allEarned);
    }
  };

  const keepGoing = async () => {
    setStuck(null);
    const next = await openNextLesson(plan, blockIdx, loadLesson, () => navigator.onLine);
    if (!next) return;
    if (next.kind === 'stuck') {
      setStuck(next.message);
      return;
    }
    setBlockIdx(next.index);
    setLesson(next.lesson);
    goScreen(0, next.lesson.id);
  };

  // ---------- render ----------
  const leave = async () => {
    const at = now();
    // Closing the page after a finished lesson is the same as "Stop here".
    if (session) await store.updateSession(session.id, { ended: phase.k === 'boundary' ? 'stopped_at_boundary' : 'interrupted', endedAt: at });
    if (doneIds.length > 0) {
      // The day counts, so its badges and a buddy's view of it do too.
      await awardHabits(store, at);
      await refresh();
      void syncBuddy(store);
    }
    navigate(`/course/${courseId}`);
  };

  const closeButton = (
    <button type="button" className={s.close} onClick={() => void leave()} aria-label={reread ? 'Close the lesson' : 'Leave the session (your place is saved)'}>
      <X size={24} strokeWidth={2} aria-hidden="true" />
    </button>
  );

  const header = (caption: string, value: number, ticks?: { total: number; current: number }) => (
    <div className={s.top}>
      <ProgressBar value={value} caption={caption} label="Session progress" ticks={ticks} />
      {closeButton}
    </div>
  );

  const tip = showTip && (phase.k === 'warmup' || phase.k === 'lesson' || phase.k === 'recap') && (
    <div className={`paper ${s.tip}`} role="note">
      <BellOff size={24} strokeWidth={2} aria-hidden="true" />
      <p className="body">Mute message notifications for 15 minutes? Most interruptions come from message alerts.</p>
      <button type="button" className={s.tipClose} onClick={() => setShowTip(false)} aria-label="Dismiss tip">
        <X size={24} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );

  if (phase.k === 'loading') {
    return (
      <Screen room={courseId}>
        <p className="body" role="status">
          Opening your session…
        </p>
      </Screen>
    );
  }

  if (phase.k === 'error') {
    const { title, body, retry } = phase.problem;
    return (
      <Screen
        room={courseId}
        actions={
          <>
            {/* A reload also picks up an update that has arrived since this page opened. */}
            {retry && <Button full onClick={() => window.location.reload()}>Try again</Button>}
            <Button full variant={retry ? 'quiet' : 'primary'} onClick={() => navigate('/learn')}>Back to my shelf</Button>
          </>
        }
      >
        <h1 className="title">{title}</h1>
        <p className="body-lg">{body}</p>
      </Screen>
    );
  }

  if (phase.k === 'empty') {
    const following = nextCourse(courseId, settings?.goal, new Set([...completedIds, ...skippedIds]));
    const openNext = () => {
      if (!following) return navigate('/rewards');
      void saveSettings({ courseId: following });
      navigate(`/course/${following}`);
    };
    return (
      <Screen
        room={courseId}
        actions={
          <Button full onClick={openNext}>
            {following ? `Open ${shortTitle(following)}` : 'See my badges'}
          </Button>
        }
      >
        <h1 className="display-lg">{following ? `You’ve finished ${shortTitle(courseId)}` : 'You’ve finished every course'}</h1>
        <p className="body-lg">{following ? `Next is ${shortTitle(following)}.` : 'Open any lesson again to go over it.'}</p>
      </Screen>
    );
  }

  // Session progress: one unit per warm-up question plus one per lesson screen.
  const unitsPerLesson = plan.map((id) => lessonMeta(id)?.screenCount ?? 1);
  const totalUnits = warmup.length + unitsPerLesson.reduce((a, b) => a + b, 0);
  const doneUnitsBefore = warmup.length + unitsPerLesson.slice(0, blockIdx).reduce((a, b) => a + b, 0);

  if (phase.k === 'warmup') {
    const item = warmup[phase.i];
    const q = item ? questionById(item.questionId) : undefined;
    const answered = phase.i + (answer.checked ? 1 : 0);
    const startLesson = async () => {
      const p = await store.getProgress(plan[0]!);
      const rp = resumePoint(p, now());
      setShowTip(false);
      // The bar counts only answered questions, so a skip doesn't look like progress.
      setWarmup(warmup.slice(0, answered));
      if (rp.showRecap && rp.screen > 0) setPhase({ k: 'recap', screen: rp.screen });
      else goScreen(rp.screen, plan[0]);
    };
    const next = async () => {
      if (phase.i + 1 < warmup.length) {
        resetAnswer();
        setShowTip(false);
        setPhase({ k: 'warmup', i: phase.i + 1 });
      } else await startLesson();
    };
    if (!q) {
      void next();
      return null;
    }
    const correct = answer.selected === q.correct;
    // Planned for a lesson they skipped, and never answered before.
    const skippedLesson = item?.lastResult === null ? lessonMeta(q.lessonId) : undefined;
    return (
      <Screen room={courseId}>
        <div className={s.wrap}>
          {header(`Warm-up: ${phase.i + 1} of ${warmup.length}`, answered / totalUnits)}
          {tip}
          <div className={s.cardArea}>
            <LessonCard
              caption={skippedLesson ? `You said you know “${skippedLesson.title}”` : `Warm-up from ${masterTopic(q.topicId)?.title ?? `week ${q.week}`}`}
              heading="Quick review"
              question={
                <>
                  <p className="body-lg" id={qid}>
                    {q.question}
                  </p>
                  <QuizOptionGroup
                    labelledBy={qid}
                    value={answer.selected}
                    onChange={(k) => setAnswer({ selected: k, checked: false })}
                    answered={answer.checked}
                    correctKey={q.correct}
                    options={optionsFor(q).map((o) => ({ key: o.key, letter: o.letter, label: o.text, why: q.why[o.key] }))}
                  />
                  {answer.checked && (
                    <p className={`body ${s.feedback} ${correct ? s.good : s.soft}`} role="status">
                      {correct ? <CircleCheck size={24} aria-hidden="true" /> : <Lightbulb size={24} aria-hidden="true" />}
                      {correct ? "You remembered. We'll ask again in a few days." : `No stress. We'll bring this one back tomorrow.${skippedLesson ? ` The lesson takes ${skippedLesson.minutes} minutes if you want it.` : ''}`}
                    </p>
                  )}
                </>
              }
              action={
                <>
                  {answer.checked ? (
                    <Button full iconAfter={ArrowRight} onClick={() => void next()}>
                      Next
                    </Button>
                  ) : (
                    <Button
                      full
                      icon={Check}
                      disabled={!answer.selected}
                      onClick={async () => {
                        const right = answer.selected === q.correct;
                        setAnswer((a) => ({ ...a, checked: true }));
                        await recordAnswer(q, right);
                      }}
                    >
                      Check answer
                    </Button>
                  )}
                  {answer.checked && !correct && skippedLesson && (
                    <Button variant="secondary" full icon={BookOpen} onClick={() => navigate(`/session?course=${skippedLesson.courseId}&lesson=${skippedLesson.id}`)}>
                      Read the lesson
                    </Button>
                  )}
                  {/* Skipping saves nothing, so unanswered questions stay due and come back in the next new session. */}
                  {answered < warmup.length && (
                    <Button variant="quiet" full onClick={() => void startLesson()}>
                      Skip review
                    </Button>
                  )}
                </>
              }
            />
          </div>
        </div>
      </Screen>
    );
  }

  // A resumed session can already have completed all its planned blocks.
  // Its wrap-up still works without inventing a last lesson or week.
  if (!lesson && phase.k !== 'wrapup') return null;
  const track = settings?.fastTrack;
  const note = lesson && progressNote(lesson, { doneIds: completedIds, badgeIds, skippedIds, trackCourseId: track?.finishedAt ? track.courseId : undefined });
  const position = lesson ? lessonPosition(lesson) : '';
  const caption = lesson ? `${position}, ${shortTitle(lesson.courseId)}, ${lessonTime(lesson)}` : '';

  if (phase.k === 'recap' && lesson) {
    const carryOn = () => goScreen(phase.screen);
    return (
      <Screen room={courseId}>
        <div className={s.wrap}>
          {header(`${position}, screen ${phase.screen + 1} of ${lesson.screenCount}`, (doneUnitsBefore + phase.screen) / totalUnits, { total: lesson.screenCount, current: phase.screen })}
          {tip}
          <SwipeNext key="recap" className={s.cardArea} onNext={carryOn}>
            <LessonCard
              caption={caption}
              heading="Welcome back"
              action={
                <Button full iconAfter={ArrowRight} onClick={carryOn}>
                  Carry on
                </Button>
              }
            >
              {/* Not the lesson's takeaway: they haven't got to it yet, and it can give away the answer. */}
              <p className="body-lg" data-testid="resume-recap">
                You stopped on screen {phase.screen + 1} of {lesson.screenCount} in “{lesson.title}”.
              </p>
            </LessonCard>
          </SwipeNext>
        </div>
      </Screen>
    );
  }

  if (phase.k === 'lesson' && lesson) {
    const textCount = lesson.screens.length;
    const screen = phase.screen;
    const sessionValue = (doneUnitsBefore + screen) / totalUnits;
    const sessionCaption = `${position}, screen ${screen + 1} of ${lesson.screenCount}`;
    let card;
    /** What a swipe does here: the same as the one button that moves on. Unset where the learner has to choose or answer first. */
    let onSwipe: (() => void) | undefined;
    if (screen < textCount) {
      const sc = lesson.screens[screen]!;
      const next = () => goScreen(screen + 1);
      onSwipe = next;
      card = (
        <LessonCard
          caption={lesson.task && sc.kind === 'teach' ? `Real task, step ${screen} of ${textCount - 1}` : caption}
          heading={lesson.title}
          headingId="lesson-heading"
          action={
            <>
              <Button full iconAfter={ArrowRight} onClick={next}>
                {sc.kind === 'hook' ? "Let's go" : 'Next'}
              </Button>
              {screen === 0 && <SwipeHint />}
            </>
          }
        >
          <div data-testid="screen" data-screen={screen}>
            <Markdown text={sc.body} />
            <CopyPrompts key={sc.body} text={sc.body} />
          </div>
        </LessonCard>
      );
    } else if (screen === textCount && lesson.question) {
      const q = lesson.question;
      const correct = answer.selected === q.correct;
      const next = () => (lesson.tryIt ? goScreen(screen + 1) : void finishBlock(false));
      // Re-reading without a "Try it" ends with "Back to the course", and a swipe never leaves the lesson.
      if (answer.checked && (lesson.tryIt || !reread)) onSwipe = next;
      card = (
        <LessonCard
          caption={caption}
          heading={lesson.title}
          headingId="lesson-heading"
          question={
            <>
              <p className="overline">Check</p>
              <p className="body-lg" id={qid} data-testid="screen" data-screen={screen}>
                {q.question}
              </p>
              <QuizOptionGroup
                labelledBy={qid}
                value={answer.selected}
                onChange={(k) => setAnswer({ selected: k, checked: false })}
                answered={answer.checked}
                correctKey={q.correct}
                options={optionsFor(q).map((o) => ({ key: o.key, letter: o.letter, label: o.text, why: q.why[o.key] }))}
              />
              {answer.checked && (
                <p className={`body ${s.feedback} ${correct ? s.good : s.soft}`} role="status">
                  {correct ? <CircleCheck size={24} aria-hidden="true" /> : <Lightbulb size={24} aria-hidden="true" />}
                  {correct ? `Nice. ${lesson.recap}` : `The answer is ${optionsFor(q).find((o) => o.key === q.correct)?.letter ?? q.correct}. ${lesson.recap}`}
                </p>
              )}
            </>
          }
          action={
            answer.checked ? (
              <Button full iconAfter={ArrowRight} onClick={next}>
                {lesson.tryIt ? 'Next' : reread ? 'Back to the course' : 'Finish lesson'}
              </Button>
            ) : (
              <Button
                full
                icon={Check}
                disabled={!answer.selected}
                onClick={async () => {
                  setAnswer((a) => ({ ...a, checked: true }));
                  await recordAnswer(q, answer.selected === q.correct);
                }}
              >
                Check answer
              </Button>
            )
          }
        />
      );
    } else {
      card = (
        <LessonCard
          caption={lesson.task ? `Real task, about ${TASK_MINUTES} minutes` : 'Optional, a few minutes'}
          heading={lesson.task ? 'Do it now' : 'Try it now'}
          headingId="lesson-heading"
          action={
            reread ? (
              <Button full onClick={() => void finishBlock(false)}>
                Back to the course
              </Button>
            ) : (
              <>
                <Button full icon={Sparkles} onClick={() => void finishBlock(true)}>
                  {lesson.task ? 'I did it' : 'I tried it'}
                </Button>
                <Button variant="quiet" full onClick={() => void finishBlock(false)}>
                  {lesson.task ? "I'll do it later" : 'Skip for now'}
                </Button>
              </>
            )
          }
        >
          <div data-testid="screen" data-screen={screen}>
            <Markdown text={lesson.tryIt ?? ''} />
            <CopyPrompts text={lesson.tryIt ?? ''} />
          </div>
        </LessonCard>
      );
    }
    return (
      <Screen room={courseId}>
        <div className={s.wrap}>
          {header(sessionCaption, sessionValue, { total: lesson.screenCount, current: screen })}
          {tip}
          <SwipeNext className={`${s.cardArea} enter`} key={`${lesson.id}-${screen}`} onNext={onSwipe}>
            {card}
          </SwipeNext>
        </div>
      </Screen>
    );
  }

  if (phase.k === 'boundary' && lesson) {
    const nextId = plan[blockIdx + 1];
    const nextMeta = nextId ? lessonMeta(nextId) : undefined;
    return (
      <Screen
        room={courseId}
        actions={
          <>
            {stuck && (
              <p className={`paper body ${s.feedback}`} role="alert">
                {stuck}
              </p>
            )}
            <Button full iconAfter={ArrowRight} onClick={() => void keepGoing()}>
              {stuck ? 'Try again' : 'Keep going'}
            </Button>
            <Button variant="quiet" full onClick={() => void endSession('stopped_at_boundary', earned)}>
              Stop here
            </Button>
          </>
        }
      >
        <div className={`${s.top} ${s.topPlain}`}>
          <p className="overline">Lesson done</p>
          {closeButton}
        </div>
        {/* A swipe works once per key, so each failed try gets a new one. */}
        <SwipeNext key={stuck ? 'stuck' : 'boundary'} className={s.cardArea} onNext={() => void keepGoing()}>
          <div className={s.center}>
            <h1 className="display-lg">{lesson.title}</h1>
            <p className={`body-lg ${s.feedback} ${s.good}`}>
              <CircleCheck size={24} aria-hidden="true" />
              {lesson.recap}
            </p>
            {note && <ProgressNote note={note} />}
            {nextMeta && (
              <div className={s.next}>
                <p className="caption">Up next: {lessonTime(nextMeta)}</p>
                <p className="heading">{nextMeta.title}</p>
              </div>
            )}
            <p className="caption">Stopping now still counts as a finished session.</p>
          </div>
        </SwipeNext>
      </Screen>
    );
  }

  // ---------- wrap-up ----------
  const recaps = doneIds.slice(-2).map((id) => lessonMeta(id)?.recap).filter(Boolean) as string[];
  const covered = new Set([...completedIds, ...skippedIds]);
  const nextId = nextAfter(courseLessons(courseId).map((l) => l.id), covered, lesson?.id);
  // A finished course carries on in the next one that has lessons left.
  const followOn = nextId ? undefined : nextCourse(courseId, settings?.goal, covered);
  const nextUp = nextId ? lessonMeta(nextId) : followOn ? nextUnfinishedLesson(followOn, covered) : undefined;
  const newCourse = nextUp && nextUp.courseId !== courseId;
  const carryOn = () => {
    if (!nextUp) {
      navigate('/learn');
      return;
    }
    if (newCourse) void saveSettings({ courseId: nextUp.courseId });
    // This session is already saved. The next one takes its place in the history, so Back doesn't reopen it.
    navigate(`/session?course=${nextUp.courseId}&lesson=${nextUp.id}`, { replace: true });
  };
  const weekDone = earned.find((b) => b.kind === 'week');
  const offered = topicOfferedAfter(doneIds);
  const tooEasy = pace === 'easy';
  // Only where it can save something: without sign-in it would only warn, and Me says that.
  const showProgressInfo = isFirstSession && !tooEasy && canSignIn;
  return (
    <>
      <Screen
        room={courseId}
        actions={
          <>
            {tooEasy && (
              <Button full icon={FastForward} onClick={() => navigate(fastTrackUrl(courseId))}>
                Take the fast track
              </Button>
            )}
            <Button full variant={tooEasy ? 'secondary' : 'primary'} iconAfter={ArrowRight} onClick={carryOn}>
              {!nextUp ? 'Choose a course' : newCourse ? 'Next course' : 'Next lesson'}
            </Button>
            {showProgressInfo && (
              <Button variant="secondary" full icon={Save} onClick={() => setSignup(true)}>
                {progressLabel}
              </Button>
            )}
            <Button variant="quiet" full onClick={() => navigate(`/course/${courseId}`)}>
              Done for now
            </Button>
          </>
        }
      >
        <div className={s.center}>
          <h1 className="display-lg">{settings?.firstName ? `Well done, ${settings.firstName}` : 'Well done'}</h1>
          <p className="overline">Session done</p>
          {note && <ProgressNote note={note} />}
          {earned.length > 0 && <EarnedBadges badges={earned} />}
          {recaps.length > 0 && (
            <div className={`paper ${s.recapBox}`}>
              {recaps.map((r, i) => (
                <p key={i} className="body-lg">
                  {r}
                </p>
              ))}
            </div>
          )}
          {nextUp && (
            <div className={s.next}>
              <p className="caption">{newCourse ? `Next course: ${shortTitle(nextUp.courseId)}` : `Up next: ${lessonTime(nextUp)}`}</p>
              <p className="heading">{nextUp.title}</p>
            </div>
          )}
          <PaceCheck courseId={courseId} value={pace} onChange={setPace} />
          {weekDone && <ShareApp />}
          {offered && <MasterWay topic={offered} onlyNew intro="Or go deeper on what you’ve just finished:" />}
        </div>
      </Screen>
      {signup && (
        <ProgressInfoSheet onClose={() => setSignup(false)} />
      )}
    </>
  );
}
