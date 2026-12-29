// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { getActiveLevelLabel, type ProgressionState } from './types';
import {
  getActiveLevelNumber,
  isSupportedCognitiveLang,
  loadCognitivePathState,
} from '../features/languages/engine/cognitiveEngine';
import { toArabicDigits } from '../utils/numerals';

export interface UnifiedXpStats {
  totalXp: number;
  /** Canonical active learning level shared across HUD, Sidebar, Hero, Path, and Profile. */
  levelNumber: number;
  /** XP-derived rank tier number (1 rank per 120 XP). */
  rankNumber: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelProgressPct: number;
  rankTitleAr: string;
  rankTitleEn: string;
  cefrLabel: string;
  arabicLevelLabel: string;
  englishLevelLabel: string;
}

const XP_PER_RANK_STEP = 120;

const RANK_TIERS: ReadonlyArray<{ minRank: number; ar: string; en: string }> = [
  { minRank: 15, ar: 'ماستر الجسر', en: 'Bridge Master' },
  { minRank: 10, ar: 'متحدث واثق', en: 'Confident Speaker' },
  { minRank: 6, ar: 'باني الجسور', en: 'Bridge Builder' },
  { minRank: 3, ar: 'مكتشف اللغة', en: 'Language Explorer' },
  { minRank: 1, ar: 'بداية الرحلة', en: 'Starter' },
];

export function resolveCanonicalActiveLevel(
  progression: ProgressionState,
  targetLang = 'en'
): number {
  if (isSupportedCognitiveLang(targetLang)) {
    const cogState = loadCognitivePathState();
    const active = getActiveLevelNumber(cogState, targetLang);
    if (Number.isFinite(active) && active >= 1) {
      return Math.floor(active);
    }
  }
  const completedCount = Array.isArray(progression.completedLessonIds)
    ? progression.completedLessonIds.length
    : 0;
  return Math.max(1, completedCount + 1);
}

/**
 * Single Source of Truth for Level, XP, and Rank across TopScoreboardBar,
 * DesktopSidebar, VerticalProgressionRoad Hero, and Profile/TrophyCabinet.
 */
export function getUnifiedXpStats(
  progression: ProgressionState,
  targetLang = 'en'
): UnifiedXpStats {
  const totalXp = Math.max(0, Math.floor(Number(progression.xp) || 0));
  const rankNumber = Math.floor(totalXp / XP_PER_RANK_STEP) + 1;
  const levelNumber = resolveCanonicalActiveLevel(progression, targetLang);
  const xpIntoLevel = totalXp % XP_PER_RANK_STEP;
  const xpForNextLevel = XP_PER_RANK_STEP;
  const levelProgressPct =
    totalXp === 0 ? 0 : Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  const tier = RANK_TIERS.find((t) => rankNumber >= t.minRank) || RANK_TIERS[RANK_TIERS.length - 1];
  const cefrLabel = getActiveLevelLabel(progression);

  const arabicLevelLabel = `المستوى ${toArabicDigits(levelNumber)}`;
  const englishLevelLabel = `Level ${levelNumber}`;

  return {
    totalXp,
    levelNumber,
    rankNumber,
    xpIntoLevel,
    xpForNextLevel,
    levelProgressPct,
    rankTitleAr: tier.ar,
    rankTitleEn: tier.en,
    cefrLabel,
    arabicLevelLabel,
    englishLevelLabel,
  };
}
