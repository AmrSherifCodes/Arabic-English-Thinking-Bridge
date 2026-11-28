// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FEATURED_SURAH_NUMBERS,
  JUZ_AMMA_RANGE,
  JUZ_INDEX,
  QURAN_HIFZ_STORAGE_KEY,
  QURAN_RECITERS,
  QuranAyah,
  SURAH_INDEX,
  WIRD_LADDER_DAYS,
  advanceEchoShadowing,
  buildAyahAudioFallbackChain,
  buildAyahAudioUrls,
  buildAyahBridgeChain,
  buildEveryAyahUrl,
  chunkAyahs,
  clampFontScale,
  computeNextWirdSchedule,
  computeWordMask,
  createInitialHifzState,
  estimateAudioDownloadMb,
  fetchSurahWithCache,
  formatBytesMb,
  getDueWirdItems,
  getGlobalAyahNumber,
  getJuzAyahRange,
  getMostPlayedSurahs,
  getNextAyahPosition,
  getPinnedSurahs,
  getPrevAyahPosition,
  getReciterShortName,
  isValidReciterId,
  loadHifzState,
  normalizeArabicSearch,
  recordSurahPlay,
  recordWirdReview,
  resetVerseSearchCorpusCache,
  saveHifzState,
  searchQuranVersesOffline,
  searchSurahs,
  stripBismillahPrefix,
  toggleBookmark,
  togglePinnedSurah,
  tokenizeAyahWords,
} from './hifzEngine';
import {
  buildAyahFilePath,
  createEmptyDownloadIndex,
  getTotalDownloadedBytes,
  isJuzFullyDownloaded,
  isSurahFullyDownloaded,
  makeDownloadRecordKey,
} from './quranDownloadManager';
import { HIFZ_PSYCHOLOGY_TIPS, getTipOfTheDay } from './hifzPsychologyTips';
import { clearLocalLearningDataPreservingEntitlement } from '../../services/entitlementService';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

