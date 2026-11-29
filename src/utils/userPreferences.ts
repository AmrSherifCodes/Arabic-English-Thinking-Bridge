// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export const USER_PREFS_STORAGE_KEY = 'tb.userPrefs.v1';

export type PreferredDoor = 'languages' | 'quran' | 'hadith' | 'nahw' | 'literacy';
export type PrefFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type DailyGoalMinutes = 5 | 10 | 15;

export type DiscoveryFeatureId =
  | 'quran'
  | 'hadith'
  | 'nahw'
  | 'literacy'
  | 'live-translator'
  | 'lightning-blitz'
  | 'word-bank'
  | 'story-mode'
  | 'travel-sprint';

export interface UserPreferences {
  displayName: string;
  dailyGoalMinutes: DailyGoalMinutes;
  onboardingCompleted: boolean;
  preferredDoor: PreferredDoor | null;
  simpleMode: boolean;
  targetLanguage: string;
  fontSize: PrefFontSize;
  quranReciter: string;
  quranBitrate: 64 | 128;
  /** Map of featureId -> last visited epoch timestamp (ms) */
  visitedFeatures: Record<string, number>;
  /** Map of featureId -> total visit count */
  featureVisitCounts: Record<string, number>;
  updatedAt: number;
}

export interface DiscoveryFeature {
  id: DiscoveryFeatureId;
  titleAr: string;
  titleEn: string;
  teaserAr: string;
  teaserEn: string;
  emoji: string;
  accentClass: string;
}

export const DISCOVERY_FEATURES: readonly DiscoveryFeature[] = [
  {
    id: 'quran',
    titleAr: 'القرآن الكريم',
    titleEn: 'Holy Quran',
    teaserAr: 'جرّب النهارده: استمع واحفظ صفحة من القرآن الكريم بخط مريح وصوت نقي بدون إنترنت.',
    teaserEn: 'Try today: Listen, read, and memorize a Quran page offline with calm recitations.',
    emoji: '📖',
    accentClass: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  },
  {
    id: 'hadith',
    titleAr: 'صحيح البخاري',
    titleEn: 'Sahih al-Bukhari',
    teaserAr: 'جرّب النهارده: اقرأ حديثاً من صحيح البخاري واستكشف السند المصوّر بسهولة.',
    teaserEn: 'Try today: Read a Prophetic narration from Sahih al-Bukhari with visual Sanad.',
    emoji: '📜',
    accentClass: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  },
  {
    id: 'nahw',
    titleAr: 'تعلّم النحو',
    titleEn: 'Learn Nahw',
    teaserAr: 'جرّب النهارده: أتقن قاعدة نحوية عربية في دقيقتين بأمثلة واضحة وبسيطة.',
    teaserEn: 'Try today: Master an Arabic grammar rule in 2 minutes with clear examples.',
    emoji: '✍️',
    accentClass: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
  },
  {
    id: 'literacy',
    titleAr: 'اتعلّم القراءة والكتابة',
    titleEn: 'Learn Reading & Writing',
    teaserAr: 'جرّب النهارده: تدريب صوتي ومرئي على الحروف والكلمات من أول خطوة بدون ضغط.',
    teaserEn: 'Try today: Voice-guided letter and word practice from step one at your own pace.',
    emoji: '🖊️',
    accentClass: 'border-teal-400/35 bg-teal-500/10 text-teal-200',
  },
  {
    id: 'live-translator',
    titleAr: 'المترجم الفوري',
    titleEn: 'Live Translator',
    teaserAr: 'جرّب النهارده: ترجم أي جملة عربي ⇄ إنجليزي فوراً على جهازك بدون إنترنت.',
    teaserEn: 'Try today: Translate Arabic ⇄ English phrases instantly on-device offline.',
    emoji: '🌐',
    accentClass: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
  },
  {
    id: 'lightning-blitz',
    titleAr: 'تحدي الـ ٦٠ ثانية',
    titleEn: '60-Second Blitz',
    teaserAr: 'جرّب النهارده: اختبر سرعة تفكيرك بالإنجليزي في تحدي ٦٠ ثانية حماسي!',
    teaserEn: 'Try today: Test your instant English reflex in a fast 60-second sprint!',
    emoji: '⚡',
    accentClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  },
  {
    id: 'word-bank',
    titleAr: 'بنك الكلمات',
    titleEn: 'Word Bank',
    teaserAr: 'جرّب النهارده: راجع كلماتك المحفوظة واسمع نطقها الصحيح بضغطة واحدة.',
    teaserEn: 'Try today: Review your personal vocabulary bank with crisp offline audio.',
    emoji: '🗂️',
    accentClass: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-200',
  },
  {
    id: 'story-mode',
    titleAr: 'وضع القصة التفاعلي',
    titleEn: 'Interactive Story Mode',
    teaserAr: 'جرّب النهارده: عِش مغامرة مسافر في برلين أو لندن أو باريس أو مدريد أو روما من A0 لحد C1.',
    teaserEn: 'Try today: Live an interactive traveler story across Berlin, London, Paris, Madrid, or Rome.',
    emoji: '🎬',
    accentClass: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  },
  {
    id: 'travel-sprint',
    titleAr: 'سباق السفر',
    titleEn: 'Travel Sprint',
    teaserAr: 'جرّب النهارده: تدرّب على أهم جمل المطار والفندق والسفر في ٢١ يوماً عملياً.',
    teaserEn: 'Try today: Practice essential airport, hotel, and travel English in quick daily drills.',
    emoji: '✈️',
    accentClass: 'border-violet-400/35 bg-violet-500/10 text-violet-200',
  },
] as const;

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  displayName: '',
  dailyGoalMinutes: 5,
  onboardingCompleted: false,
  preferredDoor: null,
  simpleMode: false,
  targetLanguage: 'en',
  fontSize: 'md',
  quranReciter: 'Alafasy_128kbps',
  quranBitrate: 128,
  visitedFeatures: {},
  featureVisitCounts: {},
  updatedAt: 0,
};

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function isValidDoor(val: unknown): val is PreferredDoor {
  return (
    val === 'languages' ||
    val === 'quran' ||
    val === 'hadith' ||
    val === 'nahw' ||
    val === 'literacy'
  );
}

