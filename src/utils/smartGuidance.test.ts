// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_GUIDE_AUTO_KEY,
  DEFAULT_IDLE_NUDGE_MS,
  getScreenGuidanceCopy,
  isAudioGuideAutoEnabled,
  setAudioGuideAutoEnabled,
} from './smartGuidance';
import { createInitialProgressionState } from '../progression/engine';
import { createDefaultEconomyState } from '../features/gamification/economy';

function createMockStorage(): Storage {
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

describe('v17.5.0 Living Guidance, Clean Fresh-User State & Zero-Friction Access', () => {
  it('provides warm Egyptian Arabic micro-hints and spoken scripts for every core screen', () => {
    const screens = ['picker', 'launcher', 'shell', 'lesson', 'dictionary', 'quran', 'name-forge', 'bubble-arcade', 'literacy', 'preferences'];
    for (const key of screens) {
      const copy = getScreenGuidanceCopy(key);
      assert.equal(copy.screenKey, key);
      assert.ok(/[\u0600-\u06FF]/.test(copy.nudgeAr), `Missing Arabic nudge for ${key}`);
      assert.ok(/[\u0600-\u06FF]/.test(copy.spokenAr), `Missing Arabic spoken guide for ${key}`);
      assert.ok(copy.primarySelectors.length > 0, `Missing primary selector for ${key}`);
    }
    assert.ok(DEFAULT_IDLE_NUDGE_MS >= 6000 && DEFAULT_IDLE_NUDGE_MS <= 8000);
  });

  it('persists auto-audio guide mode cleanly in localStorage', () => {
    const storage = createMockStorage();
    assert.equal(isAudioGuideAutoEnabled(storage), false);
    setAudioGuideAutoEnabled(true, storage);
    assert.equal(storage.getItem(AUDIO_GUIDE_AUTO_KEY), 'true');
    assert.equal(isAudioGuideAutoEnabled(storage), true);
    setAudioGuideAutoEnabled(false, storage);
    assert.equal(isAudioGuideAutoEnabled(storage), false);
  });

  it('starts a brand-new user with clean zeroed state (0 XP, 0 streak, 0 completed lessons, 0 coins)', () => {
    const prog = createInitialProgressionState();
    assert.equal(prog.xp, 0);
    assert.equal(prog.streak, 0);
    assert.equal(prog.completedLessonIds.length, 0);

    const econ = createDefaultEconomyState();
    assert.equal(econ.coins, 0);
    assert.equal(Object.keys(econ.levelStars).length, 0);
  });
});
