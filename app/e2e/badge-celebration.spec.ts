import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard, primaryCount } from './helpers.ts';

test('a lesson that earns badges ends in fireworks, and the buttons work through them', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  const earned = page.getByTestId('earned-badges');
  await expect(earned).toBeVisible();
  await expect(earned.getByRole('button', { name: /First lesson/ })).toBeVisible();
  await expect(page.getByTestId('fireworks')).toBeAttached();
  // Moving on ends the show.
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByTestId('screen')).toBeVisible();
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
});

test('tapping a badge floats it up, shows the others, and comes back to the same place', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByTestId('earned-badges').getByRole('button', { name: /First lesson/ }).click();
  const sky = page.getByRole('dialog', { name: 'First lesson' });
  await expect(sky).toBeVisible();
  await expect(sky.getByRole('heading', { name: 'First lesson' })).toBeFocused();
  expect(await primaryCount(page)).toBe(1);
  await sky.getByRole('button', { name: /more fireworks/ }).click();

  await sky.getByRole('button', { name: 'See my other badges' }).click();
  const shelf = page.getByRole('dialog', { name: 'Your badges' });
  await shelf.getByRole('button', { name: 'First try' }).click();
  await expect(page.getByRole('dialog', { name: 'First try' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next lesson' })).toBeEnabled();
});

test('a lesson that earns nothing ends without fireworks', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(page.getByTestId('earned-badges')).toHaveCount(0);
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
});

test('tapping a badge message opens that badge, and the next message waits', async ({ page }) => {
  await page.goto('/dev/components');
  await page.getByRole('button', { name: 'Queue two badges' }).click();
  const toast = page.getByTestId('toast');
  await expect(toast).toContainText('First lesson');
  await expect(page.getByTestId('fireworks')).toBeAttached();
  await toast.click();
  await expect(page.getByRole('dialog', { name: 'First lesson' })).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(toast).toHaveCount(0);
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(toast).toContainText('First try');
});

test('with reduced motion there are no fireworks, and the badge only fades in', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/components');
  await page.getByRole('button', { name: 'Finish a lesson with two badges' }).click();
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
  await page.getByTestId('earned-badges').getByRole('button', { name: /First lesson/ }).click();
  const sky = page.getByRole('dialog', { name: 'First lesson' });
  await expect(sky).toBeVisible();
  await expect(sky.getByRole('button', { name: /more fireworks/ })).toHaveCount(0);
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
  const names = await sky.evaluate((el) => [...el.querySelectorAll('*')].map((x) => getComputedStyle(x).animationName));
  for (const n of names) expect(n.split(', ').every((x) => x === 'none' || x === 'fade-in')).toBe(true);
});
