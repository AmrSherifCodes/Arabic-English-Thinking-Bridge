// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState, useCallback } from 'react';
import { ThemeId, THEME_MAP, setActiveTheme } from './themeStore';
import {
  HADITH_SECRET_VAULT_COST,
  isHadithVaultUnlocked,
  setHadithVaultUnlocked,
} from '../../app/modules';

export const ECONOMY_STORAGE_KEY = 'tb.economy.v1';
export const ECONOMY_UPDATED_EVENT = 'tb:economy-updated';

export type StarRating = 0 | 1 | 2 | 3;
export type ChestTier = 'wooden' | 'silver' | 'golden' | 'crown';
export type AvatarFrameId = 'classic' | 'nile-gold' | 'emerald-crest' | 'obsidian-crown';
export type PowerUpId = 'hint-pack' | 'shield-pack' | 'double-coin-boost';
export type BoosterId = 'streak-freeze' | 'double-xp-15m' | 'band-jump-token';
export type CommsBadgeId =
  | 'rookie-signal'
  | 'street-connector'
  | 'global-envoy'
  | 'boardroom-ace'
  | 'zenith-master';

export const STREAK_FREEZE_COST = 100;
export const DOUBLE_XP_BOOST_COST = 120;
export const DOUBLE_XP_DURATION_MS = 15 * 60 * 1000;
export const BAND_JUMP_TOKEN_COST = 400;

export interface BoosterDef {
  id: BoosterId;
  icon: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  cost: number;
}

export const STORE_BOOSTERS: readonly BoosterDef[] = [
  {
    id: 'streak-freeze',
    icon: '❄️',
    nameAr: 'تجميد السلسلة اليومية',
    nameEn: 'Streak Freeze',
    descAr: 'يحمي سلسلتك تلقائياً إذا فاتك يوم بدون تدريب (يُضاف لدرع السلسلة فوراً)',
    descEn: 'Auto-protects your daily streak if you miss a day (wired to streak shields)',
    cost: STREAK_FREEZE_COST,
  },
  {
    id: 'double-xp-15m',
    icon: '⚡',
    nameAr: 'مضاعف النقاط 2× XP (15 دقيقة)',
    nameEn: '2× XP Boost (15 Min)',
    descAr: 'يضاعف كل نقاط الخبرة XP المكتسبة من الدروس والتحديات لمدة 15 دقيقة',
    descEn: 'Doubles all XP earned from lessons and challenges for 15 minutes',
    cost: DOUBLE_XP_BOOST_COST,
  },
  {
    id: 'band-jump-token',
    icon: '🎫',
    nameAr: 'تذكرة القفز للمستوى التالي',
    nameEn: 'Band-Jump Token',
    descAr: 'تفتح أي مرحلة CEFR مقفلة (A2 / B1 / B2 / C1) فوراً من المسار بدون انتظار',
    descEn: 'Instantly unlocks any locked CEFR band (A2 / B1 / B2 / C1) on your path',
    cost: BAND_JUMP_TOKEN_COST,
  },
];

export const STORE_BOOSTER_MAP: Record<BoosterId, BoosterDef> = STORE_BOOSTERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BoosterId, BoosterDef>
);

export interface CoinTransaction {
  id: string;
  delta: number;
  reasonAr: string;
  reasonEn: string;
  timestampISO: string;
}

export interface PowerUpDef {
  id: PowerUpId;
  icon: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  cost: number;
  grantQty: number;
}

export const POWER_UPS: PowerUpDef[] = [
  {
    id: 'hint-pack',
    icon: '🎯',
    nameAr: 'قناص الكومبو (×3)',
    nameEn: 'Combo Sniper (×3)',
    descAr: 'يحمي مضاعف الكومبو (x3) ويحذف الفخاخ في اختبارات الزعيم والتحدي السريع',
    descEn: 'Protects your x3 XP combo multiplier and clears traps in Boss & Blitz drills',
    cost: 45,
    grantQty: 3,
  },
  {
    id: 'shield-pack',
    icon: '🛡️',
    nameAr: 'حزمة دروع الدقة (×2)',
    nameEn: 'Accuracy Shield Pack (×2)',
    descAr: 'تحمي دقتك تلقائياً عند أول خطأ في الجولة للحفاظ على 3 نجوم',
    descEn: 'Auto-protects your accuracy on a mistake to keep your 3-star payout',
    cost: 60,
    grantQty: 2,
  },
  {
    id: 'double-coin-boost',
    icon: '⚡',
    nameAr: 'مضاعف العملات (2×)',
    nameEn: '2× Coin Boost',
    descAr: 'يضاعف مكافأة عملات الجسر في مهمتك القادمة بالكامل',
    descEn: 'Doubles your entire Bridge Coin payout on your next mission',
    cost: 80,
    grantQty: 1,
  },
];

