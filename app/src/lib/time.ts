export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

const OFFSET_KEY = 'aia.dev.timeOffsetMs';

/**
 * Current time in ms. Honours a local-only offset so tests and /dev can simulate "a day later".
 * Nothing leaves the device; the offset lives in localStorage.
 */
export function now(): number {
  try {
    return Date.now() + (Number(globalThis.localStorage?.getItem(OFFSET_KEY) ?? 0) || 0);
  } catch {
    return Date.now();
  }
}

export function setTimeOffset(ms: number): void {
  try {
    localStorage.setItem(OFFSET_KEY, String(ms));
  } catch {
    /* ignore */
  }
}

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 24-hour time, e.g. "20:00". */
export function formatTime(hhmm: string): string {
  return hhmm;
}

/** South African date, e.g. "1 December 2026". */
export function formatDate(ms: number): string {
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }).format(ms);
}

/** Rand with a space as the thousands separator: R1 499 */
export function formatRand(amount: number): string {
  const s = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `R${s}`;
}
