// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type {
  NpcMood,
  StoryCefrBand,
  StoryEpisode,
  StoryJournalEntry,
  StoryLanguage,
  StoryProgressState,
  StorySeason,
  StoryTimeOfDay,
  WordArticleGender,
  WordGloss,
  WordGlossaryMap,
} from './types';

export const STORY_PROGRESS_STORAGE_KEY = 'tb.storyProgress.v1';
export const STORY_JOURNAL_STORAGE_KEY = 'tb.storyJournal.v1';
export const DEFAULT_CAST_BOND = 25;

export const STORY_LANGUAGES: readonly StoryLanguage[] = ['de', 'en', 'fr', 'es', 'it'];

export const STORY_BANDS: readonly StoryCefrBand[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

export interface StoryCityMeta {
  lang: StoryLanguage;
  cityAr: string;
  cityTarget: string;
  countryAr: string;
  flag: string;
  ttsLang: string;
  langNameAr: string;
  hookAr: string;
  accentGradient: string;
  badgeColor: string;
}

export const STORY_CITY_META: Record<StoryLanguage, StoryCityMeta> = {
  de: {
    lang: 'de',
    cityAr: 'برلين',
    cityTarget: 'Berlin',
    countryAr: 'ألمانيا',
    flag: '🇩🇪',
    ttsLang: 'de-DE',
    langNameAr: 'الألمانية',
    hookAr: 'شنطتك ضاعت في مطار برلين، بطاريتك ٥٪، ومعاك عنوان واحد مكتوب بخط الإيد… عِش الرحلة من أول يوم لحد الطلاقة.',
    accentGradient: 'from-teal-950/85 via-[#0B1726] to-amber-500/20',
    badgeColor: 'text-amber-300 border-amber-400/35 bg-amber-500/15',
  },
  en: {
    lang: 'en',
    cityAr: 'لندن',
    cityTarget: 'London',
    countryAr: 'بريطانيا',
    flag: '🇬🇧',
    ttsLang: 'en-GB',
    langNameAr: 'الإنجليزية',
    hookAr: 'وصلت مطار هيثرو بشنطة ضايعة وبطارية ٥٪ وعنوان في ورقة… خطوة بخطوة هتبني حياتك في لندن بالإنجليزي الحقيقي.',
    accentGradient: 'from-slate-900 via-[#151A24] to-amber-700/25',
    badgeColor: 'text-sky-300 border-sky-400/35 bg-sky-500/15',
  },
  fr: {
    lang: 'fr',
    cityAr: 'باريس',
    cityTarget: 'Paris',
    countryAr: 'فرنسا',
    flag: '🇫🇷',
    ttsLang: 'fr-FR',
    langNameAr: 'الفرنسية',
    hookAr: 'في قلب مطار باريس، الشنطة اتأخرت والبطارية ٥٪ ومعاك ورقة فيها عنوان… اتكلم فرنسي طبيعي وابدأ حكايتك.',
    accentGradient: 'from-indigo-950/90 via-[#12162F] to-amber-400/20',
    badgeColor: 'text-indigo-300 border-indigo-400/35 bg-indigo-500/15',
  },
  es: {
    lang: 'es',
    cityAr: 'مدريد',
    cityTarget: 'Madrid',
    countryAr: 'إسبانيا',
    flag: '🇪🇸',
    ttsLang: 'es-ES',
    langNameAr: 'الإسبانية',
    hookAr: 'أول ليلة في مدريد: شنطة مفقودة، موبايل هيفصل شحن، وعنوان قديم… اتصرف بالإسباني واصنع أصحاب في المدينة.',
    accentGradient: 'from-orange-950/75 via-[#1C1418] to-amber-500/25',
    badgeColor: 'text-orange-300 border-orange-400/35 bg-orange-500/15',
  },
  it: {
    lang: 'it',
    cityAr: 'روما',
    cityTarget: 'Rome',
    countryAr: 'إيطاليا',
    flag: '🇮🇹',
    ttsLang: 'it-IT',
    langNameAr: 'الإيطالية',
    hookAr: 'وصلت روما لوحدك بشنطة ضايعة و٥٪ شحن وعنوان مكتوب بالإيد… عِش القصة بالإيطالي من أول فنجان قهوة لحد القمة.',
    accentGradient: 'from-amber-950/70 via-[#171412] to-emerald-600/20',
    badgeColor: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/15',
  },
};

export const NPC_MOOD_META: Record<
  NpcMood,
  { labelAr: string; emoji: string; chipClass: string }
> = {
  friendly: {
    labelAr: 'ودود',
    emoji: '🙂',
    chipClass: 'bg-[var(--surface-2)] text-[var(--ink)] border-[var(--border)]',
  },
  surprised: {
    labelAr: 'متفاجئ',
    emoji: '😮',
    chipClass: 'bg-[var(--gold-soft)] text-[var(--gold)] border-[var(--gold)]',
  },
  happy: {
    labelAr: 'مبسوط',
    emoji: '😊',
    chipClass: 'bg-[var(--fever-soft)] text-[var(--fever)] border-[var(--fever)]',
  },
  serious: {
    labelAr: 'جدي',
    emoji: '🧐',
    chipClass: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]',
  },
  laughing: {
    labelAr: 'بيضحك',
    emoji: '😄',
    chipClass: 'bg-[var(--gold-soft)] text-[var(--gold)] border-[var(--gold)]',
  },
};

