// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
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
  WORKSPACE_META,
  type WorkspaceId,
} from './workspaceStore';
import { haptics } from '../utils/haptics';

type SecondaryWorkspaceId = Exclude<WorkspaceId, 'english'>;

const SECONDARY_WORKSPACES: readonly SecondaryWorkspaceId[] = [
  'quran',
  'science',
  'literacy',
];

const SECONDARY_ICONS: Record<SecondaryWorkspaceId, LucideIcon> = {
  quran: BookOpen,
  science: FlaskConical,
  literacy: GraduationCap,
};

const SECONDARY_TINTS: Record<
  SecondaryWorkspaceId,
  { bg: string; border: string; color: string }
> = {
  quran: {
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.30)',
    color: '#F59E0B',
  },
  science: {
    bg: 'rgba(14, 165, 233, 0.14)',
    border: 'rgba(14, 165, 233, 0.30)',
    color: '#0EA5E9',
  },
  literacy: {
    bg: 'rgba(168, 85, 247, 0.14)',
    border: 'rgba(168, 85, 247, 0.30)',
    color: '#A855F7',
  },
};

export interface FocusPickerModalProps {
  isOpen: boolean;
  isArabic: boolean;
  activeWorkspace: WorkspaceId;
  dismissible: boolean;
  onSelectWorkspace: (workspace: WorkspaceId) => void;
  onClose?: () => void;
  onOpenSettings?: () => void;
  onQuickTool?: (tool: 'name-forge' | 'dictionary' | 'word-bank' | 'bubble-arcade' | 'lightning-blitz' | 'live-translator' | 'story' | 'exam') => void;
}

/**
 * Calm 1-step Focus Picker & Workspace Switcher modal.
 * Features the primary English & Languages track on top with 3 compact secondary tracks underneath.
 */
export function FocusPickerModal({
  isOpen,
  isArabic,
  activeWorkspace,
  dismissible,
  onSelectWorkspace,
  onClose,
  onOpenSettings,
  onQuickTool,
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

  const heroMeta = WORKSPACE_META.english;
  const isHeroSelected = dismissible && activeWorkspace === 'english';
  const StartArrow = isArabic ? ArrowLeft : ArrowRight;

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
        className="tb-modal-backdrop absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={() => {
          if (dismissible && onClose) onClose();
        }}
      />

      <div
        className="tb-android-sheet relative w-full sm:max-w-2xl max-h-[90dvh] min-h-0 overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 sm:p-7 shadow-2xl space-y-5"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="tb-sheet-handle sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 text-start min-w-0">
            <h2
              id="focus-picker-title"
              className="text-xl sm:text-2xl font-black leading-tight break-words"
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
            <p className="text-xs sm:text-sm font-medium leading-relaxed break-words" style={{ color: 'var(--ink-muted)' }}>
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

        <button
          type="button"
          data-testid="focus-card-english"
          aria-pressed={isHeroSelected}
          onClick={() => {
            haptics.tap();
            onSelectWorkspace('english');
          }}
          className="group relative w-full p-5 sm:p-6 rounded-3xl border-2 text-start flex flex-col gap-4 cursor-pointer tb-pressable focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          style={{
            background: isHeroSelected
              ? 'var(--accent-soft)'
              : 'linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(16, 185, 129, 0.03) 65%), var(--surface)',
            borderColor: isHeroSelected ? 'var(--accent)' : 'rgba(16, 185, 129, 0.42)',
            boxShadow: '0 12px 32px -18px rgba(16, 185, 129, 0.45)',
            color: 'var(--ink)',
          }}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: isHeroSelected ? 'var(--accent)' : 'rgba(16, 185, 129, 0.15)',
                  borderColor: isHeroSelected ? 'var(--accent)' : 'rgba(16, 185, 129, 0.30)',
                  color: isHeroSelected ? 'var(--accent-ink)' : 'var(--accent)',
                }}
              >
                <Languages size={24} strokeWidth={1.9} />
              </div>

              <span
                className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-extrabold border whitespace-nowrap"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.14)',
                  borderColor: 'rgba(16, 185, 129, 0.32)',
                  color: 'var(--accent)',
                }}
              >
                {isArabic ? 'المسار الأساسي' : 'Primary Track'}
              </span>
            </div>

            {isHeroSelected && (
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                aria-hidden="true"
              >
                <Check size={14} strokeWidth={3} />
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-3 w-full">
            <div className="space-y-1 min-w-0 flex-1">
              <span className="text-lg sm:text-xl font-black block leading-snug break-words" style={{ color: 'var(--ink)' }}>
                {isArabic ? heroMeta.titleAr : heroMeta.titleEn}
              </span>
              <span className="text-xs sm:text-sm font-medium block leading-relaxed break-words" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? heroMeta.descAr : heroMeta.descEn}
              </span>
            </div>

            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
              aria-hidden="true"
            >
              <StartArrow
                size={18}
                strokeWidth={2.4}
                className={`transition-transform duration-150 ease-out ${
                  isArabic
                    ? '[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5'
                    : '[@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5'
                }`}
              />
            </span>
          </div>
        </button>

        <div className="space-y-2.5">
          <p className="text-xs font-bold px-0.5" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'مسارات إضافية' : 'More Tracks'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SECONDARY_WORKSPACES.map((id) => {
              const meta = WORKSPACE_META[id];
              const Icon = SECONDARY_ICONS[id];
              const tint = SECONDARY_TINTS[id];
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
                  className="relative p-4 min-h-[76px] sm:min-h-[148px] rounded-2xl border-2 text-start flex items-center sm:flex-col sm:items-start sm:justify-between gap-3.5 sm:gap-3 cursor-pointer tb-pressable focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent)' : tint.bg,
                      borderColor: isSelected ? 'var(--accent)' : tint.border,
                      color: isSelected ? 'var(--accent-ink)' : tint.color,
                    }}
                  >
                    <Icon size={20} strokeWidth={1.9} />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1 sm:w-full">
                    <span className="text-sm sm:text-base font-black block leading-snug break-words" style={{ color: 'var(--ink)' }}>
                      {isArabic ? meta.titleAr : meta.titleEn}
                    </span>
                    <span className="text-xs font-medium block leading-relaxed break-words" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? meta.descAr : meta.descEn}
                    </span>
                  </div>

                  {isSelected && (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 sm:absolute sm:top-4 sm:end-4"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                      aria-hidden="true"
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {onQuickTool && (
          <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }} data-testid="explore-all-tools-hub">
            <h3 className="text-xs font-black px-0.5" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? '✨ كل أدوات التعلّم السريعة (مجاني ١٠٠٪)' : '✨ All Learning Tools (100% Free)'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'name-forge' as const, emoji: '✨', ar: 'مصنع الاسم', en: 'Name Forge' },
                  { id: 'dictionary' as const, emoji: '📖', ar: 'القاموس الناطق', en: 'Talking Dictionary' },
                  { id: 'word-bank' as const, emoji: '🔖', ar: 'بنك الكلمات', en: 'Word Bank' },
                  { id: 'bubble-arcade' as const, emoji: '🫧', ar: 'فقاعات الكلمات', en: 'Bubble Arcade' },
                  { id: 'lightning-blitz' as const, emoji: '⚡', ar: 'تحدي 60 ثانية', en: '60s Blitz' },
                  { id: 'live-translator' as const, emoji: '🎙️', ar: 'مترجم السفر', en: 'Live Translator' },
                  { id: 'story' as const, emoji: '✈️', ar: 'القصة التفاعلية', en: 'Interactive Story' },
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
