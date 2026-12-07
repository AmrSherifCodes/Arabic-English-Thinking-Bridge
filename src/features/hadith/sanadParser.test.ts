// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  normalizeArabicForHadithSearch,
  parseHadithSanadAndMatn,
} from './sanadParser';
import { BUKHARI_BOOKS, getBukhariBookMeta } from './bukhariBooks';
import {
  BukhariHadith,
  HADITH_LIBRARY_STORAGE_KEY,
  createInitialHadithLibraryState,
  getHadithOfTheDay,
  loadHadithLibraryState,
  parseBukhariPayload,
  recordHadithRead,
  saveHadithLibraryState,
  searchBukhariHadiths,
  toggleHadithBookmark,
} from './bukhariStore';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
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

const BUKHARI_HADITH_1 =
  'حَدَّثَنَا الْحُمَيْدِيُّ عَبْدُ اللَّهِ بْنُ الزُّبَيْرِ ، قَالَ : حَدَّثَنَا سُفْيَانُ ، قَالَ : حَدَّثَنَا يَحْيَى بْنُ سَعِيدٍ الْأَنْصَارِيُّ ، قَالَ : أَخْبَرَنِي مُحَمَّدُ بْنُ إِبْرَاهِيمَ التَّيْمِيُّ ، أَنَّهُ سَمِعَ عَلْقَمَةَ بْنَ وَقَّاصٍ اللَّيْثِيَّ ، يَقُولُ : سَمِعْتُ عُمَرَ بْنَ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ عَلَى الْمِنْبَرِ، قَالَ : سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، يَقُولُ : " إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا، فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ';

const BUKHARI_AN_NABI =
  'حَدَّثَنَا آدَمُ، قَالَ حَدَّثَنَا شُعْبَةُ، عَنْ قَتَادَةَ، عَنْ أَنَسٍ، عَنِ النَّبِيِّ صلى الله عليه وسلم قَالَ " لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ "';

const BUKHARI_NO_ANCHOR =
  'قَالَ ابْنُ شِهَابٍ وَأَخْبَرَنِي عُرْوَةُ أَنَّ عَائِشَةَ زَوْجَ النَّبِيِّ قَالَتْ كَانَ أَوَّلُ مَا بُدِئَ بِهِ الرُّؤْيَا الصَّالِحَةُ.';

test('1. Deterministic Sanad/Matn parser splits Bukhari #1 without altering verbatim text', () => {
  const parsed = parseHadithSanadAndMatn(BUKHARI_HADITH_1);

  assert.equal(parsed.originalText, BUKHARI_HADITH_1);
  assert.equal(parsed.hasSplit, true);
  assert.equal(parsed.anchorMatched, 'سمعت رسول الله');
  assert.ok(parsed.matnText.startsWith('سَمِعْتُ رَسُولَ اللَّهِ'));
  assert.ok(parsed.matnText.includes('إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ'));
  assert.ok(BUKHARI_HADITH_1.includes(parsed.sanadText));
  assert.ok(BUKHARI_HADITH_1.includes(parsed.matnText));

  // Narrator chain extracted from Imam al-Bukhari's teacher up to Umar ibn al-Khattab
  assert.ok(parsed.narrators.length >= 4);
  assert.ok(
    normalizeArabicForHadithSearch(parsed.narrators[0].narrator).includes('الحميدي')
  );
  const lastNode = parsed.narrators[parsed.narrators.length - 1];
  assert.equal(lastNode.isCompanion, true);
  assert.ok(
    parsed.companion &&
      normalizeArabicForHadithSearch(parsed.companion).includes('عمر بن الخطاب')
  );
});

test('2. Parser handles "عن النبي" and falls back cleanly when no standard anchor exists', () => {
  const splitRes = parseHadithSanadAndMatn(BUKHARI_AN_NABI);
  assert.equal(splitRes.hasSplit, true);
  assert.equal(splitRes.anchorMatched, 'عن النبي');
  assert.ok(splitRes.matnText.includes('لاَ يُؤْمِنُ أَحَدُكُمْ'));
  assert.ok(
    splitRes.companion && normalizeArabicForHadithSearch(splitRes.companion).includes('انس')
  );

  const unsplitRes = parseHadithSanadAndMatn(BUKHARI_NO_ANCHOR);
  assert.equal(unsplitRes.hasSplit, false);
  assert.equal(unsplitRes.sanadText, '');
  assert.equal(unsplitRes.matnText, BUKHARI_NO_ANCHOR);
  assert.equal(unsplitRes.originalText, BUKHARI_NO_ANCHOR);
  assert.deepEqual(unsplitRes.narrators, []);
});