export const POWER_UP_MAP: Record<PowerUpId, PowerUpDef> = POWER_UPS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PowerUpId, PowerUpDef>
);

export interface CommsBadgeDef {
  id: CommsBadgeId;
  icon: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  cost: number;
  accentColor: string;
}

export const COMMS_BADGES: CommsBadgeDef[] = [
  {
    id: 'rookie-signal',
    icon: '📡',
    nameAr: 'إشارة المبتدئ',
    nameEn: 'Rookie Signal',
    descAr: 'وسام البداية لأول تواصل حقيقي على خط A–Z',
    descEn: 'Starter comms insignia for your first A–Z contact',
    cost: 0,
    accentColor: '#22D3EE',
  },
  {
    id: 'street-connector',
    icon: '☕',
    nameAr: 'مُحاور الشارع',
    nameEn: 'Street Connector',
    descAr: 'تُتقن مواقف الشارع والمقهى والاتجاهات بدون تردد',
    descEn: 'Handle cafés, markets, and street directions effortlessly',
    cost: 90,
    accentColor: '#10B981',
  },
  {
    id: 'global-envoy',
    icon: '✈️',
    nameAr: 'مبعوث السفر',
    nameEn: 'Global Envoy',
    descAr: 'مستعد لكل مواقف المطارات والفنادق والطوارئ حول العالم',
    descEn: 'Prepared for airports, hotels, and travel surprises worldwide',
    cost: 160,
    accentColor: '#38BDF8',
  },
  {
    id: 'boardroom-ace',
    icon: '💼',
    nameAr: 'نجم الاجتماعات',
    nameEn: 'Boardroom Ace',
    descAr: 'مفاوضات ذكية ومقابلات عمل وعروض احترافية بالإنجليزية',
    descEn: 'Sharp interviews, remote standups, and salary negotiations',
    cost: 260,
    accentColor: '#F59E0B',
  },
  {
    id: 'zenith-master',
    icon: '👑',
    nameAr: 'قائد قمة Z',
    nameEn: 'Zenith Summit Master',
    descAr: 'أعلى وسام تواصل على مسار A ➔ Z من الطلاقة الأولى حتى القمة',
    descEn: 'Highest A ➔ Z comms honor for full C1 diplomatic fluency',
    cost: 400,
    accentColor: '#A855F7',
  },
];

export const COMMS_BADGE_MAP: Record<CommsBadgeId, CommsBadgeDef> = COMMS_BADGES.reduce(
  (acc, badge) => {
    acc[badge.id] = badge;
    return acc;
  },
  {} as Record<CommsBadgeId, CommsBadgeDef>
);

export interface AvatarFrameDef {
  id: AvatarFrameId;
  nameAr: string;
  nameEn: string;
  badge: string;
  cost: number;
  ringColor: string;
  accentBg: string;
}

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  {
    id: 'classic',
    nameAr: 'الإطار الكلاسيكي',
    nameEn: 'Classic Ring',
    badge: '🎯',
    cost: 0,
    ringColor: '#0891B2',
    accentBg: 'rgba(8, 145, 178, 0.16)',
  },
  {
    id: 'nile-gold',
    nameAr: 'إطار ذهب النيل',
    nameEn: 'Nile Gold',
    badge: '👑',
    cost: 100,
    ringColor: '#D97706',
    accentBg: 'rgba(217, 119, 6, 0.18)',
  },
  {
    id: 'emerald-crest',
    nameAr: 'وسام الزمرد',
    nameEn: 'Emerald Crest',
    badge: '💎',
    cost: 200,
    ringColor: '#10B981',
    accentBg: 'rgba(16, 185, 129, 0.18)',
  },
  {
    id: 'obsidian-crown',
    nameAr: 'تاج الأوبسيديان',
    nameEn: 'Obsidian Crown',
    badge: '⚔️',
    cost: 350,
    ringColor: '#A855F7',
    accentBg: 'rgba(168, 85, 247, 0.2)',
  },
];

