import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard, readTable } from './helpers.ts';

test('a downloaded week plays fully in airplane mode', async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.goto('/me');
  // Week 1 is precached; week 2 is downloaded by hand.
  await page.getByRole('button', { name: 'Download week 2' }).click();
  await expect(page.locator('li', { hasText: 'Week 2' }).getByText('Saved')).toBeVisible();
  await expect(page.locator('li', { hasText: 'Week 1' }).getByText('Saved')).toBeVisible();

  await context.setOffline(true);
  await page.goto('/learn');
  await page.getByRole('button', { name: /^Long/ }).click();
  for (let i = 0; i < 4; i++) {
    await finishCurrentLesson(page);
    const keep = page.getByRole('button', { name: 'Keep going' });
    if (i < 3) await keep.click();
  }
  await expect(page.getByText('Session done')).toBeVisible();
  const week2 = await page.evaluate(async () => (await fetch('/lessons/week-2.json')).ok);
  expect(week2).toBe(true);
  const done = await readTable<{ status: string }>(page, 'progress');
  expect(done.filter((p) => p.status === 'done')).toHaveLength(4);
});

test('"Delete everything" removes all local data', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.goto('/me');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my data' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/my-data.*\.json$/);

  await page.getByRole('button', { name: 'Delete everything' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByRole('heading', { name: 'What do you want AI to help you with?' })).toBeVisible();
  const left = await page.evaluate(async () => ({
    ls: Object.keys(localStorage).filter((k) => k !== 'aia.theme' && k !== 'aia.learnerId'),
    caches: (await caches.keys()).filter((k) => k === 'lessons-v1'),
  }));
  expect(left.ls).toEqual([]);
  expect(left.caches).toEqual([]);
  for (const t of ['progress', 'badges', 'sessions', 'reviews', 'settings']) {
    expect(await readTable(page, t), t).toEqual([]);
  }
});
