import { expect, test } from '@playwright/test';
import { currentScreen, onboard, readTable, swipe } from './helpers.ts';

test('a swipe left moves on like the button, and never past an unanswered question', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await expect(page.getByText('or swipe left')).toBeVisible();
  await swipe(page);
  await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', '1');
  await expect.poll(() => readTable<{ lastScreen: number }>(page, 'progress').then((r) => r[0]?.lastScreen)).toBe(1);

  // Not a swipe left: right, up, and from the edge where the phone's back gesture lives.
  await swipe(page, { dx: 200 }, { x: 100, y: 400 });
  await swipe(page, { dx: -30, dy: -250 });
  await swipe(page, {}, { x: 405, y: 400 });
  expect(await currentScreen(page)).toBe(1);

  const check = page.getByRole('button', { name: 'Check answer' });
  for (let n = 2; !(await check.isVisible()); n++) {
    await swipe(page);
    await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', String(n));
  }
  const question = await currentScreen(page);
  await swipe(page);
  await page.getByRole('radio').first().click();
  await swipe(page);
  expect(await currentScreen(page)).toBe(question);
  await check.click();
  await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  await swipe(page);
  // "Try it now": the learner chooses, so a swipe does nothing.
  await expect(page.getByRole('button', { name: 'I tried it' })).toBeVisible();
  await swipe(page);
  await expect(page.getByRole('button', { name: 'I tried it' })).toBeVisible();
});

test('a swipe between two lessons opens the next one', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'See all courses' }).click();
  await page.getByRole('link', { name: /^AI Words in Plain English/ }).click();
  await page.getByRole('button', { name: /^Standard/ }).click();
  const check = page.getByRole('button', { name: 'Check answer' });
  for (let n = 1; !(await check.isVisible()); n++) {
    await swipe(page);
    await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', String(n));
  }
  await page.getByRole('radio').first().click();
  await check.click();
  await swipe(page);
  const skip = page.getByRole('button', { name: /^(Skip for now|I'll do it later)$/ });
  const keepGoing = page.getByRole('button', { name: 'Keep going' });
  await expect(skip.or(keepGoing)).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await expect(keepGoing).toBeVisible();
  await swipe(page);
  await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', '0');
  await expect(page.getByText(/Lesson 2 of \d/)).toBeVisible();
});
