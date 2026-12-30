// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ChevronDown, LayoutGrid, Settings } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import type { ProgressionState } from '../progression/types';
import { useEconomy } from '../features/gamification/economy';
import { BridgeCoinIcon } from '../features/gamification/store/BridgeCoinIcon';
import { WORKSPACE_META, type WorkspaceId } from './workspaceStore';
import { MODULE_META, type ModuleId } from './modules';
import { LanguageFlag } from '../components/LanguageFlag';
import { AnimatedCounter } from '../components/AnimatedCounter';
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
  activeModule?: ModuleId | null;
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
  onOpenManual?: () => void;
}

/**
 * Ultra-calm 4-control header optimized for 360px+ Android widths:
 * Sections, Language, compact Bridge Coin Store chip, and Settings.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  activeWorkspace = 'english',
  activeModule = null,
  onOpenLevelSwitcher,
  onOpenLanguageSelector,
  onOpenModePopover,
  onOpenHomeDoor,
  onOpenWorkspaceSwitcher,
  onOpenShop,
  onOpenSettings,
}: TopScoreboardBarProps) {
  const { economy } = useEconomy();

  const handleSwitchMode = onOpenWorkspaceSwitcher ?? onOpenHomeDoor;
  const targetMeta = TARGET_LANGUAGE_META[targetLang];
  const targetLangLabel = isArabic
    ? targetMeta?.nameAr || targetLang.toUpperCase()
    : targetMeta?.nameEn || targetLang.toUpperCase();

  const liveSectionShort = (() => {
    if (activeModule === 'languages') {
      return targetLangLabel;
    }
    if (activeModule) {
      const mod = MODULE_META[activeModule];
      return isArabic ? mod.ar : mod.en;
    }
    if (activeWorkspace !== 'english') {
      const ws = WORKSPACE_META[activeWorkspace];
      return isArabic ? ws.shortAr : ws.shortEn;
    }
    return targetLangLabel;
  })();

  return (
    <header
      data-testid="top-scoreboard-hud"
      className="tb-hud-bar sticky top-0 z-40 w-full border-b"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className="min-h-[58px] py-1.5 max-w-[720px] lg:max-w-[1120px] mx-auto px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Start: Sections + Language */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
          {handleSwitchMode && (
            <button
              type="button"
              data-testid="workspace-switcher-pill"
              onClick={() => {
                haptics.tap();
                handleSwitchMode();
              }}
              aria-label={isArabic ? `الأقسام — ${liveSectionShort}` : `Sections — ${liveSectionShort}`}
              className="min-h-[48px] min-w-[48px] h-12 px-2.5 sm:px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <LayoutGrid size={17} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="hidden min-[460px]:inline">{isArabic ? 'الأقسام' : 'Sections'}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="hud-language-btn"
            onClick={onOpenLanguageSelector ?? onOpenLevelSwitcher}
            aria-label={isArabic ? `تغيير اللغة (${targetLangLabel})` : `Change Language (${targetLangLabel})`}
            className="min-h-[48px] h-12 px-2.5 sm:px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs sm:text-sm font-black whitespace-nowrap min-w-0 max-w-full shrink cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              color: 'var(--ink)',
              borderColor: 'var(--border)',
            }}
          >
            <LanguageFlag code={targetLang} size={18} />
            <span className="min-w-0 max-w-[92px] sm:max-w-none truncate">{targetLangLabel}</span>
            <ChevronDown size={14} className="shrink-0" style={{ color: 'var(--ink-muted)' }} />
          </button>
        </div>

        {/* End: Quiet Coin Store Chip + Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenShop && (
            <button
              type="button"
              data-testid="hud-coins-pill"
              onClick={() => {
                haptics.tap();
                onOpenShop();
              }}
              aria-label={isArabic ? 'عملات الجسر والمتجر' : 'Bridge Coins & Store'}
              className="inline-flex min-h-[48px] min-w-[48px] h-12 px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--border)',
                color: 'var(--gold)',
              }}
            >
              <BridgeCoinIcon size={17} />
              <AnimatedCounter value={economy.coins} isArabic={isArabic} />
            </button>
          )}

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
