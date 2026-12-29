// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { toWesternDigits } from '../../../utils/numerals';

interface AffordabilityBarProps {
  coins: number;
  cost: number;
  isArabic: boolean;
  compact?: boolean;
}

/**
 * Slim progress bar shown on locked store items when the learner needs more Bridge Coins.
 * Strictly renders Western digits (0-9) and WCAG AA token colors.
 */
export function AffordabilityBar({
  coins,
  cost,
  isArabic,
  compact = false,
}: AffordabilityBarProps) {
  if (cost <= 0 || coins >= cost) return null;

  const safeCoins = Math.max(0, Math.floor(coins));
  const remaining = Math.max(0, cost - safeCoins);
  const pct = Math.min(100, Math.max(4, Math.round((safeCoins / cost) * 100)));

  const progressLabel = isArabic
    ? compact
      ? `${toWesternDigits(safeCoins)} / ${toWesternDigits(cost)} · باقي ${toWesternDigits(remaining)}`
      : `${toWesternDigits(safeCoins)} / ${toWesternDigits(cost)} · باقي ${toWesternDigits(remaining)} عملة`
    : compact
      ? `${toWesternDigits(safeCoins)} / ${toWesternDigits(cost)} · ${toWesternDigits(remaining)} left`
      : `${toWesternDigits(safeCoins)} / ${toWesternDigits(cost)} · ${toWesternDigits(remaining)} coins left`;

  return (
    <div className="space-y-1 w-full" data-testid="affordability-progress">
      <div className="flex items-center justify-between gap-1 text-[11px] font-bold leading-tight">
        <span className="tabular-nums truncate" style={{ color: 'var(--ink-muted)' }}>
          {progressLabel}
        </span>
        <span className="tabular-nums shrink-0 font-black" style={{ color: 'var(--gold)' }}>
          {toWesternDigits(pct)}%
        </span>
      </div>
      <div
        className="h-1.5 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--surface-2)' }}
        role="progressbar"
        aria-valuenow={safeCoins}
        aria-valuemin={0}
        aria-valuemax={cost}
        aria-label={progressLabel}
      >
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor: 'var(--gold)',
            transitionTimingFunction: 'var(--ease-out)',
          }}
        />
      </div>
    </div>
  );
}

/** Warm Egyptian Arabic / clean English toast copy when tapping an unaffordable item. */
export function buildInsufficientCoinsToast(remaining: number, isArabic: boolean): string {
  const safeLeft = Math.max(1, Math.ceil(remaining));
  const lessonsLeft = Math.max(1, Math.ceil(safeLeft / 50));
  if (isArabic) {
    if (lessonsLeft === 1) {
      return `باقي ${toWesternDigits(safeLeft)} عملة بس — درس واحد وتفتحها!`;
    }
    if (lessonsLeft === 2) {
      return `باقي ${toWesternDigits(safeLeft)} عملة بس — درسين وتفتحها!`;
    }
    return `باقي ${toWesternDigits(safeLeft)} عملة بس — كمّل ${toWesternDigits(lessonsLeft)} دروس وتفتحها!`;
  }
  return lessonsLeft === 1
    ? `Only ${toWesternDigits(safeLeft)} coins left — 1 lesson away!`
    : `Only ${toWesternDigits(safeLeft)} coins left — ${toWesternDigits(lessonsLeft)} lessons away!`;
}
