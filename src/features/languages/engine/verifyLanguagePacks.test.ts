// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  EXPERIMENTAL_PACK_LANGS,
  clearLanguagePackCacheForTests,
  getCachedLanguagePack,
  hydrateLanguagePackCache,
  loadLanguagePack,
  type LanguagePack,
} from './languagePacks';
import { ALLOWED_EDGE_VOICES, resolveEdgeVoice } from '../../../../api/tts.js';

const PACKS_DIR = path.join(process.cwd(), 'public', 'packs');
const BCP47_REGEX = /^[a-z]{2,3}-[A-Z]{2}$/;
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

describe('verify-language-packs', () => {
  it('validates every lazy-loaded LanguagePack (fr, es, tr) for locale, Arabic/target text, unique IDs, and all stages', () => {
    const globalIds = new Set<string>();

    for (const lang of EXPERIMENTAL_PACK_LANGS) {
      const filePath = path.join(PACKS_DIR, `${lang}.json`);
      assert.ok(fs.existsSync(filePath), `Missing language pack file: ${filePath}`);

      const pack = JSON.parse(fs.readFileSync(filePath, 'utf8')) as LanguagePack;
      assert.equal(pack.lang, lang, `Pack lang mismatch in ${filePath}`);
      assert.equal(pack.experimental, true, `Pack ${lang} must be marked experimental: true`);
      assert.match(pack.bcp47, BCP47_REGEX, `Pack ${lang} has invalid BCP-47 locale: ${pack.bcp47}`);
      assert.ok(ARABIC_CHAR_REGEX.test(pack.nameAr), `Pack ${lang} nameAr must contain Arabic`);
      assert.ok(pack.nameEn.trim().length > 0, `Pack ${lang} nameEn must be non-empty`);
      assert.ok(pack.nameNative.trim().length > 0, `Pack ${lang} nameNative must be non-empty`);

      // Verify TTS voice allowlist alignment
      assert.ok(
        ALLOWED_EDGE_VOICES.has(pack.edgeVoice),
        `Pack ${lang} edgeVoice (${pack.edgeVoice}) must be in api/tts.js ALLOWED_EDGE_VOICES`
      );
      assert.equal(
        resolveEdgeVoice(pack.bcp47),
        pack.edgeVoice,
        `resolveEdgeVoice(${pack.bcp47}) must resolve to ${pack.edgeVoice}`
      );

      // Verify Name Forge config
      assert.ok(
        pack.nameForge?.introTemplate?.includes('{name}'),
        `Pack ${lang} nameForge.introTemplate must include "{name}"`
      );
      assert.ok(ARABIC_CHAR_REGEX.test(pack.nameForge.labelAr), `Pack ${lang} nameForge.labelAr must be Arabic`);

      assert.ok(Array.isArray(pack.levels) && pack.levels.length >= 4, `Pack ${lang} must have at least 4 ready levels`);

      for (const lvl of pack.levels) {
        assert.ok(lvl.id.trim().length > 0, `Empty level id in ${lang}`);
        assert.equal(globalIds.has(lvl.id), false, `Duplicate level id: ${lvl.id}`);
        globalIds.add(lvl.id);

        assert.equal(lvl.lang, lang, `Level ${lvl.id} lang mismatch`);
        assert.equal(lvl.status, 'ready', `Pack level ${lvl.id} must have status "ready"`);
        assert.ok(ARABIC_CHAR_REGEX.test(lvl.titleAr), `Level ${lvl.id} titleAr must contain Arabic`);
        assert.ok(lvl.titleEn.trim().length > 0, `Level ${lvl.id} titleEn must be non-empty`);

        // Stage 1: Mental Model
        assert.ok(ARABIC_CHAR_REGEX.test(lvl.stage1.titleAr), `${lvl.id} stage1.titleAr missing Arabic`);
        assert.ok(ARABIC_CHAR_REGEX.test(lvl.stage1.explanationAr), `${lvl.id} stage1.explanationAr missing Arabic`);
        assert.ok(lvl.stage1.contrastCards.length >= 2, `${lvl.id} needs >=2 contrastCards`);
        for (const card of lvl.stage1.contrastCards) {
          assert.equal(globalIds.has(card.id), false, `Duplicate contrastCard id: ${card.id}`);
          globalIds.add(card.id);
          assert.ok(ARABIC_CHAR_REGEX.test(card.arabicThought), `${card.id} missing Arabic thought`);
          assert.ok(card.nativeTarget.trim().length > 0, `${card.id} missing nativeTarget`);
          assert.ok(ARABIC_CHAR_REGEX.test(card.noteAr), `${card.id} missing Arabic note`);
        }

        // Stage 2: Smart Cards + Sentence Rearrange
        assert.ok(lvl.stage2.flashcards.length >= 4, `${lvl.id} needs >=4 flashcards`);
        for (const fc of lvl.stage2.flashcards) {
          assert.equal(globalIds.has(fc.id), false, `Duplicate flashcard id: ${fc.id}`);
          globalIds.add(fc.id);
          assert.ok(fc.frontTarget.trim().length > 0, `${fc.id} missing frontTarget`);
          assert.ok(fc.frontPhonetic && ARABIC_CHAR_REGEX.test(fc.frontPhonetic), `${fc.id} missing Arabic frontPhonetic`);
          assert.ok(ARABIC_CHAR_REGEX.test(fc.backAr), `${fc.id} missing backAr`);
          assert.ok(fc.exampleTarget.trim().length > 0, `${fc.id} missing exampleTarget`);
          assert.ok(ARABIC_CHAR_REGEX.test(fc.exampleAr), `${fc.id} missing exampleAr`);
        }

        assert.ok(lvl.stage2.sentenceDrills.length >= 2, `${lvl.id} needs >=2 sentenceDrills`);
        for (const drill of lvl.stage2.sentenceDrills) {
          assert.equal(globalIds.has(drill.id), false, `Duplicate sentenceDrill id: ${drill.id}`);
          globalIds.add(drill.id);
          assert.ok(ARABIC_CHAR_REGEX.test(drill.promptAr), `${drill.id} missing promptAr`);
          assert.ok(drill.targetSentence.trim().length > 0, `${drill.id} missing targetSentence`);
          assert.ok(drill.chips.length >= 2, `${drill.id} needs >=2 chips`);
          assert.ok(ARABIC_CHAR_REGEX.test(drill.cognitiveCoachHintAr), `${drill.id} missing Arabic cognitiveCoachHintAr`);
        }

        // Stage 3: Living Context
        assert.ok(lvl.stage3.turns.length >= 2, `${lvl.id} needs >=2 dialogue turns`);
        for (const turn of lvl.stage3.turns) {
          assert.equal(globalIds.has(turn.id), false, `Duplicate turn id: ${turn.id}`);
          globalIds.add(turn.id);
          assert.ok(turn.targetText.trim().length > 0, `${turn.id} missing targetText`);
          assert.ok(ARABIC_CHAR_REGEX.test(turn.arabicMeaning), `${turn.id} missing arabicMeaning`);
        }

        // Stage 4: Boss Match + Active Recall
        assert.ok(lvl.stage4.lightningPairs.length >= 4, `${lvl.id} needs >=4 lightningPairs`);
        for (const pair of lvl.stage4.lightningPairs) {
          assert.equal(globalIds.has(pair.id), false, `Duplicate lightningPair id: ${pair.id}`);
          globalIds.add(pair.id);
          assert.ok(pair.target.trim().length > 0, `${pair.id} missing target`);
          assert.ok(ARABIC_CHAR_REGEX.test(pair.arabic), `${pair.id} missing Arabic`);
        }

        assert.ok(lvl.stage4.recallPrompts.length >= 2, `${lvl.id} needs >=2 recallPrompts`);
        for (const prompt of lvl.stage4.recallPrompts) {
          assert.equal(globalIds.has(prompt.id), false, `Duplicate recallPrompt id: ${prompt.id}`);
          globalIds.add(prompt.id);
          assert.ok(ARABIC_CHAR_REGEX.test(prompt.promptAr), `${prompt.id} missing promptAr`);
          assert.ok(prompt.targetAnswer.trim().length > 0, `${prompt.id} missing targetAnswer`);
          assert.ok(prompt.hintAr.trim().length > 0, `${prompt.id} missing hintAr`);
        }
      }
    }
  });

  it('loads and caches language packs lazily via loadLanguagePack', async () => {
    clearLanguagePackCacheForTests();
    assert.equal(getCachedLanguagePack('tr'), null);

    const trJson = fs.readFileSync(path.join(PACKS_DIR, 'tr.json'), 'utf8');
    const mockFetch = (async () => ({
      ok: true,
      json: async () => JSON.parse(trJson),
    })) as unknown as typeof fetch;

    const loaded = await loadLanguagePack('tr', mockFetch);
    assert.ok(loaded, 'loadLanguagePack("tr") should return parsed pack');
    assert.equal(loaded?.bcp47, 'tr-TR');
    assert.equal(getCachedLanguagePack('tr')?.lang, 'tr');

    // Re-hydrate all packs so subsequent tests see them cached
    for (const lang of EXPERIMENTAL_PACK_LANGS) {
      const parsed = JSON.parse(fs.readFileSync(path.join(PACKS_DIR, `${lang}.json`), 'utf8')) as LanguagePack;
      hydrateLanguagePackCache(parsed);
    }
  });
});
