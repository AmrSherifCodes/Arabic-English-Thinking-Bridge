// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { getActiveLevelLabel, type ProgressionState } from './types';

export interface UnifiedXpStats {
  totalXp: number;
  levelNumber: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelProgressPct: number;
  rankTitleAr: string;
  rankTitleEn: string;
  cefrLabel: string;
  arabicLevelLabel: string;
}

const XP_PER_RANK_STEP = 120;

const RANK_TIERS: ReadonlyArray<{ minLevel: number; ar: string; en: string }> = [
  { minLevel: 15, ar: 'ماستر الجسر', en: 'Bridge Master' },
  { minLevel: 10, ar: 'متحدث واثق', en: 'Confident Speaker' },
  { minLevel: 6, ar: 'باني الجسور', en: 'Bridge Builder' },
  { minLevel: 3, ar: 'مكتشف اللغة', en: 'Language Explorer' },
  { minLevel: 1, ar: 'بداية الرحلة', en: 'Starter' },
];

export function getUnifiedXpStats(progression: ProgressionState): UnifiedXpStats {
  const totalXp = Math.max(0, Math.floor(Number(progression.xp) || 0));
  const levelNumber = Math.floor(totalXp / XP_PER_RANK_STEP) + 1;
  const xpIntoLevel = totalXp % XP_PER_RANK_STEP;
  const xpForNextLevel = XP_PER_RANK_STEP;
  const levelProgressPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  const tier = RANK_TIERS.find((t) => levelNumber >= t.minLevel) || RANK_TIERS[RANK_TIERS.length - 1];
  const cefrLabel = getActiveLevelLabel(progression);

  const arabicLevelLabel = (() => {
    if (cefrLabel === 'Pre-A0' || cefrLabel === 'A0' || cefrLabel === 'A1') return 'المستوى ١';
    if (cefrLabel === 'A1+' || cefrLabel === 'A2') return 'المستوى ٢';
    if (cefrLabel === 'B1' || cefrLabel === 'B1+') return 'متوسط';
    if (cefrLabel === 'B2' || cefrLabel === 'C1' || cefrLabel === 'C1+') return 'متقدم';
    return 'المستوى ١';
  })();

  return {
    totalXp,
    levelNumber,
    xpIntoLevel,
    xpForNextLevel,
    levelProgressPct,
    rankTitleAr: tier.ar,
    rankTitleEn: tier.en,
    cefrLabel,
    arabicLevelLabel,
  };
}
