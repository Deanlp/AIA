import { useEffect, useId, useRef, useState } from 'react';
import { CircleCheck, Mail } from 'lucide-react';
import { Sheet } from './Sheet.tsx';
import { Button } from './Button.tsx';
import { Link } from '../router.tsx';
import { accountMessage, emailSignInCode, signInWithGoogle, verifyEmailCode, type Account, type SignInOptions } from '../lib/account.ts';
import s from './SignInSheet.module.css';

interface Props {
  options: SignInOptions;
  onClose: () => void;
  /** Called once signed in; the caller syncs progress. */
  onSignedIn: (a: Account) => void | Promise<void>;
}

/* Google Identity Services: just the calls used here. https://developers.google.com/identity/gsi/web/reference/js-reference */
interface GoogleIdApi {
  initialize(opts: { client_id: string; callback: (r: { credential?: string }) => void; ux_mode?: 'popup'; use_fedcm_for_button?: boolean }): void;
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void;
}
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdApi } };
  }
}

let gisLoading: Promise<GoogleIdApi> | null = null;
function loadGoogle(): Promise<GoogleIdApi> {
  gisLoading ??= new Promise<GoogleIdApi>((resolve, reject) => {
    const ready = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error('gis')));
    if (window.google?.accounts?.id) return ready();
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client';
    sc.async = true;
    sc.onload = ready;
    sc.onerror = () => {
      gisLoading = null;
      reject(new Error('gis'));
    };
    document.head.appendChild(sc);
  });
  return gisLoading;
}

/** Sign in with Google or an emailed code. Optional: the app works the same without it. */
export function SignInSheet({ options, onClose, onSignedIn }: Props) {
  const id = useId();
  const googleRef = useRef<HTMLDivElement>(null);
  const [googleFailed, setGoogleFailed] = useState(false);
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const finish = async (a: Account) => {
    setDone(true);
    await onSignedIn(a);
  };

  useEffect(() => {
    if (!options.google || sentTo) return;
    let live = true;
    loadGoogle()
      .then((gid) => {
        if (!live || !googleRef.current) return;
        gid.initialize({
          client_id: options.google!,
          ux_mode: 'popup',
          use_fedcm_for_button: true,
          callback: (r) => {
            if (!r.credential) return;
            setBusy(true);
            setError(null);
            signInWithGoogle(r.credential)
              .then(finish)
              .catch((e: unknown) => setError(accountMessage(e)))
              .finally(() => setBusy(false));
          },
        });
        gid.renderButton(googleRef.current, {
          type: 'standard',
          theme: 'filled_black',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width: Math.min(360, googleRef.current.clientWidth || 320),
        });
      })
      .catch(() => live && setGoogleFailed(true));
    return () => {
      live = false;
    };
    // finish only closes over setters and the onSignedIn prop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.google, sentTo]);

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const to = email.trim();
      await emailSignInCode(to);
      setSentTo(to);
    } catch (e) {
      setError(accountMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const checkCode = async () => {
    if (!sentTo) return;
    setBusy(true);
    setError(null);
    try {
      await finish(await verifyEmailCode(sentTo, code));
    } catch (e) {
      setError(accountMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Sheet title="You're signed in" onClose={onClose} actions={<Button full onClick={onClose}>Back to it</Button>}>
        <p className={`body ${s.ok}`} role="status">
          <CircleCheck size={24} aria-hidden="true" />
          Your progress is saved to your account. Sign in on another phone to carry on there.
        </p>
      </Sheet>
    );
  }

  if (sentTo) {
    return (
      <Sheet
        title="Check your email"
        onClose={onClose}
        actions={
          <>
            <Button full disabled={busy || code.replace(/\s/g, '').length !== 6} onClick={() => void checkCode()}>
              Sign in
            </Button>
            <Button
              variant="quiet"
              full
              onClick={() => {
                setSentTo(null);
                setCode('');
                setError(null);
              }}
            >
              Use a different email
            </Button>
          </>
        }
      >
        <p className="body">
          We sent a 6-digit code and a sign-in link to <strong>{sentTo}</strong>. Type the code here, or open the link on this phone.
        </p>
        <div className={s.field}>
          <label className="body-strong" htmlFor={`${id}-code`}>
            Code from the email
          </label>
          <input
            id={`${id}-code`}
            className={s.input}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, '').slice(0, 7))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
          />
        </div>
        {error && (
          <p className="body" role="alert">
            {error}
          </p>
        )}
        <p className="caption">It can take a minute to arrive. Check your spam folder too.</p>
      </Sheet>
    );
  }

  return (
    <Sheet title="Save your progress" onClose={onClose} actions={<Button variant="quiet" full onClick={onClose}>Not now</Button>}>
      <p className="body">Sign in to keep your progress and badges if you change or lose your phone, and to learn on more than one device. You can keep learning without signing in.</p>
      {options.google && !googleFailed && <div ref={googleRef} className={s.google} aria-busy={busy} />}
      {options.google && googleFailed && <p className="caption">Google sign-in couldn’t load. Check your connection{options.email ? ', or use your email below' : ''}.</p>}
      {options.google && options.email && <p className={`caption ${s.or}`}>or</p>}
      {options.email && (
        <form
          className={s.field}
          onSubmit={(e) => {
            e.preventDefault();
            void sendCode();
          }}
        >
          <label className="body-strong" htmlFor={`${id}-email`}>
            Your email
          </label>
          <input
            id={`${id}-email`}
            className={s.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            maxLength={254}
          />
          <Button variant="secondary" full icon={Mail} type="submit" disabled={busy || !email.includes('@')}>
            Email me a sign-in code
          </Button>
        </form>
      )}
      {error && (
        <p className="body" role="alert">
          {error}
        </p>
      )}
      <p className="caption">
        We keep your email, first name and learning progress. <Link href="/privacy">Privacy notice</Link>
      </p>
    </Sheet>
  );
}
