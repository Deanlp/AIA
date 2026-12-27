import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getStore, type ProgressStore } from './lib/progressStore.ts';
import type { Settings } from './lib/types.ts';
import { badgeDef, type BadgeDef } from './lib/badges.ts';
import { now } from './lib/time.ts';
import { habitBadges } from './lib/rewards.ts';
import { useToast } from './components/CelebrationToast.tsx';
import { currentAccount, syncAccount } from './lib/account.ts';

interface AppApi {
  store: ProgressStore;
  settings: Settings | null;
  ready: boolean;
  unseenRewards: number;
  refresh: () => Promise<void>;
  saveSettings: (patch: Partial<Omit<Settings, 'learnerId'>>) => Promise<Settings>;
  /** Awards badges; returns the new ones. With celebrate=true each new one is queued as a toast. */
  award: (ids: string[], celebrate?: boolean) => Promise<BadgeDef[]>;
}

const Ctx = createContext<AppApi | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const store = getStore();
  const toast = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [ready, setReady] = useState(false);
  const [unseenRewards, setUnseen] = useState(0);

  const refresh = useCallback(async () => {
    const st = (await store.getSettings()) ?? null;
    const badges = await store.allBadges();
    setSettings(st);
    setUnseen(badges.filter((b) => b.earnedAt > (st?.rewardsSeenAt ?? 0)).length);
    setReady(true);
  }, [store]);

  useEffect(() => {
    void (async () => {
      // Learners from before the habit badges get the ones their history already earns (shown as new in Rewards).
      try {
        const [sessions, progress] = await Promise.all([store.allSessions(), store.allProgress()]);
        const at = now();
        for (const id of habitBadges(sessions, progress, at)) await store.addBadge(id, at);
      } catch {
        /* never block start-up */
      }
      await refresh();
      // Signed-in learners: bring in progress from their other phones (in the background, offline is fine).
      if (currentAccount() && location.pathname !== '/signin' && (await syncAccount(store))) await refresh();
    })();
  }, [refresh, store]);

  // Signed-in learners: save progress to the account when the app goes to the background (at most once a minute).
  useEffect(() => {
    let last = 0;
    const onHide = () => {
      if (document.visibilityState !== 'hidden' || !currentAccount() || Date.now() - last < 60_000) return;
      last = Date.now();
      void syncAccount(store);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [store]);

  const saveSettings = useCallback(
    async (patch: Partial<Omit<Settings, 'learnerId'>>) => {
      const next = await store.saveSettings(patch);
      setSettings(next);
      if (patch.rewardsSeenAt) setUnseen(0);
      return next;
    },
    [store],
  );

  const award = useCallback(
    async (ids: string[], celebrate = false) => {
      const fresh: BadgeDef[] = [];
      for (const id of ids) {
        const def = badgeDef(id);
        if (def && (await store.addBadge(id, now()))) fresh.push(def);
      }
      if (fresh.length) setUnseen((n) => n + fresh.length);
      if (celebrate) for (const b of fresh) toast.celebrate({ title: `You earned “${b.name}”`, body: b.line, badge: b });
      return fresh;
    },
    [store, toast],
  );

  const api = useMemo<AppApi>(
    () => ({ store, settings, ready, unseenRewards, refresh, saveSettings, award }),
    [store, settings, ready, unseenRewards, refresh, saveSettings, award],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useApp(): AppApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp needs <AppStateProvider>');
  return ctx;
}
