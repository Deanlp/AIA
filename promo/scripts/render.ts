/**
 * Server-side render with Remotion's Node APIs.
 *   npm run render              -> out/promo-<id>.mp4 for every ready lesson
 *   npm run render -- w1-l3     -> one lesson
 *   npm run still               -> out/promo-<id>.png poster frame (teach card) per lesson
 */
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia, renderStill } from '@remotion/renderer';

const args = process.argv.slice(2);
const still = args.includes('--still');
const only = args.filter((a) => !a.startsWith('--'));
const root = path.resolve(new URL('..', import.meta.url).pathname);
const browserExecutable = process.env.REMOTION_BROWSER ?? null;

mkdirSync(path.join(root, 'out'), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const comps = (await getCompositions(serveUrl, { browserExecutable })).filter(
  (c) => c.id.startsWith('promo-') && (only.length === 0 || only.includes(c.id.replace('promo-', ''))),
);
if (comps.length === 0) throw new Error(`No compositions match ${only.join(', ')}`);

for (const c of comps) {
  const started = Date.now();
  if (still) {
    const out = path.join(root, 'out', `${c.id}.png`);
    const f = Math.round(c.fps * 0.6) + Math.round((c.durationInFrames - c.fps * 3.5) * 0.4);
    await renderStill({ serveUrl, composition: c, output: out, frame: f, browserExecutable });
    console.log(`${out}`);
  } else {
    const out = path.join(root, 'out', `${c.id}.mp4`);
    let last = -1;
    await renderMedia({
      serveUrl,
      composition: c,
      codec: 'h264',
      crf: 23,
      outputLocation: out,
      browserExecutable,
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 10) * 10;
        if (pct !== last) process.stdout.write(`${c.id} ${(last = pct)}%\n`);
      },
    });
    console.log(`${c.id} done in ${((Date.now() - started) / 1000).toFixed(0)}s -> ${path.relative(root, out)} (${(c.durationInFrames / c.fps).toFixed(1)}s)`);
  }
}
if (!existsSync(path.join(root, 'out'))) process.exit(1);
