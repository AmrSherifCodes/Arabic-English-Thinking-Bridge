// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import { awardArcadeWinCoins, consumeShield, loadEconomyState, saveEconomyState } from './economy';

export const GOALS_STORAGE_KEY = 'tb.goals.v1';
export const GOALS_UPDATED_EVENT = 'tb:goals-updated';

export type DailyGoalPreset = 'light' | 'steady' | 'academic';

export const DAILY_GOAL_PRESETS: Record<
  DailyGoalPreset,
  { minutes: number; pointsTarget: number; labelAr: string; labelEn: string }
> = {
  light: { minutes: 5, pointsTarget: 20, labelAr: 'خفيف (٥ د)', labelEn: 'Light (5 min)' },
  steady: { minutes: 15, pointsTarget: 50, labelAr: 'ثابت (١٥ د)', labelEn: 'Steady (15 min)' },
  academic: { minutes: 30, pointsTarget: 100, labelAr: 'أكاديمي (٣٠ د)', labelEn: 'Academic (30 min)' },
};

export type GoalActivityKind = 'language' | 'mushaf' | 'science' | 'literacy' | 'general';

export interface WeeklyMilestoneDef {
  id: string;
  kind: 'language' | 'mushaf' | 'science';
  targetCount: number;
  rewardCoins: number;
  rewardShields: number;
  titleAr: string;
  titleEn: string;
  icon: string;
}

export const WEEKLY_MILESTONES: readonly WeeklyMilestoneDef[] = [
  {
    id: 'weekly-lang-3',
    kind: 'language',
    targetCount: 3,
    rewardCoins: 120,
    rewardShields: 1,
    titleAr: 'أكمل ٣ مستويات لغة',
    titleEn: 'Complete 3 Language Levels',
    icon: '🧭',
  },
  {
    id: 'weekly-mushaf-2',
    kind: 'mushaf',
    targetCount: 2,
    rewardCoins: 100,
    rewardShields: 0,
    titleAr: 'راجع صفحتين في المصحف',
    titleEn: 'Review 2 Mushaf Pages',
    icon: '📖',
  },
  {
    id: 'weekly-science-5',
    kind: 'science',
    targetCount: 5,
    rewardCoins: 100,
    rewardShields: 0,
    titleAr: 'فكّ ٥ مركبات في علوم+',
    titleEn: 'Decode 5 Science+ Compounds',
    icon: '⚗️',
  },
];

export interface GoalsState {
  version: 1;
  preset: DailyGoalPreset;
  /** Daily goal points keyed by YYYY-MM-DD */
  dailyPointsByDate: Record<string, number>;
  streakDays: number;
  lastActiveDate?: string;
  shieldSavedDate?: string;
  weekKey: string;
  weeklyProgress: {
    language: number;
    mushaf: number;
    science: number;
  };
  claimedWeeklyChests: string[];
}

export function getDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function createDefaultGoalsState(now = new Date()): GoalsState {
  return {
    version: 1,
    preset: 'steady',
    dailyPointsByDate: {},
    streakDays: 0,
    weekKey: getIsoWeekKey(now),
    weeklyProgress: {
      language: 0,
      mushaf: 0,
      science: 0,
    },
    claimedWeeklyChests: [],
  };
}

function normalizeWeek(state: GoalsState, now = new Date()): GoalsState {
  const currentWeek = getIsoWeekKey(now);
  if (state.weekKey === currentWeek) return state;
  return {
    ...state,
    weekKey: currentWeek,
    weeklyProgress: { language: 0, mushaf: 0, science: 0 },
    claimedWeeklyChests: [],
  };
}

