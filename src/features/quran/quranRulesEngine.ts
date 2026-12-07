// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * 100% Deterministic, Zero-AI Quran Hifz & Rules Engine.
 * - Hardcoded "2-Play -> Silent Gap -> 3rd Confirm" Muqri loop (+ Auto-Chaining)
 * - Deterministic Unicode Waqf (Pause Marks) detector & plain Egyptian Arabic explainer
 * - Deterministic Uthmani Unicode Tajweed word classifier (4 essential rules)
 * - Curated local Mutashabihat Guardian + deterministic word-diff helper
 * - 3-Bucket Hifz Revision Tracker (الحفظ الجديد / الربط / المراجعة) in localStorage
 *
 * CRITICAL RULE: Never alter, strip, or modify any Quranic Arabic text, tashkeel,
 * or verse numbers. All functions are pure read-only analyzers or state transitions.
 */

export type MuqriPaceMultiplier = 1.0 | 1.25 | 1.5;

export type MuqriPhase =
  | 'idle'
  | 'play1'
  | 'play2'
  | 'silent_gap'
  | 'play3'
  | 'chain_play_prev'
  | 'chain_play_curr'
  | 'chain_silent_gap';

export interface MuqriLoopState {
  active: boolean;
  phase: MuqriPhase;
  ayahIndex: number; // 0-based index in current Surah ayahs array
  paceMultiplier: MuqriPaceMultiplier;
  autoChain: boolean;
  /** Recorded actual audio duration (seconds) per ayah numberInSurah */
  durationsSec: Record<number, number>;
}

export interface MuqriTransitionResult {
  nextPhase: MuqriPhase;
  nextAyahIndex: number;
  /** Which ayahIndex to play audio for, or null during silent_gap / idle */
  playAyahIndex: number | null;
  /** Duration in seconds for silent_gap or chain_silent_gap, or 0 for audio phases */
  gapSeconds: number;
  completedSurah: boolean;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Fallback duration T_sheikh when audio metadata isn't loaded yet:
 * clamp(wordCount * 0.85 + 1.5, 4, 30) seconds.
 */
export function estimateSheikhDurationSec(textUthmani: string): number {
  const words = textUthmani
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !isStandaloneWaqfToken(w));
  const raw = words.length * 0.85 + 1.5;
  return Math.round(clampNumber(raw, 4, 30) * 10) / 10;
}

/**
 * Resolves T_sheikh from loaded audio duration if valid (> 0.5s), otherwise deterministic word fallback.
 */
export function resolveSheikhDurationSec(
  loadedAudioDurationSec: number | null | undefined,
  textUthmani: string
): number {
  if (
    typeof loadedAudioDurationSec === 'number' &&
    Number.isFinite(loadedAudioDurationSec) &&
    loadedAudioDurationSec >= 0.5
  ) {
    return Math.round(clampNumber(loadedAudioDurationSec, 1, 180) * 10) / 10;
  }
  return estimateSheikhDurationSec(textUthmani);
}

/**
 * Silent Recitation Gap per Ayah:
 * T_pause = clamp(T_sheikh * paceMultiplier + 1.5, 4, 35) seconds (default paceMultiplier = 1.25).
 */
export function computeMuqriSilentGapSec(
  tSheikhSec: number,
  paceMultiplier: MuqriPaceMultiplier = 1.25
): number {
  const safeT = clampNumber(tSheikhSec, 1, 120);
  const raw = safeT * paceMultiplier + 1.5;
  return Math.round(clampNumber(raw, 4, 35));
}

/**
 * Combined Silent Gap for Auto-Chaining (Ayah K-1 + Ayah K together):
 * (T_1 + T_2) * paceMultiplier (default 1.25), clamped to [6, 70] seconds.
 */
export function computeMuqriChainGapSec(
  tPrevSec: number,
  tCurrSec: number,
  paceMultiplier: MuqriPaceMultiplier = 1.25
): number {
  const sum = clampNumber(tPrevSec, 1, 120) + clampNumber(tCurrSec, 1, 120);
  return Math.round(clampNumber(sum * paceMultiplier, 6, 70));
}

/**
 * Pure deterministic state machine for the Muqri Loop:
 * Play 1 -> Play 2 -> Silent Gap -> Play 3 -> (optional Chain Prev + Curr + Chain Gap) -> Next Ayah Play 1.
 */
