// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// One-command Google Play release pipeline:
//   1. Asserts package.json version === android/app/build.gradle versionName
//   2. Builds web bundle with BUILD_TARGET=android CAPACITOR_BUILD=true VITE_PLAY_STORE=true
//   3. Runs `npx cap sync android`
//   4. Builds ONLY `bundlePlayRelease` (skipping directRelease)
//   5. Audits all arm64-v8a .so ELF PT_LOAD alignment for 16 KB page-size readiness
//   6. Copies .aab to %USERPROFILE%\Desktop\ThinkingBridge-v<version>.aab with SHA-256 & size delta

import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const AAB_SOURCE = path.join(
  ANDROID_DIR,
  'app',
  'build',
  'outputs',
  'bundle',
  'playRelease',
  'app-play-release.aab'
);

function run(cmd, opts = {}) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, {
    stdio: 'inherit',
    cwd: opts.cwd ?? ROOT,
    env: { ...process.env, ...(opts.env ?? {}) },
  });
}

function readSdkVersions() {
  const varsText = fs.readFileSync(path.join(ANDROID_DIR, 'variables.gradle'), 'utf8');
  const compileSdk = varsText.match(/compileSdkVersion\s*=\s*(\d+)/)?.[1] ?? 'unknown';
  const targetSdk = varsText.match(/targetSdkVersion\s*=\s*(\d+)/)?.[1] ?? 'unknown';
  return { compileSdk, targetSdk };
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex').toUpperCase();
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Lightweight pure-Node ZIP + ELF64 PT_LOAD alignment auditor for 16 KB page-size compliance.
 * Parses the AAB central directory and checks every arm64-v8a .so library's LOAD segment p_align.
 */
function audit16KbElfAlignment(aabPath) {
  const buf = fs.readFileSync(aabPath);
  const results = [];

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    return { checked: 0, aligned16Kb: 0, nonAligned: [], note: 'Could not locate ZIP EOCD' };
  }

  const cdEntries = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);

  for (let idx = 0; idx < cdEntries && cdOffset + 46 <= buf.length; idx++) {
    if (buf.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const compression = buf.readUInt16LE(cdOffset + 10);
    const compSize = buf.readUInt32LE(cdOffset + 20);
    const nameLen = buf.readUInt16LE(cdOffset + 28);
    const extraLen = buf.readUInt16LE(cdOffset + 30);
    const commentLen = buf.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buf.readUInt32LE(cdOffset + 42);
    const name = buf.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString('utf8');
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!name.endsWith('.so') || !name.includes('arm64-v8a')) continue;

    // Read local file header to find payload start
    const lhNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const rawSlice = buf.subarray(dataStart, dataStart + compSize);

    let elfBuf;
    try {
      elfBuf = compression === 0 ? rawSlice : zlib.inflateRawSync(rawSlice);
    } catch {
      results.push({ name, aligned: false, minAlign: 0, reason: 'inflate failed' });
      continue;
    }

    // Verify ELF64 magic (\x7fELF, class=2)
    if (elfBuf.length < 64 || elfBuf[0] !== 0x7f || elfBuf[1] !== 0x45 || elfBuf[2] !== 0x4c || elfBuf[3] !== 0x46 || elfBuf[4] !== 2) {
      results.push({ name, aligned: false, minAlign: 0, reason: 'not ELF64' });
      continue;
    }

    const ePhoff = Number(elfBuf.readBigUInt64LE(32));
    const ePhentsize = elfBuf.readUInt16LE(54);
    const ePhnum = elfBuf.readUInt16LE(56);

    let minLoadAlign = Infinity;
    for (let p = 0; p < ePhnum; p++) {
      const off = ePhoff + p * ePhentsize;
      if (off + 56 > elfBuf.length) break;
      const pType = elfBuf.readUInt32LE(off);
      if (pType === 1) {
        // PT_LOAD
        const pAlign = Number(elfBuf.readBigUInt64LE(off + 48));
        if (pAlign < minLoadAlign) minLoadAlign = pAlign;
      }
    }

    const aligned = minLoadAlign !== Infinity && minLoadAlign >= 16384;
    results.push({
      name: path.basename(name),
      aligned,
      minAlign: minLoadAlign === Infinity ? 0 : minLoadAlign,
    });
  }

  return {
    checked: results.length,
    aligned16Kb: results.filter((r) => r.aligned).length,
    nonAligned: results.filter((r) => !r.aligned),
  };
}

