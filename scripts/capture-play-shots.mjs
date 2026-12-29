// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Captures 6 crisp 1080x1920 (9:16, 24-bit opaque RGB PNG, zero alpha channel, zero bezels)
// real-UI screenshots for Google Play Store listing into artifacts/play-store-screenshots/.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'artifacts', 'play-store-screenshots');
const PORT = Number(process.env.PLAY_SHOTS_PORT || 4179);

fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wasm': 'application/wasm',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

// Pure-Node PNG RGBA (colorType 6) -> 24-bit Opaque RGB (colorType 2) converter
// Ensures Google Play Store 24-bit opaque PNG compliance without external image binaries.
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function stripPngAlphaTo24BitRgb(pngPath) {
  const raw = fs.readFileSync(pngPath);
  const sig = raw.subarray(0, 8);
  let offset = 8;
  let ihdr = null;
  const idatParts = [];

  while (offset < raw.length) {
    const length = raw.readUInt32BE(offset);
    const type = raw.subarray(offset + 4, offset + 8).toString('ascii');
    const data = raw.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;
    if (type === 'IHDR') ihdr = Buffer.from(data);
    else if (type === 'IDAT') idatParts.push(data);
    else if (type === 'IEND') break;
  }

  if (!ihdr) return;
  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  if (colorType === 2) return; // Already 24-bit opaque RGB
  if (colorType !== 6 || bitDepth !== 8) return;

  const inflated = zlib.inflateSync(Buffer.concat(idatParts));
  const rgbaStride = width * 4;
  const rgbStride = width * 3;
  const unfilt = Buffer.alloc(height * rgbaStride);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  for (let y = 0; y < height; y++) {
    const filter = inflated[y * (rgbaStride + 1)];
    const rowIn = y * (rgbaStride + 1) + 1;
    const rowOut = y * rgbaStride;
    for (let x = 0; x < rgbaStride; x++) {
      const val = inflated[rowIn + x];
      const left = x >= 4 ? unfilt[rowOut + x - 4] : 0;
      const up = y > 0 ? unfilt[rowOut - rgbaStride + x] : 0;
      const upLeft = y > 0 && x >= 4 ? unfilt[rowOut - rgbaStride + x - 4] : 0;
      let recon = val;
      if (filter === 1) recon = (val + left) & 0xff;
      else if (filter === 2) recon = (val + up) & 0xff;
      else if (filter === 3) recon = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(left, up, upLeft)) & 0xff;
      unfilt[rowOut + x] = recon;
    }
  }

  const rgbScanlines = Buffer.alloc(height * (rgbStride + 1));
  for (let y = 0; y < height; y++) {
    const dstRow = y * (rgbStride + 1);
    const srcRow = y * rgbaStride;
    rgbScanlines[dstRow] = 0; // filter None
    for (let x = 0; x < width; x++) {
      rgbScanlines[dstRow + 1 + x * 3] = unfilt[srcRow + x * 4];
      rgbScanlines[dstRow + 1 + x * 3 + 1] = unfilt[srcRow + x * 4 + 1];
      rgbScanlines[dstRow + 1 + x * 3 + 2] = unfilt[srcRow + x * 4 + 2];
    }
  }

  ihdr[9] = 2; // Truecolor RGB (24-bit, no alpha)
  const compressed = zlib.deflateSync(rgbScanlines, { level: 6 });
  const outBuf = Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(pngPath, outBuf);
}

const BASE_URL = process.env.PLAY_SHOTS_URL || `http://127.0.0.1:${PORT}`;
const staticServer = process.env.PLAY_SHOTS_URL ? null : await startStaticServer();

async function launchChromium() {
  for (const opts of [{ headless: true }, { headless: true, channel: 'msedge' }, { headless: true, channel: 'chrome' }]) {
    try {
      return await chromium.launch(opts);
    } catch {
      // Try next browser channel
    }
  }
  throw new Error('No Chromium/Edge/Chrome browser available for Playwright');
}

const browser = await launchChromium();
try {
  // 360x640 @ 3x DPR => exact 1080x1920 (9:16) crisp mobile UI capture
  const context = await browser.newContext({
    viewport: { width: 360, height: 640 },
    deviceScaleFactor: 3,
    locale: 'ar-EG',
  });
  const page = await context.newPage();

  // Seed clean learner state so screens open directly into real UI without onboarding popups
  await page.addInitScript(() => {
    localStorage.setItem('tb.selectedModules.v1', JSON.stringify(['languages', 'quran']));
    localStorage.setItem('tb.onboardingComplete', 'true');
    localStorage.setItem('tb.helpPromptDismissed.v1', 'true');
    localStorage.setItem('hide_download_banner', 'true');
    localStorage.setItem('tb.pwaBannerDismissedAt', String(Date.now()));
  });

  const shots = [
    {
      file: '01-home-path.png',
      url: `${BASE_URL}/languages`,
      prepare: async () => {
        await page.waitForTimeout(1200);
      },
    },
    {
      file: '02-name-forge.png',
      url: `${BASE_URL}/name-forge`,
      prepare: async () => {
        await page.waitForTimeout(900);
        const input = page.locator('input[type="text"]').first();
        if (await input.isVisible().catch(() => false)) {
          await input.fill('عمرو');
          await page.waitForTimeout(500);
        }
      },
    },
    {
      file: '03-lesson-runner.png',
      url: `${BASE_URL}/languages`,
      prepare: async () => {
        await page.waitForTimeout(1100);
        const startBtn = page.locator('[data-testid="start-active-lesson"], button:has-text("ابدأ"), button:has-text("Start")').first();
        if (await startBtn.isVisible().catch(() => false)) {
          await startBtn.click();
          await page.waitForTimeout(1100);
        }
      },
    },
    {
      file: '04-bridge-builder.png',
      url: `${BASE_URL}/bridge-builder`,
      prepare: async () => {
        await page.waitForTimeout(900);
        const firstPlank = page.locator('[data-testid="bridge-plank-I"]');
        if (await firstPlank.isVisible().catch(() => false)) {
          await firstPlank.click();
          await page.waitForTimeout(300);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(150);
        }
      },
    },
    {
      file: '05-madinah-mushaf.png',
      url: `${BASE_URL}/quran`,
      prepare: async () => {
        await page.waitForTimeout(1400);
      },
    },
    {
      file: '06-offline-packs.png',
      url: `${BASE_URL}/languages`,
      prepare: async () => {
        await page.waitForTimeout(900);
        const settingsBtn = page.locator('button[aria-label*="إعداد"], button[aria-label*="Setting"], [data-testid="open-settings-btn"]').first();
        if (await settingsBtn.isVisible().catch(() => false)) {
          await settingsBtn.click();
          await page.waitForTimeout(900);
        }
        const packsCard = page.locator('[data-testid="offline-packs-card"]');
        if (await packsCard.isVisible().catch(() => false)) {
          await packsCard.scrollIntoViewIfNeeded();
          await page.waitForTimeout(400);
        }
      },
    },
  ];

  for (const shot of shots) {
    await page.goto(shot.url, { waitUntil: 'networkidle' });
    await shot.prepare();
    const outPath = path.join(OUT_DIR, shot.file);
    await page.screenshot({ path: outPath, fullPage: false, omitBackground: false });
    stripPngAlphaTo24BitRgb(outPath);
    console.log(`📸 Captured 1080×1920 24-bit RGB PNG: ${path.relative(ROOT, outPath)}`);
  }
} finally {
  await browser.close();
  if (staticServer) {
    staticServer.close();
  }
}
