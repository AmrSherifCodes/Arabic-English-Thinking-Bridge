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

export interface DailyQuestDef {
  id: string;
  metric: 'sessions' | 'points' | 'mushafOrLang' | 'questsDone';
  targetCount: number;
  rewardCoins: number;
  rewardHints: number;
  titleAr: string;
  titleEn: string;
  icon: string;
}

export const DAILY_QUESTS: readonly DailyQuestDef[] = [
  {
    id: 'daily-first-spark',
    metric: 'sessions',
    targetCount: 1,
    rewardCoins: 20,
    rewardHints: 0,
    titleAr: 'أكمل أول تمرين أو جلسة النهارده',
    titleEn: 'Finish 1 lesson or practice today',
    icon: '⚡',
  },
  {
    id: 'daily-hit-target',
    metric: 'points',
    targetCount: 1, // dynamically compares todayPoints >= targetPoints
    rewardCoins: 35,
    rewardHints: 0,
    titleAr: 'حقق هدف النقاط اليومي بالكامل',
    titleEn: 'Hit your daily XP target',
    icon: '🎯',
  },
  {
    id: 'daily-deep-focus',
    metric: 'mushafOrLang',
    targetCount: 2,
    rewardCoins: 30,
    rewardHints: 1,
    titleAr: 'أكمل درسين لغة أو راجع صفحتين مصحف',
    titleEn: 'Complete 2 language lessons or Mushaf pages',
    icon: '📚',
  },
  {
    id: 'daily-grand-chest',
    metric: 'questsDone',
    targetCount: 2,
    rewardCoins: 45,
    rewardHints: 1,
    titleAr: 'صندوق اليوم: استلم مهمتين يوميتين',
    titleEn: 'Daily Chest: Claim 2 daily quests',
    icon: '🎁',
  },
];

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

export interface MonthlyChallengeDef {
  id: string;
  metric: 'language' | 'activeDays' | 'mushaf' | 'totalSessions';
  targetCount: number;
  rewardCoins: number;
  rewardShields: number;
  rewardBoosts: number;
  titleAr: string;
  titleEn: string;
  icon: string;
}

export const MONTHLY_CHALLENGES: readonly MonthlyChallengeDef[] = [
  {
    id: 'monthly-lang-15',
    metric: 'language',
    targetCount: 15,
    rewardCoins: 250,
    rewardShields: 1,
    rewardBoosts: 0,
    titleAr: 'أكمل ١٥ درس لغة هذا الشهر',
    titleEn: 'Complete 15 Language Lessons',
    icon: '🌍',
  },
  {
    id: 'monthly-days-10',
    metric: 'activeDays',
    targetCount: 10,
    rewardCoins: 300,
    rewardShields: 2,
    rewardBoosts: 0,
    titleAr: 'التزم ١٠ أيام دراسة خلال الشهر',
    titleEn: 'Study on 10 Days This Month',
    icon: '🔥',
  },
  {
    id: 'monthly-mushaf-10',
    metric: 'mushaf',
    targetCount: 10,
    rewardCoins: 250,
    rewardShields: 1,
    rewardBoosts: 0,
    titleAr: 'راجع ١٠ صفحات في المصحف',
    titleEn: 'Review 10 Mushaf Pages',
    icon: '🕌',
  },
  {
    id: 'monthly-master-25',
    metric: 'totalSessions',
    targetCount: 25,
    rewardCoins: 400,
    rewardShields: 1,
    rewardBoosts: 1,
    titleAr: 'بطل الشهر: ٢٥ جلسة في أي قسم',
    titleEn: 'Monthly Champion: 25 Total Sessions',
    icon: '👑',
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
  /** Daily quests (reset each YYYY-MM-DD) */
  dailyDateKey: string;
  dailyProgress: {
    sessions: number;
    language: number;
    mushaf: number;
    science: number;
  };
  claimedDailyQuests: string[];
  /** Weekly milestones (reset each ISO week) */
  weekKey: string;
  weeklyProgress: {
    language: number;
    mushaf: number;
    science: number;
  };
  claimedWeeklyChests: string[];
  /** Monthly challenges (reset each YYYY-MM) */
  monthKey: string;
  monthlyProgress: {
    language: number;
    mushaf: number;
    science: number;
    totalSessions: number;
  };
  monthlyActiveDates: string[];
  claimedMonthlyChests: string[];
}

export function getDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getMonthKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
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
    dailyDateKey: getDateKey(now),
    dailyProgress: { sessions: 0, language: 0, mushaf: 0, science: 0 },
    claimedDailyQuests: [],
    weekKey: getIsoWeekKey(now),
    weeklyProgress: {
      language: 0,
      mushaf: 0,
      science: 0,
    },
    claimedWeeklyChests: [],
    monthKey: getMonthKey(now),
    monthlyProgress: {
      language: 0,
      mushaf: 0,
      science: 0,
      totalSessions: 0,
    },
    monthlyActiveDates: [],
    claimedMonthlyChests: [],
  };
}

