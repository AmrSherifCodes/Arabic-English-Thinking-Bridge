// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_INITIAL_SHIELDS,
  CASE_STYLE_MAP,
  NAHW_STORAGE_KEY,
  NAHW_TOTAL_LEVELS,
  PICKABLE_CASES,
  createInitialNahwState,
  generateSarfForms,
  getLevelProgress,
  getMasteryStats,
  isLevelUnlocked,
  loadNahwState,
  markStageCompleted,
  parseCustomArabicRoot,
  recordBossResult,
  saveNahwState,
} from './nahwEngine';
import { NAHW_LEVELS, QUICK_IRAB_KEYS, SARF_ROOT_PRESETS, getNahwLevelById } from './data';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

test('Nahw curriculum contains 10 complete sequential levels with valid structure', () => {
  assert.equal(NAHW_LEVELS.length, NAHW_TOTAL_LEVELS);
  assert.equal(NAHW_LEVELS.length, 10);

  for (let i = 0; i < NAHW_LEVELS.length; i++) {
    const level = NAHW_LEVELS[i];
    assert.equal(level.id, i + 1, `Level index ${i} should have id ${i + 1}`);
    assert.equal(getNahwLevelById(level.id)?.slug, level.slug);
    assert.ok(level.title.trim().length > 0);
    assert.ok(level.concepts.length >= 2, `Level ${level.id} should have >= 2 concept cards`);
    assert.ok(level.pickerQuestions.length >= 3, `Level ${level.id} should have >= 3 picker questions`);
    assert.equal(level.bossQuestions.length, 5, `Level ${level.id} should have exactly 5 boss questions`);

    // Verify all 3 boss question types appear in every level
    const types = new Set(level.bossQuestions.map((q) => q.type));
    assert.ok(types.has('irab-match'), `Level ${level.id} boss missing irab-match`);
    assert.ok(types.has('spot-error'), `Level ${level.id} boss missing spot-error`);
    assert.ok(types.has('sentence-build'), `Level ${level.id} boss missing sentence-build`);
  }
});

test('Every annotated word, picker question, and boss question is internally consistent and vowelized', () => {
  const diacriticRegex = /[\u064B-\u0652\u0670]/;

  for (const level of NAHW_LEVELS) {
    // Stage 1 concept examples
    for (const card of level.concepts) {
      assert.ok(card.examples.length >= 1);
      for (const sentence of card.examples) {
        assert.ok(diacriticRegex.test(sentence.fullText), `Sentence ${sentence.id} should be vowelized`);
        assert.ok(sentence.words.length >= 2, `Sentence ${sentence.id} should have words`);
        for (const w of sentence.words) {
          assert.ok(CASE_STYLE_MAP[w.grammaticalCase], `Unknown grammatical case on ${w.text}`);
          assert.ok(w.formalIrab.trim().length > 5, `Missing formalIrab on ${w.text}`);
          assert.ok(w.egyptianHint.trim().length > 5, `Missing egyptianHint on ${w.text}`);
        }
      }
    }

    // Stage 2 picker questions
    for (const q of level.pickerQuestions) {
      assert.ok(
        q.targetWordIndex >= 0 && q.targetWordIndex < q.sentence.words.length,
        `Invalid targetWordIndex in ${q.id}`
      );
      assert.ok(q.roleOptions.includes(q.correctRole), `correctRole not in roleOptions in ${q.id}`);
      assert.ok(PICKABLE_CASES.includes(q.correctCase), `Invalid correctCase in ${q.id}`);
      const targetWord = q.sentence.words[q.targetWordIndex];
      assert.equal(
        targetWord.grammaticalCase,
        q.correctCase,
        `Picker ${q.id} correctCase (${q.correctCase}) must match target word grammaticalCase (${targetWord.grammaticalCase})`
      );
    }

    // Stage 3 boss questions
    for (const bq of level.bossQuestions) {
      if (bq.type === 'irab-match') {
        assert.ok(bq.correctIndex >= 0 && bq.correctIndex < bq.options.length, `Invalid correctIndex in ${bq.id}`);
      } else if (bq.type === 'spot-error') {
        assert.ok(bq.errorWordIndex >= 0 && bq.errorWordIndex < bq.words.length, `Invalid errorWordIndex in ${bq.id}`);
        assert.notEqual(bq.words[bq.errorWordIndex], bq.correctedWord, `Error word equals correction in ${bq.id}`);
      } else if (bq.type === 'sentence-build') {
        assert.equal(bq.correctOrder.length, bq.scrambledWords.length, `Length mismatch in ${bq.id}`);
        assert.deepEqual(
          [...bq.correctOrder].sort(),
          [...bq.scrambledWords].sort(),
          `Scrambled words must be a permutation of correctOrder in ${bq.id}`
        );
      }
    }
  }
});

