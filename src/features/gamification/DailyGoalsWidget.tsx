// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Flame,
  Gift,
  Palette,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  DAILY_GOAL_PRESETS,
  DAILY_QUESTS,
  MONTHLY_CHALLENGES,
  WEEKLY_MILESTONES,
  type DailyGoalPreset,
  getDailyQuestProgress,
  getMonthlyChallengeProgress,
  useGoalsStore,
} from './goalsEngine';
import { useEconomy } from './economy';
import { haptics } from '../../utils/haptics';

export interface DailyGoalsWidgetProps {
  isArabic: boolean;
  compact?: boolean;
  defaultExpanded?: boolean;
  onToast?: (msg: string) => void;
  onOpenShop?: () => void;
}

type QuestPeriodTab = 'daily' | 'weekly' | 'monthly';

export const DailyGoalsWidget: React.FC<DailyGoalsWidgetProps> = ({
  isArabic,
  compact = false,
  defaultExpanded = false,
  onToast,
  onOpenShop,
}) => {
  const {
    goals,
    todayPoints,
    targetPoints,
    ringPercent,
    sevenDays,
    updatePreset,
    claimDaily,
    claimChest,
    claimMonthly,
  } = useGoalsStore();
  const { economy } = useEconomy();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState<QuestPeriodTab>('daily');

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ringPercent / 100) * circumference;

  const readyDailyCount = DAILY_QUESTS.filter((q) => {
    const { current, target } = getDailyQuestProgress(goals, q);
    return current >= target && !goals.claimedDailyQuests.includes(q.id);
  }).length;

  const readyWeeklyCount = WEEKLY_MILESTONES.filter((ms) => {
    const current = Math.min(ms.targetCount, goals.weeklyProgress[ms.kind] || 0);
    return current >= ms.targetCount && !goals.claimedWeeklyChests.includes(ms.id);
  }).length;

  const readyMonthlyCount = MONTHLY_CHALLENGES.filter((ch) => {
    const { current, target } = getMonthlyChallengeProgress(goals, ch);
    return current >= target && !goals.claimedMonthlyChests.includes(ch.id);
  }).length;

  const totalReadyCount = readyDailyCount + readyWeeklyCount + readyMonthlyCount;

  const handleClaimDaily = (questId: string) => {
    haptics.tap();
    const res = claimDaily(questId);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `⚡ استلمت +${res.coinsEarned} عملة جسر${res.hintsEarned ? ` و +${res.hintsEarned} تلميح` : ''}!`
          : `⚡ Claimed +${res.coinsEarned} Bridge Coins${res.hintsEarned ? ` & +${res.hintsEarned} Hint` : ''}!`
      );
    }
  };

  const handleClaimWeekly = (milestoneId: string) => {
    haptics.tap();
    const res = claimChest(milestoneId);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `🎁 استلمت +${res.coinsEarned} عملة جسر${res.shieldsEarned ? ` و +${res.shieldsEarned} درع حماية` : ''}!`
          : `🎁 Claimed +${res.coinsEarned} Bridge Coins${res.shieldsEarned ? ` & +${res.shieldsEarned} Shield` : ''}!`
      );
    }
  };

  const handleClaimMonthly = (challengeId: string) => {
    haptics.tap();
    const res = claimMonthly(challengeId);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `👑 إنجاز الشهر! +${res.coinsEarned} عملة جسر${res.shieldsEarned ? ` · +${res.shieldsEarned} درع` : ''}${res.boostsEarned ? ` · +${res.boostsEarned} مضاعف 2×` : ''}!`
          : `👑 Monthly Reward! +${res.coinsEarned} Bridge Coins${res.shieldsEarned ? ` · +${res.shieldsEarned} Shield` : ''}${res.boostsEarned ? ` · +${res.boostsEarned} 2× Boost` : ''}!`
      );
    }
  };

  return (
    <section
      data-testid="daily-goals-widget"
      className="tb-card-elevated rounded-2xl border overflow-hidden text-start"
      style={{ backgroundColor: 'var(--surface)', borderColor: totalReadyCount > 0 ? 'var(--gold)' : 'var(--border)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Slim Expandable Summary Strip */}
      <button
        type="button"
        data-testid="daily-goals-toggle"
        aria-expanded={expanded}
        onClick={() => {
          haptics.tap();
          setExpanded((prev) => !prev);
        }}
        className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition"
        style={{ color: 'var(--ink)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
            <svg className="w-11 h-11 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="4.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <span className="absolute text-[10px] font-black tabular-nums" style={{ color: 'var(--ink)' }}>
              {ringPercent}%
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-black truncate">
              <Trophy size={13} style={{ color: 'var(--gold)' }} className="shrink-0" />
              <span>{isArabic ? 'المهام اليومية · الأسبوعية · الشهرية' : 'Daily · Weekly · Monthly Quests'}</span>
            </div>
            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
              <span dir="ltr" className="inline-block [unicode-bidi:isolate] tabular-nums">
                {todayPoints} / {targetPoints}
              </span>{' '}
              {isArabic ? 'نقطة اليوم' : 'pts today'}
              {totalReadyCount > 0 ? (
                <span className="ms-2 font-black" style={{ color: 'var(--gold)' }}>
                  · 🎁 {totalReadyCount} {isArabic ? 'مكافأة جاهزة' : 'ready'}
                </span>
              ) : (
                <span className="ms-1.5 font-bold" style={{ color: 'var(--accent)' }}>
                  · 🪙 {economy.coins}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="px-2 py-1 rounded-xl border inline-flex items-center gap-1 text-[11px] font-black"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--gold)' }}
          >
            <Flame size={13} />
            <span className="tabular-nums">{goals.streakDays}</span>
          </span>
          <span
            className="px-2 py-1 rounded-xl border inline-flex items-center gap-1 text-[11px] font-black"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            title={isArabic ? 'درع حماية السلسلة' : 'Streak Protection Shield'}
          >
            <Shield size={13} />
            <span className="tabular-nums">{economy.shields}</span>
          </span>
          <span
            className="w-8 h-8 rounded-xl border inline-flex items-center justify-center"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 pb-4 pt-2.5 space-y-3.5 border-t" style={{ borderColor: 'var(--border)' }}>
          {/* Daily / Weekly / Monthly Switcher Tabs */}
          <div
            data-testid="quests-period-tabs"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            {(
              [
                { id: 'daily' as const, ar: 'اليومية', en: 'Daily', count: readyDailyCount, Icon: Sparkles },
                { id: 'weekly' as const, ar: 'الأسبوعية', en: 'Weekly', count: readyWeeklyCount, Icon: Calendar },
                { id: 'monthly' as const, ar: 'الشهرية', en: 'Monthly', count: readyMonthlyCount, Icon: CalendarDays },
              ] as const
            ).map(({ id, ar, en, count, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`quests-tab-${id}`}
                  onClick={() => {
                    haptics.tap();
                    setActiveTab(id);
                  }}
                  className="min-h-[42px] px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition"
                  style={
                    isActive
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  <Icon size={13} className="shrink-0" />
                  <span>{isArabic ? ar : en}</span>
                  {count > 0 && (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums"
                      style={{ backgroundColor: 'var(--gold)', color: '#111827' }}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* DAILY TAB */}
          {activeTab === 'daily' && (
            <div className="space-y-3" data-testid="quests-panel-daily">
              {/* Target Preset Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                {(['light', 'steady', 'academic'] as DailyGoalPreset[]).map((presetKey) => {
                  const active = goals.preset === presetKey;
                  const meta = DAILY_GOAL_PRESETS[presetKey];
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => {
                        haptics.tap();
                        updatePreset(presetKey);
                      }}
                      className="min-h-[38px] px-2 rounded-xl text-[11px] font-black cursor-pointer transition truncate"
                      style={
                        active
                          ? { backgroundColor: '#047857', color: '#FFFFFF' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      {isArabic ? meta.labelAr : meta.labelEn}
                    </button>
                  );
                })}
              </div>

              {/* 7-Day Consistency Bar */}
              <div className="grid grid-cols-7 gap-1.5">
                {sevenDays.map((day) => (
                  <div key={day.dateKey} className="flex flex-col items-center gap-1">
                    <div
                      className="w-8 h-8 rounded-xl border flex items-center justify-center text-xs font-black transition"
                      style={
                        day.goalMet
                          ? { backgroundColor: '#047857', borderColor: '#047857', color: '#FFFFFF' }
                          : day.points > 0
                            ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                            : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                      }
                    >
                      {day.goalMet ? '✓' : day.points > 0 ? '•' : ''}
                    </div>
                    <span className="text-[10px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? day.labelAr : day.labelEn}
                    </span>
                  </div>
                ))}
              </div>

              {/* Daily Quests Cards */}
              {!compact && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DAILY_QUESTS.map((quest) => {
                    const { current, target } = getDailyQuestProgress(goals, quest);
                    const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
                    const ready = current >= target;
                    const claimed = goals.claimedDailyQuests.includes(quest.id);

                    return (
                      <div
                        key={quest.id}
                        data-testid={`daily-quest-${quest.id}`}
                        className="p-3 rounded-2xl border flex flex-col justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: ready && !claimed ? 'var(--gold)' : 'var(--border)',
                        }}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs font-black">
                            <span>{quest.icon}</span>
                            <span
                              dir="ltr"
                              style={{ unicodeBidi: 'isolate', color: ready ? 'var(--accent)' : 'var(--ink-muted)' }}
                              className="tabular-nums text-[11px]"
                            >
                              {current}/{target}
                            </span>
                          </div>
                          <p className="text-xs font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                            {isArabic ? quest.titleAr : quest.titleEn}
                          </p>
                          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: ready ? 'var(--gold)' : 'var(--accent)',
                              }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!ready || claimed}
                          onClick={() => handleClaimDaily(quest.id)}
                          className="w-full min-h-[38px] px-2.5 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                          style={
                            claimed
                              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                              : ready
                                ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: '#111827' }
                                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                          }
                        >
                          {claimed ? (
                            <>
                              <CheckCircle2 size={13} />
                              <span>{isArabic ? 'تم الاستلام' : 'Claimed'}</span>
                            </>
                          ) : (
                            <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                              +{quest.rewardCoins} 🪙{quest.rewardHints > 0 ? ` +${quest.rewardHints} 💡` : ''}
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* WEEKLY TAB */}
          {activeTab === 'weekly' && !compact && (
            <div className="space-y-2.5" data-testid="quests-panel-weekly">
              <div className="flex items-center justify-between text-xs font-black" style={{ color: 'var(--ink)' }}>
                <span className="flex items-center gap-1.5">
                  <Gift size={14} style={{ color: 'var(--gold)' }} />
                  {isArabic ? 'صناديق إنجاز الأسبوع' : 'Weekly Milestone Chests'}
                </span>
                <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                  {goals.weekKey}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {WEEKLY_MILESTONES.map((ms) => {
                  const current = Math.min(ms.targetCount, goals.weeklyProgress[ms.kind] || 0);
                  const pct = Math.min(100, Math.round((current / Math.max(1, ms.targetCount)) * 100));
                  const ready = current >= ms.targetCount;
                  const claimed = goals.claimedWeeklyChests.includes(ms.id);

                  return (
                    <div
                      key={ms.id}
                      data-testid={`weekly-quest-${ms.id}`}
                      className="p-3 rounded-2xl border flex flex-col justify-between gap-2"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: ready && !claimed ? 'var(--gold)' : 'var(--border)',
                      }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1 text-xs font-black">
                          <span>{ms.icon}</span>
                          <span
                            dir="ltr"
                            style={{ unicodeBidi: 'isolate', color: ready ? 'var(--accent)' : 'var(--ink-muted)' }}
                            className="tabular-nums"
                          >
                            {current}/{ms.targetCount}
                          </span>
                        </div>
                        <p className="text-xs font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                          {isArabic ? ms.titleAr : ms.titleEn}
                        </p>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: ready ? 'var(--gold)' : 'var(--accent)',
                            }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!ready || claimed}
                        onClick={() => handleClaimWeekly(ms.id)}
                        className="w-full min-h-[38px] px-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        style={
                          claimed
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : ready
                              ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: '#111827' }
                              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                        }
                      >
                        {claimed ? (
                          <>
                            <CheckCircle2 size={13} />
                            <span>{isArabic ? 'تم الاستلام' : 'Claimed'}</span>
                          </>
                        ) : (
                          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                            +{ms.rewardCoins} 🪙{ms.rewardShields > 0 ? ` +${ms.rewardShields} 🛡️` : ''}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MONTHLY TAB */}
          {activeTab === 'monthly' && !compact && (
            <div className="space-y-2.5" data-testid="quests-panel-monthly">
              <div className="flex items-center justify-between text-xs font-black" style={{ color: 'var(--ink)' }}>
                <span className="flex items-center gap-1.5">
                  <Trophy size={14} style={{ color: 'var(--gold)' }} />
                  {isArabic ? 'تحديات الشهر الكبرى' : 'Monthly Grand Challenges'}
                </span>
                <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                  {goals.monthKey}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {MONTHLY_CHALLENGES.map((ch) => {
                  const { current, target } = getMonthlyChallengeProgress(goals, ch);
                  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
                  const ready = current >= target;
                  const claimed = goals.claimedMonthlyChests.includes(ch.id);

                  return (
                    <div
                      key={ch.id}
                      data-testid={`monthly-quest-${ch.id}`}
                      className="p-3 rounded-2xl border flex flex-col justify-between gap-2"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: ready && !claimed ? 'var(--gold)' : 'var(--border)',
                      }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1 text-xs font-black">
                          <span>{ch.icon}</span>
                          <span
                            dir="ltr"
                            style={{ unicodeBidi: 'isolate', color: ready ? 'var(--accent)' : 'var(--ink-muted)' }}
                            className="tabular-nums"
                          >
                            {current}/{target}
                          </span>
                        </div>
                        <p className="text-xs font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                          {isArabic ? ch.titleAr : ch.titleEn}
                        </p>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: ready ? 'var(--gold)' : 'var(--accent)',
                            }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!ready || claimed}
                        onClick={() => handleClaimMonthly(ch.id)}
                        className="w-full min-h-[38px] px-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        style={
                          claimed
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : ready
                              ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: '#111827' }
                              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                        }
                      >
                        {claimed ? (
                          <>
                            <CheckCircle2 size={13} />
                            <span>{isArabic ? 'تم الاستلام' : 'Claimed'}</span>
                          </>
                        ) : (
                          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                            +{ch.rewardCoins} 🪙{ch.rewardShields > 0 ? ` +${ch.rewardShields} 🛡️` : ''}{ch.rewardBoosts > 0 ? ` +${ch.rewardBoosts} ⚡` : ''}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Direct Bridge Coin Customization Shop CTA */}
          {onOpenShop && (
            <button
              type="button"
              data-testid="quests-open-shop-btn"
              onClick={() => {
                haptics.tap();
                onOpenShop();
              }}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2 text-xs font-black cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--ink)',
              }}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Palette size={16} style={{ color: 'var(--gold)' }} className="shrink-0" />
                <span className="truncate">
                  {isArabic ? 'اصرف عملاتك في متجر الثيمات والإطارات والألقاب' : 'Spend coins in the Themes, Frames & Titles Shop'}
                </span>
              </span>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl shrink-0 tabular-nums"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--gold)' }}
              >
                <Coins size={13} />
                {economy.coins}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
};