export function loadGoalsState(
  storage: Pick<Storage, 'getItem'> | null = safeStorage(),
  now = new Date()
): GoalsState {
  const defaults = createDefaultGoalsState(now);
  try {
    const raw = storage?.getItem(GOALS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<GoalsState>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    const preset: DailyGoalPreset =
      parsed.preset === 'light' || parsed.preset === 'steady' || parsed.preset === 'academic'
        ? parsed.preset
        : 'steady';
    const hydrated: GoalsState = {
      version: 1,
      preset,
      dailyPointsByDate:
        parsed.dailyPointsByDate && typeof parsed.dailyPointsByDate === 'object'
          ? { ...parsed.dailyPointsByDate }
          : {},
      streakDays:
        typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
          ? Math.max(0, Math.floor(parsed.streakDays))
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : undefined,
      shieldSavedDate: typeof parsed.shieldSavedDate === 'string' ? parsed.shieldSavedDate : undefined,
      weekKey: typeof parsed.weekKey === 'string' ? parsed.weekKey : defaults.weekKey,
      weeklyProgress: {
        language: Number(parsed.weeklyProgress?.language) || 0,
        mushaf: Number(parsed.weeklyProgress?.mushaf) || 0,
        science: Number(parsed.weeklyProgress?.science) || 0,
      },
      claimedWeeklyChests: Array.isArray(parsed.claimedWeeklyChests)
        ? Array.from(new Set(parsed.claimedWeeklyChests.filter((id): id is string => typeof id === 'string')))
        : [],
    };
    return normalizeWeek(hydrated, now);
  } catch {
    return defaults;
  }
}

export function saveGoalsState(
  state: GoalsState,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): GoalsState {
  try {
    storage?.setItem(GOALS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GOALS_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

function daysBetween(prevDateKey: string, currDateKey: string): number {
  const prevMs = Date.parse(`${prevDateKey}T00:00:00Z`);
  const currMs = Date.parse(`${currDateKey}T00:00:00Z`);
  if (!Number.isFinite(prevMs) || !Number.isFinite(currMs)) return 0;
  return Math.round((currMs - prevMs) / 86400000);
}

/**
 * Evaluates streak continuity, consuming a Streak Shield automatically if 1 day was missed.
 */
export function evaluateStreakContinuity(
  state: GoalsState,
  todayKey: string,
  hasShield: boolean
): { nextStreak: number; consumedShield: boolean; shieldSavedDate?: string } {
  if (!state.lastActiveDate) {
    return { nextStreak: 1, consumedShield: false, shieldSavedDate: state.shieldSavedDate };
  }
  if (state.lastActiveDate === todayKey) {
    return { nextStreak: Math.max(1, state.streakDays), consumedShield: false, shieldSavedDate: state.shieldSavedDate };
  }
  const gap = daysBetween(state.lastActiveDate, todayKey);
  if (gap === 1) {
    return { nextStreak: state.streakDays + 1, consumedShield: false, shieldSavedDate: state.shieldSavedDate };
  }
  if (gap === 2 && hasShield) {
    return {
      nextStreak: state.streakDays + 1,
      consumedShield: true,
      shieldSavedDate: todayKey,
    };
  }
  return { nextStreak: 1, consumedShield: false, shieldSavedDate: state.shieldSavedDate };
}

export function recordGoalActivity(
  kind: GoalActivityKind,
  units = 1,
  options: {
    now?: Date;
    storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
    pointsPerUnit?: number;
  } = {}
): { state: GoalsState; shieldUsed: boolean } {
  const now = options.now ?? new Date();
  const storage = options.storage === undefined ? safeStorage() : options.storage;
  const todayKey = getDateKey(now);
  const prev = loadGoalsState(storage, now);
  const pointsDelta = Math.max(1, Math.round(units * (options.pointsPerUnit ?? 15)));

  const econ = typeof window !== 'undefined' && window.localStorage ? loadEconomyState() : null;
  const hasShield = econ ? econ.shields > 0 : false;
  const streakEval = evaluateStreakContinuity(prev, todayKey, hasShield);

  if (streakEval.consumedShield && typeof window !== 'undefined' && window.localStorage) {
    consumeShield();
  }

  const nextWeekly = { ...prev.weeklyProgress };
  if (kind === 'language') nextWeekly.language += units;
  if (kind === 'mushaf') nextWeekly.mushaf += units;
  if (kind === 'science') nextWeekly.science += units;

  const next: GoalsState = {
    ...prev,
    dailyPointsByDate: {
      ...prev.dailyPointsByDate,
      [todayKey]: (prev.dailyPointsByDate[todayKey] || 0) + pointsDelta,
    },
    streakDays: streakEval.nextStreak,
    lastActiveDate: todayKey,
    shieldSavedDate: streakEval.shieldSavedDate,
    weeklyProgress: nextWeekly,
  };

  saveGoalsState(next, storage);
  return { state: next, shieldUsed: streakEval.consumedShield };
}

export function setDailyTargetPreset(
  preset: DailyGoalPreset,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): GoalsState {
  const prev = loadGoalsState(storage);
  const next: GoalsState = { ...prev, preset };
  saveGoalsState(next, storage);
  return next;
}

export function claimWeeklyMilestoneChest(
  milestoneId: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage(),
  now: Date = new Date()
): { ok: boolean; coinsEarned: number; shieldsEarned: number; state: GoalsState } {
  const def = WEEKLY_MILESTONES.find((m) => m.id === milestoneId);
  const prev = loadGoalsState(storage, now);
  if (!def || prev.claimedWeeklyChests.includes(milestoneId)) {
    return { ok: false, coinsEarned: 0, shieldsEarned: 0, state: prev };
  }
  const current = prev.weeklyProgress[def.kind] || 0;
  if (current < def.targetCount) {
    return { ok: false, coinsEarned: 0, shieldsEarned: 0, state: prev };
  }

  const next: GoalsState = {
    ...prev,
    claimedWeeklyChests: [...prev.claimedWeeklyChests, milestoneId],
  };
  saveGoalsState(next, storage);

  if (typeof window !== 'undefined' && window.localStorage) {
    const econ = loadEconomyState();
    const updated = {
      ...econ,
      coins: econ.coins + def.rewardCoins,
      shields: econ.shields + def.rewardShields,
      coinHistory: [
        {
          id: `tx-weekly-${Date.now()}`,
          delta: def.rewardCoins,
          reasonAr: `صندوق الأسبوع: ${def.titleAr}`,
          reasonEn: `Weekly Chest: ${def.titleEn}`,
          timestampISO: new Date().toISOString(),
        },
        ...econ.coinHistory,
      ].slice(0, 40),
    };
    saveEconomyState(updated);
    void awardArcadeWinCoins;
  }

  return {
    ok: true,
    coinsEarned: def.rewardCoins,
    shieldsEarned: def.rewardShields,
    state: next,
  };
}

export function getLastSevenDaysSummary(
  state: GoalsState,
  now = new Date()
): Array<{ dateKey: string; labelAr: string; labelEn: string; points: number; goalMet: boolean }> {
  const target = DAILY_GOAL_PRESETS[state.preset].pointsTarget;
  const arDays = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  const enDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const list: Array<{ dateKey: string; labelAr: string; labelEn: string; points: number; goalMet: boolean }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    const key = getDateKey(d);
    const pts = state.dailyPointsByDate[key] || 0;
    const dow = d.getDay();
    list.push({
      dateKey: key,
      labelAr: arDays[dow],
      labelEn: enDays[dow],
      points: pts,
      goalMet: pts >= target,
    });
  }
  return list;
}

export function useGoalsStore() {
  const [goals, setGoals] = useState<GoalsState>(() => loadGoalsState());

  useEffect(() => {
    const refresh = () => setGoals(loadGoalsState());
    window.addEventListener(GOALS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(GOALS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const updatePreset = useCallback((preset: DailyGoalPreset) => {
    setGoals(setDailyTargetPreset(preset));
  }, []);

  const claimChest = useCallback((id: string) => {
    const res = claimWeeklyMilestoneChest(id);
    setGoals(res.state);
    return res;
  }, []);

  const todayKey = getDateKey();
  const todayPoints = goals.dailyPointsByDate[todayKey] || 0;
  const targetPoints = DAILY_GOAL_PRESETS[goals.preset].pointsTarget;
  const ringPercent = Math.min(100, Math.round((todayPoints / Math.max(1, targetPoints)) * 100));

  return {
    goals,
    todayPoints,
    targetPoints,
    ringPercent,
    sevenDays: getLastSevenDaysSummary(goals),
    updatePreset,
    claimChest,
  };
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
