import type { LucideIcon } from 'lucide-react';
import { Bell } from 'lucide-react';
import { Button } from './Button.tsx';
import { Sheet } from './Sheet.tsx';
import s from './PermissionPrompt.module.css';

interface Props {
  icon?: LucideIcon;
  question: string;
  /** One sentence: the exact benefit and how often it comes. */
  benefit: string;
  preview: { title: string; body: string };
  confirmLabel: string;
  /** Triggers the OS dialog. */
  onConfirm: () => void;
  onLater: () => void;
}

/** In-app sheet shown before any OS permission dialog. */
export function PermissionPrompt({ icon: Icon = Bell, question, benefit, preview, confirmLabel, onConfirm, onLater }: Props) {
  return (
    <Sheet
      onClose={onLater}
      title={question}
      top={
        <div className={s.disc}>
          <Icon size={28} strokeWidth={2} aria-hidden="true" />
        </div>
      }
      actions={
        <>
          <Button full onClick={onConfirm} icon={Icon}>
            {confirmLabel}
          </Button>
          <Button variant="quiet" full onClick={onLater}>
            Maybe later
          </Button>
        </>
      }
    >
      <p className="body">{benefit}</p>
      <div className={s.preview} aria-label="Preview of the notification">
        <Bell size={24} strokeWidth={2} aria-hidden="true" />
        <div>
          <p className={`body ${s.previewTitle}`}>{preview.title}</p>
          <p className="caption">{preview.body}</p>
        </div>
      </div>
    </Sheet>
  );
}
