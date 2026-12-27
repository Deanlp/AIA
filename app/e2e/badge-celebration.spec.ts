import { expect, test } from '@playwright/test';
import { finishCurrentLesson, onboard, primaryCount } from './helpers.ts';

test('a lesson that earns badges ends in fireworks, and the buttons work through them', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  const earned = page.getByTestId('earned-badges');
  await expect(earned).toBeVisible();
  await expect(earned.getByRole('button', { name: /^First lesson/ })).toBeVisible();
  await expect(page.getByTestId('fireworks')).toBeAttached();
  // Moving on ends the show.
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByTestId('screen')).toBeVisible();
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
});

test('tapping a badge floats it up, shows the others, and comes back to the same place', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  // Lesson 1 only asks for a thought. Lesson 2 has something to try, which earns First try.
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await finishCurrentLesson(page);
  await page.getByTestId('earned-badges').getByRole('button', { name: /^First try/ }).click();
  const sky = page.getByRole('dialog', { name: 'First try' });
  await expect(sky).toBeVisible();
  await expect(sky.getByRole('heading', { name: 'First try' })).toBeFocused();
  expect(await primaryCount(page)).toBe(1);
  await sky.getByRole('button', { name: /more fireworks/ }).click();

  await sky.getByRole('button', { name: 'See my other badges' }).click();
  const shelf = page.getByRole('dialog', { name: 'Your badges' });
  await shelf.getByRole('button', { name: 'First lesson' }).click();
  await expect(page.getByRole('dialog', { name: 'First lesson' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next lesson' })).toBeEnabled();
});

test('a lesson that earns nothing ends without fireworks', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  for (let n = 0; n < 2; n++) {
    await finishCurrentLesson(page);
    await page.getByRole('button', { name: 'Next lesson' }).click();
  }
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
  await page.getByTestId('earned-badges').getByRole('button', { name: /^First lesson/ }).click();
  const sky = page.getByRole('dialog', { name: 'First lesson' });
  await expect(sky).toBeVisible();
  await expect(sky.getByRole('button', { name: /more fireworks/ })).toHaveCount(0);
  await expect(page.getByTestId('fireworks')).toHaveCount(0);
  const names = await sky.evaluate((el) => [...el.querySelectorAll('*')].map((x) => getComputedStyle(x).animationName));
  for (const n of names) expect(n.split(', ').every((x) => x === 'none' || x === 'fade-in')).toBe(true);
});

test('a new badge can be shared on the spot, and sharing comes back to it', async ({ page }) => {
  // A computer without a share menu: the sheet offers to save the picture.
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }));
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByTestId('earned-badges').getByRole('button', { name: /^First lesson/ }).click();
  const sky = page.getByTestId('celebration');
  await sky.getByRole('button', { name: 'Share my win' }).click();
  const sheet = page.getByRole('dialog', { name: 'Share my win' });
  await expect(sheet.getByRole('img', { name: 'Your First lesson badge image' })).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Send on WhatsApp' })).toHaveAttribute('href', /localhost/);

  // Escape closes the sheet, and leaves the badge.
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(sky.getByRole('heading', { name: 'First lesson' })).toBeVisible();

  await sky.getByRole('button', { name: 'Share my win' }).click();
  const download = page.waitForEvent('download');
  await sheet.getByRole('button', { name: 'Save image' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
  await expect(sky.getByText(/Image saved/)).toBeVisible();
  // The badge for sharing waits until the full screen is closed.
  await expect(page.getByTestId('toast')).toHaveCount(0);
  await sky.getByRole('button', { name: 'Carry on' }).click();
  await expect(page.getByTestId('toast')).toContainText('Proud of it');
  await expect(page.getByRole('button', { name: 'Next lesson' })).toBeEnabled();
});

test('each new badge on "Session done" has its own share button', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Share “First lesson”' }).click();
  await expect(page.getByRole('img', { name: 'Your First lesson badge image' })).toBeVisible();
});
