// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useId, useMemo, type CSSProperties } from 'react';
import { haptics } from '../utils/haptics';
import { formatLocaleDigits } from '../utils/numerals';

const STREAK_DAYS_STORAGE_KEY = 'tb.streakDays.v1';
export const STREAK_IGNITED_EVENT = 'tb:streak-ignited';

export interface StreakIgnitedDetail {
  streak: number;
  incremented?: boolean;
  source?: 'lesson' | 'quran' | 'practice';
}

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getSavedStreakDays(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(STREAK_DAYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    return [];
  }
}

/**
 * Records today as an active streak day in localStorage (keeping last 30 days).
 * Returns true if today was newly ignited (first completion today).
 */
export function recordStreakActivityDay(date: Date = new Date()): boolean {
  const today = toLocalIsoDate(date);
  try {
    if (typeof localStorage === 'undefined') return false;
    const prev = getSavedStreakDays();
    const alreadyActive = prev.includes(today);
    const next = Array.from(new Set([...prev, today])).slice(-30);
    localStorage.setItem(STREAK_DAYS_STORAGE_KEY, JSON.stringify(next));
    return !alreadyActive;
  } catch {
    return false;
  }
}

export function dispatchStreakCelebration(detail: StreakIgnitedDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent<StreakIgnitedDetail>(STREAK_IGNITED_EVENT, { detail }));
  } catch {
    // Ignore dispatch errors
  }
}

/**
 * Multi-layered animated SVG flame (compositor-only transform/opacity).
 * Replaces static fire emojis with a living amber-to-coral core flicker.
 */
