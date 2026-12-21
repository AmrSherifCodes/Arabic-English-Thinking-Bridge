// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';

export type OptionalPackCode = 'ru' | 'el' | 'hi' | 'pt' | 'zh' | 'ja';
export type CorePackCode = 'en' | 'fr' | 'de' | 'it' | 'es' | 'tr' | 'ar-quran';

export interface OfflinePackInfo {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  bundled: boolean;
  installed: boolean;
  sizeMb: number;
  entries?: number;
  url?: string;
}

const PACK_INDEX_KEY = 'tb.offlineDictPacks.v1';
const CACHE_NAME = 'tb-dict-packs-v1';
const REMOTE_PACK_ORIGIN = 'https://tb-eg.vercel.app';

export const BUNDLED_CORE_PACKS: ReadonlyArray<Omit<OfflinePackInfo, 'installed'>> = [
  {
    id: 'core-ar-quran',
    code: 'ar-quran',
    nameAr: 'العربية والمصحف ومحو الأمية',
    nameEn: 'Arabic, Madinah Mushaf & Literacy',
    subtitleAr: '604 صفحة مصحف + القواعد + حروف كي جي',
    subtitleEn: '604-page Mushaf, Grammar & Literacy',
    bundled: true,
    sizeMb: 4.8,
  },
  {
    id: 'core-en',
    code: 'en',
    nameAr: 'الإنجليزية (المسار الكامل A0–C1)',
    nameEn: 'English (Full A0–C1 Track)',
    subtitleAr: 'قاموس كامل + صوت مصري وإنجليزي أوفلاين',
    subtitleEn: 'Full dictionary + offline neural audio',
    bundled: true,
    sizeMb: 3.1,
  },
  {
    id: 'core-fr',
    code: 'fr',
    nameAr: 'الفرنسية',
    nameEn: 'French',
    subtitleAr: 'قاموس ودروس أوفلاين',
    subtitleEn: 'Offline dictionary & lessons',
    bundled: true,
    sizeMb: 2.4,
  },
  {
    id: 'core-de',
    code: 'de',
    nameAr: 'الألمانية',
    nameEn: 'German',
    subtitleAr: 'قاموس كامل (20,133 كلمة + سويسري) أوفلاين',
    subtitleEn: 'Full dictionary (20,133 entries + Swiss/DACH)',
    bundled: true,
    sizeMb: 1.5,
  },
  {
    id: 'core-it',
    code: 'it',
    nameAr: 'الإيطالية',
    nameEn: 'Italian',
    subtitleAr: 'قاموس ودروس أوفلاين',
    subtitleEn: 'Offline dictionary & lessons',
    bundled: true,
    sizeMb: 2.7,
  },
  {
    id: 'core-es',
    code: 'es',
    nameAr: 'الإسبانية',
    nameEn: 'Spanish',
    subtitleAr: 'قاموس ودروس أوفلاين',
    subtitleEn: 'Offline dictionary & lessons',
    bundled: true,
    sizeMb: 2.7,
  },
  {
    id: 'core-tr',
    code: 'tr',
    nameAr: 'التركية',
    nameEn: 'Turkish',
    subtitleAr: 'قاموس كامل (16,740 كلمة) أوفلاين',
    subtitleEn: 'Full offline dictionary (16,740 entries)',
    bundled: true,
    sizeMb: 1.3,
  },
];

