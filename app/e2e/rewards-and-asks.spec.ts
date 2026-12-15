import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard, stubNotifications } from './helpers.ts';

test('two rewards earned together show one after the other', async ({ page }) => {
  await page.goto('/dev/components');
  await page.getByRole('button', { name: 'Queue two toasts' }).click();
  const toasts = page.getByTestId('toast');
  await expect(toasts).toHaveCount(1);
  await expect(toasts).toContainText('First lesson');
  // Still only one, even while the second is waiting.
  await page.waitForTimeout(1000);
  await expect(toasts).toHaveCount(1);
  await toasts.click();
  await expect(toasts).toContainText('First try');
  await expect(toasts).toHaveCount(1);
  // Auto-dismisses after 4 seconds.
  await expect(toasts).toHaveCount(0, { timeout: 6000 });
});

test('the OS notification dialog never appears without the PermissionPrompt first', async ({ page }) => {
  await stubNotifications(page, 'denied');
  await page.goto('/');
  await page.getByRole('radio', { name: 'My small business' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Tried it a bit' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: '20:00' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  const dialog = page.getByRole('dialog', { name: 'Get a reminder at 20:00?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('A 2-minute lesson at 20:00');
  expect(await page.evaluate(() => (window as unknown as { __osPrompts: number }).__osPrompts)).toBe(0);
  await dialog.getByRole('button', { name: 'Turn on reminders' }).click();
  expect(await page.evaluate(() => (window as unknown as { __promptVisibleAtRequest: boolean[] }).__promptVisibleAtRequest)).toEqual([true]);
  // Denied: never asked again automatically; Me shows the steps instead.
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await page.goto('/me');
  await expect(page.getByTestId('notification-steps')).toBeVisible();
  // (The counter restarts on this page load.) Changing the time does not ask again.
  await page.getByLabel('Remind me at').selectOption('21:00');
  await expect(page.getByTestId('notification-steps')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { __osPrompts: number }).__osPrompts)).toBe(0);
});

test('no streak shows below 2 days, and no rating prompt before a week badge', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Not now' }).click();
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'BetterGetter' })).toBeVisible();
  await expect(page.getByText(/day streak/)).toHaveCount(0);
  await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
});

test('rating prompt appears after a week badge, outside lessons, at most once per 30 days', async ({ page }) => {
  await onboard(page);
  // Finish all of week 1 (8 lessons), in sessions.
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Not now' }).click();
  for (let n = 0; n < 2; n++) {
    await page.goto('/session?course=beginner-ai&length=long');
    for (;;) {
      await finishCurrentLesson(page);
      const keep = page.getByRole('button', { name: 'Keep going' });
      const done = page.getByText('Session done');
      await expect(keep.or(done)).toBeVisible();
      // Mid-session: never a rating prompt.
      await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
      if (await done.isVisible()) break;
      await keep.click();
    }
    await page.getByRole('button', { name: 'Done for now' }).click();
    await expect(page.getByRole('heading', { name: 'AI for Beginners', exact: true })).toBeVisible();
  }
  await page.goto('/learn');
  await expect(page.getByText('Enjoying the course?')).toBeVisible();
  await page.goto('/rewards');
  await page.goto('/learn');
  await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
});
