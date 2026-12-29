// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HAPTICS_STORAGE_KEY,
  HAPTIC_PATTERNS,
  haptics,
  isHapticsEnabled,
  setHapticsEnabled,
} from './haptics';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
  };
}

describe('Android & Web Haptics Engine', () => {
  it('defaults to enabled and fires all tactile patterns (including snap & select) via navigator.vibrate on web', () => {
    const storage = createMemoryStorage();
    const calls: Array<number | number[]> = [];
    const origStorage = globalThis.localStorage;
    const origNav = globalThis.navigator;
    const origWin = globalThis.window;

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        vibrate: (pattern: number | number[]) => {
          calls.push(pattern);
          return true;
        },
      },
      configurable: true,
    });

    try {
      assert.equal(isHapticsEnabled(), true);
      assert.equal(haptics.select(), true);
      assert.equal(haptics.tap(), true);
      assert.equal(haptics.snap(), true);
      assert.equal(haptics.success(), true);
      assert.equal(haptics.gentleNudge(), true);
      assert.equal(haptics.celebrate(), true);

      assert.deepEqual(calls, [
        HAPTIC_PATTERNS.select,
        HAPTIC_PATTERNS.tap,
        HAPTIC_PATTERNS.snap,
        HAPTIC_PATTERNS.success,
        HAPTIC_PATTERNS.gentleNudge,
        HAPTIC_PATTERNS.celebrate,
      ]);

      setHapticsEnabled(false);
      assert.equal(storage.getItem(HAPTICS_STORAGE_KEY), 'false');
      assert.equal(isHapticsEnabled(), false);
      assert.equal(haptics.tap(), false);
      assert.equal(haptics.snap(), false);
      assert.equal(haptics.select(), false);
      assert.equal(calls.length, 6);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', { value: origStorage, configurable: true });
      Object.defineProperty(globalThis, 'navigator', { value: origNav, configurable: true });
      Object.defineProperty(globalThis, 'window', { value: origWin, configurable: true });
    }
  });
});
