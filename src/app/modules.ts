// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Core learning modules ("workspaces") and the learner's saved selection.
 * Pure + storage-only: no React, no UI imports, so it never pulls module code upfront.
 */

export type ModuleId = 'languages' | 'quran' | 'hadith' | 'nahw' | 'literacy' | 'science';

export const MODULE_IDS: readonly ModuleId[] = ['languages', 'literacy', 'quran', 'hadith', 'nahw', 'science'];

/** Hidden from home launcher, onboarding picker, and module switcher (underlying code preserved). */
export const HIDDEN_MODULE_IDS: readonly ModuleId[] = ['hadith', 'nahw'];

/** Immediately unlocked core modules for all learners. */
export const CORE_UNLOCKED_MODULE_IDS: readonly ModuleId[] = ['languages', 'quran'];

/** Secondary specialties gated behind Languages progression (or Advanced Settings toggle). */
export const GATED_MODULE_IDS: readonly ModuleId[] = ['literacy', 'science'];

/** Visible modules in canonical launcher/switcher order (core unlocked first, then gated). */
export const VISIBLE_MODULE_IDS: readonly ModuleId[] = ['languages', 'quran', 'literacy', 'science'];

/** Number of completed Languages levels required to unlock secondary specialties. */
export const SECONDARY_UNLOCK_REQUIRED_LEVELS = 3;

export const SELECTED_MODULES_STORAGE_KEY = 'tb.selectedModules.v1';
export const SELECTED_MODULES_EVENT = 'tb:selected-modules-changed';
export const MODULES_CUSTOMIZED_STORAGE_KEY = 'tb.modulesCustomized.v1';
export const MODULES_MIGRATION_V1_KEY = 'tb.modulesMigratedCore.v1';
export const UNLOCK_SECONDARY_MODULES_STORAGE_KEY = 'tb.unlockSecondaryModules.v1';
export const UNLOCK_SECONDARY_MODULES_EVENT = 'tb:secondary-modules-override';
export const HADITH_SECRET_VAULT_STORAGE_KEY = 'tb.secretVault.hadith.v1';
export const HADITH_SECRET_VAULT_EVENT = 'tb:secret-vault-hadith';
export const HADITH_SECRET_VAULT_COST = 2500;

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

