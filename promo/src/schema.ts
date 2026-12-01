import { z } from 'zod';

export const promoSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  course: z.string(),
  week: z.number(),
  n: z.number(),
  theme: z.string(),
  title: z.string(),
  minutes: z.number(),
  hook: z.string(),
  teach: z.string(),
  recap: z.string(),
  brand: z.string(),
  ctaTitle: z.string(),
  ctaLine: z.string(),
  url: z.string(),
});

export type PromoProps = z.infer<typeof promoSchema>;

export const FPS = 30;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Reading-paced scene lengths (frames): about 3 words a second plus a beat, within limits. */
export function sceneFrames(p: Pick<PromoProps, 'hook' | 'teach' | 'recap'>) {
  const secs = (text: string, min: number, max: number) => Math.min(max, Math.max(min, words(text) / 3 + 1.5));
  return {
    hook: Math.round(secs(p.hook, 4, 10) * FPS),
    teach: Math.round(secs(p.teach, 5, 14) * FPS),
    recap: Math.round(secs(p.recap, 4, 8) * FPS),
    cta: Math.round(3.5 * FPS),
  };
}

export function totalFrames(p: Pick<PromoProps, 'hook' | 'teach' | 'recap'>) {
  const f = sceneFrames(p);
  return f.hook + f.teach + f.recap + f.cta;
}
