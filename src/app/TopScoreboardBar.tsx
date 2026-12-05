// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { LayoutGrid, Moon, Settings, Sun } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import { getActiveLevelLabel, type ProgressionState } from '../progression/types';
import { useEconomy } from '../features/gamification/economy';
import { useThemeStore } from '../features/gamification/themeStore';
import { WORKSPACE_META, type WorkspaceId } from './workspaceStore';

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
  onOpenScoreboard: () => void;
  onOpenModePopover: () => void;
  onOpenHomeDoor?: () => void;
  onOpenWorkspaceSwitcher?: () => void;
  onOpenRescue?: () => void;
  onOpenShop?: () => void;
  onOpenSettings?: () => void;
}

/**
 * Calm, decluttered single-row top header:
 * Workspace Switcher pill ("Switch Mode"), active Level pill, Coins, Theme toggle, and Settings.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  progression,
  activeWorkspace = 'english',
  onOpenLevelSwitcher,
  onOpenModePopover,
  onOpenHomeDoor,
  onOpenWorkspaceSwitcher,
  onOpenShop,
  onOpenSettings,
}: TopScoreboardBarProps) {
  const { economy } = useEconomy();
  const { isDark, toggleLightDark } = useThemeStore();

  const activeLevelLabel = getActiveLevelLabel(progression);
  const handleSwitchMode = onOpenWorkspaceSwitcher ?? onOpenHomeDoor;
  const workspaceMeta = WORKSPACE_META[activeWorkspace];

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
      <div className="min-h-[60px] py-2 max-w-[720px] lg:max-w-[1120px] mx-auto px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Start: Compact Workspace Switcher Pill + Active Level Pill */}
        <div className="flex items-center gap-2 min-w-0">
          {handleSwitchMode && (
            <button
              type="button"
              data-testid="workspace-switcher-pill"
              onClick={handleSwitchMode}
              aria-label={isArabic ? 'تغيير وضع التعلّم' : 'Switch Mode'}
              className="min-h-[48px] h-12 px-3 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <LayoutGrid size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span>{isArabic ? 'تغيير الوضع' : 'Switch Mode'}</span>
              <span
                className="hidden sm:inline text-[11px] font-bold opacity-75"
                style={{ color: 'var(--ink-muted)' }}
              >
                · {isArabic ? workspaceMeta.shortAr : workspaceMeta.shortEn}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="hud-level-pill"
            onClick={onOpenLevelSwitcher}
            aria-label={isArabic ? 'تبديل اللغة والمستوى' : 'Switch Language & Level'}
            className="min-h-[48px] h-12 px-2.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              color: 'var(--ink)',
              borderColor: 'var(--accent)',
            }}
          >
            <span aria-hidden="true" className="text-sm leading-none">
              {TARGET_LANGUAGE_META[targetLang]?.flag || '🇬🇧'}
            </span>
            <span style={{ color: 'var(--accent)' }}>{activeLevelLabel}</span>
          </button>
        </div>

        {/* End: Compact Coins + Theme Toggle + Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="hud-coins-pill"
            onClick={onOpenShop}
            aria-label={isArabic ? 'عملات الجسر والمتجر' : 'Bridge Coins & Store'}
            className="min-h-[48px] h-12 px-2.5 rounded-2xl border inline-flex items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--gold)',
            }}
          >
            <span aria-hidden="true">🪙</span>
            <span className="tabular-nums">{economy.coins}</span>
          </button>

          <button
            type="button"
            data-testid="hud-theme-toggle"
            onClick={toggleLightDark}
            aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
            title={isArabic ? (isDark ? 'نهاري دافئ' : 'ليلي فاخر') : (isDark ? 'Warm Daylight' : 'Luxury Night')}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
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
            onClick={onOpenSettings ?? onOpenModePopover}
            aria-label={isArabic ? 'الإعدادات' : 'Settings'}
            title={isArabic ? 'الإعدادات' : 'Settings'}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center shrink-0 cursor-pointer transition active:scale-[0.98]"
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
