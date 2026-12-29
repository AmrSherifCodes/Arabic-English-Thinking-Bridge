// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  MISTAKE_BANK_STORAGE_KEY,
  MISTAKE_STATS_STORAGE_KEY,
  getDueMistakeTraps,
  getTopMistakeStats,
  loadMistakeStats,
  loadMistakes,
  recordMistake,
  recordRecallAttempt,
  resolveMistake,
} from './mistakeBank';
import {
  MISTAKE_TELEMETRY_QUEUE_KEY,
  flushMistakeTelemetry,
  loadTelemetryQueue,
} from './mistakeTelemetry';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

describe('mistakeBank & mistakeTelemetry', () => {
  const originalWindow = (globalThis as Record<string, unknown>).window;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    (globalThis as Record<string, unknown>).window = {
      localStorage: storage,
      dispatchEvent: () => true,
    };
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = originalWindow;
    }
  });

  it('persists mistakes and retains historical miss counts after resolveMistake', () => {
    recordMistake({
      lang: 'english',
      lessonId: 'en-l1',
      promptAr: 'أنا أشرب الماء',
      promptEn: 'I drink water',
      targetAnswer: 'I drink water',
    });
    recordMistake({
      lang: 'english',
      lessonId: 'en-l1',
      promptAr: 'أنا أشرب الماء',
      promptEn: 'I drink water',
      targetAnswer: 'I drink water',
    });

    const active = loadMistakes('english');
    assert.equal(active.length, 1);
    assert.equal(active[0].lessonId, 'en-l1');
    assert.ok(storage.getItem(MISTAKE_BANK_STORAGE_KEY));
    assert.ok(storage.getItem(MISTAKE_STATS_STORAGE_KEY));

    const statsBefore = loadMistakeStats('english');
    assert.equal(statsBefore.length, 1);
    assert.equal(statsBefore[0].attempts, 2);
    assert.equal(statsBefore[0].misses, 2);
    assert.equal(statsBefore[0].lessonId, 'en-l1');

    // Resolving removes from active drill bank, but keeps historical aggregate stats intact
    resolveMistake(active[0].id);
    assert.equal(loadMistakes('english').length, 0);

    const statsAfter = loadMistakeStats('english');
    assert.equal(statsAfter.length, 1);
    assert.equal(statsAfter[0].misses, 2);
    assert.equal(statsAfter[0].attempts, 2);

    // A subsequent correct recall increments attempts without increasing misses
    recordRecallAttempt({
      lang: 'english',
      lessonId: 'en-l1',
      promptEn: 'I drink water',
      targetAnswer: 'I drink water',
      isCorrect: true,
    });
    const statsAfterCorrect = loadMistakeStats('english');
    assert.equal(statsAfterCorrect[0].attempts, 3);
    assert.equal(statsAfterCorrect[0].misses, 2);
  });

  it('sorts getTopMistakeStats by misses descending and filters by language & limit', () => {
    recordMistake({
      lang: 'english',
      lessonId: 'en-l1',
      promptAr: 'مرحباً',
      promptEn: 'Hello',
      targetAnswer: 'Hello',
    });
    for (let i = 0; i < 3; i += 1) {
      recordMistake({
        lang: 'english',
        lessonId: 'en-l2',
        promptAr: 'أين المحطة؟',
        promptEn: 'Where is the station?',
        targetAnswer: 'Where is the station?',
      });
    }
    recordMistake({
      lang: 'german',
      lessonId: 'de-l1',
      promptAr: 'صباح الخير',
      promptEn: 'Good morning',
      targetAnswer: 'Guten Morgen',
    });

    const topEn = getTopMistakeStats('english', 1);
    assert.equal(topEn.length, 1);
    assert.equal(topEn[0].promptEn, 'Where is the station?');
    assert.equal(topEn[0].misses, 3);

    const topAll = getTopMistakeStats(undefined, 5);
    assert.equal(topAll.length, 3);
    assert.equal(topAll[0].misses, 3);
    assert.equal(topAll[0].lang, 'english');
  });

  it('keeps telemetry strictly no-op when unconfigured or offline and sends zero-PII batch when enabled', async () => {
    recordMistake({
      lang: 'english',
      lessonId: 'en-l3',
      promptAr: 'كم السعر؟',
      promptEn: 'How much is it?',
      targetAnswer: 'How much is it?',
    });

    assert.equal(loadTelemetryQueue().length, 1);
    assert.ok(storage.getItem(MISTAKE_TELEMETRY_QUEUE_KEY));

    let fetchCalls = 0;
    const mockFetch = (async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    // 1. Unconfigured endpoint -> silent no-op
    const resUnconfigured = await flushMistakeTelemetry({
      endpointUrl: '',
      online: true,
      fetchImpl: mockFetch,
    });
    assert.equal(resUnconfigured.skipped, true);
    assert.equal(resUnconfigured.reason, 'unconfigured');
    assert.equal(fetchCalls, 0);

    // 2. Offline -> silent no-op
    const resOffline = await flushMistakeTelemetry({
      endpointUrl: 'https://telemetry.example.com/ingest',
      online: false,
      fetchImpl: mockFetch,
    });
    assert.equal(resOffline.skipped, true);
    assert.equal(resOffline.reason, 'offline');
    assert.equal(fetchCalls, 0);

    // 3. Configured + online -> flushes zero-PII payload and clears queue
    let sentBody = '';
    const captureFetch = (async (_url: string, init?: RequestInit) => {
      fetchCalls += 1;
      sentBody = String(init?.body ?? '');
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    const resOk = await flushMistakeTelemetry({
      endpointUrl: 'https://telemetry.example.com/ingest',
      online: true,
      fetchImpl: captureFetch,
    });
    assert.equal(resOk.skipped, false);
    assert.equal(resOk.sent, 1);
    assert.equal(fetchCalls, 1);
    assert.equal(loadTelemetryQueue().length, 0);

    const payload = JSON.parse(sentBody);
    assert.equal(payload.schemaVersion, 1);
    assert.equal(payload.items.length, 1);
    assert.deepEqual(Object.keys(payload.items[0]).sort(), [
      'attempts',
      'itemKey',
      'lang',
      'lessonId',
      'misses',
      'promptEn',
    ]);
  });

  it('surfaces due traps from tb_mistake_stats.v1 and schedules next SM-2 review on resolve', () => {
    const t0 = 1_700_000_000_000;
    storage.setItem(
      MISTAKE_STATS_STORAGE_KEY,
      JSON.stringify([
        {
          lang: 'en',
          lessonId: 'en-lvl-1',
          itemKey: 'en::i agree',
          promptEn: 'I agree',
          attempts: 1,
          misses: 1,
          lastMissedAt: t0,
        },
      ])
    );

    const dueNow = getDueMistakeTraps('en', t0 + 1000);
    assert.equal(dueNow.length, 1);
    assert.equal(dueNow[0].id, 'en::i agree');
    assert.equal(dueNow[0].targetAnswer, 'i agree');

    resolveMistake('en::i agree', t0 + 2000);
    assert.equal(getDueMistakeTraps('en', t0 + 3000).length, 0);

    // Becomes due again after the 1-day SM-2 interval
    const afterOneDay = getDueMistakeTraps('en', t0 + 2000 + 24 * 60 * 60 * 1000 + 1);
    assert.equal(afterOneDay.length, 1);
  });
});
