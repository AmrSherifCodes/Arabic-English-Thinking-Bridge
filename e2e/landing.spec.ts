import { test, expect, type Page } from '@playwright/test';

async function seedReturningUser(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem('tb.ageGateCompleted', 'true');
    window.localStorage.setItem('tb.onboardingComplete', 'true');
    window.localStorage.setItem('tb.mascotOnboardingSeen.v1', 'true');
    window.localStorage.setItem('tb.launchGateSeen.v1', 'true');
    window.localStorage.setItem('tb.userSetupDone.v1', 'true');
    window.localStorage.setItem('tb.learner_mode', 'regular');
    window.localStorage.setItem('tb.yt_nudge_dismissed_v1', 'true');
    window.localStorage.setItem(
      'tb.progressionState',
      JSON.stringify({
        xp: 0,
        streak: 0,
        completedLessonIds: [],
        currentStage: 'A0',
      })
    );
    window.localStorage.setItem(
      'tb.userPrefs.v1',
      JSON.stringify({
        version: 1,
        targetLanguage: 'en',
        preferredDoor: 'languages',
        onboardingCompleted: true,
      })
    );
  });
}

test('landing page renders zero-scroll mobile hub and primary CTA', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page.locator('h1').first()).toBeVisible();
  const startBtn = page.getByTestId('landing-start-learning-btn');
  await expect(startBtn).toBeVisible();
  await expect(page.getByTestId('landing-all-features-btn')).toBeVisible();
});

