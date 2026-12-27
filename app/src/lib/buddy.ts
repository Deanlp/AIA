import type { ProgressStore } from './progressStore.ts';
import type { Settings } from './types.ts';
import { learnedDays } from './streak.ts';
import { config } from '../config.ts';

/**
 * Buddy mode: two learners see whether the other learned today and keep a shared streak.
 * Talks to the Worker's /api/buddy endpoints. Nothing is sent until the learner invites or joins a buddy,
 * and then only a first name and the dates they learned.
 */

export interface BuddyStatus {
  firstName: string;
  days: string[];
}

export class BuddyError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

const PENDING_KEY = 'bg.buddyInvite';
const API = '/api/buddy';

/** Called once at start-up: keeps a ?buddy=CODE from the invite link until the learner answers it. */
export function captureInviteFromUrl(): void {
  try {
    const url = new URL(location.href);
    const code = url.searchParams.get('buddy');
    if (!code) return;
    localStorage.setItem(PENDING_KEY, code.trim().toUpperCase().slice(0, 16));
    url.searchParams.delete('buddy');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    /* ignore */
  }
}

export function pendingInvite(): string | null {
  try {
    return localStorage.getItem(PENDING_KEY);
  } catch {
    return null;
  }
}

export function clearPendingInvite(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}

async function call<T>(path: string, init: RequestInit & { auth?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (init.auth) headers.authorization = `Bearer ${init.auth}`;
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { ...init, headers });
  } catch {
    throw new BuddyError('offline');
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new BuddyError(body.error ?? 'server-error');
  return body;
}

/** Registers with the buddy server the first time it's needed. */
async function ensureAuth(store: ProgressStore, settings: Settings | null, firstName: string): Promise<string> {
  if (settings?.buddyAuth) return settings.buddyAuth;
  const { id, secret } = await call<{ id: string; secret: string }>('/register', { method: 'POST', body: JSON.stringify({ firstName }) });
  const auth = `${id}.${secret}`;
  await store.saveSettings({ buddyAuth: auth });
  return auth;
}

/** The days this learner finished a session or a lesson, newest 60. */
async function myDays(store: ProgressStore): Promise<string[]> {
  return [...learnedDays(await store.allSessions(), await store.allProgress())].sort().slice(-60);
}

/** Makes an invite and returns the link to share. */
export async function createInviteLink(store: ProgressStore, settings: Settings | null, firstName: string): Promise<string> {
  const auth = await ensureAuth(store, settings, firstName);
  await call('/sync', { method: 'POST', auth, body: JSON.stringify({ days: await myDays(store), firstName }) });
  const { code } = await call<{ code: string }>('/invite', { method: 'POST', auth });
  return `${location.origin}/?buddy=${code}`;
}

/** Shares the invite link; falls back to copying it. */
export async function shareInvite(link: string, firstName: string): Promise<'shared' | 'copied' | 'cancelled'> {
  const from = firstName ? `${firstName} here. ` : '';
  const text = `${from}Learn AI with me on ${config.appName}: ${config.dailyTime}, and we can keep a streak going together.`;
  if (navigator.share) {
    try {
      await navigator.share({ text, url: link });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  await navigator.clipboard?.writeText(`${text} ${link}`);
  return 'copied';
}

/** Who sent an invite, or null when it has expired or doesn't exist. */
export async function inviteFrom(code: string): Promise<string | null> {
  try {
    const { firstName } = await call<{ firstName: string }>(`/invite/${encodeURIComponent(code)}`);
    return firstName;
  } catch (e) {
    if (e instanceof BuddyError && e.code === 'not-found') return null;
    throw e;
  }
}

export async function acceptInvite(store: ProgressStore, settings: Settings | null, code: string, firstName: string): Promise<BuddyStatus> {
  const auth = await ensureAuth(store, settings, firstName);
  await call('/sync', { method: 'POST', auth, body: JSON.stringify({ days: await myDays(store), firstName }) });
  const { buddy } = await call<{ buddy: BuddyStatus }>('/accept', { method: 'POST', auth, body: JSON.stringify({ code }) });
  clearPendingInvite();
  await saveBuddy(store, buddy);
  return buddy;
}

async function saveBuddy(store: ProgressStore, buddy: BuddyStatus | null): Promise<Settings> {
  return store.saveSettings({ buddyName: buddy?.firstName, buddyDays: buddy?.days, buddyCheckedAt: Date.now() });
}

/**
 * Sends this learner's days and gets the buddy's. Returns undefined when buddy mode is off
 * or the server can't be reached (the last saved buddy status stays in Settings).
 */
export async function syncBuddy(store: ProgressStore): Promise<BuddyStatus | null | undefined> {
  const settings = await store.getSettings();
  if (!settings?.buddyAuth) return undefined;
  try {
    const { buddy } = await call<{ buddy: BuddyStatus | null }>('/sync', {
      method: 'POST',
      auth: settings.buddyAuth,
      body: JSON.stringify({ days: await myDays(store), firstName: settings.firstName ?? '' }),
    });
    await saveBuddy(store, buddy);
    return buddy;
  } catch (e) {
    // The server no longer knows this phone (data deleted there): start fresh next time.
    if (e instanceof BuddyError && e.code === 'not-signed-in') {
      await store.saveSettings({ buddyAuth: undefined });
      await saveBuddy(store, null);
      return null;
    }
    return undefined;
  }
}

export async function leaveBuddy(store: ProgressStore): Promise<void> {
  const settings = await store.getSettings();
  if (settings?.buddyAuth) await call('/leave', { method: 'POST', auth: settings.buddyAuth });
  await saveBuddy(store, null);
}

/** Removes this learner's buddy data from the server. Best effort, gives up after 5 seconds. */
export async function deleteBuddyData(auth: string | undefined): Promise<void> {
  if (!auth) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    await fetch(`${API}/me`, { method: 'DELETE', headers: { authorization: `Bearer ${auth}` }, signal: ctrl.signal });
  } catch {
    /* offline: nothing more we can do from here */
  } finally {
    clearTimeout(timer);
  }
}

export function buddyMessage(e: unknown): string {
  const code = e instanceof BuddyError ? e.code : 'server-error';
  switch (code) {
    case 'offline':
      return "Couldn't connect. Check your data or Wi-Fi and try again.";
    case 'not-found':
      return 'This invite has expired. Ask your friend to send a new one.';
    case 'own-invite':
      return "That's your own invite. Send it to a friend instead.";
    case 'you-have-a-buddy':
      return 'You already have a buddy. Stop learning with them first (in Rewards).';
    case 'they-have-a-buddy':
      return 'Your friend is already learning with someone else.';
    default:
      return 'Something went wrong. Please try again in a moment.';
  }
}