function makeSyntheticAyah(numberInSurah: number, textUthmani: string): QuranAyah {
  return {
    number: numberInSurah,
    numberInSurah,
    juz: 30,
    page: 600,
    textUthmani,
    audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.husary/${numberInSurah}.mp3`,
    audioFallbackUrl: null,
    tafsirMuyassar: `تفسير تجريبي رقم ${numberInSurah}`,
    translationEn: `Synthetic meaning ${numberInSurah}`,
    transliterationEn: `Kalimah ${numberInSurah}`,
  };
}

test('1. Method 1 — 4-Stage Progressive Word Fade-Out masking is deterministic and monotonic', () => {
  const words = tokenizeAyahWords('كلمة أولى ثانية ثالثة رابعة خامسة سادسة سابعة ثامنة عاشرة');
  assert.equal(words.length, 10);

  const stage0 = computeWordMask(words, 0, 42);
  assert.equal(stage0.filter((w) => w.isMaskedByStage).length, 0);

  const stage30A = computeWordMask(words, 30, 42);
  const stage30B = computeWordMask(words, 30, 42);
  assert.equal(stage30A.filter((w) => w.isMaskedByStage).length, 3);
  assert.deepEqual(
    stage30A.map((w) => w.isMaskedByStage),
    stage30B.map((w) => w.isMaskedByStage)
  );

  const stage70 = computeWordMask(words, 70, 42);
  assert.equal(stage70.filter((w) => w.isMaskedByStage).length, 7);

  // Monotonic superset: every word masked at 30% must also be masked at 70%
  for (let i = 0; i < words.length; i += 1) {
    if (stage30A[i].isMaskedByStage) {
      assert.equal(stage70[i].isMaskedByStage, true);
    }
  }

  const stage100 = computeWordMask(words, 100, 42);
  assert.equal(stage100.filter((w) => w.isHidden).length, 10);

  // 2-second tap-to-reveal override
  const revealed = new Set<number>([stage100[2].index]);
  const withPeek = computeWordMask(words, 100, 42, revealed);
  assert.equal(withPeek[2].isMaskedByStage, true);
  assert.equal(withPeek[2].temporarilyRevealed, true);
  assert.equal(withPeek[2].isHidden, false);

  // Empty edge case
  assert.deepEqual(computeWordMask([], 70, 42), []);
});

test('2. Method 2 — Ayah-Bridge Chain extracts tail-to-head word links across consecutive ayahs', () => {
  const ayahs = [
    makeSyntheticAyah(1, 'بداية أولى وسط نهاية_أولى ختام_أول'),
    makeSyntheticAyah(2, 'رأس_ثان كلمة_ثانية وسط_ثان نهاية_ثانية ختام_ثان'),
    makeSyntheticAyah(3, 'مفردة'),
  ];

  const links = buildAyahBridgeChain(ayahs, 2);
  assert.equal(links.length, 2);
  assert.equal(links[0].fromAyahNumber, 1);
  assert.equal(links[0].toAyahNumber, 2);
  assert.deepEqual(links[0].tailWords, ['نهاية_أولى', 'ختام_أول']);
  assert.deepEqual(links[0].headWords, ['رأس_ثان', 'كلمة_ثانية']);

  assert.equal(links[1].fromAyahNumber, 2);
  assert.equal(links[1].toAyahNumber, 3);
  assert.deepEqual(links[1].tailWords, ['نهاية_ثانية', 'ختام_ثان']);
  assert.deepEqual(links[1].headWords, ['مفردة']);

  assert.deepEqual(buildAyahBridgeChain([ayahs[0]], 2), []);
  assert.deepEqual(buildAyahBridgeChain([], 2), []);

  const chunks = chunkAyahs(ayahs, 3, 1);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].chunkKey, '1:1-3');
});

test('3. Method 3 — 3-3-3 Echo-Shadowing transitions respect 1x/3x/5x repeats and 0s/3s/5s gaps', () => {
  // Repeat 1 of 3 with 3s pause -> pauses then replays same ayah
  const step1 = advanceEchoShadowing(0, 0, 2, 3, 3);
  assert.deepEqual(step1, {
    action: 'pause_then_replay',
    nextAyahIndex: 0,
    nextRepeatIndex: 1,
    pauseMs: 3000,
  });

  // Final repeat of ayah 0 -> pauses 5s then advances to ayah 1
  const step2 = advanceEchoShadowing(0, 2, 2, 3, 5);
  assert.deepEqual(step2, {
    action: 'pause_then_next',
    nextAyahIndex: 1,
    nextRepeatIndex: 0,
    pauseMs: 5000,
  });

  // No pause gap (0s) -> immediate replay or next
  const stepNoGap = advanceEchoShadowing(0, 0, 2, 5, 0);
  assert.deepEqual(stepNoGap, {
    action: 'replay_same',
    nextAyahIndex: 0,
    nextRepeatIndex: 1,
    pauseMs: 0,
  });

  // Final repeat of final ayah -> complete
  const stepEnd = advanceEchoShadowing(1, 0, 2, 1, 3);
  assert.deepEqual(stepEnd, {
    action: 'complete',
    nextAyahIndex: 1,
    nextRepeatIndex: 0,
    pauseMs: 3000,
  });
});

test('4. Method 5 — Daily Wird SM-2 follows 1->3->7->21 day ladder and persists across reset', () => {
  assert.deepEqual(Array.from(WIRD_LADDER_DAYS), [1, 3, 7, 21]);

  let rep = 0;
  let interval = 1;
  let ease = 2.5;
  const intervals: number[] = [];

  for (let i = 0; i < 4; i += 1) {
    const res = computeNextWirdSchedule({ repetitions: rep, intervalDays: interval, easeFactor: ease }, 'good');
    intervals.push(res.nextIntervalDays);
    rep = res.nextRepetitions;
    interval = res.nextIntervalDays;
    ease = res.nextEaseFactor;
  }
  assert.deepEqual(intervals, [1, 3, 7, 21]);

  // Hard resets to 1 day
  const hardRes = computeNextWirdSchedule({ repetitions: 3, intervalDays: 21, easeFactor: 2.5 }, 'hard');
  assert.equal(hardRes.nextRepetitions, 0);
  assert.equal(hardRes.nextIntervalDays, 1);

  const storage = createMemoryStorage({
    'tb.progressionState': '{"xp":200}',
  });
  const now = Date.parse('2026-11-24T06:00:00.000Z');
  let state = createInitialHifzState();
  state = recordWirdReview(
    state,
    {
      chunkKey: '112:1-4',
      surahNumber: 112,
      surahNameAr: 'الإخلاص',
      surahNameEn: 'Al-Ikhlas',
      startAyah: 1,
      endAyah: 4,
      quality: 'good',
    },
    now
  );
  saveHifzState(state, storage);
  assert.notEqual(storage.getItem(QURAN_HIFZ_STORAGE_KEY), null);

  // Due check 2 days later
  const due = getDueWirdItems(loadHifzState(storage), now + 2 * 86_400_000);
  assert.equal(due.length, 1);
  assert.equal(due[0].chunkKey, '112:1-4');

  // Preserve tb.quranHifz.v1 when clearing local learning data
  clearLocalLearningDataPreservingEntitlement(storage);
  assert.equal(storage.getItem('tb.progressionState'), null);
  assert.notEqual(storage.getItem(QURAN_HIFZ_STORAGE_KEY), null);
});

test('5. 114-Surah index, Quick-Start curation, and Arabic/English search', () => {
  assert.equal(SURAH_INDEX.length, 114);
  const { featured, juzAmma } = getPinnedSurahs();
  assert.deepEqual(
    featured.map((s) => s.number),
    Array.from(FEATURED_SURAH_NUMBERS)
  );
  assert.equal(juzAmma[0].number, JUZ_AMMA_RANGE.start);
  assert.equal(juzAmma[juzAmma.length - 1].number, JUZ_AMMA_RANGE.end);
  assert.equal(juzAmma.length, 37);

  assert.equal(searchSurahs('الكهف').some((s) => s.number === 18), true);
  assert.equal(searchSurahs('mulk').some((s) => s.number === 67), true);
  assert.equal(searchSurahs('114').some((s) => s.number === 114), true);
});

test('6. Guardrails — 5 Psychological tips present, zero Web Speech TTS & zero monetization inside Sanctuary', () => {
  assert.equal(HIFZ_PSYCHOLOGY_TIPS.length, 5);
  assert.ok(getTipOfTheDay(0).titleAr.length > 0);

  const quranDir = path.resolve(process.cwd(), 'src/features/quran');
  const files = fs
    .readdirSync(quranDir)
    .filter((name) => (name.endsWith('.ts') || name.endsWith('.tsx')) && !name.endsWith('.test.ts'));

  for (const file of files) {
    const content = fs.readFileSync(path.join(quranDir, file), 'utf8');
    assert.equal(content.includes('speechSynthesis'), false, `${file} must never use browser TTS`);
    assert.equal(content.includes('TextToSpeech'), false, `${file} must never use Capacitor TTS`);
    assert.equal(content.includes('DualSpeedAudio'), false, `${file} must never use DualSpeedAudio`);
    assert.equal(content.includes('offlineTts'), false, `${file} must never use offlineTts`);
    assert.equal(content.includes('Bridge Coins'), false, `${file} must never include Bridge Coins`);
    assert.equal(content.includes('SupporterGate'), false, `${file} must never include paywalls`);
    assert.equal(content.includes('ProArcade'), false, `${file} must never include Pro locks`);
  }
});

test('7. Offline 114-Surah Mushaf bundle integrity (6,236 ayahs, Tafsir, Sahih EN & audio URLs)', () => {
  const quranDataDir = path.resolve(process.cwd(), 'public/data/quran');
  assert.ok(fs.existsSync(quranDataDir), 'public/data/quran directory must exist');

  let totalAyahs = 0;
  for (let s = 1; s <= 114; s += 1) {
    const filePath = path.join(quranDataDir, `${s}.json`);
    assert.ok(fs.existsSync(filePath), `Missing offline surah file ${s}.json`);
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
      number: number;
      ayahs: QuranAyah[];
    };
    assert.equal(parsed.number, s);
    assert.ok(Array.isArray(parsed.ayahs) && parsed.ayahs.length > 0, `Surah ${s} must have ayahs`);
    for (const a of parsed.ayahs) {
      assert.ok(a.textUthmani.trim().length > 0, `Surah ${s}:${a.numberInSurah} empty Uthmani text`);
      assert.ok(a.number >= 1 && a.number <= 6236, `Invalid global ayah number ${a.number}`);
      assert.ok(a.audioUrl && a.audioUrl.startsWith('https://cdn.islamic.network/'));
    }
    totalAyahs += parsed.ayahs.length;
  }
  assert.equal(totalAyahs, 6236);
});

test('8. Reciter audio URL builder (3 verified reciters), bookmarks persistence, and 4-layer offline fetch fallback', async () => {
  assert.equal(QURAN_RECITERS.length, 3);
  assert.deepEqual(
    QURAN_RECITERS.map((r) => r.id),
    ['ar.husary', 'ar.minshawi', 'ar.alafasy']
  );
  assert.equal(isValidReciterId('ar.abdulbasitmurattal'), false);
  for (const reciter of QURAN_RECITERS) {
    const urls = buildAyahAudioUrls(1, reciter.id);
    assert.equal(urls.primary, `https://cdn.islamic.network/quran/audio/128/${reciter.id}/1.mp3`);
    assert.equal(urls.fallback, `https://cdn.islamic.network/quran/audio/64/${reciter.id}/1.mp3`);
  }
  assert.deepEqual(buildAyahAudioUrls(0, 'ar.husary'), { primary: null, fallback: null });

  const storage = createMemoryStorage();
  let state = createInitialHifzState();
  const res1 = toggleBookmark(state, {
    surahNumber: 18,
    ayahNumber: 10,
    surahNameAr: 'الكهف',
    surahNameEn: 'Al-Kahf',
    textUthmani: 'إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ',
  });
  assert.equal(res1.added, true);
  state = res1.nextState;
  saveHifzState(state, storage);
  const reloaded = loadHifzState(storage);
  assert.ok(reloaded.bookmarks['18:10']);

  const res2 = toggleBookmark(reloaded, {
    surahNumber: 18,
    ayahNumber: 10,
    surahNameAr: 'الكهف',
    surahNameEn: 'Al-Kahf',
    textUthmani: 'إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ',
  });
  assert.equal(res2.added, false);
  assert.equal(res2.nextState.bookmarks['18:10'], undefined);

  // Verify bundled local JSON layer resolves even when remote endpoints fail
  const surah1Raw = fs.readFileSync(path.resolve(process.cwd(), 'public/data/quran/1.json'), 'utf8');
  const fetched = await fetchSurahWithCache(1, {
    forceRefresh: true,
    apiBaseUrl: 'https://invalid.example',
    fetchImpl: (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('data/quran/1.json')) {
        return new Response(surah1Raw, { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      throw new Error('OFFLINE');
    }) as typeof fetch,
  });
  assert.equal(fetched.data.number, 1);
  assert.equal(fetched.data.ayahs.length, 7);
});

