/**
 * Replaces the old app's service worker on phones that have it. Without this they'd keep opening the old
 * app from its saved copy and never see this page. It works without internet too.
 */
const PAGE = 'move-page';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGE).then((c) => c.addAll(['/', '/move.js'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

/** The old app's home page, for a learner on an iPhone who chose to keep it (move.js, keepOldApp). */
const oldApp = async () => ((await caches.has('keep-old-app')) ? caches.match('/index.html', { ignoreSearch: true }) : undefined);
const offline = (path) => caches.open(PAGE).then((c) => c.match(path));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' || url.pathname === '/move.js') {
    const path = request.mode === 'navigate' ? '/' : '/move.js';
    const page = () => fetch(request).then((r) => (r.ok ? r : offline(path)), () => offline(path));
    e.respondWith(request.mode === 'navigate' ? oldApp().then((r) => r ?? page()) : page());
    return;
  }
  // The old app can still be open with a lesson on screen. Its files come from the phone.
  e.respondWith(caches.match(request, { ignoreSearch: true }).then((r) => r ?? fetch(request)));
});