export const AVATAR_FRAME_MAP: Record<AvatarFrameId, AvatarFrameDef> = AVATAR_FRAMES.reduce(
  (acc, frame) => {
    acc[frame.id] = frame;
    return acc;
  },
  {} as Record<AvatarFrameId, AvatarFrameDef>
);

export interface EconomyState {
  coins: number;
  shields: number;
  hintTokens: number;
  doubleCoinBoosts: number;
  streakFreezes: number;
  doubleXpExpiresAt: number | null;
  bandJumpTokens: number;
  fastTrackedMissionIds: string[];
  levelStars: Record<string, StarRating>;
  openedChests: string[];
  unlockedThemes: ThemeId[];
  unlockedFrames: AvatarFrameId[];
  equippedFrame: AvatarFrameId;
  unlockedBadges: CommsBadgeId[];
  equippedBadge: CommsBadgeId;
  coinHistory: CoinTransaction[];
  lastDailyStreakDate?: string;
}

export interface ChestReward {
  chestId: string;
  tier: ChestTier;
  coins: number;
  shields: number;
  unlockedFrame?: AvatarFrameId;
  unlockedTheme?: ThemeId;
}

export const LEVEL_COMPLETION_COINS = 30;
export const THREE_STAR_BONUS_COINS = 20;
export const DAILY_STREAK_COINS = 25;
export const ARCADE_WIN_COINS = 40;
export const BUG_REPORT_REWARD_COINS = 50;

export const MISSION_BASE_COINS = 35;
export const MISSION_BOSS_BONUS_COINS = 45;
export const MISSION_STAR_BONUS_COINS = 25;
export const MISSION_FIRST_CLEAR_BONUS = 15;
export const MISSION_FAST_TRACK_COST = 75;
export const MISSION_BOSS_FAST_TRACK_COST = 120;
export const HADITH_VAULT_COST = HADITH_SECRET_VAULT_COST;

const MAX_COIN_HISTORY = 40;

function appendCoinTx(
  history: CoinTransaction[],
  delta: number,
  reasonAr: string,
  reasonEn: string
): CoinTransaction[] {
  if (delta === 0) return history;
  const tx: CoinTransaction = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    delta,
    reasonAr,
    reasonEn,
    timestampISO: new Date().toISOString(),
  };
  return [tx, ...history].slice(0, MAX_COIN_HISTORY);
}

export function createDefaultEconomyState(): EconomyState {
  return {
    coins: 0,
    shields: 1,
    hintTokens: 3,
    doubleCoinBoosts: 0,
    streakFreezes: 0,
    doubleXpExpiresAt: null,
    bandJumpTokens: 0,
    fastTrackedMissionIds: [],
    levelStars: {},
    openedChests: [],
    unlockedThemes: ['daylight-cyan'],
    unlockedFrames: ['classic'],
    equippedFrame: 'classic',
    unlockedBadges: ['rookie-signal'],
    equippedBadge: 'rookie-signal',
    coinHistory: [],
  };
}

