# The app's old address

The app lived at `smme-ai-academy.dean-lepere.workers.dev` until 28 December 2026. It's now at `learn.dean-lepere.workers.dev`. This folder is a small static site for the old address. It sends learners on, with their progress. It has no build step and no packages.

A browser keeps saved progress separately for each web address, so without this the app starts empty at the new one.

| File | What it does |
|---|---|
| `public/index.html`, `public/move.js` | The page every old link opens |
| `public/sw.js` | Replaces the old app's service worker, so phones that have the app saved see the page too |
| `wrangler.jsonc` | A Worker of its own, called `smme-ai-academy`, built from the branch `smme-ai-academy-app` |

## What happens

1. **Nothing saved here:** straight to the same page at the new address, `/?buddy=CODE` included.
2. **Progress saved here:** the page offers "Bring my progress". The tap opens the new address's `/move` (`../move.html`, `../src/move.ts`) in a new tab and hands the progress over with `postMessage`. The new address adds it to what it has (`../src/lib/moveProgress.ts`), saves it in one go and answers. Only then is it marked as moved here. Nothing goes to a server or into a link.
3. **It fails or is cut off:** the progress is still here, and trying again changes nothing that already moved.
4. **Later visits:** straight on. Only something newer than the last hand-over is offered, so what a learner deletes at the new address doesn't come back.
5. **A saved app on an iPhone's home screen:** it has storage of its own that no other page can reach. The learner can keep using the old app with the lessons saved on it, or start at the new address.
6. **A phone with the old app's service worker:** the first visit still shows the old app and fetches `sw.js`. The next visit shows this page. A lesson that is open isn't interrupted.

The old progress stays here unchanged. "Delete everything" at the new address comes by `/?delete-copy` to remove it too, and goes straight back.

**Why a new tab and not a hidden frame:** Safari gives a frame its own storage, even between two addresses of the same site ([WebKit bug 225297](https://bugs.webkit.org/show_bug.cgi?id=225297)). The hand-over seems to work there, and then the app is empty.

## Try it on your computer

The two addresses are written in `public/move.js` (`NEW`), `public/_headers` and `../src/lib/moveProgress.ts` (`VITE_OLD_ORIGIN` replaces it at build time). Serve both on `localhost` with different ports, and put those addresses in.
