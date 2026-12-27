import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, CircleCheck, Copy, Lightbulb, X } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { EarnedBadges } from '../components/EarnedBadges.tsx';
import { LessonCard } from '../components/LessonCard.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { StepPeople } from '../components/StepPeople.tsx';
import { SwipeNext } from '../components/SwipeNext.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import type { BadgeDef } from '../lib/badges.ts';
import { syncBuddy } from '../lib/buddy.ts';
import { finishStep, recordFinalAnswer, saveJob, savedJob } from '../lib/masterProgress.ts';
import { isStepOpen, masterTopic, resumeFrame, stepFrames, topicState, type Frame, type LessonQuestion, type MasterStep, type MasterTopic } from '../lib/masters.ts';
import { optionOrders } from '../lib/optionOrder.ts';
import { now } from '../lib/time.ts';
import s from './MasterStep.module.css';

/** Opens one step, or sends the learner to the topic page when it isn't open yet. */
export function MasterStepScreen({ id, n }: { id: string; n: number }) {
  const { store } = useApp();
  const topic = masterTopic(id);
  const step = topic?.steps[n - 1];
  const [start, setStart] = useState<{ frame: number; again: boolean } | null>(null);

  useEffect(() => {
    void (async () => {
      const progress = await store.allProgress();
      if (!topic || !step || !isStepOpen(topicState(topic, progress), n)) {
        navigate(topic ? `/master/${topic.id}` : '/learn', { replace: true });
        return;
      }
      const row = progress.find((p) => p.lessonId === step.id);
      const again = row?.status === 'done';
      setStart({ frame: again ? 0 : resumeFrame(stepFrames(step), row?.lastScreen), again });
    })();
  }, [store, topic, step, n]);

  if (!topic || !step) return null;
  if (!start) return <Screen room={topic.courseId} swap>{null}</Screen>;
  return <Step topic={topic} step={step} n={n} {...start} />;
}

type View = { k: 'frame'; i: number } | { k: 'nearly' } | { k: 'retry'; i: number } | { k: 'done' };

