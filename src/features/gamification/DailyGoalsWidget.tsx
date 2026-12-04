// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Flame, Gift, Shield, Sparkles } from 'lucide-react';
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
  defaultExpanded?: boolean;
  onToast?: (msg: string) => void;
}

export const DailyGoalsWidget: React.FC<DailyGoalsWidgetProps> = ({
  isArabic,
  compact = false,
  defaultExpanded = false,
  onToast,
}) => {
  const { goals, todayPoints, targetPoints, ringPercent, sevenDays, updatePreset, claimChest } =
    useGoalsStore();
  const { economy } = useEconomy();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ringPercent / 100) * circumference;

  const readyChestsCount = WEEKLY_MILESTONES.filter((ms) => {
    const current = Math.min(ms.targetCount, goals.weeklyProgress[ms.kind] || 0);
    return current >= ms.targetCount && !goals.claimedWeeklyChests.includes(ms.id);
  }).length;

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
      className="tb-card-elevated rounded-2xl border overflow-hidden text-start"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Slim Expandable Summary Strip (keeps 10-level cognitive path as immediate hero) */}
      <button
        type="button"
        data-testid="daily-goals-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full min-h-[54px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition"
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
              <Sparkles size={13} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span>{isArabic ? 'هدف اليوم وتحدي الأسبوع' : 'Daily Goal & Weekly Challenge'}</span>
            </div>
            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
              <span dir="ltr" className="inline-block [unicode-bidi:isolate] tabular-nums">
                {todayPoints} / {targetPoints}
              </span>{' '}
              {isArabic ? 'نقطة' : 'pts'}
              {readyChestsCount > 0 && (
                <span className="ms-2 font-black" style={{ color: 'var(--gold)' }}>
                  · 🎁 {readyChestsCount} {isArabic ? 'جاهز' : 'ready'}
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
        <div className="px-3.5 pb-4 pt-2 space-y-3.5 border-t" style={{ borderColor: 'var(--border)' }}>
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

          {/* Weekly Milestone Chests */}
          {!compact && (
            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between text-xs font-black" style={{ color: 'var(--ink)' }}>
                <span className="flex items-center gap-1.5">
                  <Gift size={14} style={{ color: 'var(--gold)' }} />
                  {isArabic ? 'صناديق إنجاز الأسبوع' : 'Weekly Milestone Chests'}
                </span>
                <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'تحدي الأسبوع' : 'Weekly Challenge'}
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
                          <span
                            dir="ltr"
                            style={{ unicodeBidi: 'isolate', color: ready ? 'var(--accent)' : 'var(--ink-muted)' }}
                            className="tabular-nums"
                          >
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
                        className="w-full min-h-[38px] px-2 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        style={
                          claimed
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : ready
                              ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: '#111827' }
                              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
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
        </div>
      )}
    </section>
  );
};
