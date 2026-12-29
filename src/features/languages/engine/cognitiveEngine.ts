// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import { ENGLISH_COGNITIVE_CURRICULUM } from './englishCurriculum';
import { ARABIC_COGNITIVE_CURRICULUM } from './arabicCurriculum';
import {
  GERMAN_COGNITIVE_CURRICULUM,
  ITALIAN_COGNITIVE_CURRICULUM,
} from './multiLangCurricula';
import {
  getCachedLanguagePack,
  getCachedPackLevels,
  getCachedRawPackLevels,
  isExperimentalPackLang,
  loadLanguagePack,
} from './languagePacks';
import {
  CEFR_BAND_DEFINITIONS,
  TOTAL_CEFR_LEVELS,
  getBandDefinition,
  getBandLevelsForLanguage,
  getCefrBandForLevelNumber,
  getFull100LevelCurriculum,
} from './cefrLevelSynthesizer';
import type {
  BossRecallPrompt,
  CefrBandKey,
  CognitiveLevelDefinition,
  CognitivePathState,
  CognitiveStageKey,
  LevelProgressRecord,
  SupportedCognitiveLang,
} from './types';
import { awardLevelCompletion, isDoubleXpActive } from '../../gamification/economy';
import { recordGoalActivity } from '../../gamification/goalsEngine';

export const COGNITIVE_PATH_STORAGE_KEY = 'tb.cognitivePath.v1';
export const COGNITIVE_PATH_UPDATED_EVENT = 'tb:cognitive-path-updated';

export const STAGE_ORDER: readonly CognitiveStageKey[] = [
  'mental_model',
  'micro_pattern',
  'living_context',
  'boss_recall',
];

