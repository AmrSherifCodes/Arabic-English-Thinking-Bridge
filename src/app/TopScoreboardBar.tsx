// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ArrowLeft, ArrowRight, SlidersHorizontal, Sparkles, LayoutGrid, Plus } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import { getActiveLevelLabel, type ProgressionState } from '../progression/types';
import { useUiMode } from '../utils/uiMode';
import { RescueHelpButton } from '../components/RescueSheetModal';
import { useEconomy } from '../features/gamification/economy';

export interface GuideBadgeInfo {
  icon: string;
  shortLabel: string;
  fullLabelAr: string;
  fullLabelEn: string;
}

export interface TopScoreboardBarProps {
  isArabic: boolean;
  targetLang: TargetLanguage;
  progression: ProgressionState;
  guideBadge: GuideBadgeInfo;
  onBack?: () => void;
  onOpenLevelSwitcher: () => void;
  onOpenScoreboard: () => void;
  onOpenModePopover: () => void;
  onOpenHomeDoor?: () => void;
  onOpenRescue?: () => void;
  onOpenShop?: () => void;
}

/**
 * Clean single-row Midnight Navy Scoreboard HUD unified with all 5 module headers:
 * RTL-correct back arrow, module title, + الأقسام switcher, active Language+Level pill, XP/Coins, and Rescue.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  progression,
  onBack,
  onOpenLevelSwitcher,
  onOpenScoreboard,
  onOpenModePopover,
  onOpenHomeDoor,
  onOpenRescue,
  onOpenShop,
}: TopScoreboardBarProps) {
  const [uiMode, setUiMode] = useUiMode();
  const { economy } = useEconomy();
  const isSimpleMode = uiMode === 'simple';

  const activeLevelLabel = getActiveLevelLabel(progression);

  if (isSimpleMode) {
    return (
      <header
        data-testid="top-scoreboard-hud"
        className="tb-hud-bar sticky top-0 z-40 w-full border-b"
        style={{
          backgroundColor: 'rgba(11, 17, 32, 0.96)',
          borderColor: 'rgba(148, 163, 184, 0.14)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="h-[60px] max-w-[720px] lg:max-w-[1120px] mx-auto px-2.5 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap overflow-hidden">
          {/* RTL Start: Back + Module Title + + الأقسام */}
          <div className="flex items-center gap-1.5 min-w-0">
            {onBack && (
              <button
                type="button"
                data-testid="hud-back-btn"
                onClick={onBack}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
                style={{
                  backgroundColor: '#131C31',
                  borderColor: 'rgba(148, 163, 184, 0.24)',
                  color: '#F8FAFC',
                }}
              >
                {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
              </button>
            )}
            <span className="text-sm font-black text-[#F8FAFC] truncate">
              {isArabic ? 'اللغات' : 'Languages'}
            </span>
            {onOpenHomeDoor && (
              <button
                type="button"
                data-testid="hud-modules-btn"
                onClick={onOpenHomeDoor}
                aria-label={isArabic ? 'الأقسام' : 'Sections'}
                className="h-[42px] px-2.5 sm:px-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98] shrink-0"
                style={{
                  backgroundColor: '#131C31',
                  borderColor: 'rgba(148, 163, 184, 0.24)',
                  color: '#F8FAFC',
                }}
              >
                <Plus size={16} className="text-emerald-400 shrink-0" />
                <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
              </button>
            )}
          </div>

          {/* RTL End: Standard toggle + Settings + Universal ؟ Rescue */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="hud-toggle-simple-mode"
              onClick={() => setUiMode('standard')}
              aria-label={isArabic ? 'التبديل إلى الوضع العادي' : 'Switch to Standard Mode'}
              className="h-[40px] sm:h-[42px] px-2.5 sm:px-3 rounded-2xl border text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'rgba(148, 163, 184, 0.24)',
                color: '#F8FAFC',
              }}
            >
              <LayoutGrid size={15} className="text-[#94A3B8] shrink-0" />
              <span>{isArabic ? 'عادي' : 'Standard'}</span>
            </button>

            <button
              type="button"
              data-testid="hud-mode-pill"
              onClick={onOpenModePopover}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              className="h-[40px] w-[40px] sm:h-[42px] sm:w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'rgba(148, 163, 184, 0.22)',
                color: '#CBD5E1',
              }}
            >
              <SlidersHorizontal size={16} />
            </button>

            {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} />}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      data-testid="top-scoreboard-hud"
      className="tb-hud-bar sticky top-0 z-40 w-full border-b"
      style={{
        backgroundColor: '#0B1120',
        borderColor: 'var(--border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className="h-[60px] max-w-[720px] lg:max-w-[1120px] mx-auto px-2 sm:px-5 flex items-center justify-between gap-1 sm:gap-2 flex-nowrap overflow-hidden">
        {/* 1. Unified Module Header: RTL Back + Title + + الأقسام switcher */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
          {onBack && (
            <button
              type="button"
              data-testid="hud-back-btn"
              onClick={onBack}
              aria-label={isArabic ? 'رجوع' : 'Back'}
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'var(--border)',
                color: '#F8FAFC',
              }}
            >
              {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            </button>
          )}

          <span className="text-xs sm:text-sm font-black text-[#F8FAFC] whitespace-nowrap">
            {isArabic ? 'اللغات' : 'Languages'}
          </span>

          {onOpenHomeDoor && (
            <button
              type="button"
              data-testid="hud-modules-btn"
              onClick={onOpenHomeDoor}
              aria-label={isArabic ? 'الأقسام' : 'Sections'}
              className="min-h-[42px] h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'var(--border)',
                color: '#F8FAFC',
              }}
            >
              <Plus size={15} className="text-emerald-400 shrink-0" />
              <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
            </button>
          )}
        </div>

        {/* 2. Active Language & Level Switcher + Live XP & Coins */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
          <button
            type="button"
            data-testid="hud-level-pill"
            onClick={onOpenLevelSwitcher}
            aria-label={isArabic ? 'تبديل اللغة والمستوى' : 'Switch Language & Level'}
            className="min-h-[40px] h-[40px] sm:min-h-[42px] sm:h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: '#131C31',
              color: '#F8FAFC',
              borderColor: 'rgba(16, 185, 129, 0.45)',
            }}
          >
            <span aria-hidden="true" className="text-sm leading-none">
              {TARGET_LANGUAGE_META[targetLang]?.flag || '🇬🇧'}
            </span>
            <span className="text-[#10B981]">{activeLevelLabel}</span>
          </button>

          <button
            type="button"
            data-testid="hud-scoreboard-pill"
            onClick={onOpenScoreboard}
            aria-label={isArabic ? 'لوحة الصدارة وتحدي اليوم' : 'Scoreboard & Daily Self-Battle'}
            className="hidden sm:flex min-h-[42px] h-[42px] px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap min-w-0 truncate cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: '#131C31',
              borderColor: 'rgba(34, 211, 238, 0.35)',
              color: '#F8FAFC',
            }}
          >
            <span className="shrink-0">🔥 {progression.streak || 0}</span>
            <span className="opacity-40 shrink-0">·</span>
            <span className="text-[#22D3EE] truncate tabular-nums">⚡ {progression.xp || 0}</span>
          </button>

          <button
            type="button"
            data-testid="hud-coins-pill"
            onClick={onOpenShop}
            aria-label={isArabic ? 'عملات الجسر والمتجر' : 'Bridge Coins & Store'}
            className="min-h-[40px] h-[40px] sm:min-h-[42px] sm:h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: '#131C31',
              borderColor: 'rgba(245, 158, 11, 0.45)',
              color: '#FBBF24',
            }}
          >
            <span aria-hidden="true">🪙</span>
            <span className="tabular-nums">{economy.coins}</span>
          </button>
        </div>

        {/* 3. Right Controls: Simple Toggle + Universal ؟ Rescue */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="hud-toggle-simple-mode"
            onClick={() => setUiMode('simple')}
            aria-label={isArabic ? 'تفعيل الوضع البسيط' : 'Enable Simple Mode'}
            title={isArabic ? 'الوضع البسيط الهادئ' : 'Calm Simple Mode'}
            className="hidden sm:flex min-h-[42px] h-[42px] px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderColor: 'rgba(16, 185, 129, 0.32)',
              color: '#6EE7B7',
            }}
          >
            <Sparkles size={14} className="shrink-0" />
            <span>{isArabic ? 'بسيط' : 'Simple'}</span>
          </button>

          {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} />}
        </div>
      </div>
    </header>
  );
}