export function advanceMuqriStep(params: {
  phase: MuqriPhase;
  ayahIndex: number;
  totalAyahs: number;
  autoChain: boolean;
  paceMultiplier: MuqriPaceMultiplier;
  tCurrSec: number;
  tPrevSec?: number;
}): MuqriTransitionResult {
  const { phase, ayahIndex, totalAyahs, autoChain, paceMultiplier, tCurrSec, tPrevSec } = params;

  if (totalAyahs <= 0 || ayahIndex < 0 || ayahIndex >= totalAyahs) {
    return {
      nextPhase: 'idle',
      nextAyahIndex: 0,
      playAyahIndex: null,
      gapSeconds: 0,
      completedSurah: true,
    };
  }

  switch (phase) {
    case 'idle':
      return {
        nextPhase: 'play1',
        nextAyahIndex: ayahIndex,
        playAyahIndex: ayahIndex,
        gapSeconds: 0,
        completedSurah: false,
      };

    case 'play1':
      return {
        nextPhase: 'play2',
        nextAyahIndex: ayahIndex,
        playAyahIndex: ayahIndex,
        gapSeconds: 0,
        completedSurah: false,
      };

    case 'play2':
      return {
        nextPhase: 'silent_gap',
        nextAyahIndex: ayahIndex,
        playAyahIndex: null,
        gapSeconds: computeMuqriSilentGapSec(tCurrSec, paceMultiplier),
        completedSurah: false,
      };

    case 'silent_gap':
      return {
        nextPhase: 'play3',
        nextAyahIndex: ayahIndex,
        playAyahIndex: ayahIndex,
        gapSeconds: 0,
        completedSurah: false,
      };

    case 'play3':
      // If auto-chaining is enabled and we have a previous ayah (ayahIndex >= 1),
      // chain (prev + curr) before moving to ayahIndex + 1.
      if (autoChain && ayahIndex >= 1) {
        return {
          nextPhase: 'chain_play_prev',
          nextAyahIndex: ayahIndex,
          playAyahIndex: ayahIndex - 1,
          gapSeconds: 0,
          completedSurah: false,
        };
      }
      if (ayahIndex + 1 < totalAyahs) {
        return {
          nextPhase: 'play1',
          nextAyahIndex: ayahIndex + 1,
          playAyahIndex: ayahIndex + 1,
          gapSeconds: 0,
          completedSurah: false,
        };
      }
      return {
        nextPhase: 'idle',
        nextAyahIndex: ayahIndex,
        playAyahIndex: null,
        gapSeconds: 0,
        completedSurah: true,
      };

    case 'chain_play_prev':
      return {
        nextPhase: 'chain_play_curr',
        nextAyahIndex: ayahIndex,
        playAyahIndex: ayahIndex,
        gapSeconds: 0,
        completedSurah: false,
      };

    case 'chain_play_curr':
      return {
        nextPhase: 'chain_silent_gap',
        nextAyahIndex: ayahIndex,
        playAyahIndex: null,
        gapSeconds: computeMuqriChainGapSec(tPrevSec ?? tCurrSec, tCurrSec, paceMultiplier),
        completedSurah: false,
      };

    case 'chain_silent_gap':
      if (ayahIndex + 1 < totalAyahs) {
        return {
          nextPhase: 'play1',
          nextAyahIndex: ayahIndex + 1,
          playAyahIndex: ayahIndex + 1,
          gapSeconds: 0,
          completedSurah: false,
        };
      }
      return {
        nextPhase: 'idle',
        nextAyahIndex: ayahIndex,
        playAyahIndex: null,
        gapSeconds: 0,
        completedSurah: true,
      };
  }
}

/* ==========================================================================
   2. 100% Deterministic Unicode Waqf (Pause Marks) Detector & Explainer
   ========================================================================== */

export type WaqfCodepoint = '\u06D6' | '\u06D7' | '\u06D8' | '\u06D9' | '\u06DA' | '\u06DB';

export interface WaqfMarkInfo {
  char: WaqfCodepoint;
  symbolAr: string;
  titleAr: string;
  tipAr: string;
  titleEn: string;
  tipEn: string;
}