function Step({ topic, step, n, frame, again }: { topic: MasterTopic; step: MasterStep; n: number; frame: number; again: boolean }) {
  const { store, refresh } = useApp();
  const [frames] = useState(() => stepFrames(step));
  const [view, setView] = useState<View>({ k: 'frame', i: frame });
  const [answer, setAnswer] = useState<{ selected: string | null; checked: boolean }>({ selected: null, checked: false });
  const [job, setJob] = useState(() => savedJob(step.id));
  /** Questions of the last check answered right, in any try. */
  const [right, setRight] = useState<Set<string>>(new Set());
  /** The ones to ask again in this try. */
  const [missed, setMissed] = useState<LessonQuestion[]>([]);
  const [earned, setEarned] = useState<BadgeDef[]>([]);
  // One random order per question, kept while this step is open.
  const [optionsFor] = useState(() => optionOrders());
  const [openedAt] = useState(() => now());
  const busy = useRef(false);
  const top = useRef(null as HTMLDivElement | null);
  const topicUrl = `/master/${topic.id}`;
  const final = step.final;
  const last = n === topic.steps.length;

  const where = view.k === 'frame' || view.k === 'retry' ? `${view.k}-${view.i}` : view.k;
  // Every new screen starts at its top, for eyes, the keyboard and screen readers.
  useEffect(() => {
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [where]);

  const show = async (next: View) => {
    setAnswer({ selected: null, checked: false });
    setView(next);
    if (next.k === 'frame' && !again) await store.saveProgress({ lessonId: step.id, lastScreen: next.i, status: 'in_progress', updatedAt: now() });
  };

  // Opening the step for the first time already counts as started.
  useEffect(() => {
    if (!again) void store.saveProgress({ lessonId: step.id, lastScreen: frame, status: 'in_progress', updatedAt: now() });
  }, [store, step.id, frame, again]);

  const finish = async () => {
    if (busy.current) return;
    busy.current = true;
    if (again) {
      navigate(topicUrl, { replace: true });
      return;
    }
    setEarned(await finishStep(store, topic, step, openedAt, now(), frames.length));
    await refresh();
    setView({ k: 'done' });
    // Let a buddy see today's learning. Works offline too: it simply tries again next time.
    void syncBuddy(store);
  };

  const forward = async () => {
    if (view.k === 'retry') {
      if (view.i + 1 < missed.length) await show({ k: 'retry', i: view.i + 1 });
      else await score(missed);
    } else if (view.k === 'frame') {
      if (view.i + 1 < frames.length) await show({ k: 'frame', i: view.i + 1 });
      else if (final) await score(final.questions);
      else await finish();
    }
  };

  /** After a try at the last check: done with enough right, or another go at the ones they missed. */
  const score = async (asked: LessonQuestion[]) => {
    if (!final || right.size >= final.pass) return finish();
    setMissed(asked.filter((q) => !right.has(q.id)));
    await show({ k: 'nearly' });
  };

  const check = async (q: LessonQuestion, isFinal: boolean) => {
    const correct = answer.selected === q.correct;
    setAnswer((a) => ({ ...a, checked: true }));
    if (!isFinal) return;
    if (correct) setRight((r) => new Set(r).add(q.id));
    if (!again) await recordFinalAnswer(store, q.id, correct, now());
  };

  const people = (done: number) => <StepPeople done={done} size={168} />;

  if (view.k === 'nearly' && final) {
    return (
      <Screen
        room={topic.courseId}
        swap
        actions={
          <>
            <Button full iconAfter={ArrowRight} onClick={() => void show({ k: 'retry', i: 0 })}>
              Try them again
            </Button>
            <Button variant="quiet" full onClick={() => navigate(`${topicUrl}/${n - 1}`)}>
              {`Look at step ${n - 1} again`}
            </Button>
          </>
        }
      >
        <div className={s.stage} ref={top} tabIndex={-1}>
          {people(n - 1)}
          <h1 className="display-lg">Nearly there</h1>
          <p className="body-lg">
            You got {right.size} of {final.questions.length}. Your badge needs {final.pass}.
          </p>
          <p className="body">You’ve seen why each one was wrong. Try only those again now. They’ll also come back in a quick review.</p>
        </div>
      </Screen>
    );
  }

  if (view.k === 'done') {
    const left = topic.steps.length - n;
    return (
      <Screen
        room={topic.courseId}
        swap
        actions={
          last ? (
            <Button full iconAfter={ArrowRight} onClick={() => navigate(topicUrl, { replace: true })}>
              Carry on
            </Button>
          ) : (
            <>
              <Button full iconAfter={ArrowRight} onClick={() => navigate(`${topicUrl}/${n + 1}`, { replace: true })}>
                {`Next: ${topic.steps[n]!.title}`}
              </Button>
              <Button variant="quiet" full onClick={() => navigate(topicUrl, { replace: true })}>
                Carry on tomorrow
              </Button>
            </>
          )
        }
      >
        <div className={s.stage} ref={top} tabIndex={-1} data-testid="step-done">
          {people(n)}
          <h1 className="display-lg">{last ? `${topic.title}: done` : `Step ${n} done`}</h1>
          <p className="body-lg">That’s today’s lesson. {last ? 'You did the last one on your own.' : left === 1 ? 'One step left.' : `${left} steps left.`}</p>
        </div>
        {earned.length > 0 && <EarnedBadges badges={earned} />}
      </Screen>
    );
  }

  const f: Frame = view.k === 'retry' ? { kind: 'final', question: missed[view.i]!, n: view.i + 1 } : frames[view.k === 'frame' ? view.i : 0]!;
  const total = view.k === 'retry' ? missed.length : frames.length;
  const at = view.k === 'retry' || view.k === 'frame' ? view.i : 0;
  const caption = view.k === 'retry' ? `Another try, question ${at + 1} of ${total}` : f.kind === 'final' ? `Last check, question ${f.n} of ${final!.questions.length}` : `Step ${n} of ${topic.steps.length}, ${step.title}`;
  const question = f.kind === 'question' || f.kind === 'final' ? f.question : undefined;
  // A swipe does what the one forward button does, and never leaves a step or answers for the learner.
  const onSwipe = f.kind === 'turn' || (question && answer.checked && at + 1 < total) ? () => void forward() : undefined;

  return (
    <Screen room={topic.courseId} swap>
      <div className={s.wrap}>
        <div className={s.top}>
          <ProgressBar value={at / total} caption={caption} label="Step progress" ticks={{ total, current: at }} />
          <button type="button" className={s.close} onClick={() => navigate(topicUrl)} aria-label="Leave this step (your place is saved)">
            <X size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <SwipeNext key={where} className={`${s.cardArea} enter`} onNext={onSwipe}>
          <div ref={top} tabIndex={-1} className={s.focus} data-testid="master-frame" data-frame={at}>
            <Card
              frame={f}
              step={step}
              job={job}
              onJob={(j) => {
                setJob(j);
                saveJob(step.id, j);
              }}
              question={
                question && (
                  <Question
                    q={question}
                    options={optionsFor(question)}
                    answer={answer}
                    onPick={(selected) => setAnswer({ selected, checked: false })}
                  />
                )
              }
              action={
                question && !answer.checked ? (
                  <Button full icon={Check} disabled={!answer.selected} onClick={() => void check(question, f.kind === 'final')}>
                    Check answer
                  </Button>
                ) : f.kind === 'task' ? (
                  <>
                    <Button full iconAfter={ArrowRight} onClick={() => void forward()}>
                      I did it
                    </Button>
                    <Button variant="quiet" full onClick={() => navigate(topicUrl)}>
                      I’ll do it later
                    </Button>
                  </>
                ) : (
                  <Button full iconAfter={ArrowRight} onClick={() => void forward()}>
                    {(f.kind === 'turn' && f.screen.turns[f.turn]?.next) || (f.kind === 'fill' && 'I’ve got an answer') || (at + 1 === total && f.kind !== 'final' ? 'Finish this step' : 'Next')}
                  </Button>
                )
              }
              pass={final && `Get ${final.pass} of the ${final.questions.length} right for the badge`}
            />
          </div>
        </SwipeNext>
      </div>
    </Screen>
  );
}

/** What the AI, or the other person, wrote. */
function Reply({ label, children }: { label?: string; children: string }) {
  return (
    <div className={s.reply}>
      {label && <p className="caption">{label}</p>}
      <p className="body">“{children}”</p>
    </div>
  );
}

function Note({ good, children }: { good?: boolean; children: ReactNode }) {
  return (
    <p className={`body ${s.note} ${good ? s.good : ''}`} role="status">
      {good ? <CircleCheck size={24} aria-hidden="true" /> : <Lightbulb size={24} aria-hidden="true" />}
      <span>{children}</span>
    </p>
  );
}

function Question({ q, options, answer, onPick }: { q: LessonQuestion; options: { key: string; letter: string; text: string }[]; answer: { selected: string | null; checked: boolean }; onPick: (key: string) => void }) {
  const id = useId();
  const correct = answer.selected === q.correct;
  return (
    <>
      <p className="body-lg" id={id}>
        {q.question}
      </p>
      <QuizOptionGroup
        labelledBy={id}
        value={answer.selected}
        onChange={onPick}
        answered={answer.checked}
        correctKey={q.correct}
        options={options.map((o) => ({ key: o.key, letter: o.letter, label: o.text, why: q.why[o.key] }))}
      />
      {answer.checked && (
        <Note good={correct}>
          {correct ? 'That’s it.' : `The answer is ${options.find((o) => o.key === q.correct)?.letter}.`} {q.tip}
        </Note>
      )}
    </>
  );
}

function Card({ frame: f, step, job, onJob, question, action, pass }: { frame: Frame; step: MasterStep; job: number; onJob: (j: number) => void; question: ReactNode; action: ReactNode; pass?: string }) {
  const id = useId();
  switch (f.kind) {
    case 'turn': {
      const turn = f.screen.turns[f.turn]!;
      const added = f.screen.turns.slice(1, f.turn + 1);
      return (
        <LessonCard caption="Watch it grow" heading={f.turn === 0 ? f.screen.heading : 'What changed?'} headingId={id} action={action}>
          <div className={s.ask}>
            <p className="caption">{f.screen.askLabel}</p>
            <p className="body">
              {f.screen.ask}
              {added.map((t, i) => (
                <span key={i}> {i === added.length - 1 ? <mark className={s.new}>{t.add}</mark> : t.add}</span>
              ))}
            </p>
          </div>
          <Reply label={f.screen.replyLabel}>{turn.answer}</Reply>
          <Note good={turn.good}>{turn.note}</Note>
          <p className="caption">An example written for this lesson.</p>
        </LessonCard>
      );
    }
    case 'question':
      return (
        <LessonCard caption="Your turn" heading={f.heading} headingId={id} question={question} action={action}>
          {f.text || f.answer ? (
            <>
              {f.text && <p className="body-lg">{f.text}</p>}
              {f.answer && <Reply label={f.replyLabel}>{f.answer}</Reply>}
            </>
          ) : undefined}
        </LessonCard>
      );
    case 'final':
      return <LessonCard caption={pass ?? ''} heading={`Question ${f.n}`} headingId={id} question={question} action={action} />;
    case 'pick':
      return (
        <LessonCard caption="Your own job" heading={f.screen.heading} headingId={id} action={action}>
          <p className="body-lg">{f.screen.text}</p>
          <QuizOptionGroup labelledBy={id} value={String(job)} onChange={(k) => onJob(Number(k))} options={f.screen.jobs.map((j, i) => ({ key: String(i), label: j.name, showKey: false }))} />
        </LessonCard>
      );
    case 'fill': {
      const chosen = f.screen.jobs[job] ?? f.screen.jobs[0]!;
      return (
        <LessonCard caption={chosen.name} heading={f.screen.fillHeading} headingId={id} action={action}>
          <div className={s.ask}>
            <p className="body">
              {chosen.prompt.split(/(\[[^\]]+\])/).map((part, i) => (part.startsWith('[') ? <strong key={i}>{part}</strong> : part))}
            </p>
          </div>
          <CopyWhole text={chosen.prompt} />
          <p className="body">{f.screen.fillText}</p>
        </LessonCard>
      );
    }
    case 'ticks':
      return (
        <LessonCard caption="Look at your answer" heading={f.screen.heading} headingId={id} action={action}>
          <p className="body-lg">{f.screen.text}</p>
          <Ticks items={f.screen.items}>{(all) => <Note good={all}>{all ? f.screen.all : f.screen.some}</Note>}</Ticks>
        </LessonCard>
      );
    case 'task':
      return (
        <LessonCard caption={`Real task, about ${step.minutes} minutes`} heading={f.screen.heading} headingId={id} action={action}>
          <p className="body-lg">{f.screen.text}</p>
          <p className="body">{f.screen.hint}</p>
          <Ticks items={f.screen.items} />
        </LessonCard>
      );
  }
}