test('Progression engine tracks stages, shields, unlocks next level, and persists in storage', () => {
  const storage = createMemoryStorage();
  let state = loadNahwState(storage);

  assert.equal(state.unlockedLevelId, 1);
  assert.equal(isLevelUnlocked(state, 1), true);
  assert.equal(isLevelUnlocked(state, 2), false);

  // Complete Stage 1 (concepts)
  const c1 = markStageCompleted(state, 1, 'concepts');
  assert.equal(c1.xpAwarded, 15);
  state = c1.nextState;
  assert.equal(getLevelProgress(state, 1).conceptsDone, true);

  // Idempotent repeat awards 0 XP
  const c1Repeat = markStageCompleted(state, 1, 'concepts');
  assert.equal(c1Repeat.xpAwarded, 0);

  // Complete Stage 2 (picker)
  const p1 = markStageCompleted(state, 1, 'picker');
  assert.equal(p1.xpAwarded, 25);
  state = p1.nextState;

  // Fail boss when shields hit 0 -> does not unlock level 2
  const bossFail = recordBossResult(state, 1, 2, 0, 60);
  assert.equal(bossFail.passed, false);
  assert.equal(bossFail.unlockedNextLevel, false);
  assert.equal(bossFail.xpAwarded, 0);

  // Pass boss with shields remaining -> unlocks level 2 + awards XP
  const bossWin = recordBossResult(state, 1, 5, BOSS_INITIAL_SHIELDS, 60);
  assert.equal(bossWin.passed, true);
  assert.equal(bossWin.unlockedNextLevel, true);
  assert.equal(bossWin.xpAwarded, 60);
  state = bossWin.nextState;

  assert.equal(isLevelUnlocked(state, 2), true);
  assert.equal(state.totalNahwXp, 100);
  assert.deepEqual(getMasteryStats(state), { completedLevels: 1, totalLevels: 10, percent: 10 });

  // Persist and reload
  saveNahwState(state, storage);
  assert.ok(storage.getItem(NAHW_STORAGE_KEY));
  const reloaded = loadNahwState(storage);
  assert.deepEqual(reloaded, state);
});

test('Sarf morphological engine dynamically generates accurate root-pattern derivatives', () => {
  const ktb = SARF_ROOT_PRESETS.find((r) => r.id === 'ktb')!;
  const forms = generateSarfForms(ktb.letters, ktb);
  assert.equal(forms.length, 6);
  assert.equal(forms.find((f) => f.id === 'past')?.word, 'كَتَبَ');
  assert.equal(forms.find((f) => f.id === 'present')?.word, 'يَكْتُبُ');
  assert.equal(forms.find((f) => f.id === 'ism-fail')?.word, 'كَاتِب');
  assert.equal(forms.find((f) => f.id === 'ism-maful')?.word, 'مَكْتُوب');
  assert.equal(forms.find((f) => f.id === 'ism-makan')?.word, 'مَكْتَب');
  assert.equal(forms.find((f) => f.id === 'famous')?.word, 'كِتَاب');

  // Custom root parser
  assert.deepEqual(parseCustomArabicRoot('ش - ر - ب'), ['ش', 'ر', 'ب']);
  assert.deepEqual(parseCustomArabicRoot('حَفِظَ'), ['ح', 'ف', 'ظ']);
  assert.equal(parseCustomArabicRoot('ك ت'), null);
  assert.equal(parseCustomArabicRoot('abc'), null);

  // Quick I'rab keys cover all 4 cases
  assert.equal(QUICK_IRAB_KEYS.length, 4);
  assert.deepEqual(
    QUICK_IRAB_KEYS.map((k) => k.grammaticalCase),
    ['marfu', 'mansub', 'majrur', 'majzum']
  );

  // Sanity check initial state helper
  assert.equal(createInitialNahwState().unlockedLevelId, 1);
});
