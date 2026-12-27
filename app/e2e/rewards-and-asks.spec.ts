import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard, stubNotifications } from './helpers.ts';
import { config } from '../src/config.ts';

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
  await page.getByRole('button', { name: 'Done for now' }).click();
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'Lesson a Day' })).toBeVisible();
  await expect(page.getByText(/day streak/)).toHaveCount(0);
  await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
});

test('the WhatsApp community button shows only when there is an invite link', async ({ page }) => {
  await onboard(page);
  for (const path of ['/learn', '/me']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Join the WhatsApp community' })).toHaveCount(config.whatsappCommunityUrl ? 1 : 0);
  }
});

test('rating prompt waits for a week badge and a store link, and shows at most once per 30 days', async ({ page }) => {
  await onboard(page);
  // Finish all of week 1 (9 lessons), in sessions.
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Done for now' }).click();
  for (let n = 0; n < 3; n++) {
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
    await expect(page.getByRole('heading', { name: 'AI Basics', exact: true })).toBeVisible();
  }
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'Lesson a Day' })).toBeVisible();
  // Without a store listing there is nowhere to rate, so the app doesn't ask.
  await expect(page.getByText('Enjoying the course?')).toHaveCount(config.ratingUrl ? 1 : 0);
  await page.goto('/rewards');
  await page.goto('/learn');
  await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
});
