import { expect, test } from '@playwright/test';
import { expectOnePrimary, finishCurrentLesson, onboard } from './helpers.ts';

test('every lesson ends with one progress note, and reading a lesson again adds nothing', async ({ page }) => {
  await onboard(page);
  const total = await page.evaluate(async () => {
    const weeks = await Promise.all([1, 2].map(async (n) => (await fetch(`/lessons/beginner-ai/week-${n}.json`)).json() as Promise<{ lessons: unknown[] }>));
    return weeks.reduce((n, w) => n + w.lessons.length, 0);
  });
  const note = page.getByTestId('progress-note');

  await page.goto('/session?course=beginner-ai&length=standard');
  await finishCurrentLesson(page);
  await expect(page.getByRole('button', { name: 'Keep going' })).toBeVisible();
  await expect(note).toContainText(`1 of ${total} lessons done in AI Basics.`);
  await expect(note).toContainText('more in week 1 for your “First conversation” badge.');
  await expectOnePrimary(page, 'between two lessons');
  await page.getByRole('button', { name: 'Keep going' }).click();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(note).toHaveCount(1);
  await expect(note).toContainText(`2 of ${total} lessons done in AI Basics.`);
  // The words carry it: no bar for a screen reader to read out as well.
  await expect(page.getByRole('progressbar')).toHaveCount(0);

  await page.goto('/session?course=beginner-ai&lesson=w1-l1');
  await expect(page.getByRole('button', { name: 'Close the lesson' })).toBeVisible();
  await page.getByRole('button', { name: 'Close the lesson' }).click();
  await expect(page.getByText(`2 of ${total} in the course`, { exact: false })).toBeVisible();
});
