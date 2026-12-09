import React, { useEffect, useState } from 'react';
import { X, Check, ArrowRight, Share2, Globe, Sparkles } from 'lucide-react';
import { SourceLanguage, TargetLanguage } from '../types';
import { SOURCE_LANGUAGES, TARGET_LANGUAGE_META, getPairConfig } from '../data/languages';
import { LanguageFlag } from './LanguageFlag';
import { RELEASE_FLAGS } from '../config/releaseFlags';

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

// Top Flagship Courses (complete Pre-A0 -> C1)
const FLAGSHIP_AR_TARGETS: TargetLanguage[] = ['en', 'de'];
const FLAGSHIP_EN_TARGETS: TargetLanguage[] = ['ar', 'de'];
// Experimental LanguagePack Courses (lazy-loaded JSON packs)
const EXPERIMENTAL_PACK_TARGETS: TargetLanguage[] = ['fr', 'es', 'tr'];
// Additional Universal Mode targets (only shown when SHOW_WIP_LANGUAGES is enabled)
const UNIVERSAL_TARGETS: TargetLanguage[] = ['it', 'ja', 'pt', 'zh', 'hi', 'ru', 'el', 'he', 'nl', 'ar'];

const isFlagshipCourse = (source: SourceLanguage, target: TargetLanguage) => {
  if (source === 'arz' || source === 'ar') {
    return FLAGSHIP_AR_TARGETS.includes(target);
  }
  if (source === 'en') {
    return FLAGSHIP_EN_TARGETS.includes(target);
  }
  return false;
};

