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
});
