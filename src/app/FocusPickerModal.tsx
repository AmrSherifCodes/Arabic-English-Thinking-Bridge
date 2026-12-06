// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect } from 'react';
import {
  BookOpen,
  Check,
  FlaskConical,
  GraduationCap,
  Languages,
  Settings,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  WORKSPACE_IDS,
  WORKSPACE_META,
  type WorkspaceId,
} from './workspaceStore';
import { haptics } from '../utils/haptics';

const WORKSPACE_ICONS: Record<WorkspaceId, LucideIcon> = {
  english: Languages,
  quran: BookOpen,
  science: FlaskConical,
  literacy: GraduationCap,
};

export interface FocusPickerModalProps {
  isOpen: boolean;
  isArabic: boolean;
  activeWorkspace: WorkspaceId;
  dismissible: boolean;
  onSelectWorkspace: (workspace: WorkspaceId) => void;
  onClose?: () => void;
  onOpenSettings?: () => void;
}

/**
 * Calm 1-step Focus Picker & Workspace Switcher modal.
 * 4 clean cards so learners stay focused inside one workspace at a time.
 */
export function FocusPickerModal({
  isOpen,
  isArabic,
  activeWorkspace,
  dismissible,
  onSelectWorkspace,
  onClose,
  onOpenSettings,
}: FocusPickerModalProps) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-picker-title"
      data-testid="focus-picker-modal"
      className={`fixed inset-0 z-[180] flex items-end sm:items-center justify-center sm:p-5 ${isArabic ? 'font-arabic' : ''}`}
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      style={{ fontFamily: 'var(--font)' }}
    >
      <div
        aria-hidden="true"
        className="tb-modal-backdrop absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={() => {
          if (dismissible && onClose) onClose();
        }}
      />

      <div
        className="tb-android-sheet relative w-full sm:max-w-xl max-h-[90dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 sm:p-7 shadow-2xl space-y-5"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 text-start">
            <h2
              id="focus-picker-title"
              className="text-xl sm:text-2xl font-black leading-tight"
              style={{ color: 'var(--ink)' }}
            >
              {dismissible
                ? isArabic
                  ? 'اختر وضع التعلّم'
                  : 'Switch Learning Mode'
                : isArabic
                  ? 'مرحباً في جسر التفكير'
                  : 'Welcome to Thinking Bridge'}
            </h2>
            <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'اختر مساراً واحداً للتركيز الآن — ويمكنك التبديل في أي وقت.'
                : 'Choose one calm workspace to focus on — you can switch anytime.'}
            </p>
          </div>

          {dismissible && onClose && (
            <button
              type="button"
              data-testid="focus-picker-close"
              onClick={onClose}
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink-muted)',
              }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {WORKSPACE_IDS.map((id) => {
            const meta = WORKSPACE_META[id];
            const Icon = WORKSPACE_ICONS[id];
            const isSelected = dismissible && activeWorkspace === id;

            return (
              <button
                key={id}
                type="button"
                data-testid={`focus-card-${id}`}
                aria-pressed={isSelected}
                onClick={() => {
                  haptics.tap();
                  onSelectWorkspace(id);
                }}
                className="relative min-h-[104px] p-5 rounded-3xl border-2 text-start flex flex-col justify-between gap-3 cursor-pointer tb-pressable focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                style={{
                  backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent)' : 'var(--bg)',
                      color: isSelected ? 'var(--accent-ink)' : 'var(--accent)',
                    }}
                  >
                    <Icon size={22} strokeWidth={1.85} />
                  </div>
                  {isSelected && (
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                      aria-hidden="true"
                    >
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                </div>

                <div className="space-y-1 min-w-0">
                  <span className="text-base font-black block leading-snug break-words" style={{ color: 'var(--ink)' }}>
                    {isArabic ? meta.titleAr : meta.titleEn}
                  </span>
                  <span className="text-xs font-medium block leading-relaxed break-words" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? meta.descAr : meta.descEn}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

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
}
