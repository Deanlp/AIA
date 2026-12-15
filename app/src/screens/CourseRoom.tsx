import { useEffect, useState } from 'react';
import { ArrowLeft, Check, CircleCheck, Circle, Play } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { Cover } from '../components/Cover.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { WeeklyThemeBanner } from '../components/WeeklyThemeBanner.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate } from '../router.tsx';
import { course, courseLessons, courses, lessons as allLessons, shortTitle, weekLessons, weekProgress } from '../lib/course.ts';
import { recommendedCourses } from '../lib/recommendations.ts';
import { currentLesson, LENGTH_LABEL, LENGTH_MINUTES, BLOCKS } from '../lib/sessionPlan.ts';
import { countLabel } from '../lib/format.ts';
import type { LengthChoice, Progress } from '../lib/types.ts';
import s from './CourseRoom.module.css';

/** A course's own room, in its cover's colours. */
export function CourseRoom({ id }: { id: string }) {
  const { store, settings, saveSettings } = useApp();
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const c = course(id);

  useEffect(() => {
    void store.allProgress().then(setProgress);
  }, [store]);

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
  const doneHere = lessons.filter((l) => done.has(l.id)).length;
  const cur = currentLesson(progress.filter((p) => lessons.some((l) => l.id === p.lessonId)));
  const next = lessons.find((l) => l.id === cur?.lessonId) ?? lessons.find((l) => !done.has(l.id));
  const week = c.weeks.find((w) => w.week === (next?.week ?? c.weekCount));
  const weekStats = week ? weekProgress(c.id, week.week, done) : { done: 0, total: 0 };
  const recommendations = recommendedCourses(c.id, courses, allLessons, done);
  const preferred: LengthChoice = settings?.lengthChoice ?? 'standard';
  const needs = c.prerequisites.filter((p) => !courseLessons(p).every((l) => done.has(l.id)));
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
              {`Start · ${LENGTH_MINUTES[preferred]} min`}
            </Button>
          )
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
            <p className="overline">
              {c.level} · {countLabel(c.weekCount, 'week')} · {countLabel(c.lessonCount, 'lesson')}
            </p>
            <h1 className="display-xl">{shortTitle(c.id)}</h1>
          </div>
          <Cover courseId={c.id} width={96} />
        </div>
        <p className="subtitle">{c.title.split(':')[1]?.trim() ?? c.audience}</p>
        <hr className="rule" />
        <p className="body">{c.description}</p>
        <p className="caption">For: {c.audience}</p>
        {needs.length > 0 && (
          <p className={`body ${s.note}`}>
            Best after {needs.map(shortTitle).join(' and ')}. You can start now, but some lessons build on {needs.length > 1 ? 'those courses' : 'that course'}.
          </p>
        )}
      </div>

      {next && week && (
        <WeeklyThemeBanner title={week.theme} overline={`This week · week ${week.week}`}>
          <p className="body">{week.intro}</p>
          <ProgressBar value={weekStats.done / Math.max(weekStats.total, 1)} caption={`${weekStats.done} of ${countLabel(weekStats.total, 'lesson')} · ${doneHere} of ${c.lessonCount} in the course`} started={weekStats.done > 0} label="Week progress" />
        </WeeklyThemeBanner>
      )}

      {next && (
        <section className="stack" aria-labelledby="len-h">
          <h2 className="heading" id="len-h">
            {cur ? 'Or start a new session' : 'Pick a session length'}
          </h2>
          <p className="caption">
            Next: {next.title} · {next.minutes} min
          </p>
          <div className={s.lengths}>
            {(['quick', 'standard', 'long'] as const)
              .filter((k) => cur || k !== preferred)
              .map((k) => (
                <Button key={k} full variant="secondary" onClick={() => start(k)}>
                  {`${LENGTH_LABEL[k]} · ${LENGTH_MINUTES[k]} min · up to ${BLOCKS[k]} lessons`}
                </Button>
              ))}
          </div>
        </section>
      )}

      <section aria-labelledby="weeks-h">
        <h2 className="title" id="weeks-h">
          Weeks
        </h2>
        <ol className={s.weeks}>
          {c.weeks.map((w) => {
            const ls = weekLessons(c.id, w.week);
            const n = ls.filter((l) => done.has(l.id)).length;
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
                  <p className="caption">Badge: {w.badge.name}</p>
                  <details>
                    <summary className="caption" style={{ minHeight: 48, display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                      {countLabel(ls.length, 'lesson')}
                    </summary>
                    <ul className={s.lessons}>
                      {ls.map((l) => (
                        <li key={l.id}>
                          {done.has(l.id) ? <CircleCheck size={18} aria-label="Done" /> : <Circle size={18} aria-label="Not done" />}
                          {l.title}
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
              </li>
            );
          })}
        </ol>
      </section>

      {recommendations.length > 0 && (
        <section className="stack" aria-labelledby="recommendations-h">
          <h2 className="title" id="recommendations-h">You might enjoy next</h2>
          <p className="body">Course complete! These are suggestions, not requirements.</p>
          <ul>
            {recommendations.map((recommendation) => (
              <li key={recommendation.id}>
                <Link className="body" href={`/course/${recommendation.id}`}>{recommendation.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.elements && (
        <section className="stack" aria-labelledby="table-h">
          <h2 className="title" id="table-h">
            The elements
          </h2>
          <div className={s.table}>
            {[...new Set(c.elements.map((e) => e.row))].flatMap((row) => [
              <p key={`r-${row}`} className={`overline ${s.rowLabel}`}>
                {row}
              </p>,
              ...c.elements!.filter((e) => e.row === row).map((e) => (
                <div key={e.symbol} className={s.el} title={`${e.name} (${e.family})`}>
                  <span className={s.elSym}>{e.symbol}</span>
                  <span className={s.elName}>{e.name}</span>
                </div>
              )),
            ])}
          </div>
          {c.credit && <p className="caption">{c.credit}</p>}
        </section>
      )}
    </Screen>
  );
}
