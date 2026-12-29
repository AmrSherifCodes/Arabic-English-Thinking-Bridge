// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateBossStars,
  completeBossGate,
  diagnoseArabicOrderSlip,
  getBandCompletedCount,
  getLanguageBandCurriculum,
  getLanguageCurriculum,
  gradeActiveRecall,
  isBandUnlocked,
  isLevelUnlocked,
  normalizeRecallText,
  unlockCognitivePathToBand,
} from './cognitiveEngine';
import {
  EXPERIMENTAL_PACK_LANGS,
  hydrateLanguagePackCache,
  type LanguagePack,
} from './languagePacks';

for (const packLang of EXPERIMENTAL_PACK_LANGS) {
  const packPath = path.join(process.cwd(), 'public', 'packs', `${packLang}.json`);
  const parsed = JSON.parse(fs.readFileSync(packPath, 'utf8')) as LanguagePack;
  hydrateLanguagePackCache(parsed);
}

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

describe('Cognitive Rotation Engine v14', () => {
  it('provides 100 complete ready levels for EN, AR, and DE across all 4 stages with phonetics', () => {
    for (const lang of ['en', 'ar', 'de'] as const) {
      const levels = getLanguageCurriculum(lang);
      assert.equal(levels.length, 100, `${lang} must expose 100 levels`);
      for (let i = 0; i < levels.length; i += 1) {
        const lvl = levels[i];
        assert.equal(lvl.levelNumber, i + 1);
        assert.equal(lvl.status, 'ready', `${lang} level ${lvl.levelNumber} should be ready`);
        assert.ok(lvl.stage1.titleAr.length > 0);
        assert.ok(lvl.stage1.contrastCards.length >= 2);
        assert.ok(lvl.stage2.flashcards.length >= 4);
        for (const fc of lvl.stage2.flashcards) {
          assert.ok(fc.frontPhonetic && fc.frontPhonetic.trim().length > 0, `${lang} ${fc.id} missing frontPhonetic`);
        }
        assert.ok(lvl.stage2.sentenceDrills.length >= 2);
        assert.ok(lvl.stage3.turns.length >= 2);
        assert.ok(lvl.stage4.lightningPairs.length >= 4);
        assert.ok(lvl.stage4.recallPrompts.length >= 2);
      }
    }
  });

  it('exposes all 100 ready levels (A1 1-20 to C1 81-100) for FR, ES, TR, IT', () => {
    for (const lang of ['fr', 'es', 'tr', 'it'] as const) {
      const levels = getLanguageCurriculum(lang);
      assert.equal(levels.length, 100, `${lang} must expose 100 levels`);
      for (const lvl of levels) {
        assert.equal(lvl.status, 'ready', `${lang} level ${lvl.levelNumber} should be ready`);
        assert.ok(lvl.stage1.contrastCards.length >= 1);
        assert.ok(lvl.stage2.flashcards.length >= 1);
        assert.ok(lvl.stage2.sentenceDrills.length >= 1);
        assert.ok(lvl.stage3.turns.length >= 2);
        assert.ok(lvl.stage4.recallPrompts.length >= 1);
      }
    }
  });

  it('unlocks target CEFR band cleanly via unlockCognitivePathToBand', () => {
    const storage = createMemoryStorage();
    const b1Levels = getLanguageBandCurriculum('de', 'b1');
    assert.equal(b1Levels[0].levelNumber, 41);

    const unlocked = unlockCognitivePathToBand('de', 'b1', storage);
    assert.equal(isBandUnlocked(unlocked, 'de', 'a1'), true);
    assert.equal(isBandUnlocked(unlocked, 'de', 'a2'), true);
    assert.equal(isBandUnlocked(unlocked, 'de', 'b1'), true);
    assert.equal(isBandUnlocked(unlocked, 'de', 'b2'), false);
    assert.equal(getBandCompletedCount(unlocked, 'de', 'a1'), 20);
    assert.equal(getBandCompletedCount(unlocked, 'de', 'a2'), 20);
    assert.equal(isLevelUnlocked(unlocked, 'de', b1Levels[0], b1Levels), true);
  });

  it('grades boss recall into 0-3 stars with exact accuracy and hint thresholds', () => {
    assert.equal(calculateBossStars(100, 0), 3);
    assert.equal(calculateBossStars(95, 1), 3);
    assert.equal(calculateBossStars(95, 2), 2);
    assert.equal(calculateBossStars(80, 3), 2);
    assert.equal(calculateBossStars(79, 0), 1);
    assert.equal(calculateBossStars(65, 0), 1);
    assert.equal(calculateBossStars(64, 0), 0);
  });

  it('detects L1 Arabic word-order slips deterministically', () => {
    const trapMsg = diagnoseArabicOrderSlip(
      ['drink', 'I'],
      'I drink water',
      ['drink', 'I'],
      'ابدأ بالفاعل I قبل الفعل.'
    );
    assert.equal(trapMsg, 'ابدأ بالفاعل I قبل الفعل.');

    const clean = diagnoseArabicOrderSlip(['I', 'drink'], 'I drink water', ['drink', 'I']);
    assert.equal(clean, null);
  });

  it('unlocks level 2 after passing level 1 boss gate', () => {
    const storage = createMemoryStorage();
    const enLevels = getLanguageCurriculum('en');
    const res = completeBossGate('en', enLevels[0].id, 96, 0, storage);
    assert.equal(res.passed, true);
    assert.equal(res.starsEarned, 3);
    assert.equal(isLevelUnlocked(res.state, 'en', enLevels[1], enLevels), true);
  });

  it('accepts natural alternative answers for Active Recall with canonical hint metadata', () => {
    const enLevels = getLanguageCurriculum('en');
    const meetPrompt = enLevels[0].stage4.recallPrompts[0];
    assert.equal(meetPrompt.targetAnswer, 'Nice to meet you');

    const canonical = gradeActiveRecall('  nice to meet you!! ', meetPrompt);
    assert.equal(canonical.isCorrect, true);
    assert.equal(canonical.matchType, 'canonical');
    assert.equal(canonical.canonicalAnswer, 'Nice to meet you');

    const validAlternatives = [
      'It was my pleasure to meet you',
      "It's my pleasure to meet you.",
      'It is my pleasure to meet you',
      "It's a pleasure to meet you",
      'A pleasure to meet you',
      'Pleased to meet you!',
      'Glad to meet you',
      'Happy to meet you',
      'Nice meeting you',
      'Lovely to meet you',
    ];
    for (const answer of validAlternatives) {
      const res = gradeActiveRecall(answer, meetPrompt);
      assert.equal(res.isCorrect, true, `Expected "${answer}" to be accepted`);
      assert.equal(res.matchType, 'alternative', `Expected "${answer}" to be marked alternative`);
      assert.equal(res.canonicalAnswer, 'Nice to meet you');
    }

    const wrong = gradeActiveRecall('Nice to eat you', meetPrompt);
    assert.equal(wrong.isCorrect, false);
    assert.equal(wrong.matchType, 'wrong');

    const empty = gradeActiveRecall('   ', meetPrompt);
    assert.equal(empty.isCorrect, false);
    assert.equal(empty.matchType, 'wrong');
  });

  it('normalizes English contractions bidirectionally in Active Recall', () => {
    assert.equal(normalizeRecallText("It's my pleasure!"), 'it is my pleasure');
    assert.equal(normalizeRecallText("I'm ready."), 'i am ready');
    assert.equal(normalizeRecallText("We're happy"), 'we are happy');
    assert.equal(normalizeRecallText("He doesn't work"), 'he does not work');
    assert.equal(normalizeRecallText("I can't go"), normalizeRecallText('I cannot go'));

    const enLevels = getLanguageCurriculum('en');
    const readyPrompt = enLevels[2].stage4.recallPrompts[0]; // "I am ready"
    const res1 = gradeActiveRecall("I'm ready!", readyPrompt);
    assert.equal(res1.isCorrect, true);

    const doesNotWorkPrompt = enLevels[3].stage4.recallPrompts[1]; // "He does not work today"
    const res2 = gradeActiveRecall("He doesn't work today.", doesNotWorkPrompt);
    assert.equal(res2.isCorrect, true);
  });
});

