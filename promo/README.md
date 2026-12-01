# Lesson promo clips (Remotion)

Short vertical videos (1080×1920, 30 fps, about 20–30 s, silent) made from the app's course pack. Each clip has four scenes: the lesson's **hook**, its first **teach** screen on a paper card, the **recap** on the reward (chocolate) card, and a **call to action**. Each course's clips use that course's room colours, and the fonts are Newsreader and Instrument Sans, as in the app.

The content comes from `../app/content/` and goes through the app's own loader and validator. A lesson that breaks the template rules stops the render.

## Run

```bash
cd promo
npm install
npm run studio                 # preview and tweak in the browser (Remotion Studio)
npm run render -- safe-w1-l1   # one clip: out/promo-safe-w1-l1.mp4
npm run render                 # all 136 clips (about 35 s each on one machine)
npm run still -- sb-w1-l1      # poster frame PNG
```

If Remotion can't download its own browser, point it at a local one, for example `REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render`.

**Before posting:**
- Set the real app address in `promo.config.json` (`url` is a TODO placeholder).
- The clips are silent on purpose (sound is optional everywhere).

## Rendering on a server

`scripts/render.ts` uses Remotion's Node APIs (`bundle` + `renderMedia`), so it runs as-is on any server or CI runner with Node 22, for example a scheduled GitHub Action that renders new lessons. For on-demand renders at scale, the same composition deploys unchanged to **Remotion Lambda** (AWS) or **Cloudflare Containers**. Both need an account and cost money per render, so they aren't set up yet.

## Licence

Remotion is free for individuals and for companies with up to 3 employees. Larger companies need a Remotion company licence. Check this before commercial use.
