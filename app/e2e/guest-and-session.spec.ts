import { expect, test, type Page } from '@playwright/test';
import { currentScreen, expectOnePrimary, finishCurrentLesson, onboard, readTable } from './helpers.ts';

test('a guest finishes lesson 1 with no account, cookies or consent wall; one primary per screen', async ({ page, context }) => {
  await onboard(page, { checkPrimaries: true });
  await expect(page.getByText(/cookie|consent/i)).toHaveCount(0);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page, { checkPrimaries: true });
  await expect(page.getByText('Session done')).toBeVisible();
  await expectOnePrimary(page, 'wrap-up');
  await expect(page.getByRole('button', { name: 'About my progress' })).toBeVisible();
  expect(await context.cookies()).toEqual([]);
  const progress = await readTable<{ lessonId: string; status: string }>(page, 'progress');
  expect(progress.find((p) => p.lessonId === 'w1-l1')?.status).toBe('done');

  for (const path of ['/learn', '/rewards', '/me', '/privacy', '/course/beginner-ai', '/course/stay-safe']) {
    await page.goto(path);
    await expectOnePrimary(page, path);
  }
  // A flipped badge's Share button becomes the one primary on Rewards.
  await page.goto('/rewards');
  await page.getByRole('button', { name: /First lesson\. Earned/ }).click();
  await expectOnePrimary(page, 'rewards with a flipped card');
});

