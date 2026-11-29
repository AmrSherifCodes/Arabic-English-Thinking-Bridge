// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  BookOpen,
  Globe,
  PenTool,
  ScrollText,
  ArrowLeft,
  ArrowRight,
  Check,
  Volume2,
  Sparkles,
  ShieldCheck,
  Compass,
  Clock,
  Type,
} from 'lucide-react';
import { AmrGuide } from './AmrGuide';
import type { TargetLanguage } from '../types';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';
import { useUiMode } from '../utils/uiMode';
import {
  loadUserPreferences,
  recordFeatureVisit,
  updateUserPreferences,
  type DailyGoalMinutes,
} from '../utils/userPreferences';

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
      updateUserPreferences({ onboardingCompleted: true }, window.localStorage);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredDoor(): PreferredDoor | null {
  try {
    const prefs = loadUserPreferences();
    if (
      prefs.preferredDoor === 'quran' ||
      prefs.preferredDoor === 'literacy' ||
      prefs.preferredDoor === 'languages' ||
      prefs.preferredDoor === 'hadith'
    ) {
      return prefs.preferredDoor;
    }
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
      updateUserPreferences({ preferredDoor: door }, window.localStorage);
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
  subAr: string;
  subEn: string;
}

const STARTER_LANGUAGES: LanguagePillOption[] = [
  { code: 'en', flag: '🇬🇧', labelAr: 'إنجليزي', labelEn: 'English', subAr: 'الأكثر طلباً', subEn: 'Most popular' },
  { code: 'de', flag: '🇩🇪', labelAr: 'ألماني', labelEn: 'German', subAr: 'سفر وعمل', subEn: 'Study & work' },
  { code: 'fr', flag: '🇫🇷', labelAr: 'فرنسي', labelEn: 'French', subAr: 'ثقافة ودراسة', subEn: 'Culture & travel' },
  { code: 'es', flag: '🇪🇸', labelAr: 'إسباني', labelEn: 'Spanish', subAr: 'سهل وممتع', subEn: 'Fast & fun' },
  { code: 'it', flag: '🇮🇹', labelAr: 'إيطالي', labelEn: 'Italian', subAr: 'نطق سلس', subEn: 'Melodic & clear' },
];

const DAILY_GOALS: Array<{ minutes: DailyGoalMinutes; emoji: string; labelAr: string; labelEn: string }> = [
  { minutes: 5, emoji: '🌱', labelAr: '٥ دقايق', labelEn: '5 min' },
  { minutes: 10, emoji: '🔥', labelAr: '١٠ دقايق', labelEn: '10 min' },
  { minutes: 15, emoji: '🚀', labelAr: '١٥ دقيقة', labelEn: '15 min' },
];

export interface MascotOnboardingModalProps {
  isOpen: boolean;
  isArabic?: boolean;
  initialTargetLang?: TargetLanguage;
  onSelectDoor: (
    door: PreferredDoor,
    chosenLang?: TargetLanguage,
    options?: { startPlacementTest?: boolean }
  ) => void;
  onSkip: () => void;
}

/**
 * World-class, ultra-calm, zero-friction 3-Step Mascot Onboarding:
 * - Zero walls of text, zero mandatory accounts, zero auto-playing robotic voice.
 * - Live Comfort Mode & Font Size preview right on Slide 1 (instantly adapts UI).
 * - Optional friendly nickname & 1-tap Daily Pace saved locally to `tb.userPrefs.v1`.
 * - Instant 1-tap door entry + optional 1-minute deterministic CEFR entry exam for languages.
 */
export const MascotOnboardingModal: React.FC<MascotOnboardingModalProps> = ({
  isOpen,
  isArabic = true,
  initialTargetLang = 'en',
  onSelectDoor,
  onSkip,
}) => {
  const [uiMode, setUiMode] = useUiMode();
  const isSimple = uiMode === 'simple';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState<string>(() => loadUserPreferences().displayName);
  const [dailyGoal, setDailyGoal] = useState<DailyGoalMinutes>(() => loadUserPreferences().dailyGoalMinutes);
  const [savedPulse, setSavedPulse] = useState(false);
  const [selectedLang, setSelectedLang] = useState<TargetLanguage>(() => {
    const savedLang = loadUserPreferences().targetLanguage as TargetLanguage;
    if (STARTER_LANGUAGES.some((l) => l.code === savedLang)) return savedLang;
    return STARTER_LANGUAGES.some((l) => l.code === initialTargetLang) ? initialTargetLang : 'en';
  });

  if (!isOpen) return null;

  const trimmedName = displayName.trim();

  const flashSavedIndicator = () => {
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1400);
  };

  // Strictly manual tap-to-hear helper (NEVER auto-plays)
  const speakStepGuide = (textAr: string, textEn: string) => {
    try {
      unlockAudio();
      void speakUnified({
        text: isArabic ? textAr : textEn,
        lang: isArabic ? 'ar-EG' : 'en-US',
        rate: isSimple ? 0.86 : 0.92,
        isArabic,
      });
    } catch {
      // Ignore TTS errors on restricted devices
    }
  };

  const handleToggleComfort = (simple: boolean) => {
    setUiMode(simple ? 'simple' : 'standard');
    updateUserPreferences({
      simpleMode: simple,
      fontSize: simple ? 'lg' : 'md',
    });
    flashSavedIndicator();
  };

  const handleNameChange = (val: string) => {
    const clean = val.slice(0, 32);
    setDisplayName(clean);
    updateUserPreferences({ displayName: clean });
  };

  const handlePickDailyGoal = (minutes: DailyGoalMinutes) => {
    setDailyGoal(minutes);
    updateUserPreferences({ dailyGoalMinutes: minutes });
    flashSavedIndicator();
  };

  const handleSkip = () => {
    updateUserPreferences({
      displayName: trimmedName,
      dailyGoalMinutes: dailyGoal,
      simpleMode: isSimple,
      fontSize: isSimple ? 'lg' : 'md',
      onboardingCompleted: true,
    });
    markMascotOnboardingSeen();
    setStep(1);
    onSkip();
  };

  const handlePickDoor = (door: PreferredDoor) => {
    savePreferredDoor(door);
    updateUserPreferences({
      displayName: trimmedName,
      dailyGoalMinutes: dailyGoal,
      preferredDoor: door,
      simpleMode: isSimple,
      fontSize: isSimple ? 'lg' : 'md',
    });
    if (door === 'languages') {
      setStep(3);
      return;
    }
    recordFeatureVisit(door);
    markMascotOnboardingSeen();
    setStep(1);
    onSelectDoor(door);
  };

  const handleConfirmLanguage = (startPlacementTest = false) => {
    savePreferredDoor('languages');
    updateUserPreferences({
      displayName: trimmedName,
      dailyGoalMinutes: dailyGoal,
      preferredDoor: 'languages',
      targetLanguage: selectedLang,
      simpleMode: isSimple,
      fontSize: isSimple ? 'lg' : 'md',
      onboardingCompleted: true,
    });
    markMascotOnboardingSeen();
    setStep(1);
    onSelectDoor('languages', selectedLang, { startPlacementTest });
  };

  const step2HeadingAr = trimmedName
    ? `أهلاً يا ${trimmedName}! تحب تبدأ بإيه النهارده؟`
    : 'تحب تبدأ بإيه النهارده؟';
  const step2HeadingEn = trimmedName
    ? `Welcome, ${trimmedName}! Where would you like to start?`
    : 'What would you like to start with?';

  const step3HeadingAr = trimmedName
    ? `ممتاز يا ${trimmedName}! اختار لغتك الأولى`
    : 'اختار لغة واحدة تبدأ بيها';
  const step3HeadingEn = trimmedName
    ? `Great choice, ${trimmedName}! Pick your first language`
    : 'Pick 1 language to start with';

  return (
    <div
      data-testid="mascot-onboarding-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="fixed inset-0 z-[260] h-[100dvh] w-full max-w-[100vw] overflow-y-auto overflow-x-clip text-[#F8FAFC] flex flex-col justify-between px-4 sm:px-6 pt-safe pb-safe select-none"
      style={{
        backgroundColor: '#070D19',
        backgroundImage:
          step === 1
            ? 'radial-gradient(circle at 50% 18%, rgba(16, 185, 129, 0.16), transparent 52%), radial-gradient(circle at 85% 82%, rgba(34, 211, 238, 0.10), transparent 45%)'
            : step === 2
              ? 'radial-gradient(circle at 50% 14%, rgba(245, 158, 11, 0.14), transparent 48%), radial-gradient(circle at 18% 85%, rgba(16, 185, 129, 0.12), transparent 45%)'
              : 'radial-gradient(circle at 50% 16%, rgba(34, 211, 238, 0.15), transparent 50%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.14), transparent 48%)',
      }}
    >
      {/* Top Bar: Tactile Progress Pill + Saved Badge + Skip */}
      <header className="w-full max-w-md mx-auto pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-label={`الخطوة ${step} من 3`}>
            {[1, 2, 3].map((dot) => (
              <span
                key={dot}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === dot
                    ? 'w-8 bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                    : step > dot
                      ? 'w-2.5 bg-emerald-400/60'
                      : 'w-2.5 bg-slate-700'
                }`}
              />
            ))}
          </div>

          {savedPulse && (
            <span
              data-testid="onboarding-saved-pill"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-black transition-opacity"
            >
              <Check size={12} />
              <span>{isArabic ? 'اتحفظت ✓' : 'Saved ✓'}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          data-testid="onboarding-skip-btn"
          onClick={handleSkip}
          className="min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold text-slate-300 hover:text-white bg-[#131C31]/90 border border-slate-500/25 cursor-pointer active:scale-[0.98] transition"
        >
          {isArabic ? 'تخطي' : 'Skip'}
        </button>
      </header>

      {/* Center Stage */}
      <main className="w-full max-w-md mx-auto flex-1 flex flex-col items-center justify-center py-3">
        {step === 1 && (
          <section
            data-testid="onboarding-slide-1"
            className="w-full flex flex-col items-center text-center gap-4"
          >
            {/* Glowing Frosted Mascot Medallion */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-[36px] bg-gradient-to-tr from-emerald-500/25 via-cyan-400/15 to-amber-400/15 blur-xl opacity-80"
              />
              <div className="relative p-3.5 rounded-[32px] bg-[#111B2E]/95 border border-emerald-400/30 shadow-2xl">
                <AmrGuide mood="welcome" isArabic={isArabic} size={isSimple ? 132 : 120} />
              </div>
            </div>

            {/* Warm Headline + Tap-to-Hear */}
            <div className="space-y-1.5 px-1">
              <h1
                className={`${
                  isSimple ? 'text-[26px] sm:text-[30px]' : 'text-2xl sm:text-[28px]'
                } font-black text-[#F8FAFC] leading-snug tracking-tight`}
              >
                {isArabic ? 'أهلاً بيك في اقرأ — جسر التفكير' : 'Welcome to Thinking Bridge'}
              </h1>
              <p
                className={`${
                  isSimple ? 'text-[17px]' : 'text-sm sm:text-base'
                } font-medium text-[#CBD5E1] leading-relaxed`}
              >
                {isArabic
                  ? 'مساحتك الهادية للقرآن والقراءة واللغات — على مزاجك وبالسرعة اللي تريحك'
                  : 'Your calm offline space for Quran, Literacy & Languages — tailored to your pace'}
              </p>

              <button
                type="button"
                data-testid="onboarding-speak-step-1"
                onClick={() =>
                  speakStepGuide(
                    'أهلاً بيك في اقرأ — جسر التفكير. مساحتك الهادية للقرآن والقراءة واللغات. تقدر تختار الوضع البسيط لو تحب خط أكبر، وبعدها دوس على يلا نبدأ.',
                    'Welcome to Thinking Bridge. Your calm offline space for Quran, Literacy, and Languages. You can pick Simple Mode for larger text, then tap Let us Start.'
                  )
                }
                aria-label={isArabic ? 'اسمع الشرح بصوت واضح' : 'Listen to instructions'}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold cursor-pointer active:scale-95 transition mt-1"
              >
                <Volume2 size={17} />
                <span>{isArabic ? 'اسمع الشرح' : 'Listen'}</span>
              </button>
            </div>

            {/* Live Comfort & Optional Personalization Card */}
            <div className="w-full rounded-3xl bg-[#111B2E]/90 border border-slate-500/20 p-3.5 space-y-3 text-start shadow-xl">
              {/* Live Comfort Switch: Standard vs Simple & Larger Text */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-black text-slate-300 flex items-center gap-1.5">
                    <Type size={14} className="text-emerald-400" />
                    <span>{isArabic ? 'حجم الخط وراحة العين' : 'Reading Comfort'}</span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {isArabic ? 'يتغيّر فوراً' : 'Live preview'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="onboarding-comfort-standard"
                    onClick={() => handleToggleComfort(false)}
                    className={`min-h-[46px] px-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98] ${
                      !isSimple
                        ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                        : 'bg-[#0B1120]/70 border-slate-600/35 text-slate-300 hover:border-slate-400/50'
                    }`}
                  >
                    <span>{isArabic ? 'عادي ومتوازن' : 'Standard'}</span>
                    {!isSimple && <Check size={15} className="text-emerald-400" />}
                  </button>

                  <button
                    type="button"
                    data-testid="onboarding-comfort-simple"
                    onClick={() => handleToggleComfort(true)}
                    className={`min-h-[46px] px-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98] ${
                      isSimple
                        ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                        : 'bg-[#0B1120]/70 border-slate-600/35 text-slate-300 hover:border-slate-400/50'
                    }`}
                  >
                    <Sparkles size={14} className="text-emerald-300 shrink-0" />
                    <span>{isArabic ? 'خط أكبر وهادي' : 'Larger & Calm'}</span>
                    {isSimple && <Check size={15} className="text-emerald-400 shrink-0" />}
                  </button>
                </div>
              </div>

              {/* Optional Local Nickname */}
              <div className="space-y-1">
                <label
                  htmlFor="onboarding-nickname-input"
                  className="text-xs font-bold text-slate-400 block px-1"
                >
                  {isArabic ? 'تحب نناديك بإيه؟ (اختياري — يُحفظ على جهازك فقط)' : 'What should we call you? (Optional — stored locally)'}
                </label>
                <input
                  id="onboarding-nickname-input"
                  data-testid="onboarding-nickname-input"
                  type="text"
                  value={displayName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  maxLength={32}
                  placeholder={isArabic ? 'مثلاً: أحمد، سارة، يا بطل...' : 'e.g. Ahmed, Sara...'}
                  className="w-full min-h-[46px] px-3.5 rounded-2xl bg-[#0B1120]/90 border border-slate-600/40 focus:border-emerald-400 focus:outline-none text-sm font-bold text-[#F8FAFC] placeholder:text-slate-500 transition"
                />
              </div>
            </div>

            {/* Primary Glowing CTA */}
            <button
              type="button"
              data-testid="onboarding-start-btn"
              onClick={() => setStep(2)}
              className="w-full min-h-[60px] px-6 rounded-3xl bg-gradient-to-l from-[#10B981] to-[#059669] hover:from-[#14c88c] hover:to-[#0ea572] text-[#051210] font-black text-xl flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] transition shadow-xl shadow-emerald-500/25"
            >
              <span>{isArabic ? 'يلا نبدأ' : "Let's Start"}</span>
              {isArabic ? <ArrowLeft size={22} /> : <ArrowRight size={22} />}
            </button>
          </section>
        )}

        {step === 2 && (
          <section
            data-testid="onboarding-slide-2"
            className="w-full flex flex-col items-center text-center gap-3.5"
          >
            <div className="p-2 rounded-[26px] bg-[#111B2E]/90 border border-amber-400/25 shadow-lg">
              <AmrGuide mood="pointSettings" isArabic={isArabic} size={86} />
            </div>

            <div className="space-y-1">
              <h1
                className={`${
                  isSimple ? 'text-[24px]' : 'text-xl sm:text-2xl'
                } font-black text-[#F8FAFC] leading-snug`}
              >
                {isArabic ? step2HeadingAr : step2HeadingEn}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#94A3B8]">
                {isArabic
                  ? 'بضغطة واحدة نفتح لك قسمك المفضّل ونحفظه على جهازك'
                  : 'One tap opens your favorite door and remembers it locally'}
              </p>
              <button
                type="button"
                data-testid="onboarding-speak-step-2"
                onClick={() =>
                  speakStepGuide(
                    `${step2HeadingAr} عندك القرآن الكريم، اتعلّم القراءة والكتابة، اتعلّم لغات، أو صحيح البخاري والنحو.`,
                    `${step2HeadingEn} Holy Quran, Reading and Writing, Learn Languages, or Bukhari and Nahw.`
                  )
                }
                aria-label={isArabic ? 'اسمع الاختيارات' : 'Listen to options'}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={16} />
                <span>{isArabic ? 'اسمع الاختيارات' : 'Listen'}</span>
              </button>
            </div>

            {/* 4 Tactile Glass-Depth Doors */}
            <div className="w-full grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                type="button"
                data-testid="onboarding-door-quran"
                onClick={() => handlePickDoor('quran')}
                className="min-h-[126px] p-3.5 rounded-3xl bg-[#111B2E]/95 hover:bg-[#182640] border-2 border-amber-400/35 hover:border-amber-400/70 flex flex-col items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.98] transition shadow-lg"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center">
                  <BookOpen size={26} />
                </div>
                <span className="text-sm sm:text-base font-black text-[#FEF3C7] leading-tight">
                  {isArabic ? 'القرآن الكريم' : 'Holy Quran'}
                </span>
                <span className="text-[11px] font-medium text-amber-200/70 leading-tight">
                  {isArabic ? 'قراءة وحفظ بدون نت' : 'Read & memorize'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-literacy"
                onClick={() => handlePickDoor('literacy')}
                className="min-h-[126px] p-3.5 rounded-3xl bg-[#111B2E]/95 hover:bg-[#182640] border-2 border-emerald-400/35 hover:border-emerald-400/70 flex flex-col items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.98] transition shadow-lg"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 flex items-center justify-center">
                  <PenTool size={26} />
                </div>
                <span className="text-sm sm:text-base font-black text-[#D1FAE5] leading-tight">
                  {isArabic ? 'اتعلّم القراءة والكتابة' : 'Reading & Writing'}
                </span>
                <span className="text-[11px] font-medium text-emerald-200/70 leading-tight">
                  {isArabic ? 'من أول حرف بالصوت' : 'From letter one'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-languages"
                onClick={() => handlePickDoor('languages')}
                className="min-h-[126px] p-3.5 rounded-3xl bg-[#111B2E]/95 hover:bg-[#182640] border-2 border-cyan-400/35 hover:border-cyan-400/70 flex flex-col items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.98] transition shadow-lg"
              >
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 flex items-center justify-center">
                  <Globe size={26} />
                </div>
                <span className="text-sm sm:text-base font-black text-[#CFFAFE] leading-tight">
                  {isArabic ? 'اتعلّم لغات' : 'Learn Languages'}
                </span>
                <span className="text-[11px] font-medium text-cyan-200/70 leading-tight">
                  {isArabic ? 'إنجليزي و٤ لغات' : 'English & 4 more'}
                </span>
              </button>

              <button
                type="button"
                data-testid="onboarding-door-hadith"
                onClick={() => handlePickDoor('hadith')}
                className="min-h-[126px] p-3.5 rounded-3xl bg-[#111B2E]/95 hover:bg-[#182640] border-2 border-sky-400/35 hover:border-sky-400/70 flex flex-col items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.98] transition shadow-lg"
              >
                <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/35 text-sky-300 flex items-center justify-center">
                  <ScrollText size={26} />
                </div>
                <span className="text-sm sm:text-base font-black text-[#E0F2FE] leading-tight">
                  {isArabic ? 'صحيح البخاري والنحو' : 'Bukhari & Nahw'}
                </span>
                <span className="text-[11px] font-medium text-sky-200/70 leading-tight">
                  {isArabic ? 'أحاديث وقواعد سهلة' : 'Hadith & Grammar'}
                </span>
              </button>
            </div>

            {/* Compact 1-Tap Daily Rhythm Selector */}
            <div className="w-full rounded-2xl bg-[#111B2E]/85 border border-slate-500/20 p-2.5 space-y-2">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-300">
                <Clock size={13} className="text-emerald-400" />
                <span>{isArabic ? 'وقتك اليومي المفضّل:' : 'Your gentle daily pace:'}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DAILY_GOALS.map((goal) => {
                  const active = dailyGoal === goal.minutes;
                  return (
                    <button
                      key={goal.minutes}
                      type="button"
                      data-testid={`onboarding-goal-${goal.minutes}`}
                      onClick={() => handlePickDailyGoal(goal.minutes)}
                      className={`min-h-[42px] px-2 rounded-xl border text-xs sm:text-sm font-black flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] transition ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                          : 'bg-[#0B1120]/70 border-slate-600/30 text-slate-300 hover:border-slate-400/50'
                      }`}
                    >
                      <span aria-hidden="true">{goal.emoji}</span>
                      <span>{isArabic ? goal.labelAr : goal.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section
            data-testid="onboarding-slide-3"
            className="w-full flex flex-col items-center text-center gap-4"
          >
            <div className="p-2 rounded-[26px] bg-[#111B2E]/90 border border-cyan-400/25 shadow-lg">
              <AmrGuide mood="excited" isArabic={isArabic} size={92} />
            </div>

            <div className="space-y-1">
              <h1
                className={`${
                  isSimple ? 'text-[24px]' : 'text-xl sm:text-2xl'
                } font-black text-[#F8FAFC] leading-snug`}
              >
                {isArabic ? step3HeadingAr : step3HeadingEn}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#94A3B8]">
                {isArabic
                  ? 'تقدر تبدّل أو تضيف أي لغة تانية بضغطة واحدة في أي وقت'
                  : 'Switch or add any language anytime in one tap'}
              </p>
              <button
                type="button"
                data-testid="onboarding-speak-step-3"
                onClick={() =>
                  speakStepGuide(
                    'اختار لغة واحدة تبدأ بيها: إنجليزي أو ألماني أو فرنسي أو إسباني أو إيطالي، وبعدها اضغط على ابدأ التعلم دلوقتي أو حدّد مستواك في دقيقة.',
                    'Pick one language to start with, then tap Start Learning Now or take the 1-minute level check.'
                  )
                }
                aria-label={isArabic ? 'اسمع التعليمات' : 'Listen to instructions'}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={16} />
                <span>{isArabic ? 'اسمع التعليمات' : 'Listen'}</span>
              </button>
            </div>

            {/* Clean Language Cards */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              {STARTER_LANGUAGES.map((lang, idx) => {
                const isSelected = selectedLang === lang.code;
                const spanFull = idx === 0;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-testid={`onboarding-lang-${lang.code}`}
                    onClick={() => {
                      setSelectedLang(lang.code);
                      updateUserPreferences({ targetLanguage: lang.code });
                      flashSavedIndicator();
                    }}
                    className={`${
                      spanFull ? 'col-span-2' : ''
                    } min-h-[58px] px-4 py-3 rounded-2xl border-2 font-black text-base flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] transition ${
                      isSelected
                        ? 'bg-emerald-500/18 border-[#10B981] text-[#F8FAFC] shadow-lg shadow-emerald-500/15'
                        : 'bg-[#111B2E]/90 border-slate-600/30 text-slate-200 hover:border-slate-400/55'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 text-start">
                      <span aria-hidden="true" className="text-2xl leading-none shrink-0">
                        {lang.flag}
                      </span>
                      <span className="min-w-0">
                        <span className="block leading-tight">
                          {isArabic ? lang.labelAr : lang.labelEn}
                        </span>
                        <span className="block text-[11px] font-semibold text-slate-400 mt-0.5">
                          {isArabic ? lang.subAr : lang.subEn}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#10B981] border-[#10B981] text-[#051210]'
                          : 'border-slate-600'
                      }`}
                    >
                      {isSelected && <Check size={14} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Start + Optional 1-Minute Placement Check */}
            <div className="w-full flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                data-testid="onboarding-confirm-lang-btn"
                onClick={() => handleConfirmLanguage(false)}
                className="w-full min-h-[58px] px-6 rounded-3xl bg-gradient-to-l from-[#10B981] to-[#059669] hover:from-[#14c88c] hover:to-[#0ea572] text-[#051210] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition shadow-xl shadow-emerald-500/25"
              >
                <span>{isArabic ? 'ابدأ التعلم دلوقتي 🚀' : 'Start Learning Now 🚀'}</span>
                {isArabic ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
              </button>

              <button
                type="button"
                data-testid="onboarding-start-placement-btn"
                onClick={() => handleConfirmLanguage(true)}
                className="w-full min-h-[50px] px-4 rounded-2xl bg-[#111B2E]/95 hover:bg-[#182640] border border-cyan-400/35 text-cyan-200 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Compass size={17} className="text-cyan-300 shrink-0" />
                <span>
                  {isArabic ? 'حدّد مستواك في دقيقة (اختياري)' : 'Check your CEFR level in 1 min (Optional)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[40px] text-xs sm:text-sm font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {isArabic ? '→ رجوع لاختيار القسم' : '← Back to doors'}
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Calm Privacy-First Footer */}
      <footer className="w-full max-w-md mx-auto pb-2 flex items-center justify-center gap-1.5 text-center shrink-0">
        <ShieldCheck size={14} className="text-emerald-400/80 shrink-0" />
        <p className="text-[11px] sm:text-xs font-semibold text-slate-400">
          {isArabic
            ? 'مجاني ١٠٠٪ · بدون حساب · اختياراتك محفوظة على جهازك فقط'
            : '100% Free · No Account · Preferences Saved Locally Only'}
        </p>
      </footer>
    </div>
  );
};
