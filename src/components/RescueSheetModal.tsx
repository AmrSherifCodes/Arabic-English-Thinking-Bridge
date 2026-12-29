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
      className={`min-h-[48px] min-w-[48px] h-12 px-2.5 rounded-2xl border font-black text-sm flex items-center justify-center gap-1 shrink-0 cursor-pointer active:scale-[0.98] transition ${className}`.trim()}
      style={{
        backgroundColor: 'var(--gold-soft)',
        borderColor: 'var(--gold)',
        color: 'var(--gold)',
      }}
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
  onOpenV14Walkthrough?: () => void;
  onOpenAcademicSyllabus?: () => void;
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
  onOpenV14Walkthrough,
  onOpenAcademicSyllabus,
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
      className="fixed inset-0 z-[250] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="tb-android-sheet w-full sm:max-w-md max-h-[88dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 pb-safe space-y-3.5 shadow-2xl text-start"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}>
              <HelpCircle size={22} />
            </div>
            <h2 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'مساعدة سريعة' : 'Quick Help'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-[0.98] transition shrink-0"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink)' }}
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
            className="w-full min-h-[58px] px-4 py-3 rounded-2xl border font-bold text-base flex items-center gap-3 text-start cursor-pointer active:scale-[0.98] transition"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <Home size={22} style={{ color: 'var(--accent)' }} className="shrink-0" />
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
            className="w-full min-h-[58px] px-4 py-3 rounded-2xl border font-bold text-base flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.98] transition"
            style={
              isSimple
                ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
            }
          >
            <span className="flex items-center gap-3">
              <Sparkles size={22} style={{ color: 'var(--accent)' }} className="shrink-0" />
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
              if (onOpenV14Walkthrough) onOpenV14Walkthrough();
              else onReplayOnboarding();
            }}
            className="w-full min-h-[58px] px-4 py-3 rounded-2xl border font-bold text-base flex items-center gap-3 text-start cursor-pointer active:scale-[0.98] transition"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <Hand size={22} style={{ color: 'var(--gold)' }} className="shrink-0" />
            <span>{isArabic ? '👋 مساعدة / كيف تستخدم التطبيق' : '👋 Help / How to Use App'}</span>
          </button>

          {onOpenAcademicSyllabus && (
            <button
              type="button"
              data-testid="rescue-syllabus-btn"
              onClick={() => {
                onClose();
                onOpenAcademicSyllabus();
              }}
              className="w-full min-h-[54px] px-4 py-3 rounded-2xl border font-bold text-sm flex items-center gap-3 text-start cursor-pointer active:scale-[0.98] transition"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span aria-hidden="true" className="text-lg">🏛️</span>
              <span>{isArabic ? 'المنهج والاعتماد الأكاديمي' : 'Academic Syllabus & Methodology'}</span>
            </button>
          )}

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
