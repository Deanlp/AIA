import { useId, useState } from 'react';
import { CircleCheck, Save } from 'lucide-react';
import { Sheet } from './Sheet.tsx';
import { Button } from './Button.tsx';

interface Props {
  onClose: () => void;
  onDone: () => Promise<void>;
}

/**
 * "Save my progress" sign-up. STUB (feature flag config.features.signupStub).
 * TODO(accounts): send the number to the accounts API and link this guest's local data.
 * v1 stores nothing that was typed here and shows a fake success.
 */
export function SignupStubSheet({ onClose, onDone }: Props) {
  const id = useId();
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <Sheet
        title="Your progress is safe on this phone"
        onClose={onClose}
        actions={
          <Button full onClick={onClose}>
            Back to it
          </Button>
        }
      >
        <p className="body row">
          <CircleCheck size={24} aria-hidden="true" style={{ color: 'var(--accent)', flex: 'none' }} />
          Saved. Accounts are coming soon. We'll ask you to finish signing up then, so you can move to a new phone.
        </p>
      </Sheet>
    );
  }
  return (
    <Sheet
      title="Save my progress"
      onClose={onClose}
      actions={
        <>
          <Button
            full
            icon={Save}
            disabled={phone.replace(/\D/g, '').length < 9}
            onClick={async () => {
              await onDone();
              setDone(true);
            }}
          >
            Save my progress
          </Button>
          <Button variant="quiet" full onClick={onClose}>
            Maybe later
          </Button>
        </>
      }
    >
      <p className="body">Keep your badges and progress if you lose or change your phone. We'll never share your number.</p>
      <label className="body-strong" htmlFor={id}>
        Cellphone number
      </label>
      <input
        id={id}
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="082 123 4567"
        style={{
          minHeight: 48,
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--ink)',
          background: 'var(--surface-100)',
          padding: '0 var(--space-4)',
          fontSize: 18,
        }}
      />
    </Sheet>
  );
}