function isValidFontSize(val: unknown): val is PrefFontSize {
  return val === 'sm' || val === 'md' || val === 'lg' || val === 'xl';
}

function isValidDailyGoal(val: unknown): val is DailyGoalMinutes {
  return val === 5 || val === 10 || val === 15;
}

function sanitizeDisplayName(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, 32);
}

function sanitizeNumberRecord(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const num = Number(v);
    if (typeof k === 'string' && k.length > 0 && Number.isFinite(num) && num >= 0) {
      result[k] = num;
    }
  }
  return result;
}

/**
 * Loads consolidated user preferences from `tb.userPrefs.v1`, hydrating from
 * legacy keys if `tb.userPrefs.v1` has not been created yet.
 */
export function loadUserPreferences(storage?: Storage | null): UserPreferences {
  const store = storage === undefined ? getDefaultStorage() : storage;
  const base: UserPreferences = {
    ...DEFAULT_USER_PREFERENCES,
    visitedFeatures: {},
    featureVisitCounts: {},
  };
  if (!store) return base;

  try {
    const raw = store.getItem(USER_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        displayName: sanitizeDisplayName(parsed.displayName),
        dailyGoalMinutes: isValidDailyGoal(parsed.dailyGoalMinutes) ? parsed.dailyGoalMinutes : 5,
        onboardingCompleted: Boolean(parsed.onboardingCompleted),
        preferredDoor: isValidDoor(parsed.preferredDoor) ? parsed.preferredDoor : null,
        simpleMode: Boolean(parsed.simpleMode),
        targetLanguage:
          typeof parsed.targetLanguage === 'string' && parsed.targetLanguage.trim()
            ? parsed.targetLanguage.trim()
            : 'en',
        fontSize: isValidFontSize(parsed.fontSize) ? parsed.fontSize : 'md',
        quranReciter:
          typeof parsed.quranReciter === 'string' && parsed.quranReciter.trim()
            ? parsed.quranReciter.trim()
            : DEFAULT_USER_PREFERENCES.quranReciter,
        quranBitrate: parsed.quranBitrate === 64 ? 64 : 128,
        visitedFeatures: sanitizeNumberRecord(parsed.visitedFeatures),
        featureVisitCounts: sanitizeNumberRecord(parsed.featureVisitCounts),
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
      };
    }

    // Hydrate from legacy individual keys on first read
    const legacyDoor = store.getItem('tb.preferredDoor') || store.getItem('tb.preferredDoor.v1');
    const legacyUiMode = store.getItem('tb.ui_mode');
    const legacyTargetLang = store.getItem('tb.targetLang');
    const legacyReciter = store.getItem('tb.quran.reciter.v1');

    return {
      ...base,
      preferredDoor: isValidDoor(legacyDoor) ? legacyDoor : null,
      simpleMode: legacyUiMode === 'simple',
      targetLanguage: legacyTargetLang || 'en',
      quranReciter: legacyReciter || base.quranReciter,
    };
  } catch {
    return base;
  }
}

