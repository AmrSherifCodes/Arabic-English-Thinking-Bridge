// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import { ENGLISH_COGNITIVE_CURRICULUM } from './englishCurriculum';
import { ARABIC_COGNITIVE_CURRICULUM } from './arabicCurriculum';
import {
  FRENCH_COGNITIVE_CURRICULUM,
  GERMAN_COGNITIVE_CURRICULUM,
  ITALIAN_COGNITIVE_CURRICULUM,
  SPANISH_COGNITIVE_CURRICULUM,
} from './multiLangCurricula';
import type {
  CognitiveLevelDefinition,
  CognitivePathState,
  CognitiveStageKey,
  LevelProgressRecord,
  SupportedCognitiveLang,
} from './types';
import { awardLevelCompletion } from '../../gamification/economy';
import { recordGoalActivity } from '../../gamification/goalsEngine';

export const COGNITIVE_PATH_STORAGE_KEY = 'tb.cognitivePath.v1';
export const COGNITIVE_PATH_UPDATED_EVENT = 'tb:cognitive-path-updated';

export const STAGE_ORDER: readonly CognitiveStageKey[] = [
  'mental_model',
  'micro_pattern',
  'living_context',
  'boss_recall',
];

export function isSupportedCognitiveLang(lang: string): lang is SupportedCognitiveLang {
  return lang === 'en' || lang === 'ar' || lang === 'de' || lang === 'fr' || lang === 'es' || lang === 'it';
}

export function getLanguageCurriculum(lang: string): readonly CognitiveLevelDefinition[] {
  switch (lang) {
    case 'ar':
      return ARABIC_COGNITIVE_CURRICULUM;
    case 'de':
      return GERMAN_COGNITIVE_CURRICULUM;
    case 'fr':
      return FRENCH_COGNITIVE_CURRICULUM;
    case 'es':
      return SPANISH_COGNITIVE_CURRICULUM;
    case 'it':
      return ITALIAN_COGNITIVE_CURRICULUM;
    case 'en':
    default:
      return ENGLISH_COGNITIVE_CURRICULUM;
  }
}

export function getReadyLanguageCurriculum(lang: string): readonly CognitiveLevelDefinition[] {
  return getLanguageCurriculum(lang).filter((lvl) => lvl.status === 'ready');
}

export function createDefaultCognitivePathState(): CognitivePathState {
  return {
    version: 1,
    byLang: {},
  };
}

export function loadCognitivePathState(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): CognitivePathState {
  const defaults = createDefaultCognitivePathState();
  try {
    const raw = storage?.getItem(COGNITIVE_PATH_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CognitivePathState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.byLang || typeof parsed.byLang !== 'object') {
      return defaults;
    }
    return {
      version: 1,
      byLang: parsed.byLang,
    };
  } catch {
    return defaults;
  }
}

