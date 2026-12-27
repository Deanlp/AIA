/** Keep the original cache name and URL keys: existing downloads are the fallback. */
export const LESSON_CACHE = 'lessons-v2';
export const REFRESH_SAVED_WEEKS = 'laia:refresh-saved-weeks';
const INTEGRITY_HEADER = 'X-LAIA-Week-Integrity';
const NETWORK_TIMEOUT_MS = 4_000;

/** The build's digest changes even for edits that don't affect the bundled course index. */
export function createWeekCache(
  storage: Pick<CacheStorage, 'has' | 'open'>,
  request: typeof fetch,
  releases: ReadonlyMap<string, string>,
  networkTimeout = NETWORK_TIMEOUT_MS,
) {
  const pending = new Map<string, Promise<Response>>();
  let refresh: Promise<void> | undefined;
  let refreshRequested = false;
  const open = () => storage.open(LESSON_CACHE);

  /**
   * Straight after an update, the worker from before it can still be in charge. The site
   * already has the new week, so it fails the old digest. With no saved copy, show that week
   * once, and don't save it: only the worker that knows its digest may do that.
   */
  async function openUnchecked(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), networkTimeout);
    try {
      const res = await request(url, { cache: 'no-store', signal: controller.signal });
      if (res.status !== 200) throw new Error('Week unavailable');
      const body = await res.text();
      // An unknown address gets the home page with status 200, which isn't a week.
      JSON.parse(body);
      return new Response(body, { headers: { 'Content-Type': 'application/json' } });
    } catch {
      return new Response(null, { status: 503 });
    } finally {
      clearTimeout(timeout);
    }
  }

  async function load(url: string, integrity: string, existingCache?: Cache): Promise<Response> {
    const cache = existingCache ?? await open().catch(() => undefined);
    const saved = await cache?.match(url).catch(() => undefined);
    if (saved?.headers.get(INTEGRITY_HEADER) === integrity) return saved;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), networkTimeout);
    let answered = false;
    try {
      // Bypass the HTTP cache; do not stamp a stale CDN response, a SPA fallback,
      // or a partial download as current. Fetch checks integrity before resolving.
      const res = await request(url, { cache: 'no-store', integrity, signal: controller.signal });
      answered = true;
      if (res.status !== 200) throw new Error('Week unavailable');
      const body = await res.arrayBuffer();
      const next = new Response(body, {
        headers: { 'Content-Type': 'application/json', [INTEGRITY_HEADER]: integrity },
      });
      // Replace only after validation and a complete download. A cache write
      // failure must not prevent the learner from opening the online lesson.
      await cache?.put(url, next.clone()).catch(() => undefined);
      return next;
    } catch {
      if (saved) return saved;
      // A failed digest looks the same as no connection, so ask once more to find out.
      // An error page or a slow connection already gave its answer.
      if (answered || controller.signal.aborted) return new Response(null, { status: 503 });
      return await openUnchecked(url);
    } finally {
      clearTimeout(timeout);
    }
  }

  async function read(url: string, existingCache?: Cache): Promise<Response> {
    const integrity = releases.get(url);
    if (!integrity) return new Response(null, { status: 404 });
    let task = pending.get(url);
    if (!task) {
      task = load(url, integrity, existingCache).finally(() => pending.delete(url));
      pending.set(url, task);
    }
    return (await task).clone();
  }

  async function refreshStale() {
    // A background refresh must not recreate downloads after Delete everything.
    if (!await storage.has(LESSON_CACHE)) return;
    const cache = await open();
    const saved = (await cache.keys()).map((key) => key.url).filter((url) => releases.has(url));
    // Bounded parallelism; don't fetch undownloaded weeks on the learner's data plan.
    for (let i = 0; i < saved.length; i += 3) {
      await Promise.all(saved.slice(i, i + 3).map((url) => read(url, cache)));
    }
  }

  return {
    read,
    refreshSaved() {
      // If connectivity returns during a failed refresh, don't lose that retry.
      refreshRequested = true;
      return refresh ??= (async () => {
        while (refreshRequested) {
          refreshRequested = false;
          await refreshStale().catch(() => undefined);
        }
      })().finally(() => { refresh = undefined; });
    },
  };
}
