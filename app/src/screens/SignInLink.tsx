import { useEffect, useRef, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { AccountError, accountMessage, syncAccount, verifyEmailLink } from '../lib/account.ts';

/** Opened from the sign-in email: /signin?token=... */
export function SignInLink() {
  const { store, refresh } = useApp();
  const [state, setState] = useState<'working' | 'done' | 'failed'>('working');
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(location.search).get('token') ?? '';
    // Keep the one-time token out of the address bar and history.
    history.replaceState(null, '', '/signin');
    void (async () => {
      try {
        await verifyEmailLink(token);
        await syncAccount(store);
        await refresh();
        setState('done');
      } catch (e) {
        setError(e instanceof AccountError && e.code === 'bad-code' ? 'Ask for a new one in Me, under About my progress.' : accountMessage(e));
        setState('failed');
      }
    })();
  }, [store, refresh]);

  const carryOn = async () => {
    const st = await store.getSettings();
    navigate(st?.onboarded ? '/learn' : '/', { replace: true });
  };

  return (
    <Screen
      actions={
        state === 'working' ? undefined : (
          <Button full onClick={() => void carryOn()}>
            {state === 'done' ? 'Carry on learning' : 'Back to the app'}
          </Button>
        )
      }
    >
      <div className="stack">
        {state === 'working' && (
          <h1 className="display-lg" role="status">
            Signing you in…
          </h1>
        )}
        {state === 'done' && (
          <>
            <h1 className="display-lg">You're signed in</h1>
            <p className="body-lg">
              <CircleCheck size={24} aria-hidden="true" /> Your progress is saved to your account, and anything from your other phones is here now.
            </p>
          </>
        )}
        {state === 'failed' && (
          <>
            <h1 className="display-lg">That link didn't work</h1>
            <p className="body-lg">
              Sign-in links work once, for 20 minutes. {error}
            </p>
          </>
        )}
      </div>
    </Screen>
  );
}
