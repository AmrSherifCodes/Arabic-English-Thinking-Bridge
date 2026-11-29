// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { BookOpen, Globe, PenTool, ScrollText, ArrowLeft, ArrowRight, Check, Volume2 } from 'lucide-react';
import { AmrGuide } from './AmrGuide';
import type { TargetLanguage } from '../types';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';

export const MASCOT_ONBOARDING_SEEN_KEY = 'tb.mascotOnboardingSeen.v1';
export const PREFERRED_DOOR_KEY = 'tb.preferredDoor';

export type PreferredDoor = 'quran' | 'literacy' | 'languages' | 'hadith';

export function hasSeenMascotOnboarding(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(MASCOT_ONBOARDING_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markMascotOnboardingSeen(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MASCOT_ONBOARDING_SEEN_KEY, 'true');
    }
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredDoor(): PreferredDoor | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const val = window.localStorage.getItem(PREFERRED_DOOR_KEY);
    if (val === 'quran' || val === 'literacy' || val === 'languages' || val === 'hadith') {
      return val;
    }
    return null;
  } catch {
    return null;
  }
}

export function savePreferredDoor(door: PreferredDoor): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PREFERRED_DOOR_KEY, door);
    }
  } catch {
    // Ignore storage errors
  }
}

interface LanguagePillOption {
  code: TargetLanguage;
  flag: string;
  labelAr: string;
  labelEn: string;
}

const STARTER_LANGUAGES: LanguagePillOption[] = [
  { code: 'en', flag: '🇬🇧', labelAr: 'إنجليزي', labelEn: 'English' },
  { code: 'de', flag: '🇩🇪', labelAr: 'ألماني', labelEn: 'German' },
  { code: 'fr', flag: '🇫🇷', labelAr: 'فرنسي', labelEn: 'French' },
  { code: 'es', flag: '🇪🇸', labelAr: 'إسباني', labelEn: 'Spanish' },
  { code: 'it', flag: '🇮🇹', labelAr: 'إيطالي', labelEn: 'Italian' },
];

export interface MascotOnboardingModalProps {
  isOpen: boolean;
  isArabic?: boolean;
  initialTargetLang?: TargetLanguage;
  onSelectDoor: (door: PreferredDoor, chosenLang?: TargetLanguage) => void;
  onSkip: () => void;
}

/**
 * Interactive 3-Step Mascot Onboarding — Zero wall of text, zero auto-playing AI voice.
 * Slide 1: Warm Welcome (mascot waving)
 * Slide 2: Pick Your Main Door (saved to tb.preferredDoor)
 * Slide 3: Pick 1 Language First (only when "اتعلّم لغات" is chosen)
 */
