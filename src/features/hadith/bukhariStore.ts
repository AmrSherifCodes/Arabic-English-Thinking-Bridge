// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { normalizeArabicForHadithSearch } from './sanadParser';

export const BUKHARI_AR_URL =
  'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari.min.json';
export const BUKHARI_EN_URL =
  'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-bukhari.min.json';

export const HADITH_LIBRARY_STORAGE_KEY = 'tb.hadithLibrary.v1';

const IDB_NAME = 'tb-hadith-offline-v1';
const IDB_STORE = 'editions';
const NATIVE_DIR = 'hadith';

export type BukhariEditionId = 'ara-bukhari' | 'eng-bukhari';

export const EDITION_APPROX_BYTES: Record<BukhariEditionId, number> = {
  'ara-bukhari': 5_367_846,
  'eng-bukhari': 4_794_098,
};

export interface RawBukhariHadith {
  hadithnumber: number;
  arabicnumber?: number;
  text: string;
  grades?: Array<{ name?: string; grade?: string }>;
  reference?: {
    book: number;
    hadith: number;
  };
}

export interface RawBukhariPayload {
  metadata?: {
    name?: string;
    sections?: Record<string, string>;
    section_details?: Record<
      string,
      {
        hadithnumber_first?: number;
        hadithnumber_last?: number;
        arabicnumber_first?: number;
        arabicnumber_last?: number;
      }
    >;
  };
  hadiths: RawBukhariHadith[];
}

export interface BukhariHadith {
  hadithNumber: number;
  arabicNumber: number;
  bookNumber: number;
  hadithInBook: number;
  textAr: string;
  textEn?: string;
}

export interface HadithBookmark {
  hadithNumber: number;
  bookNumber: number;
  snippet: string;
  companion: string | null;
  savedAt: number;
}

export interface HadithLibraryState {
  version: 1;
  bookmarks: Record<number, HadithBookmark>;
  lastRead: {
    bookNumber: number;
    hadithNumber: number;
    updatedAt: number;
  } | null;
  readHadithsByBook: Record<number, number[]>;
  showEnglish: boolean;
  fontScale: number;
}

export interface HadithDownloadProgress {
  edition: BukhariEditionId;
  loadedBytes: number;
  totalBytes: number;
  percent: number;
}

export interface HadithCacheStatus {
  arCached: boolean;
  arBytes: number;
  enCached: boolean;
  enBytes: number;
}

const CURATED_DAILY_HADITH_NUMBERS: readonly number[] = [
  1, 6, 8, 9, 10, 11, 13, 15, 50, 52, 61, 71, 528, 1423, 1894, 2442, 3461, 5027, 6011, 6018,
  6116, 6135, 6407, 6412, 6464, 6502, 7405, 7563,
];

export function clampHadithFontScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1.0;
  return Math.min(1.6, Math.max(0.9, Math.round(scale * 100) / 100));
}

export function createInitialHadithLibraryState(): HadithLibraryState {
  return {
    version: 1,
    bookmarks: {},
    lastRead: null,
    readHadithsByBook: {},
    showEnglish: false,
    fontScale: 1.0,
  };
}

