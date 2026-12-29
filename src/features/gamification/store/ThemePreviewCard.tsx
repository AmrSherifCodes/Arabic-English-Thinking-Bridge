// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { motion } from 'framer-motion';
import { Eye, Moon, Sun } from 'lucide-react';
import type { ThemeDefinition, ThemeId } from '../themeStore';
import { toWesternDigits } from '../../../utils/numerals';
import { prefersReducedMotion } from '../../../utils/haptics';
import { BridgeCoinIcon } from './BridgeCoinIcon';
import { AffordabilityBar } from './AffordabilityBar';

export interface ThemePreviewCardProps {
  theme: ThemeDefinition;
  coins: number;
  isUnlocked: boolean;
  isEquipped: boolean;
  isPreviewing: boolean;
  previewSecsLeft: number;
  isShaking: boolean;
  isJustEquipped: boolean;
  isArabic: boolean;
  onAction: (id: ThemeId) => void;
  onPreview: (id: ThemeId) => void;
}

/**
 * Interactive visual theme card with a miniature live UI preview rendered from the
 * theme's exact palette tokens, 5-second live preview toggle, affordability bar,
 * and tactile 3D purchase / equip actions.
 */
export function ThemePreviewCard({
  theme,
  coins,
  isUnlocked,
  isEquipped,
  isPreviewing,
  previewSecsLeft,
  isShaking,
  isJustEquipped,
  isArabic,
  onAction,
  onPreview,
}: ThemePreviewCardProps) {
  const canAfford = coins >= theme.cost;
  const reduced = prefersReducedMotion();
  const t = theme.tokens;

  return (
    <motion.article
      layout={false}
      animate={
        isJustEquipped && !reduced
          ? { scale: [0.97, 1.025, 1] }
          : { scale: 1 }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      data-testid={`store-theme-card-${theme.id}`}
      className="tb-cv-card p-3.5 rounded-2xl border flex flex-col justify-between gap-3 text-start transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: isEquipped || isPreviewing ? 'var(--accent)' : 'var(--border)',
      }}
    >
      {/* Miniature Live UI Preview built from exact theme tokens */}
      <div
        className="rounded-xl border p-2.5 space-y-2 select-none overflow-hidden"
        style={{
          backgroundColor: t.bg,
          borderColor: t.border,
        }}
        aria-hidden="true"
      >
        {/* Tiny HUD bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: t.accent }}
            />
            <span
              className="block w-12 h-2 rounded-full"
              style={{ backgroundColor: t.ink, opacity: 0.85 }}
            />
          </div>
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-black leading-none"
            style={{
              backgroundColor: t.gold,
              color: t.goldInk,
            }}
          >
            {toWesternDigits(theme.cost > 0 ? theme.cost : 50)}
          </span>
        </div>

        {/* Tiny lesson surface card */}
        <div
          className="rounded-lg border p-2 flex items-center justify-between gap-2"
          style={{
            backgroundColor: t.surface,
            borderColor: t.border,
          }}
        >
          <div className="space-y-1.5 min-w-0 flex-1">
            <span
              className="block w-4/5 h-2 rounded-full"
              style={{ backgroundColor: t.ink }}
            />
            <span
              className="block w-3/5 h-1.5 rounded-full"
              style={{ backgroundColor: t.inkMuted, opacity: 0.72 }}
            />
            <div
              className="h-1 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: t.surface2 }}
            >
              <span
                className="block h-full w-2/3 rounded-full"
                style={{ backgroundColor: t.fever }}
              />
            </div>
          </div>
          <span
            className="px-2 py-1 rounded-md text-[9px] font-black shrink-0"
            style={{
              backgroundColor: t.accent,
              color: t.accentInk,
            }}
          >
            Aa
          </span>
        </div>
      </div>

      {/* Title + Dark/Light Tag + Description */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-1.5">
          <h4 className="text-sm font-black leading-snug truncate" style={{ color: 'var(--ink)' }}>
            {isArabic ? theme.nameAr : theme.nameEn}
          </h4>
          <span
            className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink-muted)',
            }}
          >
            {theme.isDark ? <Moon size={11} aria-hidden="true" /> : <Sun size={11} aria-hidden="true" />}
            <span>{theme.isDark ? (isArabic ? 'ليلي' : 'Dark') : (isArabic ? 'نهاري' : 'Light')}</span>
          </span>
        </div>
        <p className="text-xs leading-snug line-clamp-2" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? theme.descAr : theme.descEn}
        </p>
      </div>

      {/* Affordability Bar (only when locked & short on coins) */}
      {!isUnlocked && <AffordabilityBar coins={coins} cost={theme.cost} isArabic={isArabic} />}

      {/* CTA Row */}
      {isUnlocked ? (
        <button
          type="button"
          data-testid={`store-theme-${theme.id}`}
          onClick={() => onAction(theme.id)}
          className="w-full min-h-[48px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border transition-transform duration-150 active:scale-[0.97]"
          style={
            isEquipped
              ? {
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  borderColor: 'var(--accent)',
                }
              : {
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                  borderColor: 'var(--border)',
                }
          }
        >
          {isEquipped ? (
            <span>{isArabic ? 'مفعّل ✓' : 'Active ✓'}</span>
          ) : (
            <span>{isArabic ? 'تفعيل' : 'Activate'}</span>
          )}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid={`preview-theme-${theme.id}`}
            onClick={() => onPreview(theme.id)}
            aria-pressed={isPreviewing}
            className="min-h-[48px] min-w-[48px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border transition-transform duration-150 active:scale-[0.97] shrink-0"
            style={
              isPreviewing
                ? {
                    backgroundColor: 'var(--fever-soft)',
                    color: 'var(--fever)',
                    borderColor: 'var(--fever)',
                  }
                : {
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink)',
                    borderColor: 'var(--border)',
                  }
            }
          >
            <Eye size={14} aria-hidden="true" />
            <span className="tabular-nums">
              {isPreviewing
                ? isArabic
                  ? `${toWesternDigits(previewSecsLeft)}ث`
                  : `${toWesternDigits(previewSecsLeft)}s`
                : isArabic
                  ? 'معاينة'
                  : 'Preview'}
            </span>
          </button>

          <motion.button
            type="button"
            data-testid={`store-theme-${theme.id}`}
            onClick={() => onAction(theme.id)}
            animate={isShaking && !reduced ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
            transition={{ duration: 0.28 }}
            className="flex-1 min-h-[48px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-100"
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
            <span className="tabular-nums">{toWesternDigits(theme.cost)}</span>
          </motion.button>
        </div>
      )}
    </motion.article>
  );
}
