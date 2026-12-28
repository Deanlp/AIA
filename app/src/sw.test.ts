import { afterEach, describe, expect, it, vi } from 'vitest';

const origin = 'https://laia.test';
const HOME = '<!doctype html><title>Life withAI Academy</title>';

type Handler = (event: object) => void;
interface Entry { url: string; revision: string | null }

/** One phone's cache storage. It outlives a worker, as on a real phone. */
function phone() {
  const stores = new Map<string, Map<string, Response>>();
  const href = (key: Request | string) => new URL(typeof key === 'string' ? key : key.url, origin).href;
  const cache = (entries: Map<string, Response>) => ({
    match: async (key: Request | string) => entries.get(href(key))?.clone(),
    put: async (key: Request | string, res: Response) => void entries.set(href(key), res),
    delete: async (key: Request | string) => entries.delete(href(key)),
    keys: async () => [...entries.keys()].map((url) => new Request(url)),
  });
  return {
    has: async (name: string) => stores.has(name),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      return cache(stores.get(name)!);
    },
    async match(key: Request | string, options?: { cacheName?: string }) {
      for (const [name, entries] of stores) {
        if (options?.cacheName && options.cacheName !== name) continue;
        const hit = await cache(entries).match(key);
        if (hit) return hit;
      }
      return undefined;
    },
  };
}

/** The site, which answers an address it doesn't have with its home page and status 200. */
function site() {
  const state = { files: {} as Record<string, string>, online: true };
  const fetch = async (input: Request | string) => {
    if (!state.online) throw new TypeError('offline');
    const url = new URL(typeof input === 'string' ? input : input.url, origin);
    const body = state.files[url.pathname];
    const type = body === undefined || url.pathname.endsWith('.html') ? 'text/html' : 'text/javascript';
    const res = new Response(body ?? HOME, { headers: { 'Content-Type': type } });
    // Workbox checks that a file it saves came from this site.
    Object.defineProperty(res, 'url', { value: url.href });
    return res;
  };
  return { state, fetch };
}

/** A worker resolves "/index.html" against its own site. Node needs the whole address. */
const PlainRequest = Request;
class SiteRequest extends PlainRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(typeof input === 'string' ? new URL(input, origin) : input, init);
  }
}

/** Node has no worker events, and Workbox checks that it gets one. */
class FakeEvent {
  constructor(fields: Record<string, unknown>) {
    Object.assign(this, fields);
  }
}

/** Runs the real sw.ts with one build's file list. */
async function worker(files: Record<string, string>, caches: ReturnType<typeof phone>, fetch: ReturnType<typeof site>['fetch']) {
  const handlers = new Map<string, Handler[]>();
  const manifest: Entry[] = Object.entries(files).map(([path, body]) => ({
    url: path.slice(1),
    revision: path.startsWith('/assets/') ? null : body,
  }));
  const scope = {
    __WB_MANIFEST: manifest,
    __WB_DISABLE_DEV_LOGS: true,
    addEventListener: (type: string, fn: Handler) => void handlers.set(type, [...(handlers.get(type) ?? []), fn]),
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
    location: new URL(`${origin}/sw.js`),
    registration: { scope: `${origin}/` },
    caches,
    fetch,
  };
  vi.stubGlobal('self', scope);
  for (const [name, value] of Object.entries({ ...scope, Request: SiteRequest, FetchEvent: FakeEvent, ExtendableEvent: FakeEvent })) {
    if (!name.startsWith('__')) vi.stubGlobal(name, value);
  }
  vi.resetModules();
  await import('./sw.ts');

  const run = async (type: string) => {
    const work: Promise<unknown>[] = [];
    for (const fn of handlers.get(type) ?? []) fn(new FakeEvent({ type, waitUntil: (p: Promise<unknown>) => void work.push(p) }));
    await Promise.all(work);
  };
  return {
    async start() {
      await run('install');
      await run('activate');
    },
    async get(path: string, mode = 'cors') {
      const request = new Request(origin + path);
      Object.defineProperty(request, 'mode', { value: mode });
      let answer: Promise<Response> | undefined;
      for (const fn of handlers.get('fetch') ?? []) {
        fn(new FakeEvent({ type: 'fetch', request, waitUntil: () => undefined, respondWith: (p: Promise<Response>) => { answer = Promise.resolve(p); } }));
      }
      return (await (answer ?? fetch(request))).text();
    },
  };
}

const build = (name: string) => ({
  '/index.html': `<script type="module" src="/assets/index-${name}.js"></script>`,
  [`/assets/index-${name}.js`]: `app ${name}`,
  '/assets/index-same.css': 'styles',
});

afterEach(() => vi.unstubAllGlobals());

describe('the first page after an update (#95)', () => {
  it('starts when the new worker takes over between the old page and its script', async () => {
    const caches = phone();
    const { state, fetch } = site();
    state.files = build('one');
    const one = await worker(build('one'), caches, fetch);
    await one.start();

    // The update goes live. The old worker answers the visit with the old page.
    state.files = build('two');
    expect(await one.get('/course/beginner-ai', 'navigate')).toContain('/assets/index-one.js');
    // The new worker takes over before the page asks for its script.
    const two = await worker(build('two'), caches, fetch);
    await two.start();
    expect(await two.get('/assets/index-one.js')).toBe('app one');
    expect(await two.get('/assets/index-same.css')).toBe('styles');

    // From then on it's the new app, online or not.
    state.online = false;
    expect(await two.get('/learn', 'navigate')).toContain('/assets/index-two.js');
    expect(await two.get('/assets/index-two.js')).toBe('app two');
  });

  it('keeps only the build before, so the phone does not fill up', async () => {
    const caches = phone();
    const { state, fetch } = site();
    for (const name of ['one', 'two', 'three']) {
      state.files = build(name);
      await (await worker(build(name), caches, fetch)).start();
    }
    const kept = await Promise.all((await caches.keys()).map(async (name) => (await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname)));
    const assets = kept.flat().filter((path) => path.startsWith('/assets/')).sort();
    expect(assets).toEqual(['/assets/index-same.css', '/assets/index-three.js', '/assets/index-two.js']);
  });

  it('saves nothing extra on a first visit', async () => {
    const caches = phone();
    const { state, fetch } = site();
    state.files = build('one');
    await (await worker(build('one'), caches, fetch)).start();
    expect(await caches.keys()).toHaveLength(1);
  });
});
