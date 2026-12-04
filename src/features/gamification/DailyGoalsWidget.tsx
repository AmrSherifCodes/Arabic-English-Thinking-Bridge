// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { CheckCircle2, Flame, Gift, Shield, Sparkles } from 'lucide-react';
import {
  DAILY_GOAL_PRESETS,
  WEEKLY_MILESTONES,
  type DailyGoalPreset,
  useGoalsStore,
} from './goalsEngine';
import { useEconomy } from './economy';

export interface DailyGoalsWidgetProps {
  isArabic: boolean;
  compact?: boolean;
  onToast?: (msg: string) => void;
}

export const DailyGoalsWidget: React.FC<DailyGoalsWidgetProps> = ({
  isArabic,
  compact = false,
  onToast,
}) => {
  const { goals, todayPoints, targetPoints, ringPercent, sevenDays, updatePreset, claimChest } =
    useGoalsStore();
  const { economy } = useEconomy();

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ringPercent / 100) * circumference;

  const handleClaim = (milestoneId: string) => {
    const res = claimChest(milestoneId);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `🎁 استلمت +${res.coinsEarned} عملة جسر${res.shieldsEarned ? ` و +${res.shieldsEarned} درع حماية` : ''}!`
          : `🎁 Claimed +${res.coinsEarned} Bridge Coins${res.shieldsEarned ? ` & +${res.shieldsEarned} Shield` : ''}!`
      );
    }
  };

  return (
    <section
      data-testid="daily-goals-widget"
      className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-4 text-start"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Top Row: Animated Daily Goal Ring + Streak & Shields */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <span className="absolute text-xs font-black tabular-nums" style={{ color: 'var(--ink)' }}>
              {ringPercent}%
            </span>
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--accent)' }}>
              <Sparkles size={13} />
              <span>{isArabic ? 'هدفك اليومي' : 'Daily Goal Ring'}</span>
            </div>
            <h3 className="text-base font-black tabular-nums" style={{ color: 'var(--ink)' }}>
              {todayPoints} / {targetPoints} {isArabic ? 'نقطة' : 'pts'}
            </h3>
            <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
              {ringPercent >= 100
                ? (isArabic ? 'عاش! حققت هدف النهاردة بالكامل' : 'Goal complete for today!')
                : DAILY_GOAL_PRESETS[goals.preset][isArabic ? 'labelAr' : 'labelEn']}
            </p>
          </div>
        </div>

        {/* Streak + Shield Badges */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="px-3 py-2 rounded-2xl border flex items-center gap-1.5 text-xs font-black"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--gold)' }}
          >
            <Flame size={15} />
            <span className="tabular-nums">{goals.streakDays}</span>
          </div>
          <div
            className="px-3 py-2 rounded-2xl border flex items-center gap-1.5 text-xs font-black"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            title={isArabic ? 'درع حماية السلسلة' : 'Streak Protection Shield'}
          >
            <Shield size={15} />
            <span className="tabular-nums">{economy.shields}</span>
          </div>
        </div>
      </div>

      {/* Target Preset Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
        {(['light', 'steady', 'academic'] as DailyGoalPreset[]).map((presetKey) => {
          const active = goals.preset === presetKey;
          const meta = DAILY_GOAL_PRESETS[presetKey];
          return (
            <button
              key={presetKey}
              type="button"
              onClick={() => updatePreset(presetKey)}
              className="min-h-[40px] px-2 rounded-xl text-[11px] font-black cursor-pointer transition truncate"
              style={
                active
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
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
                  ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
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

      {/* Weekly Milestone Chests */}
      {!compact && (
        <div className="space-y-2 pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs font-black" style={{ color: 'var(--ink)' }}>
            <span className="flex items-center gap-1.5">
              <Gift size={14} style={{ color: 'var(--gold)' }} />
              {isArabic ? 'صناديق إنجاز الأسبوع' : 'Weekly Milestone Chests'}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {goals.weekKey}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {WEEKLY_MILESTONES.map((ms) => {
              const current = Math.min(ms.targetCount, goals.weeklyProgress[ms.kind] || 0);
              const ready = current >= ms.targetCount;
              const claimed = goals.claimedWeeklyChests.includes(ms.id);

              return (
                <div
                  key={ms.id}
                  className="p-3 rounded-2xl border flex flex-col justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: ready && !claimed ? 'var(--gold)' : 'var(--border)',
                  }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1 text-xs font-black">
                      <span>{ms.icon}</span>
                      <span className="tabular-nums" style={{ color: ready ? 'var(--accent)' : 'var(--ink-muted)' }}>
                        {current}/{ms.targetCount}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                      {isArabic ? ms.titleAr : ms.titleEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!ready || claimed}
                    onClick={() => handleClaim(ms.id)}
                    className="w-full min-h-[38px] px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={
                      claimed
                        ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                        : ready
                          ? { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }
                          : { backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }
                    }
                  >
                    {claimed ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>{isArabic ? 'تم الاستلام' : 'Claimed'}</span>
                      </>
                    ) : (
                      <span>+{ms.rewardCoins} 🪙{ms.rewardShields > 0 ? ` +${ms.rewardShields} 🛡️` : ''}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
