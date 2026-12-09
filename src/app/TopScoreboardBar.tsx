// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ChevronDown, Coins, LayoutGrid, Moon, Settings, Sun } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import { getActiveLevelLabel, type ProgressionState } from '../progression/types';
import { useEconomy } from '../features/gamification/economy';
import { useThemeStore } from '../features/gamification/themeStore';
import { WORKSPACE_META, type WorkspaceId } from './workspaceStore';
import { LivingFlame } from '../components/StreakExperience';
import { haptics } from '../utils/haptics';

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
  activeWorkspace?: WorkspaceId;
  onBack?: () => void;
  onOpenLevelSwitcher: () => void;
  onOpenLanguageSelector?: () => void;
  onOpenScoreboard: () => void;
  onOpenModePopover: () => void;
  onOpenHomeDoor?: () => void;
  onOpenWorkspaceSwitcher?: () => void;
  onOpenRescue?: () => void;
  onOpenShop?: () => void;
  onOpenSettings?: () => void;
}

/**
 * Clean single-row header optimized for 360px+ Android widths:
 * Workspace Switcher, prominent Change Language button, compact Level badge, Theme toggle, and Settings.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  progression,
  activeWorkspace = 'english',
  onOpenLevelSwitcher,
  onOpenLanguageSelector,
  onOpenScoreboard,
  onOpenModePopover,
  onOpenHomeDoor,
  onOpenWorkspaceSwitcher,
  onOpenShop,
  onOpenSettings,
}: TopScoreboardBarProps) {
  const { economy } = useEconomy();
  const { isDark, toggleLightDark } = useThemeStore();

  const activeLevelLabel = (() => {
    const raw = getActiveLevelLabel(progression);
    if (!isArabic) return raw;
    if (raw === 'Pre-A0' || raw === 'A0' || raw === 'A1') return 'المستوى ١';
    if (raw === 'A1+' || raw === 'A2') return 'المستوى ٢';
    if (raw === 'B1' || raw === 'B1+') return 'متوسط';
    if (raw === 'B2' || raw === 'C1' || raw === 'C1+') return 'متقدم';
    return 'المستوى ١';
  })();
  const handleSwitchMode = onOpenWorkspaceSwitcher ?? onOpenHomeDoor;
  const workspaceMeta = WORKSPACE_META[activeWorkspace];
  const targetMeta = TARGET_LANGUAGE_META[targetLang];
  const targetLangLabel = isArabic
    ? targetMeta?.nameAr || targetLang.toUpperCase()
    : targetMeta?.nameEn || targetLang.toUpperCase();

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
      <div className="min-h-[60px] py-1.5 max-w-[720px] lg:max-w-[1120px] mx-auto px-2 sm:px-5 flex items-center justify-between gap-1.5">
        {/* Start: Compact Switcher + Prominent Change Language + Minimal Level Badge */}
        <div className="flex items-center gap-1.5 min-w-0">
          {handleSwitchMode && (
            <button
              type="button"
              data-testid="workspace-switcher-pill"
              onClick={() => {
                haptics.tap();
                handleSwitchMode();
              }}
              aria-label={isArabic ? 'تغيير وضع التعلّم' : 'Switch Mode'}
              className="min-h-[48px] min-w-[48px] h-12 px-2.5 sm:px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <LayoutGrid size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="hidden sm:inline">{isArabic ? 'تغيير الوضع' : 'Switch Mode'}</span>
              <span
                className="hidden md:inline text-[11px] font-bold opacity-75"
                style={{ color: 'var(--ink-muted)' }}
              >
                · {isArabic ? workspaceMeta.shortAr : workspaceMeta.shortEn}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="hud-language-btn"
            onClick={onOpenLanguageSelector ?? onOpenLevelSwitcher}
            aria-label={isArabic ? 'تغيير اللغة' : 'Change Language'}
            className="min-h-[48px] h-12 px-3 sm:px-4 rounded-2xl border-2 inline-flex items-center gap-1.5 text-sm font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--ink)',
              borderColor: 'var(--accent)',
            }}
          >
            {!isArabic && (
              <span
                aria-hidden="true"
                dir="ltr"
                className="px-1.5 py-0.5 rounded-md text-[10px] font-black leading-none shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                {targetLang.toUpperCase()}
              </span>
            )}
            <span>{targetLangLabel}</span>
            <ChevronDown size={15} className="shrink-0" style={{ color: 'var(--accent)' }} />
          </button>

          <button
            type="button"
            data-testid="hud-level-pill"
            onClick={() => {
              haptics.tap();
              onOpenLevelSwitcher();
            }}
            aria-label={isArabic ? 'المستوى الحالي' : 'Current Level'}
            className="min-h-[48px] min-w-[48px] h-12 px-1 inline-flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
          >
            <span
              className="px-2 py-1 rounded-lg border text-[11px] font-black leading-none whitespace-nowrap"
              style={{
                backgroundColor: 'var(--surface)',
                color: 'var(--accent)',
                borderColor: 'var(--border)',
              }}
            >
              {activeLevelLabel}
            </span>
          </button>
        </div>

        {/* End: Living Streak + Coins (wider screens) + Theme Toggle + Settings */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="hud-streak-pill"
            onClick={() => {
              haptics.tap();
              onOpenScoreboard();
            }}
            aria-label={isArabic ? `السلسلة اليومية: ${progression.streak || 0}` : `Daily streak: ${progression.streak || 0}`}
            className="hidden min-[400px]:inline-flex min-h-[48px] h-12 px-2 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <LivingFlame active={(progression.streak || 0) > 0} size={18} />
            <span className="tabular-nums">{progression.streak || 0}</span>
          </button>

          {onOpenShop && (
            <button
              type="button"
              data-testid="hud-coins-pill"
              onClick={() => {
                haptics.tap();
                onOpenShop();
              }}
              aria-label={isArabic ? 'عملات الجسر والمتجر' : 'Bridge Coins & Store'}
              className="hidden min-[480px]:inline-flex min-h-[48px] h-12 px-2 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--gold)',
              }}
            >
              <Coins size={15} aria-hidden="true" className="shrink-0" />
              <span className="tabular-nums">{economy.coins}</span>
              <span className="hidden md:inline text-[10px] font-bold">{isArabic ? 'عملة' : 'coins'}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="hud-theme-toggle"
            onClick={() => {
              haptics.tap();
              toggleLightDark();
            }}
            aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
            title={isArabic ? (isDark ? 'نهاري دافئ' : 'ليلي فاخر') : (isDark ? 'Warm Daylight' : 'Luxury Night')}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--gold)',
            }}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            data-testid="hud-settings-btn"
            onClick={() => {
              haptics.tap();
              (onOpenSettings ?? onOpenModePopover)();
            }}
            aria-label={isArabic ? 'الإعدادات' : 'Settings'}
            title={isArabic ? 'الإعدادات' : 'Settings'}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
