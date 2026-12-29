// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ComponentType } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Snowflake, Zap } from 'lucide-react';
import { DOUBLE_XP_DURATION_MS } from '../economy';
import { toWesternDigits } from '../../../utils/numerals';
import { prefersReducedMotion } from '../../../utils/haptics';
import { BridgeCoinIcon } from './BridgeCoinIcon';
import { AffordabilityBar } from './AffordabilityBar';

export type CuratedBoosterKey = 'streak-freeze' | 'double-xp-15m' | 'shield-pack';

export interface CuratedBoosterItem {
  id: CuratedBoosterKey;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  cost: number;
  ownedLabelAr: string;
  ownedLabelEn: string;
  activeSeconds?: number;
  Icon: ComponentType<{ size?: number; className?: string }>;
}

export interface BoosterCardProps {
  item: CuratedBoosterItem;
  coins: number;
  isShaking: boolean;
  isJustBought: boolean;
  isArabic: boolean;
  onBuy: (id: CuratedBoosterKey) => void;
}

export function formatBoosterCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return toWesternDigits(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
}

export const CURATED_BOOSTER_ICONS: Record<
  CuratedBoosterKey,
  ComponentType<{ size?: number; className?: string }>
> = {
  'streak-freeze': Snowflake,
  'double-xp-15m': Zap,
  'shield-pack': ShieldCheck,
};

/**
 * High-value Booster Card with crisp Lucide badge, owned count / live countdown bar,
 * affordability progress bar, and tactile 3D pressable buy CTA.
 */
export function BoosterCard({
  item,
  coins,
  isShaking,
  isJustBought,
  isArabic,
  onBuy,
}: BoosterCardProps) {
  const canAfford = coins >= item.cost;
  const reduced = prefersReducedMotion();
  const isLiveTimer = item.id === 'double-xp-15m' && (item.activeSeconds ?? 0) > 0;
  const timerPct = isLiveTimer
    ? Math.min(100, Math.max(3, Math.round(((item.activeSeconds ?? 0) * 1000 / DOUBLE_XP_DURATION_MS) * 100)))
    : 0;
  const Icon = item.Icon;

  return (
    <motion.article
      layout={false}
      animate={isJustBought && !reduced ? { scale: [0.97, 1.02, 1] } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      data-testid={`store-booster-card-${item.id}`}
      className="tb-cv-card p-3.5 rounded-2xl border space-y-3 text-start"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: isLiveTimer ? 'var(--fever)' : 'var(--border)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: isLiveTimer ? 'var(--fever-soft)' : 'var(--gold-soft)',
              borderColor: isLiveTimer ? 'var(--fever)' : 'var(--border)',
              color: isLiveTimer ? 'var(--fever)' : 'var(--gold)',
            }}
            aria-hidden="true"
          >
            <Icon size={22} />
          </div>

          <div className="min-w-0 space-y-1 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
                {isArabic ? item.titleAr : item.titleEn}
              </h4>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black border tabular-nums"
                style={{
                  backgroundColor: isLiveTimer ? 'var(--fever-soft)' : 'var(--surface)',
                  borderColor: isLiveTimer ? 'var(--fever)' : 'var(--border)',
                  color: isLiveTimer ? 'var(--fever)' : 'var(--ink)',
                }}
              >
                {isArabic ? item.ownedLabelAr : item.ownedLabelEn}
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? item.descAr : item.descEn}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          data-testid={`buy-booster-${item.id}`}
          onClick={() => onBuy(item.id)}
          animate={isShaking && !reduced ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.28 }}
          className="min-h-[48px] min-w-[96px] px-4 rounded-xl text-xs font-black shrink-0 cursor-pointer border border-b-4 active:translate-y-[3px] active:border-b-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-transform duration-100"
          style={
            canAfford
              ? {
                  backgroundColor: 'var(--gold)',
                  color: 'var(--gold-ink)',
                  borderColor: 'var(--gold)',
                  borderBottomColor: 'var(--accent-lip)',
                }
              : {
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--ink)',
                  borderColor: 'var(--border)',
                  borderBottomColor: 'var(--border)',
                }
          }
        >
          <BridgeCoinIcon size={16} />
          <span className="tabular-nums">{toWesternDigits(item.cost)}</span>
        </motion.button>
      </div>

      {/* Live 2x XP Countdown Bar */}
      {isLiveTimer && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-black">
            <span style={{ color: 'var(--fever)' }}>
              {isArabic ? 'المضاعف شغّال الآن' : 'Boost active now'}
            </span>
            <span className="tabular-nums" style={{ color: 'var(--fever)' }}>
              {formatBoosterCountdown(item.activeSeconds ?? 0)}
            </span>
          </div>
          <div
            className="h-2 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--fever-soft)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-1000 linear"
              style={{
                width: `${timerPct}%`,
                backgroundColor: 'var(--fever)',
              }}
            />
          </div>
        </div>
      )}

      {/* Affordability Progress Bar */}
      <AffordabilityBar coins={coins} cost={item.cost} isArabic={isArabic} />
    </motion.article>
  );
}
