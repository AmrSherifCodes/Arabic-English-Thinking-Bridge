// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Home, Sparkles, Hand, X, HelpCircle } from 'lucide-react';
import { useUiMode } from '../utils/uiMode';
import { TrySomethingNewCard } from './TrySomethingNewCard';
import type { DiscoveryFeatureId } from '../utils/userPreferences';

export interface RescueHelpButtonProps {
  onClick: () => void;
  isArabic?: boolean;
  className?: string;
}

/**
 * Unmistakable universal "؟" Rescue button for top bars across all main screens.
 */
export const RescueHelpButton: React.FC<RescueHelpButtonProps> = ({
  onClick,
  isArabic = true,
  className = '',
}) => {
  return (
    <button
      type="button"
      data-testid="universal-rescue-btn"
      onClick={onClick}
      aria-label={isArabic ? 'مساعدة سريعة' : 'Quick Help'}
      title={isArabic ? 'مساعدة' : 'Help'}
      className={`min-h-[42px] min-w-[42px] h-[42px] px-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-black text-sm flex items-center justify-center gap-1 shrink-0 cursor-pointer active:scale-[0.98] transition ${className}`.trim()}
    >
      <span aria-hidden="true" className="text-base leading-none font-black">
        {isArabic ? '؟' : '?'}
      </span>
    </button>
  );
};

export interface RescueSheetModalProps {
  isOpen: boolean;
  isArabic?: boolean;
  onClose: () => void;
  onGoHomeDoor: () => void;
  onReplayOnboarding: () => void;
  onLaunchDiscoveryFeature?: (featureId: DiscoveryFeatureId) => void;
}

/**
 * Universal 3-button bottom sheet for all ages (kids, adults, elderly).
 * Zero jargon, 56px+ tactile buttons.
 */
export const RescueSheetModal: React.FC<RescueSheetModalProps> = ({
  isOpen,
  isArabic = true,
  onClose,
  onGoHomeDoor,
  onReplayOnboarding,
  onLaunchDiscoveryFeature,
}) => {
  const [uiMode, setUiMode] = useUiMode();
  const isSimple = uiMode === 'simple';

  if (!isOpen) return null;

  return (
    <div
      data-testid="rescue-sheet-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'مساعدة سريعة' : 'Quick Help'}
      className="fixed inset-0 z-[250] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#131C31] border border-slate-400/25 p-5 pb-safe space-y-3.5 shadow-2xl text-start"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              <HelpCircle size={22} />
            </div>
            <h2 className="text-lg font-black text-[#F8FAFC]">
              {isArabic ? 'مساعدة سريعة' : 'Quick Help'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="h-11 w-11 rounded-2xl bg-[#1B2742] text-slate-200 flex items-center justify-center cursor-pointer active:scale-[0.98] transition shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3 Big 56px+ Buttons */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            data-testid="rescue-go-home-btn"
            onClick={() => {
              onClose();
              onGoHomeDoor();
            }}
            className="w-full min-h-[58px] px-4 py-3 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/25 text-[#F8FAFC] font-bold text-base flex items-center gap-3 text-start cursor-pointer active:scale-[0.98] transition"
          >
            <Home size={22} className="text-emerald-400 shrink-0" />
            <span>
              {isArabic
                ? '🏠 ارجع للشاشة الرئيسية (اختار قسم تاني)'
                : '🏠 Go to Main Home (Pick another section)'}
            </span>
          </button>

          <button
            type="button"
            data-testid="rescue-toggle-simple-btn"
            onClick={() => {
              setUiMode(isSimple ? 'standard' : 'simple');
              onClose();
            }}
            className={`w-full min-h-[58px] px-4 py-3 rounded-2xl border font-bold text-base flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.98] transition ${
              isSimple
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                : 'bg-[#1B2742] hover:bg-[#233254] border-slate-400/25 text-[#F8FAFC]'
            }`}
          >
            <span className="flex items-center gap-3">
              <Sparkles size={22} className="text-emerald-300 shrink-0" />
              <span>
                {isArabic
                  ? isSimple
                    ? '✨ إيقاف الوضع البسيط (العودة للوضع العادي)'
                    : '✨ الوضع البسيط (خط أكبر وبدون زحمة)'
                  : isSimple
                    ? '✨ Switch to Standard Mode'
                    : '✨ Simple Mode (Bigger text, calmer UI)'}
              </span>
            </span>
          </button>

          <button
            type="button"
            data-testid="rescue-replay-intro-btn"
            onClick={() => {
              onClose();
              onReplayOnboarding();
            }}
            className="w-full min-h-[58px] px-4 py-3 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-amber-400/30 text-[#FEF3C7] font-bold text-base flex items-center gap-3 text-start cursor-pointer active:scale-[0.98] transition"
          >
            <Hand size={22} className="text-amber-300 shrink-0" />
            <span>{isArabic ? '👋 أعد الجولة السريعة' : '👋 Replay Quick Intro'}</span>
          </button>

          {onLaunchDiscoveryFeature && (
            <TrySomethingNewCard
              isArabic={isArabic}
              compact
              onLaunchFeature={(featureId) => {
                onClose();
                onLaunchDiscoveryFeature(featureId);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
