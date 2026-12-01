import type { ProgressStore } from './progressStore.ts';
import { dayKey, now } from './time.ts';

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function permissionState(): NotificationPermission | 'unsupported' {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

/**
 * Only ever called from the PermissionPrompt's primary button, so the OS dialog never
 * appears without our in-app explanation first.
 */
export async function requestOsPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.requestPermission();
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * v1 reminders: no push server. When the app is opened we check whether today's reminder time
 * has passed without a session and, if so, ask the service worker to show one notification
 * (at most one a day). While the app stays open we also set a timer for later today.
 */
export async function checkReminder(store: ProgressStore): Promise<void> {
  if (permissionState() !== 'granted') return;
  const settings = await store.getSettings();
  const time = settings?.reminderTime;
  if (!time) return;
  const at = now();
  const today = dayKey(at);
  if (settings.lastReminderDay === today) return;
  const sessions = await store.allSessions();
  if (sessions.some((s) => dayKey(s.startedAt) === today)) return;
  const d = new Date(at);
  const nowMin = d.getHours() * 60 + d.getMinutes();
  const due = minutesOf(time);
  clearTimeout(timer);
  if (nowMin >= due) {
    await show(time);
    await store.saveSettings({ lastReminderDay: today });
  } else {
    timer = setTimeout(() => void checkReminder(store), (due - nowMin) * 60 * 1000);
  }
}

async function show(time: string) {
  const title = 'Your 2-minute lesson is ready';
  const body = `It's ${time}. One short lesson, then you're done for today.`;
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) await reg.showNotification(title, { body, icon: '/icons/icon-192.png', tag: 'daily-reminder' });
  else new Notification(title, { body });
}
