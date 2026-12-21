// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Core learning modules ("workspaces") and the learner's saved selection.
 * Pure + storage-only: no React, no UI imports, so it never pulls module code upfront.
 */

export type ModuleId = 'languages' | 'quran' | 'hadith' | 'nahw' | 'literacy' | 'science';

export const MODULE_IDS: readonly ModuleId[] = ['languages', 'literacy', 'quran', 'hadith', 'nahw', 'science'];

export const SELECTED_MODULES_STORAGE_KEY = 'tb.selectedModules.v1';

export interface ModuleMeta {
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  offlineBadgeAr: string;
  offlineBadgeEn: string;
  offlineTone: 'full' | 'hybrid';
  path: string;
}

export const MODULE_META: Record<ModuleId, ModuleMeta> = {
  languages: {
    ar: 'اللغات',
    en: 'Languages',
    subAr: 'إنجليزي، ألماني، تركي والمزيد',
    subEn: 'English, German, Turkish & more',
    offlineBadgeAr: 'أوفلاين بالكامل',
    offlineBadgeEn: '100% Offline',
    offlineTone: 'full',
    path: '/languages',
  },
  literacy: {
    ar: 'محو الأمية وكي جي',
    en: 'Literacy & KG',
    subAr: 'الحروف، الأصوات والقراءة من الصفر',
    subEn: 'Letters, phonics & early reading',
    offlineBadgeAr: 'أوفلاين بالكامل',
    offlineBadgeEn: '100% Offline',
    offlineTone: 'full',
    path: '/literacy',
  },
  quran: {
    ar: 'القرآن الكريم',
    en: 'Holy Quran',
    subAr: 'مصحف المدينة ٦٠٤ صفحة وتحفيظ',
    subEn: '604-page Madani Mushaf & Hifz',
    offlineBadgeAr: 'المصحف أوفلاين · التلاوة اختياري',
    offlineBadgeEn: 'Mushaf Offline · Audio Optional',
    offlineTone: 'hybrid',
    path: '/quran',
  },
  hadith: {
    ar: 'صحيح البخاري',
    en: 'Sahih al-Bukhari',
    subAr: 'أحاديث نبوية مختارة بشرح مبسّط',
    subEn: 'Authentic Hadith with clear notes',
    offlineBadgeAr: 'أهم الأبواب أوفلاين · الكامل اختياري',
    offlineBadgeEn: 'Core Offline · Full DB Optional',
    offlineTone: 'hybrid',
    path: '/hadith',
  },
  nahw: {
    ar: 'النحو العربي',
    en: 'Arabic Grammar',
    subAr: 'قواعد الإعراب واللغة العربية ببساطة',
    subEn: 'Arabic grammar & syntax made clear',
    offlineBadgeAr: 'أوفلاين بالكامل',
    offlineBadgeEn: '100% Offline',
    offlineTone: 'full',
    path: '/nahw',
  },
  science: {
    ar: 'علوم+ (كيمياء)',
    en: 'Science+ (Chem)',
    subAr: 'الجدول الدوري والكيمياء التفاعلية',
    subEn: 'Periodic table & interactive chemistry',
    offlineBadgeAr: 'أوفلاين بالكامل',
    offlineBadgeEn: '100% Offline',
    offlineTone: 'full',
    path: '/science',
  },
};

export function isModuleId(value: unknown): value is ModuleId {
  return typeof value === 'string' && (MODULE_IDS as readonly string[]).includes(value);
}

/** Dedupes, drops unknown ids, and keeps the canonical module order. */
export function normalizeModules(ids: readonly unknown[]): ModuleId[] {
  const set = new Set(ids.filter(isModuleId));
  return MODULE_IDS.filter((id) => set.has(id));
}

export function loadSelectedModules(storage: Pick<Storage, 'getItem'> | null = safeStorage()): ModuleId[] {
  try {
    const raw = storage?.getItem(SELECTED_MODULES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? normalizeModules(parsed) : [];
  } catch {
    return [];
  }
}

export function saveSelectedModules(
  ids: readonly ModuleId[],
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()
): ModuleId[] {
  const normalized = normalizeModules(ids);
  try {
    if (normalized.length === 0) storage?.removeItem(SELECTED_MODULES_STORAGE_KEY);
    else storage?.setItem(SELECTED_MODULES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Storage full / private mode: selection stays in memory for this session
  }
  return normalized;
}

/** Best-effort prefill for returning learners from the legacy single "door" preference. */
export function legacyPreferredModule(storage: Pick<Storage, 'getItem'> | null = safeStorage()): ModuleId | null {
  try {
    const door = storage?.getItem('tb.preferredDoor');
    return isModuleId(door) ? door : null;
  } catch {
    return null;
  }
}

export function moduleFromPath(path: string): ModuleId | null {
  for (const id of MODULE_IDS) {
    if (MODULE_META[id].path === path) return id;
  }
  return null;
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
