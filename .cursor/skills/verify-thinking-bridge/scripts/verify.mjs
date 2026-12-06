import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

function startDistServer(distDir, port) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
    if (!relPath) relPath = 'index.html';

    let filePath = path.resolve(distDir, relPath);
    if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = indexHtmlPath;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function parseArgs(argv) {
  const args = { url: null, out: path.join(REPO_ROOT, '.artifacts', 'verify-thinking-bridge') };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--url' && argv[i + 1]) {
      args.url = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--out' && argv[i + 1]) {
      args.out = path.resolve(REPO_ROOT, argv[i + 1]);
      i += 1;
    }
  }
  return args;
}

function isPortFree(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(false));
    server.listen(port, host, () => {
      server.close(() => resolve(true));
    });
  });
}

async function findFreePort(startPort = 4173) {
  for (let port = startPort; port < startPort + 50; port += 1) {
    if (await isPortFree(port)) return port;
  }
  throw new Error(`No free port found between ${startPort} and ${startPort + 49}`);
}

function fetchText(url, allowSelfSigned = false) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const client = isHttps ? https : http;
    const req = client.get(
      url,
      isHttps && allowSelfSigned ? { rejectUnauthorized: false } : {},
      (res) => {
        let data = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body: data }));
      }
    );
    req.on('error', reject);
    req.setTimeout(8000, () => {
      req.destroy(new Error(`Timeout fetching ${url}`));
    });
  });
}

