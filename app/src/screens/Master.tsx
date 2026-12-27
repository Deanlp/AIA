import { useEffect, useState } from 'react';
import { ArrowLeft, Award, ChevronRight, Circle, CircleCheck, Play } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { StepPeople } from '../components/StepPeople.tsx';
import { useToast } from '../components/CelebrationToast.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate } from '../router.tsx';
import { badgeDef } from '../lib/badges.ts';
import { lessonMeta, shortTitle } from '../lib/course.ts';
import { isStepOpen, masterTopic, topicMinutes, topicState } from '../lib/masters.ts';
import type { Badge, Progress } from '../lib/types.ts';
import s from './Master.module.css';

/** A Master this topic: what the learner will be able to do, and its four steps. */
export function MasterScreen({ id }: { id: string }) {
  const { store } = useApp();
  const { showBadge } = useToast();
  const topic = masterTopic(id);
  const [progress, setProgress] = useState<Progress[] | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    void Promise.all([store.allProgress(), store.allBadges()]).then(([p, b]) => {
      setBadges(b);
      setProgress(p);
    });
  }, [store]);
  useEffect(() => {
    if (!topic) navigate('/learn', { replace: true });
  }, [topic]);

  if (!topic) return null;
  if (!progress) return <Screen room={topic.courseId} swap nav>{null}</Screen>;

  const state = topicState(topic, progress);
  const doneLessons = new Set(progress.filter((p) => p.status === 'done').map((p) => p.lessonId));
  const badge = badges.some((b) => b.badgeId === topic.badge.id) ? badgeDef(topic.badge.id) : undefined;
  const nextStep = state.next ? topic.steps[state.next - 1] : undefined;

  return (
    <Screen
      room={topic.courseId}
      swap
      nav
      actions={
        nextStep ? (
          <Button full icon={Play} onClick={() => navigate(`/master/${topic.id}/${state.next}`)}>
            {`${state.started ? 'Carry on' : 'Start'}: ${nextStep.title}`}
          </Button>
        ) : (
          <Button full icon={Award} onClick={() => (badge ? showBadge(badge) : navigate('/rewards'))}>
            See my badge
          </Button>
        )
      }
    >
      <div className="stack">
        <Link href={`/course/${topic.courseId}`} className={`caption ${s.back}`}>
          <ArrowLeft size={20} aria-hidden="true" /> {shortTitle(topic.courseId)}
        </Link>
        <div className={s.head}>
          <div>
            <p className="overline">Master this</p>
            <h1 className="display-xl">{topic.title}</h1>
            <p className="caption">{state.done > 0 ? `${state.done} of ${state.total} steps done` : `${state.total} steps, about ${topicMinutes(topic)} minutes in all`}</p>
          </div>
          <StepPeople done={state.done} size={104} className={s.people} />
        </div>
        <p className="body-lg">{topic.promise}</p>
      </div>

      <ol className={s.steps}>
        {topic.steps.map((step, i) => {
          const n = i + 1;
          const done = n <= state.done;
          const open = isStepOpen(state, n);
          const inner = (
            <>
              <span className={s.num} aria-hidden="true">
                {n}
              </span>
              <span className={s.text}>
                <span className="heading">
                  <span className="sr-only">Step {n}: </span>
                  {step.title}
                </span>
                <span className="body">{step.summary}</span>
                <span className="caption">{done ? 'Done. Open it again any time' : open ? `about ${step.minutes} min` : `about ${step.minutes} min, opens after step ${i}`}</span>
              </span>
              {done ? <CircleCheck size={24} aria-hidden="true" /> : open ? <ChevronRight size={24} aria-hidden="true" /> : null}
            </>
          );
          return (
            <li key={step.id}>
              {open ? (
                <Link href={`/master/${topic.id}/${n}`} className={s.step}>
                  {inner}
                </Link>
              ) : (
                <div className={s.step}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>

      {state.done === 0 && (
        <section className="stack" aria-labelledby="best-h">
          <h2 className="overline" id="best-h">
            Best after these lessons
          </h2>
          <ul className={s.best}>
            {topic.bestAfter.map((lessonId) => {
              const l = lessonMeta(lessonId);
              return (
                l && (
                  <li key={lessonId}>
                    {doneLessons.has(lessonId) ? <CircleCheck size={18} aria-label="Done" /> : <Circle size={18} aria-label="Not done" />}
                    <Link href={`/session?course=${l.courseId}&lesson=${lessonId}`}>{l.title}</Link>
                  </li>
                )
              );
            })}
          </ul>
        </section>
      )}
      <p className="caption">Do one step a day, or carry on. Each step counts as that day’s lesson.</p>
    </Screen>
  );
}
