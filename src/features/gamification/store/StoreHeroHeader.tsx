// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ArrowLeft, ArrowRight, Eye, ShieldCheck, Snowflake, Zap } from 'lucide-react';
import { AnimatedCounter } from '../../../components/AnimatedCounter';
import { toWesternDigits } from '../../../utils/numerals';
import { BridgeCoinIcon } from './BridgeCoinIcon';
import { formatBoosterCountdown } from './BoosterCard';

export interface StoreHeroHeaderProps {
  coins: number;
  streakFreezes: number;
  shields: number;
  doubleXpSecs: number;
  previewThemeLabel: string | null;
  previewSecsLeft: number;
  isArabic: boolean;
  onCancelPreview: () => void;
  onClose: () => void;
}

/**
 * Clean Store Hero Balance Header with animated BridgeCoinIcon balance,
 * owned active boosters strip, honest 1-line subtitle, and optional 5s theme preview bar.
 */
export function StoreHeroHeader({
  coins,
  streakFreezes,
  shields,
  doubleXpSecs,
  previewThemeLabel,
  previewSecsLeft,
  isArabic,
  onCancelPreview,
  onClose,
}: StoreHeroHeaderProps) {
  return (
    <div className="space-y-3">
      {/* Title Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="text-start min-w-0">
          <h1
            id="bridge-coin-store-title"
            className="text-lg sm:text-xl font-black truncate"
            style={{ color: 'var(--ink)' }}
          >
            {isArabic ? 'متجر عملات الجسر' : 'Bridge Coin Store'}
          </h1>
          <p className="text-xs leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? '100% مجانية من تعبك — بدون أي مدفوعات'
              : '100% earned by learning — zero payments'}
          </p>
        </div>
        <button
          type="button"
          data-testid="bridge-coin-shop-close"
          onClick={onClose}
          aria-label={isArabic ? 'رجوع' : 'Back'}
          className="min-h-[48px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-2xl border text-xs font-black cursor-pointer shrink-0 transition-transform duration-150 active:scale-[0.95]"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          {isArabic ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
          <span>{isArabic ? 'رجوع' : 'Back'}</span>
        </button>
      </div>

      {/* Hero Balance + Active Boosters Pill Strip */}
      <div
        className="p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-2.5"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'var(--gold)',
            }}
            aria-hidden="true"
          >
            <BridgeCoinIcon size={26} />
          </span>
          <div className="text-start leading-tight">
            <div
              data-testid="shop-coin-balance"
              className="text-xl font-black tabular-nums"
              style={{ color: 'var(--gold)' }}
            >
              <AnimatedCounter value={coins} isArabic={isArabic} />
            </div>
            <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'عملة جسر' : 'Bridge Coins'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
          <span
            data-testid="shop-inv-freeze"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border tabular-nums"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
            title={isArabic ? 'درع السلسلة' : 'Streak Freeze'}
          >
            <Snowflake size={13} style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <span>{toWesternDigits(streakFreezes)}</span>
          </span>

          <span
            data-testid="shop-inv-double-xp"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border tabular-nums"
            style={
              doubleXpSecs > 0
                ? {
                    backgroundColor: 'var(--fever-soft)',
                    borderColor: 'var(--fever)',
                    color: 'var(--fever)',
                  }
                : {
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }
            }
            title={isArabic ? 'مضاعف النقاط 2× XP' : '2× XP Boost'}
          >
            <Zap size={13} aria-hidden="true" />
            <span>{doubleXpSecs > 0 ? formatBoosterCountdown(doubleXpSecs) : '2× XP'}</span>
          </span>

          <span
            data-testid="shop-inv-shields"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border tabular-nums"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
            title={isArabic ? 'دروع الدقة' : 'Accuracy Shields'}
          >
            <ShieldCheck size={13} style={{ color: 'var(--fever)' }} aria-hidden="true" />
            <span>{toWesternDigits(shields)}</span>
          </span>
        </div>
      </div>

      {/* Live 5-Second Theme Preview Banner */}
      {previewThemeLabel && (
        <div
          data-testid="theme-live-preview-banner"
          role="status"
          aria-live="polite"
          className="px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2 text-xs font-black"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--fever)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <Eye size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isArabic
                ? `معاينة: ${previewThemeLabel} · ${toWesternDigits(previewSecsLeft)} ث`
                : `Previewing: ${previewThemeLabel} · ${toWesternDigits(previewSecsLeft)}s`}
            </span>
          </span>
          <button
            type="button"
            onClick={onCancelPreview}
            className="min-h-[48px] min-w-[48px] -my-2 px-3 rounded-xl text-xs font-black cursor-pointer shrink-0 underline underline-offset-2"
            style={{ color: 'var(--fever)' }}
          >
            {isArabic ? 'رجوع' : 'Revert'}
          </button>
        </div>
      )}
    </div>
  );
}
