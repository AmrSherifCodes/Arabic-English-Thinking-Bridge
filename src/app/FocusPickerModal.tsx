// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  FlaskConical,
  GraduationCap,
  Languages,
  Lock,
  PenLine,
  ScrollText,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import {
  MODULE_META,
  MODULES_CUSTOMIZED_STORAGE_KEY,
  SELECTED_MODULES_EVENT,
  UNLOCK_SECONDARY_MODULES_EVENT,
  VISIBLE_MODULE_IDS,
  getDisplayedModuleIds,
  getModuleAccessState,
  type ModuleId,
} from './modules';
import { formatLocaleRatio } from '../utils/numerals';
import { workspaceToModuleId, type WorkspaceId } from './workspaceStore';
import { AmrGuide } from '../components/AmrGuide';
import { haptics } from '../utils/haptics';

const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  languages: Languages,
  literacy: GraduationCap,
  quran: BookOpen,
  hadith: ScrollText,
  nahw: PenLine,
  science: FlaskConical,
};

const MODULE_TINTS: Record<ModuleId, { bg: string; color: string }> = {
  languages: { bg: 'var(--accent-soft)', color: 'var(--accent)' },
  literacy: { bg: 'var(--gold-soft)', color: 'var(--gold)' },
  quran: { bg: 'var(--fever-soft)', color: 'var(--fever)' },
  hadith: { bg: 'var(--gold-soft)', color: 'var(--gold)' },
  nahw: { bg: 'var(--accent-soft)', color: 'var(--accent)' },
  science: { bg: 'var(--fever-soft)', color: 'var(--fever)' },
};

export interface FocusPickerModalProps {
  isOpen: boolean;
  isArabic: boolean;
  activeWorkspace: WorkspaceId;
  activeModule?: ModuleId | null;
  dismissible: boolean;
  onSelectWorkspace: (workspace: WorkspaceId) => void;
  onSelectModule?: (moduleId: ModuleId) => void;
  onLockedModuleTap?: (moduleId: ModuleId, progress: number, required: number) => void;
  onClose?: () => void;
  onOpenSettings?: () => void;
  onQuickTool?: (tool: 'dictionary' | 'exam') => void;
}

/**
 * Tailored "الأقسام" Switcher Modal showing ALL 6 core modules + quick practice tools.
 * Keeps Home as 1 calm focused track while giving 1-tap access to every section.
 */
