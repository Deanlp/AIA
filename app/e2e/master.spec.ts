import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { RawMaster } from '../content-pipeline/masters.ts';
import type { Badge, Progress, ReviewItem, Session } from '../src/lib/types.ts';
import { expectOnePrimary, onboard, readTable } from './helpers.ts';

const topic = JSON.parse(readFileSync('content/masters/ask-well.json', 'utf8')) as RawMaster;
const questions = topic.steps.flatMap((s) => [...s.screens.flatMap((x) => (x.kind === 'check' ? [x] : [])), ...(s.final?.questions ?? [])]);
const finals = topic.steps[3]!.final!.questions;

/** Marks lessons or steps as done, straight in this phone's data. */
async function seed(page: Page, ids: string[]) {
  await page.evaluate(
    (all) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('smme-ai-academy');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const learnerId = localStorage.getItem('aia.learnerId')!;
          const tx = db.transaction('progress', 'readwrite');
          for (const lessonId of all) tx.objectStore('progress').put({ learnerId, lessonId, status: 'done', lastScreen: 5, updatedAt: Date.now() });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    ids,
  );
}

const frame = (page: Page) => page.getByTestId('master-frame');

/** Goes through a step to its end. `wrong` names the questions to get wrong. */
async function doStep(page: Page, wrong: string[] = []) {
  for (let i = 0; i < 30; i++) {
    await expect(frame(page).or(page.getByTestId('step-done')).or(page.getByRole('heading', { name: 'Nearly there' }))).toBeVisible();
    if (!(await frame(page).isVisible())) return;
    await expectOnePrimary(page, 'a step');
    const at = await frame(page).innerText();
    const q = questions.find((x) => at.includes(x.q) && x.options.every((o) => at.includes(o)));
    if (q) {
      const option = wrong.includes(q.q) ? q.options.find((_, k) => k !== q.correct)! : q.options[q.correct]!;
      await page.getByRole('radio').filter({ hasText: option }).click();
      await page.getByRole('button', { name: 'Check answer' }).click();
      await expect(page.getByRole('status')).toContainText(wrong.includes(q.q) ? 'The answer is' : 'That’s it');
    }
    await page.locator('[data-primary]').click();
    await expect.poll(() => page.getByTestId('master-frame').innerText().catch(() => '')).not.toBe(at);
  }
}

test('all four steps, a last check that needs another try, and the badge', async ({ page }) => {
  await onboard(page);
  await page.goto('/master/ask-well');
  await expect(page.getByText('4 steps, about')).toBeVisible();
  await expect(page.getByText('opens after step 1')).toBeVisible();
  await expectOnePrimary(page, 'topic page');
  await page.getByRole('button', { name: /^Start: See it done/ }).click();
  await doStep(page);
  await expect(page.getByRole('heading', { name: 'Step 1 done' })).toBeVisible();
  for (const n of [2, 3]) {
    await page.getByRole('button', { name: /^Next: / }).click();
    await doStep(page);
    await expect(page.getByRole('heading', { name: `Step ${n} done` })).toBeVisible();
  }
  await page.getByRole('button', { name: /^Next: / }).click();
  await doStep(page, finals.slice(0, 2).map((q) => q.q));
  await expect(page.getByText('You got 2 of 4. Your badge needs 3.')).toBeVisible();
  expect(await readTable<Badge>(page, 'badges')).not.toContainEqual(expect.objectContaining({ badgeId: 'master-ask-well' }));
  await page.getByRole('button', { name: 'Try them again' }).click();
  await expect(page.getByText('Another try, question 1 of 2')).toBeVisible();
  await doStep(page);
  await expect(page.getByTestId('earned-badges')).toContainText('Asks well');

  const sessions = await readTable<Session>(page, 'sessions');
  expect(sessions).toHaveLength(4);
  expect(sessions.every((s) => s.ended === 'finished' && s.endedAt)).toBe(true);
  // Only the last check comes back later, with the first answers.
  const reviews = await readTable<ReviewItem>(page, 'reviews');
  expect(reviews).toHaveLength(4);
  expect(reviews.filter((r) => r.lastResult === 'wrong')).toHaveLength(2);

  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(page.getByText('4 of 4 steps done')).toBeVisible();
  await page.goto('/rewards');
  await expect(page.getByRole('heading', { name: /Topics/ })).toBeVisible();
});

