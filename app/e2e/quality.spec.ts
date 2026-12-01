import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { finishCurrentLesson, onboard } from './helpers.ts';

const routes = ['/learn', '/rewards', '/me', '/privacy', '/journey', '/onboarding?step=2', '/onboarding?step=3', '/onboarding?step=4', '/onboarding?step=5'];

for (const scheme of ['light', 'dark'] as const) {
  test(`axe passes (WCAG 2.2 AA incl. contrast and target size) in ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    const scan = async (where: string) => {
      // Scan the settled screen, not a frame mid-animation.
      await page.waitForTimeout(100);
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
      const r = await new AxeBuilder({ page } as unknown as ConstructorParameters<typeof AxeBuilder>[0])
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .exclude('[data-dev]')
        .analyze();
      expect(r.violations.map((v) => `${where}: ${v.id} – ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    };
    await page.goto('/');
    await scan('/');
    await page.getByRole('radio', { name: 'Running my home' }).click();
    await scan('/ answered');
    await onboard(page);
    await page.getByRole('button', { name: 'Start lesson 1' }).click();
    await scan('lesson hook');
    await page.getByRole('button', { name: "Let's go" }).click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await scan('wrong answer');
    await page.getByRole('button', { name: 'Finish lesson' }).click();
    await expect(page.getByText('Session done')).toBeVisible();
    await page.waitForTimeout(1300); // the reward "pop" runs once for 1.2s
    await scan('wrap-up');
    for (const r of routes) {
      await page.goto(r);
      await page.waitForLoadState('networkidle');
      await scan(r);
    }
    await page.goto('/rewards');
    await page.getByRole('button', { name: /First lesson\. Earned/ }).click();
    await page.waitForTimeout(600);
    await scan('rewards flipped');
  });
}

test('all tap targets are at least 48x48px', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: 'Start lesson 1' }).click();
  await finishCurrentLesson(page);
  for (const r of ['/', '/learn', '/rewards', '/me', '/onboarding?step=2', '/onboarding?step=4', '/journey']) {
    await page.goto(r);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, a, [role=radio], select, input')]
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
  const cardTransform = await page.locator('[data-testid="badge-week-2"] > div').last().evaluate((el) => getComputedStyle(el).transform);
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
  await expect(page.getByRole('heading', { name: 'What do you want AI to help you with?' })).toBeVisible();
  const elapsed = Date.now() - start;
  console.log(`First load on Fast 3G: ${elapsed} ms`);
  expect(elapsed).toBeLessThan(3000);

  const res = await page.request.get('/lessons/week-1.json');
  const bytes = (await res.body()).length;
  console.log(`Week 1 (8 lessons): ${bytes} bytes`);
  expect(bytes / 8).toBeLessThan(1024 * 1024);
  expect(bytes).toBeLessThan(1024 * 1024);
});
