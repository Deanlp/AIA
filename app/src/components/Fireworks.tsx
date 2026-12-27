import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { burstEnd, burstLimiter, isLitePhone, planShow, sparkAt, tapBurst, TRAIL, type Burst, type ShowKind } from '../lib/fireworks.ts';

export interface FireworksHandle {
  /** One more burst, at a place given as fractions of the canvas. */
  burst: (place: { x: number; y: number }) => void;
}

interface Props {
  kind: ShowKind;
  className?: string;
  onDone?: () => void;
  ref?: Ref<FireworksHandle>;
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shared, so two shows on screen together still keep to the limit. */
const allowed = burstLimiter();

/**
 * One show of fireworks on a see-through canvas. Touches go straight through it, it draws nothing
 * once the last spark is out, and with reduced motion it draws nothing at all.
 */
export function Fireworks({ kind, className, onDone, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const add = useRef<FireworksHandle['burst']>(() => {});
  const done = useRef(onDone);
  done.current = onDone;
  useImperativeHandle(ref, () => ({ burst: (place) => add.current(place) }), []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || reducedMotion()) {
      done.current?.();
      return;
    }
    const lite = isLitePhone(navigator as { deviceMemory?: number; hardwareConcurrency?: number });
    const scale = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
    const start = performance.now();
    let bursts: Burst[] = planShow(kind, lite);
    /** Bursts that have been let through the limiter and are opening. */
    const open = new Set<Burst>();
    let frame = 0;

    const draw = () => {
      const t = performance.now() - start;
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Setting the size also clears the canvas, and follows a phone that is turned.
      const pw = Math.round(w * scale);
      const ph = Math.round(h * scale);
      if (el.width !== pw || el.height !== ph) {
        el.width = pw;
        el.height = ph;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      const reach = Math.min(w, h) * 0.5;
      bursts = bursts.filter((b) => {
        if (t < b.at || open.has(b)) return t < burstEnd(b);
        // Late (the app was in the background) or over the limit: leave it out.
        if (t - b.at > 300 || !allowed(performance.now())) return false;
        open.add(b);
        return true;
      });
      for (const b of bursts) {
        const x = b.x * w;
        const y = b.y * h;
        if (t < b.at) {
          const climbed = 1 - (b.at - t) / b.climb;
          if (climbed <= 0) continue;
          const eased = 1 - (1 - climbed) ** 2;
          const from = y + reach * 1.2 * (1 - eased);
          ctx.globalAlpha = climbed * 0.8;
          ctx.strokeStyle = b.sparks[0]!.colour;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x, from + 18 * (1 - climbed) + 4);
          ctx.lineTo(x, from);
          ctx.stroke();
          continue;
        }
        for (const s of b.sparks) {
          const now = sparkAt(s, t - b.at, reach);
          if (!now) continue;
          const tail = sparkAt(s, Math.max(0, t - b.at - TRAIL), reach) ?? now;
          ctx.globalAlpha = now.alpha;
          ctx.strokeStyle = s.colour;
          ctx.lineWidth = s.size;
          ctx.beginPath();
          ctx.moveTo(x + tail.dx, y + tail.dy);
          ctx.lineTo(x + now.dx, y + now.dy);
          ctx.stroke();
        }
      }
      if (bursts.length > 0) {
        frame = requestAnimationFrame(draw);
      } else {
        frame = 0;
        ctx.clearRect(0, 0, w, h);
        done.current?.();
      }
    };
    add.current = (place) => {
      bursts.push(tapBurst(performance.now() - start, place, lite));
      if (!frame) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      add.current = () => {};
    };
  }, [kind]);

  return <canvas ref={canvas} className={className} aria-hidden="true" data-testid="fireworks" />;
}