export function FocusPickerModal({
  isOpen,
  isArabic,
  activeWorkspace,
  activeModule,
  dismissible,
  onSelectWorkspace,
  onSelectModule,
  onLockedModuleTap,
  onClose,
  onOpenSettings,
  onQuickTool,
}: FocusPickerModalProps) {
  const [, setSyncTick] = useState(0);

  useEffect(() => {
    const bump = () => setSyncTick((n) => n + 1);
    window.addEventListener(SELECTED_MODULES_EVENT, bump);
    window.addEventListener(UNLOCK_SECONDARY_MODULES_EVENT, bump);
    return () => {
      window.removeEventListener(SELECTED_MODULES_EVENT, bump);
      window.removeEventListener(UNLOCK_SECONDARY_MODULES_EVENT, bump);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !dismissible || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, dismissible, onClose]);

  if (!isOpen) return null;

  const currentModuleId: ModuleId = activeModule ?? workspaceToModuleId(activeWorkspace);

  const handlePickModule = (id: ModuleId) => {
    const access = getModuleAccessState(id);
    if (!access.unlocked) {
      haptics.gentleNudge();
      onLockedModuleTap?.(id, access.progress, access.required);
      return;
    }
    haptics.tap();
    if (onSelectModule) {
      onSelectModule(id);
      return;
    }
    if (id === 'quran' || id === 'hadith' || id === 'nahw') {
      onSelectWorkspace('quran');
    } else if (id === 'science') {
      onSelectWorkspace('science');
    } else if (id === 'literacy') {
      onSelectWorkspace('literacy');
    } else {
      onSelectWorkspace('english');
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-picker-title"
      data-testid="focus-picker-modal"
      className={`fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-5 ${isArabic ? 'font-arabic' : ''}`}
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      style={{ fontFamily: 'var(--font)', isolation: 'isolate' }}
    >
      <div
        aria-hidden="true"
        className="tb-modal-backdrop absolute inset-0 bg-black/68"
        onClick={() => {
          if (dismissible && onClose) onClose();
        }}
      />

      <div
        className="tb-android-sheet relative w-full sm:max-w-2xl max-h-[90dvh] min-h-0 overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-4 sm:p-6 shadow-xl space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="tb-sheet-handle sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 text-start">
            <AmrGuide mood="welcome" isArabic={isArabic} size={52} className="shrink-0" />
            <div className="min-w-0">
              <h2
                id="focus-picker-title"
                className="text-lg sm:text-xl font-black leading-tight break-words"
                style={{ color: 'var(--ink)' }}
              >
                {isArabic ? 'الأقسام الرئيسية' : 'Learning Sections'}
              </h2>
              <p className="text-xs font-medium leading-relaxed break-words" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'ركّز على اللغات والقرآن الآن، والتخصصات الإضافية تُفتح تلقائياً بعد المستوى 3.'
                  : 'Focus on Languages & Quran now — specialty tracks unlock after Level 3.'}
              </p>
            </div>
          </div>

          {dismissible && onClose && (
            <button
              type="button"
              data-testid="focus-picker-close"
              onClick={onClose}
              aria-label={isArabic ? 'رجوع' : 'Back'}
              className="min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {isArabic ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
              <span>{isArabic ? 'رجوع' : 'Back'}</span>
            </button>
          )}
        </div>

        {/* Tailored Active & Unlockable Modules */}
        {(() => {
          let isCustomized = false;
          try {
            isCustomized =
              typeof window !== 'undefined' &&
              window.localStorage?.getItem(MODULES_CUSTOMIZED_STORAGE_KEY) === 'true';
          } catch {
            isCustomized = false;
          }
          const displayedIds = isCustomized ? getDisplayedModuleIds() : VISIBLE_MODULE_IDS;
          return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 tb-ai-reveal">
          {displayedIds.map((id, idx) => {
            const meta = MODULE_META[id];
            const Icon = MODULE_ICONS[id];
            const tint = MODULE_TINTS[id];
            const access = getModuleAccessState(id);
            const isLocked = !access.unlocked;
            const isSelected = dismissible && !isLocked && currentModuleId === id;
            const isLastOdd = displayedIds.length % 2 === 1 && idx === displayedIds.length - 1;

            return (
              <button
                key={id}
                type="button"
                data-testid={`focus-card-${id}`}
                aria-pressed={isSelected}
                aria-disabled={isLocked || undefined}
                onClick={() => handlePickModule(id)}
                className={`relative p-3.5 min-h-[72px] rounded-2xl border-2 text-start flex items-center gap-3 cursor-pointer tb-pressable ${
                  isLastOdd ? 'sm:col-span-2' : ''
                }`}
                style={{
                  backgroundColor: isSelected
                    ? 'var(--accent-soft)'
                    : isLocked
                      ? 'var(--surface-2)'
                      : 'var(--surface)',
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                  borderStyle: isLocked ? 'dashed' : 'solid',
                  color: 'var(--ink)',
                  opacity: isLocked ? 0.85 : 1,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isLocked
                      ? 'var(--surface)'
                      : isSelected
                        ? 'var(--accent)'
                        : tint.bg,
                    color: isLocked
                      ? 'var(--ink-muted)'
                      : isSelected
                        ? 'var(--accent-ink)'
                        : tint.color,
                  }}
                >
                  {isLocked ? <Lock size={18} strokeWidth={2.2} /> : <Icon size={20} strokeWidth={2} />}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm font-black block leading-snug break-words" style={{ color: 'var(--ink)' }}>
                      {isArabic ? meta.ar : meta.en}
                    </span>
                    {isLocked && (
                      <span
                        data-testid={`focus-card-lock-badge-${id}`}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black border shrink-0 tabular-nums"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        <Lock size={10} />
                        <span>{formatLocaleRatio(access.progress, access.required, isArabic)}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium block leading-snug break-words" style={{ color: 'var(--ink-muted)' }}>
                    {isLocked
                      ? isArabic
                        ? `أكمل ${access.required} مستويات في اللغات للفتح (أو من الإعدادات المتقدمة)`
                        : `Complete ${access.required} Languages levels to unlock (or in Advanced Settings)`
                      : isArabic
                        ? meta.subAr
                        : meta.subEn}
                  </span>
                  {!isLocked && (
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold leading-tight"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--surface)'
                          : meta.offlineTone === 'full'
                            ? 'var(--accent-soft)'
                            : 'var(--gold-soft)',
                        color: meta.offlineTone === 'full' ? 'var(--accent)' : 'var(--gold)',
                      }}
                    >
                      {isArabic ? meta.offlineBadgeAr : meta.offlineBadgeEn}
                    </span>
                  )}
                </div>

                {isSelected && (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    aria-hidden="true"
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
          );
        })()}

        {onQuickTool && (
          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }} data-testid="explore-all-tools-hub">
            <h3 className="text-xs font-black px-0.5" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'أدوات سريعة (مجاني ١٠٠٪)' : 'Quick Practice Tools (100% Free)'}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'dictionary' as const, emoji: '📖', ar: 'القاموس الناطق', en: 'Dictionary' },
                  { id: 'exam' as const, emoji: '🧭', ar: 'تحديد المستوى', en: 'Level Check' },
                ] as const
              ).map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  data-testid={`explore-tool-${tool.id}`}
                  onClick={() => {
                    haptics.tap();
                    onClose?.();
                    onQuickTool(tool.id);
                  }}
                  className="min-h-[48px] px-3 py-2 rounded-2xl border flex items-center gap-2 text-start text-xs font-black cursor-pointer transition active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span aria-hidden="true" className="text-base shrink-0">{tool.emoji}</span>
                  <span className="truncate">{isArabic ? tool.ar : tool.en}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {dismissible && onOpenSettings && (
          <div className="pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              data-testid="focus-picker-settings"
              onClick={() => {
                onClose?.();
                onOpenSettings();
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl border flex items-center justify-center gap-2 text-sm font-bold cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Settings size={17} />
              <span>{isArabic ? 'الإعدادات' : 'Settings'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
