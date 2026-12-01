import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PartyPopper } from 'lucide-react';
import s from './Toast.module.css';

export interface ToastItem {
  id: number;
  title: string;
  body?: string;
}

interface ToastApi {
  celebrate: (t: Omit<ToastItem, 'id'>) => void;
  /** For tests and the dev page. */
  pending: () => number;
}

const ToastContext = createContext<ToastApi | null>(null);

export const TOAST_MS = 4000;

/**
 * Global celebration queue. Shows exactly one toast at a time: it drops in, stays 4s or
 * until tapped, then the next one comes after a short calm gap.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const queue = useRef<ToastItem[]>([]);
  const nextId = useRef(1);
  const [current, setCurrent] = useState<ToastItem | null>(null);
  const [leaving, setLeaving] = useState(false);
  const busy = useRef(false);

  const showNext = useCallback(() => {
    const next = queue.current.shift() ?? null;
    busy.current = Boolean(next);
    setLeaving(false);
    setCurrent(next);
  }, []);

  const celebrate = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      queue.current.push({ ...t, id: nextId.current++ });
      if (!busy.current) showNext();
    },
    [showNext],
  );

  const dismiss = useCallback(() => {
    setLeaving(true);
    setTimeout(() => {
      setCurrent(null);
      setTimeout(showNext, 300);
    }, 200);
  }, [showNext]);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(t);
  }, [current, dismiss]);

  const api = useMemo<ToastApi>(() => ({ celebrate, pending: () => queue.current.length }), [celebrate]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={s.region} role="status" aria-live="polite">
        {current && (
          <button type="button" key={current.id} className={`${s.toast} ${leaving ? s.leaving : ''}`} onClick={dismiss} data-testid="toast">
            <PartyPopper size={24} strokeWidth={2} aria-hidden="true" />
            <span>
              <p className={s.title}>{current.title}</p>
              {current.body && <p className={s.body}>{current.body}</p>}
            </span>
          </button>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast needs <ToastProvider>');
  return ctx;
}
