import { expect, test, type Page } from '@playwright/test';
import { expectOnePrimary, finishCurrentLesson, onboard, readTable, swipe } from './helpers.ts';

/** The welcome screens, answered by someone who uses AI often. */
async function onboardOften(page: Page, goal = 'Everyday life and home') {
  await page.goto('/');
  await page.getByRole('radio', { name: goal }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'I use it often' }).click();
  const status = await page.getByRole('status').innerText();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'No reminder' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByRole('heading', { name: /^You in/ })).toBeVisible();
  return status;
}

const card = (page: Page) => page.getByTestId('fast-track-card');
const know = (page: Page) => page.getByRole('button', { name: /^(I know this|I’ve done this)$/ });
const teach = (page: Page) => page.getByRole('button', { name: /^(Teach me this|Give me the task)$/ });

/** Answers every card that's left; `learn` picks the titles to be taught. */
async function answerCards(page: Page, learn: RegExp) {
  for (;;) {
    await expect(card(page).or(page.getByTestId('fast-track-list'))).toBeVisible();
    if (await page.getByTestId('fast-track-list').isVisible()) return;
    const title = await card(page).getByRole('heading', { level: 1 }).innerText();
    const label = (await card(page).getAttribute('aria-label'))!;
    await (learn.test(title) ? teach(page) : know(page)).click();
    await expect(page.getByRole('group', { name: label })).toHaveCount(0);
  }
}

test('someone who uses AI often skips what they know, and nothing they skipped counts as done', async ({ page }) => {
  expect(await onboardOften(page)).toContain('You can skip the basics you already know');
  await expectOnePrimary(page, 'plan with the offer');
  await page.getByRole('button', { name: 'Take the fast track' }).click();
  await expect(card(page)).toBeFocused();
  await expectOnePrimary(page, 'card');
  await expect(page.getByText(/^Card 1 of \d+$/)).toBeVisible();

  // A swipe never answers for them.
  await swipe(page);
  await expect(page.getByText(/^Card 1 of/)).toBeVisible();

  // Back one card, then leave halfway and come back to the same card.
  await know(page).click();
  await expect(page.getByText(/^Card 2 of/)).toBeVisible();
  await page.getByRole('button', { name: 'Back one card' }).click();
  await expect(page.getByText(/^Card 1 of/)).toBeVisible();
  await know(page).click();
  await page.getByRole('button', { name: /Leave the fast track/ }).click();
  await expect(page.getByTestId('fast-track-way')).toHaveAttribute('data-state', 'busy');
  await expectOnePrimary(page, 'course page, halfway');
  await page.reload();
  await page.getByRole('button', { name: 'Carry on with the cards' }).click();
  await expect(page.getByText(/^Card 2 of/)).toBeVisible();

  await answerCards(page, /^(Your first prompt|Ask for options)$/);
  const list = page.getByTestId('fast-track-list');
  await expect(list).toBeFocused();
  await expect(list.getByRole('heading', { level: 1 })).toHaveText(/^You know \d+ of the \d+$/);
  await expect(list.getByRole('listitem')).toHaveCount(4);
  await expect(list).toContainText('What never to share');
  await expect(list).toContainText('When AI gets it wrong');
  await expectOnePrimary(page, 'list');

  expect(await readTable(page, 'progress')).toEqual([]);
  const sessions = await readTable<{ id: string; ended: string; blocksDone: number }>(page, 'sessions');
  expect(sessions).toHaveLength(1);
  expect(sessions[0]).toMatchObject({ id: 'fast-track-beginner-ai', ended: 'finished', blocksDone: 0 });

  // The list, one lesson after another, then the next course.
  await page.getByRole('button', { name: 'Start my list' }).click();
  for (const title of ['What never to share', 'Your first prompt', 'When AI gets it wrong', 'Ask for options']) {
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await finishCurrentLesson(page);
    await expect(page.getByText('Session done')).toBeVisible();
    if (title === 'What never to share') await expect(page.getByRole('button', { name: /progress/i })).toBeVisible(); // still their first session
    if (title !== 'Ask for options') await page.getByRole('button', { name: 'Next lesson' }).click();
  }
  await expect(page.getByText('Next course: AI for Everyday Life')).toBeVisible();
  expect((await readTable<{ status: string }>(page, 'progress')).filter((p) => p.status === 'done')).toHaveLength(4);
  const badges = (await readTable<{ badgeId: string }>(page, 'badges')).map((b) => b.badgeId);
  expect(badges).toContain('fast-track-beginner-ai');
  await expect(page.getByTestId('earned-badges')).toContainText('Gaps filled');
  expect(badges).not.toContain('first-conversation');
  expect(badges).not.toContain('course-beginner-ai');

  await page.goto('/course/everyday-ai');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Best after')).toHaveCount(0);
});

