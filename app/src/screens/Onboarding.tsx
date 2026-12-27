import { useId, useState, type ReactNode } from 'react';
import { ArrowRight, BellRing, CircleCheck, Coffee, Hand, Rocket, Sprout } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { ChoiceGroup } from '../components/ChoiceGroup.tsx';
import { PermissionPrompt } from '../components/PermissionPrompt.tsx';
import { useApp } from '../AppState.tsx';
import { navigate, useLocation } from '../router.tsx';
import { COMFORT, ONBOARDING_STEPS, REMINDER_TIMES, comfortFeedback, goalCourse } from './onboardingData.ts';
import { hasFastTrack } from '../lib/fastTrack.ts';
import { countLabel } from '../lib/format.ts';
import { BLOCKS, DEFAULT_LENGTH, LENGTH_LABEL, LENGTH_MINUTES } from '../lib/sessionPlan.ts';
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
  const [length, setLength] = useState<LengthChoice>(settings?.lengthChoice ?? DEFAULT_LENGTH);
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
          onChange={(k) => {
            setComfort(k);
            void saveSettings({ comfort: k });
          }}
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
        {picked && <Feedback>{comfortFeedback(picked.key, hasFastTrack(goalCourse(settings?.goal)))}</Feedback>}
      </>
    );
    action = (
      <Button full iconAfter={ArrowRight} disabled={!comfort} onClick={() => go(3)}>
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
            label: `${LENGTH_LABEL[k]}, about ${LENGTH_MINUTES[k]} minutes`,
            content: (
              <>
                <span className={s.minutes}>{LENGTH_MINUTES[k]}</span>
                <span>
                  <span className="body-strong">
                    {LENGTH_LABEL[k]}
                    {k === DEFAULT_LENGTH ? ' (suggested)' : ''}
                  </span>
                  <br />
                  <span className="caption">minutes, {countLabel(BLOCKS[k], 'short lesson')}</span>
                </span>
              </>
            ),
          }))}
        />
        <Feedback>
          That’s {countLabel(BLOCKS[length], 'lesson')} a session, about {LENGTH_MINUTES[length]} minutes.{BLOCKS[length] > 1 ? ' You can stop after any lesson.' : ''} Trying it yourself is optional, and takes a little longer.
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
        {reminder && reminder !== NO_REMINDER && <Feedback>A short lesson nudge at {reminder}, at most once a day.</Feedback>}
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
          benefit={`A short lesson at ${reminder}, at most once a day. Turn it off any time in Me.`}
          preview={{ title: 'Your short lesson is ready', body: `It's ${reminder}. One short lesson, then you're done for today.` }}
          confirmLabel="Turn on reminders"
          onConfirm={() => void onAllow()}
          onLater={() => void onLater()}
        />
      )}
    </>
  );
}