/** For the learner's own eyes: nothing has to be ticked, and nothing is saved. What goes under the list waits for the first tick. */
function Ticks({ items, children }: { items: string[]; children?: (all: boolean) => ReactNode }) {
  const [on, setOn] = useState<Set<number>>(new Set());
  return (
    <>
      <div>
        {items.map((text, i) => (
          <label key={text} className={`body ${s.tick}`}>
            <input
              type="checkbox"
              checked={on.has(i)}
              onChange={(e) => {
                const next = new Set(on);
                if (e.target.checked) next.add(i);
                else next.delete(i);
                setOn(next);
              }}
            />
            {text}
          </label>
        ))}
      </div>
      {on.size > 0 && children?.(on.size === items.length)}
    </>
  );
}

function CopyWhole({ text }: { text: string }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  return (
    <div className={s.copy}>
      <Button
        variant="secondary"
        full
        icon={result === 'copied' ? Check : Copy}
        onClick={() => {
          void (async () => {
            try {
              await navigator.clipboard.writeText(text);
              setResult('copied');
            } catch {
              setResult('failed');
            }
          })();
        }}
      >
        {result === 'copied' ? 'Copied' : 'Copy prompt'}
      </Button>
      <p className="caption" role="status">
        {result === 'copied' ? 'Now open your AI app and paste it.' : result === 'failed' ? 'Press and hold the text to copy it.' : ''}
      </p>
    </div>
  );
}
