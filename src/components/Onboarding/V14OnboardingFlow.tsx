// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Shield, Sparkles, X } from 'lucide-react';
import {
  type AgeBand,
  loadAgeProfile,
  markV14IntroSeen,
  saveAgeProfile,
} from '../../utils/ageProfile';

export interface V14OnboardingFlowProps {
  isOpen: boolean;
  isArabic: boolean;
  forceStartAtWalkthrough?: boolean;
  onComplete: (ageBand: AgeBand) => void;
  onClose: () => void;
}

const STEPS = [
  {
    id: 1,
    icon: Sparkles,
    titleAr: '١. اتعلّم لغة بسهولة — خطوة بخطوة',
    titleEn: '1. Learn Languages Naturally — Step by Step',
    bodyAr:
      'دروس قصيرة وممتعة بتخليك تفكّر بالإنجليزي (أو غيره) مباشرة من غير تعقيد ولا ترجمة حرفية، وبصوت مصري وإنجليزي واضح.',
    bodyEn:
      'Short, friendly lessons that help you think naturally in a new language—with clear audio and gentle daily practice.',
  },
  {
    id: 2,
    icon: BookOpen,
    titleAr: '٢. مصحف المدينة الكامل للحفظ والمراجعة',
    titleEn: '2. Full 604-Page Madani Mushaf for Reading & Hifz',
    bodyAr:
      'اقرأ واحفظ بسهولة مع تلوين الآيات على صفحات المصحف وتلاوة بصوت قرّاء مميزين — كل ده في مكان واحد للعيلة كلها.',
    bodyEn:
      'Read, listen, and memorize with color-coded progress directly on the Madani Mushaf pages—built for the whole family.',
  },
  {
    id: 3,
    icon: Shield,
    titleAr: '٣. مجاني ١٠٠٪ · بدون إنترنت · تقدمك محفوظ على جهازك',
    titleEn: '3. 100% Free · Works Offline · Saved on Your Device',
    bodyAr:
      'كل تقدمك ومصحفك محفوظ على موبايلك بس — لا إعلانات، لا حسابات إجبارية، ولا سيرفرات بتجمع بياناتك.',
    bodyEn:
      'Everything stays privately on your phone. Zero ads, zero sign-up walls, and zero tracking.',
  },
];