export const WAQF_MARKS: Readonly<Record<WaqfCodepoint, WaqfMarkInfo>> = {
  '\u06D6': {
    char: '\u06D6',
    symbolAr: 'صلى',
    titleAr: 'الوصل أولى (صلى)',
    tipAr: 'صلى: الأفضل تكمل القراءة، بس ينفع تقف هنا.',
    titleEn: 'Continuing is preferred (Sila)',
    tipEn: 'Better to continue, though pausing here is permitted.',
  },
  '\u06D7': {
    char: '\u06D7',
    symbolAr: 'قلى',
    titleAr: 'الوقف أولى (قلى)',
    tipAr: 'قلى: الأفضل تقف هنا، بس ينفع تكمل.',
    titleEn: 'Pausing is preferred (Qila)',
    tipEn: 'Better to pause here, though continuing is permitted.',
  },
  '\u06D8': {
    char: '\u06D8',
    symbolAr: 'م',
    titleAr: 'وقف لازم (م)',
    tipAr: 'م: وقف لازم — اقف هنا عشان المعنى يفضل سليم.',
    titleEn: 'Mandatory pause (Meem)',
    tipEn: 'You must pause here so the meaning stays intact.',
  },
  '\u06D9': {
    char: '\u06D9',
    symbolAr: 'لا',
    titleAr: 'ممنوع الوقف (لا)',
    tipAr: 'لا: ما تقفش هنا — كمّل القراءة عشان المعنى ما يتقطعش.',
    titleEn: 'Do not pause (La)',
    tipEn: 'Do not stop here — continue so the meaning stays connected.',
  },
  '\u06DA': {
    char: '\u06DA',
    symbolAr: 'ج',
    titleAr: 'وقف جائز (ج)',
    tipAr: 'ج: وقف جائز — براحتك تقف هنا أو تكمل.',
    titleEn: 'Permissible pause (Jeem)',
    tipEn: 'Equal choice — you may pause or continue.',
  },
  '\u06DB': {
    char: '\u06DB',
    symbolAr: '∴ ∴',
    titleAr: 'تعانق الوقف (∴ ∴)',
    tipAr: '∴ ∴: اقف عند علامة واحدة من الاتنين، مش الاتنين مع بعض.',
    titleEn: 'Paired pause (Mu’anaqah)',
    tipEn: 'Pause at either one of the two marks, not both.',
  },
};

const WAQF_CHAR_SET = new Set<string>(Object.keys(WAQF_MARKS));

export function isWaqfChar(ch: string): ch is WaqfCodepoint {
  return WAQF_CHAR_SET.has(ch);
}

export function isStandaloneWaqfToken(token: string): boolean {
  const trimmed = token.trim();
  return trimmed.length === 1 && isWaqfChar(trimmed);
}

export function getWaqfMarkInfo(ch: string): WaqfMarkInfo | null {
  if (isWaqfChar(ch)) return WAQF_MARKS[ch];
  return null;
}

/**
 * Extracts any Waqf mark contained in a word token without modifying the token text.
 */
export function findWaqfInToken(token: string): WaqfMarkInfo | null {
  for (const ch of token) {
    if (isWaqfChar(ch)) return WAQF_MARKS[ch];
  }
  return null;
}

/* ==========================================================================
   3. 100% Deterministic Uthmani Unicode Tajweed Solver (4 Essential Rules)
   ========================================================================== */

export type TajweedRuleKind =
  | 'qalqalah'
  | 'noon_idgham'
  | 'noon_ikhfa'
  | 'noon_iqlab'
  | 'noon_izhar'
  | 'madd_long';

/** 4-color visual bucket for the compact collapsible legend */
export type TajweedColorBucket = 'qalqalah' | 'ghunnah' | 'iqlab_izhar' | 'madd';

export interface TajweedWordAnalysis {
  word: string;
  waqf: WaqfMarkInfo | null;
  rule: TajweedRuleKind | null;
  bucket: TajweedColorBucket | null;
  labelAr: string | null;
  labelEn: string | null;
}

const QALQALAH_LETTERS = new Set(['ق', 'ط', 'ب', 'ج', 'د']);
const SUKUN_MARKS = new Set(['\u0652', '\u06E1']); // Arabic Sukun & Uthmani Small High Dotless Head of Khah
const TANWEEN_MARKS = new Set(['\u064B', '\u064C', '\u064D']); // Fathatan, Dammatan, Kasratan
const VOWEL_MARKS = new Set(['\u064E', '\u064F', '\u0650', '\u064B', '\u064C', '\u064D', '\u0651', '\u0670']);
const MADDAH_MARK = '\u0653'; // Arabic Maddah Above (4–6 counts)
const SMALL_HIGH_MEEM_IQLAB = '\u06E2'; // Uthmani Iqlab marker ۢ
const SMALL_LOW_MEEM_IQLAB = '\u06ED'; // Uthmani Iqlab/tanween marker ۭ

// Noon Sakinah & Tanween next-letter lookup tables
const IZHAR_LETTERS = new Set(['ء', 'أ', 'إ', 'آ', 'ٱ', 'ه', 'ع', 'ح', 'غ', 'خ']);
const IDGHAM_LETTERS = new Set(['ي', 'ر', 'م', 'ل', 'و', 'ن']);
const IQLAB_LETTERS = new Set(['ب']);
const IKHFA_LETTERS = new Set([
  'ص', 'ذ', 'ث', 'ك', 'ج', 'ش', 'ق', 'س', 'د', 'ط', 'ز', 'ف', 'ت', 'ض', 'ظ',
]);

const ARABIC_BASE_LETTER_RE = /[\u0621-\u063A\u0641-\u064A\u0671]/;

function isArabicBaseLetter(ch: string): boolean {
  return ARABIC_BASE_LETTER_RE.test(ch);
}

/** Returns the first Arabic base consonant of a word (skipping diacritics). */
function getFirstBaseLetter(word: string): string | null {
  for (const ch of word) {
    if (isArabicBaseLetter(ch)) return ch;
  }
  return null;
}

