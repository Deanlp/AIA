import { Sheet } from './Sheet.tsx';
import { Button } from './Button.tsx';

interface Props {
  onClose: () => void;
}

/** The original sign-up sheet is now an explanation, not a form or account. */
export function ProgressInfoSheet({ onClose }: Props) {
  return (
    <Sheet
      title="About your progress"
      onClose={onClose}
      actions={<Button full onClick={onClose}>Back to it</Button>}
    >
      <p className="body">Your progress and badges are saved in this browser on this device.</p>
      <p className="body">They can be lost if you clear your browser data or lose or change your phone. There is no account or sync yet.</p>
    </Sheet>
  );
}