export interface ModuleAccessState {
  id: ModuleId;
  hidden: boolean;
  gated: boolean;
  unlocked: boolean;
  progress: number;
  required: number;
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

export function isModuleHidden(id: ModuleId): boolean {
  return (HIDDEN_MODULE_IDS as readonly string[]).includes(id);
}

export function isModuleGated(id: ModuleId): boolean {
  return (GATED_MODULE_IDS as readonly string[]).includes(id);
}

/** Secret Vault Easter egg: checks whether the learner unlocked Sahih al-Bukhari via 2,500 Bridge Coins. */
export function isHadithVaultUnlocked(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): boolean {
  try {
    return storage?.getItem(HADITH_SECRET_VAULT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setHadithVaultUnlocked(
  unlocked: boolean,
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()
): boolean {
  try {
    if (unlocked) storage?.setItem(HADITH_SECRET_VAULT_STORAGE_KEY, 'true');
    else storage?.removeItem(HADITH_SECRET_VAULT_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(HADITH_SECRET_VAULT_EVENT, { detail: { unlocked } }));
    }
  } catch {
    // Ignore event dispatch errors
  }
  return unlocked;
}

export function isSecondaryModulesOverrideEnabled(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): boolean {
  try {
    return storage?.getItem(UNLOCK_SECONDARY_MODULES_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSecondaryModulesOverride(
  enabled: boolean,
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()
): boolean {
  try {
    if (enabled) storage?.setItem(UNLOCK_SECONDARY_MODULES_STORAGE_KEY, 'true');
    else storage?.removeItem(UNLOCK_SECONDARY_MODULES_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(UNLOCK_SECONDARY_MODULES_EVENT, { detail: { enabled } }));
    }
  } catch {
    // Ignore event dispatch errors
  }
  return enabled;
}

/** Counts completed Languages levels across both Classic progression and Cognitive Path storage. */
export function getCompletedLanguagesLevelCount(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): number {
  let classicCount = 0;
  let cognitiveCount = 0;
  try {
    const rawProg = storage?.getItem('tb.progressionState');
    if (rawProg) {
      const parsed = JSON.parse(rawProg) as { completedLessonIds?: unknown };
      if (Array.isArray(parsed?.completedLessonIds)) {
        classicCount = parsed.completedLessonIds.length;
      }
    }
  } catch {
    // Ignore malformed progression state
  }
  try {
    const rawCog = storage?.getItem('tb.cognitivePath.v1');
    if (rawCog) {
      const parsed = JSON.parse(rawCog) as {
        byLang?: Record<string, Record<string, { stars?: number }>>;
      };
      if (parsed?.byLang && typeof parsed.byLang === 'object') {
        for (const langMap of Object.values(parsed.byLang)) {
          if (!langMap || typeof langMap !== 'object') continue;
          let langDone = 0;
          for (const rec of Object.values(langMap)) {
            if (rec && typeof rec.stars === 'number' && rec.stars >= 1) {
              langDone += 1;
            }
          }
          if (langDone > cognitiveCount) cognitiveCount = langDone;
        }
      }
    }
  } catch {
    // Ignore malformed cognitive path state
  }
  return Math.max(classicCount, cognitiveCount);
}

/** Computes visibility, lock state, and unlock progress for any module. */
export function getModuleAccessState(
  id: ModuleId,
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): ModuleAccessState {
  const hidden = isModuleHidden(id);
  const gated = isModuleGated(id);
  const required = gated ? SECONDARY_UNLOCK_REQUIRED_LEVELS : 0;
  if (hidden) {
    return { id, hidden: true, gated: false, unlocked: false, progress: 0, required: 0 };
  }
  if (!gated) {
    return { id, hidden: false, gated: false, unlocked: true, progress: 0, required: 0 };
  }
  const completed = getCompletedLanguagesLevelCount(storage);
  const progress = Math.min(required, completed);
  const userPicked = loadSelectedModules(storage).includes(id);
  const unlocked = userPicked || isSecondaryModulesOverrideEnabled(storage) || completed >= required;
  return { id, hidden: false, gated: true, unlocked, progress, required };
}

/** Marks that the learner explicitly customized their module list in Settings. */
export function markModulesCustomized(
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): void {
  try {
    storage?.setItem(MODULES_CUSTOMIZED_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * One-time migration guard: restores ["languages", "quran"] for devices whose
 * tb.selectedModules.v1 was stuck at ["languages"] from an earlier bug, unless
 * the learner explicitly customized modules in Settings (tb.modulesCustomized.v1).
 */
export function migrateStuckSelectedModules(
  storage: Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem'>> | null = safeStorage()
): ModuleId[] | null {
  if (!storage) return null;
  try {
    if (storage.getItem(MODULES_MIGRATION_V1_KEY) === 'true') return null;
    const isCustomized = storage.getItem(MODULES_CUSTOMIZED_STORAGE_KEY) === 'true';
    const raw = storage.getItem(SELECTED_MODULES_STORAGE_KEY);
    let restored: ModuleId[] | null = null;
    if (!isCustomized && raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const normalized = normalizeModules(parsed);
        if (normalized.length === 1 && normalized[0] === 'languages') {
          restored = [...CORE_UNLOCKED_MODULE_IDS];
          storage.setItem?.(SELECTED_MODULES_STORAGE_KEY, JSON.stringify(restored));
        }
      }
    }
    storage.setItem?.(MODULES_MIGRATION_V1_KEY, 'true');
    return restored;
  } catch {
    return null;
  }
}

/** Returns the visible modules tailored to the user's onboarding/settings selection, or core primary modules (Languages & Quran) by default. */
export function getDisplayedModuleIds(
  storage: Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem'>> | null = safeStorage()
): ModuleId[] {
  const selected = loadSelectedModules(storage).filter((id) => !isModuleHidden(id));
  if (selected.length === 0) return [...CORE_UNLOCKED_MODULE_IDS];
  return VISIBLE_MODULE_IDS.filter((id) => selected.includes(id));
}

/** Dedupes, drops unknown ids, and keeps the canonical module order. */
export function normalizeModules(ids: readonly unknown[]): ModuleId[] {
  const set = new Set(ids.filter(isModuleId));
  return MODULE_IDS.filter((id) => set.has(id));
}

export function loadSelectedModules(
  storage: Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem'>> | null = safeStorage()
): ModuleId[] {
  try {
    const migrated = migrateStuckSelectedModules(storage);
    if (migrated) return migrated;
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
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SELECTED_MODULES_EVENT, { detail: { ids: normalized } }));
    }
  } catch {
    // Ignore event dispatch errors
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
