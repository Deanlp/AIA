import { expect, type Page } from '@playwright/test';

/** Stubs the Notification API and records every OS permission request. */
export async function stubNotifications(page: Page, result: NotificationPermission = 'granted') {
  await page.addInitScript((res) => {
    const w = window as unknown as { __osPrompts: number; __promptVisibleAtRequest: boolean[] };
    w.__osPrompts = 0;
    w.__promptVisibleAtRequest = [];
    let perm: NotificationPermission = 'default';
    class FakeNotification {
      static get permission() {
        return perm;
      }
      static async requestPermission() {
        w.__osPrompts++;
        // Was our in-app PermissionPrompt on screen (or just tapped) when the OS dialog was requested?
        w.__promptVisibleAtRequest.push(Boolean(document.querySelector('[role="dialog"]')));
        perm = res;
        return res;
      }
    }
    Object.defineProperty(window, 'Notification', { value: FakeNotification, configurable: true });
  }, result);
}

/** Counts visible, non-inert primary buttons. */
export async function primaryCount(page: Page): Promise<number> {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-primary]')].filter((el) => {
      if (el.closest('[inert]') || el.closest('[aria-hidden="true"]')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }).length,
  );
}

export async function expectOnePrimary(page: Page, where: string) {
  await expect.poll(() => primaryCount(page), { message: `exactly one primary button on ${where}` }).toBe(1);
}

export async function onboard(page: Page, opts: { checkPrimaries?: boolean; url?: string } = {}) {
  const check = async (w: string) => opts.checkPrimaries && (await expectOnePrimary(page, w));
  await page.goto(opts.url ?? '/');
  await check('welcome');
  await page.getByRole('radio', { name: 'Everyday life and home' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Never used it' }).click();
  await check('comfort');
  await page.getByRole('button', { name: 'Continue' }).click();
  await check('length');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'No reminder' }).click();
  await check('reminder');
  await page.getByRole('button', { name: 'Continue' }).click();
  await check('name');
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByRole('heading', { name: 'You in 2 weeks' })).toBeVisible();
  await check('journey');
}

/** Clicks through text screens of the current lesson up to the check, answers, and finishes. */
export async function finishCurrentLesson(page: Page, opts: { checkPrimaries?: boolean; answer?: RegExp } = {}) {
  for (;;) {
    if (opts.checkPrimaries) await expectOnePrimary(page, `lesson screen`);
    const go = page.getByRole('button', { name: /^(Let's go|Next)$/ });
    const checkBtn = page.getByRole('button', { name: 'Check answer' });
    await expect(go.or(checkBtn)).toBeVisible();
    if (await checkBtn.isVisible()) break;
    await go.click();
  }
  // Options are in random order, so a test that needs a right or wrong answer names it.
  await (opts.answer ? page.getByRole('radio', { name: opts.answer }) : page.getByRole('radio').first()).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  if (opts.checkPrimaries) await expectOnePrimary(page, 'answered check');
  const finish = page.getByRole('button', { name: 'Finish lesson' });
  const next = page.getByRole('button', { name: 'Next' });
  await expect(finish.or(next)).toBeVisible();
  if (await next.isVisible()) {
    await next.click();
    if (opts.checkPrimaries) await expectOnePrimary(page, 'try it');
    await page.getByRole('button', { name: /^I (tried|did) it$/ }).click();
  } else {
    await finish.click();
  }
}

export async function readTable<T>(page: Page, table: string): Promise<T[]> {
  return page.evaluate(
    (t) =>
      new Promise<T[]>((resolve, reject) => {
        const req = indexedDB.open('smme-ai-academy');
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(t, 'readonly');
          const all = tx.objectStore(t).getAll();
          all.onsuccess = () => {
            resolve(all.result as T[]);
            db.close();
          };
          all.onerror = () => reject(all.error);
        };
        req.onerror = () => reject(req.error);
      }),
    table,
  );
}

export async function currentScreen(page: Page): Promise<number> {
  return Number(await page.getByTestId('screen').getAttribute('data-screen'));
}

/** One finger across the screen, as real touch input, so the browser's own scrolling rules apply. */
export async function swipe(page: Page, by: { dx?: number; dy?: number } = {}, from = { x: 320, y: 400 }) {
  const { dx = -200, dy = 0 } = by;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (dx * i) / 8, y: from.y + (dy * i) / 8 }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