export function LivingFlame({
  active = true,
  size = 24,
  className = '',
}: {
  active?: boolean;
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const outerGradId = `tbFlameOuter_${uid}`;
  const midGradId = `tbFlameMid_${uid}`;
  const coreGradId = `tbFlameCore_${uid}`;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {active && (
        <span
          className="tb-flame-glow pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(249, 115, 22, 0.36) 0%, rgba(245, 158, 11, 0) 72%)',
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 overflow-visible"
      >
        <defs>
          <linearGradient id={outerGradId} x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={active ? '#FBBF24' : '#78716C'} />
            <stop offset="52%" stopColor={active ? '#F97316' : '#57534E'} />
            <stop offset="100%" stopColor={active ? '#DC2626' : '#44403C'} />
          </linearGradient>
          <linearGradient id={midGradId} x1="16" y1="10" x2="16" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={active ? '#FEF08A' : '#A8A29E'} />
            <stop offset="65%" stopColor={active ? '#F59E0B' : '#78716C'} />
            <stop offset="100%" stopColor={active ? '#EA580C' : '#57534E'} />
          </linearGradient>
          <linearGradient id={coreGradId} x1="16" y1="16" x2="16" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={active ? '#FFFBEB' : '#D6D3D1'} />
            <stop offset="100%" stopColor={active ? '#FDE68A' : '#A8A29E'} />
          </linearGradient>
        </defs>
        <path
          className={active ? 'tb-flame-outer' : undefined}
          d="M16.6 3.2C16.2 7.4 13.1 9.8 11.4 12.6C9.5 15.7 9 19.2 10.6 22.8C11.9 25.8 14.5 28 17.2 28.4C22.2 29.1 26.2 24.8 25.8 19.2C25.5 14.5 22.5 11.4 20.6 8.6C19.5 7 18.8 5.2 16.6 3.2Z"
          fill={`url(#${outerGradId})`}
        />
        <path
          className={active ? 'tb-flame-inner' : undefined}
          d="M16.3 11.2C15.8 14 13.8 15.6 12.9 17.8C11.9 20.2 12.4 23.2 14.4 25.1C15.9 26.5 18.3 26.9 20.2 25.6C22.3 24.1 23 20.9 21.8 18C20.9 15.7 18.4 13.7 16.3 11.2Z"
          fill={`url(#${midGradId})`}
        />
        <path
          d="M16.5 17.8C15.2 19.4 14.7 21.6 15.6 23.4C16.4 24.9 18.3 25.2 19.4 24C20.5 22.8 20.2 20.5 18.8 19.1C18.1 18.4 17.2 18 16.5 17.8Z"
          fill={`url(#${coreGradId})`}
        />
      </svg>
    </span>
  );
}

const ARABIC_WEEKDAYS_SAT_START = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] as const;
const ENGLISH_WEEKDAYS_SAT_START = ['S', 'S', 'M', 'T', 'W', 'T', 'F'] as const;

export interface WeeklyStreakStripProps {
  streak: number;
  isArabic: boolean;
  compact?: boolean;
  onTapIgnite?: () => void;
}

/**
 * 7-Day Alive Streak Strip (Saturday -> Friday): ignited flame dots,
 * pulsing active ring for today, and warm milestone feedback.
 */
export function WeeklyStreakStrip({
  streak,
  isArabic,
  compact = false,
  onTapIgnite,
}: WeeklyStreakStripProps) {
  const safeStreak = Math.max(0, Math.floor(streak || 0));

  const days = useMemo(() => {
    const savedSet = new Set(getSavedStreakDays());
    const now = new Date();
    const todayIso = toLocalIsoDate(now);
    // Days elapsed since Saturday (Sat=6 -> 0, Sun=0 -> 1, Mon=1 -> 2, ..., Fri=5 -> 6)
    const daysSinceSaturday = (now.getDay() + 1) % 7;
    const saturdayStart = new Date(now);
    saturdayStart.setDate(now.getDate() - daysSinceSaturday);

    const list: Array<{
      iso: string;
      label: string;
      isToday: boolean;
      ignited: boolean;
    }> = [];

    for (let idx = 0; idx < 7; idx += 1) {
      const d = new Date(saturdayStart);
      d.setDate(saturdayStart.getDate() + idx);
      const iso = toLocalIsoDate(d);
      const daysBackFromToday = daysSinceSaturday - idx;
      const inferredFromStreak =
        safeStreak > 0 && daysBackFromToday >= 0 && daysBackFromToday < Math.min(7, safeStreak);
      list.push({
        iso,
        label: isArabic ? ARABIC_WEEKDAYS_SAT_START[idx] : ENGLISH_WEEKDAYS_SAT_START[idx],
        isToday: iso === todayIso,
        ignited: savedSet.has(iso) || inferredFromStreak,
      });
    }
    return list;
  }, [safeStreak, isArabic]);

  const todayIgnited = days.find((d) => d.isToday)?.ignited ?? false;

  const milestoneText = useMemo(() => {
    if (safeStreak >= 30) {
      return isArabic ? 'إنجاز أسطوري! شهر كامل من الاستمرار' : 'Legendary! 30+ days strong';
    }
    if (safeStreak >= 7) {
      return isArabic ? 'أسبوع مشتعل! عادة يومية راسخة' : 'Full week ignited! Unstoppable habit';
    }
    if (safeStreak >= 3) {
      return isArabic ? 'شعلة قوية! حافظ عليها النهاردة' : 'Strong momentum — keep it glowing';
    }
    if (safeStreak >= 1) {
      return isArabic ? 'بداية رائعة! أكمل درساً أو صفحة اليوم' : 'Great start! Complete a lesson or page today';
    }
    return isArabic ? 'أشعل أول شرارة النهاردة بدقيقتين فقط' : 'Ignite your first spark in 2 minutes';
  }, [safeStreak, isArabic]);

  return (
    <section
      data-testid="weekly-streak-strip"
      className={`tb-card-calm w-full rounded-2xl ${compact ? 'p-3 space-y-2' : 'p-3.5 sm:p-4 space-y-2.5'}`}
      aria-label={isArabic ? 'سلسلة الأيام السبعة' : '7-day learning streak'}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <LivingFlame active={safeStreak > 0 || todayIgnited} size={compact ? 24 : 28} />
          <div className="min-w-0 text-start">
            <div className="flex items-baseline gap-1.5">
              <span
                className="text-base sm:text-lg font-black tabular-nums leading-none"
                style={{ color: 'var(--ink)' }}
              >
                {formatLocaleDigits(safeStreak, isArabic)}
              </span>
              <span className="text-xs font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? safeStreak === 1
                    ? 'يوم متواصل'
                    : 'أيام متواصلة'
                  : safeStreak === 1
                    ? 'day streak'
                    : 'day streak'}
              </span>
            </div>
            <p className="text-[11px] font-medium truncate mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {milestoneText}
            </p>
          </div>
        </div>

        {onTapIgnite && !todayIgnited && (
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onTapIgnite();
            }}
            className="min-h-[48px] px-3 rounded-xl text-xs font-black shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--gold-soft)',
              color: 'var(--gold)',
              border: '1px solid var(--border)',
            }}
          >
            {isArabic ? 'أشعل اليوم' : 'Ignite'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-7 gap-1.5 pt-0.5">
        {days.map((day) => (
          <div key={day.iso} className="flex flex-col items-center gap-1 min-w-0">
            <div className="relative flex items-center justify-center w-8 h-8">
              {day.isToday && (
                <span
                  aria-hidden="true"
                  className="tb-streak-today-ring pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    border: `2px solid ${day.ignited ? '#F97316' : 'var(--gold)'}`,
                  }}
                />
              )}
              <span
                className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-200"
                style={
                  day.ignited
                    ? {
                        background: 'linear-gradient(180deg, rgba(251, 191, 36, 0.24) 0%, rgba(249, 115, 22, 0.22) 100%)',
                        border: '1px solid rgba(249, 115, 22, 0.45)',
                      }
                    : {
                        backgroundColor: 'var(--surface-2)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {day.ignited ? (
                  <LivingFlame active size={16} />
                ) : (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--ink-muted)', opacity: 0.35 }}
                  />
                )}
              </span>
            </div>
            <span
              className="text-[10px] font-bold leading-none"
              style={{
                color: day.isToday ? 'var(--ink)' : 'var(--ink-muted)',
                fontWeight: day.isToday ? 800 : 600,
              }}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

const SPARK_VECTORS: ReadonlyArray<{ x: number; y: number; color: string; size: number; delay: number }> = [
  { x: 0, y: -74, color: '#FBBF24', size: 8, delay: 40 },
  { x: 42, y: -62, color: '#F97316', size: 7, delay: 70 },
  { x: 68, y: -24, color: '#FDE68A', size: 6, delay: 90 },
  { x: 64, y: 24, color: '#FB923C', size: 7, delay: 110 },
  { x: 38, y: 58, color: '#10B981', size: 6, delay: 80 },
  { x: 0, y: 68, color: '#FBBF24', size: 7, delay: 100 },
  { x: -38, y: 58, color: '#F97316', size: 6, delay: 70 },
  { x: -64, y: 24, color: '#FDE68A', size: 7, delay: 95 },
  { x: -68, y: -24, color: '#10B981', size: 6, delay: 60 },
  { x: -42, y: -62, color: '#FB923C', size: 8, delay: 50 },
  { x: 22, y: -70, color: '#FEF08A', size: 5, delay: 120 },
  { x: -22, y: -70, color: '#F97316', size: 5, delay: 110 },
];

export interface StreakCelebrationOverlayProps {
  isOpen: boolean;
  streak: number;
  isArabic: boolean;
  source?: 'lesson' | 'quran' | 'practice';
  onClose: () => void;
}

/**
 * Bombastic, GPU-accelerated (transform/opacity only) streak ignition celebration.
 */
export function StreakCelebrationOverlay({
  isOpen,
  streak,
  isArabic,
  source = 'lesson',
  onClose,
}: StreakCelebrationOverlayProps) {
  useEffect(() => {
    if (!isOpen) return;
    haptics.celebrate();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const safeStreak = Math.max(1, streak);
  const subtitle =
    source === 'quran'
      ? isArabic
        ? 'بارك الله في وقتك! تمت مراجعة صفحتك واشتعلت سلسلتك اليوم.'
        : 'Page reviewed! Your daily streak is burning bright.'
      : isArabic
        ? 'أداء رائع! استمر يومياً لتبني عادة لا تُكسر.'
        : 'Awesome momentum! Come back tomorrow to keep the flame alive.';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'احتفال السلسلة اليومية' : 'Daily streak celebration'}
      data-testid="streak-celebration-overlay"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="tb-modal-backdrop fixed inset-0 z-[240] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 14, 20, 0.76)', backdropFilter: 'blur(6px)' }}
    >
      <div
        className="tb-streak-ignite relative w-full max-w-sm rounded-3xl p-6 text-center space-y-4 overflow-hidden"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-elevated)',
          color: 'var(--ink)',
        }}
      >
        {/* Radial Spark Burst + Spring Flame Ignition */}
        <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(249, 115, 22, 0.28) 0%, rgba(245, 158, 11, 0) 70%)',
            }}
          />
          {SPARK_VECTORS.map((spark, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="tb-streak-spark pointer-events-none absolute rounded-full"
              style={
                {
                  width: spark.size,
                  height: spark.size,
                  backgroundColor: spark.color,
                  '--spark-x': `${spark.x}px`,
                  '--spark-y': `${spark.y}px`,
                  '--spark-delay': `${spark.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
          <LivingFlame active size={84} />
        </div>

        {/* Animated Day-Count Pop (+1) */}
        <div className="tb-streak-count-pop space-y-1">
          <div className="inline-flex items-center justify-center gap-2">
            <span
              className="text-4xl font-black tabular-nums tracking-tight"
              style={{ color: 'var(--ink)' }}
            >
              {safeStreak}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-black tabular-nums"
              style={{
                backgroundColor: 'rgba(249, 115, 22, 0.16)',
                color: '#F97316',
                border: '1px solid rgba(249, 115, 22, 0.35)',
              }}
            >
              +1
            </span>
          </div>
          <h2 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
            {isArabic
              ? safeStreak === 1
                ? 'اشتعلت شرارة اليوم الأول!'
                : `سلسلة ${safeStreak} أيام مشتعلة!`
              : safeStreak === 1
                ? 'Day 1 Streak Ignited!'
                : `${safeStreak}-Day Streak Ignited!`}
          </h2>
          <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="streak-celebration-continue"
          onClick={() => {
            haptics.tap();
            onClose();
          }}
          className="w-full min-h-[52px] px-5 rounded-2xl text-base font-black cursor-pointer tb-btn-primary"
          style={{
            backgroundColor: '#047857',
            borderBottomColor: '#064E3B',
            color: '#FFFFFF',
          }}
        >
          {isArabic ? 'متابعة' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
