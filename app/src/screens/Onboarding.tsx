import { useId, useState, type ReactNode } from 'react';
import { ArrowRight, BellRing, CircleCheck, Coffee, Hand, Rocket, Sprout } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { ChoiceGroup } from '../components/ChoiceGroup.tsx';
import { PermissionPrompt } from '../components/PermissionPrompt.tsx';
import { useApp } from '../AppState.tsx';
import { navigate, useLocation } from '../router.tsx';
import { availableBusinessStarts, BUSINESS_STARTS, COMFORT, ONBOARDING_STEPS, REMINDER_TIMES } from './onboardingData.ts';
import { courseLessons, courses } from '../lib/course.ts';
import { countLabel } from '../lib/format.ts';
import { BLOCKS, LENGTH_LABEL, LENGTH_MINUTES } from '../lib/sessionPlan.ts';
import type { LengthChoice } from '../lib/types.ts';
import { notificationsSupported, permissionState, requestOsPermission } from '../lib/notifications.ts';
import s from './Onboarding.module.css';

function Feedback({ children }: { children: ReactNode }) {
  return (
    <p className={`body ${s.feedback}`} role="status">
      <CircleCheck size={24} strokeWidth={2} aria-hidden="true" />
      {children}
    </p>
  );
}

const COMFORT_ICON = { new: Sprout, some: Coffee, often: Rocket } as const;
const NO_REMINDER = 'none';

