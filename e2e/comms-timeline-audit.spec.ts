import { expect, test, Page } from '@playwright/test';

async function seedTimelineAuditState(page: Page) {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('tb.onboardingComplete', 'true');
    localStorage.setItem('tb.onboardingCompleted', 'true');
    localStorage.setItem('tb.mascotOnboardingSeen.v1', 'true');
    localStorage.setItem('tb.userSetupDone.v1', 'true');
    localStorage.setItem('tb.launchGateSeen.v1', 'true');
    localStorage.setItem('tb.preferredDoor.v1', 'languages');
    localStorage.setItem('hide_download_banner', 'true');
    localStorage.setItem('tb.yt_nudge_dismissed_v1', 'true');
    localStorage.setItem('tb.uiMode', 'pro');
    localStorage.setItem('tb.ui_mode', 'pro');
    localStorage.setItem(
      'tb.guideMode.v1',
      JSON.stringify({ guideMode: 'egyptian_ar', learnerTrack: 'starter', setupCompleted: true })
    );
    localStorage.setItem(
      'tb.progressionState',
      JSON.stringify({
        xp: 120,
        weeklyXp: 120,
        streak: 3,
        completedLessonIds: [],
        currentLevelId: 'A1',
        currentPhaseId: 'A1.1',
      })
    );
  });
}

const VIEWPORTS = [
  { name: 'Small Android', width: 360, height: 740 },
  { name: 'Modern iPhone', width: 390, height: 844 },
  { name: 'Desktop', width: 1280, height: 800 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Human Audit - ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Full A-Z Comms Timeline, Fun Coins, Free Unlock, Channels & Mission Playthrough', async ({
      page,
    }) => {
      const pageErrors: Error[] = [];
      const fatalConsoleErrors: string[] = [];

      page.on('pageerror', (err) => pageErrors.push(err));
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          if (
            text.includes('TypeError') ||
            text.includes('ReferenceError') ||
            text.includes('Uncaught Error') ||
            text.includes('Uncaught SyntaxError')
          ) {
            fatalConsoleErrors.push(text);
          }
        }
      });

      await seedTimelineAuditState(page);
      await page.goto('/?app=true');
      await page.waitForLoadState('domcontentloaded');

      // 1. Timeline Hero & zero horizontal overflow
      await expect(page.getByTestId('comms-timeline-hero')).toBeVisible({ timeout: 10000 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);

      // 2. TopScoreboardBar buttons must not clip outside viewport
      const hudButtons = await page.locator('[data-testid="top-scoreboard-hud"] button:visible').all();
      expect(hudButtons.length).toBeGreaterThanOrEqual(4);
      for (const btn of hudButtons) {
        const box = await btn.boundingBox();
        expect(box).not.toBeNull();
        if (box) {
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1);
          expect(box.height).toBeGreaterThanOrEqual(36);
        }
      }

      // 3. YouTube & WhatsApp Channel promotion links visible & valid
      const ytLink = page.locator('[data-testid="promo-youtube-channel"]:visible').first();
      const waLink = page.locator('[data-testid="promo-whatsapp-channel"]:visible').first();
      await expect(ytLink).toBeVisible();
      await expect(waLink).toBeVisible();
      expect(await ytLink.getAttribute('href')).toContain('youtube.com/@sciamrsherif');
      expect(await waLink.getAttribute('href')).toBe(
        'https://whatsapp.com/channel/0029Vb9ea0zHFxP1Ap5YnM2e'
      );

      // 4. Free Full-Unlock Toggle unlocks Mission Z without spending any coins
      await expect(page.getByTestId('fast-track-btn-Z')).toBeVisible();
      await page.getByTestId('timeline-unlock-all-btn').click();
      await expect(page.getByTestId('start-mission-btn-Z')).toBeVisible();
      // Toggle back to guided progression
      await page.getByTestId('timeline-unlock-all-btn').click();
      await expect(page.getByTestId('fast-track-btn-Z')).toBeVisible();

      // 5. Launch Mission A & play through all turns (including wrong-choice Shield test + Hint healing)
      await page.getByTestId('timeline-start-current-mission').click();
      const runner = page.getByTestId('comms-mission-runner');
      await expect(runner).toBeVisible();

      // Turn 1: Click wrong literal trap ("I here for work.") -> Shield protects (1 -> 0), then optimal
      await runner.getByRole('button', { name: /I here for work\./ }).click();
      await expect(runner.getByText(/درع الدقة|Accuracy Shield/)).toBeVisible();
      await runner.getByRole('button', { name: /I'm here for a short work trip/ }).click();
      await runner.getByTestId('mission-advance-btn').click();

      // Turn 2: Optimal choice
      await runner.getByRole('button', { name: /Could you tell me where baggage claim is\?/ }).click();
      await runner.getByTestId('mission-advance-btn').click();

      // Turn 3: bridge_build -> place a wrong chip first, tap Hint to heal & place next valid chip, complete sentence
      await runner.getByTestId('comms-word-chip').and(page.locator('[data-word="is"]')).click();
      await runner.getByTestId('mission-hint-btn').click();
      // Hint healed "is" and placed "I"; remaining target tokens: am, ready, to, leave, now
      for (const word of ['am', 'ready', 'to', 'leave', 'now']) {
        await runner.getByTestId('comms-word-chip').and(page.locator(`[data-word="${word}"]`)).click();
      }
      await runner.getByTestId('bridge-check-btn').click();
      await runner.getByTestId('mission-advance-btn').click();

      // 6. Debrief screen shows Coins, XP, Key Phrases, Channels, and Next Mission (B)
      const debrief = runner.getByTestId('mission-debrief-card');
      await expect(debrief).toBeVisible();
      await expect(debrief).toContainText('🪙');
      await expect(debrief.getByTestId('promo-whatsapp-channel')).toBeVisible();
      await debrief.getByTestId('mission-next-btn').click();

      // Mission B loads cleanly at Turn 1 (not stuck on debrief!)
      await expect(runner.getByTestId('mission-debrief-card')).toBeHidden();
      await expect(runner).toContainText('1 / 3');

      // Close runner via Escape key
      await page.keyboard.press('Escape');
      await expect(runner).toBeHidden();

      // 7. Coins HUD updated -> open Coin Shop, buy Hint Pack, verify Toast visible on top, close via Escape
      await page.getByTestId('hud-coins-pill').click();
      const shop = page.getByTestId('bridge-coin-shop-modal');
      await expect(shop).toBeVisible();
      await shop.getByTestId('buy-powerup-hint-pack').click();
      await expect(page.locator('[role="status"]').last()).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(shop).toBeHidden();

      // 8. Classic Path toggle & back
      await page.getByTestId('switch-classic-path-btn').click();
      await expect(page.getByTestId('back-to-timeline-btn')).toBeVisible();
      await page.getByTestId('back-to-timeline-btn').click();
      await expect(page.getByTestId('comms-timeline-hero')).toBeVisible();

      // 9. Simple Mode toggle & zero overflow
      await page.getByTestId('hud-toggle-simple-mode').click();
      await expect(page.getByTestId('easy-mode-home')).toBeVisible();
      const simpleOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(simpleOverflow).toBe(false);
      await page.getByTestId('hud-toggle-simple-mode').click();
      await expect(page.getByTestId('comms-timeline-hero')).toBeVisible();

      expect(pageErrors).toEqual([]);
      expect(fatalConsoleErrors).toEqual([]);
    });
  });
}