export const OPTIONAL_EXPANSION_PACKS: ReadonlyArray<{
  code: OptionalPackCode;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  sizeMb: number;
}> = [
  {
    code: 'ru',
    nameAr: 'الروسية',
    nameEn: 'Russian',
    subtitleAr: 'حزمة القاموس التوسعية (25,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (25,000 entries)',
    sizeMb: 2.66,
  },
  {
    code: 'el',
    nameAr: 'اليونانية',
    nameEn: 'Greek',
    subtitleAr: 'حزمة القاموس التوسعية (25,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (25,000 entries)',
    sizeMb: 2.23,
  },
  {
    code: 'pt',
    nameAr: 'البرتغالية',
    nameEn: 'Portuguese',
    subtitleAr: 'حزمة القاموس التوسعية (25,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (25,000 entries)',
    sizeMb: 1.96,
  },
  {
    code: 'hi',
    nameAr: 'الهندية',
    nameEn: 'Hindi',
    subtitleAr: 'حزمة القاموس التوسعية (25,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (25,000 entries)',
    sizeMb: 1.91,
  },
  {
    code: 'zh',
    nameAr: 'الصينية',
    nameEn: 'Chinese',
    subtitleAr: 'حزمة القاموس التوسعية (25,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (25,000 entries)',
    sizeMb: 1.78,
  },
  {
    code: 'ja',
    nameAr: 'اليابانية',
    nameEn: 'Japanese',
    subtitleAr: 'حزمة القاموس التوسعية (18,000 كلمة)',
    subtitleEn: 'Expansion dictionary pack (18,000 entries)',
    sizeMb: 2.82,
  },
];

interface StoredPackMeta {
  code: OptionalPackCode;
  sizeMb: number;
  entries: number;
  installedAt: number;
}

function readPackIndex(): Record<string, StoredPackMeta> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(PACK_INDEX_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePackIndex(index: Record<string, StoredPackMeta>): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PACK_INDEX_KEY, JSON.stringify(index));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function isOptionalPackCode(code: string): code is OptionalPackCode {
  return OPTIONAL_EXPANSION_PACKS.some((p) => p.code === code);
}

export function isPackInstalled(code: string): boolean {
  if (BUNDLED_CORE_PACKS.some((p) => p.code === code)) return true;
  const index = readPackIndex();
  return Boolean(index[code]);
}

export function getOfflinePackCatalog(): OfflinePackInfo[] {
  const index = readPackIndex();
  const core: OfflinePackInfo[] = BUNDLED_CORE_PACKS.map((p) => ({
    ...p,
    installed: true,
  }));
  const optional: OfflinePackInfo[] = OPTIONAL_EXPANSION_PACKS.map((p) => {
    const saved = index[p.code];
    return {
      id: `opt-${p.code}`,
      code: p.code,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      subtitleAr: p.subtitleAr,
      subtitleEn: p.subtitleEn,
      bundled: false,
      installed: Boolean(saved),
      sizeMb: saved?.sizeMb ?? p.sizeMb,
      entries: saved?.entries,
      url: `/packs/dict-${p.code}.json`,
    };
  });
  return [...core, ...optional];
}

export function getInstalledPackFootprintMb(): { coreMb: number; optionalMb: number; totalMb: number } {
  const catalog = getOfflinePackCatalog();
  const coreMb = Number(
    catalog
      .filter((p) => p.bundled)
      .reduce((sum, p) => sum + p.sizeMb, 0)
      .toFixed(1)
  );
  const optionalMb = Number(
    catalog
      .filter((p) => !p.bundled && p.installed)
      .reduce((sum, p) => sum + p.sizeMb, 0)
      .toFixed(1)
  );
  return { coreMb, optionalMb, totalMb: Number((coreMb + optionalMb).toFixed(1)) };
}

function getPackFetchUrl(code: OptionalPackCode): string {
  const relative = `/packs/dict-${code}.json`;
  try {
    if (Capacitor.isNativePlatform()) {
      return `${REMOTE_PACK_ORIGIN}${relative}`;
    }
  } catch {
    // Fallback to relative path on web
  }
  return relative;
}

function getNativePackPath(code: OptionalPackCode): string {
  return `packs/dict-${code}.json`;
}

function getSyntheticCacheUrl(code: OptionalPackCode): string {
  return `https://tb-packs-offline.local/packs/dict-${code}.json`;
}

