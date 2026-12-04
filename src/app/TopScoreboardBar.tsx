// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ArrowLeft, ArrowRight, Settings, Sparkles, LayoutGrid, Plus, Sun, Moon } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import { getActiveLevelLabel, type ProgressionState } from '../progression/types';
import { useUiMode } from '../utils/uiMode';
import { RescueHelpButton } from '../components/RescueSheetModal';
import { useEconomy } from '../features/gamification/economy';
import { useThemeStore } from '../features/gamification/themeStore';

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
  onOpenSettings?: () => void;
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
  onOpenSettings,
}: TopScoreboardBarProps) {
  const [uiMode, setUiMode] = useUiMode();
  const { economy } = useEconomy();
  const { isDark, toggleLightDark } = useThemeStore();
  const isSimpleMode = uiMode === 'simple';

  const activeLevelLabel = getActiveLevelLabel(progression);

  if (isSimpleMode) {
    return (
      <header
        data-testid="top-scoreboard-hud"
        className="tb-hud-bar sticky top-0 z-40 w-full border-b backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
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
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
              </button>
            )}
            <span className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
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
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <Plus size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
              </button>
            )}
          </div>

          {/* RTL End: Theme Toggle + Standard toggle + Settings + Universal ؟ Rescue */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="hud-theme-toggle"
              onClick={toggleLightDark}
              aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
              className="h-[42px] w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--gold)',
              }}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              data-testid="hud-toggle-simple-mode"
              onClick={() => setUiMode('standard')}
              aria-label={isArabic ? 'التبديل إلى الوضع العادي' : 'Switch to Standard Mode'}
              className="h-[42px] px-2.5 sm:px-3 rounded-2xl border text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <LayoutGrid size={15} style={{ color: 'var(--ink-muted)' }} className="shrink-0" />
              <span>{isArabic ? 'عادي' : 'Standard'}</span>
            </button>

            <button
              type="button"
              data-testid="hud-settings-btn"
              onClick={onOpenSettings ?? onOpenModePopover}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              title={isArabic ? 'الإعدادات' : 'Settings'}
              className="h-[42px] w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Settings size={16} />
            </button>

            <button
            type="button"
            data-testid="hud-settings-btn"
            onClick={onOpenSettings ?? onOpenModePopover}
            aria-label={isArabic ? 'الإعدادات' : 'Settings'}
            title={isArabic ? 'الإعدادات' : 'Settings'}
            className="min-h-[42px] min-w-[42px] h-[42px] w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <Settings size={16} />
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
      className="tb-hud-bar sticky top-0 z-40 w-full border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg)',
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
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {isArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
            </button>
          )}

          <span className="hidden sm:inline text-sm font-black whitespace-nowrap" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'اللغات' : 'Languages'}
          </span>

          {onOpenHomeDoor && (
            <button
              type="button"
              data-testid="hud-modules-btn"
              onClick={onOpenHomeDoor}
              aria-label={isArabic ? 'الأقسام' : 'Sections'}
              className="min-h-[40px] h-10 sm:h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center gap-1 text-[11px] sm:text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Plus size={14} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
            </button>
          )}
        </div>

        {/* 2. Active Language & Level Switcher + Live XP & Coins */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            data-testid="hud-level-pill"
            onClick={onOpenLevelSwitcher}
            aria-label={isArabic ? 'تبديل اللغة والمستوى' : 'Switch Language & Level'}
            className="min-h-[40px] h-10 sm:h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center gap-1 text-[11px] sm:text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              color: 'var(--ink)',
              borderColor: 'var(--accent)',
            }}
          >
            <span aria-hidden="true" className="text-xs sm:text-sm leading-none">
              {TARGET_LANGUAGE_META[targetLang]?.flag || '🇬🇧'}
            </span>
            <span style={{ color: 'var(--accent)' }}>{activeLevelLabel}</span>
          </button>

          <button
            type="button"
            data-testid="hud-scoreboard-pill"
            onClick={onOpenScoreboard}
            aria-label={isArabic ? 'لوحة الصدارة وتحدي اليوم' : 'Scoreboard & Daily Self-Battle'}
            className="hidden sm:flex min-h-[42px] h-[42px] px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap min-w-0 truncate cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--fever)',
              color: 'var(--ink)',
            }}
          >
            <span className="shrink-0">🔥 {progression.streak || 0}</span>
            <span className="opacity-40 shrink-0">·</span>
            <span className="truncate tabular-nums" style={{ color: 'var(--fever)' }}>⚡ {progression.xp || 0}</span>
          </button>

          <button
            type="button"
            data-testid="hud-coins-pill"
            onClick={onOpenShop}
            aria-label={isArabic ? 'عملات الجسر والمتجر' : 'Bridge Coins & Store'}
            className="min-h-[40px] h-10 sm:h-[42px] px-2 sm:px-2.5 rounded-2xl border flex items-center justify-center gap-1 text-[11px] sm:text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--gold)',
              color: 'var(--gold)',
            }}
          >
            <span aria-hidden="true">🪙</span>
            <span className="tabular-nums">{economy.coins}</span>
          </button>
        </div>

        {/* 3. Right Controls: Theme Toggle + Settings + Simple Toggle + Universal ؟ Rescue */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="hud-theme-toggle"
            onClick={toggleLightDark}
            aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
            title={isArabic ? (isDark ? 'نهاري دافئ' : 'ليلي فاخر') : (isDark ? 'Warm Daylight' : 'Luxury Night')}
            className="min-h-[40px] min-w-[40px] h-10 w-10 sm:h-[42px] sm:w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--gold)',
            }}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            data-testid="hud-toggle-simple-mode"
            onClick={() => setUiMode('simple')}
            aria-label={isArabic ? 'تفعيل الوضع البسيط' : 'Enable Simple Mode'}
            title={isArabic ? 'الوضع البسيط الهادئ' : 'Calm Simple Mode'}
            className="hidden sm:flex min-h-[42px] h-[42px] px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles size={14} className="shrink-0" />
            <span>{isArabic ? 'بسيط' : 'Simple'}</span>
          </button>

          <button
            type="button"
            data-testid="hud-settings-btn"
            onClick={onOpenSettings ?? onOpenModePopover}
            aria-label={isArabic ? 'الإعدادات' : 'Settings'}
            title={isArabic ? 'الإعدادات' : 'Settings'}
            className="min-h-[40px] min-w-[40px] h-10 w-10 sm:h-[42px] sm:w-[42px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <Settings size={15} />
          </button>

          {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} className="!h-10 !min-h-[40px] !w-10 !min-w-[40px] !px-0 sm:!h-[42px] sm:!w-[42px]" />}
        </div>
      </div>
    </header>
  );
}
