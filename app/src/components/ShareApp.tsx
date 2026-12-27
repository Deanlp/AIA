import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { Button } from './Button.tsx';
import { shareApp } from '../lib/share.ts';

const NOTE: Partial<Record<Awaited<ReturnType<typeof shareApp>>, string>> = {
  copied: 'Copied. Paste it into a message.',
  failed: `Couldn’t copy it. Send your friend this address: ${location.host}`,
};

/** Tells a friend about the app: the phone's share menu, or a copied message where there isn't one. */
export function ShareApp() {
  const [note, setNote] = useState<string | undefined>();
  return (
    <div className="stack">
      <Button variant="secondary" full icon={Share2} onClick={() => void shareApp().then((how) => setNote(NOTE[how]))}>
        Share the app with a friend
      </Button>
      <p className="body" role="status" hidden={!note}>
        {note}
      </p>
    </div>
  );
}