test('a step opens again where it was left, and a finished one saves nothing', async ({ page }) => {
  await onboard(page);
  await page.goto('/master/ask-well/1');
  await page.getByRole('button', { name: 'Add the facts' }).click();
  await expect(frame(page)).toHaveAttribute('data-frame', '1');
  await page.reload();
  await expect(frame(page)).toHaveAttribute('data-frame', '1');
  await page.getByRole('button', { name: /^Leave this step/ }).click();
  await page.goto('/learn');
  await page.getByRole('link', { name: 'Carry on: Asking well, step 1 of 4' }).click();
  await page.getByRole('button', { name: /^Carry on: / }).click();
  await expect(frame(page)).toHaveAttribute('data-frame', '1');

  await seed(page, ['master-ask-well-1']);
  const tables = ['progress', 'sessions', 'reviews', 'badges'];
  const before = await Promise.all(tables.map((t) => readTable(page, t)));
  await page.goto('/master/ask-well/1');
  await doStep(page).catch(() => undefined);
  await expect(page).toHaveURL(/\/master\/ask-well$/);
  expect(await Promise.all(tables.map((t) => readTable(page, t)))).toEqual(before);
});

test('steps open in order, and an unknown topic goes to Learn', async ({ page }) => {
  await onboard(page);
  await page.goto('/master/ask-well/3');
  await expect(page).toHaveURL(/\/master\/ask-well$/);
  expect((await readTable<Progress>(page, 'progress')).filter((p) => p.lessonId.startsWith('master-'))).toEqual([]);
  await page.goto('/master/nope');
  await expect(page).toHaveURL(/\/learn$/);
});

test('the course page and a finished lesson lead to the topic', async ({ page }) => {
  await onboard(page);
  await seed(page, ['w2-l1']);
  for (const from of ['/course/beginner-ai', '/recap?course=beginner-ai&lesson=w2-l1']) {
    await page.goto(from);
    await page.getByRole('link', { name: /Master this: Asking well/ }).click();
    await expect(page.getByRole('heading', { name: 'Asking well', level: 1 })).toBeVisible();
  }
});

test('every kind of screen passes axe, has big tap targets and fits 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page);
  await seed(page, [1, 2, 3].map((n) => `master-ask-well-${n}`));
  const look = async (where: string) => {
    await page.waitForTimeout(300);
    const r = await new AxeBuilder({ page } as unknown as ConstructorParameters<typeof AxeBuilder>[0]).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${where}: ${v.id} – ${v.nodes.map((x) => x.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), where).toBeLessThanOrEqual(320);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, a, [role=radio], label')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r: b }) => b.width > 0 && (b.width < 48 || b.height < 48))
        .map(({ el }) => el.textContent),
    );
    expect(small, where).toEqual([]);
  };
  await page.goto('/master/ask-well');
  await expect(page.getByText('3 of 4 steps done')).toBeVisible();
  await look('topic page');
  for (const n of [1, 2, 3, 4]) {
    await page.goto(`/master/ask-well/${n}`);
    for (let i = 0; i < 10 && (await frame(page).isVisible({ timeout: 2000 }).catch(() => false)); i++) {
      if (await page.getByRole('button', { name: 'Check answer' }).isVisible()) {
        await page.getByRole('radio').first().click();
        await page.getByRole('button', { name: 'Check answer' }).click();
      }
      await look(`step ${n}, screen ${i + 1}`);
      await page.locator('[data-primary]').click();
    }
  }
});
