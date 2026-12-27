import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
  // An open full-screen dialog covers everything outside it, so a sheet on top of one goes inside it.
  const [host] = useState(() => document.querySelector<HTMLElement>('dialog[open]') ?? document.body);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-app-root]');
    const prev = document.activeElement as HTMLElement | null;
    const wasInert = root?.inert ?? false;
    if (root) root.inert = true;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Closes this sheet only, not a full-screen badge underneath it.
      e.preventDefault();
      onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      if (root) root.inert = wasInert;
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
    host,
  );
}