export function loadEconomyState(): EconomyState {
  const defaults = createDefaultEconomyState();
  try {
    const raw = localStorage.getItem(ECONOMY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<EconomyState>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    const unlockedThemes = Array.isArray(parsed.unlockedThemes)
      ? Array.from(new Set<ThemeId>(['daylight-cyan', ...(parsed.unlockedThemes as ThemeId[])]))
      : defaults.unlockedThemes;

    const unlockedFrames = Array.isArray(parsed.unlockedFrames)
      ? Array.from(new Set<AvatarFrameId>(['classic', ...(parsed.unlockedFrames as AvatarFrameId[])]))
      : defaults.unlockedFrames;

    const equippedFrame: AvatarFrameId =
      parsed.equippedFrame && unlockedFrames.includes(parsed.equippedFrame)
        ? parsed.equippedFrame
        : 'classic';

    const unlockedBadges = Array.isArray(parsed.unlockedBadges)
      ? Array.from(
          new Set<CommsBadgeId>([
            'rookie-signal',
            ...(parsed.unlockedBadges.filter((b): b is CommsBadgeId => b in COMMS_BADGE_MAP)),
          ])
        )
      : defaults.unlockedBadges;

    const equippedBadge: CommsBadgeId =
      parsed.equippedBadge && unlockedBadges.includes(parsed.equippedBadge)
        ? parsed.equippedBadge
        : 'rookie-signal';

    const coinHistory = Array.isArray(parsed.coinHistory)
      ? parsed.coinHistory
          .filter(
            (tx): tx is CoinTransaction =>
              Boolean(tx) &&
              typeof tx === 'object' &&
              typeof tx.id === 'string' &&
              typeof tx.delta === 'number' &&
              typeof tx.reasonAr === 'string' &&
              typeof tx.reasonEn === 'string' &&
              typeof tx.timestampISO === 'string'
          )
          .slice(0, MAX_COIN_HISTORY)
      : [];

    return {
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, Math.floor(parsed.coins)) : defaults.coins,
      shields: typeof parsed.shields === 'number' && Number.isFinite(parsed.shields) ? Math.max(0, Math.floor(parsed.shields)) : defaults.shields,
      hintTokens: typeof parsed.hintTokens === 'number' && Number.isFinite(parsed.hintTokens) ? Math.max(0, Math.floor(parsed.hintTokens)) : defaults.hintTokens,
      doubleCoinBoosts: typeof parsed.doubleCoinBoosts === 'number' && Number.isFinite(parsed.doubleCoinBoosts) ? Math.max(0, Math.floor(parsed.doubleCoinBoosts)) : defaults.doubleCoinBoosts,
      streakFreezes: typeof parsed.streakFreezes === 'number' && Number.isFinite(parsed.streakFreezes) ? Math.max(0, Math.floor(parsed.streakFreezes)) : defaults.streakFreezes,
      doubleXpExpiresAt:
        typeof parsed.doubleXpExpiresAt === 'number' && Number.isFinite(parsed.doubleXpExpiresAt) && parsed.doubleXpExpiresAt > 0
          ? parsed.doubleXpExpiresAt
          : null,
      bandJumpTokens: typeof parsed.bandJumpTokens === 'number' && Number.isFinite(parsed.bandJumpTokens) ? Math.max(0, Math.floor(parsed.bandJumpTokens)) : defaults.bandJumpTokens,
      fastTrackedMissionIds: Array.isArray(parsed.fastTrackedMissionIds)
        ? Array.from(new Set(parsed.fastTrackedMissionIds.filter((id): id is string => typeof id === 'string')))
        : [],
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? { ...parsed.levelStars } : {},
      openedChests: Array.isArray(parsed.openedChests) ? Array.from(new Set(parsed.openedChests)) : [],
      unlockedThemes,
      unlockedFrames,
      equippedFrame,
      unlockedBadges,
      equippedBadge,
      coinHistory,
      lastDailyStreakDate: typeof parsed.lastDailyStreakDate === 'string' ? parsed.lastDailyStreakDate : undefined,
    };
  } catch {
    return defaults;
  }
}

export function saveEconomyState(state: EconomyState): EconomyState {
  try {
    localStorage.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ECONOMY_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

export function calculateStarRating(accuracyPercent: number, fastClear = false): 1 | 2 | 3 {
  if (accuracyPercent >= 95 || (accuracyPercent >= 85 && fastClear)) return 3;
  if (accuracyPercent >= 80) return 2;
  return 1;
}

export function awardLevelCompletion(
  levelId: string,
  accuracyPercent: number,
  options: { isPro?: boolean; fastClear?: boolean } = {}
): {
  state: EconomyState;
  coinsEarned: number;
  starsEarned: 1 | 2 | 3;
  bestStars: StarRating;
  upgradedToThreeStars: boolean;
} {
  const prev = loadEconomyState();
  const starsEarned = calculateStarRating(accuracyPercent, Boolean(options.fastClear));
  const prevStars: StarRating = prev.levelStars[levelId] || 0;
  const bestStars: StarRating = Math.max(prevStars, starsEarned) as StarRating;
  const upgradedToThreeStars = prevStars < 3 && bestStars === 3;

  const baseCoins = LEVEL_COMPLETION_COINS + (starsEarned === 3 ? THREE_STAR_BONUS_COINS : 0);
  const multiplier = options.isPro ? 2 : 1;
  const coinsEarned = baseCoins * multiplier;

  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coinsEarned,
    levelStars: {
      ...prev.levelStars,
      [levelId]: bestStars,
    },
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coinsEarned,
      `إتمام الدرس (${starsEarned}★)`,
      `Lesson clear (${starsEarned}★)`
    ),
  };

  saveEconomyState(next);
  return {
    state: next,
    coinsEarned,
    starsEarned,
    bestStars,
    upgradedToThreeStars,
  };
}

