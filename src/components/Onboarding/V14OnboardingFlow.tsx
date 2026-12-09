// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Globe,
  Maximize2,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Volume2,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { speakUnified } from '../../utils/offlineTts';
import { unlockAudio } from '../../utils/audio';
import type { CefrLevelId, CefrStage } from '../../progression/types';
import type { SourceLanguage, TargetLanguage } from '../../types';
import type { GuideMode } from '../../utils/guideMode';
import type { UiPreset } from '../../utils/uiMode';

export interface OnboardingCompletionResult {
  sourceLang: SourceLanguage;
  targetLang: TargetLanguage;
  guideMode: GuideMode;
  uiPreset: UiPreset;
  startingLevel: CefrLevelId;
  startingStage: CefrStage;
}

export interface V14OnboardingFlowProps {
  isOpen: boolean;
  isArabic: boolean;
  guideMode: GuideMode;
  sourceLang: SourceLanguage;
  targetLang: TargetLanguage;
  onChangeGuideMode: (mode: GuideMode) => void;
  onComplete: (result: OnboardingCompletionResult) => void;
  onSkip: () => void;
}

type OnboardingStep = 'native' | 'target' | 'assessment';

interface AssessmentOption {
  id: 'beginner' | 'basics' | 'pro';
  Icon: LucideIcon;
  preset: UiPreset;
  levelId: CefrLevelId;
  stage: CefrStage;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const ASSESSMENT_OPTIONS: readonly AssessmentOption[] = [
  {
    id: 'beginner',
    Icon: Sprout,
    preset: 'beginner_big',
    levelId: 'A1',
    stage: 'Pre-A0',
    titleAr: 'بداية من الصفر',
    titleEn: 'Complete Beginner',
    descAr: 'أزرار أكبر، تلميحات عربية أوضح، ونطق تلقائي مريح.',
    descEn: 'Oversized buttons, bigger hints, and gentle auto-audio.',
  },
  {
    id: 'basics',
    Icon: Compass,
    preset: 'standard',
    levelId: 'A1',
    stage: 'A1',
    titleAr: 'عندي أساس بسيط',
    titleEn: 'Know the Basics',
    descAr: 'تصميم متوازن وسلس للاستخدام اليومي على الموبايل.',
    descEn: 'Balanced, comfortable mobile layout for daily practice.',
  },
  {
    id: 'pro',
    Icon: Rocket,
    preset: 'pro_compact',
    levelId: 'B1',
    stage: 'B1',
    titleAr: 'متوسط أو متقدم',
    titleEn: 'Intermediate & Pro',
    descAr: 'بطاقات مضغوطة، محتوى أكثر في الشاشة، وانتقالات أسرع.',
    descEn: 'Denser cards, more content per screen, and faster transitions.',
  },
];

const PRESET_CHIPS: ReadonlyArray<{
  id: UiPreset;
  Icon: LucideIcon;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'beginner_big', Icon: Maximize2, labelAr: 'كبير وواضح', labelEn: 'Big & Clear' },
  { id: 'standard', Icon: SlidersHorizontal, labelAr: 'متوازن', labelEn: 'Standard' },
  { id: 'pro_compact', Icon: Zap, labelAr: 'مضغوط سريع', labelEn: 'Pro Compact' },
];

