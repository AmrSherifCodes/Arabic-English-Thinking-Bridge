// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { MushafBorderDef, MushafBorderId } from '../storeCatalog';
import { toWesternDigits } from '../../../utils/numerals';
import { prefersReducedMotion } from '../../../utils/haptics';
import { BridgeCoinIcon } from './BridgeCoinIcon';
import { AffordabilityBar } from './AffordabilityBar';

export interface MushafFrameCardProps {
  border: MushafBorderDef;
  coins: number;
  isUnlocked: boolean;
  isEquipped: boolean;
  isShaking: boolean;
  isJustEquipped: boolean;
  isArabic: boolean;
  onAction: (id: MushafBorderId) => void;
}

function getFramePreviewStyle(border: MushafBorderDef): CSSProperties {
  const c = border.previewColor;
  if (border.id === 'clean-minimal') {
    return {
      backgroundColor: 'var(--surface)',
      border: `1.5px solid ${c}`,
    };
  }
  if (border.id === 'ottoman-royal') {
    return {
      backgroundColor: 'var(--surface)',
      border: `2.5px solid ${c}`,
      boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4.5px ${c}, inset 0 0 0 7px var(--surface), inset 0 0 0 8px ${c}`,
    };
  }
  if (border.id === 'andalusian-emerald') {
    return {
      backgroundColor: 'var(--surface)',
      border: `2px solid ${c}`,
      boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4.5px ${c}`,
    };
  }
  if (border.id === 'alexandria-horizon') {
    return {
      backgroundColor: 'var(--surface)',
      border: `2px solid ${c}`,
      boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4px ${c}`,
    };
  }
  // classic-gold double-line Madani frame
  return {
    backgroundColor: 'var(--surface)',
    border: `2px solid ${c}`,
    boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4.5px ${c}`,
  };
}

/**
 * Miniature Mushaf frame card showing real centered Uthmani calligraphy
 * inside the frame's authentic double-line / emerald / royal gilt border pattern.
 */
export function MushafFrameCard({
  border,
  coins,
  isUnlocked,
  isEquipped,
  isShaking,
  isJustEquipped,
  isArabic,
  onAction,
}: MushafFrameCardProps) {
  const canAfford = coins >= border.cost;
  const reduced = prefersReducedMotion();
  const hasCorners = border.id !== 'clean-minimal';

  return (
    <motion.article
      layout={false}
      animate={isJustEquipped && !reduced ? { scale: [0.97, 1.025, 1] } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      data-testid={`store-mushaf-card-${border.id}`}
      className="tb-cv-card p-3 rounded-2xl border flex flex-col justify-between gap-2.5 text-start"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
      }}
    >
      {/* Miniature Ornamental Frame Preview */}
      <div
        className="relative h-16 rounded-xl flex items-center justify-center px-3 overflow-hidden select-none"
        style={getFramePreviewStyle(border)}
        aria-hidden="true"
      >
        {hasCorners && (
          <>
            <span
              className="absolute top-1.5 start-1.5 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: border.previewColor }}
            />
            <span
              className="absolute top-1.5 end-1.5 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: border.previewColor }}
            />
            <span
              className="absolute bottom-1.5 start-1.5 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: border.previewColor }}
            />
            <span
              className="absolute bottom-1.5 end-1.5 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: border.previewColor }}
            />
          </>
        )}
        <span
          className="text-base sm:text-lg leading-none"
          style={{
            color: 'var(--ink)',
            fontFamily: isArabic
              ? "'Amiri Quran', 'Amiri', serif"
              : "'Amiri', Georgia, serif",
          }}
        >
          {isArabic ? 'بِسْمِ اللَّهِ' : 'Bismillah'}
        </span>
      </div>

      {/* Title & description */}
      <div className="space-y-0.5">
        <h4 className="text-xs sm:text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
          {isArabic ? border.nameAr : border.nameEn}
        </h4>
        <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--ink-muted)' }}>
          {toWesternDigits(isArabic ? border.descAr : border.descEn)}
        </p>
      </div>

      {!isUnlocked && (
        <AffordabilityBar coins={coins} cost={border.cost} isArabic={isArabic} compact />
      )}

      {/* Action Button */}
      <motion.button
        type="button"
        data-testid={`store-mushaf-${border.id}`}
        onClick={() => onAction(border.id)}
        animate={isShaking && !reduced ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.28 }}
        className={`w-full min-h-[48px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border ${
          !isUnlocked
            ? 'border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-100'
            : 'transition-transform duration-150 active:scale-[0.97]'
        }`}
        style={
          isEquipped
            ? {
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
                borderColor: 'var(--accent)',
              }
            : isUnlocked
              ? {
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                  borderColor: 'var(--border)',
                }
              : canAfford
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
        {isEquipped ? (
          <span>{isArabic ? 'مفعّل ✓' : 'Active ✓'}</span>
        ) : isUnlocked ? (
          <span>{isArabic ? 'تفعيل' : 'Activate'}</span>
        ) : (
          <>
            <BridgeCoinIcon size={16} />
            <span className="tabular-nums">{toWesternDigits(border.cost)}</span>
          </>
        )}
      </motion.button>
    </motion.article>
  );
}
