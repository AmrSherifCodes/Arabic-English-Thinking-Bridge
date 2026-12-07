// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getExpectedLineSlotCount,
  getShardIdForPage,
  isCenteredMushafLine,
  type MushafPageLines,
} from './mushafLineMap';

function loadAllPagesFromDisk(): Record<string, MushafPageLines> {
  const dir = path.resolve(process.cwd(), 'src/features/quran/shards');
  const merged: Record<string, MushafPageLines> = {};
  for (let shard = 1; shard <= 8; shard += 1) {
    const fp = path.join(dir, `mushaf-lines-${shard}.json`);
    assert.ok(fs.existsSync(fp), `Missing shard ${fp}`);
    const parsed = JSON.parse(fs.readFileSync(fp, 'utf8')) as Record<string, MushafPageLines>;
    Object.assign(merged, parsed);
  }
  return merged;
}

describe('King Fahd Complex 15-Line Madinah Mushaf Offline Shards (604 Pages)', () => {
  const allPages = loadAllPagesFromDisk();

  it('covers all 604 pages and all 6,236 unique ayahs with zero gaps', () => {
    const keys = Object.keys(allPages);
    assert.equal(keys.length, 604);

    const seenAyahs = new Set<string>();
    for (let p = 1; p <= 604; p += 1) {
      const lines = allPages[String(p)];
      assert.ok(Array.isArray(lines) && lines.length > 0, `Page ${p} has no lines`);
      for (const entry of lines) {
        if (entry[1] === 2) {
          for (const seg of entry[2]) {
            seenAyahs.add(`${seg[0]}:${seg[1]}`);
          }
        }
      }
    }
    assert.equal(seenAyahs.size, 6236);
  });

  it('renders Page 1 (Al-Fatihah) and Page 2 (Al-Baqarah 1-5) with exact 8-line opening frames', () => {
    const p1 = allPages['1'];
    assert.equal(p1.length, 8);
    assert.deepEqual(p1[0], [1, 0, 1]);
    assert.equal(p1[1][0], 2);
    assert.equal(p1[7][0], 8);

    const p2 = allPages['2'];
    assert.equal(p2.length, 8);
    assert.deepEqual(p2[0], [1, 0, 2]);
    assert.deepEqual(p2[1], [2, 1, 2]);
    assert.equal(p2[2][0], 3);
    assert.equal(p2[7][0], 8);
  });

  it('renders Pages 3..604 with strictly 15 fixed line slots (1..15)', () => {
    for (let p = 3; p <= 604; p += 1) {
      const lines = allPages[String(p)];
      assert.equal(lines.length, 15, `Page ${p} expected 15 lines, got ${lines.length}`);
      for (let i = 0; i < 15; i += 1) {
        assert.equal(lines[i][0], i + 1, `Page ${p} slot ${i} expected line ${i + 1}, got ${lines[i][0]}`);
      }
    }
  });

  it('matches printed Page 604 (Al-Ikhlas, Al-Falaq, An-Nas) header/bismillah/text slots exactly', () => {
    const p604 = allPages['604'];
    assert.deepEqual(p604[0], [1, 0, 112]);
    assert.deepEqual(p604[1], [2, 1, 112]);
    assert.equal(p604[2][1], 2);
    assert.equal(p604[3][1], 2);
    assert.deepEqual(p604[4], [5, 0, 113]);
    assert.deepEqual(p604[5], [6, 1, 113]);
    assert.deepEqual(p604[9], [10, 0, 114]);
    assert.deepEqual(p604[10], [11, 1, 114]);
    assert.equal(p604[14][0], 15);
    assert.equal(p604[14][1], 2);
  });

  it('computes shard IDs, slot counts, and centered lines accurately', () => {
    assert.equal(getShardIdForPage(1), 1);
    assert.equal(getShardIdForPage(76), 1);
    assert.equal(getShardIdForPage(77), 2);
    assert.equal(getShardIdForPage(152), 2);
    assert.equal(getShardIdForPage(153), 3);
    assert.equal(getShardIdForPage(305), 5);
    assert.equal(getShardIdForPage(604), 8);
    assert.equal(getExpectedLineSlotCount(1), 8);
    assert.equal(getExpectedLineSlotCount(2), 8);
    assert.equal(getExpectedLineSlotCount(3), 15);
    assert.equal(isCenteredMushafLine(1, allPages['1'][1]), true);
    assert.equal(isCenteredMushafLine(2, allPages['2'][2]), true);
    assert.equal(isCenteredMushafLine(3, allPages['3'][0]), false);
    assert.equal(isCenteredMushafLine(604, allPages['604'][14]), true);
  });

  it('preserves exact word boundaries across waqf marks with zero duplicated or dropped words (Pages 2 & 3)', () => {
    const p2L7 = allPages['2'][6][1] === 2 ? allPages['2'][6][2].map((s) => s[2]).join(' ') : '';
    const p2L8 = allPages['2'][7][1] === 2 ? allPages['2'][7][2].map((s) => s[2]).join(' ') : '';
    assert.ok(p2L7.endsWith('وَأُو۟لَـٰٓئِكَ'), `Page 2 L7 should end with وَأُو۟لَـٰٓئِكَ, got: ${p2L7}`);
    assert.equal(p2L8, 'هُمُ ٱلْمُفْلِحُونَ', `Page 2 L8 should be exact هُمُ ٱلْمُفْلِحُونَ, got: ${p2L8}`);

    const p3L2 = allPages['3'][1][1] === 2 ? allPages['3'][1][2].map((s) => s[2]).join(' ') : '';
    const p3L3 = allPages['3'][2][1] === 2 ? allPages['3'][2][2].map((s) => s[2]).join(' ') : '';
    assert.ok(p3L2.endsWith('وَعَلَىٰٓ'), `Page 3 L2 should end with وَعَلَىٰٓ, got: ${p3L2}`);
    assert.ok(p3L3.startsWith('أَبْصَـٰرِهِمْ'), `Page 3 L3 should start with أَبْصَـٰرِهِمْ, got: ${p3L3}`);
    assert.ok(p3L3.includes('عَظِيمٌ'), `Page 3 L3 must contain عَظِيمٌ, got: ${p3L3}`);
  });
});