async function waitForReady(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  while (Date.now() < deadline) {
    try {
      const res = await fetchText(url, false);
      if (res.status === 200 && res.body.includes('id="root"')) {
        return url;
      }
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err?.message || String(err);
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Doctor check timed out for ${url} (${lastError})`);
}

async function runViewportChecks(browser, baseUrl, outDir, viewportSpec, ignoreHTTPSErrors) {
  const contextOptions = {
    viewport: { width: viewportSpec.width, height: viewportSpec.height },
    hasTouch: Boolean(viewportSpec.hasTouch),
    isMobile: Boolean(viewportSpec.isMobile),
    locale: 'ar-EG',
    ignoreHTTPSErrors,
  };

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err?.message || String(err));
  });

  const checks = [];
  const record = (name, passed, details) => {
    checks.push({ name, passed, details });
  };

  try {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // 0. Linear 3-Step Tailored Onboarding on fresh boot
    const onboardingModal = page.locator('[data-testid="v17-onboarding-modal"]');
    await onboardingModal.waitFor({ state: 'visible', timeout: 15000 });

    await page.locator('[data-testid="onboarding-native-en"]').click();
    const enDir = await page.evaluate(() => document.documentElement.dir);
    await page.locator('[data-testid="onboarding-native-ar-eg"]').click();
    const arDir = await page.evaluate(() => document.documentElement.dir);
    await page.locator('[data-testid="onboarding-next-btn"]').click();

    await page.locator('[data-testid="onboarding-step-b"]').waitFor({ state: 'visible', timeout: 5000 });
    const hasEnTarget = await page.locator('[data-testid="onboarding-target-en"]').isVisible();
    const hasDeTarget = await page.locator('[data-testid="onboarding-target-de"]').isVisible();
    await page.locator('[data-testid="onboarding-target-en"]').click();
    await page.locator('[data-testid="onboarding-next-btn"]').click();

    await page.locator('[data-testid="onboarding-step-c"]').waitFor({ state: 'visible', timeout: 5000 });
    await page.locator('[data-testid="onboarding-track-beginner"]').click();
    await page.locator('[data-testid="onboarding-finish-btn"]').click();
    await onboardingModal.waitFor({ state: 'hidden', timeout: 10000 });

    const persistedOnboarding = await page.evaluate(() => ({
      complete: localStorage.getItem('tb.onboardingComplete'),
      preset: localStorage.getItem('tb.ui_preset'),
      dataPreset: document.documentElement.dataset.uiPreset,
    }));

    record(
      'v17_tailored_onboarding',
      enDir === 'ltr' &&
        arDir === 'rtl' &&
        hasEnTarget &&
        hasDeTarget &&
        persistedOnboarding.complete === 'true' &&
        persistedOnboarding.preset === 'beginner_big' &&
        persistedOnboarding.dataPreset === 'beginner_big',
      { enDir, arDir, hasEnTarget, hasDeTarget, persistedOnboarding }
    );

    // 1. Open FocusPickerModal via workspace switcher pill & assert no web APK update banner
    const switcherPill = page.locator('[data-testid="workspace-switcher-pill"]');
    await switcherPill.waitFor({ state: 'visible', timeout: 15000 });
    await switcherPill.click();

    const modal = page.locator('[data-testid="focus-picker-modal"]');
    await modal.waitFor({ state: 'visible', timeout: 15000 });

    const cardIds = ['english', 'quran', 'science', 'literacy'];
    const cardsVisible = {};
    for (const id of cardIds) {
      cardsVisible[id] = await page.locator(`[data-testid="focus-card-${id}"]`).isVisible();
    }

    // Wait past UpdateAvailableBanner's 1800ms launch timer
    await page.waitForTimeout(2200);
    const updateBannerCount = await page.locator('[data-testid="update-available-banner"]').count();
    const hasUpdateText = await page.evaluate(() =>
      document.body.innerText.includes('تحديث جديد متاح')
    );

    const pickerOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));

    const pickerShot = path.join(outDir, `${viewportSpec.name}-focus-picker.png`);
    await page.screenshot({ path: pickerShot });

    const pickerPassed =
      Object.values(cardsVisible).every(Boolean) &&
      updateBannerCount === 0 &&
      !hasUpdateText &&
      pickerOverflow.scrollWidth <= pickerOverflow.innerWidth + 1;

    record('focus_picker_and_no_update_banner', pickerPassed, {
      cardsVisible,
      updateBannerCount,
      hasUpdateText,
      overflow: pickerOverflow,
      screenshot: pickerShot,
    });

    // 2. Languages track vertical scrolling
    await page.locator('[data-testid="focus-card-english"]').click();
    await page.locator('[data-testid="top-scoreboard-hud"]').waitFor({
      state: 'visible',
      timeout: 15000,
    });
    await page.locator('[data-testid="hud-level-pill"]').waitFor({
      state: 'visible',
      timeout: 15000,
    });
    await page.waitForTimeout(700);

    // 2a. Header proportions & zero overlap check (Change Language larger than Level badge)
    const headerAudit = await page.evaluate(() => {
      const header = document.querySelector('[data-testid="top-scoreboard-hud"]');
      const langBtn = document.querySelector('[data-testid="hud-language-btn"]');
      const levelBtn = document.querySelector('[data-testid="hud-level-pill"]');
      if (!header || !langBtn || !levelBtn) {
        return { found: false, overlaps: [], langWidth: 0, levelWidth: 0, scrollWidth: 9999, innerWidth: 0 };
      }
      const buttons = Array.from(header.querySelectorAll('button')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const overlaps = [];
      for (let i = 0; i < buttons.length; i += 1) {
        const a = buttons[i].getBoundingClientRect();
        for (let j = i + 1; j < buttons.length; j += 1) {
          const b = buttons[j].getBoundingClientRect();
          const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (xOverlap > 0.5 && yOverlap > 0.5) {
            overlaps.push({
              a: buttons[i].getAttribute('data-testid') || i,
              b: buttons[j].getAttribute('data-testid') || j,
              xOverlap,
              yOverlap,
            });
          }
        }
      }
      const langRect = langBtn.getBoundingClientRect();
      const levelVisual = levelBtn.querySelector('span') || levelBtn;
      const levelRect = levelVisual.getBoundingClientRect();
      return {
        found: true,
        overlaps,
        langWidth: langRect.width,
        levelWidth: levelRect.width,
        langHeight: langRect.height,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });

    record(
      'header_proportions_and_no_overlap',
      headerAudit.found &&
        headerAudit.overlaps.length === 0 &&
        headerAudit.langWidth > headerAudit.levelWidth &&
        headerAudit.langHeight >= 48 &&
        headerAudit.scrollWidth <= headerAudit.innerWidth + 1,
      headerAudit
    );

    // 2b. 2-tab shell, zero 5-button sub-header clutter, and tucked Profile sections
    const subnavCount = await page.locator('[data-testid="path-subnav-bar"]').count();
    const bottomTabCount = await page.locator('[data-testid^="bottom-tab-"]').count();
    if (viewportSpec.isMobile) {
      await page.locator('[data-testid="bottom-tab-profile"]').click();
    } else {
      await page.locator('aside nav button:has-text("ملفي"), aside nav button:has-text("Profile")').first().click();
    }
    const extraHub = page.locator('[data-testid="profile-extra-hub"]');
    await extraHub.waitFor({ state: 'visible', timeout: 10000 });
    const hasChallenges = await page.locator('[data-testid="profile-section-challenges"]').isVisible();
    await page.locator('[data-testid="profile-hub-tab-az"]').click();
    const hasAz = await page.locator('[data-testid="profile-section-az"]').isVisible();
    await page.locator('[data-testid="profile-hub-tab-tools"]').click();
    const hasTools = await page.locator('[data-testid="profile-section-tools"]').isVisible();
    const profileOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));

    if (viewportSpec.isMobile) {
      await page.locator('[data-testid="bottom-tab-path"]').click();
    } else {
      await page.locator('aside nav button:has-text("المسار"), aside nav button:has-text("Path")').first().click();
    }
    await page.waitForTimeout(350);

    record(
      'two_tab_shell_and_profile_hub',
      subnavCount === 0 &&
        (!viewportSpec.isMobile || bottomTabCount === 2) &&
        hasChallenges &&
        hasAz &&
        hasTools &&
        profileOverflow.scrollWidth <= profileOverflow.innerWidth + 1,
      { subnavCount, bottomTabCount, hasChallenges, hasAz, hasTools, profileOverflow }
    );

    const scrollResult = await page.evaluate(() => {
      const candidates = [
        document.scrollingElement,
        ...Array.from(document.querySelectorAll('main, [class*="overflow-y-auto"], [class*="overflow-auto"]')),
      ].filter((el) => el && el.scrollHeight > el.clientHeight + 24);

      const target = candidates[0] || document.scrollingElement || document.documentElement;
      const before = target.scrollTop;
      const maxScroll = Math.max(0, target.scrollHeight - target.clientHeight);
      const delta = Math.min(320, maxScroll);
      target.scrollTop = before + delta;
      const after = target.scrollTop;

      return {
        tag: target.tagName,
        scrollHeight: target.scrollHeight,
        clientHeight: target.clientHeight,
        before,
        after,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });

    const langShot = path.join(outDir, `${viewportSpec.name}-languages-track.png`);
    await page.screenshot({ path: langShot });

    const scrollPassed =
      scrollResult.scrollHeight > scrollResult.clientHeight &&
      scrollResult.after > scrollResult.before &&
      scrollResult.scrollWidth <= scrollResult.innerWidth + 1;

    record('languages_track_vertical_scroll', scrollPassed, {
      ...scrollResult,
      screenshot: langShot,
    });

    // 2c. Unified Duolingo-style timeline (lessons + practice + boss + preset sizing + beacon)
    const timelineEl = page.locator('[data-testid="unified-timeline"]');
    const timelineVisible = await timelineEl.isVisible();
    const timelinePreset = await timelineEl.getAttribute('data-ui-preset');
    const beaconVisible = await page.locator('[data-testid="you-are-here-beacon"]').isVisible();
    const practiceNodeCount = await page.locator('[data-testid^="timeline-node-practice-"]').count();
    const bossNodeCount = await page.locator('[data-testid^="timeline-node-boss-"]').count();
    const practiceVisible = practiceNodeCount > 0
      ? await page.locator('[data-testid^="timeline-node-practice-"]').first().isVisible()
      : false;
    const bossVisible = bossNodeCount > 0
      ? await page.locator('[data-testid^="timeline-node-boss-"]').first().isVisible()
      : false;

    record(
      'unified_timeline_and_motion',
      timelineVisible &&
        timelinePreset === 'beginner_big' &&
        beaconVisible &&
        practiceVisible &&
        bossVisible &&
        scrollPassed,
      {
        timelineVisible,
        timelinePreset,
        beaconVisible,
        practiceNodeCount,
        bossNodeCount,
        practiceVisible,
        bossVisible,
        scrollPassed,
      }
    );

    // 3. Placement Test result screen + zero clipped bottom button
    await page.locator('[data-testid="hud-level-pill"]').click();
    const levelSheet = page.locator('[data-testid="level-switcher-sheet"]');
    await levelSheet.waitFor({ state: 'visible', timeout: 10000 });

    const placementTrigger = levelSheet
      .locator('button:has-text("اختبار تحديد المستوى"), button:has-text("Placement Test")')
      .first();
    await placementTrigger.click();

    const placementModal = page.locator('[data-testid="placement-test-modal"]');
    await placementModal.waitFor({ state: 'visible', timeout: 15000 });

    const resultCard = page.locator('[data-testid="placement-result-card"]');
    for (let step = 0; step < 16; step += 1) {
      if (await resultCard.isVisible()) break;
      const firstOption = placementModal.locator('[data-testid^="placement-option-"]').first();
      await firstOption.waitFor({ state: 'visible', timeout: 10000 });
      await firstOption.click();
      await placementModal.locator('[data-testid="placement-continue-btn"]').click();
      await page.waitForTimeout(120);
    }

    await resultCard.waitFor({ state: 'visible', timeout: 10000 });

    const resultScroll = await page.evaluate(() => {
      const main = document.querySelector('[data-testid="placement-test-modal"] main');
      if (!main) return { found: false, scrollHeight: 0, clientHeight: 0, before: 0, after: 0 };
      const before = main.scrollTop;
      const canScroll = main.scrollHeight > main.clientHeight + 2;
      if (canScroll) {
        main.scrollTop = main.scrollHeight - main.clientHeight;
      }
      return {
        found: true,
        canScroll,
        scrollHeight: main.scrollHeight,
        clientHeight: main.clientHeight,
        before,
        after: main.scrollTop,
      };
    });

    const startBtn = placementModal.locator('[data-testid="placement-start-journey-btn"]');
    await startBtn.waitFor({ state: 'visible', timeout: 10000 });
    const btnBox = await startBtn.boundingBox();
    const placementOverflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));

    const placementShot = path.join(outDir, `${viewportSpec.name}-placement-result.png`);
    await page.screenshot({ path: placementShot });

    const btnUnclipped =
      Boolean(btnBox) &&
      btnBox.y >= 0 &&
      btnBox.y + btnBox.height <= viewportSpec.height + 1 &&
      btnBox.height >= 48;

    const resultScrollOk = !resultScroll.canScroll || resultScroll.after > resultScroll.before;

    await startBtn.click();
    await placementModal.waitFor({ state: 'hidden', timeout: 10000 });

    record('placement_result_and_unclipped_cta', btnUnclipped && resultScrollOk && placementOverflow.scrollWidth <= placementOverflow.innerWidth + 1, {
      resultScroll,
      startButtonBox: btnBox,
      overflow: placementOverflow,
      screenshot: placementShot,
    });

    // 4. Zero uncaught console/runtime errors
    record('zero_console_and_runtime_errors', consoleErrors.length === 0 && pageErrors.length === 0, {
      consoleErrors,
      pageErrors,
    });
  } finally {
    await context.close();
  }

  return {
    viewport: viewportSpec,
    passed: checks.every((c) => c.passed),
    checks,
  };
}

async function launchBrowser() {
  const candidates = [
    { headless: true },
    { headless: true, channel: 'chrome' },
    { headless: true, channel: 'msedge' },
  ];
  let lastErr;
  for (const opts of candidates) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  fs.mkdirSync(args.out, { recursive: true });

  let previewServer = null;
  let targetUrl = args.url;

  if (!targetUrl) {
    const distDir = path.join(REPO_ROOT, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    if (!fs.existsSync(distIndex)) {
      execSync('npm run build', { cwd: REPO_ROOT, stdio: 'inherit' });
    }
    const port = await findFreePort(4173);
    previewServer = await startDistServer(distDir, port);
    targetUrl = `http://127.0.0.1:${port}`;
  }

  const browser = await launchBrowser();
  try {
    await waitForReady(targetUrl, 30000);

    const viewports = [
      { name: 'narrow_mobile', width: 360, height: 800, hasTouch: true, isMobile: true },
      { name: 'mobile', width: 390, height: 844, hasTouch: true, isMobile: true },
      { name: 'desktop', width: 1440, height: 900, hasTouch: false, isMobile: false },
    ];

    const results = [];
    for (const vp of viewports) {
      results.push(await runViewportChecks(browser, targetUrl, args.out, vp, false));
    }

    const report = {
      targetUrl,
      timestamp: new Date().toISOString(),
      allPassed: results.every((r) => r.passed),
      results,
    };

    const reportPath = path.join(args.out, 'report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

    for (const r of results) {
      for (const c of r.checks) {
        console.log(`[${c.passed ? 'PASS' : 'FAIL'}] ${r.viewport.name} :: ${c.name}`);
      }
    }
    console.log(`Report: ${reportPath}`);

    if (!report.allPassed) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    if (previewServer) {
      await new Promise((resolve) => previewServer.close(resolve));
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
