// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RABT_WINDOW_DAYS,
  WAQF_MARKS,
  addPageToNewHifz,
  advanceMuqriStep,
  analyzeAyahTokens,
  computeMuqriChainGapSec,
  computeMuqriSilentGapSec,
  createInitialHifzBuckets,
  estimateSheikhDurationSec,
  extractMutashabihatDiff,
  getMutashabihatForAyah,
  getWaqfMarkInfo,
  isStandaloneWaqfToken,
  loadHifzBuckets,
  markBucketEntryReviewed,
  promoteNewToRabt,
  promoteRabtToMurajaah,
  resolveSheikhDurationSec,
  saveHifzBuckets,
  syncHifzBucketsByAge,
} from './quranRulesEngine';

test('Muqri duration fallback and silent gap formulas obey exact clamps', () => {
  // Very short ayah clamps to 4s
  assert.equal(estimateSheikhDurationSec('يس'), 4);
  // 10 words => 10 * 0.85 + 1.5 = 10s
  const tenWords = Array.from({ length: 10 }, () => 'كلمة').join(' ');
  assert.equal(estimateSheikhDurationSec(tenWords), 10);
  // Very long ayah clamps to 30s
  const fiftyWords = Array.from({ length: 50 }, () => 'كلمة').join(' ');
  assert.equal(estimateSheikhDurationSec(fiftyWords), 30);

  // Loaded audio duration overrides fallback when valid
  assert.equal(resolveSheikhDurationSec(7.4, 'يس'), 7.4);
  assert.equal(resolveSheikhDurationSec(Number.NaN, tenWords), 10);

  // Silent gap: clamp(T_sheikh * 1.25 + 1.5, 4, 35)
  assert.equal(computeMuqriSilentGapSec(10, 1.25), 14);
  assert.equal(computeMuqriSilentGapSec(1, 1.0), 4);
  assert.equal(computeMuqriSilentGapSec(40, 1.5), 35);

  // Combined chain gap: (T1 + T2) * 1.25
  assert.equal(computeMuqriChainGapSec(8, 12, 1.25), 25);
});

test('Muqri state machine runs 2-Play -> Silent Gap -> 3rd Confirm and Auto-Chaining', () => {
  // Ayah 1 (index 0): play1 -> play2 -> silent_gap -> play3 -> Ayah 2 play1 (even with autoChain ON, since no prev ayah)
  const s1 = advanceMuqriStep({
    phase: 'play1',
    ayahIndex: 0,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 8,
  });
  assert.equal(s1.nextPhase, 'play2');
  assert.equal(s1.playAyahIndex, 0);

  const s2 = advanceMuqriStep({
    phase: 'play2',
    ayahIndex: 0,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 8,
  });
  assert.equal(s2.nextPhase, 'silent_gap');
  assert.equal(s2.playAyahIndex, null);
  assert.equal(s2.gapSeconds, 12); // round(8 * 1.25 + 1.5) = 12

  const s3 = advanceMuqriStep({
    phase: 'silent_gap',
    ayahIndex: 0,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 8,
  });
  assert.equal(s3.nextPhase, 'play3');
  assert.equal(s3.playAyahIndex, 0);

  const s4 = advanceMuqriStep({
    phase: 'play3',
    ayahIndex: 0,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 8,
  });
  assert.equal(s4.nextPhase, 'play1');
  assert.equal(s4.nextAyahIndex, 1);

  // After Ayah 2 (index 1) finishes play3 with autoChain ON: chains Ayah 1 + Ayah 2 + combined silent gap -> Ayah 3
  const c1 = advanceMuqriStep({
    phase: 'play3',
    ayahIndex: 1,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 12,
    tPrevSec: 8,
  });
  assert.equal(c1.nextPhase, 'chain_play_prev');
  assert.equal(c1.playAyahIndex, 0);

  const c2 = advanceMuqriStep({
    phase: 'chain_play_prev',
    ayahIndex: 1,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 12,
    tPrevSec: 8,
  });
  assert.equal(c2.nextPhase, 'chain_play_curr');
  assert.equal(c2.playAyahIndex, 1);

  const c3 = advanceMuqriStep({
    phase: 'chain_play_curr',
    ayahIndex: 1,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 12,
    tPrevSec: 8,
  });
  assert.equal(c3.nextPhase, 'chain_silent_gap');
  assert.equal(c3.gapSeconds, 25); // (8 + 12) * 1.25

  const c4 = advanceMuqriStep({
    phase: 'chain_silent_gap',
    ayahIndex: 1,
    totalAyahs: 3,
    autoChain: true,
    paceMultiplier: 1.25,
    tCurrSec: 12,
    tPrevSec: 8,
  });
  assert.equal(c4.nextPhase, 'play1');
  assert.equal(c4.nextAyahIndex, 2);
});