function classifyNoonNextLetter(nextLetter: string | null): TajweedRuleKind | null {
  if (!nextLetter) return null;
  if (IQLAB_LETTERS.has(nextLetter)) return 'noon_iqlab';
  if (IDGHAM_LETTERS.has(nextLetter)) return 'noon_idgham';
  if (IZHAR_LETTERS.has(nextLetter)) return 'noon_izhar';
  if (IKHFA_LETTERS.has(nextLetter)) return 'noon_ikhfa';
  return null;
}

function detectNoonOrTanweenInWord(word: string, nextWord: string | null): TajweedRuleKind | null {
  const chars = [...word];

  // Check for Tanween anywhere in word -> next letter is first base letter of nextWord
  for (let i = 0; i < chars.length; i += 1) {
    if (TANWEEN_MARKS.has(chars[i])) {
      // Check explicit Uthmani iqlab small meem (ۢ or ۭ) right after tanween
      if (chars[i + 1] === SMALL_HIGH_MEEM_IQLAB || chars[i + 1] === SMALL_LOW_MEEM_IQLAB) {
        return 'noon_iqlab';
      }
      const nextBase = nextWord ? getFirstBaseLetter(nextWord) : null;
      const rule = classifyNoonNextLetter(nextBase);
      if (rule) return rule;
    }
  }

  // Check for Noon Sakinah (ن + sukun, OR bare ن with no vowel mark in Uthmani script)
  for (let i = 0; i < chars.length; i += 1) {
    if (chars[i] !== 'ن') continue;

    // Gather combining marks immediately following this 'ن'
    let j = i + 1;
    let hasSukun = false;
    let hasVowelOrShadda = false;
    let hasIqlabMeem = false;

    while (j < chars.length && !isArabicBaseLetter(chars[j]) && !isWaqfChar(chars[j])) {
      const m = chars[j];
      if (SUKUN_MARKS.has(m)) hasSukun = true;
      else if (m === SMALL_HIGH_MEEM_IQLAB || m === SMALL_LOW_MEEM_IQLAB) hasIqlabMeem = true;
      else if (VOWEL_MARKS.has(m)) hasVowelOrShadda = true;
      j += 1;
    }

    if (hasIqlabMeem) return 'noon_iqlab';

    const isBareNoon = !hasVowelOrShadda;
    if (!hasSukun && !isBareNoon) continue;

    // Find the next base letter (either later in the same word or at start of nextWord)
    let nextBase: string | null = null;
    for (let k = j; k < chars.length; k += 1) {
      if (isArabicBaseLetter(chars[k])) {
        nextBase = chars[k];
        break;
      }
    }
    if (!nextBase && nextWord) {
      nextBase = getFirstBaseLetter(nextWord);
    }

    const rule = classifyNoonNextLetter(nextBase);
    if (rule) return rule;
  }

  return null;
}

function hasQalqalah(word: string): boolean {
  const chars = [...word];
  for (let i = 0; i < chars.length; i += 1) {
    if (!QALQALAH_LETTERS.has(chars[i])) continue;
    let j = i + 1;
    while (j < chars.length && !isArabicBaseLetter(chars[j]) && !isWaqfChar(chars[j])) {
      if (SUKUN_MARKS.has(chars[j])) return true;
      j += 1;
    }
  }
  return false;
}

function hasLongMadd(word: string): boolean {
  return word.includes(MADDAH_MARK);
}

const TAJWEED_META: Readonly<
  Record<TajweedRuleKind, { bucket: TajweedColorBucket; labelAr: string; labelEn: string }>
> = {
  madd_long: { bucket: 'madd', labelAr: 'مد (٤–٦ حركات)', labelEn: 'Madd (4–6 counts)' },
  qalqalah: { bucket: 'qalqalah', labelAr: 'قلقلة', labelEn: 'Qalqalah' },
  noon_idgham: { bucket: 'ghunnah', labelAr: 'إدغام', labelEn: 'Idgham' },
  noon_ikhfa: { bucket: 'ghunnah', labelAr: 'إخفاء', labelEn: 'Ikhfa' },
  noon_iqlab: { bucket: 'iqlab_izhar', labelAr: 'إقلاب', labelEn: 'Iqlab' },
  noon_izhar: { bucket: 'iqlab_izhar', labelAr: 'إظهار', labelEn: 'Izhar' },
};

/**
 * Pure deterministic Uthmani Tajweed + Waqf analyzer.
 * Preserves every character, tashkeel mark, and ligature intact by analyzing space-separated tokens.
 */
