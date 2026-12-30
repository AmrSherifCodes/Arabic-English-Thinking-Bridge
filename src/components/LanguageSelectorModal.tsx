import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, Globe } from 'lucide-react';
import { SourceLanguage, TargetLanguage } from '../types';
import { SOURCE_LANGUAGES, TARGET_LANGUAGE_META } from '../data/languages';
import { LanguageFlag } from './LanguageFlag';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSource: SourceLanguage;
  currentTarget: TargetLanguage;
  onSelectPair: (source: SourceLanguage, target: TargetLanguage) => void;
  onToast?: (msg: string) => void;
  onOpenSupporterGate?: () => void;
  isArabic?: boolean;
}

const CANONICAL_SOURCE_OPTIONS: SourceLanguage[] = ['ar', 'en'];

// Official Release: 6 Full Egypt Languages (A0 -> C1)
const FULL_AR_TARGETS: TargetLanguage[] = ['en', 'fr', 'de', 'it', 'es', 'tr'];
const FULL_EN_TARGETS: TargetLanguage[] = ['ar', 'fr', 'de', 'it', 'es', 'tr'];

export function LanguageSelectorModal({
  isOpen,
  onClose,
  currentSource,
  currentTarget,
  onSelectPair,
  onToast,
  isArabic = true,
}: LanguageSelectorModalProps) {
  const [selectedSource, setSelectedSource] = useState<SourceLanguage>(currentSource);
  const [selectedTarget, setSelectedTarget] = useState<TargetLanguage>(currentTarget);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedSource(currentSource);
    setSelectedTarget(currentTarget);
  }, [isOpen, currentSource, currentTarget]);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isSourceArabic = selectedSource === 'arz' || selectedSource === 'ar' || String(selectedSource).startsWith('ar');

  const filterTarget = (code: TargetLanguage) => {
    if (!TARGET_LANGUAGE_META[code]) return false;
    if (isSourceArabic && (code === 'ar' || (code as string) === 'arz')) return false;
    if (selectedSource === 'en' && code === 'en') return false;
    return true;
  };

  const fullTargets: TargetLanguage[] = (isSourceArabic ? FULL_AR_TARGETS : FULL_EN_TARGETS).filter(filterTarget);

  const handleApply = (overrideTarget?: TargetLanguage) => {
    const finalTarget = overrideTarget ?? selectedTarget;
    onSelectPair(selectedSource, finalTarget);
    onClose();
    const targetMeta = TARGET_LANGUAGE_META[finalTarget];
    onToast?.(
      isSourceArabic
        ? `تم تفعيل مسار: ${targetMeta?.nameAr || finalTarget}`
        : `Activated track: ${targetMeta?.nameEn || finalTarget}`
    );
  };

  const modalContent = (
    <div
      data-testid="language-selector-modal"
      className="tb-modal-backdrop fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-5 sm:pt-safe sm:pb-safe bg-black/68"
      dir={isArabic ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      style={{ isolation: 'isolate' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="tb-android-sheet relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl md:max-w-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        {/* Header */}
        <div
          className="shrink-0 flex items-center justify-between border-b px-5 py-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="p-2.5 rounded-2xl border shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                borderColor: 'var(--border)',
              }}
            >
              <Globe className="w-5 h-5" />
            </span>
            <div className="text-start min-w-0">
              <h2 id="lang-modal-title" className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'اختار اللغة اللي عايز تتعلمها' : 'Choose the language you want to learn'}
              </h2>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? (
                  <>
                    ٦ لغات كاملة من الصفر حتى الاحتراف{' '}
                    <bdi dir="ltr" className="inline-block" style={{ unicodeBidi: 'isolate' }}>
                      (A0 → C1)
                    </bdi>{' '}
                    — مجاناً ١٠٠٪ وبدون إنترنت.
                  </>
                ) : (
                  <>
                    6 full{' '}
                    <bdi dir="ltr" className="inline-block" style={{ unicodeBidi: 'isolate' }}>
                      A0 → C1
                    </bdi>{' '}
                    tracks — 100% free &amp; offline.
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="language-selector-close"
            onClick={onClose}
            className="min-h-[48px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-2xl border text-xs font-black shrink-0 cursor-pointer transition-transform duration-150 ease-out active:scale-[0.97]"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            aria-label={isArabic ? 'رجوع' : 'Back'}
          >
            {isArabic ? <ArrowRight className="w-4 h-4" aria-hidden="true" /> : <ArrowLeft className="w-4 h-4" aria-hidden="true" />}
            <span>{isArabic ? 'رجوع' : 'Back'}</span>
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-4 sm:p-5 space-y-4">
          {/* Quick Native Language Switcher + 1-Tap English -> Arabic */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'لغتك الأم:' : 'Your native language:'}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {CANONICAL_SOURCE_OPTIONS.map((langKey) => {
                const meta = SOURCE_LANGUAGES[langKey];
                if (!meta) return null;
                const isSelected = langKey === 'ar' ? isSourceArabic : selectedSource === langKey;
                return (
                  <button
                    key={langKey}
                    type="button"
                    data-testid={`lang-source-${langKey}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedSource(langKey);
                      const nextDefault: TargetLanguage = langKey === 'en' ? 'ar' : 'en';
                      setSelectedTarget(nextDefault);
                    }}
                    className="min-h-[48px] px-3.5 py-2 rounded-2xl border inline-flex items-center gap-2 text-xs font-black transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97] cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                      color: 'var(--ink)',
                    }}
                  >
                    <LanguageFlag code={langKey} size={20} />
                    <span>{langKey === 'ar' ? (isArabic ? 'العربية' : 'Arabic') : 'English'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tb-ai-reveal" data-testid="lang-flagship-row">
            {fullTargets.map((code) => {
              const meta = TARGET_LANGUAGE_META[code];
              const isSelected = selectedTarget === code;
              const primaryLabel = isSourceArabic ? meta.nameAr : meta.nameEn;
              const secondaryLabel =
                meta.nameNative === meta.nameEn
                  ? meta.nameEn
                  : `${meta.nameNative} (${meta.nameEn})`;

              return (
                <button
                  key={code}
                  type="button"
                  data-testid={`lang-target-${code}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTarget(code)}
                  onDoubleClick={() => handleApply(code)}
                  className="min-h-[96px] flex flex-col items-start p-3.5 rounded-2xl border-2 text-start transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97] tb-pressable cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <div className="flex items-center justify-between w-full mb-1.5 gap-2">
                    <LanguageFlag code={code} size={24} />
                    {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />}
                  </div>
                  <span className="font-black text-sm sm:text-base block w-full break-words" style={{ color: 'var(--ink)' }}>
                    {primaryLabel}
                  </span>
                  <span className="text-[11px] font-medium block w-full mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                    {secondaryLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Footer Action */}
        <div
          className="shrink-0 border-t px-4 py-3.5 space-y-2.5"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-black px-1" style={{ color: 'var(--ink)' }}>
            <div className="flex items-center gap-1.5 min-w-0">
              <LanguageFlag code={selectedSource} size={16} />
              <span>{isSourceArabic ? (isArabic ? 'العربية' : 'Arabic') : 'English'}</span>
              <ArrowRight size={14} className={`shrink-0 ${isArabic ? 'rotate-180' : ''}`} style={{ color: 'var(--accent)' }} />
              <span className="inline-flex items-center gap-1.5 truncate" style={{ color: 'var(--accent)' }}>
                <LanguageFlag code={selectedTarget} size={16} />
                {isSourceArabic ? TARGET_LANGUAGE_META[selectedTarget]?.nameAr : TARGET_LANGUAGE_META[selectedTarget]?.nameEn}
              </span>
            </div>
            <bdi
              className="text-[11px] font-bold shrink-0 inline-block"
              style={{ color: 'var(--ink-muted)', unicodeBidi: 'isolate' }}
              dir="ltr"
            >
              A0 → C1
            </bdi>
          </div>

          <button
            type="button"
            data-testid="lang-confirm-btn"
            onClick={() => handleApply()}
            className="w-full px-5 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer tb-btn-3d tb-btn-gold transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <span>{isSourceArabic ? 'تأكيد وبدء التعلّم' : 'Confirm & Start Learning'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