export const V14OnboardingFlow: React.FC<V14OnboardingFlowProps> = ({
  isOpen,
  isArabic,
  forceStartAtWalkthrough = false,
  onComplete,
  onClose,
}) => {
  const existingAge = loadAgeProfile()?.ageBand ?? null;
  const [step, setStep] = useState<'age' | 'walkthrough'>(() =>
    forceStartAtWalkthrough || existingAge ? 'walkthrough' : 'age'
  );
  const [selectedAge, setSelectedAge] = useState<AgeBand>(existingAge ?? 'youth');
  const [cardIdx, setCardIdx] = useState(0);

  if (!isOpen) return null;

  const finishOnboarding = (band: AgeBand = selectedAge) => {
    saveAgeProfile(band);
    markV14IntroSeen();
    onComplete(band);
  };

  const handleSelectAge = (band: AgeBand) => {
    setSelectedAge(band);
    saveAgeProfile(band);
    setStep('walkthrough');
  };

  const currentCard = STEPS[cardIdx];
  const CardIcon = currentCard.icon;

  return (
    <div
      data-testid="v14-onboarding-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'دليل جسر التفكير السريع' : 'Thinking Bridge Quick Guide'}
      className="fixed inset-0 z-[240] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 sm:pt-safe sm:pb-safe"
      onClick={() => {
        markV14IntroSeen();
        onClose();
      }}
    >
      <div
        className="tb-android-sheet w-full sm:max-w-md max-h-[88dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 sm:p-6 pb-safe space-y-5 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--accent)' }}>
            <Sparkles size={16} />
            <span>{isArabic ? 'مرحباً بك في اقرأ — جسر التفكير' : 'Welcome to Iqra — Thinking Bridge'}</span>
          </div>
          <button
            type="button"
            data-testid="onboarding-skip-btn"
            onClick={() => {
              markV14IntroSeen();
              onClose();
            }}
            className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <span>{isArabic ? 'تخطي' : 'Skip'}</span>
            <X size={14} />
          </button>
        </div>

        {step === 'age' ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'اختر الفئة العمرية لتخصيص التجربة' : 'Select Your Age Group'}
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'نحفظ هذا الاختيار محلياً فقط على جهازك لحماية الأطفال وضبط الواجهة المناسبة (بدون أي تتبع).'
                  : 'Saved locally on device only to tailor content and protect younger learners (zero tracking).'}
              </p>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  {
                    id: 'child' as const,
                    emoji: '🌟',
                    ar: 'طفل / كي جي (٤ – ١٢ سنة)',
                    en: 'Child / KG (Ages 4–12)',
                    subAr: 'يفتح وضع كي جي الهادئ ويخفي قصص الرعب ولوحات المنافسة',
                    subEn: 'Child-safe mode: enables KG studio & hides mature story modes',
                  },
                  {
                    id: 'youth' as const,
                    emoji: '🎓',
                    ar: 'طالب / شاب (١٣ – ٢٤ سنة)',
                    en: 'Student / Youth (13–24)',
                    subAr: 'المسار الكامل للغات، المصحف التفاعلي، وعلوم+ الجامعي',
                    subEn: 'Full Languages, Madani Mushaf, and Faculty of Science+ tools',
                  },
                  {
                    id: 'adult' as const,
                    emoji: '📚',
                    ar: 'بالغ / باحث / معلم (+٢٥ سنة)',
                    en: 'Adult / Educator (25+)',
                    subAr: 'يشمل محو الأمية للكبار، النحو، والتقارير الأكاديمية',
                    subEn: 'Includes Adult Literacy, Grammar, and Academic Progress Reports',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`age-select-${opt.id}`}
                  onClick={() => handleSelectAge(opt.id)}
                  className="w-full min-h-[64px] p-3.5 rounded-2xl border text-start flex items-center gap-3 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span className="text-2xl shrink-0">{opt.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-black">{isArabic ? opt.ar : opt.en}</div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? opt.subAr : opt.subEn}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-center gap-2">
              {STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCardIdx(idx)}
                  aria-label={`Step ${idx + 1}`}
                  className="h-2.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: cardIdx === idx ? '2rem' : '0.65rem',
                    backgroundColor: cardIdx === idx ? 'var(--accent)' : 'var(--ink-muted)',
                    opacity: cardIdx === idx ? 1 : 0.35,
                  }}
                />
              ))}
            </div>

            <div
              className="p-5 rounded-3xl border text-center space-y-3"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div
                className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <CardIcon size={28} />
              </div>
              <h2 className="text-lg font-black leading-snug font-arabic" style={{ color: 'var(--ink)' }}>
                {isArabic ? currentCard.titleAr : currentCard.titleEn}
              </h2>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed font-arabic opacity-90" style={{ color: 'var(--ink)' }}>
                {isArabic ? currentCard.bodyAr : currentCard.bodyEn}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {cardIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setCardIdx((i) => i - 1)}
                  className="min-h-[50px] px-4 rounded-2xl border font-black text-sm cursor-pointer"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  {isArabic ? 'السابق' : 'Back'}
                </button>
              )}

              <button
                type="button"
                data-testid="onboarding-next-btn"
                onClick={() => {
                  if (cardIdx + 1 < STEPS.length) {
                    setCardIdx((i) => i + 1);
                  } else {
                    finishOnboarding(selectedAge);
                  }
                }}
                className="flex-1 min-h-[50px] px-5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
              >
                <span>
                  {cardIdx + 1 < STEPS.length
                    ? (isArabic ? 'التالي' : 'Next')
                    : (isArabic ? 'ابدأ التعلم الآن' : 'Start Learning')}
                </span>
                {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
