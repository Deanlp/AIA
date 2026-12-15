import { useEffect, useState } from 'react';
import type { ProgressStore } from './progressStore.ts';
import { cleanSnapshot, mergeSnapshots, toSnapshot } from './syncMerge.ts';

/**
 * Optional sign-in (Google or an emailed code/link), so progress follows the learner to another phone.
 * Learners who never sign in keep using the app exactly as before: everything stays on the phone.
 * Talks to the Worker's /api/auth and /api/account endpoints (worker/account.ts).
 */

export interface Account {
  email: string;
  firstName: string;
  google: boolean;
}

export interface SignInOptions {
  google: string | null;
  email: boolean;
}

export class AccountError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

const ACCOUNT_KEY = 'bg.account';
const SYNCED_AT_KEY = 'bg.syncedAt';

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { ...init, credentials: 'same-origin', headers: { 'content-type': 'application/json' } });
  } catch {
    throw new AccountError('offline');
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    if (res.status === 401 && body.error === 'not-signed-in') rememberAccount(null);
    throw new AccountError(body.error ?? 'server-error');
  }
  return body;
}

// ---------- who is signed in (kept on the phone so the app knows without asking the server) ----------

const listeners = new Set<() => void>();

export function currentAccount(): Account | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

function rememberAccount(a: Account | null) {
  try {
    if (a) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(a));
    else localStorage.removeItem(ACCOUNT_KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useAccount(): Account | null {
  const [a, setA] = useState(currentAccount);
  useEffect(() => {
    const l = () => setA(currentAccount());
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return a;
}

let optionsCache: Promise<SignInOptions> | null = null;
/** Which ways of signing in are switched on. Both off (or offline) means the app offers no sign-in. */
export function signInOptions(): Promise<SignInOptions> {
  optionsCache ??= call<SignInOptions>('/api/auth/config').catch(() => {
    optionsCache = null;
    return { google: null, email: false };
  });
  return optionsCache;
}

export function useSignInOptions(): SignInOptions | null {
  const [o, setO] = useState<SignInOptions | null>(null);
  useEffect(() => {
    let live = true;
    void signInOptions().then((x) => live && setO(x));
    return () => {
      live = false;
    };
  }, []);
  return o;
}

export const signInAvailable = (o: SignInOptions | null) => Boolean(o && (o.google || o.email));

// ---------- signing in ----------

export async function signInWithGoogle(credential: string): Promise<Account> {
  const { account } = await call<{ account: Account }>('/api/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
  rememberAccount(account);
  return account;
}

export async function emailSignInCode(email: string): Promise<void> {
  await call('/api/auth/email', { method: 'POST', body: JSON.stringify({ email }) });
}

export async function verifyEmailCode(email: string, code: string): Promise<Account> {
  const { account } = await call<{ account: Account }>('/api/auth/verify', { method: 'POST', body: JSON.stringify({ email, code }) });
  rememberAccount(account);
  return account;
}

export async function verifyEmailLink(token: string): Promise<Account> {
  const { account } = await call<{ account: Account }>('/api/auth/verify', { method: 'POST', body: JSON.stringify({ token }) });
  rememberAccount(account);
  return account;
}

/** Signs out on this phone. The progress on this phone stays here. */
export async function signOut(): Promise<void> {
  try {
    await call('/api/auth/signout', { method: 'POST' });
  } finally {
    rememberAccount(null);
  }
}

/** Removes the account and the progress saved to it. Best effort, gives up after 5 seconds. */
export async function deleteAccount(): Promise<void> {
  if (!currentAccount()) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    await fetch('/api/account', { method: 'DELETE', credentials: 'same-origin', signal: ctrl.signal });
  } catch {
    /* offline: nothing more we can do from here */
  } finally {
    clearTimeout(timer);
    rememberAccount(null);
  }
}

// ---------- progress sync ----------

let syncing: Promise<boolean> | null = null;

/**
 * Sends this phone's progress, gets back the account's merged progress (from every phone)
 * and saves it here. Returns false when not signed in or the server can't be reached.
 */
export function syncAccount(store: ProgressStore): Promise<boolean> {
  if (!currentAccount()) return Promise.resolve(false);
  syncing ??= (async () => {
    try {
      const mine = toSnapshot(await store.exportAll());
      const { snapshot, account } = await call<{ snapshot: unknown; account: Account }>('/api/account/sync', {
        method: 'POST',
        body: JSON.stringify({ snapshot: mine }),
      });
      rememberAccount(account);
      // Merge once more with what's here now, in case the learner did something while we waited.
      const now = toSnapshot(await store.exportAll());
      await store.importSnapshot(mergeSnapshots(cleanSnapshot(snapshot), now));
      try {
        localStorage.setItem(SYNCED_AT_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      return true;
    } catch {
      return false;
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

export function lastSyncedAt(): number | null {
  try {
    const v = Number(localStorage.getItem(SYNCED_AT_KEY));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function accountMessage(e: unknown): string {
  const code = e instanceof AccountError ? e.code : 'server-error';
  switch (code) {
    case 'offline':
      return "Couldn't connect. Check your data or Wi-Fi and try again.";
    case 'bad-email':
      return 'That email address doesn’t look right. Check it and try again.';
    case 'bad-code':
      return 'That code didn’t work. Check the newest email, or ask for a new code.';
    case 'too-many':
      return 'We’ve sent a few codes already. Use the newest one, or try again in an hour.';
    case 'busy':
      return 'Email sign-in is busy today. Try Google, or try again tomorrow.';
    case 'email-failed':
      return 'We couldn’t send the email. Please try again in a moment.';
    case 'google-failed':
      return 'Google sign-in didn’t work. Please try again.';
    default:
      return 'Something went wrong. Please try again in a moment.';
  }
}

/** Label for the button that opens "About my progress": invites sign-in when it's offered. */
export function useProgressButtonLabel(): string {
  const account = useAccount();
  const options = useSignInOptions();
  if (account) return 'My account';
  return signInAvailable(options) ? 'Save my progress' : 'About my progress';
}
