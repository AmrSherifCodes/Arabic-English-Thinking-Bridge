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

  const renderUiModeSegmentedToggle = (compactMobile = false) => (
    <div
      role="group"
      aria-label={isArabic ? 'نمط الواجهة' : 'Interface mode'}
      data-testid="hud-ui-mode-segmented"
      className={`${compactMobile ? 'inline-flex' : 'hidden sm:inline-flex'} items-center p-0.5 rounded-2xl border shrink-0`}
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <button
        type="button"
        data-testid={isSimpleMode ? 'hud-toggle-simple-mode' : 'hud-mode-standard'}
        aria-pressed={!isSimpleMode}
        onClick={() => setUiMode('standard')}
        aria-label={isArabic ? 'الوضع العادي' : 'Standard Mode'}
        className="min-h-[42px] px-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98]"
        style={
          !isSimpleMode
            ? { backgroundColor: '#047857', color: '#FFFFFF' }
            : { color: 'var(--ink-muted)' }
        }
      >
        <LayoutGrid size={14} className="shrink-0 hidden sm:inline" />
        <span>{isArabic ? 'عادي' : 'Standard'}</span>
      </button>
      <button
        type="button"
        data-testid={!isSimpleMode ? 'hud-toggle-simple-mode' : 'hud-mode-simple'}
        aria-pressed={isSimpleMode}
        onClick={() => setUiMode('simple')}
        aria-label={isArabic ? 'الوضع البسيط' : 'Simple Mode'}
        className="min-h-[42px] px-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98]"
        style={
          isSimpleMode
            ? { backgroundColor: '#047857', color: '#FFFFFF' }
            : { color: 'var(--ink-muted)' }
        }
      >
        <Sparkles size={14} className="shrink-0 hidden sm:inline" />
        <span>{isArabic ? 'بسيط' : 'Simple'}</span>
      </button>
    </div>
  );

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
        <div className="min-h-[60px] py-1.5 max-w-[720px] lg:max-w-[1120px] mx-auto px-2 sm:px-5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          {/* RTL Start: Back + Module Title + + الأقسام */}
          <div className="flex items-center gap-1.5 min-w-0">
            {onBack && (
              <button
                type="button"
                data-testid="hud-back-btn"
                onClick={onBack}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
              </button>
            )}
            <span className="hidden sm:inline text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'اللغات' : 'Languages'}
            </span>
            {onOpenHomeDoor && (
              <button
                type="button"
                data-testid="hud-modules-btn"
                onClick={onOpenHomeDoor}
                aria-label={isArabic ? 'الأقسام' : 'Sections'}
                className="min-h-[48px] px-2.5 sm:px-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition active:scale-[0.98] shrink-0"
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

          {/* RTL End: Theme Toggle + Active-State Segmented Mode Toggle + Single Settings + Universal ؟ Rescue */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="hud-theme-toggle"
              onClick={toggleLightDark}
              aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
              className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--gold)',
              }}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {renderUiModeSegmentedToggle(true)}

            <button
              type="button"
              data-testid="hud-settings-btn"
              onClick={onOpenSettings ?? onOpenModePopover}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              title={isArabic ? 'الإعدادات' : 'Settings'}
              className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Settings size={18} />
            </button>

            {onOpenRescue && (
              <RescueHelpButton
                onClick={onOpenRescue}
                isArabic={isArabic}
                className="!h-12 !min-h-[48px] !w-12 !min-w-[48px] !px-0"
              />
            )}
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
      <div className="min-h-[60px] py-1.5 max-w-[720px] lg:max-w-[1120px] mx-auto px-2 sm:px-5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        {/* 1. Unified Module Header: RTL Back + Title + + الأقسام switcher */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
          {onBack && (
            <button
              type="button"
              data-testid="hud-back-btn"
              onClick={onBack}
              aria-label={isArabic ? 'رجوع' : 'Back'}
              className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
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
              className="min-h-[48px] h-12 px-2.5 sm:px-3 rounded-2xl border flex items-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Plus size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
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
            className="min-h-[48px] h-12 px-2.5 rounded-2xl border flex items-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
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
            className="hidden sm:flex min-h-[48px] h-12 px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap min-w-0 truncate cursor-pointer transition active:scale-[0.98]"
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
            className="min-h-[48px] h-12 px-2.5 rounded-2xl border flex items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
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

        {/* 3. Right Controls: Theme Toggle + Segmented Mode Toggle + Single Settings + Universal ؟ Rescue */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="hud-theme-toggle"
            onClick={toggleLightDark}
            aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
            title={isArabic ? (isDark ? 'نهاري دافئ' : 'ليلي فاخر') : (isDark ? 'Warm Daylight' : 'Luxury Night')}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--gold)',
            }}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {renderUiModeSegmentedToggle(true)}

          <button
            type="button"
            data-testid="hud-settings-btn"
            onClick={onOpenSettings ?? onOpenModePopover}
            aria-label={isArabic ? 'الإعدادات' : 'Settings'}
            title={isArabic ? 'الإعدادات' : 'Settings'}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <Settings size={18} />
          </button>

          {onOpenRescue && (
            <RescueHelpButton
              onClick={onOpenRescue}
              isArabic={isArabic}
              className="!h-12 !min-h-[48px] !w-12 !min-w-[48px] !px-0"
            />
          )}
        </div>
      </div>
    </header>
  );
}