export function Onboarding() {
  const { search } = useLocation();
  const step = Math.min(5, Math.max(2, Number(search.get('step')) || 2));
  const { settings, saveSettings, award } = useApp();
  const id = useId();
  const [comfort, setComfort] = useState<string | null>(settings?.comfort || null);
  const [startCourse, setStartCourse] = useState(settings?.courseId ?? 'beginner-ai');
  const [length, setLength] = useState<LengthChoice>(settings?.lengthChoice ?? 'standard');
  const [reminder, setReminder] = useState<string | null>(settings?.reminderTime ?? null);
  const [name, setName] = useState(settings?.firstName ?? '');
  const [asking, setAsking] = useState(false);

  // Answers so far, for the progress bar (goal was step 1).
  const answered = step - 1 + (step === 2 && comfort ? 1 : 0) + (step === 3 ? 1 : 0) + (step === 4 && reminder ? 1 : 0);
  const go = (n: number) => navigate(`/onboarding?step=${n}`);

  const finishReminderStep = async () => {
    if (reminder && reminder !== NO_REMINDER) {
      await award(['quest-reminder'], true);
    }
    go(5);
  };

  const onReminderContinue = async () => {
    if (reminder && reminder !== NO_REMINDER) {
      await saveSettings({ reminderTime: reminder });
      // In-app explanation first; the OS dialog only ever comes from its primary button.
      if (notificationsSupported() && permissionState() === 'default' && !settings?.notificationsDenied) {
        setAsking(true);
        return;
      }
    } else {
      await saveSettings({ reminderTime: undefined });
    }
    await finishReminderStep();
  };

  const onAllow = async () => {
    setAsking(false);
    const result = await requestOsPermission();
    await saveSettings({ notificationsAsked: true, notificationsDenied: result === 'denied' });
    await finishReminderStep();
  };

  const onLater = async () => {
    setAsking(false);
    await saveSettings({ notificationsAsked: true });
    await finishReminderStep();
  };

  const finish = async () => {
    await saveSettings({ firstName: name.trim() || undefined, onboarded: true });
    navigate('/journey');
  };

  let body: ReactNode;
  let action: ReactNode;
  if (step === 2) {
    const picked = COMFORT.find((c) => c.key === comfort);
    const businessStarts = availableBusinessStarts(courses.filter((c) => courseLessons(c.id).length > 0));
    const chosenStart = businessStarts.some((c) => c.id === startCourse) ? startCourse : businessStarts[0]?.id;
    body = (
      <>
        <h1 className="display-lg" id={id}>
          How do you feel about AI right now?
        </h1>
        <ChoiceGroup
          labelledBy={id}
          className={s.grid2}
          itemClassName={s.tile}
          value={comfort}
          onChange={setComfort}
          options={COMFORT.map((c) => {
            const Icon = COMFORT_ICON[c.key];
            return {
              key: c.key,
              content: (
                <>
                  <Icon size={32} strokeWidth={2} aria-hidden="true" />
                  <span className="body-strong">{c.label}</span>
                </>
              ),
            };
          })}
        />
        {picked && <Feedback>{picked.feedback}</Feedback>}
        {settings?.goal === 'business' && businessStarts.length > 0 && (
          <section className="stack" aria-labelledby={`${id}-start`}>
            <h2 className="heading" id={`${id}-start`}>Choose your starting course</h2>
            <p className="body">Start with what matters to you. No other course is required, and you can switch anytime.</p>
            <ChoiceGroup
              labelledBy={`${id}-start`}
              className="stack"
              itemClassName={s.tall}
              value={chosenStart ?? null}
              onChange={setStartCourse}
              options={businessStarts.map((c) => ({
                key: c.id,
                content: <span><span className="body-strong">{c.title}</span><br /><span className="caption">{BUSINESS_STARTS.find((start) => start.id === c.id)?.detail} · {countLabel(courseLessons(c.id).length, 'lesson')}</span></span>,
              }))}
            />
          </section>
        )}
      </>
    );
    action = (
      <Button full iconAfter={ArrowRight} disabled={!comfort} onClick={() => void (async () => {
        await saveSettings({ comfort: comfort!, ...(settings?.goal === 'business' && chosenStart ? { courseId: chosenStart } : {}) });
        go(3);
      })()}>
        Continue
      </Button>
    );
  } else if (step === 3) {
    body = (
      <>
        <h1 className="display-lg" id={id}>
          How long can you usually learn for?
        </h1>
        <p className="body muted">Most people learn in a queue, a taxi or a waiting room.</p>
        <ChoiceGroup
          labelledBy={id}
          className="stack"
          itemClassName={s.tall}
          value={length}
          onChange={(k) => {
            setLength(k as LengthChoice);
            void saveSettings({ lengthChoice: k as LengthChoice });
          }}
          options={(['quick', 'standard', 'long'] as const).map((k) => ({
            key: k,
            label: `${LENGTH_LABEL[k]}, ${LENGTH_MINUTES[k]} minutes`,
            content: (
              <>
                <span className={s.minutes}>{LENGTH_MINUTES[k]}</span>
                <span>
                  <span className="body-strong">
                    {LENGTH_LABEL[k]}
                    {k === 'standard' ? ' (most popular)' : ''}
                  </span>
                  <br />
                  <span className="caption">minutes · up to {BLOCKS[k]} short lessons</span>
                </span>
              </>
            ),
          }))}
        />
        <Feedback>
          That's up to {BLOCKS[length]} lessons a session, about {LENGTH_MINUTES[length]} minutes. You can stop after any lesson.
        </Feedback>
      </>
    );
    action = (
      <Button
        full
        iconAfter={ArrowRight}
        onClick={() => {
          void saveSettings({ lengthChoice: length });
          go(4);
        }}
      >
        Continue
      </Button>
    );
  } else if (step === 4) {
    body = (
      <>
        <div className={s.disc}>
          <BellRing size={32} strokeWidth={2} aria-hidden="true" />
        </div>
        <h1 className="display-lg" id={id}>
          When should we remind you?
        </h1>
        <ChoiceGroup
          labelledBy={id}
          className={s.chips}
          itemClassName={s.chip}
          value={reminder}
          onChange={setReminder}
          options={[
            ...REMINDER_TIMES.map((t) => ({ key: t, content: t })),
            { key: NO_REMINDER, content: 'No reminder' },
          ]}
        />
        {reminder && reminder !== NO_REMINDER && <Feedback>A 2-minute lesson nudge at {reminder}, at most once a day.</Feedback>}
        {reminder === NO_REMINDER && <Feedback>No problem. You can set one later in Me.</Feedback>}
      </>
    );
    action = (
      <Button full iconAfter={ArrowRight} disabled={!reminder} onClick={() => void onReminderContinue()}>
        Continue
      </Button>
    );
  } else {
    body = (
      <>
        <h1 className="display-lg" id={id}>
          What should we call you?
        </h1>
        <div className={`paper ${s.note}`}>
          <Hand size={32} strokeWidth={2} aria-hidden="true" />
          <label className="body-strong" htmlFor={`${id}-name`}>
            First name (optional)
          </label>
          <input
            id={`${id}-name`}
            className={s.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="given-name"
            maxLength={40}
          />
          <p className="caption">It stays on this phone.</p>
        </div>
        {name.trim() && <Feedback>Nice to meet you, {name.trim()}.</Feedback>}
      </>
    );
    action = (
      <>
        <Button full iconAfter={ArrowRight} onClick={() => void finish()}>
          Show my plan
        </Button>
        {!name.trim() && (
          <Button variant="quiet" full onClick={() => void finish()}>
            Skip this
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      <Screen actions={action}>
        <ProgressBar value={answered / ONBOARDING_STEPS} caption={`${answered} of ${ONBOARDING_STEPS} answered`} label="Getting started" />
        <div className="stack-lg enter" key={step}>
          {body}
        </div>
      </Screen>
      {asking && reminder && (
        <PermissionPrompt
          question={`Get a reminder at ${reminder}?`}
          benefit={`A 2-minute lesson at ${reminder}, at most once a day. Turn it off any time in Me.`}
          preview={{ title: 'Your 2-minute lesson is ready', body: `It's ${reminder}. One short lesson, then you're done for today.` }}
          confirmLabel="Turn on reminders"
          onConfirm={() => void onAllow()}
          onLater={() => void onLater()}
        />
      )}
    </>
  );
}