export const TIME_OF_DAY_META: Record<
  StoryTimeOfDay,
  { labelAr: string; emoji: string; overlayClass: string }
> = {
  morning: {
    labelAr: 'صباح مشرق',
    emoji: '🌤️',
    overlayClass: 'from-amber-400/15 via-sky-500/10 to-transparent',
  },
  afternoon: {
    labelAr: 'ظهيرة المدينة',
    emoji: '☀️',
    overlayClass: 'from-amber-300/15 via-orange-400/10 to-transparent',
  },
  sunset: {
    labelAr: 'غروب دافئ',
    emoji: '🌇',
    overlayClass: 'from-orange-500/25 via-rose-500/15 to-transparent',
  },
  night: {
    labelAr: 'سهرة المدينة',
    emoji: '🌙',
    overlayClass: 'from-indigo-950/55 via-slate-900/35 to-amber-500/10',
  },
  rain: {
    labelAr: 'مطر ونيون',
    emoji: '🌧️',
    overlayClass: 'from-cyan-950/60 via-teal-950/40 to-amber-500/15',
  },
};

export const CITY_ATMOSPHERE_THEMES: Record<
  StoryLanguage,
  {
    baseGradient: string;
    glowClass: string;
    accentHex: string;
    stampCityLabel: string;
    skylineId: StoryLanguage;
  }
> = {
  de: {
    baseGradient: 'from-[#071B24] via-[#0B1424] to-[#1A1610]',
    glowClass: 'bg-teal-400/15',
    accentHex: '#2DD4BF',
    stampCityLabel: 'BERLIN',
    skylineId: 'de',
  },
  en: {
    baseGradient: 'from-[#181B22] via-[#1B1715] to-[#111827]',
    glowClass: 'bg-amber-500/15',
    accentHex: '#F59E0B',
    stampCityLabel: 'LONDON',
    skylineId: 'en',
  },
  fr: {
    baseGradient: 'from-[#141736] via-[#18162E] to-[#231B16]',
    glowClass: 'bg-indigo-400/20',
    accentHex: '#818CF8',
    stampCityLabel: 'PARIS',
    skylineId: 'fr',
  },
  es: {
    baseGradient: 'from-[#2A1510] via-[#1D1517] to-[#241A10]',
    glowClass: 'bg-orange-500/20',
    accentHex: '#FB923C',
    stampCityLabel: 'MADRID',
    skylineId: 'es',
  },
  it: {
    baseGradient: 'from-[#241B10] via-[#191512] to-[#0F1E1A]',
    glowClass: 'bg-amber-300/20',
    accentHex: '#FBBF24',
    stampCityLabel: 'ROME',
    skylineId: 'it',
  },
};

const seasonCache = new Map<StoryLanguage, StorySeason>();

/**
 * Dynamically lazy-loads only the selected language season so unused languages
 * never bloat the initial bundle or non-story views.
 */
export async function loadStorySeason(lang: StoryLanguage): Promise<StorySeason> {
  const cached = seasonCache.get(lang);
  if (cached) return cached;

  let season: StorySeason;
  switch (lang) {
    case 'de': {
      const mod = await import('./data/de');
      season = mod.DE_STORY_SEASON;
      break;
    }
    case 'en': {
      const mod = await import('./data/en');
      season = mod.EN_STORY_SEASON;
      break;
    }
    case 'fr': {
      const mod = await import('./data/fr');
      season = mod.FR_STORY_SEASON;
      break;
    }
    case 'es': {
      const mod = await import('./data/es');
      season = mod.ES_STORY_SEASON;
      break;
    }
    case 'it': {
      const mod = await import('./data/it');
      season = mod.IT_STORY_SEASON;
      break;
    }
    default: {
      const mod = await import('./data/en');
      season = mod.EN_STORY_SEASON;
      break;
    }
  }

  seasonCache.set(lang, season);
  return season;
}