test('Deterministic Unicode Waqf detector recognizes all 6 Quranic pause marks', () => {
  const codepoints = ['\u06D6', '\u06D7', '\u06D8', '\u06D9', '\u06DA', '\u06DB'] as const;
  for (const cp of codepoints) {
    assert.equal(isStandaloneWaqfToken(cp), true);
    const info = getWaqfMarkInfo(cp);
    assert.ok(info, `Expected Waqf info for ${cp}`);
    assert.equal(info.char, cp);
    assert.ok(info.tipAr.length > 5);
    assert.equal(WAQF_MARKS[cp].symbolAr, info.symbolAr);
  }
  assert.equal(getWaqfMarkInfo('ا'), null);
});

test('Deterministic Uthmani Tajweed analyzer detects Qalqalah, Noon Sakinah/Tanween, and Madd 4-6 without altering text', () => {
  // Al-Ikhlas 3: Qalqalah on يَلِدْ and يُولَدْ
  const ikhlas3 = 'لَمْ يَلِدْ وَلَمْ يُولَدْ';
  const t3 = analyzeAyahTokens(ikhlas3);
  assert.equal(t3.map((t) => t.word).join(' '), ikhlas3);
  assert.equal(t3[1].rule, 'qalqalah');
  assert.equal(t3[3].rule, 'qalqalah');

  // Al-Ikhlas 4: Idgham on يَكُن لَّهُۥ and Izhar on كُفُوًا أَحَدٌۢ
  const ikhlas4 = 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ';
  const t4 = analyzeAyahTokens(ikhlas4);
  assert.equal(t4.map((t) => t.word).join(' '), ikhlas4);
  assert.equal(t4[1].rule, 'noon_idgham');
  assert.equal(t4[3].rule, 'noon_izhar');

  // Al-Baqarah 5: Madd 4-6 on أُو۟لَٰٓئِكَ and standalone Waqf mark ۖ
  const baqarah5 = 'أُو۟لَٰٓئِكَ عَلَىٰ هُدًۭى مِّن رَّبِّهِمْ ۖ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ';
  const t5 = analyzeAyahTokens(baqarah5);
  assert.equal(t5.map((t) => t.word).join(' '), baqarah5);
  assert.equal(t5[0].rule, 'madd_long');
  assert.equal(t5[3].rule, 'noon_idgham'); // مِّن before رَّبِّهِمْ
  assert.equal(t5[5].waqf?.char, '\u06D6');
});

test('Mutashabihat Guardian returns curated pairs and deterministic word diff', () => {
  const falaq = getMutashabihatForAyah(113, 1);
  assert.ok(falaq.length >= 1);
  assert.equal(falaq[0].ayahB.surah, 114);

  const diff = extractMutashabihatDiff(
    'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ',
    'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ'
  );
  assert.deepEqual(diff.onlyInA, ['ٱلْفَلَقِ']);
  assert.deepEqual(diff.onlyInB, ['ٱلنَّاسِ']);
});

test('3-Bucket Hifz Revision Tracker persists and rotates 5-day Rabt into Murajaah', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  } as unknown as Storage;

  const day0 = 1_700_000_000_000;
  let state = createInitialHifzBuckets();
  state = addPageToNewHifz(
    state,
    {
      surahNumber: 78,
      surahNameAr: 'النبأ',
      surahNameEn: 'An-Naba',
      pageNumber: 582,
      startAyah: 1,
      endAyah: 30,
    },
    day0
  );
  assert.equal(state.newHifz.length, 1);

  const id = state.newHifz[0].id;
  state = promoteNewToRabt(state, id, day0);
  assert.equal(state.newHifz.length, 0);
  assert.equal(state.rabt.length, 1);

  // After 6 days (> RABT_WINDOW_DAYS), Rabt entry auto-graduates to Murajaah
  const day6 = day0 + (RABT_WINDOW_DAYS + 1) * 86_400_000;
  state = syncHifzBucketsByAge(state, day6);
  assert.equal(state.rabt.length, 0);
  assert.equal(state.murajaah.length, 1);

  state = markBucketEntryReviewed(state, 'murajaah', id, day6 + 1000);
  assert.equal(state.murajaah[0].lastReviewedAt, day6 + 1000);

  // Also test manual promoteRabtToMurajaah + storage round-trip
  state = addPageToNewHifz(
    state,
    {
      surahNumber: 112,
      surahNameAr: 'الإخلاص',
      surahNameEn: 'Al-Ikhlas',
      pageNumber: 604,
      startAyah: 1,
      endAyah: 4,
    },
    day6
  );
  const id2 = state.newHifz[0].id;
  state = promoteNewToRabt(state, id2, day6);
  state = promoteRabtToMurajaah(state, id2, day6);
  saveHifzBuckets(state, mockStorage);

  const reloaded = loadHifzBuckets(mockStorage);
  assert.equal(reloaded.murajaah.length, 2);
});