function getStorage(storageOverride?: Storage | null): Storage | null {
  if (storageOverride !== undefined) return storageOverride;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadHadithLibraryState(storageOverride?: Storage | null): HadithLibraryState {
  const storage = getStorage(storageOverride);
  if (!storage) return createInitialHadithLibraryState();
  try {
    const raw = storage.getItem(HADITH_LIBRARY_STORAGE_KEY);
    if (!raw) return createInitialHadithLibraryState();
    const parsed = JSON.parse(raw) as Partial<HadithLibraryState> | null;
    if (!parsed || typeof parsed !== 'object') return createInitialHadithLibraryState();
    return {
      version: 1,
      bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
      lastRead:
        parsed.lastRead &&
        typeof parsed.lastRead === 'object' &&
        Number.isFinite(parsed.lastRead.bookNumber) &&
        Number.isFinite(parsed.lastRead.hadithNumber)
          ? parsed.lastRead
          : null,
      readHadithsByBook:
        parsed.readHadithsByBook && typeof parsed.readHadithsByBook === 'object'
          ? parsed.readHadithsByBook
          : {},
      showEnglish: Boolean(parsed.showEnglish),
      fontScale: clampHadithFontScale(Number(parsed.fontScale ?? 1.0)),
    };
  } catch {
    return createInitialHadithLibraryState();
  }
}

export function saveHadithLibraryState(
  state: HadithLibraryState,
  storageOverride?: Storage | null
): void {
  const storage = getStorage(storageOverride);
  if (!storage) return;
  try {
    storage.setItem(HADITH_LIBRARY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleHadithBookmark(
  state: HadithLibraryState,
  payload: Omit<HadithBookmark, 'savedAt'>
): { added: boolean; nextState: HadithLibraryState } {
  const exists = Boolean(state.bookmarks[payload.hadithNumber]);
  const nextBookmarks = { ...state.bookmarks };
  if (exists) {
    delete nextBookmarks[payload.hadithNumber];
    return { added: false, nextState: { ...state, bookmarks: nextBookmarks } };
  }
  nextBookmarks[payload.hadithNumber] = {
    ...payload,
    savedAt: Date.now(),
  };
  return { added: true, nextState: { ...state, bookmarks: nextBookmarks } };
}

export function recordHadithRead(
  state: HadithLibraryState,
  bookNumber: number,
  hadithNumber: number
): HadithLibraryState {
  const prevList = state.readHadithsByBook[bookNumber] ?? [];
  const nextList = prevList.includes(hadithNumber)
    ? prevList
    : [...prevList, hadithNumber].slice(-600);
  return {
    ...state,
    lastRead: {
      bookNumber,
      hadithNumber,
      updatedAt: Date.now(),
    },
    readHadithsByBook: {
      ...state.readHadithsByBook,
      [bookNumber]: nextList,
    },
  };
}

// ---------------------------------------------------------------------------
// IndexedDB (Web/PWA) + Capacitor Filesystem (Android) Cache Layer
// ---------------------------------------------------------------------------

function openHadithIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function getNativeEditionPath(edition: BukhariEditionId): string {
  return `${NATIVE_DIR}/${edition}.min.json`;
}

export async function readCachedEditionRaw(edition: BukhariEditionId): Promise<{
  rawJson: string;
  byteSize: number;
} | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const path = getNativeEditionPath(edition);
      const res = await Filesystem.readFile({
        path,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      });
      const rawJson = typeof res.data === 'string' ? res.data : '';
      if (rawJson.length > 100) {
        return { rawJson, byteSize: rawJson.length };
      }
    } catch {
      return null;
    }
    return null;
  }

  const db = await openHadithIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(edition);
      req.onsuccess = () => {
        const rec = req.result as { rawJson?: string; byteSize?: number } | undefined;
        if (rec?.rawJson && rec.rawJson.length > 100) {
          resolve({ rawJson: rec.rawJson, byteSize: rec.byteSize ?? rec.rawJson.length });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedEditionRaw(
  edition: BukhariEditionId,
  rawJson: string,
  byteSize: number
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Filesystem.writeFile({
      path: getNativeEditionPath(edition),
      data: rawJson,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      recursive: true,
    });
    return;
  }

  const db = await openHadithIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put({
        id: edition,
        rawJson,
        byteSize,
        savedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteCachedEdition(edition: BukhariEditionId): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.deleteFile({
        path: getNativeEditionPath(edition),
        directory: Directory.Data,
      });
    } catch {
      // Ignore missing file
    }
    return;
  }

  const db = await openHadithIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(edition);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getHadithCacheStatus(): Promise<HadithCacheStatus> {
  if (Capacitor.isNativePlatform()) {
    const check = async (edition: BukhariEditionId) => {
      try {
        const stat = await Filesystem.stat({
          path: getNativeEditionPath(edition),
          directory: Directory.Data,
        });
        return stat.size > 100 ? { cached: true, bytes: stat.size } : { cached: false, bytes: 0 };
      } catch {
        return { cached: false, bytes: 0 };
      }
    };
    const [ar, en] = await Promise.all([check('ara-bukhari'), check('eng-bukhari')]);
    return { arCached: ar.cached, arBytes: ar.bytes, enCached: en.cached, enBytes: en.bytes };
  }

  const db = await openHadithIdb();
  if (!db) return { arCached: false, arBytes: 0, enCached: false, enBytes: 0 };

  const readMeta = (edition: BukhariEditionId) =>
    new Promise<{ cached: boolean; bytes: number }>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(edition);
        req.onsuccess = () => {
          const rec = req.result as { byteSize?: number; rawJson?: string } | undefined;
          if (rec?.rawJson && rec.rawJson.length > 100) {
            resolve({ cached: true, bytes: rec.byteSize ?? rec.rawJson.length });
          } else {
            resolve({ cached: false, bytes: 0 });
          }
        };
        req.onerror = () => resolve({ cached: false, bytes: 0 });
      } catch {
        resolve({ cached: false, bytes: 0 });
      }
    });

  const [ar, en] = await Promise.all([readMeta('ara-bukhari'), readMeta('eng-bukhari')]);
  return { arCached: ar.cached, arBytes: ar.bytes, enCached: en.cached, enBytes: en.bytes };
}

export function parseBukhariPayload(rawJson: string): BukhariHadith[] {
  const parsed = JSON.parse(rawJson) as RawBukhariPayload;
  if (!parsed || !Array.isArray(parsed.hadiths)) return [];

  const result: BukhariHadith[] = [];
  for (const item of parsed.hadiths) {
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    const hadithNumber = Number(item.hadithnumber);
    const bookNumber = Number(item.reference?.book ?? 0);
    if (!text || !Number.isFinite(hadithNumber) || hadithNumber <= 0 || bookNumber < 1 || bookNumber > 97) {
      continue;
    }
    result.push({
      hadithNumber,
      arabicNumber: Number(item.arabicnumber ?? hadithNumber),
      bookNumber,
      hadithInBook: Number(item.reference?.hadith ?? 0),
      textAr: text,
    });
  }
  return result;
}

export function parseEnglishMap(rawJson: string): Map<number, string> {
  const parsed = JSON.parse(rawJson) as RawBukhariPayload;
  const map = new Map<number, string>();
  if (!parsed || !Array.isArray(parsed.hadiths)) return map;
  for (const item of parsed.hadiths) {
    const num = Number(item.hadithnumber);
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    if (Number.isFinite(num) && num > 0 && text) {
      map.set(num, text);
    }
  }
  return map;
}

export async function downloadAndCacheEdition(
  edition: BukhariEditionId,
  options?: {
    onProgress?: (progress: HadithDownloadProgress) => void;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
  }
): Promise<{ rawJson: string; byteSize: number }> {
  const url = edition === 'ara-bukhari' ? BUKHARI_AR_URL : BUKHARI_EN_URL;
  const fetchFn = options?.fetchImpl ?? fetch;
  const res = await fetchFn(url, { signal: options?.signal });
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }

  const contentLengthHeader = Number(res.headers.get('content-length') || 0);
  const expectedTotal =
    contentLengthHeader > 0 ? contentLengthHeader : EDITION_APPROX_BYTES[edition];

  let rawJson = '';
  let byteSize = 0;

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    const chunks: string[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        byteSize += value.byteLength;
        chunks.push(decoder.decode(value, { stream: true }));
        options?.onProgress?.({
          edition,
          loadedBytes: byteSize,
          totalBytes: Math.max(expectedTotal, byteSize),
          percent: Math.min(99, Math.round((byteSize / Math.max(expectedTotal, byteSize)) * 100)),
        });
      }
    }
    chunks.push(decoder.decode());
    rawJson = chunks.join('');
  } else {
    rawJson = await res.text();
    byteSize = rawJson.length;
  }

  await writeCachedEditionRaw(edition, rawJson, byteSize);
  options?.onProgress?.({
    edition,
    loadedBytes: byteSize,
    totalBytes: byteSize,
    percent: 100,
  });

  return { rawJson, byteSize };
}

