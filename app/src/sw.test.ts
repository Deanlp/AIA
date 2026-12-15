import { afterEach, describe, expect, it, vi } from 'vitest';

const { precacheAndRoute, cleanupOutdatedCaches, matchPrecache, getCacheKeyForURL, registerRoute } = vi.hoisted(() => ({
  precacheAndRoute: vi.fn(), cleanupOutdatedCaches: vi.fn(), matchPrecache: vi.fn(),
  getCacheKeyForURL: vi.fn(), registerRoute: vi.fn(),
}));
vi.mock('workbox-precaching', () => ({ precacheAndRoute, cleanupOutdatedCaches, matchPrecache, getCacheKeyForURL, createHandlerBoundToURL: vi.fn() }));
vi.mock('workbox-routing', () => ({ registerRoute, NavigationRoute: class {} }));
vi.mock('workbox-strategies', () => ({ CacheFirst: class { constructor(public options: unknown) {} } }));

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.clearAllMocks(); });

describe('service worker lesson cache', () => {
  it('preserves precaching, cleans only known old runtime caches and checks current revisions', async () => {
    type WorkerEvent = { waitUntil: (promise: Promise<unknown>) => void; data?: unknown; ports?: unknown[] };
    const listeners = new Map<string, (event: WorkerEvent) => void>();
    const claim = vi.fn(async () => {});
    const del = vi.fn(async (_name: string) => true);
    const match = vi.fn(async () => new Response('runtime'));
    vi.stubGlobal('self', {
      __WB_MANIFEST: [{ url: '/lessons/stay-safe/week-1.json', revision: 'new' }],
      addEventListener: (name: string, handler: (event: WorkerEvent) => void) => listeners.set(name, handler),
      clients: { claim },
    });
    vi.stubGlobal('caches', { delete: del, match });
    await import('./sw.ts');
    expect(precacheAndRoute).toHaveBeenCalledOnce();
    expect(cleanupOutdatedCaches).toHaveBeenCalledOnce();
    let pending: Promise<unknown> = Promise.resolve();
    listeners.get('activate')!({ waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
    await pending;
    expect(del.mock.calls.map((call) => call[0]).sort()).toEqual(['lessons-v1', 'lessons-v2']);
    expect(claim).toHaveBeenCalledOnce();
    getCacheKeyForURL.mockReturnValue('revised-key');
    matchPrecache.mockResolvedValue(undefined);
    const postMessage = vi.fn();
    listeners.get('message')!({ data: { type: 'LESSON_DOWNLOAD_STATUS', url: '/lessons/stay-safe/week-1.json' }, ports: [{ postMessage }], waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
    await pending;
    expect(postMessage).toHaveBeenCalledWith(false);
    expect(match).not.toHaveBeenCalled();
    getCacheKeyForURL.mockReturnValue(undefined);
    listeners.get('message')!({ data: { type: 'LESSON_DOWNLOAD_STATUS', url: '/lessons/stay-safe/week-2.json' }, ports: [{ postMessage }], waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
    await pending;
    expect(match).toHaveBeenCalledWith('/lessons/stay-safe/week-2.json', { cacheName: 'lessons-v3' });
    expect(postMessage).toHaveBeenLastCalledWith(true);
  });
});