test('killing the app mid-screen and reopening within 24 hours returns to the same screen with the recap', async ({ page, context }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await page.getByRole('button', { name: "Let's go" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  expect(await currentScreen(page)).toBe(2);
  // The kill must come after the screen is saved, as it would on a real phone.
  await expect.poll(() => readTable<{ lessonId: string; lastScreen: number }>(page, 'progress')
    .then((rows) => rows.find((row) => row.lessonId === 'w1-l1')?.lastScreen)).toBe(2);
  await page.close(); // kill

  const again = await context.newPage();
  await again.goto('/');
  await expect(again.getByTestId('resume-recap')).toContainText('Last time: AI chat tools are fast, well-read assistants');
  await expectOnePrimary(again, 'resume recap');
  await again.getByRole('button', { name: 'Carry on' }).click();
  await expect(again.getByTestId('screen')).toHaveAttribute('data-screen', '2');
  const sessions = await readTable<{ resumedAt?: number }>(again, 'sessions');
  expect(sessions.some((s) => s.resumedAt)).toBe(true);
});

test('after more than 24 hours the current block restarts at screen 1 and finished blocks stay finished', async ({ page, context }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page, { answer: /search engine/ }); // wrong on purpose
  await page.getByRole('button', { name: 'Done for now' }).click();
  await expect(page.getByRole('heading', { name: 'AI Basics', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start · about 2 min' }).click();
  await page.getByRole('button', { name: "Let's go" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  expect(await currentScreen(page)).toBe(2);
  await page.evaluate(() => localStorage.setItem('aia.dev.timeOffsetMs', String(25 * 3600 * 1000)));
  await page.close();

  const again = await context.newPage();
  await again.goto('/');
  await expect(again.getByRole('heading', { name: 'Lesson a Day' })).toBeVisible();
  await again.getByRole('button', { name: 'Continue' }).click();
  // Lesson 1's review is now due, so a warm-up comes first.
  await expect(again.getByText('Quick review')).toBeVisible();
  await again.getByRole('radio', { name: /well-read assistant/ }).click();
  await again.getByRole('button', { name: 'Check answer' }).click();
  await expect(again.getByText('Correct', { exact: true })).toBeVisible();
  await again.getByRole('button', { name: 'Next' }).click();
  await expect(again.getByTestId('resume-recap')).toHaveCount(0);
  expect(await currentScreen(again)).toBe(0);
  await expect(again.getByRole('heading', { name: /What never to share/ })).toBeVisible();

  const progress = await readTable<{ lessonId: string; status: string }>(again, 'progress');
  expect(progress.find((p) => p.lessonId === 'w1-l1')?.status).toBe('done');
  const sessions = await readTable<{ ended?: string }>(again, 'sessions');
  expect(sessions.filter((s) => s.ended === 'interrupted')).toHaveLength(1);
  const reviews = await readTable<{ intervalDays: number }>(again, 'reviews');
  expect(reviews[0]?.intervalDays).toBe(3);
});

interface SavedReview {
  questionId: string;
  nextDue: number;
}

/** Finishes the first two lessons, then opens the next session a day later, when both checks are due. */
async function openDueReview(page: Page) {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Done for now' }).click();
  await page.getByRole('button', { name: 'Start · about 2 min' }).click();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('aia.dev.timeOffsetMs', String(25 * 3600 * 1000)));
  await page.goto('/session?course=beginner-ai');
  await expect(page.getByText('Warm-up: 1 of 2')).toBeVisible();
}

test('"Skip review" opens the lesson, saves nothing and the questions come back next session', async ({ page }) => {
  await openDueReview(page);
  await expectOnePrimary(page, 'quick review');
  const tables = ['reviews', 'badges', 'settings'];
  const before = await Promise.all(tables.map((t) => readTable(page, t)));

  await page.getByRole('radio').first().click(); // picked but not checked
  await page.getByRole('button', { name: 'Skip review' }).click();
  expect(await currentScreen(page)).toBe(0);
  await expect(page.getByText('Quick review')).toHaveCount(0);
  // Skipped questions add nothing to the bar: 4 is its smallest value.
  await expect(page.getByRole('progressbar', { name: 'Session progress' })).toHaveAttribute('aria-valuenow', '4');
  expect(await Promise.all(tables.map((t) => readTable(page, t)))).toEqual(before);

  await page.getByRole('button', { name: /^Leave the session/ }).click();
  await expect(page.getByRole('heading', { name: 'AI Basics', exact: true })).toBeVisible();
  await page.goto('/session?course=beginner-ai');
  await expect(page.getByText('Warm-up: 1 of 2')).toBeVisible();
});

test('skipping part-way keeps the checked answer and leaves the rest due', async ({ page }) => {
  await openDueReview(page);
  const before = await readTable<SavedReview>(page, 'reviews');
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Warm-up: 2 of 2')).toBeVisible();
  await page.getByRole('button', { name: 'Skip review' }).click();
  expect(await currentScreen(page)).toBe(0);

  await expect.poll(async () => (await readTable<SavedReview>(page, 'reviews'))
    .filter((r) => r.nextDue !== before.find((b) => b.questionId === r.questionId)?.nextDue).length).toBe(1);
});

test('the last checked review question offers only "Next"', async ({ page }) => {
  await openDueReview(page);
  for (const n of [1, 2]) {
    await expect(page.getByText(`Warm-up: ${n} of 2`)).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await expect(page.getByRole('button', { name: 'Skip review' })).toHaveCount(n === 1 ? 1 : 0);
    await page.getByRole('button', { name: 'Next' }).click();
  }
  expect(await currentScreen(page)).toBe(0);
});

interface SavedSession {
  ended?: string;
  blocksDone: number;
  courseId?: string;
}

test('"Next lesson" on the wrap-up carries on, and both lessons count as finished sessions', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await expect(page.getByText(/^Mute message notifications/)).toBeVisible();
  await finishCurrentLesson(page);
  await expectOnePrimary(page, 'first wrap-up');
  await expect(page.getByRole('button', { name: 'About my progress' })).toBeVisible();
  await expect(page.getByText('Up next', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Next lesson' }).click();

  await expect(page.getByRole('heading', { name: /What never to share/ })).toBeVisible();
  expect(await currentScreen(page)).toBe(0);
  await expect(page.getByText(/^Mute message notifications/)).toHaveCount(0);
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expectOnePrimary(page, 'second wrap-up');
  await expect(page.getByRole('button', { name: 'About my progress' })).toHaveCount(0);
  const sessions = await readTable<SavedSession>(page, 'sessions');
  expect(sessions).toHaveLength(2);
  for (const s of sessions) expect(s).toMatchObject({ ended: 'finished', blocksDone: 1, courseId: 'beginner-ai' });

  // Back doesn't reopen a finished lesson.
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByTestId('screen')).toBeVisible();
  await page.goBack();
  await expect(page).not.toHaveURL(/\/session/);
});

test('carrying on after a skipped review goes straight to the next lesson and keeps the questions due', async ({ page }) => {
  await openDueReview(page);
  await page.getByRole('button', { name: 'Skip review' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', '0');
  await expect(page.getByText('Quick review')).toHaveCount(0);
  await page.getByRole('button', { name: /^Leave the session/ }).click();
  await expect(page.getByRole('heading', { name: 'AI Basics', exact: true })).toBeVisible();
  await page.goto('/session?course=beginner-ai');
  await expect(page.getByText('Warm-up: 1 of 2')).toBeVisible();
});

test('the end of a course with nothing after it offers the shelf', async ({ page }) => {
  await onboard(page);
  const ids = await page.evaluate(async () => {
    const weeks = await Promise.all([1, 2].map(async (n) => (await fetch(`/lessons/stay-safe/week-${n}.json`)).json() as Promise<{ lessons: { id: string }[] }>));
    return weeks.flatMap((w) => w.lessons.map((l) => l.id));
  });
  const last = ids.pop()!;
  await page.evaluate((lessonIds) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('smme-ai-academy');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const learnerId = localStorage.getItem('aia.learnerId')!;
      const tx = db.transaction('progress', 'readwrite');
      for (const lessonId of lessonIds) tx.objectStore('progress').put({ learnerId, lessonId, status: 'done', lastScreen: 5, updatedAt: Date.now() });
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  }), ids);
  await page.goto(`/session?course=stay-safe&lesson=${last}`);
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(page.getByText('Up next', { exact: false })).toHaveCount(0);
  // AI Basics is still to do, so that's next, here and on the shelf.
  await expect(page.getByText('Next course: AI Basics')).toBeVisible();
  await page.getByRole('button', { name: 'Done for now' }).click();
  await expect(page.getByRole('button', { name: 'Open AI Basics' })).toBeVisible();
  await page.goto('/learn');
  await expect(page.getByRole('button', { name: 'Open AI Basics' })).toBeVisible();
});

test('"Stop here" at a block boundary records a finished session', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'See all courses' }).click();
  await page.getByRole('link', { name: /^AI Words in Plain English/ }).click();
  await page.getByRole('button', { name: /^Standard/ }).click();
  await finishCurrentLesson(page);
  await expect(page.getByRole('button', { name: 'Keep going' })).toBeVisible();
  await expectOnePrimary(page, 'block boundary');
  await page.getByRole('button', { name: 'Stop here' }).click();
  await expect(page.getByText('Session done')).toBeVisible();
  const sessions = await readTable<{ ended?: string; blocksDone: number }>(page, 'sessions');
  expect(sessions).toHaveLength(1);
  expect(sessions[0]).toMatchObject({ ended: 'stopped_at_boundary', blocksDone: 1, courseId: 'ai-words' });
  await page.goto('/dev/metrics');
  await expect(page.getByRole('row', { name: /completion rate/ })).toContainText('100%');
});

test('a finished lesson opens again from its course page and changes nothing that is saved', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  await page.getByRole('button', { name: 'Done for now' }).click();
  const tables = ['progress', 'sessions', 'reviews', 'badges', 'settings'];
  const before = await Promise.all(tables.map((t) => readTable(page, t)));

  await page.getByText(/See or open the \d+ lessons/).first().click();
  await page.getByRole('link', { name: /What AI is/ }).click();
  await page.getByRole('button', { name: 'Read the lesson again' }).click();
  expect(await currentScreen(page)).toBe(0);
  await page.getByRole('button', { name: "Let's go" }).click();
  for (let n = 0; n < 3; n++) await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Back to the course' }).click();
  await expect(page.getByRole('heading', { name: 'AI Basics', exact: true })).toBeVisible();
  expect(await Promise.all(tables.map((t) => readTable(page, t)))).toEqual(before);
});

test('an unfinished lesson can be done on its own, and an unknown one goes to the course page', async ({ page }) => {
  await onboard(page);
  await page.goto('/session?course=stay-safe&lesson=safe-w2-l5');
  await expect(page.getByRole('heading', { name: /been scammed/ })).toBeVisible();
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  const progress = await readTable<{ lessonId: string; status: string }>(page, 'progress');
  expect(progress).toEqual([expect.objectContaining({ lessonId: 'safe-w2-l5', status: 'done' })]);

  await page.goto('/session?course=stay-safe&lesson=no-such-lesson');
  await expect(page).toHaveURL(/\/course\/stay-safe$/);
});

test('"Copy prompt" copies the prompt without its quote marks', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await onboard(page);
  await page.goto('/session?course=beginner-ai&lesson=w1-l3');
  await page.getByRole('button', { name: "Let's go" }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Copy prompt' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Suggest three quick dinners for a family of four, under R150, using chicken and rice.');
});
