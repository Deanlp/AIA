import { useId, useState } from 'react';
import { CircleCheck, ArrowRight } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { Cover } from '../components/Cover.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { GOALS, ONBOARDING_STEPS, goalCourse } from './onboardingData.ts';
import s from './Onboarding.module.css';

/** First screen: one question. No sign-up, no cookie wall (v1 uses no cookies at all). */
export function Welcome() {
  const { settings, saveSettings } = useApp();
  const [goal, setGoal] = useState<string | null>(settings?.goal || null);
  const id = useId();
  const picked = GOALS.find((g) => g.key === goal);

  const choose = async (k: string) => {
    setGoal(k);
    await saveSettings({ goal: k, courseId: goalCourse(k) });
  };

  return (
    <Screen
      actions={
        <Button full iconAfter={ArrowRight} disabled={!goal} onClick={() => navigate('/onboarding?step=2')}>
          Continue
        </Button>
      }
    >
      <div className={s.hero}>
        <div className={s.covers} aria-hidden="true">
          {['beginner-ai', 'ai-words', 'ai-small-business', 'stay-safe', 'ai-periodic-table'].map((c) => (
            <Cover key={c} courseId={c} width={60} />
          ))}
        </div>
        <img className={s.logo} src="/brand/bettergetter-logo.svg" alt="BetterGetter" width={234} height={69} />
        <h1 className="display-xl" id={id}>
          What do you want AI to help you with?
        </h1>
        <p className="subtitle muted">Practical AI skills, one small win at a time.</p>
      </div>
      <QuizOptionGroup
        labelledBy={id}
        value={goal}
        onChange={(k) => void choose(k)}
        options={GOALS.map((g) => ({ key: g.key, label: g.label, showKey: false }))}
      />
      {picked && (
        <>
          <p className={`body ${s.feedback}`} role="status">
            <CircleCheck size={24} strokeWidth={2} aria-hidden="true" />
            {picked.feedback}
          </p>
          <ProgressBar value={1 / ONBOARDING_STEPS} caption={`1 of ${ONBOARDING_STEPS} answered`} label="Getting started" />
        </>
      )}
    </Screen>
  );
}
