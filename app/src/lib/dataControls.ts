import type { ProgressStore } from './progressStore.ts';
import { deleteBuddyData } from './buddy.ts';
import { deleteAccount } from './account.ts';
import { afterDelete } from './moveProgress.ts';

/** POPIA: give the learner a copy of everything stored about them, as JSON. */
export async function downloadMyData(store: ProgressStore): Promise<void> {
  const data = await store.exportAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lifewithai-my-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * The app's own files, saved by the service worker. They hold nothing about the learner, and the service worker
 * answers every page from them, so without them a refresh fails until the next update.
 */
export const isAppShell = (cacheName: string) => cacheName.startsWith('workbox-precache');

/** Removes the learner's account and buddy data on the server, then all local data: IndexedDB, localStorage, sessionStorage and saved lessons. */
export async function deleteEverything(store: ProgressStore): Promise<void> {
  // Signed in: delete the account and the progress saved to it.
  try {
    await deleteAccount();
  } catch {
    /* continue */
  }
  // Buddy mode is the only data kept off the phone: remove it from the server first.
  try {
    await deleteBuddyData((await store.getSettings())?.buddyAuth);
  } catch {
    /* continue */
  }
  // Progress that came from the app's old address still has a copy there. Ask before localStorage is cleared.
  const next = await afterDelete();
  try {
    await store.deleteAll();
  } catch {
    /* continue */
  }
  try {
    const dbs = (await indexedDB.databases?.()) ?? [];
    await Promise.all(
      dbs.map(
        (d) =>
          new Promise<void>((resolve) => {
            if (!d.name) return resolve();
            const req = indexedDB.deleteDatabase(d.name);
            req.onsuccess = req.onerror = req.onblocked = () => resolve();
          }),
      ),
    );
    // Fallback for browsers without indexedDB.databases()
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('smme-ai-academy');
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
  } catch {
    /* continue */
  }
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
  if ('caches' in globalThis) {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !isAppShell(k)).map((k) => caches.delete(k)));
  }
  location.replace(next);
}
