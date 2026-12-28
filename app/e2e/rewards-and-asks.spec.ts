import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard } from './helpers.ts';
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

test('the welcome questions are four, and an old link past the last one still opens it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'My small business' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('1 of 4 answered')).toBeVisible();
  // Someone who was on the old fifth question when the app updated.
  await page.goto('/onboarding?step=5');
  await expect(page.getByText('3 of 4 answered')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What should we call you?' })).toBeVisible();
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByRole('button', { name: 'Start lesson 1' })).toBeVisible();
});

test('no streak shows below 2 days, and no rating prompt before a week badge', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Done for now' }).click();
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'Life withAI Academy' })).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'Life withAI Academy' })).toBeVisible();
  // Without a store listing there is nowhere to rate, so the app doesn't ask.
  await expect(page.getByText('Enjoying the course?')).toHaveCount(config.ratingUrl ? 1 : 0);
  await page.goto('/rewards');
  await page.goto('/learn');
  await expect(page.getByText('Enjoying the course?')).toHaveCount(0);
});