function normalizePeriods(state: GoalsState, now = new Date()): GoalsState {
  const today = getDateKey(now);
  const currentWeek = getIsoWeekKey(now);
  const currentMonth = getMonthKey(now);
  let next = state;

  if (next.dailyDateKey !== today) {
    next = {
      ...next,
      dailyDateKey: today,
      dailyProgress: { sessions: 0, language: 0, mushaf: 0, science: 0 },
      claimedDailyQuests: [],
    };
  }

  if (next.weekKey !== currentWeek) {
    next = {
      ...next,
      weekKey: currentWeek,
      weeklyProgress: { language: 0, mushaf: 0, science: 0 },
      claimedWeeklyChests: [],
    };
  }

  if (next.monthKey !== currentMonth) {
    next = {
      ...next,
      monthKey: currentMonth,
      monthlyProgress: { language: 0, mushaf: 0, science: 0, totalSessions: 0 },
      monthlyActiveDates: [],
      claimedMonthlyChests: [],
    };
  }

  return next;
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
      dailyDateKey: typeof parsed.dailyDateKey === 'string' ? parsed.dailyDateKey : defaults.dailyDateKey,
      dailyProgress: {
        sessions: Number(parsed.dailyProgress?.sessions) || 0,
        language: Number(parsed.dailyProgress?.language) || 0,
        mushaf: Number(parsed.dailyProgress?.mushaf) || 0,
        science: Number(parsed.dailyProgress?.science) || 0,
      },
      claimedDailyQuests: Array.isArray(parsed.claimedDailyQuests)
        ? Array.from(new Set(parsed.claimedDailyQuests.filter((id): id is string => typeof id === 'string')))
        : [],
      weekKey: typeof parsed.weekKey === 'string' ? parsed.weekKey : defaults.weekKey,
      weeklyProgress: {
        language: Number(parsed.weeklyProgress?.language) || 0,
        mushaf: Number(parsed.weeklyProgress?.mushaf) || 0,
        science: Number(parsed.weeklyProgress?.science) || 0,
      },
      claimedWeeklyChests: Array.isArray(parsed.claimedWeeklyChests)
        ? Array.from(new Set(parsed.claimedWeeklyChests.filter((id): id is string => typeof id === 'string')))
        : [],
      monthKey: typeof parsed.monthKey === 'string' ? parsed.monthKey : defaults.monthKey,
      monthlyProgress: {
        language: Number(parsed.monthlyProgress?.language) || 0,
        mushaf: Number(parsed.monthlyProgress?.mushaf) || 0,
        science: Number(parsed.monthlyProgress?.science) || 0,
        totalSessions: Number(parsed.monthlyProgress?.totalSessions) || 0,
      },
      monthlyActiveDates: Array.isArray(parsed.monthlyActiveDates)
        ? Array.from(new Set(parsed.monthlyActiveDates.filter((d): d is string => typeof d === 'string')))
        : [],
      claimedMonthlyChests: Array.isArray(parsed.claimedMonthlyChests)
        ? Array.from(new Set(parsed.claimedMonthlyChests.filter((id): id is string => typeof id === 'string')))
        : [],
    };
    return normalizePeriods(hydrated, now);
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

  const nextDaily = {
    ...prev.dailyProgress,
    sessions: prev.dailyProgress.sessions + units,
  };
  const nextWeekly = { ...prev.weeklyProgress };
  const nextMonthly = {
    ...prev.monthlyProgress,
    totalSessions: prev.monthlyProgress.totalSessions + units,
  };

  if (kind === 'language') {
    nextDaily.language += units;
    nextWeekly.language += units;
    nextMonthly.language += units;
  }
  if (kind === 'mushaf') {
    nextDaily.mushaf += units;
    nextWeekly.mushaf += units;
    nextMonthly.mushaf += units;
  }
  if (kind === 'science') {
    nextDaily.science += units;
    nextWeekly.science += units;
    nextMonthly.science += units;
  }

  const nextMonthlyActiveDates = prev.monthlyActiveDates.includes(todayKey)
    ? prev.monthlyActiveDates
    : [...prev.monthlyActiveDates, todayKey];

  const next: GoalsState = {
    ...prev,
    dailyPointsByDate: {
      ...prev.dailyPointsByDate,
      [todayKey]: (prev.dailyPointsByDate[todayKey] || 0) + pointsDelta,
    },
    streakDays: streakEval.nextStreak,
    lastActiveDate: todayKey,
    shieldSavedDate: streakEval.shieldSavedDate,
    dailyProgress: nextDaily,
    weeklyProgress: nextWeekly,
    monthlyProgress: nextMonthly,
    monthlyActiveDates: nextMonthlyActiveDates,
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

export function getDailyQuestProgress(
  state: GoalsState,
  quest: DailyQuestDef,
  now = new Date()
): { current: number; target: number } {
  const todayKey = getDateKey(now);
  const todayPoints = state.dailyPointsByDate[todayKey] || 0;
  const targetPoints = DAILY_GOAL_PRESETS[state.preset].pointsTarget;

  if (quest.metric === 'sessions') {
    return { current: Math.min(quest.targetCount, state.dailyProgress.sessions), target: quest.targetCount };
  }
  if (quest.metric === 'points') {
    return { current: Math.min(targetPoints, todayPoints), target: targetPoints };
  }
  if (quest.metric === 'mushafOrLang') {
    const combined = state.dailyProgress.language + state.dailyProgress.mushaf;
    return { current: Math.min(quest.targetCount, combined), target: quest.targetCount };
  }
  const nonGrandClaimed = state.claimedDailyQuests.filter((id) => id !== 'daily-grand-chest').length;
  return { current: Math.min(quest.targetCount, nonGrandClaimed), target: quest.targetCount };
}

export function getMonthlyChallengeProgress(
  state: GoalsState,
  challenge: MonthlyChallengeDef
): { current: number; target: number } {
  if (challenge.metric === 'language') {
    return { current: Math.min(challenge.targetCount, state.monthlyProgress.language), target: challenge.targetCount };
  }
  if (challenge.metric === 'mushaf') {
    return { current: Math.min(challenge.targetCount, state.monthlyProgress.mushaf), target: challenge.targetCount };
  }
  if (challenge.metric === 'activeDays') {
    return { current: Math.min(challenge.targetCount, state.monthlyActiveDates.length), target: challenge.targetCount };
  }
  return { current: Math.min(challenge.targetCount, state.monthlyProgress.totalSessions), target: challenge.targetCount };
}

function grantQuestRewardsToEconomy(payload: {
  coins: number;
  shields?: number;
  hints?: number;
  boosts?: number;
  txPrefix: string;
  reasonAr: string;
  reasonEn: string;
}) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const econ = loadEconomyState();
  saveEconomyState({
    ...econ,
    coins: econ.coins + payload.coins,
    shields: econ.shields + (payload.shields || 0),
    hintTokens: econ.hintTokens + (payload.hints || 0),
    doubleCoinBoosts: econ.doubleCoinBoosts + (payload.boosts || 0),
    coinHistory: [
      {
        id: `${payload.txPrefix}-${Date.now()}`,
        delta: payload.coins,
        reasonAr: payload.reasonAr,
        reasonEn: payload.reasonEn,
        timestampISO: new Date().toISOString(),
      },
      ...econ.coinHistory,
    ].slice(0, 40),
  });
  void awardArcadeWinCoins;
}

