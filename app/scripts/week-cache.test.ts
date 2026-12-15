// Dependency-free regression checks: node --test --experimental-strip-types scripts/week-cache.test.ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { createWeekCache, LESSON_CACHE } from '../src/lib/week-cache.ts';

const budget = 'https://laia.test/lessons/beginner-ai/week-4.json';
const business = 'https://laia.test/lessons/ai-small-business/week-2.json';
const other = 'https://laia.test/lessons/stay-safe/week-2.json';
const legacy = '{"practice":"Legacy exercise"}';
const corrected = '{"practice":"Fictional figures only"}';
const following = '{"practice":"Use this worked fictional example"}';
const digest = (text: string) => `sha256-${createHash('sha256').update(text).digest('base64')}`;

function fixture() {
  const saved = new Map<string, Response>();
  const requested: string[] = [];
  let notifyFirstRequest!: () => void;
  const firstRequest = new Promise<void>((resolve) => { notifyFirstRequest = resolve; });
  let body = corrected;
  let mode: 'online' | 'offline' | 'slow' | 'error' = 'online';
  let failWrite = false;
  const storage = {
    has: async () => saved.size > 0,
    async open(name: string) {
      assert.equal(name, LESSON_CACHE);
      return {
        match: async (url: string) => saved.get(url)?.clone(),
        keys: async () => [...saved.keys()].map((url) => new Request(url)),
        put: async (url: string, response: Response) => {
          if (failWrite) throw new Error('quota');
          saved.set(url, response);
        },
      } as unknown as Cache;
    },
  };
  const network: typeof fetch = async (input, init) => {
    requested.push(String(input));
    notifyFirstRequest();
    assert.equal(init?.cache, 'no-store');
    assert.ok(init.integrity);
    if (mode === 'error') return new Response(null, { status: 503 });
    if (mode === 'offline') throw new TypeError('offline');
    if (mode === 'slow') {
      return new Promise<Response>((_, reject) => init.signal!.addEventListener('abort', () => reject(new Error('timeout')), { once: true }));
    }
    // Exercise native Fetch integrity against the exact bytes at the origin.
    return fetch(`data:application/json,${encodeURIComponent(body)}`, init);
  };
  return {
    saved, requested, firstRequest,
    seed: (url: string) => saved.set(url, new Response(legacy)),
    setMode: (next: typeof mode) => { mode = next; },
    setBody: (next: string) => { body = next; },
    disableWrites: () => { failWrite = true; },
    worker: (text = corrected) => createWeekCache(storage, network, new Map(
      [budget, business, other].map((url) => [url, digest(text)]),
    ), 20),
  };
}

test('upgrades old saved weeks after reconnect without downloading unopened weeks', async () => {
  const f = fixture();
  f.seed(budget);
  f.seed(business);
  const worker = f.worker();
  f.setMode('offline');
  await worker.refreshSaved();
  assert.equal(await (await worker.read(budget)).text(), legacy);
  f.setMode('online');
  await worker.refreshSaved();
  assert.equal(f.saved.size, 2);
  assert.ok(!f.requested.includes(other));
  const onlineRequests = f.requested.length;
  f.setMode('offline');
  for (const url of [budget, business]) assert.equal(await (await worker.read(url)).text(), corrected);
  assert.equal(f.requested.length, onlineRequests);
  assert.equal((await worker.read(other)).status, 503);
});

test('retires old content on the next revision and preserves the last good copy on bad responses', async () => {
  const f = fixture();
  f.seed(budget);
  await f.worker().refreshSaved();
  const next = f.worker(following);
  // A rollout serving older bytes must not mark them fresh for the new worker.
  assert.equal(await (await next.read(budget)).text(), corrected);
  f.setBody('<html>Not found</html>');
  assert.equal(await (await next.read(budget)).text(), corrected);
  f.setMode('error');
  assert.equal(await (await next.read(budget)).text(), corrected);
  f.setMode('slow');
  assert.equal(await (await next.read(budget)).text(), corrected);
  f.setMode('online');
  f.setBody(following);
  assert.equal(await (await next.read(budget)).text(), following);
  f.setMode('offline');
  assert.equal(await (await next.read(budget)).text(), following);
});

test('shares a foreground fetch with the saved-week refresh and does not destroy saves on quota failure', async () => {
  const f = fixture();
  f.seed(budget);
  f.disableWrites();
  const worker = f.worker();
  const [first, second] = await Promise.all([worker.read(budget), worker.read(budget), worker.refreshSaved()]);
  assert.equal(await first.text(), corrected);
  assert.equal(await second.text(), corrected);
  assert.deepEqual(f.requested, [budget]);
  f.setMode('offline');
  assert.equal(await (await worker.read(budget)).text(), legacy);
});

test('a reconnect during an active offline refresh schedules another pass', async () => {
  const f = fixture();
  f.seed(budget);
  f.setMode('slow');
  const worker = f.worker();
  const first = worker.refreshSaved();
  await f.firstRequest;
  f.setMode('online');
  await Promise.all([first, worker.refreshSaved()]);
  assert.deepEqual(f.requested, [budget, budget]);
  assert.equal(await f.saved.get(budget)?.text(), corrected);
});

test('startup with no downloads does not recreate the lesson cache', async () => {
  let opened = 0;
  const worker = createWeekCache({
    has: async () => false,
    open: async () => { opened++; throw new Error('cache absent'); },
  }, fetch, new Map([[budget, digest(corrected)]]));
  await worker.refreshSaved();
  assert.equal(opened, 0);
});
