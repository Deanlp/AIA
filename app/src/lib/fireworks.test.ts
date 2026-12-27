import { describe, expect, it } from 'vitest';
import { burstEnd, burstLimiter, isLitePhone, MAX_BURSTS_PER_SECOND, planShow, sparkAt, tapBurst, type ShowKind } from './fireworks.ts';

const KINDS: ShowKind[] = ['page', 'message', 'badge'];
/** The unluckiest dice, and an ordinary run. */
const DICE = [() => 0, () => 0.999999, () => 0.5];

describe('the fireworks stay within their limits', () => {
  it('uses at most 200 sparks, and half that on a cheap phone', () => {
    for (const kind of KINDS) {
      const count = (lite: boolean) => planShow(kind, lite).reduce((n, b) => n + b.sparks.length, 0);
      expect(count(false)).toBeLessThanOrEqual(200);
      expect(count(true)).toBe(count(false) / 2);
    }
  });

  it('is over within 3 seconds', () => {
    for (const kind of KINDS) for (const dice of DICE) expect(Math.max(...planShow(kind, false, dice).map(burstEnd))).toBeLessThanOrEqual(3000);
  });

  it('never plans more than 3 bursts in any one second', () => {
    for (const kind of KINDS) {
      const at = planShow(kind, false).map((b) => b.at);
      for (const from of at) expect(at.filter((t) => t >= from && t < from + 1000).length).toBeLessThanOrEqual(MAX_BURSTS_PER_SECOND);
    }
  });

  it('holds the same limit however fast someone taps', () => {
    const allowed = burstLimiter();
    const lit: number[] = [];
    for (let t = 0; t < 5000; t += 50) if (allowed(t)) lit.push(t);
    for (const from of lit) expect(lit.filter((t) => t >= from && t < from + 1000).length).toBeLessThanOrEqual(MAX_BURSTS_PER_SECOND);
    // It still answers taps once a second has passed.
    expect(lit.length).toBeGreaterThanOrEqual(15);
  });

  it('fades every spark in and out, so nothing snaps on or off', () => {
    for (const b of planShow('page', false)) {
      for (const s of b.sparks) {
        expect(sparkAt(s, -1, 100)).toBeNull();
        expect(sparkAt(s, 0, 100)!.alpha).toBe(0);
        expect(sparkAt(s, s.life / 2, 100)!.alpha).toBeCloseTo(1);
        expect(sparkAt(s, s.life - 1, 100)!.alpha).toBeLessThan(0.01);
        expect(sparkAt(s, s.life, 100)).toBeNull();
      }
    }
  });
});

describe('where the sparks go', () => {
  it('flies outwards, no further than the reach', () => {
    const s = { angle: 0, push: 1, life: 1000, size: 2, colour: '#fff' };
    const out = [100, 300, 600, 900].map((t) => sparkAt(s, t, 100)!.dx);
    expect(out).toEqual([...out].sort((a, b) => a - b));
    expect(out.at(-1)).toBeLessThanOrEqual(100);
  });

  it('opens a tapped burst straight away, where the badge is', () => {
    const b = tapBurst(1234, { x: 0.5, y: 0.4 }, true);
    expect(b).toMatchObject({ at: 1234, x: 0.5, y: 0.4, climb: 0 });
  });
});

describe('which phones get the lighter show', () => {
  it('goes by memory and cores, and gives the full show when the browser does not say', () => {
    expect(isLitePhone({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe(true);
    expect(isLitePhone({ deviceMemory: 8, hardwareConcurrency: 4 })).toBe(true);
    expect(isLitePhone({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe(false);
    expect(isLitePhone({})).toBe(false);
  });
});
