// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  detectSystemFailure,
  loadLocalBugHunters,
  loadSavedHunterName,
  recordLocalBugHunter,
  resetAutoBugDedupeCache,
  runLocalHealthSelfCheck,
  sanitizeHunterName,
  saveHunterName,
} from './autoBugDetector';
import { loadErrorLog, sendApprovedErrorReport } from './errorLogger';
import { HonoraryDebuggersBoard } from '../components/HonoraryDebuggersBoard';
import { awardBugReportRewardCoins, loadEconomyState } from '../features/gamification/economy';
import v8Handler from '../../api/v8';

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;

function installMemoryBrowserEnv() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: mockStorage,
      dispatchEvent: () => true,
      addEventListener: () => {},
      removeEventListener: () => {},
      location: { pathname: '/app' },
    },
    configurable: true,
    writable: true,
  });
  return mockStorage;
}

function createMockVercelRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: any = null;
  const res: any = {
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
      return res;
    },
    send(data: unknown) {
      body = data;
      return res;
    },
    end(data?: unknown) {
      if (data) body = data;
      return res;
    },
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    get headers() {
      return headers;
    },
  };
  return res;
}

describe('Auto Bug Detector, Server Bug Inbox, and Opt-In Bug Hunters Leaderboard', () => {
  let storage: Storage;

  beforeEach(() => {
    storage = installMemoryBrowserEnv();
    resetAutoBugDedupeCache();
  });

  it('1. detects system failures with 60s deduplication and catches corrupt localStorage', () => {
    const first = detectSystemFailure(
      { source: 'window.onerror', message: 'TypeError: Cannot read properties of undefined' },
      { storage, nowMs: 1000 }
    );
    assert.ok(first);
    assert.equal(loadErrorLog(storage).length, 1);

    // Same failure within 60s is deduplicated
    const dup = detectSystemFailure(
      { source: 'window.onerror', message: 'TypeError: Cannot read properties of undefined' },
      { storage, nowMs: 5000 }
    );
    assert.equal(dup, null);
    assert.equal(loadErrorLog(storage).length, 1);

    // After 60s window it records again
    const later = detectSystemFailure(
      { source: 'window.onerror', message: 'TypeError: Cannot read properties of undefined' },
      { storage, nowMs: 65_000 }
    );
    assert.ok(later);
    assert.equal(loadErrorLog(storage).length, 2);

    // Corrupt localStorage JSON triggers storage failure
    storage.setItem('tb.progressionState', '{corrupt-json');
    const healthFindings = runLocalHealthSelfCheck(storage);
    assert.equal(healthFindings.length, 1);
    assert.equal(healthFindings[0].source, 'storage');
  });

  it('2. sanitizes hunter names, tracks local leaderboard, and awards +50 fun coins', () => {
    assert.equal(sanitizeHunterName('  <b>Amr</b> "Hero"  '), 'Amr Hero');
    assert.equal(sanitizeHunterName('x'.repeat(50)).length, 32);

    saveHunterName('Youssef BugHunter', storage);
    assert.equal(loadSavedHunterName(storage), 'Youssef BugHunter');

    recordLocalBugHunter('Youssef BugHunter', 'Fixed broken chip', storage);
    recordLocalBugHunter('youssef bughunter', 'Fixed audio retry', storage);
    const hunters = loadLocalBugHunters(storage);
    assert.equal(hunters.length, 1);
    assert.equal(hunters[0].reportsCount, 2);

    const reward = awardBugReportRewardCoins();
    assert.equal(reward.coinsEarned, 50);
    assert.equal(loadEconomyState().coins, 50);
  });

  it('3. sends report with opt-in name to server, updates /api/bug-hunters, and supports /api/admin/bugs triage', async () => {
    const prevSecret = process.env.ADMIN_API_SECRET;
    process.env.ADMIN_API_SECRET = 'test-admin-secret-123';

    try {
      // A. Submit opted-in report via sendApprovedErrorReport -> /api/v8?__route=report-error
      detectSystemFailure(
        { source: 'console.error', message: 'TypeError: Mission turn crashed' },
        { storage, nowMs: 1000 }
      );

      const sendRes = await sendApprovedErrorReport({
        storage,
        optInLeaderboard: true,
        hunterName: 'Nadia Finder',
        fetchImpl: async (_url, init) => {
          const parsedBody = JSON.parse(String(init?.body || '{}'));
          const mockRes = createMockVercelRes();
          await v8Handler(
            {
              method: 'POST',
              query: { __route: 'report-error' },
              headers: { 'x-forwarded-for': '10.0.0.1' },
              body: parsedBody,
            } as any,
            mockRes
          );
          return new Response(JSON.stringify(mockRes.body), {
            status: mockRes.statusCode,
            headers: { 'Content-Type': 'application/json' },
          });
        },
      });

      assert.equal(sendRes.ok, true);
      assert.equal(sendRes.leaderboardAdded, true);
      assert.ok(sendRes.reportId?.startsWith('bug_'));
      assert.equal(loadErrorLog(storage).length, 0);

      // B. Submit anonymous report (optInLeaderboard: false)
      const anonRes = createMockVercelRes();
      await v8Handler(
        {
          method: 'POST',
          query: { __route: 'report-error' },
          headers: { 'x-forwarded-for': '10.0.0.2' },
          body: {
            appVersion: '13.0.0',
            optInLeaderboard: false,
            hunterName: 'ShouldNotAppear',
            errors: [{ source: 'window.onerror', message: 'Anon bug', stack: '', route: '/app' }],
          },
        } as any,
        anonRes
      );
      assert.equal(anonRes.statusCode, 200);
      assert.equal(anonRes.body.leaderboardAdded, false);

      // C. Public GET /api/bug-hunters includes Nadia Finder, excludes anonymous
      const huntersRes = createMockVercelRes();
      await v8Handler(
        { method: 'GET', query: { __route: 'bug-hunters' }, headers: {} } as any,
        huntersRes
      );
      assert.equal(huntersRes.statusCode, 200);
      assert.equal(huntersRes.body.hunters.some((h: any) => h.name === 'Nadia Finder'), true);
      assert.equal(huntersRes.body.hunters.some((h: any) => h.name === 'ShouldNotAppear'), false);

      // D. Admin GET /api/admin/bugs requires auth, then lists both open bugs
      const unauthRes = createMockVercelRes();
      await v8Handler(
        { method: 'GET', query: { __route: 'admin/bugs' }, headers: {} } as any,
        unauthRes
      );
      assert.equal(unauthRes.statusCode, 401);

      const adminGetRes = createMockVercelRes();
      await v8Handler(
        {
          method: 'GET',
          query: { __route: 'admin/bugs', status: 'open' },
          headers: { authorization: 'Bearer test-admin-secret-123' },
        } as any,
        adminGetRes
      );
      assert.equal(adminGetRes.statusCode, 200);
      assert.ok(adminGetRes.body.count >= 2);
      const reportIdToFix = sendRes.reportId!;

      // E. Admin POST /api/admin/bugs marks report fixed
      const adminFixRes = createMockVercelRes();
      await v8Handler(
        {
          method: 'POST',
          query: { __route: 'admin/bugs' },
          headers: { authorization: 'Bearer test-admin-secret-123' },
          body: { reportIds: [reportIdToFix], fixNote: 'Patched in v13.0.1' },
        } as any,
        adminFixRes
      );
      assert.equal(adminFixRes.statusCode, 200);
      assert.equal(adminFixRes.body.updatedCount, 1);

      const adminOpenAfter = createMockVercelRes();
      await v8Handler(
        {
          method: 'GET',
          query: { __route: 'admin/bugs', status: 'open' },
          headers: { authorization: 'Bearer test-admin-secret-123' },
        } as any,
        adminOpenAfter
      );
      assert.equal(
        adminOpenAfter.body.reports.some((r: any) => r.id === reportIdToFix),
        false
      );
    } finally {
      if (prevSecret === undefined) delete process.env.ADMIN_API_SECRET;
      else process.env.ADMIN_API_SECRET = prevSecret;
    }
  });

  it('4. HonoraryDebuggersBoard renders community bug hunters with Zero-Arabic-Leak in English mode', () => {
    recordLocalBugHunter('Sara Tester', 'Caught RTL button overlap', storage);
    const html = renderToStaticMarkup(
      React.createElement(HonoraryDebuggersBoard, { isArabic: false })
    );
    assert.ok(html.includes('Mostafa Mohamed'));
    assert.ok(html.includes('Yusuf Ashraf'));
    assert.ok(html.includes('Sara Tester'));
    assert.equal(ARABIC_SCRIPT_RE.test(html), false, 'HonoraryDebuggersBoard leaked Arabic');
  });
});