export const MascotOnboardingModal: React.FC<MascotOnboardingModalProps> = ({
  isOpen,
  isArabic = true,
  initialTargetLang = 'en',
  onSelectDoor,
  onSkip,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLang, setSelectedLang] = useState<TargetLanguage>(
    STARTER_LANGUAGES.some((l) => l.code === initialTargetLang) ? initialTargetLang : 'en'
  );

  if (!isOpen) return null;

  // Strictly manual tap-to-hear helper (NEVER auto-plays)
  const speakStepGuide = (textAr: string, textEn: string) => {
    try {
      unlockAudio();
      void speakUnified({
        text: isArabic ? textAr : textEn,
        lang: isArabic ? 'ar-EG' : 'en-US',
        rate: 0.92,
        isArabic,
      });
    } catch {
      // Ignore TTS errors on restricted devices
    }
  };

  const handleSkip = () => {
    markMascotOnboardingSeen();
    setStep(1);
    onSkip();
  };

  const handlePickDoor = (door: PreferredDoor) => {
    savePreferredDoor(door);
    if (door === 'languages') {
      setStep(3);
      return;
    }
    markMascotOnboardingSeen();
    setStep(1);
    onSelectDoor(door);
  };

  const handleConfirmLanguage = () => {
    savePreferredDoor('languages');
    markMascotOnboardingSeen();
    setStep(1);
    onSelectDoor('languages', selectedLang);
  };

  return (
    <div
      data-testid="mascot-onboarding-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="fixed inset-0 z-[260] h-[100dvh] w-full max-w-[100vw] overflow-y-auto overflow-x-clip bg-[#0B1120] text-[#F8FAFC] flex flex-col justify-between px-5 pt-safe pb-safe select-none"
    >
      {/* Top Bar: Step Dots + Small Skip Button */}
      <header className="w-full max-w-md mx-auto pt-3 pb-2 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5" aria-label={`الخطوة ${step} من 3`}>
          {[1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`h-2 rounded-full transition-all ${
                step === dot
                  ? 'w-7 bg-[#10B981]'
                  : step > dot
                    ? 'w-2.5 bg-emerald-400/50'
                    : 'w-2.5 bg-slate-600/60'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="onboarding-skip-btn"
          onClick={handleSkip}
          className="min-h-[44px] px-3.5 rounded-full text-xs sm:text-sm font-bold text-slate-300 hover:text-white bg-[#131C31] border border-slate-500/25 cursor-pointer active:scale-[0.98] transition"
        >
          {isArabic ? 'تخطي' : 'Skip'}
        </button>
      </header>

      {/* Main Slide Content */}
      <main className="w-full max-w-md mx-auto flex-1 flex flex-col items-center justify-center py-4">
        {step === 1 && (
          <section
            data-testid="onboarding-slide-1"
            className="w-full flex flex-col items-center text-center gap-5"
          >
            <div className="p-3 rounded-[32px] bg-[#131C31] border border-emerald-400/25 shadow-2xl">
              <AmrGuide mood="welcome" isArabic={isArabic} size={136} />
            </div>

            <div className="space-y-2 px-2">
              <h1 className="text-2xl sm:text-3xl font-black text-[#F8FAFC] leading-snug">
                {isArabic ? 'أهلاً بيك في اقرأ — جسر التفكير' : 'Welcome to Thinking Bridge'}
              </h1>
              <p className="text-base sm:text-lg font-medium text-[#CBD5E1] leading-relaxed">
                {isArabic
                  ? 'تطبيق مصري مجاني للقرآن والقراءة واللغات'
                  : 'Free Egyptian offline app for Quran, Literacy & Languages'}
              </p>
              <button
                type="button"
                data-testid="onboarding-speak-step-1"
                onClick={() =>
                  speakStepGuide(
                    'أهلاً بيك في اقرأ — جسر التفكير. تطبيق مصري مجاني للقرآن والقراءة واللغات. اضغط على يلا نبدأ.',
                    'Welcome to Thinking Bridge. Free offline app for Quran, Literacy, and Languages. Tap Let us Start.'
                  )
                }
                aria-label={isArabic ? 'اسمع الشرح بصوت واضح' : 'Listen to instructions'}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-sm font-bold cursor-pointer active:scale-95 transition mt-1"
              >
                <Volume2 size={18} />
                <span>{isArabic ? 'اسمع الشرح' : 'Listen'}</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="onboarding-start-btn"
              onClick={() => setStep(2)}
              className="w-full min-h-[60px] mt-2 px-6 rounded-3xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-xl flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] transition shadow-lg shadow-emerald-500/25"
            >
              <span>{isArabic ? 'يلا نبدأ' : "Let's Start"}</span>
              {isArabic ? <ArrowLeft size={22} /> : <ArrowRight size={22} />}
            </button>
          </section>
        )}

        {step === 2 && (
          <section
            data-testid="onboarding-slide-2"
            className="w-full flex flex-col items-center text-center gap-4"
          >
            <AmrGuide mood="pointSettings" isArabic={isArabic} size={96} />

            <div className="space-y-1.5">
              <h1 className="text-2xl font-black text-[#F8FAFC] leading-snug">
                {isArabic ? 'تحب تبدأ بإيه النهارده؟' : 'What would you like to start with?'}
              </h1>
              <p className="text-sm font-medium text-[#94A3B8]">
                {isArabic
                  ? 'بنحفظ اختيارك وتقدر تغيّره في أي وقت'
                  : 'Saved as your home door — switch anytime'}
              </p>
              <button
                type="button"
                data-testid="onboarding-speak-step-2"
                onClick={() =>
                  speakStepGuide(
                    'تحب تبدأ بإيه النهارده؟ عندك القرآن الكريم، اتعلّم القراءة والكتابة، اتعلّم لغات، أو صحيح البخاري والنحو.',
                    'What would you like to start with today? Holy Quran, Reading and Writing, Learn Languages, or Bukhari and Nahw.'
                  )
                }
                aria-label={isArabic ? 'اسمع الاختيارات' : 'Listen to options'}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-sm font-bold cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={18} />
                <span>{isArabic ? 'اسمع الاختيارات' : 'Listen'}</span>
              </button>
            </div>

            <div className="w-full grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                data-testid="onboarding-door-quran"
                onClick={() => handlePickDoor('quran')}
                className="min-h-[132px] p-4 rounded-3xl bg-[#131C31] hover:bg-[#1B2742] border-2 border-amber-400/40 flex flex-col items-center justify-center gap-3 text-center cursor-pointer active:scale-[0.98] transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center">
                  <BookOpen size={30} />
                </div>
                <span className="text-base font-black text-[#FEF3C7] leading-tight">
                  {isArabic ? 'القرآن الكريم' : 'Holy Quran'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-literacy"
                onClick={() => handlePickDoor('literacy')}
                className="min-h-[132px] p-4 rounded-3xl bg-[#131C31] hover:bg-[#1B2742] border-2 border-emerald-400/40 flex flex-col items-center justify-center gap-3 text-center cursor-pointer active:scale-[0.98] transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 flex items-center justify-center">
                  <PenTool size={30} />
                </div>
                <span className="text-base font-black text-[#D1FAE5] leading-tight">
                  {isArabic ? 'اتعلّم القراءة والكتابة' : 'Reading & Writing'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-languages"
                onClick={() => handlePickDoor('languages')}
                className="min-h-[132px] p-4 rounded-3xl bg-[#131C31] hover:bg-[#1B2742] border-2 border-cyan-400/40 flex flex-col items-center justify-center gap-3 text-center cursor-pointer active:scale-[0.98] transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 flex items-center justify-center">
                  <Globe size={30} />
                </div>
                <span className="text-base font-black text-[#CFFAFE] leading-tight">
                  {isArabic ? 'اتعلّم لغات' : 'Learn Languages'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-hadith"
                onClick={() => handlePickDoor('hadith')}
                className="min-h-[132px] p-4 rounded-3xl bg-[#131C31] hover:bg-[#1B2742] border-2 border-sky-400/40 flex flex-col items-center justify-center gap-3 text-center cursor-pointer active:scale-[0.98] transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/35 text-sky-300 flex items-center justify-center">
                  <ScrollText size={30} />
                </div>
                <span className="text-base font-black text-[#E0F2FE] leading-tight">
                  {isArabic ? 'صحيح البخاري والنحو' : 'Bukhari & Nahw'}
                </span>
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section
            data-testid="onboarding-slide-3"
            className="w-full flex flex-col items-center text-center gap-5"
          >
            <AmrGuide mood="excited" isArabic={isArabic} size={100} />

            <div className="space-y-1.5">
              <h1 className="text-2xl font-black text-[#F8FAFC] leading-snug">
                {isArabic ? 'اختار لغة واحدة تبدأ بيها' : 'Pick 1 language to start with'}
              </h1>
              <p className="text-sm font-medium text-[#94A3B8]">
                {isArabic
                  ? 'تقدر تضيف أو تبدّل اللغات في أي وقت'
                  : 'You can add or switch languages anytime'}
              </p>
              <button
                type="button"
                data-testid="onboarding-speak-step-3"
                onClick={() =>
                  speakStepGuide(
                    'اختار لغة واحدة تبدأ بيها: إنجليزي أو ألماني أو فرنسي أو إسباني أو إيطالي، وبعدها اضغط على ابدأ دلوقتي.',
                    'Pick one language to start with: English, German, French, Spanish, or Italian, then tap Start Now.'
                  )
                }
                aria-label={isArabic ? 'اسمع التعليمات' : 'Listen to instructions'}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-sm font-bold cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={18} />
                <span>{isArabic ? 'اسمع التعليمات' : 'Listen'}</span>
              </button>
            </div>

            <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
              {STARTER_LANGUAGES.map((lang) => {
                const isSelected = selectedLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-testid={`onboarding-lang-${lang.code}`}
                    onClick={() => setSelectedLang(lang.code)}
                    className={`min-h-[54px] px-5 py-2.5 rounded-2xl border-2 font-black text-base flex items-center gap-2 cursor-pointer active:scale-[0.98] transition ${
                      isSelected
                        ? 'bg-emerald-500/20 border-[#10B981] text-[#F8FAFC] shadow-md shadow-emerald-500/15'
                        : 'bg-[#131C31] border-slate-500/25 text-slate-300 hover:border-slate-400/50'
                    }`}
                  >
                    <span aria-hidden="true" className="text-xl leading-none">
                      {lang.flag}
                    </span>
                    <span>{isArabic ? lang.labelAr : lang.labelEn}</span>
                    {isSelected && <Check size={17} className="text-[#10B981]" />}
                  </button>
                );
              })}
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                data-testid="onboarding-confirm-lang-btn"
                onClick={handleConfirmLanguage}
                className="w-full min-h-[58px] px-6 rounded-3xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition shadow-lg shadow-emerald-500/25"
              >
                <span>{isArabic ? 'ابدأ دلوقتي' : 'Start Now'}</span>
                {isArabic ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] text-sm font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {isArabic ? '→ رجوع لاختيار القسم' : '← Back to doors'}
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="w-full max-w-md mx-auto pb-2 text-center shrink-0">
        <p className="text-xs font-semibold text-slate-500">
          {isArabic ? 'مجاني ١٠٠٪ · بدون إعلانات · يعمل بدون إنترنت' : '100% Free · No Ads · Works Offline'}
        </p>
      </footer>
    </div>
  );
};
