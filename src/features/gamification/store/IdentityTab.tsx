// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Crown,
  Gem,
  Globe2,
  Languages,
  Shield,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { AVATAR_FRAMES, type AvatarFrameId, type CoinTransaction } from '../economy';
import { ACADEMIC_TITLES, type AcademicTitleId } from '../storeCatalog';
import { toWesternDigits } from '../../../utils/numerals';
import { prefersReducedMotion } from '../../../utils/haptics';
import { BridgeCoinIcon } from './BridgeCoinIcon';
import { AffordabilityBar } from './AffordabilityBar';
import { CoinLedgerAccordion } from './CoinLedgerAccordion';

/** Clean Languages + Quran titles only (filters out hidden-track titles from the store). */
const VISIBLE_TITLE_IDS: ReadonlySet<AcademicTitleId> = new Set([
  'bridge-learner',
  'hafiz-master',
  'polyglot-envoy',
  'monthly-champion',
]);

const TITLE_ICONS: Record<string, ComponentType<{ size?: number; className?: string }>> = {
  'bridge-learner': Languages,
  'hafiz-master': BookOpen,
  'polyglot-envoy': Globe2,
  'monthly-champion': Crown,
};

const FRAME_ICONS: Record<AvatarFrameId, ComponentType<{ size?: number; className?: string }>> = {
  classic: Shield,
  'nile-gold': Crown,
  'emerald-crest': Gem,
  'obsidian-crown': Sparkles,
};