export function awardMissionCompletion(
  missionId: string,
  accuracyPercent: number,
  options: {
    isBoss?: boolean;
    useBoost?: boolean;
    firstClear?: boolean;
    titleAr?: string;
    titleEn?: string;
  } = {}
): {
  state: EconomyState;
  coinsEarned: number;
  starsEarned: 1 | 2 | 3;
  bestStars: StarRating;
  boostUsed: boolean;
} {
  const prev = loadEconomyState();
  const starsEarned = calculateStarRating(accuracyPercent, false);
  const prevStars: StarRating = prev.levelStars[missionId] || 0;
  const bestStars: StarRating = Math.max(prevStars, starsEarned) as StarRating;

  const rawCoins =
    MISSION_BASE_COINS +
    (options.isBoss ? MISSION_BOSS_BONUS_COINS : 0) +
    (starsEarned === 3 ? MISSION_STAR_BONUS_COINS : 0) +
    (options.firstClear ? MISSION_FIRST_CLEAR_BONUS : 0);

  const boostUsed = Boolean(options.useBoost && prev.doubleCoinBoosts > 0);
  const coinsEarned = boostUsed ? rawCoins * 2 : rawCoins;

  const labelAr = options.titleAr ? `مهمة: ${options.titleAr}` : `مهمة تواصل (${starsEarned}★)`;
  const labelEn = options.titleEn ? `Mission: ${options.titleEn}` : `Comms Mission (${starsEarned}★)`;

  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coinsEarned,
    doubleCoinBoosts: boostUsed ? Math.max(0, prev.doubleCoinBoosts - 1) : prev.doubleCoinBoosts,
    levelStars: {
      ...prev.levelStars,
      [missionId]: bestStars,
    },
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coinsEarned,
      boostUsed ? `${labelAr} (2×)` : labelAr,
      boostUsed ? `${labelEn} (2×)` : labelEn
    ),
  };

  saveEconomyState(next);
  return {
    state: next,
    coinsEarned,
    starsEarned,
    bestStars,
    boostUsed,
  };
}

export function awardDailyStreakCoins(
  isPro = false,
  dateKey = new Date().toISOString().slice(0, 10)
): { state: EconomyState; coinsEarned: number; awarded: boolean } {
  const prev = loadEconomyState();
  if (prev.lastDailyStreakDate === dateKey) {
    return { state: prev, coinsEarned: 0, awarded: false };
  }
  const coinsEarned = DAILY_STREAK_COINS * (isPro ? 2 : 1);
  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coinsEarned,
    lastDailyStreakDate: dateKey,
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coinsEarned,
      'مكافأة الدخول اليومي',
      'Daily streak bonus'
    ),
  };
  saveEconomyState(next);
  return { state: next, coinsEarned, awarded: true };
}

export function awardArcadeWinCoins(isPro = false): { state: EconomyState; coinsEarned: number } {
  const prev = loadEconomyState();
  const coinsEarned = ARCADE_WIN_COINS * (isPro ? 2 : 1);
  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coinsEarned,
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coinsEarned,
      'فوز تحدي الأركيد',
      'Arcade challenge win'
    ),
  };
  saveEconomyState(next);
  return { state: next, coinsEarned };
}

export function awardBugReportRewardCoins(): { state: EconomyState; coinsEarned: number } {
  const prev = loadEconomyState();
  const coinsEarned = BUG_REPORT_REWARD_COINS;
  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coinsEarned,
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coinsEarned,
      'مكافأة صائد الأخطاء 🐞',
      'Bug Hunter reward 🐞'
    ),
  };
  saveEconomyState(next);
  return { state: next, coinsEarned };
}

