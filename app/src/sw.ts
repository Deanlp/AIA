/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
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
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));

registerRoute(({ url }) => releases.has(url.href), ({ url }) => weekCache.read(url.href));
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
