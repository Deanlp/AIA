import { expect, test, type Page } from '@playwright/test';
import { finishCurrentLesson, onboard, readTable } from './helpers.ts';

async function expectProgressInformation(page: Page) {
  const sheet = page.getByRole('dialog', { name: 'About your progress' });
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('saved in this browser on this device');
  await expect(sheet).toContainText('clear your browser data');
  await expect(sheet).toContainText('lose or change your phone');
  await expect(sheet).toContainText('no account or sync');
  await expect(sheet.locator('input')).toHaveCount(0);
  await expect(sheet.getByText(/saved\. accounts|cellphone number|keep your badges.*lose/i)).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Back to it' }).click();
  await expect(sheet).toHaveCount(0);
}

test('first-lesson and Me explanations do not collect a number or alter existing progress', async ({ page, context }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  const progressBefore = await readTable(page, 'progress');
  const badgesBefore = await readTable(page, 'badges');
  expect(progressBefore.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'About my progress' }).click();
  await expectProgressInformation(page);
  expect(await readTable(page, 'progress')).toEqual(progressBefore);
  expect(await readTable(page, 'badges')).toEqual(badgesBefore);

  // A learner who previously saw the fake success must still see the truthful explanation.
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('smme-ai-academy');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('settings', 'readwrite');
      const store = tx.objectStore('settings');
      const get = store.get(localStorage.getItem('aia.learnerId')!);
      get.onsuccess = () => store.put({ ...get.result, signupStubDone: true });
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  }));
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const url = '/lessons/beginner-ai/week-2.json';
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not prepare an offline lesson');
    await (await caches.open('lessons-v2')).put(url, response);
  });
  await page.goto('/me');
  await expect(page.getByText(/cannot restore it in the app/)).toBeVisible();
  await page.getByRole('button', { name: 'About my progress' }).click();
  await expectProgressInformation(page);
  await page.reload();
  expect(await readTable(page, 'progress')).toEqual(progressBefore);
  expect(await readTable(page, 'badges')).toEqual(badgesBefore);
  await expect(page.getByRole('button', { name: 'About my progress' })).toBeVisible();
  await page.goto('/privacy');
  await expect(page.getByText(/progress and badges can be lost/)).toContainText('clear your browser data');
  await expect(page.getByText(/downloaded copy of your data cannot be restored/)).toBeVisible();
  await expect(page.getByText(/phone number into/)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  expect(await page.evaluate(async () => (await fetch('/lessons/beginner-ai/week-2.json')).ok)).toBe(true);
});