export function claimDailyQuest(
  questId: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage(),
  now: Date = new Date()
): { ok: boolean; coinsEarned: number; hintsEarned: number; state: GoalsState } {
  const def = DAILY_QUESTS.find((q) => q.id === questId);
  const prev = loadGoalsState(storage, now);
  if (!def || prev.claimedDailyQuests.includes(questId)) {
    return { ok: false, coinsEarned: 0, hintsEarned: 0, state: prev };
  }
  const { current, target } = getDailyQuestProgress(prev, def, now);
  if (current < target) {
    return { ok: false, coinsEarned: 0, hintsEarned: 0, state: prev };
  }

  const next: GoalsState = {
    ...prev,
    claimedDailyQuests: [...prev.claimedDailyQuests, questId],
  };
  saveGoalsState(next, storage);

  grantQuestRewardsToEconomy({
    coins: def.rewardCoins,
    hints: def.rewardHints,
    txPrefix: 'tx-daily',
    reasonAr: `مهمة اليوم: ${def.titleAr}`,
    reasonEn: `Daily Quest: ${def.titleEn}`,
  });

  return {
    ok: true,
    coinsEarned: def.rewardCoins,
    hintsEarned: def.rewardHints,
    state: next,
  };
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

  grantQuestRewardsToEconomy({
    coins: def.rewardCoins,
    shields: def.rewardShields,
    txPrefix: 'tx-weekly',
    reasonAr: `صندوق الأسبوع: ${def.titleAr}`,
    reasonEn: `Weekly Chest: ${def.titleEn}`,
  });

  return {
    ok: true,
    coinsEarned: def.rewardCoins,
    shieldsEarned: def.rewardShields,
    state: next,
  };
}

