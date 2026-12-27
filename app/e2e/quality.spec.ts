import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { finishCurrentLesson, onboard } from './helpers.ts';

const routes = [
  '/learn',
  '/rewards',
  '/me',
  '/privacy',
  '/journey',
  '/onboarding?step=2',
  '/onboarding?step=3',
  '/onboarding?step=4',
  '/onboarding?step=5',
  '/course/beginner-ai',
  '/course/ai-words',
  '/course/ai-small-business',
  '/course/stay-safe',
  '/recap?course=beginner-ai&lesson=w1-l1',
  '/fast-track?course=beginner-ai',
];
const COURSES = ['beginner-ai', 'ai-words', 'ai-small-business', 'stay-safe'];

async function scan(page: Page, where: string) {
  // Scan the settled screen, not a frame mid-animation.
  await page.waitForTimeout(100);
  // Scroll-driven animations (the turning books) never "finish", so only wait for time-based ones.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || !(a.timeline instanceof DocumentTimeline)));
  const r = await new AxeBuilder({ page } as unknown as ConstructorParameters<typeof AxeBuilder>[0])
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .exclude('[data-dev]')
    .analyze();
  expect(r.violations.map((v) => `${where}: ${v.id} – ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test('axe passes (WCAG 2.2 AA incl. contrast and target size) on every screen', async ({ page }) => {
  await page.goto('/');
  await scan(page, '/');
  await page.getByRole('radio', { name: 'Everyday life and home' }).click();
  await scan(page, '/ answered');
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await scan(page, 'lesson hook');
  await finishCurrentLesson(page);
  await expect(page.getByText('Session done')).toBeVisible();
  await expect(page.getByTestId('fireworks')).toHaveCount(0); // they take themselves away
  await scan(page, 'wrap-up');
  // Lesson 2 earns the second badge, so there are others to look at.
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await finishCurrentLesson(page);
  await page.getByTestId('earned-badges').getByRole('button', { name: /^First try/ }).click();
  await scan(page, 'floating badge');
  await page.getByRole('button', { name: 'Share my win' }).click();
  await scan(page, 'share sheet over a badge');
  await page.keyboard.press('Escape');
  await page.getByTestId('celebration').getByRole('button', { name: 'See my other badges' }).click();
  await scan(page, 'badge shelf');
  await page.getByRole('button', { name: 'Close' }).click();
  for (const r of routes) {
    await page.goto(r);
    await page.waitForLoadState('networkidle');
    await scan(page, r);
  }
  await page.goto('/rewards');
  await page.getByRole('button', { name: /First lesson\. Earned/ }).click();
  await page.waitForTimeout(600);
  await scan(page, 'rewards flipped');
});

test('axe passes inside a lesson in every course room (hook, answered check, boundary)', async ({ page }) => {
  await onboard(page);
  for (const c of COURSES) {
    await page.goto(`/session?course=${c}&length=quick`);
    await expect(page.getByTestId('screen')).toBeVisible();
    await scan(page, `${c} hook`);
    for (;;) {
      const go = page.getByRole('button', { name: /^(Let's go|Next)$/ });
      const check = page.getByRole('button', { name: 'Check answer' });
      await expect(go.or(check)).toBeVisible();
      if (await check.isVisible()) break;
      await go.click();
    }
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await scan(page, `${c} answered`);
  }
});

test('all tap targets are at least 48x48px', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  for (const r of ['/', '/learn', '/rewards', '/me', '/onboarding?step=2', '/onboarding?step=4', '/journey', '/course/beginner-ai', '/recap?course=beginner-ai&lesson=w1-l1']) {
    await page.goto(r);
    await page.waitForLoadState('networkidle');
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, a, [role=radio], select, input, summary')]
        .filter((el) => !el.closest('p')) // inline text links are exempt (WCAG 2.5.8)
        .filter((el) => !el.closest('[inert]'))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 48 || r.height < 48))
        .map(({ el, r }) => `${el.tagName} "${el.textContent?.trim() || el.getAttribute('aria-label')}" ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small, r).toEqual([]);
  }
});

test('prefers-reduced-motion turns every animation into a fade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/components');
  await page.getByRole('button', { name: 'Queue two toasts' }).click();
  const toastAnim = await page.getByTestId('toast').evaluate((el) => getComputedStyle(el).animationName);
  expect(toastAnim).toBe('fade-in');
  const transitions = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, [role=radio], [class*="card"], [class*="fill"]')].map((el) => getComputedStyle(el).transitionProperty),
  );
  for (const t of transitions) expect(t).not.toMatch(/transform|width|all/);
  await page.getByRole('button', { name: /Prompt builder\. Earned/ }).click();
  const cardTransform = await page.locator('[data-testid="badge-prompt-builder"] > div').last().evaluate((el) => getComputedStyle(el).transform);
  expect(cardTransform).toBe('none');
});

test('first load is under 3 seconds on throttled Fast 3G; a lesson uses less than 1MB', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  // Chrome DevTools "Fast 3G" preset
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 562.5,
    downloadThroughput: (1.44 * 1024 * 1024) / 8,
    uploadThroughput: (675 * 1024) / 8,
  });
  const start = Date.now();
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { name: 'What do you want to get better at?' })).toBeVisible();
  const elapsed = Date.now() - start;
  console.log(`First load on Fast 3G: ${elapsed} ms`);
  expect(elapsed).toBeLessThan(3000);

  const res = await page.request.get('/lessons/beginner-ai/week-1.json');
  const bytes = (await res.body()).length;
  console.log(`Week 1: ${bytes} bytes`);
  expect(bytes / 8).toBeLessThan(1024 * 1024);
  expect(bytes).toBeLessThan(1024 * 1024);
});

test('the main button in a pop-up is filled', async ({ page }) => {
  await onboard(page);
  await page.goto('/me');
  await page.getByRole('button', { name: 'About my progress' }).click();
  const back = page.getByRole('dialog').getByRole('button', { name: 'Back to it' });
  await expect(back).toHaveCSS('background-color', 'rgb(33, 26, 29)');
});