export function analyzeAyahTokens(textUthmani: string): TajweedWordAnalysis[] {
  const rawTokens = textUthmani
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  return rawTokens.map((word, idx) => {
    const waqf = findWaqfInToken(word);
    if (isStandaloneWaqfToken(word)) {
      return {
        word,
        waqf,
        rule: null,
        bucket: null,
        labelAr: null,
        labelEn: null,
      };
    }

    // Look ahead to the next non-waqf word for Noon Sakinah & Tanween rules
    let nextWord: string | null = null;
    for (let k = idx + 1; k < rawTokens.length; k += 1) {
      if (!isStandaloneWaqfToken(rawTokens[k])) {
        nextWord = rawTokens[k];
        break;
      }
    }

    // Priority: Madd 4-6 -> Noon Sakinah / Tanween -> Qalqalah
    let rule: TajweedRuleKind | null = null;
    if (hasLongMadd(word)) {
      rule = 'madd_long';
    } else {
      const noonRule = detectNoonOrTanweenInWord(word, nextWord);
      if (noonRule) rule = noonRule;
      else if (hasQalqalah(word)) rule = 'qalqalah';
    }

    const meta = rule ? TAJWEED_META[rule] : null;
    return {
      word,
      waqf,
      rule,
      bucket: meta?.bucket ?? null,
      labelAr: meta?.labelAr ?? null,
      labelEn: meta?.labelEn ?? null,
    };
  });
}

/* ==========================================================================
   4. Deterministic Local Mutashabihat Guardian (Juz Amma + High-Frequency)
   ========================================================================== */

export interface MutashabihatPair {
  id: string;
  ayahA: {
    surah: number;
    ayah: number;
    surahNameAr: string;
    excerptAr: string;
    diffWordAr: string;
  };
  ayahB: {
    surah: number;
    ayah: number;
    surahNameAr: string;
    excerptAr: string;
    diffWordAr: string;
  };
  tipAr: string;
  tipEn: string;
}