export function claimMonthlyChallenge(
  challengeId: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage(),
  now: Date = new Date()
): { ok: boolean; coinsEarned: number; shieldsEarned: number; boostsEarned: number; state: GoalsState } {
  const def = MONTHLY_CHALLENGES.find((c) => c.id === challengeId);
  const prev = loadGoalsState(storage, now);
  if (!def || prev.claimedMonthlyChests.includes(challengeId)) {
    return { ok: false, coinsEarned: 0, shieldsEarned: 0, boostsEarned: 0, state: prev };
  }
  const { current, target } = getMonthlyChallengeProgress(prev, def);
  if (current < target) {
    return { ok: false, coinsEarned: 0, shieldsEarned: 0, boostsEarned: 0, state: prev };
  }

  const next: GoalsState = {
    ...prev,
    claimedMonthlyChests: [...prev.claimedMonthlyChests, challengeId],
  };
  saveGoalsState(next, storage);

  grantQuestRewardsToEconomy({
    coins: def.rewardCoins,
    shields: def.rewardShields,
    boosts: def.rewardBoosts,
    txPrefix: 'tx-monthly',
    reasonAr: `تحدي الشهر: ${def.titleAr}`,
    reasonEn: `Monthly Challenge: ${def.titleEn}`,
  });

  return {
    ok: true,
    coinsEarned: def.rewardCoins,
    shieldsEarned: def.rewardShields,
    boostsEarned: def.rewardBoosts,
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

  const claimDaily = useCallback((id: string) => {
    const res = claimDailyQuest(id);
    setGoals(res.state);
    return res;
  }, []);

  const claimChest = useCallback((id: string) => {
    const res = claimWeeklyMilestoneChest(id);
    setGoals(res.state);
    return res;
  }, []);

  const claimMonthly = useCallback((id: string) => {
    const res = claimMonthlyChallenge(id);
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
    claimDaily,
    claimChest,
    claimMonthly,
  };
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
