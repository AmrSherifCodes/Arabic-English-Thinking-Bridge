// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
//
// Official Scholarly Hadith Sharh / Tafsir loader powered by HadeethEnc.com API v1
// (Encyclopedia of Translated Prophetic Hadiths — supervised scholarly source, zero AI generation).
// Allowed usage per HadeethEnc.com terms: free offline caching with clear source attribution.

const HADEETHENC_API_BASE = 'https://hadeethenc.com/api/v1';
const SHARH_CACHE_KEY = 'tb.bukhariSharhCache.v1';
const MAX_CACHE_ENTRIES = 180;

export interface HadithWordMeaning {
  word: string;
  meaning: string;
}

export interface OfficialHadithSharh {
  hadithNumber: number;
  hadeethEncId: string;
  language: 'ar' | 'en';
  title: string;
  explanation: string;
  hints: string[];
  wordsMeanings: HadithWordMeaning[];
  attribution: string;
  grade: string;
  sourceNameAr: string;
  sourceNameEn: string;
  fetchedAt: number;
}

export type SharhLookupResult =
  | { status: 'ok'; data: OfficialHadithSharh; fromCache: boolean }
  | { status: 'offline' }
  | { status: 'not_found' }
  | { status: 'error' };

function stripArabicDiacritics(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/[«»""''،؛؟:.!()\[\]﴿﴾\-—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds 2-3 progressively shorter search phrases from the Prophetic Matn
 * (skipping introductory "قال رسول الله..." framing) for accurate HadeethEnc search matching.
 */
export function buildMatnSearchPhrases(matnText: string): string[] {
  const clean = stripArabicDiacritics(matnText)
    .replace(/^(?:ان |انه |سمعت |قال |يقول |عن النبي صلى الله عليه وسلم |قال رسول الله صلى الله عليه وسلم |قال النبي صلى الله عليه وسلم )+/g, '')
    .trim();
  const words = clean.split(' ').filter((w) => w.length >= 2);
  if (words.length === 0) return [];

  const phrases: string[] = [];
  if (words.length >= 6) phrases.push(words.slice(0, 6).join(' '));
  if (words.length >= 4) phrases.push(words.slice(0, 4).join(' '));
  if (words.length >= 8) phrases.push(words.slice(2, 7).join(' '));
  if (phrases.length === 0) phrases.push(words.join(' '));

  return Array.from(new Set(phrases.filter((p) => p.length >= 5 && p.length <= 115)));
}

function loadSharhCache(): Record<string, OfficialHadithSharh> {
  try {
    const raw = localStorage.getItem(SHARH_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, OfficialHadithSharh>) : {};
  } catch {
    return {};
  }
}

function saveSharhCacheEntry(cacheKey: string, entry: OfficialHadithSharh): void {
  try {
    const cache = loadSharhCache();
    cache[cacheKey] = entry;
    const keys = Object.keys(cache);
    if (keys.length > MAX_CACHE_ENTRIES) {
      keys
        .sort((a, b) => (cache[a]?.fetchedAt ?? 0) - (cache[b]?.fetchedAt ?? 0))
        .slice(0, keys.length - MAX_CACHE_ENTRIES)
        .forEach((k) => {
          delete cache[k];
        });
    }
    localStorage.setItem(SHARH_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore localStorage quota errors
  }
}

export function getCachedHadithSharh(hadithNumber: number, language: 'ar' | 'en'): OfficialHadithSharh | null {
  const cache = loadSharhCache();
  return cache[`${language}:${hadithNumber}`] ?? null;
}

interface SearchHit {
  id: string;
  title?: string;
}

/**
 * Fetches official scholarly Sharh/Tafsir from HadeethEnc.com API v1.
 * Never fabricates or generates text — returns cached or live official scholarly explanation only.
 */
export async function fetchOfficialHadithSharh(
  hadithNumber: number,
  matnText: string,
  language: 'ar' | 'en' = 'ar',
  signal?: AbortSignal
): Promise<SharhLookupResult> {
  const cacheKey = `${language}:${hadithNumber}`;
  const cached = getCachedHadithSharh(hadithNumber, language);
  if (cached) {
    return { status: 'ok', data: cached, fromCache: true };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'offline' };
  }

  const phrases = buildMatnSearchPhrases(matnText);
  if (phrases.length === 0) {
    return { status: 'not_found' };
  }

  try {
    let matchedId: string | null = null;

    // Search HadeethEnc in Arabic (normalized without tashkeel) to locate the exact hadith ID
    for (const phrase of phrases) {
      const searchUrl = `${HADEETHENC_API_BASE}/hadeeths/search/?phrase=${encodeURIComponent(phrase)}&language=ar`;
      const res = await fetch(searchUrl, { signal, headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const json = (await res.json()) as { data?: SearchHit[] } | SearchHit[];
      const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      if (list.length > 0 && list[0]?.id) {
        matchedId = String(list[0].id);
        break;
      }
    }

    if (!matchedId) {
      return { status: 'not_found' };
    }

    // Fetch full official scholarly entry in requested language (fallback to Arabic if English not translated)
    let resolvedLang: 'ar' | 'en' = language;
    let detailRes = await fetch(
      `${HADEETHENC_API_BASE}/hadeeths/one/?id=${encodeURIComponent(matchedId)}&language=${resolvedLang}`,
      { signal, headers: { Accept: 'application/json' } }
    );
    if (!detailRes.ok && resolvedLang === 'en') {
      resolvedLang = 'ar';
      detailRes = await fetch(
        `${HADEETHENC_API_BASE}/hadeeths/one/?id=${encodeURIComponent(matchedId)}&language=ar`,
        { signal, headers: { Accept: 'application/json' } }
      );
    }
    if (!detailRes.ok) {
      return { status: 'not_found' };
    }

    const detail = (await detailRes.json()) as {
      id?: string;
      title?: string;
      explanation?: string;
      hints?: string[];
      words_meanings?: Array<{ word?: string; meaning?: string }>;
      attribution?: string;
      grade?: string;
    };

    const explanation = (detail.explanation || '').trim();
    if (!explanation) {
      return { status: 'not_found' };
    }

    const entry: OfficialHadithSharh = {
      hadithNumber,
      hadeethEncId: String(detail.id || matchedId),
      language: resolvedLang,
      title: (detail.title || '').trim(),
      explanation,
      hints: Array.isArray(detail.hints) ? detail.hints.filter((h) => typeof h === 'string' && h.trim()) : [],
      wordsMeanings: Array.isArray(detail.words_meanings)
        ? detail.words_meanings
            .filter((w) => w && typeof w.word === 'string' && typeof w.meaning === 'string')
            .map((w) => ({ word: w.word!.trim(), meaning: w.meaning!.trim() }))
        : [],
      attribution: (detail.attribution || '').trim(),
      grade: (detail.grade || '').trim(),
      sourceNameAr: 'موسوعة الأحاديث النبوية الموثّقة (HadeethEnc.com)',
      sourceNameEn: 'Encyclopedia of Prophetic Hadiths (HadeethEnc.com)',
      fetchedAt: Date.now(),
    };

    saveSharhCacheEntry(cacheKey, entry);
    return { status: 'ok', data: entry, fromCache: false };
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return { status: 'error' };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { status: 'offline' };
    }
    return { status: 'error' };
  }
}