export function resolveStoryLanguage(targetLang: string): StoryLanguage {
  const normalized = (targetLang || '').trim().toLowerCase();
  if ((STORY_LANGUAGES as readonly string[]).includes(normalized)) {
    return normalized as StoryLanguage;
  }
  return 'en';
}

export function getCefrBandIndex(band: string): number {
  const normalized = (band || '').trim().toUpperCase();
  if (normalized === 'PRE-A0' || normalized === 'A0') return 0;
  if (normalized === 'A1') return 1;
  if (normalized === 'A2') return 2;
  if (normalized === 'B1') return 3;
  if (normalized === 'B2') return 4;
  if (normalized === 'C1' || normalized === 'C2') return 5;
  return 0;
}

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

export function createEmptyStoryProgress(): StoryProgressState {
  return {
    completedEpisodes: {},
    rememberedChoices: {},
    castBonds: {},
    culturalSaves: [],
    totalXp: 0,
    freeBrowseUnlocked: false,
  };
}

export function loadStoryProgress(storage?: Storage | null): StoryProgressState {
  const store = storage === undefined ? getDefaultStorage() : storage;
  const fallback = createEmptyStoryProgress();
  if (!store) return fallback;

  try {
    const raw = store.getItem(STORY_PROGRESS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoryProgressState>;

    const completedEpisodes: StoryProgressState['completedEpisodes'] = {};
    if (parsed.completedEpisodes && typeof parsed.completedEpisodes === 'object') {
      for (const [id, rec] of Object.entries(parsed.completedEpisodes)) {
        if (rec && typeof rec === 'object') {
          completedEpisodes[id] = {
            completedAt: Number.isFinite(Number(rec.completedAt)) ? Number(rec.completedAt) : Date.now(),
            bestTrust: Number.isFinite(Number(rec.bestTrust)) ? Number(rec.bestTrust) : 50,
            xpEarned: Number.isFinite(Number(rec.xpEarned)) ? Number(rec.xpEarned) : 0,
          };
        }
      }
    }

    const rememberedChoices: Record<string, string> = {};
    if (parsed.rememberedChoices && typeof parsed.rememberedChoices === 'object') {
      for (const [k, v] of Object.entries(parsed.rememberedChoices)) {
        if (typeof k === 'string' && typeof v === 'string') {
          rememberedChoices[k] = v;
        }
      }
    }

    const castBonds: Record<string, number> = {};
    if (parsed.castBonds && typeof parsed.castBonds === 'object') {
      for (const [k, v] of Object.entries(parsed.castBonds)) {
        const num = Number(v);
        if (typeof k === 'string' && Number.isFinite(num)) {
          castBonds[k] = Math.min(100, Math.max(0, Math.round(num)));
        }
      }
    }

    const culturalSaves: string[] = Array.isArray(parsed.culturalSaves)
      ? Array.from(new Set(parsed.culturalSaves.filter((x): x is string => typeof x === 'string')))
      : [];

    const lastLang =
      typeof parsed.lastPlayedLang === 'string' &&
      (STORY_LANGUAGES as readonly string[]).includes(parsed.lastPlayedLang)
        ? (parsed.lastPlayedLang as StoryLanguage)
        : undefined;

    const lastBeatIdx = Number(parsed.lastPlayedBeatIndex);

    return {
      completedEpisodes,
      rememberedChoices,
      castBonds,
      culturalSaves,
      totalXp: Number.isFinite(Number(parsed.totalXp)) ? Math.max(0, Number(parsed.totalXp)) : 0,
      freeBrowseUnlocked: Boolean(parsed.freeBrowseUnlocked),
      lastPlayedLang: lastLang,
      lastPlayedEpisodeId:
        typeof parsed.lastPlayedEpisodeId === 'string' ? parsed.lastPlayedEpisodeId : undefined,
      lastPlayedBeatIndex:
        Number.isFinite(lastBeatIdx) && lastBeatIdx >= 0 ? Math.floor(lastBeatIdx) : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveStoryProgress(
  state: StoryProgressState,
  storage?: Storage | null
): StoryProgressState {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (store) {
    try {
      store.setItem(STORY_PROGRESS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  return state;
}

export function isEpisodeUnlocked(
  lang: StoryLanguage,
  band: StoryCefrBand,
  progress: StoryProgressState,
  userCefrLevel: string = 'A0',
  freeBrowseOverride?: boolean
): boolean {
  if (band === 'A0') return true;
  if (freeBrowseOverride ?? progress.freeBrowseUnlocked) return true;

  const bandIdx = getCefrBandIndex(band);
  const placementIdx = getCefrBandIndex(userCefrLevel);
  if (bandIdx <= placementIdx) return true;

  const prevBand = STORY_BANDS[bandIdx - 1];
  if (!prevBand) return true;
  const prevEpisodeId = `${lang}-${prevBand}`;
  return Boolean(progress.completedEpisodes[prevEpisodeId]);
}

export function recordStoryChoice(
  state: StoryProgressState,
  choiceKey: string,
  memoryTag: string,
  storage?: Storage | null
): StoryProgressState {
  const next: StoryProgressState = {
    ...state,
    rememberedChoices: {
      ...state.rememberedChoices,
      [choiceKey]: memoryTag,
    },
  };
  return saveStoryProgress(next, storage);
}

export function getCastBond(state: StoryProgressState, castId: string): number {
  const raw = state.castBonds?.[castId];
  return Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : DEFAULT_CAST_BOND;
}

export function adjustCastBond(
  state: StoryProgressState,
  castId: string,
  delta: number,
  storage?: Storage | null
): { state: StoryProgressState; previousBond: number; nextBond: number } {
  const previousBond = getCastBond(state, castId);
  const nextBond = Math.min(100, Math.max(0, Math.round(previousBond + delta)));
  const next: StoryProgressState = {
    ...state,
    castBonds: {
      ...(state.castBonds || {}),
      [castId]: nextBond,
    },
  };
  saveStoryProgress(next, storage);
  return { state: next, previousBond, nextBond };
}

export function recordCulturalTrapSave(
  state: StoryProgressState,
  beatId: string,
  xpReward: number = 25,
  storage?: Storage | null
): { state: StoryProgressState; isFirstSave: boolean; awardedXp: number } {
  const existing = state.culturalSaves || [];
  const isFirstSave = !existing.includes(beatId);
  const awardedXp = isFirstSave ? Math.max(0, xpReward) : 0;

  const next: StoryProgressState = {
    ...state,
    totalXp: state.totalXp + awardedXp,
    culturalSaves: isFirstSave ? [...existing, beatId] : existing,
  };
  saveStoryProgress(next, storage);
  return { state: next, isFirstSave, awardedXp };
}

export function updateLastPlayedScene(
  state: StoryProgressState,
  lang: StoryLanguage,
  episodeId: string,
  beatIndex: number,
  storage?: Storage | null
): StoryProgressState {
  const next: StoryProgressState = {
    ...state,
    lastPlayedLang: lang,
    lastPlayedEpisodeId: episodeId,
    lastPlayedBeatIndex: Math.max(0, Math.floor(beatIndex)),
  };
  return saveStoryProgress(next, storage);
}

export function markEpisodeCompleted(
  state: StoryProgressState,
  episodeId: string,
  xpReward: number,
  trustScore: number,
  storage?: Storage | null
): { state: StoryProgressState; isFirstCompletion: boolean; awardedXp: number } {
  const existing = state.completedEpisodes[episodeId];
  const isFirstCompletion = !existing;
  const awardedXp = isFirstCompletion ? xpReward : Math.round(xpReward * 0.25);

  const next: StoryProgressState = {
    ...state,
    totalXp: state.totalXp + awardedXp,
    lastPlayedEpisodeId: episodeId,
    completedEpisodes: {
      ...state.completedEpisodes,
      [episodeId]: {
        completedAt: Date.now(),
        bestTrust: Math.max(existing?.bestTrust ?? 0, trustScore),
        xpEarned: (existing?.xpEarned ?? 0) + awardedXp,
      },
    },
  };

  saveStoryProgress(next, storage);
  return { state: next, isFirstCompletion, awardedXp };
}

export function getCompletedCountForLanguage(
  lang: StoryLanguage,
  progress: StoryProgressState
): number {
  return STORY_BANDS.filter((band) => Boolean(progress.completedEpisodes[`${lang}-${band}`])).length;
}

export interface CityPassportStamp {
  band: StoryCefrBand;
  episodeId: string;
  stamped: boolean;
  bestTrust: number;
}

export function getCityPassportStamps(
  lang: StoryLanguage,
  progress: StoryProgressState
): CityPassportStamp[] {
  return STORY_BANDS.map((band) => {
    const episodeId = `${lang}-${band}`;
    const rec = progress.completedEpisodes[episodeId];
    return {
      band,
      episodeId,
      stamped: Boolean(rec),
      bestTrust: rec?.bestTrust ?? 0,
    };
  });
}

export function getTotalPassportStamps(progress: StoryProgressState): number {
  return STORY_LANGUAGES.reduce(
    (sum, lang) => sum + getCompletedCountForLanguage(lang, progress),
    0
  );
}

export function extractEpisodeKeySentences(
  episode: StoryEpisode
): Array<{ text: string; translationAr: string; tagAr: string }> {
  const results: Array<{ text: string; translationAr: string; tagAr: string }> = [];
  const seen = new Set<string>();

  const pushUnique = (text: string, translationAr: string, tagAr: string) => {
    const key = text.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    results.push({ text, translationAr, tagAr });
  };

  for (const beat of episode.beats) {
    if (beat.kind === 'cultural_trap') {
      const nat = beat.options.find((o) => o.isNatural);
      if (nat) {
        pushUnique(nat.text, nat.explanationAr, 'إنقاذ ثقافي 🧠');
      }
    }
  }

  for (const beat of episode.beats) {
    if (beat.kind === 'forge') {
      pushUnique(beat.targetSentence, beat.translationAr, 'جملة مركّبة 🧩');
    }
  }

  for (const beat of episode.beats) {
    if (beat.kind === 'dialogue' && beat.side !== 'narrator') {
      if (beat.isKeyLine || results.length < 3) {
        pushUnique(beat.text, beat.translationAr, beat.speakerName);
      }
    }
    if (results.length >= 3) break;
  }

  return results.slice(0, 3);
}

// ============================================================================
// POCKET JOURNAL (`tb.storyJournal.v1`)
// ============================================================================

export function normalizeLookupKey(word: string): string {
  return word
    .toLowerCase()
    .replace(/^['’"«»„“¿¡]+|['’"«»„“.,!?;:()]+$/g, '')
    .trim();
}

export function makeJournalEntryId(lang: StoryLanguage, word: string): string {
  const clean = normalizeLookupKey(word) || word.trim().toLowerCase();
  return `${lang}:${clean}`;
}

export function loadStoryJournal(storage?: Storage | null): StoryJournalEntry[] {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return [];

  try {
    const raw = store.getItem(STORY_JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StoryJournalEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.lang === 'string' &&
          typeof item.word === 'string' &&
          typeof item.meaningAr === 'string'
      )
      .map((item) => ({
        ...item,
        cleanWord: item.cleanWord || normalizeLookupKey(item.word),
        savedAt: Number.isFinite(Number(item.savedAt)) ? Number(item.savedAt) : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function saveStoryJournal(
  entries: StoryJournalEntry[],
  storage?: Storage | null
): StoryJournalEntry[] {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (store) {
    try {
      store.setItem(STORY_JOURNAL_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors
    }
  }
  return entries;
}

export function isWordInJournal(
  entries: StoryJournalEntry[],
  lang: StoryLanguage,
  word: string
): boolean {
  const id = makeJournalEntryId(lang, word);
  return entries.some((e) => e.id === id);
}

export function toggleJournalWord(
  entries: StoryJournalEntry[],
  input: Omit<StoryJournalEntry, 'id' | 'cleanWord' | 'savedAt'>,
  storage?: Storage | null
): { entries: StoryJournalEntry[]; saved: boolean } {
  const id = makeJournalEntryId(input.lang, input.word);
  const exists = entries.some((e) => e.id === id);
  if (exists) {
    const next = entries.filter((e) => e.id !== id);
    saveStoryJournal(next, storage);
    return { entries: next, saved: false };
  }

  const entry: StoryJournalEntry = {
    ...input,
    id,
    cleanWord: normalizeLookupKey(input.word) || input.word.trim().toLowerCase(),
    savedAt: Date.now(),
  };
  const next = [entry, ...entries];
  saveStoryJournal(next, storage);
  return { entries: next, saved: true };
}

export function removeJournalEntry(
  entries: StoryJournalEntry[],
  entryId: string,
  storage?: Storage | null
): StoryJournalEntry[] {
  const next = entries.filter((e) => e.id !== entryId);
  return saveStoryJournal(next, storage);
}

export interface JournalEpisodeGroup {
  episodeId: string;
  band: StoryCefrBand;
  episodeTitleAr: string;
  items: StoryJournalEntry[];
}

export interface JournalCityGroup {
  lang: StoryLanguage;
  cityAr: string;
  flag: string;
  ttsLang: string;
  episodes: JournalEpisodeGroup[];
}

export function groupJournalEntries(entries: StoryJournalEntry[]): JournalCityGroup[] {
  const byLang = new Map<StoryLanguage, Map<string, JournalEpisodeGroup>>();

  for (const entry of entries) {
    let epMap = byLang.get(entry.lang);
    if (!epMap) {
      epMap = new Map<string, JournalEpisodeGroup>();
      byLang.set(entry.lang, epMap);
    }
    let group = epMap.get(entry.episodeId);
    if (!group) {
      group = {
        episodeId: entry.episodeId,
        band: entry.band,
        episodeTitleAr: entry.episodeTitleAr,
        items: [],
      };
      epMap.set(entry.episodeId, group);
    }
    group.items.push(entry);
  }

  const groups: JournalCityGroup[] = [];
  for (const lang of STORY_LANGUAGES) {
    const epMap = byLang.get(lang);
    if (!epMap || epMap.size === 0) continue;
    const meta = STORY_CITY_META[lang];
    groups.push({
      lang,
      cityAr: meta.cityAr,
      flag: meta.flag,
      ttsLang: meta.ttsLang,
      episodes: Array.from(epMap.values()).sort(
        (a, b) => getCefrBandIndex(a.band) - getCefrBandIndex(b.band)
      ),
    });
  }
  return groups;
}

// ============================================================================
// DIALOGUE TOKENIZER & GLOSSARY
// ============================================================================

export interface DialogueToken {
  raw: string;
  cleanWord: string;
  isWord: boolean;
  gloss: WordGloss | null;
}

const BUILTIN_WORD_FALLBACKS: Record<StoryLanguage, WordGlossaryMap> = {
  de: {
    der: { meaningAr: 'الـ (أداة تعريف للمذكر)', grammarBadge: 'der · مذكر', articleGender: 'masc' },
    die: { meaningAr: 'الـ (أداة تعريف للمؤنث / الجمع)', grammarBadge: 'die · مؤنث/جمع', articleGender: 'fem' },
    das: { meaningAr: 'الـ (أداة تعريف للمحايد)', grammarBadge: 'das · محايد', articleGender: 'neut' },
    den: { meaningAr: 'الـ (مذكر منصوب Akkusativ)', grammarBadge: 'den · مذكر منصوب', articleGender: 'masc' },
    dem: { meaningAr: 'الـ (مجرور Dativ)', grammarBadge: 'dem · مجرور', articleGender: 'neut' },
    des: { meaningAr: 'الـ (مضاف إليه Genitiv)', grammarBadge: 'des · مضاف', articleGender: 'masc' },
    ein: { meaningAr: 'أداة نكرة (مذكر/محايد)', grammarBadge: 'ein · نكرة', articleGender: 'masc' },
    eine: { meaningAr: 'أداة نكرة (مؤنث)', grammarBadge: 'eine · مؤنث', articleGender: 'fem' },
    einen: { meaningAr: 'أداة نكرة (مذكر منصوب)', grammarBadge: 'einen · مذكر', articleGender: 'masc' },
    mein: { meaningAr: 'ملكي (ـي)', grammarBadge: 'ضمير ملكية', articleGender: 'masc' },
    meine: { meaningAr: 'ملكي (ـي للمؤنث/الجمع)', grammarBadge: 'ضمير ملكية', articleGender: 'fem' },
    ich: { meaningAr: 'أنا', grammarBadge: 'ضمير فاعل', articleGender: 'phrase' },
    sie: { meaningAr: 'حضرتك / هي / هم', grammarBadge: 'ضمير', articleGender: 'phrase' },
    wir: { meaningAr: 'نحن', grammarBadge: 'ضمير', articleGender: 'phrase' },
    und: { meaningAr: 'و', grammarBadge: 'حرف عطف', articleGender: 'phrase' },
    bitte: { meaningAr: 'من فضلك / تفضل', grammarBadge: 'عبارة تهذيب', articleGender: 'phrase' },
    danke: { meaningAr: 'شكراً', grammarBadge: 'تحية', articleGender: 'phrase' },
    ist: { meaningAr: 'يكون / يكون هو', grammarBadge: 'فعل sein', articleGender: 'verb' },
    habe: { meaningAr: 'لديّ / عندي', grammarBadge: 'فعل haben', articleGender: 'verb' },
    mit: { meaningAr: 'مع / بـ', grammarBadge: 'حرف جر + Dativ', articleGender: 'prep' },
    für: { meaningAr: 'لـ / من أجل', grammarBadge: 'حرف جر + Akkusativ', articleGender: 'prep' },
    in: { meaningAr: 'في / إلى', grammarBadge: 'حرف جر', articleGender: 'prep' },
    nach: { meaningAr: 'إلى / بعد', grammarBadge: 'حرف جر', articleGender: 'prep' },
  },
  en: {
    the: { meaningAr: 'الـ (أداة تعريف)', grammarBadge: 'أداة تعريف', articleGender: 'phrase' },
    a: { meaningAr: 'أداة نكرة (مفرد)', grammarBadge: 'أداة نكرة', articleGender: 'phrase' },
    an: { meaningAr: 'أداة نكرة (قبل صوت متحرك)', grammarBadge: 'أداة نكرة', articleGender: 'phrase' },
    i: { meaningAr: 'أنا', grammarBadge: 'ضمير', articleGender: 'phrase' },
    you: { meaningAr: 'أنت / حضرتك', grammarBadge: 'ضمير', articleGender: 'phrase' },
    my: { meaningAr: 'ملكي (ـي)', grammarBadge: 'ملكية', articleGender: 'phrase' },
    please: { meaningAr: 'من فضلك', grammarBadge: 'تهذيب', articleGender: 'phrase' },
    thanks: { meaningAr: 'شكراً', grammarBadge: 'تحية', articleGender: 'phrase' },
    thank: { meaningAr: 'يشكر', grammarBadge: 'فعل', articleGender: 'verb' },
    for: { meaningAr: 'لـ / لأجل', grammarBadge: 'حرف جر', articleGender: 'prep' },
    to: { meaningAr: 'إلى / لكي', grammarBadge: 'حرف جر', articleGender: 'prep' },
    in: { meaningAr: 'في', grammarBadge: 'حرف جر', articleGender: 'prep' },
    and: { meaningAr: 'و', grammarBadge: 'ربط', articleGender: 'phrase' },
  },
  fr: {
    le: { meaningAr: 'الـ (مذكر مفرد)', grammarBadge: 'le · مذكر', articleGender: 'masc' },
    la: { meaningAr: 'الـ (مؤنث مفرد)', grammarBadge: 'la · مؤنث', articleGender: 'fem' },
    les: { meaningAr: 'الـ (جمع)', grammarBadge: 'les · جمع', articleGender: 'plural' },
    un: { meaningAr: 'أداة نكرة (مذكر)', grammarBadge: 'un · مذكر', articleGender: 'masc' },
    une: { meaningAr: 'أداة نكرة (مؤنث)', grammarBadge: 'une · مؤنث', articleGender: 'fem' },
    je: { meaningAr: 'أنا', grammarBadge: 'ضمير', articleGender: 'phrase' },
    vous: { meaningAr: 'حضرتك / أنتم', grammarBadge: 'ضمير رسمي', articleGender: 'phrase' },
    merci: { meaningAr: 'شكراً', grammarBadge: 'تحية', articleGender: 'phrase' },
    pour: { meaningAr: 'من أجل / لـ', grammarBadge: 'حرف جر', articleGender: 'prep' },
    dans: { meaningAr: 'في / داخل', grammarBadge: 'حرف جر', articleGender: 'prep' },
    et: { meaningAr: 'و', grammarBadge: 'ربط', articleGender: 'phrase' },
  },
  es: {
    el: { meaningAr: 'الـ (مذكر مفرد)', grammarBadge: 'el · مذكر', articleGender: 'masc' },
    la: { meaningAr: 'الـ (مؤنث مفرد)', grammarBadge: 'la · مؤنث', articleGender: 'fem' },
    los: { meaningAr: 'الـ (جمع مذكر)', grammarBadge: 'los · جمع مذكر', articleGender: 'plural' },
    las: { meaningAr: 'الـ (جمع مؤنث)', grammarBadge: 'las · جمع مؤنث', articleGender: 'plural' },
    un: { meaningAr: 'أداة نكرة (مذكر)', grammarBadge: 'un · مذكر', articleGender: 'masc' },
    una: { meaningAr: 'أداة نكرة (مؤنث)', grammarBadge: 'una · مؤنث', articleGender: 'fem' },
    yo: { meaningAr: 'أنا', grammarBadge: 'ضمير', articleGender: 'phrase' },
    gracias: { meaningAr: 'شكراً', grammarBadge: 'تحية', articleGender: 'phrase' },
    por: { meaningAr: 'بسبب / عبر / مقابل', grammarBadge: 'حرف جر', articleGender: 'prep' },
    para: { meaningAr: 'لأجل / إلى', grammarBadge: 'حرف جر', articleGender: 'prep' },
    en: { meaningAr: 'في / على', grammarBadge: 'حرف جر', articleGender: 'prep' },
    y: { meaningAr: 'و', grammarBadge: 'ربط', articleGender: 'phrase' },
  },
  it: {
    il: { meaningAr: 'الـ (مذكر مفرد)', grammarBadge: 'il · مذكر', articleGender: 'masc' },
    lo: { meaningAr: 'الـ (مذكر قبل s+ساكن/z)', grammarBadge: 'lo · مذكر', articleGender: 'masc' },
    la: { meaningAr: 'الـ (مؤنث مفرد)', grammarBadge: 'la · مؤنث', articleGender: 'fem' },
    i: { meaningAr: 'الـ (جمع مذكر)', grammarBadge: 'i · جمع مذكر', articleGender: 'plural' },
    gli: { meaningAr: 'الـ (جمع مذكر خاص)', grammarBadge: 'gli · جمع مذكر', articleGender: 'plural' },
    le: { meaningAr: 'الـ (جمع مؤنث)', grammarBadge: 'le · جمع مؤنث', articleGender: 'plural' },
    un: { meaningAr: 'أداة نكرة (مذكر)', grammarBadge: 'un · مذكر', articleGender: 'masc' },
    una: { meaningAr: 'أداة نكرة (مؤنث)', grammarBadge: 'una · مؤنث', articleGender: 'fem' },
    grazie: { meaningAr: 'شكراً', grammarBadge: 'تحية', articleGender: 'phrase' },
    per: { meaningAr: 'لـ / من أجل', grammarBadge: 'حرف جر', articleGender: 'prep' },
    in: { meaningAr: 'في / إلى', grammarBadge: 'حرف جر', articleGender: 'prep' },
    e: { meaningAr: 'و', grammarBadge: 'ربط', articleGender: 'phrase' },
  },
};

function lookupGloss(
  rawWord: string,
  episodeGlossary: WordGlossaryMap,
  lineGlossary: WordGlossaryMap | undefined,
  lang: StoryLanguage
): WordGloss | null {
  const clean = normalizeLookupKey(rawWord);
  if (!clean) return null;

  const candidates = [clean];
  const apostropheIdx = clean.indexOf("'");
  if (apostropheIdx > 0 && apostropheIdx < clean.length - 1) {
    candidates.push(clean.slice(apostropheIdx + 1));
  }
  const typographicIdx = clean.indexOf('’');
  if (typographicIdx > 0 && typographicIdx < clean.length - 1) {
    candidates.push(clean.slice(typographicIdx + 1));
  }

  const maps: (WordGlossaryMap | undefined)[] = [
    lineGlossary,
    episodeGlossary,
    BUILTIN_WORD_FALLBACKS[lang],
  ];

  for (const map of maps) {
    if (!map) continue;
    for (const candidate of candidates) {
      if (map[candidate]) {
        return { word: rawWord, ...map[candidate] };
      }
      for (const [k, v] of Object.entries(map)) {
        if (k.toLowerCase() === candidate) {
          return { word: rawWord, ...v };
        }
      }
    }
  }

  return {
    word: rawWord,
    meaningAr: 'اضغط على 🔊 لسماع النطق الكامل داخل السياق',
    grammarBadge: 'كلمة في الجملة',
    articleGender: 'phrase',
  };
}

/**
 * Splits any dialogue line into clickable word tokens + whitespace/punctuation
 * so users can tap ANY word for an instant inline Arabic + grammar/article badge.
 */
export function tokenizeDialogueLine(
  text: string,
  episodeGlossary: WordGlossaryMap = {},
  lineGlossary: WordGlossaryMap | undefined = undefined,
  lang: StoryLanguage = 'en'
): DialogueToken[] {
  const parts = text.split(/(\s+)/);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      if (/^\s+$/.test(part)) {
        return { raw: part, cleanWord: '', isWord: false, gloss: null };
      }
      const cleanWord = normalizeLookupKey(part);
      if (!cleanWord || /^[0-9%€£$.,!?;:—–\-]+$/.test(cleanWord)) {
        return { raw: part, cleanWord, isWord: false, gloss: null };
      }
      return {
        raw: part,
        cleanWord,
        isWord: true,
        gloss: lookupGloss(part, episodeGlossary, lineGlossary, lang),
      };
    });
}

export function getArticleBadgeStyle(gender?: WordArticleGender): string {
  switch (gender) {
    case 'masc':
      return 'bg-[var(--cefr-a2-bg)] text-[var(--cefr-a2-accent)] border-[var(--cefr-a2-border)]';
    case 'fem':
      return 'bg-[var(--cefr-c1-bg)] text-[var(--cefr-c1-accent)] border-[var(--cefr-c1-border)]';
    case 'neut':
      return 'bg-[var(--cefr-a1-bg)] text-[var(--cefr-a1-accent)] border-[var(--cefr-a1-border)]';
    case 'plural':
      return 'bg-[var(--cefr-b2-bg)] text-[var(--cefr-b2-accent)] border-[var(--cefr-b2-border)]';
    case 'verb':
      return 'bg-[var(--cefr-b1-bg)] text-[var(--cefr-b1-accent)] border-[var(--cefr-b1-border)]';
    case 'prep':
      return 'bg-[var(--cefr-a2-bg)] text-[var(--cefr-a2-accent)] border-[var(--cefr-a2-border)]';
    case 'adj':
      return 'bg-[var(--cefr-a1-bg)] text-[var(--cefr-a1-accent)] border-[var(--cefr-a1-border)]';
    default:
      return 'bg-[var(--surface-2)] text-[var(--ink)] border-[var(--border)]';
  }
}