export function openMilestoneChest(
  chestId: string,
  tier: ChestTier,
  isPro = false
): { ok: boolean; alreadyOpened: boolean; reward?: ChestReward; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.openedChests.includes(chestId)) {
    return { ok: false, alreadyOpened: true, state: prev };
  }

  const multiplier = isPro ? 2 : 1;
  let coins = 60;
  let shields = 1;
  let unlockedFrame: AvatarFrameId | undefined;
  let unlockedTheme: ThemeId | undefined;

  if (tier === 'wooden') {
    coins = 60 * multiplier;
    shields = 1;
  } else if (tier === 'silver') {
    coins = 110 * multiplier;
    shields = 1;
    if (!prev.unlockedFrames.includes('nile-gold')) {
      unlockedFrame = 'nile-gold';
    } else {
      coins += 40 * multiplier;
    }
  } else if (tier === 'golden') {
    coins = 180 * multiplier;
    shields = 2;
    if (!prev.unlockedFrames.includes('emerald-crest')) {
      unlockedFrame = 'emerald-crest';
    } else {
      coins += 60 * multiplier;
    }
  } else {
    // crown
    coins = 300 * multiplier;
    shields = 3;
    if (!prev.unlockedFrames.includes('obsidian-crown')) {
      unlockedFrame = 'obsidian-crown';
    }
    if (!prev.unlockedThemes.includes('midnight-cyan')) {
      unlockedTheme = 'midnight-cyan';
    }
  }

  const next: EconomyState = {
    ...prev,
    coins: prev.coins + coins,
    shields: prev.shields + shields,
    openedChests: [...prev.openedChests, chestId],
    unlockedFrames: unlockedFrame
      ? Array.from(new Set<AvatarFrameId>([...prev.unlockedFrames, unlockedFrame]))
      : prev.unlockedFrames,
    unlockedThemes: unlockedTheme
      ? Array.from(new Set<ThemeId>([...prev.unlockedThemes, unlockedTheme]))
      : prev.unlockedThemes,
    coinHistory: appendCoinTx(
      prev.coinHistory,
      coins,
      `فتح صندوق (${tier})`,
      `Opened ${tier} chest`
    ),
  };

  saveEconomyState(next);

  return {
    ok: true,
    alreadyOpened: false,
    reward: {
      chestId,
      tier,
      coins,
      shields,
      unlockedFrame,
      unlockedTheme,
    },
    state: next,
  };
}

