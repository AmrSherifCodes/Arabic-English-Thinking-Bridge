import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import statsHandler, { aggregateApkDownloads } from './stats.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  const res = {
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    status(code) { statusCode = code; return res; },
    json(data) { body = data; return res; },
    send(data) { body = data; return res; },
    end(data) { if (data) body = data; return res; },
    get statusCode() { return statusCode; },
    set statusCode(code) { statusCode = code; },
    get body() { return body; },
    get headers() { return headers; },
  };
  return res;
}

test('aggregateApkDownloads sums only .apk assets across published releases and computes latestReleaseDownloads', () => {
  const releases = [
    {
      draft: true,
      prerelease: false,
      assets: [{ name: 'ThinkingBridge-v11.0.0.apk', download_count: 999 }],
    },
    {
      draft: false,
      prerelease: false,
      assets: [
        { name: 'ThinkingBridge-v10.0.0.apk', download_count: 120 },
        { name: 'ThinkingBridge-v10.0.0-arm64.APK', download_count: 30 },
        { name: 'checksums.sha256', download_count: 500 },
      ],
    },
    {
      draft: false,
      prerelease: false,
      assets: [
        { name: 'ThinkingBridge-v9.0.0.apk', download_count: 250 },
        { name: 'ThinkingBridge-v9.0.0.zip', download_count: 80 },
      ],
    },
  ];

  const result = aggregateApkDownloads(releases);
  assert.deepEqual(result, {
    totalDownloads: 400,
    latestReleaseDownloads: 150,
  });
});

test('api/stats returns aggregated counts with CORS and edge Cache-Control headers', async () => {
  const originalFetch = globalThis.fetch;
  let seenHeaders = null;

  globalThis.fetch = async (_url, init) => {
    seenHeaders = init?.headers;
    return new Response(
      JSON.stringify([
        {
          draft: false,
          prerelease: false,
          assets: [{ name: 'ThinkingBridge-v10.0.0.apk', download_count: 42 }],
        },
        {
          draft: false,
          prerelease: false,
          assets: [{ name: 'ThinkingBridge-v9.0.0.apk', download_count: 58 }],
        },
      ]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const res = createMockRes();
    await statsHandler(
      { method: 'GET', headers: { origin: 'capacitor://localhost' } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.totalDownloads, 100);
    assert.equal(res.body.latestReleaseDownloads, 42);
    assert.equal(typeof res.body.updatedAt, 'string');
    assert.equal(
      res.headers['cache-control'],
      'public, s-maxage=600, stale-while-revalidate=3600'
    );
    assert.equal(res.headers['access-control-allow-origin'], 'capacitor://localhost');
    assert.equal(seenHeaders['User-Agent'], 'ThinkingBridge');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('api/stats returns { totalDownloads: null } with HTTP 200 on GitHub API failure', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('Rate limited', { status: 403 });

  try {
    const res = createMockRes();
    await statsHandler({ method: 'GET', headers: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { totalDownloads: null });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('api/stats handles network error gracefully with HTTP 200 and { totalDownloads: null }', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error('Network down');
  };

  try {
    const res = createMockRes();
    await statsHandler({ method: 'GET', headers: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { totalDownloads: null });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('public/download.html complies with strict CSP (zero inline scripts) and loads /download-stats.js', () => {
  const htmlPath = path.join(ROOT_DIR, 'public', 'download.html');
  const scriptPath = path.join(ROOT_DIR, 'public', 'download-stats.js');
  assert.ok(fs.existsSync(htmlPath), 'public/download.html must exist');
  assert.ok(fs.existsSync(scriptPath), 'public/download-stats.js must exist');

  const html = fs.readFileSync(htmlPath, 'utf8');
  const inlineScriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  const inlineMatches = [];
  let match;
  while ((match = inlineScriptRegex.exec(html)) !== null) {
    if (match[1].trim().length > 0) inlineMatches.push(match[1].trim());
  }
  assert.equal(inlineMatches.length, 0, 'download.html must contain zero inline scripts');
  assert.match(html, /<script\s+src="\/download-stats\.js"\s+defer><\/script>/i);

  const scriptContent = fs.readFileSync(scriptPath, 'utf8');
  assert.equal(scriptContent.includes('innerHTML'), false, 'download-stats.js must not use innerHTML');
});
