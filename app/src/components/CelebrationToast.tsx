import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PartyPopper } from 'lucide-react';
import { Fireworks } from './Fireworks.tsx';
import type { BadgeDef } from '../lib/badges.ts';
import s from './Toast.module.css';

export interface ToastItem {
  id: number;
  title: string;
  body?: string;
  /** The badge this is about: adds a short burst of fireworks, and a tap opens the badge. */
  badge?: BadgeDef;
}

interface ToastApi {
  celebrate: (t: Omit<ToastItem, 'id'>) => void;
  /** Opens the full-screen celebration on one badge, or on the shelf of all of them. */
  showBadge: (badge?: BadgeDef) => void;
  /** For tests and the dev page. */
  pending: () => number;
}

const ToastContext = createContext<ToastApi | null>(null);

/** What is open full screen, for BadgeCelebrationLayer. Apart from the API, so opening a badge doesn't redraw every screen. */
interface OpenBadge {
  open: { badge?: BadgeDef } | null;
  close: () => void;
}
const OpenBadgeContext = createContext<OpenBadge>({ open: null, close: () => {} });

export const TOAST_MS = 4000;

/**
 * Global celebration queue. Shows exactly one toast at a time: it drops in, stays 4s or
 * until tapped, then the next one comes after a short calm gap. They wait while a badge is
 * open full screen.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const queue = useRef<ToastItem[]>([]);
  const nextId = useRef(1);
  const [current, setCurrent] = useState<ToastItem | null>(null);
  const [leaving, setLeaving] = useState(false);
  const busy = useRef(false);
  const [celebration, setCelebration] = useState<OpenBadge['open']>(null);
  const held = useRef(false);

  const showNext = useCallback(() => {
    const next = held.current ? null : (queue.current.shift() ?? null);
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

  const showBadge = useCallback((badge?: BadgeDef) => {
    held.current = true;
    setCelebration({ badge });
  }, []);

  const closeBadge = useCallback(() => {
    held.current = false;
    setCelebration(null);
    if (!busy.current) showNext();
  }, [showNext]);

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

  const api = useMemo<ToastApi>(() => ({ celebrate, showBadge, pending: () => queue.current.length }), [celebrate, showBadge]);

  const openBadge = useMemo<OpenBadge>(() => ({ open: celebration, close: closeBadge }), [celebration, closeBadge]);

  return (
    <ToastContext.Provider value={api}>
      <OpenBadgeContext.Provider value={openBadge}>{children}</OpenBadgeContext.Provider>
      {current?.badge && <Fireworks key={current.id} kind="message" className={s.fireworks} />}
      <div className={s.region} role="status" aria-live="polite">
        {current && (
          <button
            type="button"
            key={current.id}
            className={`${s.toast} ${leaving ? s.leaving : ''}`}
            onClick={() => {
              if (current.badge) showBadge(current.badge);
              dismiss();
            }}
            data-testid="toast"
          >
            <PartyPopper size={24} strokeWidth={2} aria-hidden="true" />
            <span>
              <p className={s.title}>{current.title}</p>
              {current.body && <p className={s.body}>{current.body}</p>}
              {current.badge && <p className={s.hint}>Tap to see your badge</p>}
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

export function useOpenBadge(): OpenBadge {
  return useContext(OpenBadgeContext);
}
