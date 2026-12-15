import { useId, useState } from 'react';
import { CircleCheck, ArrowRight } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { Cover } from '../components/Cover.tsx';
import { useApp } from '../AppState.tsx';
import { SignInSheet } from '../components/SignInSheet.tsx';
import { signInAvailable, syncAccount, useAccount, useSignInOptions } from '../lib/account.ts';
import { navigate } from '../router.tsx';
import { GOALS, ONBOARDING_STEPS, goalCourse } from './onboardingData.ts';
import s from './Onboarding.module.css';

/** First screen: one question. No sign-up needed; learners from another phone can sign in to bring their progress. */
export function Welcome() {
  const { settings, saveSettings, store, refresh } = useApp();
  const [goal, setGoal] = useState<string | null>(settings?.goal || null);
  const options = useSignInOptions();
  const account = useAccount();
  const [signingIn, setSigningIn] = useState(false);
  const id = useId();
  const picked = GOALS.find((g) => g.key === goal);

  const choose = async (k: string) => {
    setGoal(k);
    await saveSettings({ goal: k, courseId: goalCourse(k) });
  };

  const afterSignIn = async () => {
    await syncAccount(store);
    await refresh();
    if ((await store.getSettings())?.onboarded) navigate('/learn', { replace: true });
  };

  return (
    <>
      <Screen
        actions={
          <>
            <Button full iconAfter={ArrowRight} disabled={!goal} onClick={() => navigate('/onboarding?step=2')}>
              Continue
            </Button>
            {signInAvailable(options) && !account && (
              <Button variant="quiet" full onClick={() => setSigningIn(true)}>
                I already have an account
              </Button>
            )}
          </>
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
      {signingIn && options && <SignInSheet options={options} onClose={() => setSigningIn(false)} onSignedIn={afterSignIn} />}
    </>
  );
}
