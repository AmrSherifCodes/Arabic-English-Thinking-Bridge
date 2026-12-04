// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  attemptChunkReload,
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  isChunkLoadError,
} from './lazyWithRetry';

function createMockStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('lazyWithRetry chunk recovery & cooldown anti-loop', () => {
  test('detects Chromium, Safari, and Webpack/Vite chunk load errors', () => {
    assert.equal(isChunkLoadError(new Error('Failed to fetch dynamically imported module: /assets/foo.js')), true);
    assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true);
    const chunkErr = new Error('Loading chunk 42 failed');
    chunkErr.name = 'ChunkLoadError';
    assert.equal(isChunkLoadError(chunkErr), true);
    assert.equal(isChunkLoadError(new Error('Normal runtime error')), false);
  });

  test('reloads once while online and blocks repeat reloads within 30s cooldown', () => {
    const storage = createMockStorage();
    let swUpdated = 0;
    let reloaded = 0;

    const first = attemptChunkReload({
      now: 100_000,
      isOnline: true,
      storage,
      updateServiceWorker: () => {
        swUpdated += 1;
      },
      reload: () => {
        reloaded += 1;
      },
    });
    assert.equal(first, true);
    assert.equal(swUpdated, 1);
    assert.equal(reloaded, 1);
    assert.equal(storage.getItem(CHUNK_RELOAD_STORAGE_KEY), '100000');

    // Inside 30-second cooldown -> must NOT reload again
    const second = attemptChunkReload({
      now: 100_000 + CHUNK_RELOAD_COOLDOWN_MS - 1_000,
      isOnline: true,
      storage,
      updateServiceWorker: () => {
        swUpdated += 1;
      },
      reload: () => {
        reloaded += 1;
      },
    });
    assert.equal(second, false);
    assert.equal(reloaded, 1);

    // After 30-second cooldown -> allowed again
    const third = attemptChunkReload({
      now: 100_000 + CHUNK_RELOAD_COOLDOWN_MS + 1,
      isOnline: true,
      storage,
      updateServiceWorker: () => {
        swUpdated += 1;
      },
      reload: () => {
        reloaded += 1;
      },
    });
    assert.equal(third, true);
    assert.equal(reloaded, 2);
  });

  test('suppresses reload when offline so offline users never loop', () => {
    const storage = createMockStorage();
    let reloaded = 0;
    const result = attemptChunkReload({
      now: 200_000,
      isOnline: false,
      storage,
      reload: () => {
        reloaded += 1;
      },
    });
    assert.equal(result, false);
    assert.equal(reloaded, 0);
  });
});
