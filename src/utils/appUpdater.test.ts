// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import {
  UPDATE_CHECK_INTERVAL_MS,
  checkForAppUpdate,
  dismissUpdateVersion,
  getDismissedVersionCode,
  isNewerVersion,
} from './appUpdater';

type TestRunnerFn = (name: string, fn: () => void | Promise<void>) => unknown;
const runner = process.env.VITEST ? await import('vitest') : await import('node:test');
const describe: TestRunnerFn = runner.describe as TestRunnerFn;
const it: TestRunnerFn = runner.it as TestRunnerFn;

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('Automatic In-App Update Checker (appUpdater)', () => {
  it('detects newer versionCode (11000 < 11001) and triggers update', async () => {
    assert.equal(isNewerVersion(11000, 11001), true);
    assert.equal(isNewerVersion(11000, 11000), false);
    assert.equal(isNewerVersion(11001, 11000), false);

    const storage = createMemoryStorage();
    let fetchedUrl = '';
    const mockFetch = (async (input: RequestInfo | URL) => {
      fetchedUrl = String(input);
      return {
        ok: true,
        json: async () => ({
          version: '11.0.1',
          versionCode: 11001,
          apkUrl: 'https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/releases/download/v11.0.1/ThinkingBridge-v11.0.1.apk',
          apkSha256: 'ABCDEF123456',
          notesAr: 'تحسينات الأداء',
        }),
      } as unknown as Response;
    }) as typeof fetch;

    const result = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: 1_700_000_000_000,
      fetchFn: mockFetch,
      isOnline: true,
      storage,
    });

    assert.equal(result.available, true);
    assert.equal(result.reason, 'update_available');
    assert.equal(result.remoteVersion, '11.0.1');
    assert.equal(result.remoteVersionCode, 11001);
    assert.ok(fetchedUrl.includes('version.json?t=1700000000000'), 'Must cache-bust version.json');
  });

  it('does NOT trigger update when versionCode is equal or offline', async () => {
    const storage = createMemoryStorage();
    let fetchCount = 0;
    const mockFetch = (async () => {
      fetchCount += 1;
      return {
        ok: true,
        json: async () => ({
          version: '11.0.0',
          versionCode: 11000,
        }),
      } as unknown as Response;
    }) as typeof fetch;

    // Equal version
    const eqRes = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: 1_700_000_000_000,
      fetchFn: mockFetch,
      isOnline: true,
      storage,
    });
    assert.equal(eqRes.available, false);
    assert.equal(eqRes.reason, 'up_to_date');
    assert.equal(fetchCount, 1);

    // Offline stays completely silent without calling fetch
    const offlineRes = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: 1_700_000_000_000 + UPDATE_CHECK_INTERVAL_MS + 1000,
      fetchFn: mockFetch,
      isOnline: false,
      storage,
    });
    assert.equal(offlineRes.available, false);
    assert.equal(offlineRes.reason, 'offline');
    assert.equal(fetchCount, 1, 'Offline check must not invoke fetch');
  });

  it('persists dismissed version and throttles checks to once every 6 hours', async () => {
    const storage = createMemoryStorage();
    const t0 = 1_700_000_000_000;

    dismissUpdateVersion(11001, storage);
    assert.equal(getDismissedVersionCode(storage), 11001);

    const mockFetch11001 = (async () =>
      ({
        ok: true,
        json: async () => ({ version: '11.0.1', versionCode: 11001 }),
      }) as unknown as Response) as typeof fetch;

    const dismissedRes = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: t0,
      fetchFn: mockFetch11001,
      isOnline: true,
      storage,
    });
    assert.equal(dismissedRes.available, false);
    assert.equal(dismissedRes.dismissed, true);
    assert.equal(dismissedRes.reason, 'dismissed');

    // Within 6 hours -> throttled
    const throttledRes = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: t0 + 1000,
      fetchFn: mockFetch11001,
      isOnline: true,
      storage,
    });
    assert.equal(throttledRes.available, false);
    assert.equal(throttledRes.reason, 'throttled');

    // Newer version (11002) after 6 hours -> surfaces even though 11001 was dismissed
    const mockFetch11002 = (async () =>
      ({
        ok: true,
        json: async () => ({ version: '11.0.2', versionCode: 11002 }),
      }) as unknown as Response) as typeof fetch;

    const newerRes = await checkForAppUpdate({
      currentVersionCode: 11000,
      nowMs: t0 + UPDATE_CHECK_INTERVAL_MS + 5000,
      fetchFn: mockFetch11002,
      isOnline: true,
      storage,
    });
    assert.equal(newerRes.available, true);
    assert.equal(newerRes.remoteVersionCode, 11002);
  });
});