// 1. Assert version alignment
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const gradleText = fs.readFileSync(path.join(ANDROID_DIR, 'app', 'build.gradle'), 'utf8');
const versionNameMatch = gradleText.match(/versionName\s+"([^"]+)"/);
const versionCodeMatch = gradleText.match(/versionCode\s+(\d+)/);

if (!versionNameMatch || versionNameMatch[1] !== pkg.version) {
  console.error(
    `❌ Version mismatch! package.json=${pkg.version}, build.gradle versionName=${versionNameMatch?.[1] ?? 'missing'}`
  );
  process.exit(1);
}

const version = pkg.version;
const versionCode = versionCodeMatch?.[1] ?? 'unknown';
const { compileSdk, targetSdk } = readSdkVersions();

// Capture previous AAB size (if any) before rebuilding
let previousAabBytes = null;
const desktopDir = path.join(os.homedir(), 'Desktop');
if (fs.existsSync(AAB_SOURCE)) {
  previousAabBytes = fs.statSync(AAB_SOURCE).size;
} else if (fs.existsSync(desktopDir)) {
  const existing = fs
    .readdirSync(desktopDir)
    .filter((f) => /^ThinkingBridge-v.*\.aab$/i.test(f))
    .map((f) => path.join(desktopDir, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  if (existing.length > 0) {
    previousAabBytes = fs.statSync(existing[0]).size;
  }
}

console.log(`\n🚀 Thinking Bridge Google Play Release Pipeline v${version} (versionCode ${versionCode})`);
console.log(`   compileSdk=${compileSdk}, targetSdk=${targetSdk}`);

// 2. Build Android-targeted web bundle
run('npm run build', {
  env: {
    BUILD_TARGET: 'android',
    CAPACITOR_BUILD: 'true',
    VITE_PLAY_STORE: 'true',
    VITE_DIST_CHANNEL: 'play',
  },
});

// 3. Sync Capacitor Android project
run('npx cap sync android');

// 4. Build ONLY Play Release AAB (skipping directRelease)
const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
run(`${gradlew} bundlePlayRelease`, { cwd: ANDROID_DIR });

if (!fs.existsSync(AAB_SOURCE)) {
  console.error(`❌ Expected Play AAB not found at ${AAB_SOURCE}`);
  process.exit(1);
}

// 5. Copy to Desktop
const desktopOut = path.join(desktopDir, `ThinkingBridge-v${version}.aab`);
fs.copyFileSync(AAB_SOURCE, desktopOut);

const finalBytes = fs.statSync(desktopOut).size;
const sha256 = sha256File(desktopOut);
const elfAudit = audit16KbElfAlignment(desktopOut);

// 6. Print final release summary
console.log('\n============================================================');
console.log(`✅ GOOGLE PLAY RELEASE READY — v${version} (${versionCode})`);
console.log('============================================================');
console.log(`Desktop AAB Path : ${desktopOut}`);
console.log(
  `AAB Size         : ${formatMb(finalBytes)}${
    previousAabBytes !== null
      ? ` (before: ${formatMb(previousAabBytes)}, delta: ${((finalBytes - previousAabBytes) / (1024 * 1024)).toFixed(2)} MB)`
      : ''
  }`
);
console.log(`SHA-256          : ${sha256}`);
console.log(`SDK Levels       : compileSdk=${compileSdk} / targetSdk=${targetSdk}`);
console.log(
  `16 KB .so Audit  : ${elfAudit.aligned16Kb}/${elfAudit.checked} arm64-v8a libraries 16 KB aligned`
);
if (elfAudit.nonAligned.length > 0) {
  console.log('⚠️ Non-16 KB aligned arm64-v8a libraries:');
  for (const lib of elfAudit.nonAligned) {
    console.log(`   - ${lib.name} (min p_align=${lib.minAlign}${lib.reason ? `, ${lib.reason}` : ''})`);
  }
}
console.log('============================================================\n');