export function purchasePowerUp(
  powerUpId: PowerUpId
): { ok: boolean; reason?: 'insufficient_coins' | 'invalid_item'; state: EconomyState } {
  const prev = loadEconomyState();
  const def = POWER_UP_MAP[powerUpId];
  if (!def) {
    return { ok: false, reason: 'invalid_item', state: prev };
  }
  if (prev.coins < def.cost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  const next: EconomyState = {
    ...prev,
    coins: prev.coins - def.cost,
    hintTokens: powerUpId === 'hint-pack' ? prev.hintTokens + def.grantQty : prev.hintTokens,
    shields: powerUpId === 'shield-pack' ? prev.shields + def.grantQty : prev.shields,
    doubleCoinBoosts:
      powerUpId === 'double-coin-boost' ? prev.doubleCoinBoosts + def.grantQty : prev.doubleCoinBoosts,
    coinHistory: appendCoinTx(prev.coinHistory, -def.cost, `شراء ${def.nameAr}`, `Bought ${def.nameEn}`),
  };

  saveEconomyState(next);
  return { ok: true, state: next };
}

export function consumeHintToken(): { ok: boolean; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.hintTokens <= 0) {
    return { ok: false, state: prev };
  }
  const next: EconomyState = {
    ...prev,
    hintTokens: prev.hintTokens - 1,
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function consumeShield(): { ok: boolean; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.shields <= 0) {
    return { ok: false, state: prev };
  }
  const next: EconomyState = {
    ...prev,
    shields: prev.shields - 1,
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function isDoubleXpActive(nowMs = Date.now()): boolean {
  const econ = loadEconomyState();
  return Boolean(econ.doubleXpExpiresAt && econ.doubleXpExpiresAt > nowMs);
}

export function getDoubleXpRemainingSeconds(nowMs = Date.now()): number {
  const econ = loadEconomyState();
  if (!econ.doubleXpExpiresAt || econ.doubleXpExpiresAt <= nowMs) return 0;
  return Math.ceil((econ.doubleXpExpiresAt - nowMs) / 1000);
}

export function purchaseBooster(
  boosterId: BoosterId,
  nowMs = Date.now()
): { ok: boolean; reason?: 'insufficient_coins' | 'invalid_item'; state: EconomyState } {
  const prev = loadEconomyState();
  const def = STORE_BOOSTER_MAP[boosterId];
  if (!def) {
    return { ok: false, reason: 'invalid_item', state: prev };
  }
  if (prev.coins < def.cost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  let nextStreakFreezes = prev.streakFreezes;
  let nextDoubleXpExpiresAt = prev.doubleXpExpiresAt;
  let nextBandJumpTokens = prev.bandJumpTokens;

  if (boosterId === 'streak-freeze') {
    nextStreakFreezes += 1;
    // Sync immediately into progression streakShields & gamification streakFreezeShields
    try {
      const progRaw = localStorage.getItem('tb.progressionState');
      if (progRaw) {
        const prog = JSON.parse(progRaw) as { streakShields?: number };
        prog.streakShields = (Number(prog.streakShields) || 0) + 1;
        localStorage.setItem('tb.progressionState', JSON.stringify(prog));
      }
      const gamRaw = localStorage.getItem('tb.gamification.v1');
      if (gamRaw) {
        const gam = JSON.parse(gamRaw) as { streakFreezeShields?: number };
        gam.streakFreezeShields = (Number(gam.streakFreezeShields) || 0) + 1;
        localStorage.setItem('tb.gamification.v1', JSON.stringify(gam));
      }
    } catch {
      // Ignore storage sync errors
    }
  } else if (boosterId === 'double-xp-15m') {
    const baseMs = prev.doubleXpExpiresAt && prev.doubleXpExpiresAt > nowMs ? prev.doubleXpExpiresAt : nowMs;
    nextDoubleXpExpiresAt = baseMs + DOUBLE_XP_DURATION_MS;
  } else if (boosterId === 'band-jump-token') {
    nextBandJumpTokens += 1;
  }

  const next: EconomyState = {
    ...prev,
    coins: prev.coins - def.cost,
    streakFreezes: nextStreakFreezes,
    doubleXpExpiresAt: nextDoubleXpExpiresAt,
    bandJumpTokens: nextBandJumpTokens,
    coinHistory: appendCoinTx(prev.coinHistory, -def.cost, `شراء ${def.nameAr}`, `Bought ${def.nameEn}`),
  };

  saveEconomyState(next);
  return { ok: true, state: next };
}

export function consumeStreakFreeze(): { ok: boolean; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.streakFreezes <= 0) {
    return { ok: false, state: prev };
  }
  const next: EconomyState = {
    ...prev,
    streakFreezes: prev.streakFreezes - 1,
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function consumeBandJumpToken(): { ok: boolean; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.bandJumpTokens <= 0) {
    return { ok: false, state: prev };
  }
  const next: EconomyState = {
    ...prev,
    bandJumpTokens: prev.bandJumpTokens - 1,
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function purchaseMissionFastTrack(
  missionId: string,
  cost = MISSION_FAST_TRACK_COST
): { ok: boolean; reason?: 'already_unlocked' | 'insufficient_coins'; state: EconomyState } {
  const prev = loadEconomyState();
  if (prev.fastTrackedMissionIds.includes(missionId)) {
    return { ok: true, reason: 'already_unlocked', state: prev };
  }
  const normalizedCost = Math.max(0, Math.floor(cost));
  if (prev.coins < normalizedCost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }
  const next: EconomyState = {
    ...prev,
    coins: prev.coins - normalizedCost,
    fastTrackedMissionIds: [...prev.fastTrackedMissionIds, missionId],
    coinHistory: appendCoinTx(
      prev.coinHistory,
      -normalizedCost,
      'فتح سريع لمهمة تواصل',
      'Comms mission fast-track'
    ),
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function purchaseCommsBadge(
  badgeId: CommsBadgeId
): { ok: boolean; reason?: 'already_unlocked' | 'insufficient_coins'; state: EconomyState } {
  const prev = loadEconomyState();
  const badge = COMMS_BADGE_MAP[badgeId];
  if (!badge) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }
  if (prev.unlockedBadges.includes(badgeId)) {
    const equipped: EconomyState = { ...prev, equippedBadge: badgeId };
    saveEconomyState(equipped);
    return { ok: true, reason: 'already_unlocked', state: equipped };
  }
  if (prev.coins < badge.cost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }
  const next: EconomyState = {
    ...prev,
    coins: prev.coins - badge.cost,
    unlockedBadges: Array.from(new Set<CommsBadgeId>([...prev.unlockedBadges, badgeId])),
    equippedBadge: badgeId,
    coinHistory: appendCoinTx(prev.coinHistory, -badge.cost, `شراء وسام ${badge.nameAr}`, `Bought badge: ${badge.nameEn}`),
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function equipCommsBadge(badgeId: CommsBadgeId): EconomyState {
  const prev = loadEconomyState();
  if (!prev.unlockedBadges.includes(badgeId)) return prev;
  const next: EconomyState = { ...prev, equippedBadge: badgeId };
  saveEconomyState(next);
  return next;
}

export function purchaseThemeUnlock(
  themeId: ThemeId,
  isPro = false
): { ok: boolean; reason?: 'already_unlocked' | 'insufficient_coins'; state: EconomyState } {
  const prev = loadEconomyState();
  const def = THEME_MAP[themeId];
  if (!def) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  if (prev.unlockedThemes.includes(themeId)) {
    setActiveTheme(themeId);
    return { ok: true, reason: 'already_unlocked', state: prev };
  }

  const effectiveCost = def.freeForPro && isPro ? 0 : def.cost;
  if (prev.coins < effectiveCost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  const next: EconomyState = {
    ...prev,
    coins: prev.coins - effectiveCost,
    unlockedThemes: Array.from(new Set<ThemeId>([...prev.unlockedThemes, themeId])),
    coinHistory: appendCoinTx(prev.coinHistory, -effectiveCost, `فتح ثيم ${def.nameAr}`, `Unlocked theme: ${def.nameEn}`),
  };
  saveEconomyState(next);
  setActiveTheme(themeId);
  return { ok: true, state: next };
}

export function purchaseAvatarFrame(
  frameId: AvatarFrameId
): { ok: boolean; reason?: 'already_unlocked' | 'insufficient_coins'; state: EconomyState } {
  const prev = loadEconomyState();
  const frame = AVATAR_FRAME_MAP[frameId];
  if (!frame) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  if (prev.unlockedFrames.includes(frameId)) {
    const nextEquipped: EconomyState = { ...prev, equippedFrame: frameId };
    saveEconomyState(nextEquipped);
    return { ok: true, reason: 'already_unlocked', state: nextEquipped };
  }

  if (prev.coins < frame.cost) {
    return { ok: false, reason: 'insufficient_coins', state: prev };
  }

  const next: EconomyState = {
    ...prev,
    coins: prev.coins - frame.cost,
    unlockedFrames: Array.from(new Set<AvatarFrameId>([...prev.unlockedFrames, frameId])),
    equippedFrame: frameId,
    coinHistory: appendCoinTx(prev.coinHistory, -frame.cost, `شراء إطار ${frame.nameAr}`, `Bought frame: ${frame.nameEn}`),
  };
  saveEconomyState(next);
  return { ok: true, state: next };
}

export function equipAvatarFrame(frameId: AvatarFrameId): EconomyState {
  const prev = loadEconomyState();
  if (!prev.unlockedFrames.includes(frameId)) return prev;
  const next: EconomyState = { ...prev, equippedFrame: frameId };
  saveEconomyState(next);
  return next;
}

/**
 * Secret Vault Easter egg: unlocks the hidden Sahih al-Bukhari workspace for 2,500 earned Bridge Coins.
 * Keeps Hadith hidden from default pickers/launchers while letting dedicated learners open it from the Vault.
 */
export function purchaseHadithSecretVault(): {
  ok: boolean;
  alreadyUnlocked?: boolean;
  reason?: 'insufficient_coins';
  remainingCoinsNeeded?: number;
  state: EconomyState;
} {
  const prev = loadEconomyState();
  if (isHadithVaultUnlocked()) {
    return { ok: true, alreadyUnlocked: true, state: prev };
  }
  if (prev.coins < HADITH_VAULT_COST) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      remainingCoinsNeeded: HADITH_VAULT_COST - prev.coins,
      state: prev,
    };
  }
  const next: EconomyState = {
    ...prev,
    coins: prev.coins - HADITH_VAULT_COST,
    coinHistory: appendCoinTx(
      prev.coinHistory,
      -HADITH_VAULT_COST,
      'فتح الخزنة السرية: صحيح البخاري',
      'Unlocked Secret Vault: Sahih al-Bukhari'
    ),
  };
  setHadithVaultUnlocked(true);
  saveEconomyState(next);
  return { ok: true, alreadyUnlocked: false, state: next };
}

export function useEconomy() {
  const [economy, setEconomy] = useState<EconomyState>(() => loadEconomyState());

  useEffect(() => {
    const handleCustom = (event: Event) => {
      const detail = (event as CustomEvent<EconomyState>).detail;
      if (detail && typeof detail.coins === 'number') {
        setEconomy(detail);
      } else {
        setEconomy(loadEconomyState());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ECONOMY_STORAGE_KEY) {
        setEconomy(loadEconomyState());
      }
    };
    window.addEventListener(ECONOMY_UPDATED_EVENT, handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(ECONOMY_UPDATED_EVENT, handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const refresh = useCallback(() => {
    setEconomy(loadEconomyState());
  }, []);

  return {
    economy,
    refresh,
  };
}