function getLearnerInitial(isArabic: boolean): string {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = (window.localStorage.getItem('tb.userName.v1') || '').trim();
      if (saved) {
        const first = Array.from(saved)[0];
        if (first) {
          // Keep English SSR/UI free of Arabic characters when user switches to English
          if (!isArabic && /[\u0600-\u06FF]/.test(first)) return 'A';
          return first.toUpperCase();
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return isArabic ? 'أ' : 'A';
}

export interface IdentityTabProps {
  coins: number;
  unlockedFrames: AvatarFrameId[];
  equippedFrame: AvatarFrameId;
  unlockedTitles: AcademicTitleId[];
  equippedTitle: AcademicTitleId;
  coinHistory: CoinTransaction[];
  shakingId: string | null;
  justBoughtId: string | null;
  isArabic: boolean;
  onFrameAction: (id: AvatarFrameId) => void;
  onTitleAction: (id: AcademicTitleId) => void;
}

/**
 * Identity & Badges tab: Live circular avatar frame previews with user initial,
 * clean Languages + Quran learner titles, and the collapsible Coin Ledger accordion.
 */
export function IdentityTab({
  coins,
  unlockedFrames,
  equippedFrame,
  unlockedTitles,
  equippedTitle,
  coinHistory,
  shakingId,
  justBoughtId,
  isArabic,
  onFrameAction,
  onTitleAction,
}: IdentityTabProps) {
  const reduced = prefersReducedMotion();
  const initial = getLearnerInitial(isArabic);
  const visibleTitles = ACADEMIC_TITLES.filter((t) => VISIBLE_TITLE_IDS.has(t.id));

  return (
    <div data-testid="store-panel-identity" className="space-y-5">
      {/* Avatar Frames */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <UserRound size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h3 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
            {isArabic ? 'إطارات الصورة الشخصية' : 'Avatar Frames'}
          </h3>
        </div>

        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5">
          {AVATAR_FRAMES.map((frame) => {
            const isUnlocked = unlockedFrames.includes(frame.id);
            const isEquipped = equippedFrame === frame.id;
            const canAfford = coins >= frame.cost;
            const isShaking = shakingId === `frame:${frame.id}`;
            const isJustBought = justBoughtId === `frame:${frame.id}`;
            const BadgeIcon = FRAME_ICONS[frame.id];

            return (
              <motion.article
                key={frame.id}
                layout={false}
                animate={isJustBought && !reduced ? { scale: [0.97, 1.025, 1] } : { scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                data-testid={`store-frame-${frame.id}`}
                className="tb-cv-card p-3 rounded-2xl border flex flex-col items-center justify-between gap-2.5 text-center"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                }}
              >
                {/* Live circular avatar preview with user's initial */}
                <div className="relative pt-1">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-black select-none"
                    style={{
                      border: `3.5px solid ${frame.ringColor}`,
                      backgroundColor: frame.accentBg,
                      color: 'var(--ink)',
                      boxShadow: `0 0 0 2px var(--surface), 0 0 0 3.5px ${frame.ringColor}`,
                    }}
                    aria-hidden="true"
                  >
                    {initial}
                  </div>
                  <span
                    className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full border flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: frame.ringColor,
                      color: frame.ringColor,
                    }}
                    aria-hidden="true"
                  >
                    <BadgeIcon size={12} />
                  </span>
                </div>

                <h4 className="text-xs font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {isArabic ? frame.nameAr : frame.nameEn}
                </h4>

                {!isUnlocked && (
                  <AffordabilityBar coins={coins} cost={frame.cost} isArabic={isArabic} compact />
                )}

                <motion.button
                  type="button"
                  data-testid={`equip-frame-${frame.id}`}
                  onClick={() => onFrameAction(frame.id)}
                  animate={isShaking && !reduced ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
                  transition={{ duration: 0.28 }}
                  className={`w-full min-h-[48px] px-3 rounded-xl text-xs font-black border cursor-pointer flex items-center justify-center gap-1.5 ${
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
                    <span>{isArabic ? 'مركّب ✓' : 'Equipped ✓'}</span>
                  ) : isUnlocked ? (
                    <span>{isArabic ? 'تركيب' : 'Equip'}</span>
                  ) : (
                    <>
                      <BridgeCoinIcon size={15} />
                      <span className="tabular-nums">{toWesternDigits(frame.cost)}</span>
                    </>
                  )}
                </motion.button>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Clean Languages + Quran Titles */}
      <section className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <Award size={15} style={{ color: 'var(--gold)' }} aria-hidden="true" />
          <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
            {isArabic ? 'الألقاب (تظهر في ملفك وبطاقة الإنجاز)' : 'Learner Titles (Profile & Share Card)'}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleTitles.map((title) => {
            const isUnlocked = unlockedTitles.includes(title.id);
            const isEquipped = equippedTitle === title.id;
            const canAfford = coins >= title.cost;
            const isShaking = shakingId === `title:${title.id}`;
            const isJustBought = justBoughtId === `title:${title.id}`;
            const Icon = TITLE_ICONS[title.id] || Award;

            return (
              <motion.article
                key={title.id}
                layout={false}
                animate={isJustBought && !reduced ? { scale: [0.97, 1.025, 1] } : { scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                data-testid={`store-title-${title.id}`}
                className="tb-cv-card p-3 rounded-2xl border space-y-2.5 text-start"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isEquipped ? 'var(--accent-soft)' : 'var(--gold-soft)',
                        borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                        color: isEquipped ? 'var(--accent)' : 'var(--gold)',
                      }}
                      aria-hidden="true"
                    >
                      <Icon size={18} />
                    </span>
                    <span className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                      {isArabic ? title.nameAr : title.nameEn}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    data-testid={`equip-title-${title.id}`}
                    onClick={() => onTitleAction(title.id)}
                    animate={isShaking && !reduced ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
                    transition={{ duration: 0.28 }}
                    className={`min-h-[48px] min-w-[78px] px-3.5 rounded-xl text-xs font-black border cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5 ${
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
                      <span>{isArabic ? 'تفعيل' : 'Equip'}</span>
                    ) : (
                      <>
                        <BridgeCoinIcon size={15} />
                        <span className="tabular-nums">{toWesternDigits(title.cost)}</span>
                      </>
                    )}
                  </motion.button>
                </div>

                {!isUnlocked && (
                  <AffordabilityBar coins={coins} cost={title.cost} isArabic={isArabic} compact />
                )}
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Collapsible Coin Ledger Drawer */}
      <CoinLedgerAccordion history={coinHistory} isArabic={isArabic} />
    </div>
  );
}
