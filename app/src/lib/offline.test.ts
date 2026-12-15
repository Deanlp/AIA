import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => ({ courses: [], lessons: [] }));
import { downloadWeek, isWeekDownloaded, LESSON_CACHE } from './offline.ts';

afterEach(() => vi.unstubAllGlobals());

describe('lesson cache upgrade', () => {
  it('does not count an old runtime cache as downloaded', async () => {
    const match = vi.fn(async (_url: string, options: { cacheName: string }) =>
      options.cacheName === 'lessons-v2' ? new Response('old') : undefined);
    vi.stubGlobal('caches', { match });
    expect(await isWeekDownloaded('stay-safe', 2)).toBe(false);
    expect(match).toHaveBeenCalledWith('/lessons/stay-safe/week-2.json', { cacheName: LESSON_CACHE });
  });

  it('asks the active worker instead of counting an obsolete precache revision', async () => {
    const worker = { postMessage: vi.fn((_message: unknown, ports: MessagePort[]) => { ports[0]!.postMessage(false); ports[0]!.close(); }) };
    vi.stubGlobal('navigator', { serviceWorker: { controller: worker } });
    vi.stubGlobal('caches', { match: vi.fn(async () => new Response('stale')) });
    expect(await isWeekDownloaded('stay-safe', 1)).toBe(false);
    expect(worker.postMessage).toHaveBeenCalledWith(
      { type: 'LESSON_DOWNLOAD_STATUS', url: '/lessons/stay-safe/week-1.json' }, expect.any(Array),
    );
  });

  it('bypasses an old CacheFirst worker when downloading and saves under the canonical URL', async () => {
    const put = vi.fn(async (_url: string, _response: Response) => {});
    const open = vi.fn(async (_name: string) => ({ put }));
    const fetch = vi.fn(async (_url: string, _options: RequestInit) => new Response('fresh'));
    vi.stubGlobal('navigator', { serviceWorker: { controller: {} } });
    vi.stubGlobal('caches', { open });
    vi.stubGlobal('fetch', fetch);
    await downloadWeek('stay-safe', 2);
    expect(fetch.mock.calls[0]?.[0]).toMatch(/^\/lessons\/stay-safe\/week-2\.json\?__download=/);
    expect(open).toHaveBeenCalledWith('lessons-v3');
    expect(put.mock.calls[0]?.[0]).toBe('/lessons/stay-safe/week-2.json');
  });
});