/**
 * Deterministic Hadith of the Day picker based on calendar date (YYYY-MM-DD).
 */
export function getHadithOfTheDay(
  hadiths: readonly BukhariHadith[],
  date: Date = new Date()
): BukhariHadith | null {
  if (hadiths.length === 0) return null;
  const dateSeed =
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const preferredNumber =
    CURATED_DAILY_HADITH_NUMBERS[dateSeed % CURATED_DAILY_HADITH_NUMBERS.length];
  const found = hadiths.find((h) => h.hadithNumber === preferredNumber);
  if (found) return found;
  return hadiths[dateSeed % hadiths.length];
}

// WeakMap cache so normalized Arabic strings are computed once per BukhariHadith object
const NORMALIZED_TEXT_CACHE = new WeakMap<BukhariHadith, string>();

function getNormalizedHadithText(hadith: BukhariHadith): string {
  let cached = NORMALIZED_TEXT_CACHE.get(hadith);
  if (cached === undefined) {
    cached = normalizeArabicForHadithSearch(hadith.textAr);
    NORMALIZED_TEXT_CACHE.set(hadith, cached);
  }
  return cached;
}

/**
 * Instant diacritic-insensitive search across all Bukhari hadiths:
 * - Supports exact hadith number (`#1`, `1`, `7563`)
 * - Supports Arabic keyword or narrator search (ignoring tashkeel & hamza variants)
 * - Supports English keyword search when English edition is loaded
 */
