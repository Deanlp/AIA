import { expect, test, type Page } from '@playwright/test';
import { expectOnePrimary, finishCurrentLesson, onboard, readTable } from './helpers.ts';

/** Marks lessons as done, and optionally a badge as earned, straight in this phone's data. */
async function seed(page: Page, lessonIds: string[], badgeId?: string) {
  await page.evaluate(
    ([ids, badge]) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('smme-ai-academy');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const learnerId = localStorage.getItem('aia.learnerId')!;
          const tx = db.transaction(['progress', 'badges'], 'readwrite');
          for (const lessonId of ids) tx.objectStore('progress').put({ learnerId, lessonId, status: 'done', lastScreen: 5, updatedAt: Date.now() });
          if (badge) tx.objectStore('badges').put({ learnerId, badgeId: badge, earnedAt: Date.now() });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [lessonIds, badgeId] as const,
  );
}

async function weekOf(page: Page, course: string, week: number) {
  return page.evaluate(async (url) => ((await (await fetch(url)).json()) as { lessons: { id: string; title: string; recap: string }[] }).lessons, `/lessons/${course}/week-${week}.json`);
}

test('a finished lesson opens its card, and Back returns to the same lesson', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Done for now' }).click();
  const tables = ['progress', 'sessions', 'reviews', 'badges', 'settings'];
  const before = await Promise.all(tables.map((t) => readTable(page, t)));

  await page.getByText(/See or open the \d+ lessons/).first().click();
  await page.getByRole('link', { name: /What AI is.*Recap/ }).click();
  const card = page.getByRole('article', { name: /What AI is/ });
  await expect(card).toBeFocused();
  await expect(card).toContainText('more lessons in week 1 to earn this badge');
  await expect(card.getByRole('listitem')).toHaveCount(3);
  await expect(card.getByRole('button', { name: /Tap to see your badge/ })).toHaveCount(0);
  await expectOnePrimary(page, 'recap card');

  for (const back of [() => page.goBack(), () => page.getByRole('link', { name: 'AI Basics' }).click()]) {
    await back();
    const link = page.getByRole('link', { name: /What AI is/ });
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    await link.click();
    await expect(card).toBeVisible();
  }
  expect(await Promise.all(tables.map((t) => readTable(page, t)))).toEqual(before);
});

test('an earned week badge floats up from the card and comes back to it', async ({ page }) => {
  await onboard(page);
  const lessons = await weekOf(page, 'ai-words', 1);
  await seed(page, lessons.map((l) => l.id), 'words-basics');
  await page.goto(`/recap?course=ai-words&lesson=${lessons[0]!.id}`);
  const badge = page.getByRole('button', { name: /Word starter/ });
  await expect(badge).toContainText('Badge earned');
  await badge.click();
  await expect(page.getByRole('dialog', { name: 'Word starter' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(badge).toBeFocused();
});

test('an unfinished or unknown lesson has no card', async ({ page }) => {
  await onboard(page);
  await page.goto('/recap?course=stay-safe&lesson=safe-w1-l1');
  await expect(page).toHaveURL(/\/course\/stay-safe$/);
  await page.goto('/recap?course=stay-safe&lesson=no-such-lesson');
  await expect(page).toHaveURL(/\/course\/stay-safe$/);
  await page.goto('/recap');
  await expect(page).toHaveURL(/\/learn$/);
});

test('without internet the card still shows the badge and recap, and the points of saved weeks', async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  // Week 1 is saved with the app. Week 2 is only saved once it has been opened.
  await seed(page, ['safe-w1-l1', 'safe-w2-l5']);
  await context.setOffline(true);
  await page.goto('/recap?course=stay-safe&lesson=safe-w1-l1');
  await expect(page.getByTestId('recap').getByRole('listitem')).toHaveCount(3);
  await page.goto('/recap?course=stay-safe&lesson=safe-w2-l5');
  await expect(page.getByTestId('recap')).toContainText('Week 2 isn’t saved on your phone');
  await expect(page.getByRole('button', { name: 'Read the lesson again' })).toBeVisible();
});

test('the longest card fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await onboard(page);
  await seed(page, ['safe-w2-l5']);
  await page.goto('/recap?course=stay-safe&lesson=safe-w2-l5');
  await expect(page.getByTestId('recap').getByRole('listitem').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