async function savePackPayload(code: OptionalPackCode, jsonText: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Filesystem.writeFile({
      path: getNativePackPath(code),
      data: jsonText,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      recursive: true,
    });
    return;
  }
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(
      getSyntheticCacheUrl(code),
      new Response(jsonText, {
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      })
    );
  }
}

async function readPackPayload(code: OptionalPackCode): Promise<string | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await Filesystem.readFile({
        path: getNativePackPath(code),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      });
      return typeof res.data === 'string' ? res.data : null;
    }
    if (typeof caches !== 'undefined') {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(getSyntheticCacheUrl(code));
      if (hit) {
        return await hit.text();
      }
    }
  } catch {
    // Pack not stored locally yet
  }
  return null;
}

export async function downloadLanguagePack(
  code: OptionalPackCode,
  onProgress?: (percent: number) => void
): Promise<{ entries: number; sizeMb: number }> {
  onProgress?.(10);
  const url = getPackFetchUrl(code);
  const response = await fetch(url, { cache: 'force-cache' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while downloading ${code} pack`);
  }
  onProgress?.(55);
  const text = await response.text();
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error(`Invalid dictionary pack format for ${code}`);
  }
  onProgress?.(85);
  await savePackPayload(code, text);
  const bytes = new TextEncoder().encode(text).length;
  const sizeMb = Number((bytes / (1024 * 1024)).toFixed(2));
  const index = readPackIndex();
  index[code] = {
    code,
    sizeMb,
    entries: parsed.length,
    installedAt: Date.now(),
  };
  writePackIndex(index);
  onProgress?.(100);
  return { entries: parsed.length, sizeMb };
}

export async function removeLanguagePack(code: OptionalPackCode): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Filesystem.deleteFile({
        path: getNativePackPath(code),
        directory: Directory.Data,
      });
    } else if (typeof caches !== 'undefined') {
      const cache = await caches.open(CACHE_NAME);
      await cache.delete(getSyntheticCacheUrl(code));
    }
  } catch {
    // Ignore missing file on delete
  }
  const index = readPackIndex();
  delete index[code];
  writePackIndex(index);
}

/**
 * Loads an optional expansion dictionary from local offline storage first,
 * falling back to an on-demand fetch & cache when online. Never throws.
 */
export async function loadOptionalDictionaryPack<T = unknown>(code: OptionalPackCode): Promise<T[]> {
  // Node.js test/SSR fallback: read directly from public/packs/dict-<code>.json without bundling node:fs in web/Android
  if (typeof window === 'undefined' && typeof process !== 'undefined' && process.versions?.node) {
    try {
      const fsSpec = 'node:' + 'fs';
      const pathSpec = 'node:' + 'path';
      const fsMod = await import(/* @vite-ignore */ fsSpec);
      const pathMod = await import(/* @vite-ignore */ pathSpec);
      const filePath = pathMod.join(process.cwd(), 'public', 'packs', `dict-${code}.json`);
      if (fsMod.existsSync(filePath)) {
        const parsed = JSON.parse(fsMod.readFileSync(filePath, 'utf8'));
        if (Array.isArray(parsed)) return parsed as T[];
      }
    } catch {
      // Fall through
    }
  }

  try {
    const cached = await readPackPayload(code);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // Continue to network fetch fallback
  }

  if (typeof fetch === 'undefined') {
    return [];
  }

  try {
    const url = getPackFetchUrl(code);
    const response = await fetch(url);
    if (!response.ok) return [];
    const text = await response.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    // Cache silently for next offline session
    void savePackPayload(code, text).catch(() => {});
    const bytes = new TextEncoder().encode(text).length;
    const index = readPackIndex();
    index[code] = {
      code,
      sizeMb: Number((bytes / (1024 * 1024)).toFixed(2)),
      entries: parsed.length,
      installedAt: Date.now(),
    };
    writePackIndex(index);
    return parsed as T[];
  } catch {
    return [];
  }
}
