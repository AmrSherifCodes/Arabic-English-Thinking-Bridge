// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import { BUKHARI_STARTER_BOOK_1 } from './bukhariStarterBook1';
import {
  BUKHARI_TIMELINE_EVENTS,
  buildChronologicalStoryline,
  sortHadithsByTimeline,
} from './bukhariTimeline';

type TestRunnerFn = (name: string, fn: () => void | Promise<void>) => unknown;
const runner = process.env.VITEST ? await import('vitest') : await import('node:test');
const describe: TestRunnerFn = runner.describe as TestRunnerFn;
const it: TestRunnerFn = runner.it as TestRunnerFn;

describe('Sahih al-Bukhari Chronological Storyline (bukhariTimeline)', () => {
  it('orders all 17 landmark events monotonically from 13 BH (610 CE) to 11 AH (632 CE)', () => {
    assert.equal(BUKHARI_TIMELINE_EVENTS.length, 17);
    for (let i = 1; i < BUKHARI_TIMELINE_EVENTS.length; i++) {
      const prev = BUKHARI_TIMELINE_EVENTS[i - 1];
      const curr = BUKHARI_TIMELINE_EVENTS[i];
      assert.ok(
        curr.chronologicalOrder > prev.chronologicalOrder,
        `chronologicalOrder must strictly increase at ${curr.id}`
      );
      assert.ok(
        curr.hijriYear >= prev.hijriYear,
        `hijriYear must be non-decreasing at ${curr.id} (${prev.hijriYear} -> ${curr.hijriYear})`
      );
      assert.ok(
        curr.ceYear >= prev.ceYear,
        `ceYear must be non-decreasing at ${curr.id} (${prev.ceYear} -> ${curr.ceYear})`
      );
    }
  });

  it('re-ranks Book 1 starter hadiths into exact historical timeline order [3, 4, 2, 5, 1, 7, 6]', () => {
    const sorted = sortHadithsByTimeline(BUKHARI_STARTER_BOOK_1);
    assert.deepEqual(
      sorted.map((h) => h.hadithNumber),
      [3, 4, 2, 5, 1, 7, 6]
    );
  });

  it('hydrates offline Book 1 hadiths in storyline and supports era filtering', () => {
    const map = new Map(BUKHARI_STARTER_BOOK_1.map((h) => [h.hadithNumber, h]));
    const full = buildChronologicalStoryline(map, 'all');
    assert.equal(full.length, 17);
    assert.equal(full.filter((item) => item.hadith !== null).length, 7);

    const hiraEra = buildChronologicalStoryline(map, 'revelation_dawn');
    assert.equal(hiraEra.length, 2);
    assert.deepEqual(
      hiraEra.map((i) => i.event.hadithNumber),
      [3, 4]
    );
  });
});
