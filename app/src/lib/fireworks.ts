/**
 * The fireworks as plain numbers: when each burst starts, and where every spark is at a given time.
 * Nothing here draws, so the limits (sparks, length, bursts per second) can be tested.
 * Times are in milliseconds, places are fractions of the canvas.
 */

export interface Spark {
  angle: number;
  /** How far it flies, as a share of the burst's reach. */
  push: number;
  life: number;
  size: number;
  colour: string;
}

export interface Burst {
  /** When it opens, counted from the start of the show. */
  at: number;
  x: number;
  y: number;
  /** How long a rocket climbs before it opens. 0 for a burst straight from a tapped badge. */
  climb: number;
  sparks: Spark[];
}

export interface SparkState {
  /** Pixels from the middle of the burst. */
  dx: number;
  dy: number;
  alpha: number;
}

/** page: over a finished lesson. message: behind the message at the top. badge: around the floating badge. */
export type ShowKind = 'page' | 'message' | 'badge';

/** Two colours per burst. On a page, one light and one dark, so it shows in every course's colour. */
type Pair = readonly [string, string];
const ANY_ROOM: readonly Pair[] = [
  ['#fffcf7', '#16204d'],
  ['#fbb162', '#a3311f'],
  ['#ffd3da', '#1f3fd1'],
  ['#fffcf7', '#a3311f'],
];
const NIGHT: readonly Pair[] = [
  ['#fbb162', '#f3ede6'],
  ['#ff9486', '#fbb162'],
  ['#a9bbff', '#f3ede6'],
  ['#ffb7c3', '#fbb162'],
];

const PLACES: Record<ShowKind, readonly { at: number; x: number; y: number }[]> = {
  page: [
    { at: 350, x: 0.26, y: 0.26 },
    { at: 750, x: 0.76, y: 0.2 },
    { at: 1150, x: 0.5, y: 0.38 },
    { at: 1550, x: 0.3, y: 0.16 },
  ],
  message: [
    { at: 300, x: 0.24, y: 0.24 },
    { at: 700, x: 0.76, y: 0.2 },
  ],
  badge: [
    { at: 450, x: 0.2, y: 0.18 },
    { at: 850, x: 0.82, y: 0.24 },
    { at: 1250, x: 0.16, y: 0.5 },
    { at: 1650, x: 0.8, y: 0.54 },
  ],
};

export const SPARKS = 44;
export const SPARKS_LITE = 22;
const MIN_LIFE = 800;
const MAX_LIFE = 1200;
const FADE_IN = 80;
/** How far behind itself a spark's trail reaches, in milliseconds. */
export const TRAIL = 130;

/** One burst: sparks evenly round the circle, a little uneven so it doesn't look like a wheel. */
export function makeBurst(place: { at: number; x: number; y: number; climb?: number }, colours: Pair, sparks: number, random: () => number): Burst {
  return {
    at: place.at,
    x: place.x,
    y: place.y,
    climb: place.climb ?? 0,
    sparks: Array.from({ length: sparks }, (_, i) => ({
      angle: ((i + random() * 0.8) / sparks) * Math.PI * 2,
      push: 0.25 + random() * 0.75,
      life: MIN_LIFE + random() * (MAX_LIFE - MIN_LIFE),
      size: 2.5 + random() * 2,
      colour: colours[i % 2]!,
    })),
  };
}

export function planShow(kind: ShowKind, lite: boolean, random: () => number = Math.random): Burst[] {
  const colours = kind === 'badge' ? NIGHT : ANY_ROOM;
  return PLACES[kind].map((p, i) => makeBurst({ ...p, climb: 300 }, colours[i % colours.length]!, lite ? SPARKS_LITE : SPARKS, random));
}

/** The burst from tapping the floating badge again. */
export function tapBurst(at: number, place: { x: number; y: number }, lite: boolean, random: () => number = Math.random): Burst {
  return makeBurst({ at, ...place }, NIGHT[Math.floor(random() * NIGHT.length)] ?? NIGHT[0]!, lite ? SPARKS_LITE : SPARKS, random);
}

export function burstEnd(b: Burst): number {
  return b.at + Math.max(...b.sparks.map((s) => s.life));
}

/** Where a spark is `t` ms after its burst opened, or null when it isn't there (yet, or any more). */
export function sparkAt(s: Spark, t: number, reach: number): SparkState | null {
  if (t < 0 || t >= s.life) return null;
  const sec = t / 1000;
  const flown = reach * s.push * (1 - Math.exp(-3.2 * sec));
  // Fades in as well as out: no spark ever snaps on.
  const alpha = Math.min(1, t / FADE_IN) * Math.min(1, ((s.life - t) / s.life) * 2.5);
  return { dx: Math.cos(s.angle) * flown, dy: Math.sin(s.angle) * flown + reach * 0.35 * sec * sec, alpha };
}

export const MAX_BURSTS_PER_SECOND = 3;

/**
 * Keeps every kind of fireworks together under the flashing limit (WCAG 2.3.1): at most three bursts
 * in any one second, however fast someone taps.
 */
export function burstLimiter(): (at: number) => boolean {
  let recent: number[] = [];
  return (at) => {
    recent = recent.filter((t) => at - t < 1000);
    if (recent.length >= MAX_BURSTS_PER_SECOND) return false;
    recent.push(at);
    return true;
  };
}

/** Phones that get half the sparks. Browsers that don't say (iPhones) get the full show. */
export function isLitePhone(nav: { deviceMemory?: number; hardwareConcurrency?: number }): boolean {
  return (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
}