export const MUTASHABIHAT_PAIRS: ReadonlyArray<MutashabihatPair> = [
  {
    id: 'baqarah-5-luqman-5',
    ayahA: { surah: 2, ayah: 5, surahNameAr: 'البقرة', excerptAr: 'أُو۟لَٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ', diffWordAr: 'مِّن رَّبِّهِمْ' },
    ayahB: { surah: 31, ayah: 5, surahNameAr: 'لقمان', excerptAr: 'أُو۟لَٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ', diffWordAr: 'مِّن رَّبِّهِمْ' },
    tipAr: 'نفس الآية بالظبط في أول البقرة وأول لقمان.',
    tipEn: 'Identical verse in early Al-Baqarah (2:5) and Luqman (31:5).',
  },
  {
    id: 'baqarah-35-araf-19',
    ayahA: { surah: 2, ayah: 35, surahNameAr: 'البقرة', excerptAr: 'وَكُلَا مِنْهَا رَغَدًا حَيْثُ شِئْتُمَا', diffWordAr: 'رَغَدًا' },
    ayahB: { surah: 7, ayah: 19, surahNameAr: 'الأعراف', excerptAr: 'فَكُلَا مِنْ حَيْثُ شِئْتُمَا', diffWordAr: 'فَكُلَا مِنْ' },
    tipAr: 'في البقرة «وَكُلَا مِنْهَا رَغَدًا»، وفي الأعراف «فَكُلَا مِنْ حَيْثُ شِئْتُمَا» بدون «رغداً».',
    tipEn: 'Al-Baqarah includes «رَغَدًا»; Al-A’raf uses «فَكُلَا مِنْ».',
  },
  {
    id: 'baqarah-126-ibrahim-35',
    ayahA: { surah: 2, ayah: 126, surahNameAr: 'البقرة', excerptAr: 'رَبِّ ٱجْعَلْ هَٰذَا بَلَدًا ءَامِنًا', diffWordAr: 'بَلَدًا (نكرة)' },
    ayahB: { surah: 14, ayah: 35, surahNameAr: 'إبراهيم', excerptAr: 'رَبِّ ٱجْعَلْ هَٰذَا ٱلْبَلَدَ ءَامِنًا', diffWordAr: 'ٱلْبَلَدَ (معرفة)' },
    tipAr: 'في البقرة «بَلَدًا» قبل ما تتبني، وفي إبراهيم «ٱلْبَلَدَ» بعد ما بقت بلد.',
    tipEn: 'Al-Baqarah says «بَلَدًا» (a town); Ibrahim says «ٱلْبَلَدَ» (this town).',
  },
  {
    id: 'naba-4-5',
    ayahA: { surah: 78, ayah: 4, surahNameAr: 'النبأ', excerptAr: 'كَلَّا سَيَعْلَمُونَ', diffWordAr: 'كَلَّا' },
    ayahB: { surah: 78, ayah: 5, surahNameAr: 'النبأ', excerptAr: 'ثُمَّ كَلَّا سَيَعْلَمُونَ', diffWordAr: 'ثُمَّ كَلَّا' },
    tipAr: 'الأولى «كَلَّا سَيَعْلَمُونَ» والثانية بتبدأ بـ «ثُمَّ».',
    tipEn: 'Verse 4 starts with «كَلَّا»; verse 5 adds «ثُمَّ».',
  },
  {
    id: 'naziat-15-taha-9',
    ayahA: { surah: 79, ayah: 15, surahNameAr: 'النازعات', excerptAr: 'هَلْ أَتَىٰكَ حَدِيثُ مُوسَىٰٓ', diffWordAr: 'هَلْ أَتَىٰكَ' },
    ayahB: { surah: 20, ayah: 9, surahNameAr: 'طه', excerptAr: 'وَهَلْ أَتَىٰكَ حَدِيثُ مُوسَىٰ', diffWordAr: 'وَهَلْ أَتَىٰكَ' },
    tipAr: 'في النازعات «هَلْ» بدون واو، وفي طه «وَهَلْ» بالواو.',
    tipEn: 'An-Nazi’at begins with «هَلْ»; Taha begins with «وَهَلْ».',
  },
  {
    id: 'abasa-11-muddaththir-54',
    ayahA: { surah: 80, ayah: 11, surahNameAr: 'عبس', excerptAr: 'كَلَّآ إِنَّهَا تَذْكِرَةٌ', diffWordAr: 'إِنَّهَا' },
    ayahB: { surah: 74, ayah: 54, surahNameAr: 'المدثر', excerptAr: 'كَلَّآ إِنَّهُۥ تَذْكِرَةٌ', diffWordAr: 'إِنَّهُۥ' },
    tipAr: 'في عبس «إِنَّهَا» (مؤنث)، وفي المدثر «إِنَّهُۥ» (مذكر).',
    tipEn: 'Abasa uses «إِنَّهَا»; Al-Muddaththir uses «إِنَّهُۥ».',
  },
  {
    id: 'infitar-17-18',
    ayahA: { surah: 82, ayah: 17, surahNameAr: 'الانفطار', excerptAr: 'وَمَآ أَدْرَىٰكَ مَا يَوْمُ ٱلدِّينِ', diffWordAr: 'وَمَآ' },
    ayahB: { surah: 82, ayah: 18, surahNameAr: 'الانفطار', excerptAr: 'ثُمَّ مَآ أَدْرَىٰكَ مَا يَوْمُ ٱلدِّينِ', diffWordAr: 'ثُمَّ مَآ' },
    tipAr: 'الأولى «وَمَآ أَدْرَىٰكَ»، والثانية «ثُمَّ مَآ أَدْرَىٰكَ».',
    tipEn: 'Verse 17 begins «وَمَآ»; verse 18 begins «ثُمَّ مَآ».',
  },
  {
    id: 'mutaffifin-10-mursalat-15',
    ayahA: { surah: 83, ayah: 10, surahNameAr: 'المطففين', excerptAr: 'وَيْلٌ يَوْمَئِذٍ لِّلْمُكَذِّبِينَ', diffWordAr: 'سورة المطففين (مرة واحدة)' },
    ayahB: { surah: 77, ayah: 15, surahNameAr: 'المرسلات', excerptAr: 'وَيْلٌ يَوْمَئِذٍ لِّلْمُكَذِّبِينَ', diffWordAr: 'سورة المرسلات (تتكرر ١٠ مرات)' },
    tipAr: 'بتيجي مرة واحدة في المطففين (آية ١٠)، وتتكرر ١٠ مرات في المرسلات.',
    tipEn: 'Appears once in Al-Mutaffifin (83:10) and 10 times in Al-Mursalat.',
  },
  {
    id: 'inshiqaq-25-tin-6',
    ayahA: { surah: 84, ayah: 25, surahNameAr: 'الانشقاق', excerptAr: 'لَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ', diffWordAr: 'لَهُمْ' },
    ayahB: { surah: 95, ayah: 6, surahNameAr: 'التين', excerptAr: 'فَلَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ', diffWordAr: 'فَلَهُمْ' },
    tipAr: 'في الانشقاق «لَهُمْ» بدون فاء، وفي التين «فَلَهُمْ» بالفاء.',
    tipEn: 'Al-Inshiqaq uses «لَهُمْ»; At-Tin uses «فَلَهُمْ».',
  },
  {
    id: 'takathur-3-4',
    ayahA: { surah: 102, ayah: 3, surahNameAr: 'التكاثر', excerptAr: 'كَلَّا سَوْفَ تَعْلَمُونَ', diffWordAr: 'سَوْفَ تَعْلَمُونَ' },
    ayahB: { surah: 78, ayah: 4, surahNameAr: 'النبأ', excerptAr: 'كَلَّا سَيَعْلَمُونَ', diffWordAr: 'سَيَعْلَمُونَ' },
    tipAr: 'في التكاثر «سَوْفَ تَعْلَمُونَ» (مخاطب)، وفي النبأ «سَيَعْلَمُونَ» (غائب).',
    tipEn: 'At-Takathur says «سَوْفَ تَعْلَمُونَ»; An-Naba says «سَيَعْلَمُونَ».',
  },
  {
    id: 'kafirun-3-5',
    ayahA: { surah: 109, ayah: 3, surahNameAr: 'الكافرون', excerptAr: 'وَلَآ أَنتُمْ عَٰبِدُونَ مَآ أَعْبُدُ', diffWordAr: 'آية ٣ (بعد: لَآ أَعْبُدُ)' },
    ayahB: { surah: 109, ayah: 5, surahNameAr: 'الكافرون', excerptAr: 'وَلَآ أَنتُمْ عَٰبِدُونَ مَآ أَعْبُدُ', diffWordAr: 'آية ٥ (بعد: مَّا عَبَدتُّمْ)' },
    tipAr: 'آية ٣ وآية ٥ متطابقتان، واللي بينهما آية ٤ «وَلَآ أَنَا۠ عَابِدٌ مَّا عَبَدتُّمْ».',
    tipEn: 'Verses 3 and 5 are identical, separated by verse 4.',
  },
  {
    id: 'falaq-1-nas-1',
    ayahA: { surah: 113, ayah: 1, surahNameAr: 'الفلق', excerptAr: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', diffWordAr: 'ٱلْفَلَقِ' },
    ayahB: { surah: 114, ayah: 1, surahNameAr: 'الناس', excerptAr: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', diffWordAr: 'ٱلنَّاسِ' },
    tipAr: 'الفلق بتبدأ «بِرَبِّ ٱلْفَلَقِ»، والناس بتبدأ «بِرَبِّ ٱلنَّاسِ».',
    tipEn: 'Al-Falaq opens with «ٱلْفَلَقِ»; An-Nas opens with «ٱلنَّاسِ».',
  },
];

const MUTASHABIHAT_LOOKUP: ReadonlyMap<string, MutashabihatPair[]> = (() => {
  const map = new Map<string, MutashabihatPair[]>();
  const add = (key: string, pair: MutashabihatPair) => {
    const existing = map.get(key);
    if (existing) existing.push(pair);
    else map.set(key, [pair]);
  };
  for (const pair of MUTASHABIHAT_PAIRS) {
    add(`${pair.ayahA.surah}:${pair.ayahA.ayah}`, pair);
    add(`${pair.ayahB.surah}:${pair.ayahB.ayah}`, pair);
  }
  return map;
})();

export function getMutashabihatForAyah(
  surahNumber: number,
  ayahNumber: number
): MutashabihatPair[] {
  return MUTASHABIHAT_LOOKUP.get(`${surahNumber}:${ayahNumber}`) ?? [];
}

/**
 * Deterministic word-level diff between two short Arabic phrases.
 * Returns the differing words from phraseA and phraseB (ignoring diacritics for comparison).
 */
export function extractMutashabihatDiff(
  textA: string,
  textB: string
): { onlyInA: string[]; onlyInB: string[] } {
  const strip = (s: string) =>
    s
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .trim();

  const wordsA = textA.trim().split(/\s+/).filter(Boolean);
  const wordsB = textB.trim().split(/\s+/).filter(Boolean);
  const normA = new Set(wordsA.map(strip));
  const normB = new Set(wordsB.map(strip));

  return {
    onlyInA: wordsA.filter((w) => !normB.has(strip(w))),
    onlyInB: wordsB.filter((w) => !normA.has(strip(w))),
  };
}

/* ==========================================================================
   5. 3-Bucket Hifz Revision Tracker (localStorage, Zero Cloud)
   - الحفظ الجديد (newHifz): Today's new pages/ranges
   - الربط (rabt): Last 5 days' pages (active consolidation window)
   - المراجعة (murajaah): Older surahs rotation (oldest-reviewed first)
   ========================================================================== */

export const QURAN_HIFZ_BUCKETS_KEY = 'tb.quranHifzBuckets.v1';
export const RABT_WINDOW_DAYS = 5;
const ONE_DAY_MS = 86_400_000;

export interface HifzBucketEntry {
  id: string;
  surahNumber: number;
  surahNameAr: string;
  surahNameEn: string;
  pageNumber: number;
  startAyah: number;
  endAyah: number;
  addedAt: number;
  lastReviewedAt: number;
}

export interface QuranHifzBucketsState {
  version: 1;
  newHifz: HifzBucketEntry[];
  rabt: HifzBucketEntry[];
  murajaah: HifzBucketEntry[];
}

export function createInitialHifzBuckets(): QuranHifzBucketsState {
  return {
    version: 1,
    newHifz: [],
    rabt: [],
    murajaah: [],
  };
}

function safeBucketsStorage(override?: Storage | null): Storage | null {
  if (override !== undefined) return override;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadHifzBuckets(storageOverride?: Storage | null): QuranHifzBucketsState {
  const storage = safeBucketsStorage(storageOverride);
  if (!storage) return createInitialHifzBuckets();
  try {
    const raw = storage.getItem(QURAN_HIFZ_BUCKETS_KEY);
    if (!raw) return createInitialHifzBuckets();
    const parsed = JSON.parse(raw) as Partial<QuranHifzBucketsState> | null;
    if (!parsed || typeof parsed !== 'object') return createInitialHifzBuckets();
    return {
      version: 1,
      newHifz: Array.isArray(parsed.newHifz) ? parsed.newHifz : [],
      rabt: Array.isArray(parsed.rabt) ? parsed.rabt : [],
      murajaah: Array.isArray(parsed.murajaah) ? parsed.murajaah : [],
    };
  } catch {
    return createInitialHifzBuckets();
  }
}

export function saveHifzBuckets(
  state: QuranHifzBucketsState,
  storageOverride?: Storage | null
): void {
  const storage = safeBucketsStorage(storageOverride);
  if (!storage) return;
  try {
    storage.setItem(QURAN_HIFZ_BUCKETS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function addPageToNewHifz(
  state: QuranHifzBucketsState,
  entry: Omit<HifzBucketEntry, 'id' | 'addedAt' | 'lastReviewedAt'>,
  nowMs = Date.now()
): QuranHifzBucketsState {
  const id = `${entry.surahNumber}:p${entry.pageNumber}:${entry.startAyah}-${entry.endAyah}`;
  if (state.newHifz.some((e) => e.id === id)) return state;
  const item: HifzBucketEntry = {
    ...entry,
    id,
    addedAt: nowMs,
    lastReviewedAt: nowMs,
  };
  return {
    ...state,
    newHifz: [item, ...state.newHifz],
  };
}

export function promoteNewToRabt(
  state: QuranHifzBucketsState,
  entryId: string,
  nowMs = Date.now()
): QuranHifzBucketsState {
  const found = state.newHifz.find((e) => e.id === entryId);
  if (!found) return state;
  const updated: HifzBucketEntry = { ...found, addedAt: nowMs, lastReviewedAt: nowMs };
  return {
    ...state,
    newHifz: state.newHifz.filter((e) => e.id !== entryId),
    rabt: [updated, ...state.rabt.filter((e) => e.id !== entryId)],
  };
}

export function promoteRabtToMurajaah(
  state: QuranHifzBucketsState,
  entryId: string,
  nowMs = Date.now()
): QuranHifzBucketsState {
  const found = state.rabt.find((e) => e.id === entryId);
  if (!found) return state;
  const updated: HifzBucketEntry = { ...found, lastReviewedAt: nowMs };
  return {
    ...state,
    rabt: state.rabt.filter((e) => e.id !== entryId),
    murajaah: [updated, ...state.murajaah.filter((e) => e.id !== entryId)],
  };
}

export function markBucketEntryReviewed(
  state: QuranHifzBucketsState,
  bucket: 'rabt' | 'murajaah',
  entryId: string,
  nowMs = Date.now()
): QuranHifzBucketsState {
  return {
    ...state,
    [bucket]: state[bucket].map((e) => (e.id === entryId ? { ...e, lastReviewedAt: nowMs } : e)),
  };
}

export function removeBucketEntry(
  state: QuranHifzBucketsState,
  bucket: 'newHifz' | 'rabt' | 'murajaah',
  entryId: string
): QuranHifzBucketsState {
  return {
    ...state,
    [bucket]: state[bucket].filter((e) => e.id !== entryId),
  };
}

/**
 * Automatically rotates any Rabt entries older than 5 days into Murajaah,
 * and returns Murajaah sorted oldest-reviewed first so nothing is forgotten.
 */
export function syncHifzBucketsByAge(
  state: QuranHifzBucketsState,
  nowMs = Date.now()
): QuranHifzBucketsState {
  const cutoff = nowMs - RABT_WINDOW_DAYS * ONE_DAY_MS;
  const stillRabt: HifzBucketEntry[] = [];
  const graduated: HifzBucketEntry[] = [];

  for (const item of state.rabt) {
    if (item.addedAt < cutoff) graduated.push(item);
    else stillRabt.push(item);
  }

  const existingMurajaahIds = new Set(state.murajaah.map((e) => e.id));
  const mergedMurajaah = [
    ...state.murajaah,
    ...graduated.filter((g) => !existingMurajaahIds.has(g.id)),
  ].sort((a, b) => a.lastReviewedAt - b.lastReviewedAt);

  return {
    ...state,
    rabt: stillRabt,
    murajaah: mergedMurajaah,
  };
}
