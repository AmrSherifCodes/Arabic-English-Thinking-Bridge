// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { CognitiveLevelDefinition } from './types';
import {
  clearCefrSynthesizerCacheForTests,
  getFull100LevelCurriculum,
} from './cefrLevelSynthesizer';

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

const packCache = new Map<ExperimentalPackLang, LanguagePack>();
const inflightLoads = new Map<ExperimentalPackLang, Promise<LanguagePack | null>>();

export function isExperimentalPackLang(lang: string): lang is ExperimentalPackLang {
  return (EXPERIMENTAL_PACK_LANGS as readonly string[]).includes(lang);
}

export function getCachedLanguagePack(lang: string): LanguagePack | null {
  if (!isExperimentalPackLang(lang)) return null;
  return packCache.get(lang) ?? null;
}

export function getCachedRawPackLevels(lang: string): readonly CognitiveLevelDefinition[] {
  if (!isExperimentalPackLang(lang)) return [];
  return packCache.get(lang)?.levels ?? [];
}

export function getCachedPackLevels(lang: string): readonly CognitiveLevelDefinition[] {
  if (!isExperimentalPackLang(lang)) return [];
  const pack = packCache.get(lang);
  if (!pack) return [];
  return getFull100LevelCurriculum(lang, pack.levels);
}

export function hydrateLanguagePackCache(pack: LanguagePack): LanguagePack {
  packCache.set(pack.lang, pack);
  return pack;
}

export function clearLanguagePackCacheForTests(): void {
  packCache.clear();
  inflightLoads.clear();
  clearCefrSynthesizerCacheForTests();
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