export function searchBukhariHadiths(
  hadiths: readonly BukhariHadith[],
  rawQuery: string,
  englishMap?: ReadonlyMap<number, string> | null,
  limit = 60
): BukhariHadith[] {
  const trimmed = rawQuery.trim();
  if (!trimmed || hadiths.length === 0) return [];

  // Exact hadith number lookup (#123 or 123 or Arabic-Indic numerals)
  const asciiDigits = trimmed
    .replace(/^#/, '')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (/^\d{1,4}$/.test(asciiDigits)) {
    const targetNum = Number(asciiDigits);
    const exact = hadiths.filter(
      (h) => h.hadithNumber === targetNum || h.arabicNumber === targetNum
    );
    if (exact.length > 0) return exact.slice(0, limit);
  }

  const normalizedQuery = normalizeArabicForHadithSearch(trimmed);
  const lowerEnQuery = trimmed.toLowerCase();
  const isLatinQuery = /^[a-z0-9\s'"\-]+$/i.test(trimmed);

  const hits: BukhariHadith[] = [];
  for (let i = 0; i < hadiths.length; i += 1) {
    const h = hadiths[i];
    if (isLatinQuery && englishMap) {
      const en = englishMap.get(h.hadithNumber);
      if (en && en.toLowerCase().includes(lowerEnQuery)) {
        hits.push(h);
        if (hits.length >= limit) break;
      }
      continue;
    }

    if (normalizedQuery && getNormalizedHadithText(h).includes(normalizedQuery)) {
      hits.push(h);
      if (hits.length >= limit) break;
    }
  }
  return hits;
}

export function formatMegabytes(bytes: number, isArabic: boolean = false): string {
  const num = !Number.isFinite(bytes) || bytes <= 0 ? '0.0' : (bytes / (1024 * 1024)).toFixed(1);
  if (isArabic) {
    const arNum = num.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace('.', '٫');
    return `${arNum} ميجابايت`;
  }
  return `${num} MB`;
}