test('3. 97-Book index integrity and payload parsing', () => {
  assert.equal(BUKHARI_BOOKS.length, 97);
  for (let i = 1; i <= 97; i += 1) {
    const meta = getBukhariBookMeta(i);
    assert.ok(meta, `Missing Bukhari book ${i}`);
    assert.equal(meta.bookNumber, i);
    assert.ok(meta.nameAr.length > 0);
    assert.ok(meta.nameEn.length > 0);
  }
  assert.equal(BUKHARI_BOOKS[0].firstHadith, 1);
  assert.equal(BUKHARI_BOOKS[96].lastHadith, 7563);

  const rawPayload = JSON.stringify({
    hadiths: [
      { hadithnumber: 1, arabicnumber: 1, text: BUKHARI_HADITH_1, reference: { book: 1, hadith: 1 } },
      { hadithnumber: 13, arabicnumber: 13, text: BUKHARI_AN_NABI, reference: { book: 2, hadith: 6 } },
      { hadithnumber: 0, text: '', reference: { book: 0, hadith: 0 } },
    ],
  });
  const parsedList = parseBukhariPayload(rawPayload);
  assert.equal(parsedList.length, 2);
  assert.equal(parsedList[0].hadithNumber, 1);
  assert.equal(parsedList[1].bookNumber, 2);
});

test('4. Instant diacritic-insensitive search, exact number lookup, bookmarks & resume state', () => {
  const sampleHadiths: BukhariHadith[] = [
    {
      hadithNumber: 1,
      arabicNumber: 1,
      bookNumber: 1,
      hadithInBook: 1,
      textAr: BUKHARI_HADITH_1,
    },
    {
      hadithNumber: 13,
      arabicNumber: 13,
      bookNumber: 2,
      hadithInBook: 6,
      textAr: BUKHARI_AN_NABI,
    },
  ];
  const enMap = new Map<number, string>([
    [1, 'The reward of deeds depends upon the intentions'],
    [13, 'None of you will have faith till he wishes for his brother what he likes for himself'],
  ]);

  // Diacritic-insensitive Arabic keyword search
  const niyyatHits = searchBukhariHadiths(sampleHadiths, 'انما الاعمال بالنيات', enMap);
  assert.equal(niyyatHits.length, 1);
  assert.equal(niyyatHits[0].hadithNumber, 1);

  // Narrator search
  const narratorHits = searchBukhariHadiths(sampleHadiths, 'الحميدي', enMap);
  assert.equal(narratorHits.length, 1);
  assert.equal(narratorHits[0].hadithNumber, 1);

  // Exact hadith number lookup (#13 and Arabic-Indic ١)
  assert.equal(searchBukhariHadiths(sampleHadiths, '#13', enMap)[0]?.hadithNumber, 13);
  assert.equal(searchBukhariHadiths(sampleHadiths, '١', enMap)[0]?.hadithNumber, 1);

  // English search
  assert.equal(searchBukhariHadiths(sampleHadiths, 'intentions', enMap)[0]?.hadithNumber, 1);

  // Hadith of the day is deterministic for a given date
  const d = new Date('2026-11-28T10:00:00Z');
  assert.equal(getHadithOfTheDay(sampleHadiths, d)?.hadithNumber, getHadithOfTheDay(sampleHadiths, d)?.hadithNumber);

  // Bookmarks & last-read persistence
  const storage = createMemoryStorage();
  let state = createInitialHadithLibraryState();
  const toggled = toggleHadithBookmark(state, {
    hadithNumber: 1,
    bookNumber: 1,
    companion: 'عُمَرَ بْنَ الْخَطَّابِ',
    snippet: 'إنما الأعمال بالنيات',
  });
  assert.equal(toggled.added, true);
  state = recordHadithRead(toggled.nextState, 1, 1);
  saveHadithLibraryState(state, storage);

  assert.notEqual(storage.getItem(HADITH_LIBRARY_STORAGE_KEY), null);
  const reloaded = loadHadithLibraryState(storage);
  assert.ok(reloaded.bookmarks[1]);
  assert.equal(reloaded.lastRead?.bookNumber, 1);
  assert.equal(reloaded.lastRead?.hadithNumber, 1);
  assert.deepEqual(reloaded.readHadithsByBook[1], [1]);
});

test('5. CSP whitelists jsDelivr in vercel.json and index.html with zero inline scripts', () => {
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  assert.equal(vercelJson.includes('https://cdn.jsdelivr.net'), true);
  assert.equal(indexHtml.includes('https://cdn.jsdelivr.net'), true);
  assert.match(vercelJson, /script-src 'self'(?: 'wasm-unsafe-eval')?;/);
  assert.match(indexHtml, /script-src 'self'(?: 'wasm-unsafe-eval')?;/);
});