test('the way in for everyone else, and the way back to the full course', async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole('button', { name: 'Take the fast track' })).toHaveCount(0);
  await page.goto('/course/beginner-ai');
  await expectOnePrimary(page, 'course page with the offer');
  await page.getByRole('button', { name: 'Take the fast track' }).click();
  await answerCards(page, /^$/);
  await page.goto('/course/beginner-ai');
  const way = page.getByTestId('fast-track-way');
  await expect(way).toContainText('2 lessons left on your list');
  await expectOnePrimary(page, 'course page on the fast track');
  await page.getByText(/See or open the \d+ lessons/).first().click();
  const skipped = page.getByRole('link', { name: /What AI is.*You know this/ });
  await expect(skipped).toBeVisible();

  // A skipped lesson opens as a normal lesson, and counts once it's finished.
  await skipped.click();
  await finishCurrentLesson(page);
  await page.goto('/course/beginner-ai');
  await page.getByText(/See or open the \d+ lessons/).first().click();
  await expect(page.getByRole('link', { name: /What AI is.*Recap/ })).toBeVisible();

  await way.getByRole('button', { name: 'Take the full course instead' }).click();
  await expect(way).toHaveAttribute('data-state', 'offer');
  await expect(page.getByText('You know this')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /What AI is.*Recap/ })).toBeVisible();
});

test('goals that start in another course make no promise of a fast track', async ({ page }) => {
  expect(await onboardOften(page, 'Staying safe from scams')).toContain('You can open any lesson');
  await expect(page.getByRole('button', { name: 'Take the fast track' })).toHaveCount(0);
  await page.goto('/fast-track?course=stay-safe');
  await expect(page).toHaveURL(/\/course\/stay-safe$/);
});

test('the cards and the list work with no internet', async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto('/fast-track?course=beginner-ai');
  await answerCards(page, /^$/);
  await expect(page.getByTestId('fast-track-list')).toContainText('What never to share');
});

test('"How’s it going?" is asked once after three lessons, and "Too easy" leads to the cards', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  const check = page.getByTestId('pace-check');
  for (const n of [1, 2, 3]) {
    await finishCurrentLesson(page);
    await expect(page.getByText('Session done')).toBeVisible();
    if (n === 3) break;
    await expect(check).toHaveCount(0);
    await page.getByRole('button', { name: 'Next lesson' }).click();
  }
  await expect(check).toBeVisible();
  await expectOnePrimary(page, 'wrap-up with the question');
  await check.getByRole('radio', { name: 'Too much' }).click();
  await expect(check.getByRole('status')).toContainText('one lesson a day');
  await check.getByRole('radio', { name: 'Too easy' }).click();
  await expect(check.getByRole('status')).toContainText('skip what you know');
  await expectOnePrimary(page, 'wrap-up, too easy');
  await page.getByRole('button', { name: 'Take the fast track' }).click();
  await expect(card(page)).toBeFocused();
  // Leaving without answering a card: the question doesn't come back.
  await page.getByRole('button', { name: /Leave the fast track/ }).click();
  await page.getByRole('button', { name: /^Start/ }).first().click();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(check).toHaveCount(0);
});

test('a skipped lesson’s question comes back the next day, and a wrong answer offers the lesson', async ({ page }) => {
  await onboard(page);
  await page.goto('/fast-track?course=beginner-ai');
  await answerCards(page, /^$/);
  const reviews = await readTable<{ lastResult: string | null; nextDue: number }>(page, 'reviews');
  expect(reviews.every((r) => r.lastResult === null)).toBe(true);
  expect(reviews.filter((r) => r.nextDue <= Date.now() + 86_400_000)).toHaveLength(2);

  // Two lessons are left, so today's session has no quick review.
  await page.getByRole('button', { name: 'Start my list' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'What never to share' })).toBeVisible();
  await finishCurrentLesson(page);
  await page.evaluate(() => localStorage.setItem('aia.dev.timeOffsetMs', String(86_400_000)));
  await page.goto('/session?course=beginner-ai');
  await expect(page.getByText('You said you know “What AI is (and isn’t)”')).toBeVisible();
  await expectOnePrimary(page, 'quick review of a skipped lesson');
  await page.getByRole('radio', { name: /search engine/ }).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('status')).toContainText('The lesson takes 2 minutes if you want it');
  await expectOnePrimary(page, 'wrong answer');
  await page.getByRole('button', { name: 'Read the lesson' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /What AI is/ })).toBeVisible();
});