export const V14OnboardingFlow: React.FC<V14OnboardingFlowProps> = ({
  isOpen,
  isArabic,
  guideMode,
  sourceLang,
  targetLang,
  onChangeGuideMode,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<OnboardingStep>('native');
  const [selectedGuide, setSelectedGuide] = useState<GuideMode>(guideMode);
  const [selectedSource, setSelectedSource] = useState<SourceLanguage>(
    sourceLang.startsWith('ar') ? 'ar' : 'en'
  );
  const [selectedTarget, setSelectedTarget] = useState<TargetLanguage>(
    targetLang === 'de' || targetLang === 'en' || targetLang === 'ar' ? targetLang : 'en'
  );
  const [selectedTrack, setSelectedTrack] = useState<AssessmentOption>(ASSESSMENT_OPTIONS[1]);
  const [selectedPreset, setSelectedPreset] = useState<UiPreset>('standard');

  useEffect(() => {
    if (!isOpen) return;
    setStep('native');
    setSelectedGuide(guideMode);
    const normalizedSource: SourceLanguage = guideMode === 'english_guided' ? 'en' : 'ar';
    setSelectedSource(normalizedSource);
    const defaultTarget: TargetLanguage =
      normalizedSource === 'en'
        ? targetLang === 'de'
          ? 'de'
          : 'ar'
        : targetLang === 'de'
          ? 'de'
          : 'en';
    setSelectedTarget(defaultTarget);
  }, [isOpen, guideMode, targetLang]);

  if (!isOpen) return null;

  const liveIsArabic = selectedGuide !== 'english_guided';
  const stepNumber = step === 'native' ? 1 : step === 'target' ? 2 : 3;

  const handleChooseNative = (mode: GuideMode) => {
    setSelectedGuide(mode);
    onChangeGuideMode(mode);
    const nextSource: SourceLanguage = mode === 'english_guided' ? 'en' : 'ar';
    setSelectedSource(nextSource);
    if (nextSource === 'en' && selectedTarget === 'en') {
      setSelectedTarget('ar');
    } else if (nextSource === 'ar' && selectedTarget === 'ar') {
      setSelectedTarget('en');
    }
  };

  const targetChoices: Array<{
    code: TargetLanguage;
    badge: string;
    titleAr: string;
    titleEn: string;
    subAr: string;
    subEn: string;
  }> =
    selectedSource === 'en'
      ? [
          {
            code: 'ar',
            badge: 'AR',
            titleAr: 'العربية',
            titleEn: 'Arabic (MSA & Egyptian)',
            subAr: 'مسار كامل من الصفر حتى الطلاقة بدون إنترنت',
            subEn: 'Full offline path from first sounds to natural conversation',
          },
          {
            code: 'de',
            badge: 'DE',
            titleAr: 'الألمانية',
            titleEn: 'German (Deutsch)',
            subAr: 'دروس منظمة ومفردات أساسية ومحادثات يومية',
            subEn: 'Structured lessons, everyday phrases, and clear audio',
          },
        ]
      : [
          {
            code: 'en',
            badge: 'EN',
            titleAr: 'الإنجليزية',
            titleEn: 'English',
            subAr: 'المسار الرئيسي — صوت مصري وإنجليزي واضح بدون إنترنت',
            subEn: 'Flagship offline track with clear dual-language audio',
          },
          {
            code: 'de',
            badge: 'DE',
            titleAr: 'الألمانية',
            titleEn: 'German (Deutsch)',
            subAr: 'ابدأ الألمانية بخطوات سهلة وقاموس متكامل بدون إنترنت',
            subEn: 'Learn German step by step with offline dictionary support',
          },
        ];

  const handleFinish = () => {
    onComplete({
      sourceLang: selectedSource,
      targetLang: selectedTarget,
      guideMode: selectedGuide,
      uiPreset: selectedPreset,
      startingLevel: selectedTrack.levelId,
      startingStage: selectedTrack.stage,
    });
  };

  return (
    <div
      data-testid="v17-onboarding-modal"
      dir={liveIsArabic ? 'rtl' : 'ltr'}
      lang={liveIsArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={liveIsArabic ? 'إعداد تجربة جسر التفكير' : 'Thinking Bridge Quick Setup'}
      className="fixed inset-0 z-[240] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 sm:pt-safe sm:pb-safe"
      onClick={onSkip}
    >
      <div
        className="tb-android-sheet w-full sm:max-w-md max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-5 pt-4 pb-3 border-b space-y-3" style={{ borderColor: 'var(--border)' }}>
          <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black min-w-0" style={{ color: 'var(--accent)' }}>
              <Sparkles size={16} className="shrink-0" />
              <span className="truncate">
                {liveIsArabic ? 'مرحباً بك في جسر التفكير' : 'Welcome to Thinking Bridge'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="onboarding-speak-btn"
                onClick={() => {
                  try {
                    unlockAudio();
                    const msgAr =
                      step === 'native'
                        ? 'أهلاً بيك في جسر التفكير! اختار لغتك الأم عشان نبدأ بالصوت والصور.'
                        : step === 'target'
                          ? 'اختار اللغة اللي عايز تتعلمها — الإنجليزي جاهز بالكامل بدون إنترنت.'
                          : 'اختار مستواك: لو بداية من الصفر دوس على أول اختيار وهنكبر الخط ونشغّل الصوت تلقائي.';
                    const msgEn =
                      step === 'native'
                        ? 'Welcome to Thinking Bridge! Choose your home language.'
                        : step === 'target'
                          ? 'Choose the language you want to learn.'
                          : 'Choose your starting level and layout.';
                    void speakUnified({
                      text: liveIsArabic ? msgAr : msgEn,
                      lang: liveIsArabic ? 'ar-EG' : 'en-US',
                      rate: 0.9,
                      isArabic: liveIsArabic,
                    });
                  } catch {}
                }}
                aria-label={liveIsArabic ? 'اسمع الشرح بالصوت' : 'Hear explanation aloud'}
                className="min-h-[48px] min-w-[48px] px-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                <Volume2 size={17} />
                <span className="hidden sm:inline">{liveIsArabic ? 'اسمع' : 'Hear'}</span>
              </button>
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-black tabular-nums border"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                {stepNumber}/3
              </span>
              <button
                type="button"
                data-testid="onboarding-skip-btn"
                onClick={onSkip}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span>{liveIsArabic ? 'تخطي' : 'Skip'}</span>
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-1.5 rounded-full transition-colors duration-200"
                style={{
                  backgroundColor: idx <= stepNumber ? 'var(--accent)' : 'var(--border)',
                }}
              />
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-5 space-y-4">
          {step === 'native' && (
            <div data-testid="onboarding-step-a" className="space-y-4">
              <div className="space-y-1 text-start">
                <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? '١. اختار لغتك الأم' : '1. Choose Your Home Language'}
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'الشرح والاتجاه بيتغيّروا فوراً حسب اختيارك.'
                    : 'Instructions and screen direction update immediately.'}
                </p>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    {
                      mode: 'egyptian_ar' as const,
                      testId: 'onboarding-native-ar-eg',
                      badge: 'EG',
                      title: 'العربية (مصري بسيط)',
                      sub: 'شرح ودي قريب من كلامنا اليومي',
                    },
                    {
                      mode: 'standard_ar' as const,
                      testId: 'onboarding-native-ar-msa',
                      badge: 'AR',
                      icon: BookOpen,
                      title: 'العربية (فصحى)',
                      sub: 'شرح واضح بالعربية الفصحى الميسّرة',
                    },
                    {
                      mode: 'english_guided' as const,
                      testId: 'onboarding-native-en',
                      badge: 'EN',
                      title: 'English',
                      sub: 'Full English interface & guided explanations',
                    },
                  ] as const
                ).map((opt) => {
                  const selected = selectedGuide === opt.mode;
                  const BadgeIcon = 'icon' in opt ? opt.icon : null;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      data-testid={opt.testId}
                      onClick={() => handleChooseNative(opt.mode)}
                      className="w-full min-h-[60px] p-3.5 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          dir="ltr"
                          className="w-10 h-10 rounded-xl border flex items-center justify-center text-xs font-black tracking-wide shrink-0"
                          style={{
                            backgroundColor: selected ? 'var(--accent)' : 'var(--surface-2)',
                            borderColor: selected ? 'var(--accent)' : 'var(--border)',
                            color: selected ? 'var(--accent-ink)' : 'var(--accent)',
                          }}
                        >
                          {BadgeIcon ? <BadgeIcon size={18} /> : opt.badge}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-black">{opt.title}</div>
                          <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                            {opt.sub}
                          </div>
                        </div>
                      </div>
                      {selected && <Check size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'target' && (
            <div data-testid="onboarding-step-b" className="space-y-4">
              <div className="space-y-1 text-start">
                <div className="inline-flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--accent)' }}>
                  <Globe size={14} />
                  <span>{liveIsArabic ? 'مجاني ١٠٠٪ بدون إنترنت' : '100% Free & Offline'}</span>
                </div>
                <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? '٢. عايز تتعلم لغة إيه؟' : '2. Confirm Language to Learn'}
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'تقدر تبدّل بين اللغات في أي وقت من الشريط العلوي.'
                    : 'You can switch target languages anytime from the top bar.'}
                </p>
              </div>

              <div className="space-y-2.5">
                {targetChoices.map((choice) => {
                  const selected = selectedTarget === choice.code;
                  return (
                    <button
                      key={choice.code}
                      type="button"
                      data-testid={`onboarding-target-${choice.code}`}
                      onClick={() => setSelectedTarget(choice.code)}
                      className="w-full min-h-[68px] p-4 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          dir="ltr"
                          className="w-11 h-11 rounded-xl border flex items-center justify-center text-sm font-black tracking-wide shrink-0"
                          style={{
                            backgroundColor: selected ? 'var(--accent)' : 'var(--surface-2)',
                            borderColor: selected ? 'var(--accent)' : 'var(--border)',
                            color: selected ? 'var(--accent-ink)' : 'var(--accent)',
                          }}
                        >
                          {choice.badge}
                        </span>
                        <div className="min-w-0">
                          <div className="text-base font-black">
                            {liveIsArabic ? choice.titleAr : choice.titleEn}
                          </div>
                          <div className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
                            {liveIsArabic ? choice.subAr : choice.subEn}
                          </div>
                        </div>
                      </div>
                      {selected && <Check size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'assessment' && (
            <div data-testid="onboarding-step-c" className="space-y-4">
              <div className="space-y-1 text-start">
                <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? '٣. مستواك وراحة الشاشة' : '3. Your Level & Screen Comfort'}
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'بنضبط لك نقطة البداية وحجم الأزرار تلقائياً — وتقدر تعدّلهم براحتك.'
                    : 'Sets your starting point and layout comfort automatically.'}
                </p>
              </div>

              <div className="space-y-2">
                {ASSESSMENT_OPTIONS.map((opt) => {
                  const selected = selectedTrack.id === opt.id;
                  const TrackIcon = opt.Icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`onboarding-track-${opt.id}`}
                      onClick={() => {
                        setSelectedTrack(opt);
                        setSelectedPreset(opt.preset);
                      }}
                      className="w-full min-h-[60px] p-3.5 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: selected ? 'var(--accent)' : 'var(--surface-2)',
                            borderColor: selected ? 'var(--accent)' : 'var(--border)',
                            color: selected ? 'var(--accent-ink)' : 'var(--accent)',
                          }}
                        >
                          <TrackIcon size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-black">
                            {liveIsArabic ? opt.titleAr : opt.titleEn}
                          </div>
                          <div className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                            {liveIsArabic ? opt.descAr : opt.descEn}
                          </div>
                        </div>
                      </div>
                      {selected && <Check size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5 pt-1 text-start">
                <span className="text-[11px] font-black block" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic ? 'شكل وحجم الواجهة:' : 'UI Layout Preset:'}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRESET_CHIPS.map((chip) => {
                    const active = selectedPreset === chip.id;
                    const ChipIcon = chip.Icon;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        data-testid={`onboarding-preset-${chip.id}`}
                        onClick={() => setSelectedPreset(chip.id)}
                        className="min-h-[52px] px-2 py-2 rounded-xl border text-[11px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer tb-pressable"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                            : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }
                        }
                      >
                        <ChipIcon size={15} aria-hidden="true" className="shrink-0" />
                        <span className="leading-tight text-center">{liveIsArabic ? chip.labelAr : chip.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 px-5 py-4 border-t pb-safe flex items-center gap-2" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
          {step !== 'native' && (
            <button
              type="button"
              data-testid="onboarding-back-btn"
              onClick={() => setStep(step === 'assessment' ? 'target' : 'native')}
              className="min-h-[50px] px-4 rounded-2xl border font-black text-sm cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {liveIsArabic ? 'السابق' : 'Back'}
            </button>
          )}

          {step !== 'assessment' ? (
            <button
              type="button"
              data-testid="onboarding-next-btn"
              onClick={() => setStep(step === 'native' ? 'target' : 'assessment')}
              className="flex-1 min-h-[50px] px-5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
            >
              <span>{liveIsArabic ? 'التالي' : 'Next'}</span>
              {liveIsArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ) : (
            <button
              type="button"
              data-testid="onboarding-finish-btn"
              onClick={handleFinish}
              className="flex-1 min-h-[50px] px-5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
            >
              <span>{liveIsArabic ? 'ابدأ رحلتك الآن' : 'Start Learning'}</span>
              {liveIsArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
