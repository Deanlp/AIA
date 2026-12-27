export const PREVIOUS_BUILD_CACHE = 'previous-build';

const isAppFile = (url: string) => new URL(url).pathname.startsWith('/assets/');

/**
 * Keeps the app files of the build that is being replaced. A page from that build may still be
 * opening when the new worker takes over. The site no longer has its script and would answer with
 * the home page, so the page would stay blank. Runs while the new worker installs, before the
 * old files are cleared. They are already on the phone, so this uses no data.
 */
export async function keepPreviousBuild(storage: CacheStorage, current: ReadonlySet<string>): Promise<void> {
  const old = new Map<string, Response>();
  for (const name of await storage.keys()) {
    if (name === PREVIOUS_BUILD_CACHE) continue;
    const cache = await storage.open(name);
    for (const { url } of await cache.keys()) {
      if (!isAppFile(url) || current.has(url)) continue;
      const file = await cache.match(url);
      if (file) old.set(url, file);
    }
  }
  if (old.size === 0) return;
  // Only the build before this one, so the phone doesn't fill up.
  await storage.delete(PREVIOUS_BUILD_CACHE);
  const kept = await storage.open(PREVIOUS_BUILD_CACHE);
  for (const [url, file] of old) await kept.put(url, file);
}

/** An app file that the current build doesn't have. */
export async function previousBuildFile(storage: CacheStorage, request: Request, fetcher: typeof fetch): Promise<Response> {
  const kept = await storage.match(request.url, { cacheName: PREVIOUS_BUILD_CACHE }).catch(() => undefined);
  return kept ?? fetcher(request);
}