const CONTRACTION_EXPANSIONS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwho's\b/g, 'who is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bhere's\b/g, 'here is'],
  [/\bname's\b/g, 'name is'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bit'll\b/g, 'it will'],
  [/\bi'd\b/g, 'i would'],
  [/\byou'd\b/g, 'you would'],
  [/\bhe'd\b/g, 'he would'],
  [/\bshe'd\b/g, 'she would'],
  [/\bwe'd\b/g, 'we would'],
  [/\bthey'd\b/g, 'they would'],
  [/\blet's\b/g, 'let us'],
];

/**
 * Lightweight phrase-synonym equivalence groups for everyday greetings,
 * politeness, and common expressions in Active Recall.
 */
const PHRASE_EQUIVALENCE_GROUPS: ReadonlyArray<readonly string[]> = [
  [
    'nice to meet you',
    'it was my pleasure to meet you',
    'it is my pleasure to meet you',
    'it is a pleasure to meet you',
    'it was a pleasure to meet you',
    'a pleasure to meet you',
    'pleasure to meet you',
    'pleased to meet you',
    'glad to meet you',
    'happy to meet you',
    'nice meeting you',
    'lovely to meet you',
    'good to meet you',
    'great to meet you',
    'so nice to meet you',
    'very nice to meet you',
    'hello nice to meet you',
    'hi nice to meet you',
  ],
  [
    'very good',
    'really good',
    'so good',
    'pretty good',
  ],
  [
    'i am ready',
    'i am all set',
    'ready',
  ],
  [
    'we are happy',
    'we are glad',
    'we are very happy',
  ],
];

/**
 * Lightweight token/phrase canonicalizers applied as a secondary fallback
 * so harmless everyday synonyms (e.g. "right now" vs "now", "test" vs "exam")
 * are accepted as valid alternatives without loosening core grammar checks.
 */
const LIGHTWEIGHT_SYNONYM_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bright now\b/g, 'now'],
  [/\bat the moment\b/g, 'now'],
  [/\bevery day\b/g, 'daily'],
  [/\bpractise\b/g, 'practice'],
  [/\bdifficult\b/g, 'hard'],
  [/\bexamination\b/g, 'exam'],
  [/\btest\b/g, 'exam'],
  [/\bmobile\b/g, 'phone'],
  [/\bcellphone\b/g, 'phone'],
  [/\bsmartphone\b/g, 'phone'],
  [/\bhelpful\b/g, 'useful'],
  [/\blaboratory\b/g, 'lab'],
  [/\b2\b/g, 'two'],
  [/\b9\b/g, 'nine'],
  [/\b9\s*oclock\b/g, 'nine'],
  [/\bnine\s*oclock\b/g, 'nine'],
  [/\b9\s*(?:am|pm)\b/g, 'nine'],
];

export function normalizeRecallText(text: string): string {
  let normalized = text
    .trim()
    .toLowerCase()
    .replace(/[’‘`´]/g, "'");

  for (const [pattern, replacement] of CONTRACTION_EXPANSIONS) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized
    .replace(/[.,!?;:¡¿"'()[\]«»—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function canonicalizeRecallSynonyms(normalized: string): string {
  let out = normalized;
  for (const [pattern, replacement] of LIGHTWEIGHT_SYNONYM_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s+/g, ' ').trim();
}

export interface RecallGradeResult {
  isCorrect: boolean;
  matchType: 'canonical' | 'alternative' | 'wrong';
  canonicalAnswer: string;
}

export function gradeActiveRecall(
  userInput: string,
  prompt: Pick<BossRecallPrompt, 'targetAnswer' | 'acceptedAnswers' | 'acceptableAnswers'>
): RecallGradeResult {
  const canonicalAnswer = prompt.targetAnswer;
  const normalizedInput = normalizeRecallText(userInput);
  if (!normalizedInput) {
    return { isCorrect: false, matchType: 'wrong', canonicalAnswer };
  }

  const normalizedTarget = normalizeRecallText(canonicalAnswer);
  if (normalizedInput === normalizedTarget) {
    return { isCorrect: true, matchType: 'canonical', canonicalAnswer };
  }

  const altCandidates = [
    ...(prompt.acceptedAnswers ?? []),
    ...(prompt.acceptableAnswers ?? []),
  ];
  const normalizedAlts = altCandidates
    .map(normalizeRecallText)
    .filter(Boolean);

  if (normalizedAlts.includes(normalizedInput)) {
    return { isCorrect: true, matchType: 'alternative', canonicalAnswer };
  }

  for (const group of PHRASE_EQUIVALENCE_GROUPS) {
    if (group.includes(normalizedTarget) && group.includes(normalizedInput)) {
      return { isCorrect: true, matchType: 'alternative', canonicalAnswer };
    }
  }

  const synInput = canonicalizeRecallSynonyms(normalizedInput);
  const synCandidates = [normalizedTarget, ...normalizedAlts].map(canonicalizeRecallSynonyms);
  if (synCandidates.includes(synInput)) {
    return { isCorrect: true, matchType: 'alternative', canonicalAnswer };
  }

  return { isCorrect: false, matchType: 'wrong', canonicalAnswer };
}

export function isSupportedCognitiveLang(lang: string): lang is SupportedCognitiveLang {
  return lang === 'en' || lang === 'ar' || lang === 'de' || lang === 'fr' || lang === 'es' || lang === 'tr' || lang === 'it';
}

function getRawHandCraftedForLang(lang: string): {
  resolvedLang: SupportedCognitiveLang;
  handCrafted: readonly CognitiveLevelDefinition[] | null;
} {
  switch (lang) {
    case 'ar':
      return { resolvedLang: 'ar', handCrafted: ARABIC_COGNITIVE_CURRICULUM };
    case 'de':
      return { resolvedLang: 'de', handCrafted: GERMAN_COGNITIVE_CURRICULUM };
    case 'it':
      return { resolvedLang: 'it', handCrafted: ITALIAN_COGNITIVE_CURRICULUM };
    case 'fr':
    case 'es':
    case 'tr':
      return {
        resolvedLang: lang,
        handCrafted: getCachedLanguagePack(lang) ? getCachedRawPackLevels(lang) : null,
      };
    case 'en':
    default:
      return { resolvedLang: 'en', handCrafted: ENGLISH_COGNITIVE_CURRICULUM };
  }
}

/**
 * Lazily retrieves & memoizes ONLY the 20 levels of the requested CEFR band
 * (`a1`: 1–20, `a2`: 21–40, `b1`: 41–60, `b2`: 61–80, `c1`: 81–100) so startup
 * and band switching stay instant without synthesizing inactive bands.
 */
export function getLanguageBandCurriculum(
  lang: string,
  band: CefrBandKey
): readonly CognitiveLevelDefinition[] {
  const { resolvedLang, handCrafted } = getRawHandCraftedForLang(lang);
  if (!handCrafted) return [];
  return getBandLevelsForLanguage(resolvedLang, band, handCrafted);
}

export function getLanguageCurriculum(lang: string): readonly CognitiveLevelDefinition[] {
  if (isExperimentalPackLang(lang)) {
    return getCachedPackLevels(lang);
  }
  const { resolvedLang, handCrafted } = getRawHandCraftedForLang(lang);
  if (!handCrafted) return [];
  return getFull100LevelCurriculum(resolvedLang, handCrafted);
}

export function getReadyLanguageCurriculum(lang: string): readonly CognitiveLevelDefinition[] {
  return getLanguageCurriculum(lang).filter((lvl) => lvl.status === 'ready');
}

export function isBandUnlocked(
  state: CognitivePathState,
  lang: string,
  band: CefrBandKey
): boolean {
  const bandDef = getBandDefinition(band);
  if (bandDef.startLevel <= 1) return true;
  const prevLevelId = `${lang}-lvl-${bandDef.startLevel - 1}`;
  const prevRec = getLevelRecord(state, lang, prevLevelId);
  return prevRec.stars >= 1 || prevRec.completedStages.includes('boss_recall');
}

export function getBandCompletedCount(
  state: CognitivePathState,
  lang: string,
  band: CefrBandKey
): number {
  const bandDef = getBandDefinition(band);
  let completed = 0;
  for (let n = bandDef.startLevel; n <= bandDef.endLevel; n += 1) {
    const rec = getLevelRecord(state, lang, `${lang}-lvl-${n}`);
    if (rec.stars >= 1 || rec.completedStages.includes('boss_recall')) {
      completed += 1;
    }
  }
  return completed;
}

export function cefrBadgeToBandKey(badge: string): CefrBandKey {
  const normalized = badge.trim().toLowerCase();
  if (normalized.startsWith('c1') || normalized.startsWith('c2')) return 'c1';
  if (normalized.startsWith('b2')) return 'b2';
  if (normalized.startsWith('b1')) return 'b1';
  if (normalized.startsWith('a2')) return 'a2';
  return 'a1';
}

/**
 * Unlocks all levels strictly prior to `targetBand.startLevel` (e.g. via
 * Placement Test or Band Jump Test) without overwriting higher existing stars.
 */
export function unlockCognitivePathToBand(
  lang: string,
  targetBand: CefrBandKey,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): CognitivePathState {
  const bandDef = getBandDefinition(targetBand);
  const state = loadCognitivePathState(storage);
  if (bandDef.startLevel <= 1) return state;

  const langMap = { ...(state.byLang[lang] || {}) };
  const nowISO = new Date().toISOString();

  for (let levelNum = 1; levelNum < bandDef.startLevel; levelNum += 1) {
    const levelId = `${lang}-lvl-${levelNum}`;
    const prev = getLevelRecord(state, lang, levelId);
    if (prev.stars >= 1 && prev.completedStages.includes('boss_recall')) {
      continue;
    }
    langMap[levelId] = {
      levelId,
      completedStages: [...STAGE_ORDER],
      stars: Math.max(prev.stars, 1) as 0 | 1 | 2 | 3,
      bestAccuracy: Math.max(prev.bestAccuracy, 80),
      lastHintsUsed: prev.lastHintsUsed,
      completedAtISO: prev.completedAtISO || nowISO,
    };
  }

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
  curriculum?: readonly CognitiveLevelDefinition[]
): boolean {
  if (level.status === 'under_construction') return false;
  if (level.levelNumber <= 1) return true;
  const prevInSlice = curriculum?.find((l) => l.levelNumber === level.levelNumber - 1);
  const prevId = prevInSlice?.id ?? `${lang}-lvl-${level.levelNumber - 1}`;
  const prevRec = getLevelRecord(state, lang, prevId);
  return prevRec.stars >= 1 || prevRec.completedStages.includes('boss_recall');
}

export function getActiveLevelNumber(
  state: CognitivePathState,
  lang: string,
  curriculum?: readonly CognitiveLevelDefinition[]
): number {
  if (curriculum && curriculum.length > 0) {
    const readyLevels = curriculum.filter((l) => l.status === 'ready');
    for (const lvl of readyLevels) {
      const rec = getLevelRecord(state, lang, lvl.id);
      if (rec.stars === 0 && !rec.completedStages.includes('boss_recall')) {
        return lvl.levelNumber;
      }
    }
    return readyLevels[readyLevels.length - 1]?.levelNumber || 1;
  }
  // Fast O(100) lookup without forcing synthesis of all 5 bands
  for (let n = 1; n <= TOTAL_CEFR_LEVELS; n += 1) {
    const rec = getLevelRecord(state, lang, `${lang}-lvl-${n}`);
    if (rec.stars === 0 && !rec.completedStages.includes('boss_recall')) {
      return n;
    }
  }
  return TOTAL_CEFR_LEVELS;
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
    const baseXp = 40 + starsEarned * 15;
    const xpMultiplier =
      typeof window !== 'undefined' && window.localStorage && isDoubleXpActive() ? 2 : 1;
    xpEarned = baseXp * xpMultiplier;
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
  const [packVersion, setPackVersion] = useState(0);
  const [isLoadingPack, setIsLoadingPack] = useState(
    () => isExperimentalPackLang(lang) && getCachedPackLevels(lang).length === 0
  );

  useEffect(() => {
    const refresh = () => setPathState(loadCognitivePathState());
    window.addEventListener(COGNITIVE_PATH_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(COGNITIVE_PATH_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    if (!isExperimentalPackLang(lang)) {
      setIsLoadingPack(false);
      return;
    }
    if (getCachedPackLevels(lang).length > 0) {
      setIsLoadingPack(false);
      return;
    }
    let cancelled = false;
    setIsLoadingPack(true);
    void loadLanguagePack(lang).then(() => {
      if (!cancelled) {
        setPackVersion((v) => v + 1);
        setIsLoadingPack(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  void packVersion;
  const packReady = !isExperimentalPackLang(lang) || Boolean(getCachedLanguagePack(lang));
  const activeLevelNumber = getActiveLevelNumber(pathState, lang);
  const activeBand = getCefrBandForLevelNumber(activeLevelNumber);

  const getBandLevels = useCallback(
    (band: CefrBandKey) => getLanguageBandCurriculum(lang, band),
    [lang, packReady]
  );

  const getLevelByNumber = useCallback(
    (levelNumber: number) => {
      if (!packReady || levelNumber < 1 || levelNumber > TOTAL_CEFR_LEVELS) return null;
      const band = getCefrBandForLevelNumber(levelNumber);
      return getLanguageBandCurriculum(lang, band).find((l) => l.levelNumber === levelNumber) ?? null;
    },
    [lang, packReady]
  );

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

  const unlockBand = useCallback(
    (targetBand: CefrBandKey) => {
      const next = unlockCognitivePathToBand(lang, targetBand);
      setPathState(next);
      return next;
    },
    [lang]
  );

  return {
    pathState,
    packReady,
    totalLevels: TOTAL_CEFR_LEVELS,
    bands: CEFR_BAND_DEFINITIONS,
    activeBand,
    activeLevelNumber,
    isLoadingPack,
    getBandLevels,
    getLevelByNumber,
    completeStage,
    submitBossGate,
    unlockBand,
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