test('9. Foolproof audio fallback chain (EveryAyah + Islamic Network), fontScale clamping, and lastAyahNumber resume', () => {
  assert.equal(
    buildEveryAyahUrl(1, 1, 'ar.husary'),
    'https://everyayah.com/data/Husary_128kbps/001001.mp3'
  );
  assert.equal(
    buildEveryAyahUrl(114, 6, 'ar.alafasy'),
    'https://everyayah.com/data/Alafasy_128kbps/114006.mp3'
  );
  assert.equal(buildEveryAyahUrl(0, 1, 'ar.husary'), null);
  assert.equal(buildEveryAyahUrl(115, 1, 'ar.husary'), null);

  const chain = buildAyahAudioFallbackChain(1, makeSyntheticAyah(1, 'بِسْمِ اللَّهِ'), 'ar.husary');
  assert.ok(chain.length >= 3, 'Expected at least 3 independent audio mirrors');
  assert.ok(chain[0].startsWith('https://cdn.islamic.network/quran/audio/128/'));
  assert.ok(chain.some((u) => u.startsWith('https://everyayah.com/data/Husary_128kbps/001001.mp3')));
  assert.ok(chain.some((u) => u.startsWith('https://cdn.islamic.network/quran/audio/64/')));

  assert.equal(clampFontScale(0.5), 1.0);
  assert.equal(clampFontScale(1.5), 1.5);
  assert.equal(clampFontScale(3.2), 1.8);
  assert.equal(clampFontScale(Number.NaN), 1.0);

  const storage = createMemoryStorage();
  const state = createInitialHifzState();
  saveHifzState({ ...state, lastSurahNumber: 2, lastAyahNumber: 45, fontScale: 1.5 }, storage);
  const reloaded = loadHifzState(storage);
  assert.equal(reloaded.lastSurahNumber, 2);
  assert.equal(reloaded.lastAyahNumber, 45);
  assert.equal(reloaded.fontScale, 1.5);
  assert.equal(reloaded.mushafTheme, 'dark');
});