test.describe('Zero-scroll 100dvh mobile hub & All Features modal', () => {
  const viewports = [
    { name: 'Android compact (360x740)', width: 360, height: 740 },
    { name: 'iOS iPhone (390x844)', width: 390, height: 844 },
    { name: 'Android Pixel (411x866)', width: 411, height: 866 },
    { name: 'Desktop (1280x800)', width: 1280, height: 800 },
  ];

  for (const vp of viewports) {
    test(`fits cleanly inside 100dvh with zero scroll on ${vp.name}`, async ({ page }) => {
      const consoleErrs: string[] = [];
      const pageErrs: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') {
          const text = m.text();
          if (!text.includes('An SSL certificate error occurred when fetching the script.')) {
            consoleErrs.push(text);
          }
        }
      });
      page.on('pageerror', (e) => pageErrs.push(e.message));

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await seedReturningUser(page);
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');

      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const cta = document.querySelector('[data-testid="landing-continue-returning-btn"], [data-testid="landing-start-learning-btn"]')?.getBoundingClientRect();
        const menuBtn = document.querySelector('[data-testid="landing-all-features-btn"]')?.getBoundingClientRect();
        const zombieBtn = document.querySelector('[data-testid="landing-zombie-story-btn"]')?.getBoundingClientRect();
        return {
          scrollHeight: doc.scrollHeight,
          innerHeight: window.innerHeight,
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          ctaBottom: cta?.bottom ?? 9999,
          ctaHeight: cta?.height ?? 0,
          menuBottom: menuBtn?.bottom ?? 9999,
          menuHeight: menuBtn?.height ?? 0,
          zombieHeight: zombieBtn?.height ?? 0,
        };
      });

      expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight + 2);
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
      expect(metrics.ctaBottom).toBeLessThanOrEqual(metrics.innerHeight);
      expect(metrics.menuBottom).toBeLessThanOrEqual(metrics.innerHeight);
      expect(metrics.ctaHeight).toBeGreaterThanOrEqual(48);
      expect(metrics.menuHeight).toBeGreaterThanOrEqual(48);
      expect(metrics.zombieHeight).toBeGreaterThanOrEqual(48);
      expect(consoleErrs).toEqual([]);
      expect(pageErrs).toEqual([]);
    });
  }

  test('remains zero-overflow on 360x740 at 150% font scaling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await seedReturningUser(page);
    await page.goto('/');
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '24px';
    });
    await page.waitForTimeout(100);

    const metrics = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight + 2);
  });

  test('switches AR/EN cleanly, opens/closes modal (X, backdrop, Escape), and routes every modal link', async ({ page }) => {
    const consoleErrs: string[] = [];
    const pageErrs: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const text = m.text();
        // Self-signed localhost cert in vite preview rejects Service Worker script fetch
        if (!text.includes('An SSL certificate error occurred when fetching the script.')) {
          consoleErrs.push(text);
        }
      }
    });
    page.on('pageerror', (e) => pageErrs.push(e.message));

    await page.setViewportSize({ width: 360, height: 740 });
    await seedReturningUser(page);
    await page.goto('/');

    // Language toggle AR <-> EN
    const langBtn = page.getByTestId('landing-lang-toggle');
    await expect(page.locator('.egyptian-landing')).toHaveAttribute('dir', 'rtl');
    await langBtn.click();
    await expect(page.locator('.egyptian-landing')).toHaveAttribute('dir', 'ltr');
    await langBtn.click();
    await expect(page.locator('.egyptian-landing')).toHaveAttribute('dir', 'rtl');

    // Open All Features modal and verify 48px+ tap targets & zero overflow
    await page.getByTestId('landing-all-features-btn').click();
    const modal = page.getByTestId('landing-all-features-modal');
    await expect(modal).toBeVisible();

    const modalCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('[data-testid^="menu-link-"]'));
      const minHeight = Math.min(...cards.map((el) => el.getBoundingClientRect().height));
      const overflowX = cards.some((el) => {
        const r = el.getBoundingClientRect();
        return r.left < -1 || r.right > window.innerWidth + 1;
      });
      return { count: cards.length, minHeight, overflowX };
    });
    expect(modalCheck.count).toBe(14);
    expect(modalCheck.minHeight).toBeGreaterThanOrEqual(48);
    expect(modalCheck.overflowX).toBe(false);

    // Close via X button
    await page.getByTestId('all-features-close-btn').click();
    await expect(modal).toBeHidden();

    // Reopen and close via backdrop tap
    await page.getByTestId('landing-all-features-btn').click();
    await expect(modal).toBeVisible();
    await modal.click({ position: { x: 10, y: 10 } });
    await expect(modal).toBeHidden();

    // Reopen and close via Escape
    await page.getByTestId('landing-all-features-btn').click();
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();

    // Test every route link in the modal
    const routeChecks: Array<{ testId: string; expectUrl?: RegExp; expectSelector?: string }> = [
      { testId: 'menu-link-languages', expectUrl: /\/app/ },
      { testId: 'menu-link-lang-switcher', expectUrl: /\/app/, expectSelector: '#lang-modal-title' },
      { testId: 'menu-link-story', expectUrl: /\/story/ },
      { testId: 'menu-link-zombie-story', expectUrl: /\/zombie-story/ },
      { testId: 'menu-link-quran', expectUrl: /\/quran/ },
      { testId: 'menu-link-hadith', expectUrl: /\/hadith/ },
      { testId: 'menu-link-nahw', expectUrl: /\/nahw/ },
      { testId: 'menu-link-literacy', expectUrl: /\/literacy/ },
      { testId: 'menu-link-exam', expectUrl: /\/exam/ },
      { testId: 'menu-link-leaderboard', expectUrl: /\/app/, expectSelector: 'text=التحديات السريعة' },
      { testId: 'menu-link-dictionary', expectUrl: /\/app/, expectSelector: 'input' },
      { testId: 'menu-link-settings', expectUrl: /\/app/, expectSelector: 'button' },
      { testId: 'menu-link-rescue', expectSelector: '[data-testid="rescue-sheet-modal"]' },
    ];

    for (const check of routeChecks) {
      await page.goto('/');
      await page.getByTestId('landing-all-features-btn').click();
      await expect(page.getByTestId('landing-all-features-modal')).toBeVisible();
      await page.getByTestId(check.testId).click();
      if (check.expectUrl) {
        await expect(page).toHaveURL(check.expectUrl);
      }
      if (check.expectSelector) {
        await expect(page.locator(check.expectSelector).first()).toBeVisible({ timeout: 10000 });
      }
    }

    // Verify tb.userPrefs.v1 targetLanguage was preserved cleanly
    const savedPrefs = await page.evaluate(() => window.localStorage.getItem('tb.userPrefs.v1'));
    expect(savedPrefs).toBeTruthy();
    expect(JSON.parse(savedPrefs!).targetLanguage).toBe('en');

    expect(consoleErrs).toEqual([]);
    expect(pageErrs).toEqual([]);
  });
});
