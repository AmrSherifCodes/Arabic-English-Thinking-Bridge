import React, { useEffect, useState } from 'react';
import { X, Check, ArrowRight, Share2, Globe, Sparkles } from 'lucide-react';
import { SourceLanguage, TargetLanguage } from '../types';
import { SOURCE_LANGUAGES, TARGET_LANGUAGE_META, getPairConfig } from '../data/languages';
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
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSource, setSelectedSource] = useState<SourceLanguage>(currentSource);
  const [selectedTarget, setSelectedTarget] = useState<TargetLanguage>(currentTarget);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSelectedSource(currentSource);
    setSelectedTarget(currentTarget);
  }, [isOpen, currentSource, currentTarget]);

  if (!isOpen) return null;

  const isSourceArabic = selectedSource === 'arz' || selectedSource === 'ar' || String(selectedSource).startsWith('ar');

  const filterTarget = (code: TargetLanguage) => {
    if (!TARGET_LANGUAGE_META[code]) return false;
    if (isSourceArabic && (code === 'ar' || (code as string) === 'arz')) return false;
    if (selectedSource === 'en' && code === 'en') return false;
    return true;
  };

  const fullTargets: TargetLanguage[] = (isSourceArabic ? FULL_AR_TARGETS : FULL_EN_TARGETS).filter(filterTarget);
  const activePairConfig = getPairConfig(selectedSource, selectedTarget);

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

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/?from=${selectedSource}&to=${selectedTarget}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      onToast?.(isArabic ? 'تم نسخ رابط المشاركة المباشر!' : 'Share link copied!');
    }).catch(() => {
      onToast?.(shareUrl);
    });
  };

  return (
    <div
      className="tb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 pt-safe pb-safe bg-black/40 backdrop-blur-sm"
      dir={isArabic ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="tb-android-sheet relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border shadow-2xl md:max-w-2xl"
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
                {step === 1
                  ? isArabic
                    ? '١. اختار لغتك الأم'
                    : '1. Choose your native language'
                  : isArabic
                    ? '٢. اختار اللغة اللي عايز تتعلمها'
                    : '2. Choose the language you want to learn'}
              </h2>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {step === 1
                  ? isArabic
                    ? 'إيه اللغة اللي بتفكر بيها تلقائياً دلوقتي؟'
                    : 'Which language do you naturally think in?'
                  : isArabic
                    ? '٦ لغات كاملة من الصفر حتى الاحتراف (A0 → C1) — مجاناً ١٠٠٪ وبدون إنترنت.'
                    : '6 full A0 → C1 tracks — 100% free & offline.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl border shrink-0 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-4 sm:p-5 pb-safe space-y-4">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
              {CANONICAL_SOURCE_OPTIONS.map((langKey) => {
                const meta = SOURCE_LANGUAGES[langKey];
                if (!meta) return null;
                const isSelected = langKey === 'ar' ? isSourceArabic : selectedSource === langKey;
                return (
                  <button
                    key={langKey}
                    type="button"
                    data-testid={`lang-source-${langKey}`}
                    onClick={() => {
                      setSelectedSource(langKey);
                      const nextDefault: TargetLanguage = langKey === 'en' ? 'ar' : 'en';
                      setSelectedTarget(nextDefault);
                      setStep(2);
                    }}
                    className="flex flex-col items-start p-4 rounded-2xl border text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <LanguageFlag code={langKey} size={28} />
                      {isSelected && <Check className="w-5 h-5 shrink-0" style={{ color: 'var(--accent)' }} />}
                    </div>
                    <span className="font-black text-base block" style={{ color: 'var(--ink)' }}>
                      {langKey === 'ar' ? (isArabic ? 'العربية' : 'Arabic') : 'English'}
                    </span>
                    <span className="text-xs font-medium block mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {langKey === 'ar'
                        ? isArabic ? 'العربية (اللغة الأم)' : 'Arabic (Native)'
                        : isArabic ? 'الإنجليزية (English)' : 'English (Native)'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" data-testid="lang-flagship-row">
              {fullTargets.map((code) => {
                const meta = TARGET_LANGUAGE_META[code];
                const isSelected = selectedTarget === code;
                const primaryLabel = isArabic ? meta.nameAr : meta.nameEn;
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
                    className="min-h-[104px] flex flex-col items-start p-3.5 rounded-2xl border-2 text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between w-full mb-2 gap-2">
                      <LanguageFlag code={code} size={24} />
                      {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />}
                    </div>
                    <span className="font-black text-sm sm:text-base block w-full break-words" style={{ color: 'var(--ink)' }}>
                      {primaryLabel}
                    </span>
                    <span className="text-[11px] font-medium block w-full mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                      {secondaryLabel}
                    </span>
                    <span
                      className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black border max-w-full"
                      style={{
                        backgroundColor: 'var(--gold-soft)',
                        color: 'var(--ink)',
                        borderColor: 'var(--gold)',
                      }}
                    >
                      <span dir="ltr">A0 → C1</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Summary + Footer Actions */}
        <div
          className="shrink-0 border-t p-4 space-y-3"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
        >
          {step === 2 && (
            <div
              className="p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2 flex-wrap text-xs font-black" style={{ color: 'var(--ink)' }}>
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--gold)' }} />
                <span style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'المسار المحدد:' : 'Selected:'}</span>
                <span className="inline-flex items-center gap-1.5">
                  <LanguageFlag code={selectedSource} size={16} />
                  {isSourceArabic
                    ? isArabic
                      ? 'العربية'
                      : 'Arabic'
                    : isArabic
                      ? 'الإنجليزية'
                      : 'English'}
                </span>
                <ArrowRight size={14} className={`shrink-0 ${isArabic ? 'rotate-180' : ''}`} style={{ color: 'var(--accent)' }} />
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
                  <LanguageFlag code={selectedTarget} size={16} />
                  {isArabic ? TARGET_LANGUAGE_META[selectedTarget]?.nameAr : TARGET_LANGUAGE_META[selectedTarget]?.nameEn}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{isArabic ? 'مشاركة' : 'Share'}</span>
              </button>
              <p className="w-full text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? activePairConfig.bridgeConceptAr : activePairConfig.bridgeConceptEn}
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer shrink-0 whitespace-nowrap transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <ArrowRight size={14} className={isArabic ? '' : 'rotate-180'} />
                <span>{isArabic ? 'رجوع للخطوة ١' : 'Back to Step 1'}</span>
              </button>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full px-5 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer tb-btn-3d tb-btn-emerald"
              >
                <span>{isArabic ? 'التالي: اختار اللغة الهدف ←' : 'Next: Choose Target Language →'}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="lang-confirm-btn"
                onClick={() => handleApply()}
                className="w-full sm:flex-1 px-5 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer tb-btn-3d tb-btn-gold"
              >
                <span>{isArabic ? 'تأكيد وبدء التعلّم' : 'Confirm & Start Learning'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
