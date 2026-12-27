/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { keepPreviousBuild, previousBuildFile } from './lib/previousBuild.ts';
import { createWeekCache, REFRESH_SAVED_WEEKS } from './lib/week-cache.ts';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: { url: string; revision: string | null; integrity?: string }[];
};

const injectedManifest = self.__WB_MANIFEST;
const manifest = injectedManifest.map((entry) => typeof entry === 'string'
  ? { url: entry, revision: null, integrity: undefined }
  : entry);
const laterWeek = /^lessons\/[^/]+\/week-(?!1\.json$)\d+\.json$/;
const releases = new Map(manifest.flatMap(({ url, integrity }): [string, string][] => (
  laterWeek.test(url) && integrity ? [[new URL(url, self.location.href).href, integrity]] : []
)));
const weekCache = createWeekCache(self.caches, self.fetch.bind(self), releases);

// The shell, fonts and first week remain available on a fresh offline install.
precacheAndRoute(manifest.filter(({ url }) => !laterWeek.test(url)));
cleanupOutdatedCaches();
const appShell = createHandlerBoundToURL('/index.html');
registerRoute(new NavigationRoute(async (options) => {
  const res = await appShell(options);
  // Without the saved copy this comes from the network, where /index.html leads to /. Browsers refuse a page that
  // was redirected on the way, so hand over a plain copy.
  return res.redirected ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;
}));

registerRoute(({ url }) => releases.has(url.href), ({ url }) => weekCache.read(url.href));
// Files of the current build are answered above, from the precache.
const appFiles = new Set(manifest.map(({ url }) => new URL(url, self.location.href).href));
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/assets/'),
  ({ request }) => previousBuildFile(self.caches, request, self.fetch.bind(self)),
);
// If the old files can't be kept (no space, for example), the update still goes ahead.
self.addEventListener('install', (e) => e.waitUntil(keepPreviousBuild(self.caches, appFiles).catch(() => undefined)));

self.addEventListener('message', (event) => {
  if (event.data === REFRESH_SAVED_WEEKS) event.waitUntil(weekCache.refreshSaved());
});

self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const existing = all[0];
      if (existing) return existing.focus();
      return self.clients.openWindow('/learn');
    })(),
  );
});
