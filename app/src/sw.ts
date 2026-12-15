/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL, getCacheKeyForURL, matchPrecache } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] };

// App shell, fonts and week 1 are precached at install.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Every route serves the app shell, offline too.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));

// Other weeks: cached when downloaded (Me, Wi-Fi auto-download) or first opened.
registerRoute(
  ({ url }) => url.pathname.startsWith('/lessons/') && !url.searchParams.has('__download'),
  new CacheFirst({ cacheName: 'lessons-v3' }),
);

// The controlling worker knows which precache revision and runtime cache it will serve.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'LESSON_DOWNLOAD_STATUS' || typeof event.data.url !== 'string' || !event.ports[0]) return;
  const port = event.ports[0];
  const url: string = event.data.url;
  event.waitUntil((async () => {
    const response = getCacheKeyForURL(url)
      ? await matchPrecache(url)
      : await caches.match(url, { cacheName: 'lessons-v3' });
    port.postMessage(Boolean(response));
  })().catch(() => port.postMessage(false)));
});

self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // Only delete known obsolete lesson caches, never Workbox precaches or other apps' data.
  // Previously downloaded non-precached weeks must be downloaded again after this upgrade.
  await Promise.all(['lessons-v1', 'lessons-v2'].map((name) => caches.delete(name)));
  await self.clients.claim();
})()));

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
