import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import s from './Sheet.module.css';

interface Props {
  title: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  onClose: () => void;
  top?: ReactNode;
}

/** Modal bottom sheet. The app behind it is made inert, so only the sheet's primary counts. */
export function Sheet({ title, children, actions, onClose, top }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-app-root]');
    const prev = document.activeElement as HTMLElement | null;
    if (root) root.inert = true;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      if (root) root.inert = false;
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return createPortal(
    <div className={s.backdrop}>
      {/* Tapping outside the sheet closes it; keyboard users have Escape. */}
      <button type="button" className={s.dismiss} aria-label="Close" tabIndex={-1} onClick={onClose} />
      <div className={`paper ${s.sheet}`} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} tabIndex={-1}>
        {top}
        <h2 className="title" id={id}>
          {title}
        </h2>
        {children}
        <div className={s.actions}>{actions}</div>
      </div>
    </div>,
    document.body,
  );
}
