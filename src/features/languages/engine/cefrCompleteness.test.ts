// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getLanguageBandCurriculum,
  getLanguageCurriculum,
} from './cognitiveEngine';
import { CEFR_BAND_DEFINITIONS } from './cefrLevelSynthesizer';
import {
  EXPERIMENTAL_PACK_LANGS,
  clearLanguagePackCacheForTests,
  hydrateLanguagePackCache,
  type LanguagePack,
} from './languagePacks';

function normalizeSentence(s: string): string {
  return s
    .toLowerCase()
    .replace(/[.,!?;:¡¿"'()[\]«»—–،؛؟-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('Zero-Blank 100-Level CEFR Completeness Gate (all 7 languages)', () => {
  it('verifies >= 100 ready, non-blank, deduplicated levels per language across en, ar, de, it, fr, es, tr', () => {
    clearLanguagePackCacheForTests();

    // Hydrate offline packs from public/packs/*.json just as runtime does
    for (const packLang of EXPERIMENTAL_PACK_LANGS) {
      const packPath = path.resolve(process.cwd(), 'public', 'packs', `${packLang}.json`);
      if (fs.existsSync(packPath)) {
        const parsed = JSON.parse(fs.readFileSync(packPath, 'utf8')) as LanguagePack;
        hydrateLanguagePackCache(parsed);
      }
    }

    const langs = ['en', 'ar', 'de', 'it', 'fr', 'es', 'tr'] as const;
    for (const lang of langs) {
      const levels = getLanguageCurriculum(lang);
      assert.ok(
        levels.length >= 100,
        `${lang} must expose at least 100 CEFR levels (got ${levels.length})`
      );

      // Verify exact 5 x 20 band partitioning lazily
      for (const band of CEFR_BAND_DEFINITIONS) {
        const bandLevels = getLanguageBandCurriculum(lang, band.key);
        assert.equal(
          bandLevels.length,
          20,
          `${lang} band ${band.badge} must have exactly 20 levels (got ${bandLevels.length})`
        );
        assert.equal(bandLevels[0].levelNumber, band.startLevel);
        assert.equal(bandLevels[bandLevels.length - 1].levelNumber, band.endLevel);
      }

      const seenLevelIds = new Set<string>();
      for (let idx = 0; idx < levels.length; idx += 1) {
        const lvl = levels[idx];
        assert.equal(lvl.levelNumber, idx + 1, `${lang} levelNumber sequence broken at index ${idx}`);
        assert.equal(seenLevelIds.has(lvl.id), false, `${lang} duplicate level id ${lvl.id}`);
        seenLevelIds.add(lvl.id);

        assert.equal(
          lvl.status,
          'ready',
          `${lang} level ${lvl.levelNumber} (${lvl.id}) must not be under_construction`
        );
        assert.ok(
          lvl.stage1.contrastCards.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage1.contrastCards`
        );
        assert.ok(
          lvl.stage2.flashcards.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage2.flashcards`
        );
        assert.ok(
          lvl.stage2.sentenceDrills.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage2.sentenceDrills`
        );
        assert.ok(
          lvl.stage3.turns.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage3.turns`
        );
        assert.ok(
          lvl.stage4.lightningPairs.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage4.lightningPairs`
        );
        assert.ok(
          lvl.stage4.recallPrompts.length > 0,
          `${lang} level ${lvl.levelNumber} has blank stage4.recallPrompts`
        );

        // Assert zero duplicate sentences within Stage 2 sentence drills & Stage 4 recall prompts
        const drillTargets = lvl.stage2.sentenceDrills.map((d) => normalizeSentence(d.targetSentence));
        assert.equal(
          new Set(drillTargets).size,
          drillTargets.length,
          `${lang} level ${lvl.levelNumber} has duplicate sentences in stage2.sentenceDrills`
        );

        const recallTargets = lvl.stage4.recallPrompts.map((r) => normalizeSentence(r.targetAnswer));
        assert.equal(
          new Set(recallTargets).size,
          recallTargets.length,
          `${lang} level ${lvl.levelNumber} has duplicate sentences in stage4.recallPrompts`
        );
      }
    }
  });
});
