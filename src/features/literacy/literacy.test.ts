// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ARABIC_LETTERS,
  ARABIC_NUMERALS,
  LETTER_FAMILIES,
  LITERACY_COACH_LINES,
  LITERACY_STAGES,
  MADD_GROUPS,
  READING_SENTENCES,
  STITCH_WORDS,
  STREET_SIGNS,
  SURAH_AL_FATIHA,
  TASHKEEL_LESSONS,
} from './data/literacyCurriculum';
import {
  LITERACY_STORAGE_KEY,
  addUniqueProgressItem,
  createDefaultLiteracyProgress,
  loadLiteracyProgress,
  markStageDone,
  saveLiteracyProgress,
} from './literacyStorage';
import { normalizeTtsLang } from '../../utils/offlineTts';

class MockLocalStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
}

const mockStorage = new MockLocalStorage();
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = { localStorage: mockStorage };
} else if (!(globalThis as any).window.localStorage) {
  (globalThis as any).window.localStorage = mockStorage;
}

test('1. Adult Literacy curriculum includes all 28 Arabic letters in look-alike families', () => {
  assert.equal(ALL_ARABIC_LETTERS.length, 28);
  assert.ok(LETTER_FAMILIES.length >= 10);
  const uniqueLetters = new Set(ALL_ARABIC_LETTERS.map((l) => l.letter));
  assert.equal(uniqueLetters.size, 28);
  for (const item of ALL_ARABIC_LETTERS) {
    assert.ok(item.anchorWord.length > 0, `Missing anchorWord for ${item.id}`);
    assert.ok(item.vowelized.length > 0, `Missing vowelized letter for ${item.id}`);
  }
});

test('2. Adult Literacy curriculum covers all 6 stages, street/phone signs, numerals, and Surah Al-Fatihah', () => {
  assert.equal(LITERACY_STAGES.length, 6);
  assert.equal(TASHKEEL_LESSONS.length, 3);
  assert.ok(STITCH_WORDS.length >= 5);
  assert.equal(MADD_GROUPS.length, 4);
  assert.ok(STREET_SIGNS.length >= 11);
  assert.equal(ARABIC_NUMERALS.length, 10);
  assert.ok(READING_SENTENCES.length >= 4);
  assert.equal(SURAH_AL_FATIHA.length, 7);

  const signWords = STREET_SIGNS.map((s) => s.word);
  for (const required of [
    'صَيْدَلِيَّة',
    'مُسْتَشْفَى',
    'دُخُول',
    'خُرُوج',
    'مَفْتُوح',
    'مُغْلَق',
    'مَمْنُوع',
    'فَاتُورَة',
    'اتِّصَال',
    'إِرْسَال',
    'إِلْغَاء',
  ]) {
    assert.ok(signWords.includes(required), `Missing required sign: ${required}`);
  }
});

test('3. Adult Literacy copy strictly avoids stigmatizing labels', () => {
  const serialized = JSON.stringify({
    LITERACY_COACH_LINES,
    LITERACY_STAGES,
    LETTER_FAMILIES,
    TASHKEEL_LESSONS,
    STITCH_WORDS,
    MADD_GROUPS,
    STREET_SIGNS,
    READING_SENTENCES,
  });
  assert.equal(serialized.includes('محو أمية'), false);
  assert.equal(serialized.includes('أمية'), false);
});

test('4. Literacy storage persists progress and deduplicates XP awards', () => {
  (globalThis as any).window.localStorage.clear();
  let state = createDefaultLiteracyProgress();

  const step1 = addUniqueProgressItem(state, 'practicedLetters', 'baa', 5);
  assert.equal(step1.awardedXp, 5);
  state = step1.nextState;

  const dup = addUniqueProgressItem(state, 'practicedLetters', 'baa', 5);
  assert.equal(dup.awardedXp, 0);

  const stageRes = markStageDone(state, 1, 30);
  assert.equal(stageRes.awardedXp, 30);
  assert.deepEqual(stageRes.nextState.completedStages, [1]);
  assert.equal(stageRes.nextState.totalXp, 35);

  saveLiteracyProgress(stageRes.nextState);
  assert.ok((globalThis as any).window.localStorage.getItem(LITERACY_STORAGE_KEY));

  const reloaded = loadLiteracyProgress();
  assert.deepEqual(reloaded.completedStages, [1]);
  assert.deepEqual(reloaded.practicedLetters, ['baa']);
  assert.equal(reloaded.totalXp, 35);
});

test('5. Unified TTS locale normalization preserves ar-SA for tashkeel and ar-EG for Egyptian coaching', () => {
  assert.equal(normalizeTtsLang('ar-SA', 'بَاب'), 'ar-SA');
  assert.equal(normalizeTtsLang('ar-EG', 'عاش يا بطل! كمّل'), 'ar-EG');
});
