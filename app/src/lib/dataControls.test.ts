import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteEverything } from './dataControls.ts';
import type { ProgressStore } from './progressStore.ts';

vi.mock('./account.ts', () => ({ deleteAccount: async () => undefined }));
vi.mock('./buddy.ts', () => ({ deleteBuddyData: async () => undefined }));

afterEach(() => vi.unstubAllGlobals());

describe('Delete everything', () => {
  it('removes the saved lessons and keeps the app itself, so every page still opens', async () => {
    const names = new Set(['workbox-precache-v2-https://example.com/', 'lessons-v2', 'previous-build']);
    const replace = vi.fn();
    vi.stubGlobal('caches', { keys: async () => [...names], delete: async (k: string) => names.delete(k) });
    vi.stubGlobal('location', { replace });
    const store = { getSettings: async () => undefined, deleteAll: vi.fn(async () => undefined) };
    await deleteEverything(store as unknown as ProgressStore);
    expect(store.deleteAll).toHaveBeenCalled();
    expect([...names]).toEqual(['workbox-precache-v2-https://example.com/']);
    expect(replace).toHaveBeenCalledWith('/');
  });

  it('goes by the old address when progress came from there, but only if that page is up', async () => {
    const store = { getSettings: async () => undefined, deleteAll: async () => undefined } as unknown as ProgressStore;
    const run = async (moved: boolean, page: () => Promise<{ ok: boolean }>) => {
      const replace = vi.fn();
      vi.stubGlobal('caches', { keys: async () => [], delete: async () => true });
      vi.stubGlobal('localStorage', { getItem: () => (moved ? '1' : null), clear: () => undefined });
      vi.stubGlobal('location', { replace });
      vi.stubGlobal('fetch', page);
      await deleteEverything(store);
      return replace.mock.calls[0]![0] as string;
    };
    expect(await run(true, async () => ({ ok: true }))).toMatch(/^https:\/\/smme-ai-academy\..*\/\?delete-copy$/);
    expect(await run(true, async () => ({ ok: false }))).toBe('/');
    expect(await run(true, async () => Promise.reject(new Error('offline')))).toBe('/');
    expect(await run(false, async () => ({ ok: true }))).toBe('/');
  });
});
