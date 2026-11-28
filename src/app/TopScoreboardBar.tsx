// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { SlidersHorizontal, Sparkles, LayoutGrid } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import type { ProgressionState } from '../progression/types';
import { useUiMode } from '../utils/uiMode';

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
  onOpenLevelSwitcher: () => void;
  onOpenScoreboard: () => void;
  onOpenModePopover: () => void;
}

/**
 * Clean single-row 56px Midnight Navy Scoreboard HUD.
 * - Standard/Pro: Active Language+Level, Streak+XP, sleek Simple Mode toggle, and Mode/Settings.
 * - Simple Mode (الوضع البسيط): Calm, uncluttered top bar with active mode indicator + 1-tap switch back to الوضع العادي + Settings.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  progression,
  guideBadge,
  onOpenLevelSwitcher,
  onOpenScoreboard,
  onOpenModePopover,
}: TopScoreboardBarProps) {
  const [uiMode, setUiMode] = useUiMode();
  const isSimpleMode = uiMode === 'simple';

  const activeLevelLabel =
    progression.currentStage === 'Pre-A0' || progression.currentStage === 'A0'
      ? progression.currentStage
      : progression.currentLevelId || progression.currentStage || 'A1';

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
        <div className="h-[60px] max-w-[480px] lg:max-w-[1120px] mx-auto px-4 sm:px-5 flex items-center justify-between gap-2.5 flex-nowrap">
          {/* Calm Brand / Active Mode Indicator */}
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold border whitespace-nowrap"
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                borderColor: 'rgba(16, 185, 129, 0.28)',
                color: '#6EE7B7',
              }}
            >
              <Sparkles size={14} className="shrink-0" />
              <span>{isArabic ? 'الوضع البسيط' : 'Simple Mode'}</span>
            </span>
          </div>

          {/* Right Controls: 1-Tap Switch to Standard Mode + Settings */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="hud-toggle-simple-mode"
              onClick={() => setUiMode('standard')}
              aria-label={isArabic ? 'التبديل إلى الوضع العادي' : 'Switch to Standard Mode'}
              className="h-[42px] px-3.5 rounded-full border text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition active:scale-95"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'rgba(148, 163, 184, 0.24)',
                color: '#F8FAFC',
              }}
            >
              <LayoutGrid size={15} className="text-[#94A3B8] shrink-0" />
              <span>{isArabic ? 'الوضع العادي' : 'Standard'}</span>
            </button>

            <button
              type="button"
              data-testid="hud-mode-pill"
              onClick={onOpenModePopover}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              className="h-[42px] w-[42px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-95"
              style={{
                backgroundColor: '#131C31',
                borderColor: 'rgba(148, 163, 184, 0.22)',
                color: '#CBD5E1',
              }}
            >
              <SlidersHorizontal size={17} />
            </button>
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
      <div className="h-[56px] max-w-[480px] lg:max-w-[1120px] mx-auto px-3 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap overflow-hidden">
        {/* 1. Active Language + Level Pill (44px+ tap target -> LevelSwitcherSheet) */}
        <button
          type="button"
          data-testid="hud-level-pill"
          onClick={onOpenLevelSwitcher}
          aria-label={isArabic ? 'تبديل اللغة والمستوى' : 'Switch Language & Level'}
          className="min-h-[42px] h-[42px] px-2.5 sm:px-3 rounded-2xl border flex items-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-95"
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

        {/* 2. Live Streak + Daily XP Pill (tapping opens Scoreboard / Daily Self-Battle) */}
        <button
          type="button"
          data-testid="hud-scoreboard-pill"
          onClick={onOpenScoreboard}
          aria-label={isArabic ? 'لوحة الصدارة وتحدي اليوم' : 'Scoreboard & Daily Self-Battle'}
          className="min-h-[42px] h-[42px] px-2.5 sm:px-3 rounded-2xl border flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap min-w-0 truncate cursor-pointer transition active:scale-95"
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

        {/* 3. Right Controls: Sleek Simple Mode Toggle + Mode/Settings Pill */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="hud-toggle-simple-mode"
            onClick={() => setUiMode('simple')}
            aria-label={isArabic ? 'تفعيل الوضع البسيط' : 'Enable Simple Mode'}
            title={isArabic ? 'الوضع البسيط الهادئ' : 'Calm Simple Mode'}
            className="min-h-[42px] h-[42px] px-2.5 sm:px-3 rounded-full border flex items-center justify-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition active:scale-95"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderColor: 'rgba(16, 185, 129, 0.32)',
              color: '#6EE7B7',
            }}
          >
            <Sparkles size={14} className="shrink-0" />
            <span>{isArabic ? 'بسيط' : 'Simple'}</span>
          </button>

          <button
            type="button"
            data-testid="hud-mode-pill"
            onClick={onOpenModePopover}
            aria-label={isArabic ? 'الوضع والإعدادات' : 'Mode & Settings'}
            title={isArabic ? guideBadge.fullLabelAr : guideBadge.fullLabelEn}
            className="min-h-[42px] min-w-[42px] h-[42px] px-2 rounded-2xl border flex items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-95"
            style={{
              backgroundColor: '#131C31',
              borderColor: 'var(--border)',
              color: '#F8FAFC',
            }}
          >
            <span aria-hidden="true" className="text-sm leading-none">
              {guideBadge.icon}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
