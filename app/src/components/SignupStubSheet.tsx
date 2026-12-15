import { useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { Sheet } from './Sheet.tsx';
import { Button } from './Button.tsx';
import { SignInSheet } from './SignInSheet.tsx';
import { useApp } from '../AppState.tsx';
import { lastSyncedAt, signInAvailable, signOut, syncAccount, useAccount, useSignInOptions } from '../lib/account.ts';

interface Props {
  onClose: () => void;
}

/**
 * "About my progress": where progress is kept, and the optional sign-in that saves it to an account.
 * When sign-in isn't switched on (no Google client ID or email settings), it only explains.
 */
export function ProgressInfoSheet({ onClose }: Props) {
  const { store, refresh } = useApp();
  const account = useAccount();
  const options = useSignInOptions();
  const [signingIn, setSigningIn] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (signingIn && options) {
    return (
      <SignInSheet
        options={options}
        onClose={onClose}
        onSignedIn={async () => {
          await syncAccount(store);
          await refresh();
        }}
      />
    );
  }

  if (account) {
    const synced = lastSyncedAt();
    const saveNow = async () => {
      setBusy(true);
      const ok = await syncAccount(store);
      await refresh();
      setNote(ok ? 'Saved.' : "Couldn't connect. It will save next time you're online.");
      setBusy(false);
    };
    return (
      <Sheet
        title="Your progress is saved"
        onClose={onClose}
        actions={
          <>
            <Button full onClick={onClose}>
              Back to it
            </Button>
            <Button variant="secondary" full icon={Save} disabled={busy} onClick={() => void saveNow()}>
              Save now
            </Button>
            <Button
              variant="quiet"
              full
              icon={LogOut}
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void signOut().finally(onClose);
              }}
            >
              Sign out
            </Button>
          </>
        }
      >
        <p className="body">
          You're signed in as <strong>{account.email}</strong>. Your progress and badges are saved to your account, so you can sign in on another phone and carry on.
        </p>
        {synced && <p className="caption">Last saved {new Date(synced).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })}.</p>}
        <p className="caption">Signing out keeps your progress on this phone too.</p>
        {note && (
          <p className="body" role="status">
            {note}
          </p>
        )}
      </Sheet>
    );
  }

  const canSignIn = signInAvailable(options);
  return (
    <Sheet
      title="About your progress"
      onClose={onClose}
      actions={
        canSignIn ? (
          <>
            <Button full icon={Save} onClick={() => setSigningIn(true)}>
              Save my progress
            </Button>
            <Button variant="quiet" full onClick={onClose}>
              Not now
            </Button>
          </>
        ) : (
          <Button full onClick={onClose}>
            Back to it
          </Button>
        )
      }
    >
      <p className="body">Your progress and badges are saved in this browser on this device.</p>
      {canSignIn ? (
        <p className="body">They can be lost if you clear your browser data or lose or change your phone. Sign in to keep them safe and use them on another phone. It's optional.</p>
      ) : (
        <p className="body">They can be lost if you clear your browser data or lose or change your phone. There is no account or sync yet.</p>
      )}
    </Sheet>
  );
}
