// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import {
  getGermanArticleShield,
  getStoryWorldChapter,
  type StoryCefrKey,
} from './storyWorld';

type TestRunnerFn = (name: string, fn: () => void | Promise<void>) => unknown;
const runner = process.env.VITEST ? await import('vitest') : await import('node:test');
const describe: TestRunnerFn = runner.describe as TestRunnerFn;
const it: TestRunnerFn = runner.it as TestRunnerFn;

describe('Unified Story World & Progressive Difficulty Engine (storyWorld)', () => {
  it('escalates speedTargetMs difficulty monotonically from A0 through C1 for German and English', () => {
    const levels: StoryCefrKey[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

    for (const lang of ['de', 'en'] as const) {
      let prevTarget = Infinity;
      for (const lvl of levels) {
        const chapter = getStoryWorldChapter(lang, lvl);
        assert.ok(chapter.cityAr.length > 0);
        assert.ok(chapter.missionAr.length > 0);
        assert.ok(
          chapter.speedTargetMs < prevTarget,
          `${lang} ${lvl} speedTargetMs (${chapter.speedTargetMs}) must tighten below ${prevTarget}`
        );
        prevTarget = chapter.speedTargetMs;
      }
    }

    assert.ok(getStoryWorldChapter('de', 'A0').cityAr.includes('برلين'));
    assert.ok(getStoryWorldChapter('en', 'A1').cityAr.includes('لندن'));
  });

  it('color-codes German der/die/das article shields accurately', () => {
    assert.equal(getGermanArticleShield('der')?.article, 'der');
    assert.equal(getGermanArticleShield('Die,')?.article, 'die');
    assert.equal(getGermanArticleShield('das')?.article, 'das');
    assert.equal(getGermanArticleShield('Kaffee'), null);
  });
});
