// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSHAF_PAGES,
  MUSHAF_TOTAL_PAGES,
  findPageForSurahAyah,
  getMushafPageMeta,
} from './mushafPageMap';
import {
  getMushafMasteryStats,
  loadMushafHighlights,
  setAyahHighlight,
} from './mushafHighlights';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Madani 604-Page Mushaf Map & Highlights v14', () => {
  it('covers exactly 604 contiguous Madani pages with valid Juz and Hizb metadata', () => {
    assert.equal(MUSHAF_TOTAL_PAGES, 604);
    assert.equal(MUSHAF_PAGES.length, 604);
    assert.equal(MUSHAF_PAGES[0].page, 1);
    assert.equal(MUSHAF_PAGES[0].segments[0].surah, 1);
    assert.equal(MUSHAF_PAGES[603].page, 604);
    assert.equal(MUSHAF_PAGES[603].juz, 30);
    assert.equal(getMushafPageMeta(2)?.segments[0].surah, 2);
  });

  it('locates classic Madani landmarks deterministically', () => {
    assert.equal(findPageForSurahAyah(1, 1), 1);
    assert.equal(findPageForSurahAyah(2, 255), 42);
    assert.equal(findPageForSurahAyah(18, 1), 293);
    assert.equal(findPageForSurahAyah(112, 1), 604);
  });

  it('persists color-coded Hifz highlights and reports mastery counts', () => {
    const storage = createMemoryStorage();
    setAyahHighlight(2, 255, 'mastered', storage);
    setAyahHighlight(18, 10, 'focus', storage);
    setAyahHighlight(36, 1, 'reviewing', storage);
    const stats = getMushafMasteryStats(loadMushafHighlights(storage));
    assert.equal(stats.masteredCount, 1);
    assert.equal(stats.focusCount, 1);
    assert.equal(stats.reviewingCount, 1);

    setAyahHighlight(18, 10, null, storage);
    const updatedStats = getMushafMasteryStats(loadMushafHighlights(storage));
    assert.equal(updatedStats.focusCount, 0);
  });
});
