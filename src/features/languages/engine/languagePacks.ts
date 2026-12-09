// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { CognitiveLevelDefinition } from './types';

export const EXPERIMENTAL_PACK_LANGS = ['fr', 'es', 'tr'] as const;
export type ExperimentalPackLang = (typeof EXPERIMENTAL_PACK_LANGS)[number];

export interface LanguagePackNameForgeConfig {
  introTemplate: string;
  labelAr: string;
  labelEn: string;
}

export interface LanguagePack {
  version: number;
  lang: ExperimentalPackLang;
  bcp47: string;
  experimental: true;
  nameAr: string;
  nameEn: string;
  nameNative: string;
  edgeVoice: string;
  nameForge: LanguagePackNameForgeConfig;
  levels: CognitiveLevelDefinition[];
}

const UPPER_BLUEPRINTS: ReadonlyArray<{
  levelNumber: number;
  cefr: CognitiveLevelDefinition['cefr'];
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
}> = [
  { levelNumber: 5, cefr: 'A2', titleAr: 'حكي الماضي وحروف الجر', titleEn: 'Past Narration & Prepositions', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 6, cefr: 'B1', titleAr: 'ربط الأزمنة والخبرات', titleEn: 'Time Bridges & Experience', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 7, cefr: 'B1+', titleAr: 'الروابط والجمل المركبة', titleEn: 'Complex Clauses & Connectors', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 8, cefr: 'B2', titleAr: 'التفكير الشرطي والنقاش', titleEn: 'Conditionals & Structured Debate', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 9, cefr: 'C1', titleAr: 'الطلاقة المهنية والأكاديمية', titleEn: 'Academic & Professional Fluency', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 10, cefr: 'C1+', titleAr: 'بلاغة وإتقان القمة', titleEn: 'C1 Rhetoric & Precision', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
];

function padPackLevels(lang: ExperimentalPackLang, readyLevels: CognitiveLevelDefinition[]): CognitiveLevelDefinition[] {
  const existingNumbers = new Set(readyLevels.map((l) => l.levelNumber));
  const padded = UPPER_BLUEPRINTS.filter((bp) => !existingNumbers.has(bp.levelNumber)).map(
    (bp): CognitiveLevelDefinition => ({
      id: `${lang}-lvl-${bp.levelNumber}`,
      levelNumber: bp.levelNumber,
      lang,
      cefr: bp.cefr,
      status: 'under_construction',
      titleAr: bp.titleAr,
      titleEn: bp.titleEn,
      subtitleAr: bp.subtitleAr,
      subtitleEn: bp.subtitleEn,
      stage1: {
        titleAr: bp.titleAr,
        titleEn: bp.titleEn,
        explanationAr: 'هذا المستوى قيد التوسيع والإعداد الدقيق لضمان نفس جودة المنهج بدون تمارين عشوائية.',
        explanationEn: 'This upper level is currently under structured curriculum expansion.',
        contrastCards: [],
      },
      stage2: { flashcards: [], sentenceDrills: [] },
      stage3: {
        sceneTitleAr: bp.titleAr,
        sceneTitleEn: bp.titleEn,
        sceneSettingAr: '',
        sceneSettingEn: '',
        turns: [],
      },
      stage4: { lightningPairs: [], recallPrompts: [] },
    })
  );
  return [...readyLevels, ...padded];
}

const packCache = new Map<ExperimentalPackLang, LanguagePack>();
const fullLevelsCache = new Map<ExperimentalPackLang, readonly CognitiveLevelDefinition[]>();
const inflightLoads = new Map<ExperimentalPackLang, Promise<LanguagePack | null>>();

export function isExperimentalPackLang(lang: string): lang is ExperimentalPackLang {
  return (EXPERIMENTAL_PACK_LANGS as readonly string[]).includes(lang);
}

export function getCachedLanguagePack(lang: string): LanguagePack | null {
  if (!isExperimentalPackLang(lang)) return null;
  return packCache.get(lang) ?? null;
}

export function getCachedPackLevels(lang: string): readonly CognitiveLevelDefinition[] {
  if (!isExperimentalPackLang(lang)) return [];
  return fullLevelsCache.get(lang) ?? [];
}

export function hydrateLanguagePackCache(pack: LanguagePack): LanguagePack {
  packCache.set(pack.lang, pack);
  fullLevelsCache.set(pack.lang, padPackLevels(pack.lang, pack.levels));
  return pack;
}

export function clearLanguagePackCacheForTests(): void {
  packCache.clear();
  fullLevelsCache.clear();
  inflightLoads.clear();
}

function resolvePackUrl(lang: ExperimentalPackLang): string {
  const base =
    typeof import.meta !== 'undefined' && (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL
      ? (import.meta as { env?: { BASE_URL?: string } }).env!.BASE_URL!
      : '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}packs/${lang}.json`;
}

export async function loadLanguagePack(
  lang: ExperimentalPackLang,
  fetchImpl?: typeof fetch
): Promise<LanguagePack | null> {
  const cached = packCache.get(lang);
  if (cached) return cached;

  const existingPromise = inflightLoads.get(lang);
  if (existingPromise) return existingPromise;

  const fetcher = fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetcher) return null;

  const promise = (async () => {
    try {
      const res = await fetcher(resolvePackUrl(lang), { cache: 'force-cache' }).catch(() =>
        fetcher(resolvePackUrl(lang))
      );
      if (!res || !res.ok) return null;
      const parsed = (await res.json()) as LanguagePack;
      if (!parsed || parsed.lang !== lang || !Array.isArray(parsed.levels)) {
        return null;
      }
      return hydrateLanguagePackCache(parsed);
    } catch {
      return null;
    } finally {
      inflightLoads.delete(lang);
    }
  })();

  inflightLoads.set(lang, promise);
  return promise;
}
