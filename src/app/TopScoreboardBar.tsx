// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState } from 'react';
import { ChevronDown, HelpCircle, LayoutGrid, Settings } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';
import type { ProgressionState } from '../progression/types';
import { getUnifiedXpStats } from '../progression/xpSelector';
import { COGNITIVE_PATH_UPDATED_EVENT } from '../features/languages/engine/cognitiveEngine';
import { useEconomy } from '../features/gamification/economy';
import { BridgeCoinIcon } from '../features/gamification/store/BridgeCoinIcon';
import { WORKSPACE_META, type WorkspaceId } from './workspaceStore';
import { MODULE_META, type ModuleId } from './modules';
import { LivingFlame } from '../components/StreakExperience';
import { LanguageFlag } from '../components/LanguageFlag';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { formatLocaleDigits } from '../utils/numerals';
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
 * Clean single-row header optimized for 360px+ Android widths:
 * Live Workspace Switcher, inline SVG Language button, unified Level badge,
 * Arabic User Manual button, Streak/Coins, and Settings.
 */
export function TopScoreboardBar({
  isArabic,
  targetLang,
  progression,
  activeWorkspace = 'english',
  activeModule = null,
  onOpenLevelSwitcher,
  onOpenLanguageSelector,
  onOpenScoreboard,
  onOpenModePopover,
  onOpenHomeDoor,
  onOpenWorkspaceSwitcher,
  onOpenShop,
  onOpenSettings,
  onOpenManual,
}: TopScoreboardBarProps) {
  const { economy } = useEconomy();
  const [, setCogTick] = useState(0);

  useEffect(() => {
    const sync = () => setCogTick((t) => t + 1);
    window.addEventListener(COGNITIVE_PATH_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COGNITIVE_PATH_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const xpStats = getUnifiedXpStats(progression, targetLang);

  const activeLevelLabel = isArabic
    ? xpStats.arabicLevelLabel
    : xpStats.englishLevelLabel;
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
      className="tb-hud-bar sticky top-0 z-40 w-full border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className="min-h-[60px] py-1.5 max-w-[720px] lg:max-w-[1120px] mx-auto px-2 sm:px-5 flex items-center justify-between gap-1 sm:gap-1.5">
        {/* Start: Live Workspace Switcher + Inline SVG Language Button + Minimal Level Badge */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1 overflow-hidden">
          {handleSwitchMode && (
            <button
              type="button"
              data-testid="workspace-switcher-pill"
              onClick={() => {
                haptics.tap();
                handleSwitchMode();
              }}
              aria-label={isArabic ? `الأقسام — ${liveSectionShort}` : `Sections — ${liveSectionShort}`}
              className="min-h-[48px] min-w-[48px] h-12 px-2 sm:px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <LayoutGrid size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="hidden min-[500px]:inline">{isArabic ? 'الأقسام' : 'Sections'}</span>
              <span
                data-testid="workspace-switcher-live-label"
                className="hidden sm:inline text-[11px] font-bold opacity-80"
                style={{ color: 'var(--ink-muted)' }}
              >
                · {liveSectionShort}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="hud-language-btn"
            onClick={onOpenLanguageSelector ?? onOpenLevelSwitcher}
            aria-label={isArabic ? `تغيير اللغة (${targetLangLabel})` : `Change Language (${targetLangLabel})`}
            className="min-h-[48px] h-12 px-2 sm:px-3.5 rounded-2xl border-2 inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-black whitespace-nowrap min-w-0 max-w-full shrink cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--ink)',
              borderColor: 'var(--accent)',
            }}
          >
            <LanguageFlag code={targetLang} size={18} />
            <span className="min-w-0 max-w-[68px] min-[400px]:max-w-[90px] sm:max-w-none truncate">{targetLangLabel}</span>
            <ChevronDown size={14} className="shrink-0" style={{ color: 'var(--accent)' }} />
          </button>

          <button
            type="button"
            data-testid="hud-level-pill"
            onClick={() => {
              haptics.tap();
              onOpenLevelSwitcher();
            }}
            aria-label={isArabic ? `المستوى الحالي: ${activeLevelLabel}` : `Current Level: ${activeLevelLabel}`}
            className="hidden min-[400px]:inline-flex min-h-[48px] min-w-0 h-12 px-0.5 sm:px-1 items-center justify-center shrink cursor-pointer tb-pressable"
          >
            <span
              className="px-2 py-1 rounded-lg border text-[11px] font-black leading-none whitespace-nowrap truncate max-w-[88px] sm:max-w-none"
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

        {/* End: Living Streak + Coins + Arabic Manual + Settings */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="hud-streak-pill"
            onClick={() => {
              haptics.tap();
              onOpenScoreboard();
            }}
            aria-label={isArabic ? `السلسلة اليومية: ${progression.streak || 0}` : `Daily streak: ${progression.streak || 0}`}
            className="hidden min-[420px]:inline-flex min-h-[48px] min-w-[48px] h-12 px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <LivingFlame active={(progression.streak || 0) > 0} size={18} />
            <span className="tabular-nums">{formatLocaleDigits(progression.streak || 0, isArabic)}</span>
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
              className="inline-flex min-h-[48px] min-w-[48px] h-12 px-2.5 rounded-2xl border items-center justify-center gap-1 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--gold)',
              }}
            >
              <BridgeCoinIcon size={18} />
              <AnimatedCounter value={economy.coins} isArabic={isArabic} />
              <span className="hidden md:inline text-[10px] font-bold">{isArabic ? 'عملة' : 'coins'}</span>
            </button>
          )}

          {onOpenManual && (
            <button
              type="button"
              data-testid="hud-manual-btn"
              onClick={() => {
                haptics.tap();
                onOpenManual();
              }}
              aria-label={isArabic ? 'دليل الاستخدام' : 'User Guide'}
              title={isArabic ? 'دليل الاستخدام' : 'User Guide'}
              className="min-h-[48px] min-w-[48px] h-12 w-12 lg:w-auto lg:px-2.5 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <HelpCircle size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="hidden lg:inline whitespace-nowrap">
                {isArabic ? 'دليل الاستخدام' : 'Guide'}
              </span>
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
