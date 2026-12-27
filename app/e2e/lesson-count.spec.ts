import { expect, test, type Page } from '@playwright/test';
import { finishCurrentLesson, onboard } from './helpers.ts';

interface WeekLesson {
  id: string;
  title: string;
  screenCount: number;
}

/** AI Basics in order, read from the lesson files, so these tests hold when a lesson is added. */
async function aiBasics(page: Page): Promise<WeekLesson[]> {
  return page.evaluate(async () => {
    const weeks = await Promise.all([1, 2].map(async (n) => (await fetch(`/lessons/beginner-ai/week-${n}.json`)).json() as Promise<{ lessons: WeekLesson[] }>));
    return weeks.flatMap((w) => w.lessons);
  });
}

/** The line above the card, what a screen reader hears for it, and the card itself all give the same number. */
async function expectPosition(page: Page, n: number, total: number, screen: number, screenCount: number) {
  const line = `Lesson ${n} of ${total}, screen ${screen} of ${screenCount}`;
  await expect(page.getByText(line, { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Session progress' })).toHaveAttribute('aria-valuetext', line);
  await expect(page.getByText(`Lesson ${n} of ${total}, AI Basics,`)).toBeVisible();
}

test('a lesson keeps its number in the course: opened from the list, with "Next lesson", read again and on its recap', async ({ page }) => {
  await onboard(page);
  const all = await aiBasics(page);
  const i = all.findIndex((l) => l.title === 'The 4-part prompt');
  expect(i).toBeGreaterThan(0);
  const [lesson, after] = [all[i]!, all[i + 1]!];

  await page.goto(`/session?course=beginner-ai&lesson=${lesson.id}`);
  await expectPosition(page, i + 1, all.length, 1, lesson.screenCount);
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByRole('heading', { name: after.title })).toBeVisible();
  await expectPosition(page, i + 2, all.length, 1, after.screenCount);

  // Finished now, so it opens to read again.
  await page.goto(`/session?course=beginner-ai&lesson=${lesson.id}`);
  await expect(page.getByRole('button', { name: 'Close the lesson' })).toBeVisible();
  await expectPosition(page, i + 1, all.length, 1, lesson.screenCount);
  await page.goto(`/recap?course=beginner-ai&lesson=${lesson.id}`);
  await expect(page.getByTestId('recap')).toContainText(`Lesson ${i + 1} of ${all.length}, week 2`);
});

test('a sitting of several lessons counts through the course too', async ({ page }) => {
  await onboard(page);
  const all = await aiBasics(page);
  await page.goto('/session?course=beginner-ai&length=standard');
  await expectPosition(page, 1, all.length, 1, all[0]!.screenCount);
  await finishCurrentLesson(page);
  await expect(page.getByText(`1 of ${all.length} lessons done`, { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Session progress' })).toHaveAttribute('aria-valuenow', String(Math.round(100 / all.length)));
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expectPosition(page, 2, all.length, 1, all[1]!.screenCount);
});

test('"Welcome back" shows the lesson and the screen it goes on to', async ({ page }) => {
  await onboard(page);
  const all = await aiBasics(page);
  await page.goto('/session?course=beginner-ai&length=quick');
  await page.getByRole('button', { name: "Let's go" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', '2');
  await page.goto('/session?course=beginner-ai');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expectPosition(page, 1, all.length, 3, all[0]!.screenCount);
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expectPosition(page, 1, all.length, 3, all[0]!.screenCount);
});
