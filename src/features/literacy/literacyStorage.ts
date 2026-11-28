// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { LiteracyProgressState, LiteracyStageId } from './types';

export const LITERACY_STORAGE_KEY = 'tb.literacyProgress.v1';

export function createDefaultLiteracyProgress(): LiteracyProgressState {
  return {
    completedStages: [],
    practicedLetters: [],
    masteredTashkeelIds: [],
    stitchedWordIds: [],
    masteredMaddIds: [],
    savedName: '',
    practicedSignIds: [],
    readSentenceIds: [],
    fatihaCompleted: false,
    totalXp: 0,
    lastStageId: 1,
  };
}

export function loadLiteracyProgress(): LiteracyProgressState {
  const defaults = createDefaultLiteracyProgress();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(LITERACY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<LiteracyProgressState>;
    return {
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      practicedLetters: Array.isArray(parsed.practicedLetters) ? parsed.practicedLetters : [],
      masteredTashkeelIds: Array.isArray(parsed.masteredTashkeelIds) ? parsed.masteredTashkeelIds : [],
      stitchedWordIds: Array.isArray(parsed.stitchedWordIds) ? parsed.stitchedWordIds : [],
      masteredMaddIds: Array.isArray(parsed.masteredMaddIds) ? parsed.masteredMaddIds : [],
      savedName: typeof parsed.savedName === 'string' ? parsed.savedName : '',
      practicedSignIds: Array.isArray(parsed.practicedSignIds) ? parsed.practicedSignIds : [],
      readSentenceIds: Array.isArray(parsed.readSentenceIds) ? parsed.readSentenceIds : [],
      fatihaCompleted: Boolean(parsed.fatihaCompleted),
      totalXp: typeof parsed.totalXp === 'number' && Number.isFinite(parsed.totalXp) ? parsed.totalXp : 0,
      lastStageId:
        parsed.lastStageId && parsed.lastStageId >= 1 && parsed.lastStageId <= 6
          ? parsed.lastStageId
          : 1,
    };
  } catch {
    return defaults;
  }
}

export function saveLiteracyProgress(state: LiteracyProgressState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LITERACY_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function markStageDone(
  state: LiteracyProgressState,
  stageId: LiteracyStageId,
  bonusXp: number = 30
): { nextState: LiteracyProgressState; awardedXp: number } {
  const alreadyDone = state.completedStages.includes(stageId);
  const awardedXp = alreadyDone ? 0 : bonusXp;
  const nextState: LiteracyProgressState = {
    ...state,
    completedStages: alreadyDone
      ? state.completedStages
      : [...state.completedStages, stageId].sort((a, b) => a - b),
    totalXp: state.totalXp + awardedXp,
    lastStageId: stageId,
  };
  return { nextState, awardedXp };
}

export function addUniqueProgressItem<
  K extends 'practicedLetters' | 'masteredTashkeelIds' | 'stitchedWordIds' | 'masteredMaddIds' | 'practicedSignIds' | 'readSentenceIds',
>(
  state: LiteracyProgressState,
  key: K,
  itemId: string,
  xpPerItem: number = 5
): { nextState: LiteracyProgressState; awardedXp: number } {
  const existing = state[key];
  if (existing.includes(itemId)) {
    return { nextState: state, awardedXp: 0 };
  }
  const nextState: LiteracyProgressState = {
    ...state,
    [key]: [...existing, itemId],
    totalXp: state.totalXp + xpPerItem,
  };
  return { nextState, awardedXp: xpPerItem };
}