export function saveUserPreferences(
  prefs: UserPreferences,
  storage?: Storage | null
): UserPreferences {
  const store = storage === undefined ? getDefaultStorage() : storage;
  const normalized: UserPreferences = {
    displayName: sanitizeDisplayName(prefs.displayName),
    dailyGoalMinutes: isValidDailyGoal(prefs.dailyGoalMinutes) ? prefs.dailyGoalMinutes : 5,
    onboardingCompleted: Boolean(prefs.onboardingCompleted),
    preferredDoor: isValidDoor(prefs.preferredDoor) ? prefs.preferredDoor : null,
    simpleMode: Boolean(prefs.simpleMode),
    targetLanguage: prefs.targetLanguage || 'en',
    fontSize: isValidFontSize(prefs.fontSize) ? prefs.fontSize : 'md',
    quranReciter: prefs.quranReciter || DEFAULT_USER_PREFERENCES.quranReciter,
    quranBitrate: prefs.quranBitrate === 64 ? 64 : 128,
    visitedFeatures: sanitizeNumberRecord(prefs.visitedFeatures),
    featureVisitCounts: sanitizeNumberRecord(prefs.featureVisitCounts),
    updatedAt: prefs.updatedAt || Date.now(),
  };

  if (store) {
    try {
      store.setItem(USER_PREFS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function updateUserPreferences(
  patch: Partial<UserPreferences>,
  storage?: Storage | null
): UserPreferences {
  const current = loadUserPreferences(storage);
  const next: UserPreferences = {
    ...current,
    ...patch,
    visitedFeatures: patch.visitedFeatures
      ? { ...current.visitedFeatures, ...patch.visitedFeatures }
      : current.visitedFeatures,
    featureVisitCounts: patch.featureVisitCounts
      ? { ...current.featureVisitCounts, ...patch.featureVisitCounts }
      : current.featureVisitCounts,
    updatedAt: Date.now(),
  };
  return saveUserPreferences(next, storage);
}

/**
 * Records a feature visit (both timestamp in `visitedFeatures` and count in `featureVisitCounts`)
 * and persists immediately into `tb.userPrefs.v1`.
 */
export function recordFeatureVisit(
  featureId: string,
  nowMs = Date.now(),
  storage?: Storage | null
): UserPreferences {
  const current = loadUserPreferences(storage);
  const nextCount = (current.featureVisitCounts[featureId] || 0) + 1;
  return saveUserPreferences(
    {
      ...current,
      visitedFeatures: {
        ...current.visitedFeatures,
        [featureId]: Math.floor(nowMs),
      },
      featureVisitCounts: {
        ...current.featureVisitCounts,
        [featureId]: nextCount,
      },
      updatedAt: Math.floor(nowMs),
    },
    storage
  );
}

export interface DiscoveryPickOptions {
  excludeIds?: string[];
  nowMs?: number;
}

/**
 * Smart weighted-discovery picker for "جرّب حاجة جديدة":
 * 1. Strictly prioritizes unvisited features (never visited or count === 0).
 * 2. Among visited features, prioritizes least-recently-used (oldest timestamp)
 *    weighted with lower visit count.
 * 3. Deterministic tie-breaking by catalog order so behavior is predictable & testable.
 */
export function pickNextDiscoveryFeature(
  prefs: Pick<UserPreferences, 'visitedFeatures' | 'featureVisitCounts'>,
  options: DiscoveryPickOptions = {}
): DiscoveryFeature {
  const exclude = new Set(options.excludeIds || []);
  const nowMs = options.nowMs ?? Date.now();

  const candidates = DISCOVERY_FEATURES.filter((f) => !exclude.has(f.id));
  const pool = candidates.length > 0 ? candidates : [...DISCOVERY_FEATURES];

  // Partition into unvisited vs visited
  const unvisited = pool.filter((f) => {
    const ts = prefs.visitedFeatures[f.id] || 0;
    const count = prefs.featureVisitCounts[f.id] || 0;
    return ts <= 0 && count <= 0;
  });

  if (unvisited.length > 0) {
    return unvisited[0];
  }

  // All candidates visited: compute recency + frequency weight (higher = better to suggest)
  let best = pool[0];
  let bestWeight = -Infinity;

  for (const feature of pool) {
    const lastTs = prefs.visitedFeatures[feature.id] || 0;
    const visitCount = Math.max(1, prefs.featureVisitCounts[feature.id] || 1);
    const hoursSinceVisit = Math.max(0, (nowMs - lastTs) / (1000 * 60 * 60));
    // Prioritize least-recently-used strongly, damped gently by visit frequency
    const weight = (hoursSinceVisit + 1) / Math.sqrt(visitCount);
    if (weight > bestWeight + 1e-9) {
      bestWeight = weight;
      best = feature;
    }
  }

  return best;
}
