import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, CircleCheck, Circle, FastForward, Play } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { Cover } from '../components/Cover.tsx';
import { FastTrackWay } from '../components/FastTrackWay.tsx';
import { MasterWay } from '../components/MasterWay.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { WeeklyThemeBanner } from '../components/WeeklyThemeBanner.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate, useLocation } from '../router.tsx';
import { course, courseLessons, shortTitle, weekLessons, weekProgress } from '../lib/course.ts';
import { currentLesson, DEFAULT_LENGTH, LENGTH_LABEL, LENGTH_MINUTES, BLOCKS } from '../lib/sessionPlan.ts';
import { coveredLessons, fastTrackState, skippedLessons } from '../lib/fastTrack.ts';
import { countLabel, lessonTime } from '../lib/format.ts';
import { topicsForWeek } from '../lib/masters.ts';
import { nextCourse } from '../lib/nextCourse.ts';
import { lessonInCourseUrl, recapUrl } from '../lib/recap.ts';
import type { LengthChoice, Progress } from '../lib/types.ts';
import s from './CourseRoom.module.css';

/** A course's own room, in its cover's colours. */
export function CourseRoom({ id }: { id: string }) {
  const { store, settings, saveSettings } = useApp();
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const c = course(id);
  // Coming back from a recap: open that lesson's week again, at that lesson.
  const { search } = useLocation();
  const [backTo] = useState(() => c && courseLessons(c.id).find((l) => l.id === search.get('lesson')));
  const backLink = useRef<HTMLLIElement>(null);

  useEffect(() => {
    void store.allProgress().then(setProgress);
  }, [store]);

  useEffect(() => {
    if (!progress || !backLink.current) return;
    backLink.current.scrollIntoView({ block: 'center' });
    backLink.current.querySelector('a')?.focus({ preventScroll: true });
  }, [progress]);

  if (!c) {
    return (
      <Screen actions={<Button full onClick={() => navigate('/learn')}>Back to my shelf</Button>}>
        <h1 className="display-lg">Course not found</h1>
      </Screen>
    );
  }
  if (!progress) return <Screen room={c.id} nav>{null}</Screen>;

  const lessons = courseLessons(c.id);
  const done = new Set(progress.filter((p) => p.status === 'done').map((p) => p.lessonId));
  // For what comes next, a lesson the learner said they know is out of the way too. Counts use `done`.
  const skipped = skippedLessons(progress, settings?.fastTrack);
  const covered = coveredLessons(progress, settings?.fastTrack);
  const doneHere = lessons.filter((l) => done.has(l.id)).length;
  const cur = currentLesson(progress.filter((p) => lessons.some((l) => l.id === p.lessonId)));
  const next = lessons.find((l) => l.id === cur?.lessonId) ?? lessons.find((l) => !covered.has(l.id));
  const week = c.weeks.find((w) => w.week === (next?.week ?? c.weekCount));
  const weekStats = week ? weekProgress(c.id, week.week, done) : { done: 0, total: 0 };
  const preferred: LengthChoice = settings?.lengthChoice ?? DEFAULT_LENGTH;
  const needs = c.prerequisites.filter((p) => !courseLessons(p).every((l) => covered.has(l.id)));
  // Nothing left here: the page leads on to the next course.
  const followOn = next ? undefined : nextCourse(c.id, settings?.goal, covered);
  // Someone who has never used AI needs lesson 1 first, not a way to skip lessons.
  const trackLater = settings?.comfort === 'new' && fastTrackState(c.id, progress, settings.fastTrack) === 'offer';
  const start = (k?: LengthChoice) => {
    void saveSettings({ courseId: c.id, ...(k ? { lengthChoice: k } : {}) });
    navigate(`/session?course=${c.id}${k ? `&length=${k}` : ''}`);
  };

  return (
    <Screen
      room={c.id}
      nav
      actions={
        next ? (
          cur ? (
            <Button full icon={Play} onClick={() => start()}>
              Continue
            </Button>
          ) : (
            <Button full icon={Play} onClick={() => start(preferred)}>
              {`Start · about ${LENGTH_MINUTES[preferred]} min`}
            </Button>
          )
        ) : followOn ? (
          <Button
            full
            icon={Play}
            onClick={() => {
              void saveSettings({ courseId: followOn });
              navigate(`/course/${followOn}`);
            }}
          >
            {`Open ${shortTitle(followOn)}`}
          </Button>
        ) : (
          <Button full onClick={() => navigate('/rewards')}>
            See my badges
          </Button>
        )
      }
    >
      <Link href="/learn" className="caption" aria-label="Back to my shelf" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 48, color: 'var(--ink)' }}>
        <ArrowLeft size={20} aria-hidden="true" /> My shelf
      </Link>

      <div className="stack">
        <div className={s.head}>
          <div>
            <h1 className="display-xl">{shortTitle(c.id)}</h1>
            <p className="caption">
              {c.level}, {countLabel(c.lessonCount, 'short lesson')}
            </p>
          </div>
          <Cover courseId={c.id} width={96} />
        </div>
        <p className="subtitle">{c.title.split(':')[1]?.trim() ?? c.audience}</p>
        <hr className="rule" />
        <p className="body">{c.description}</p>
        {c.title.split(':')[1]?.trim() && <p className="caption">For: {c.audience}</p>}
        {needs.length > 0 && (
          <p className={`body ${s.note}`}>
            Best after {needs.map(shortTitle).join(' and ')}. You can start now, but some lessons build on {needs.length > 1 ? 'those courses' : 'that course'}.
          </p>
        )}
      </div>

      {!trackLater && <FastTrackWay courseId={c.id} progress={progress} />}

      {next && week && (
        <WeeklyThemeBanner title={week.theme} overline={`This week: week ${week.week}`}>
          <p className="body">{week.intro}</p>
          <ProgressBar value={weekStats.done / Math.max(weekStats.total, 1)} caption={`${weekStats.done} of ${countLabel(weekStats.total, 'lesson')}, ${doneHere} of ${c.lessonCount} in the course`} started={weekStats.done > 0} label="Week progress" />
        </WeeklyThemeBanner>
      )}

      {next && (
        <section className="stack" aria-labelledby="len-h">
          <h2 className="heading" id="len-h">
            {cur ? 'Or start a new session' : 'Pick a session length'}
          </h2>
          <p className="caption">
            Next: {next.title}, {lessonTime(next)}
          </p>
          <div className={s.lengths}>
            {(['quick', 'standard', 'long'] as const)
              .filter((k) => cur || k !== preferred)
              .map((k) => (
                <Button key={k} full variant="secondary" onClick={() => start(k)}>
                  {`${LENGTH_LABEL[k]}: about ${LENGTH_MINUTES[k]} min, ${countLabel(BLOCKS[k], 'lesson')}`}
                </Button>
              ))}
          </div>
        </section>
      )}

      {trackLater && <FastTrackWay courseId={c.id} progress={progress} />}

      <section aria-labelledby="weeks-h">
        <h2 className="title" id="weeks-h">
          Weeks
        </h2>
        <ol className={s.weeks}>
          {c.weeks.map((w) => {
            const ls = weekLessons(c.id, w.week);
            const n = ls.filter((l) => done.has(l.id)).length;
            const toEarn = ls.filter((l) => skipped.has(l.id)).length;
            return (
              <li key={w.week} className={s.week}>
                <span className={s.num} aria-hidden="true">
                  {w.week}
                </span>
                <div>
                  <p className="heading">
                    <span className="sr-only">Week {w.week}: </span>
                    {w.theme}
                  </p>
                  <p className="caption">
                    Badge: {w.badge.name}
                    {toEarn > 0 && `. Finish the ${toEarn === 1 ? 'one' : toEarn} you skipped to earn it`}
                  </p>
                  <details open={backTo?.week === w.week || undefined}>
                    <summary className={`caption ${s.toggle}`}>
                      See or open the {countLabel(ls.length, 'lesson')}
                      <ChevronDown size={18} aria-hidden="true" className={s.chev} />
                    </summary>
                    <ul className={s.lessons}>
                      {ls.map((l) => (
                        <li key={l.id} ref={l.id === backTo?.id ? backLink : undefined}>
                          {done.has(l.id) ? (
                            <CircleCheck size={18} aria-label="Done" />
                          ) : skipped.has(l.id) ? (
                            <FastForward size={18} aria-label="Skipped" />
                          ) : (
                            <Circle size={18} aria-label="Not done" />
                          )}
                          {done.has(l.id) ? (
                            // The phone's Back button should come back to this lesson too, so its place goes in the history first.
                            <Link href={recapUrl(l)} onClick={() => history.replaceState(null, '', lessonInCourseUrl(l))}>
                              <span className={s.lessonName}>{l.title}</span> <span className={s.recap}>Recap</span>
                            </Link>
                          ) : (
                            <Link href={`/session?course=${c.id}&lesson=${l.id}`}>
                              <span className={s.lessonName}>{l.title}</span>
                              {skipped.has(l.id) && <span className={s.recap}>You know this</span>}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
                <span className={s.status}>
                  {n === ls.length ? (
                    <>
                      <Check size={18} aria-hidden="true" /> Done
                    </>
                  ) : (
                    `${n}/${ls.length}`
                  )}
                </span>
                {topicsForWeek(c.id, w.week).map((t) => (
                  <div key={t.id} className={s.deeper}>
                    <MasterWay topic={t} />
                  </div>
                ))}
              </li>
            );
          })}
        </ol>
      </section>
    </Screen>
  );
}