test('10. 30 Juz index, Bismillah prefix stripping, and diacritic-insensitive offline verse search', async () => {
  assert.equal(JUZ_INDEX.length, 30);
  assert.equal(JUZ_INDEX[0].startSurah, 1);
  assert.equal(JUZ_INDEX[28].startSurah, 67);
  assert.equal(JUZ_INDEX[29].startSurah, 78);

  const qalamRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/data/quran/68.json'), 'utf8')
  ) as { ayahs: QuranAyah[] };
  const stripped = stripBismillahPrefix(68, 1, qalamRaw.ayahs[0].textUthmani);
  assert.equal(stripped.startsWith('بِسْمِ'), false);
  assert.equal(normalizeArabicSearch(stripped).includes('ن والقلم'), true);

  // Al-Fatihah Ayah 1 keeps Bismillah intact
  const fatihahRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/data/quran/1.json'), 'utf8')
  ) as { ayahs: QuranAyah[] };
  assert.equal(
    stripBismillahPrefix(1, 1, fatihahRaw.ayahs[0].textUthmani),
    fatihahRaw.ayahs[0].textUthmani
  );

  resetVerseSearchCorpusCache();
  const quranDataDir = path.resolve(process.cwd(), 'public/data/quran');
  const localFetch = (async (input: RequestInfo | URL) => {
    const match = String(input).match(/(\d+)\.json$/);
    if (match) {
      const content = fs.readFileSync(path.join(quranDataDir, `${match[1]}.json`), 'utf8');
      return new Response(content, { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response('', { status: 404 });
  }) as typeof fetch;

  const qalamHits = await searchQuranVersesOffline('ن والقلم', { fetchImpl: localFetch });
  assert.equal(qalamHits.some((h) => h.surahNumber === 68 && h.ayahNumber === 1), true);

  const hamdHits = await searchQuranVersesOffline('الحمد لله', { fetchImpl: localFetch });
  assert.equal(hamdHits.some((h) => h.surahNumber === 1 && h.ayahNumber === 2), true);

  // Legacy removed reciter falls back safely to ar.husary
  const legacyStorage = createMemoryStorage({
    [QURAN_HIFZ_STORAGE_KEY]: JSON.stringify({ reciterId: 'ar.abdulbasitmurattal' }),
  });
  assert.equal(loadHifzState(legacyStorage).reciterId, 'ar.husary');
});

test('11. Continuous Quran traversal, 64/128 kbps quality, Juz ranges, Library pinning & Download index', () => {
  // Default bitrate is 64 kbps for Egyptian mobile data savings
  const initial = createInitialHifzState();
  assert.equal(initial.audioBitrate, 64);

  const urls64 = buildAyahAudioUrls(1, 'ar.husary', 64);
  assert.equal(urls64.primary, 'https://cdn.islamic.network/quran/audio/64/ar.husary/1.mp3');
  assert.equal(urls64.fallback, 'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3');

  // Global Ayah numbering & continuous cross-Surah auto-play (Surah N -> N+1 -> 114)
  assert.equal(getGlobalAyahNumber(1, 1), 1);
  assert.equal(getGlobalAyahNumber(2, 1), 8);
  assert.equal(getGlobalAyahNumber(114, 6), 6236);
  assert.deepEqual(getNextAyahPosition(1, 7), { surahNumber: 2, ayahNumber: 1, crossedSurah: true });
  assert.deepEqual(getNextAyahPosition(113, 5), { surahNumber: 114, ayahNumber: 1, crossedSurah: true });
  assert.equal(getNextAyahPosition(114, 6), null);
  assert.deepEqual(getPrevAyahPosition(2, 1), { surahNumber: 1, ayahNumber: 7, crossedSurah: true });
  assert.equal(getPrevAyahPosition(1, 1), null);

  // All 30 Juzs sum cleanly to 6,236 Ayahs
  let totalJuzAyahs = 0;
  for (let j = 1; j <= 30; j += 1) {
    totalJuzAyahs += getJuzAyahRange(j).length;
  }
  assert.equal(totalJuzAyahs, 6236);

  // MB estimation & formatting
  assert.ok(estimateAudioDownloadMb(110, 64) < estimateAudioDownloadMb(110, 128));
  assert.equal(formatBytesMb(1024 * 1024 * 5), '5.0 MB');
  assert.equal(getReciterShortName('ar.husary', true), 'محمود خليل الحصري');

  // Personal Library pinning & Most Played tracking
  let libState = createInitialHifzState();
  const pinned1 = togglePinnedSurah(libState, 18);
  assert.equal(pinned1.pinned, true);
  libState = pinned1.nextState;
  libState = recordSurahPlay(libState, 18);
  libState = recordSurahPlay(libState, 18);
  libState = recordSurahPlay(libState, 67);
  const top = getMostPlayedSurahs(libState, 5);
  assert.equal(top[0].surah.number, 18);
  assert.equal(top[0].count, 2);
  assert.equal(top[1].surah.number, 67);

  // Download path & index helpers
  assert.equal(buildAyahFilePath('ar.husary', 64, 18, 10), 'quran/ar.husary/64/18/10.mp3');
  const idx = createEmptyDownloadIndex();
  idx.records[makeDownloadRecordKey('ar.husary', 64, 112)] = {
    sheikhId: 'ar.husary',
    bitrate: 64,
    surahNumber: 112,
    ayahNumbers: [1, 2, 3, 4],
    totalBytes: 220_000,
    complete: true,
    updatedAt: Date.now(),
  };
  assert.equal(isSurahFullyDownloaded(idx, 'ar.husary', 64, 112), true);
  assert.equal(isSurahFullyDownloaded(idx, 'ar.husary', 128, 112), false);
  assert.equal(isJuzFullyDownloaded(idx, 'ar.husary', 64, 30), false);
  assert.equal(getTotalDownloadedBytes(idx), 220_000);
});