const isExperimentalTarget = (target: TargetLanguage) => EXPERIMENTAL_PACK_TARGETS.includes(target);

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

  const isSourceArabic = selectedSource === 'arz' || selectedSource === 'ar';

  const filterTarget = (code: TargetLanguage) => {
    if (!TARGET_LANGUAGE_META[code]) return false;
    if (isSourceArabic && (code === 'ar' || (code as string) === 'arz')) return false;
    if (selectedSource === 'en' && code === 'en') return false;
    return true;
  };

  const flagshipTargets: TargetLanguage[] = (isSourceArabic ? FLAGSHIP_AR_TARGETS : FLAGSHIP_EN_TARGETS).filter(filterTarget);
  const experimentalTargets: TargetLanguage[] = EXPERIMENTAL_PACK_TARGETS.filter(filterTarget);
  const extraUniversalTargets: TargetLanguage[] = RELEASE_FLAGS.SHOW_WIP_LANGUAGES
    ? UNIVERSAL_TARGETS.filter((code, idx, arr) => arr.indexOf(code) === idx)
        .filter((code) => !flagshipTargets.includes(code) && !experimentalTargets.includes(code))
        .filter(filterTarget)
    : [];

  const activePairConfig = getPairConfig(selectedSource, selectedTarget);

  const handleApply = () => {
    onSelectPair(selectedSource, selectedTarget);
    onClose();
    const targetMeta = TARGET_LANGUAGE_META[selectedTarget];
    onToast?.(
      isSourceArabic
        ? `🚀 تم تفعيل مسار: ${targetMeta?.nameAr || selectedTarget} بنجاح!`
        : `🚀 Activated track: ${targetMeta?.nameEn || selectedTarget} successfully!`
    );
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/?from=${selectedSource}&to=${selectedTarget}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      onToast?.(isArabic ? '🔗 تم نسخ رابط المشاركة المباشر!' : '🔗 Share link copied!');
    }).catch(() => {
      onToast?.(shareUrl);
    });
  };

  return (
    <div
      className="tb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 pt-safe pb-safe bg-black/80 backdrop-blur-sm"
      dir={isArabic ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
    >
      <div
        className="tb-android-sheet relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border shadow-2xl md:max-w-2xl lg:max-w-3xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        {/* Header */}
        <div
          className="shrink-0 flex items-center justify-between border-b px-5 py-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="p-2.5 rounded-2xl bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/35 shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <div className="text-start min-w-0">
              <h2 id="lang-modal-title" className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
                {step === 1
                  ? isArabic
                    ? '١. اختر لغتك الأم'
                    : '1. Choose your native language'
                  : isArabic
                    ? '٢. اختر اللغة التي تريد تعلمها'
                    : '2. Choose the language you want to learn'}
              </h2>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {step === 1
                  ? isArabic
                    ? 'ما هي لغتك الحالية التي تفكر بها تلقائياً؟'
                    : 'Which language do you naturally think in?'
                  : isArabic
                    ? 'كل المسارات مجانية 100% — مسارات تعمل بدون إنترنت + الوضع العالمي.'
                    : '100% Free — Full Offline Flagship Courses + Universal Mode.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl text-[#CBD5E1] hover:text-white shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)' }}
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
                    onClick={() => {
                      setSelectedSource(langKey);
                      const nextDefault: TargetLanguage = langKey === 'en' ? 'ar' : 'en';
                      setSelectedTarget(nextDefault);
                      setStep(2);
                    }}
                    className="flex flex-col items-start p-4 rounded-2xl border text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg)',
                      borderColor: isSelected ? '#10B981' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <LanguageFlag code={langKey} size={28} />
                      {isSelected && <Check className="w-5 h-5 text-[#10B981] shrink-0" />}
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
            <div className="space-y-4">
              {/* Top Flagship Row: English & German (full A0 -> C1) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="lang-flagship-row">
                {flagshipTargets.map((code) => {
                  const meta = TARGET_LANGUAGE_META[code];
                  const isSelected = selectedTarget === code;
                  const isFlagship = isFlagshipCourse(selectedSource, code);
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
                      onClick={() => setSelectedTarget(code)}
                      className="min-h-[88px] flex flex-col items-start p-3.5 rounded-2xl border text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg)',
                        borderColor: isSelected ? '#10B981' : isFlagship ? 'rgba(245, 158, 11, 0.5)' : 'var(--border)',
                      }}
                    >
                      <div className="flex items-center justify-between w-full mb-1.5 gap-2">
                        <LanguageFlag code={code} size={24} />
                        {isSelected && <Check className="w-4 h-4 text-[#10B981] shrink-0" />}
                      </div>
                      <span className="font-black text-sm sm:text-base block w-full break-words" style={{ color: 'var(--ink)' }}>
                        {primaryLabel}
                      </span>
                      <span className="text-[11px] font-medium block w-full mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                        {secondaryLabel}
                      </span>
                      <span
                        className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black border max-w-full break-words"
                        style={{
                          backgroundColor: 'rgba(245, 158, 11, 0.18)',
                          color: '#FBBF24',
                          borderColor: 'rgba(245, 158, 11, 0.5)',
                        }}
                      >
                        {isArabic ? '★ مسار كامل A0 → C1' : '★ Full A0 → C1'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Additional Languages (Experimental Mode) */}
              <div className="space-y-2.5" data-testid="lang-experimental-section">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h3 className="text-xs sm:text-sm font-black break-words" style={{ color: 'var(--ink)' }}>
                    {isArabic ? '🌍 لغات إضافية (وضع تجريبي)' : '🌍 Additional Languages (Experimental)'}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {experimentalTargets.map((code) => {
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
                        onClick={() => setSelectedTarget(code)}
                        className="min-h-[84px] flex flex-col items-start p-3 rounded-2xl border text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg)',
                          borderColor: isSelected ? '#10B981' : isExperimentalTarget(code) ? 'rgba(56, 189, 248, 0.35)' : 'var(--border)',
                        }}
                      >
                        <div className="flex items-center justify-between w-full mb-1.5 gap-2">
                          <LanguageFlag code={code} size={22} />
                          {isSelected && <Check className="w-4 h-4 text-[#10B981] shrink-0" />}
                        </div>
                        <span className="font-black text-xs sm:text-sm block w-full break-words" style={{ color: 'var(--ink)' }}>
                          {primaryLabel}
                        </span>
                        <span className="text-[10px] font-medium block w-full mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                          {secondaryLabel}
                        </span>
                        <span
                          className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black border"
                          style={{
                            backgroundColor: 'rgba(56, 189, 248, 0.14)',
                            color: '#38BDF8',
                            borderColor: 'rgba(56, 189, 248, 0.4)',
                          }}
                        >
                          {isArabic ? '🧪 تجريبي' : '🧪 Experimental'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Universal Mode Languages when WIP flag is enabled */}
              {extraUniversalTargets.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {extraUniversalTargets.map((code) => {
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
                        onClick={() => setSelectedTarget(code)}
                        className="min-h-[80px] flex flex-col items-start p-3 rounded-2xl border text-start transition-[transform,background-color,border-color] duration-150 tb-pressable cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg)',
                          borderColor: isSelected ? '#10B981' : 'var(--border)',
                        }}
                      >
                        <div className="flex items-center justify-between w-full mb-1.5">
                          <LanguageFlag code={code} size={22} />
                          {isSelected && <Check className="w-4 h-4 text-[#10B981] shrink-0" />}
                        </div>
                        <span className="font-black text-xs sm:text-sm block w-full break-words" style={{ color: 'var(--ink)' }}>
                          {primaryLabel}
                        </span>
                        <span className="text-[10px] font-medium block w-full mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                          {secondaryLabel}
                        </span>
                        <span
                          className="mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-black border"
                          style={{
                            backgroundColor: 'rgba(34, 211, 238, 0.14)',
                            color: '#22D3EE',
                            borderColor: 'rgba(34, 211, 238, 0.35)',
                          }}
                        >
                          {isArabic ? '🌐 الوضع العالمي' : '🌐 Universal Mode'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Compact Non-Blocking Locked Teaser Banner */}
              <div
                data-testid="lang-youtube-teaser"
                className="rounded-2xl border px-3.5 py-2.5 text-center text-[11px] sm:text-xs font-bold leading-relaxed break-words"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink-muted)',
                }}
              >
                {isArabic
                  ? '🔒 قريباً عند 10,000 مشترك على يوتيوب: الصينية • الإيطالية • اليابانية'
                  : '🔒 Coming at 10,000 YouTube subscribers: Chinese • Italian • Japanese'}
              </div>
            </div>
          )}
        </div>

        {/* Unclipped Sticky Summary + Footer Actions */}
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
                <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'المسار المحدد:' : 'Selected:'}</span>
                <span>
                  {isSourceArabic
                    ? isArabic
                      ? 'العربية'
                      : 'Arabic'
                    : isArabic
                      ? 'الإنجليزية'
                      : 'English'}
                </span>
                <ArrowRight size={14} className={`text-[#F59E0B] shrink-0 ${isArabic ? 'rotate-180' : ''}`} />
                <span style={{ color: 'var(--accent)' }}>
                  {isArabic ? TARGET_LANGUAGE_META[selectedTarget]?.nameAr : TARGET_LANGUAGE_META[selectedTarget]?.nameEn}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#22D3EE] font-bold underline cursor-pointer"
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
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer shrink-0 whitespace-nowrap"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <ArrowRight size={14} className={isArabic ? '' : 'rotate-180'} />
                <span>{isArabic ? 'العودة للخطوة ١' : 'Back to Step 1'}</span>
              </button>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full px-5 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer tb-btn-3d tb-btn-emerald"
              >
                <span>{isArabic ? 'التالي: اختر اللغة الهدف ←' : 'Next: Choose Target Language →'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApply}
                className="w-full sm:flex-1 px-5 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer tb-btn-3d tb-btn-gold"
              >
                <span>{isArabic ? 'تأكيد وبدء التعلّم 🚀' : 'Confirm & Start Learning 🚀'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
