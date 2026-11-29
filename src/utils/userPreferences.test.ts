// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import {
  DISCOVERY_FEATURES,
  USER_PREFS_STORAGE_KEY,
  loadUserPreferences,
  pickNextDiscoveryFeature,
  recordFeatureVisit,
  updateUserPreferences,
} from './userPreferences';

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

describe('Unified User Preferences & Smart Discovery (جرّب حاجة جديدة)', () => {
  it('persists consolidated preferences under tb.userPrefs.v1', () => {
    const storage = createMemoryStorage();
    updateUserPreferences(
      {
        displayName: 'أحمد',
        dailyGoalMinutes: 10,
        onboardingCompleted: true,
        preferredDoor: 'quran',
        simpleMode: true,
        targetLanguage: 'de',
        fontSize: 'lg',
        quranReciter: 'Husary_128kbps',
        quranBitrate: 64,
      },
      storage
    );

    const raw = storage.getItem(USER_PREFS_STORAGE_KEY);
    assert.ok(raw, 'tb.userPrefs.v1 must be persisted in storage');

    const loaded = loadUserPreferences(storage);
    assert.equal(loaded.displayName, 'أحمد');
    assert.equal(loaded.dailyGoalMinutes, 10);
    assert.equal(loaded.onboardingCompleted, true);
    assert.equal(loaded.preferredDoor, 'quran');
    assert.equal(loaded.simpleMode, true);
    assert.equal(loaded.targetLanguage, 'de');
    assert.equal(loaded.fontSize, 'lg');
    assert.equal(loaded.quranReciter, 'Husary_128kbps');
    assert.equal(loaded.quranBitrate, 64);
  });

  it('prefers unvisited features first and persists visit timestamps & counts', () => {
    const storage = createMemoryStorage();
    const baseTime = 1_700_000_000_000;

    // Visit first 7 features, leaving only the 8th ('travel-sprint') unvisited
    for (let i = 0; i < DISCOVERY_FEATURES.length - 1; i += 1) {
      recordFeatureVisit(DISCOVERY_FEATURES[i].id, baseTime + i * 1000, storage);
    }

    const prefs = loadUserPreferences(storage);
    assert.equal(prefs.featureVisitCounts['quran'], 1);
    assert.equal(prefs.visitedFeatures['quran'], baseTime);

    const pick = pickNextDiscoveryFeature(prefs, { nowMs: baseTime + 100_000 });
    assert.equal(
      pick.id,
      'travel-sprint',
      'Smart discovery must strictly prioritize unvisited features first'
    );
    assert.ok(pick.teaserAr.startsWith('جرّب النهارده:'));
  });

  it('picks least-recently-used feature once all features have been visited and supports re-rolling', () => {
    const storage = createMemoryStorage();
    const baseTime = 1_700_000_000_000;

    // Visit all 8 features; make 'nahw' the oldest (least recently used)
    DISCOVERY_FEATURES.forEach((f, idx) => {
      const ts = f.id === 'nahw' ? baseTime - 48 * 3600 * 1000 : baseTime + idx * 1000;
      recordFeatureVisit(f.id, ts, storage);
    });

    const prefs = loadUserPreferences(storage);
    const firstPick = pickNextDiscoveryFeature(prefs, { nowMs: baseTime + 50_000 });
    assert.equal(firstPick.id, 'nahw', 'Should pick least-recently-used feature');

    const rerolledPick = pickNextDiscoveryFeature(prefs, {
      excludeIds: [firstPick.id],
      nowMs: baseTime + 50_000,
    });
    assert.notEqual(rerolledPick.id, firstPick.id, 'Re-roll must pick a different feature');
  });

  it('includes interactive story-mode in smart discovery catalog', () => {
    const storyFeature = DISCOVERY_FEATURES.find((f) => f.id === 'story-mode');
    assert.ok(storyFeature, 'story-mode must be present in DISCOVERY_FEATURES');
    assert.ok(storyFeature.titleAr.includes('القصة'));
  });
});