export function saveCognitivePathState(
  state: CognitivePathState,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): CognitivePathState {
  try {
    storage?.setItem(COGNITIVE_PATH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COGNITIVE_PATH_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

/**
 * Deterministic Star Grading:
 * >=95% accuracy and <=1 hint => 3 Stars
 * >=80% accuracy => 2 Stars
 * >=65% accuracy => 1 Star
 * <65% accuracy => 0 Stars (needs retry to unlock next)
 */
export function calculateBossStars(accuracyPercent: number, hintsUsed: number): 0 | 1 | 2 | 3 {
  if (accuracyPercent >= 95 && hintsUsed <= 1) return 3;
  if (accuracyPercent >= 80) return 2;
  if (accuracyPercent >= 65) return 1;
  return 0;
}

/**
 * Deterministic L1 Arabic word-order slip detector for Stage 2 Sentence Builder.
 */
export function diagnoseArabicOrderSlip(
  placedChips: readonly string[],
  targetSentence: string,
  l1TrapPrefix?: readonly string[],
  fallbackHintAr?: string
): string | null {
  if (placedChips.length === 0) return null;
  const normalizedPlaced = placedChips.map((w) => w.replace(/[.,!?;:¡¿]/g, '').toLowerCase());

  if (l1TrapPrefix && l1TrapPrefix.length > 0) {
    const trapNorm = l1TrapPrefix.map((w) => w.replace(/[.,!?;:¡¿]/g, '').toLowerCase());
    const matchesTrap = trapNorm.every((tok, idx) => normalizedPlaced[idx] === tok);
    if (matchesTrap) {
      return (
        fallbackHintAr ||
        'انتبه لترتيب التفكير في اللغة الهدف بدل الترجمة الحرفية من العربي!'
      );
    }
  }

  const targetWords = targetSentence
    .split(/\s+/)
    .map((w) => w.replace(/[.,!?;:¡¿]/g, '').toLowerCase())
    .filter(Boolean);

  // Check if the learner picked a valid word in the wrong first position (common VSO / noun-before-adj slip)
  const firstPlaced = normalizedPlaced[0];
  if (targetWords.length >= 2 && firstPlaced && firstPlaced !== targetWords[0]) {
    if (targetWords.includes(firstPlaced)) {
      return (
        fallbackHintAr ||
        'الترتيب العربي اتسلّل للجملة! جرّب تبدأ بالفاعل أو الكلمة المفتاحية الأولى.'
      );
    }
  }

  // Check consecutive mismatch from start
  for (let i = 0; i < Math.min(normalizedPlaced.length, targetWords.length); i += 1) {
    if (normalizedPlaced[i] !== targetWords[i]) {
      return (
        fallbackHintAr ||
        'وقفة سريعة من المدرب المعرفي: راجع موقع هذه الكلمة قبل المتابعة.'
      );
    }
  }

  return null;
}

export function getLevelRecord(
  state: CognitivePathState,
  lang: string,
  levelId: string
): LevelProgressRecord {
  const rec = state.byLang[lang]?.[levelId];
  if (!rec) {
    return {
      levelId,
      completedStages: [],
      stars: 0,
      bestAccuracy: 0,
      lastHintsUsed: 0,
    };
  }
  return rec;
}

export function isLevelUnlocked(
  state: CognitivePathState,
  lang: string,
  level: CognitiveLevelDefinition,
  curriculum: readonly CognitiveLevelDefinition[] = getLanguageCurriculum(lang)
): boolean {
  if (level.status === 'under_construction') return false;
  if (level.levelNumber <= 1) return true;
  const prev = curriculum.find((l) => l.levelNumber === level.levelNumber - 1);
  if (!prev) return true;
  const prevRec = getLevelRecord(state, lang, prev.id);
  return prevRec.stars >= 1 || prevRec.completedStages.includes('boss_recall');
}

export function getActiveLevelNumber(
  state: CognitivePathState,
  lang: string,
  curriculum: readonly CognitiveLevelDefinition[] = getLanguageCurriculum(lang)
): number {
  const readyLevels = curriculum.filter((l) => l.status === 'ready');
  for (const lvl of readyLevels) {
    const rec = getLevelRecord(state, lang, lvl.id);
    if (rec.stars === 0 && !rec.completedStages.includes('boss_recall')) {
      return lvl.levelNumber;
    }
  }
  return readyLevels[readyLevels.length - 1]?.levelNumber || 1;
}

export function getNextStageForLevel(record: LevelProgressRecord): CognitiveStageKey {
  for (const stage of STAGE_ORDER) {
    if (!record.completedStages.includes(stage)) return stage;
  }
  return 'mental_model';
}

export function recordStageCompletion(
  lang: string,
  levelId: string,
  stage: CognitiveStageKey,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): CognitivePathState {
  const state = loadCognitivePathState(storage);
  const langMap = { ...(state.byLang[lang] || {}) };
  const prev = getLevelRecord(state, lang, levelId);
  const completedStages = Array.from(new Set([...prev.completedStages, stage]));
  langMap[levelId] = {
    ...prev,
    completedStages,
  };
  const next: CognitivePathState = {
    ...state,
    byLang: {
      ...state.byLang,
      [lang]: langMap,
    },
  };
  saveCognitivePathState(next, storage);
  return next;
}

export function completeBossGate(
  lang: string,
  levelId: string,
  accuracyPercent: number,
  hintsUsed: number,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): {
  state: CognitivePathState;
  starsEarned: 0 | 1 | 2 | 3;
  bestStars: 0 | 1 | 2 | 3;
  passed: boolean;
  xpEarned: number;
  coinsEarned: number;
} {
  const state = loadCognitivePathState(storage);
  const starsEarned = calculateBossStars(accuracyPercent, hintsUsed);
  const passed = starsEarned >= 1;
  const prev = getLevelRecord(state, lang, levelId);
  const bestStars = Math.max(prev.stars, starsEarned) as 0 | 1 | 2 | 3;
  const completedStages = passed
    ? Array.from(new Set<CognitiveStageKey>([...prev.completedStages, ...STAGE_ORDER]))
    : prev.completedStages;

  const langMap = { ...(state.byLang[lang] || {}) };
  langMap[levelId] = {
    levelId,
    completedStages,
    stars: bestStars,
    bestAccuracy: Math.max(prev.bestAccuracy, Math.round(accuracyPercent)),
    lastHintsUsed: hintsUsed,
    completedAtISO: passed ? new Date().toISOString() : prev.completedAtISO,
  };

  const next: CognitivePathState = {
    ...state,
    byLang: {
      ...state.byLang,
      [lang]: langMap,
    },
  };
  saveCognitivePathState(next, storage);

  let coinsEarned = 0;
  let xpEarned = 0;
  if (passed) {
    xpEarned = 40 + starsEarned * 15;
    if (typeof window !== 'undefined' && window.localStorage) {
      const econ = awardLevelCompletion(levelId, accuracyPercent, { isPro: false });
      coinsEarned = econ.coinsEarned;
      recordGoalActivity('language', 1);
    }
  }

  return {
    state: next,
    starsEarned,
    bestStars,
    passed,
    xpEarned,
    coinsEarned,
  };
}

export function getTotalStarsForLang(state: CognitivePathState, lang: string): number {
  const map = state.byLang[lang];
  if (!map) return 0;
  return Object.values(map).reduce((sum, r) => sum + (r.stars || 0), 0);
}

export function getCompletedLevelCountForLang(state: CognitivePathState, lang: string): number {
  const map = state.byLang[lang];
  if (!map) return 0;
  return Object.values(map).filter((r) => r.stars >= 1).length;
}

export function useCognitivePath(lang: string) {
  const [pathState, setPathState] = useState<CognitivePathState>(() => loadCognitivePathState());

  useEffect(() => {
    const refresh = () => setPathState(loadCognitivePathState());
    window.addEventListener(COGNITIVE_PATH_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(COGNITIVE_PATH_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const curriculum = getLanguageCurriculum(lang);
  const readyCurriculum = getReadyLanguageCurriculum(lang);
  const activeLevelNumber = getActiveLevelNumber(pathState, lang, curriculum);

  const completeStage = useCallback(
    (levelId: string, stage: CognitiveStageKey) => {
      const next = recordStageCompletion(lang, levelId, stage);
      setPathState(next);
      return next;
    },
    [lang]
  );

  const submitBossGate = useCallback(
    (levelId: string, accuracyPercent: number, hintsUsed: number) => {
      const res = completeBossGate(lang, levelId, accuracyPercent, hintsUsed);
      setPathState(res.state);
      return res;
    },
    [lang]
  );

  return {
    pathState,
    curriculum,
    readyCurriculum,
    activeLevelNumber,
    completeStage,
    submitBossGate,
    totalStars: getTotalStarsForLang(pathState, lang),
    completedCount: getCompletedLevelCountForLang(pathState, lang),
  };
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
