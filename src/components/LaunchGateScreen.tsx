// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Globe, Volume2, ArrowRight, ArrowLeft, Sparkles, LayoutGrid, BookOpen, PenTool } from 'lucide-react';
import { AmrGuide } from './AmrGuide';
import { DownloadsBadge } from './DownloadsBadge';
import { TrySomethingNewCard } from './TrySomethingNewCard';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';
import { useUiMode } from '../utils/uiMode';
import type { DiscoveryFeatureId } from '../utils/userPreferences';

export const LAUNCH_GATE_SEEN_KEY = 'tb.launchGateSeen.v1';

export function hasSeenLaunchGate(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(LAUNCH_GATE_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markLaunchGateSeen(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LAUNCH_GATE_SEEN_KEY, 'true');
    }
  } catch {
    // Ignore storage errors
  }
}

function OpenMushafIcon({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M24 12C19.5 9.2 13 8.5 7 9.5V35.5C13 34.5 19.5 35.2 24 38C28.5 35.2 35 34.5 41 35.5V9.5C35 8.5 28.5 9.2 24 12Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="rgba(11, 17, 32, 0.14)"
      />
      <path d="M24 12V38" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M12 17H19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 23H19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M29 17H36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M29 23H36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M20 42L24 38L28 42"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface LaunchGateScreenProps {
  isArabic?: boolean;
  onSelectLanguages: () => void;
  onSelectQuran: () => void;
  onSelectHadith?: () => void;
  onSelectNahw?: () => void;
  onSelectLiteracy?: () => void;
  onLaunchDiscoveryFeature?: (featureId: DiscoveryFeatureId) => void;
  onClose?: () => void;
}

export const LaunchGateScreen: React.FC<LaunchGateScreenProps> = ({
  isArabic = true,
  onSelectLanguages,
  onSelectQuran,
  onSelectHadith,
  onSelectNahw,
  onSelectLiteracy,
  onLaunchDiscoveryFeature,
  onClose,
}) => {
  const [uiMode, setUiMode] = useUiMode();
  const isSimple = uiMode === 'simple';

  const greetingText = isArabic
    ? 'أهلاً بك! اختر طريقك بضغطة واحدة.'
    : 'Welcome! Pick where to begin in one tap.';

  const speakPrompt = (text: string, lang: 'ar' | 'en') => {
    try {
      unlockAudio();
      void speakUnified({
        text,
        lang: lang === 'ar' ? 'ar-EG' : 'en-US',
        rate: 0.9,
      });
    } catch {
      // Ignore TTS errors on restricted browsers
    }
  };

  // No auto-playing robotic TTS voice on mount — user taps any speaker icon intentionally.

  const handleOpenLanguages = () => {
    markLaunchGateSeen();
    onSelectLanguages();
  };

  const handleOpenQuran = () => {
    markLaunchGateSeen();
    onSelectQuran();
  };

  const handleOpenHadith = () => {
    markLaunchGateSeen();
    onSelectHadith?.();
  };

  const handleOpenNahw = () => {
    markLaunchGateSeen();
    onSelectNahw?.();
  };

  const handleOpenLiteracy = () => {
    markLaunchGateSeen();
    onSelectLiteracy?.();
  };

  if (isSimple) {
    return (
      <div
        data-testid="launch-gate-screen"
        dir={isArabic ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[220] h-[100dvh] w-full max-w-[100vw] overflow-y-auto overflow-x-hidden flex flex-col px-4 sm:px-6 pt-safe pb-safe select-none"
        style={{ backgroundColor: '#0B1120', color: '#F8FAFC' }}
      >
        {/* Top Bar: Clean Mode Switch + Audio + Optional Back */}
        <header className="w-full max-w-lg mx-auto pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="h-11 px-3.5 rounded-full border border-slate-400/20 bg-[#131C31] text-[#F8FAFC] font-bold text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
              >
                {isArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
                <span>{isArabic ? 'رجوع' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="launch-gate-speak-greeting"
              onClick={() => speakPrompt(greetingText, isArabic ? 'ar' : 'en')}
              aria-label={isArabic ? 'استمع للترحيب' : 'Listen to greeting'}
              className="h-11 w-11 rounded-full border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
            >
              <Volume2 size={20} />
            </button>
          </div>

          <button
            type="button"
            data-testid="launch-gate-mode-toggle"
            onClick={() => setUiMode('standard')}
            className="h-11 px-3.5 rounded-full border border-slate-400/25 bg-[#131C31] text-[#E2E8F0] font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
          >
            <LayoutGrid size={15} className="text-slate-400 shrink-0" />
            <span>{isArabic ? 'الوضع العادي' : 'Standard Mode'}</span>
          </button>
        </header>

        {/* Calm Greeting */}
        <div className="w-full max-w-lg mx-auto pt-2 pb-4 flex items-center gap-3.5 shrink-0">
          <AmrGuide mood="welcome" isArabic={isArabic} size={64} />
          <div className="min-w-0 text-start space-y-1">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300/90">
              <Sparkles size={14} />
              <span>{isArabic ? 'الوضع البسيط' : 'Simple Mode'}</span>
            </span>
            <h1 className="text-[22px] sm:text-[24px] font-bold text-[#F8FAFC] leading-relaxed">
              {greetingText}
            </h1>
          </div>
        </div>

        {/* Clean Single-Column Cards — 1 Clear 56px Primary Action per Card */}
        <main className="w-full max-w-lg mx-auto flex-1 flex flex-col gap-4 pb-6">
          {/* Featured Voice-Guided Card: Learn Reading & Writing */}
          <section
            data-testid="launch-gate-simple-literacy-card"
            className="rounded-3xl p-5 bg-[#131C31] border-2 border-emerald-400/35 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 12px 32px rgba(2, 6, 23, 0.45)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                  <PenTool size={30} strokeWidth={2.2} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                    {isArabic ? 'اتعلّم القراءة والكتابة' : 'Learn Reading & Writing'}
                  </h2>
                  <p className="text-[17px] text-[#CBD5E1] leading-relaxed">
                    {isArabic
                      ? 'من أول حرف لحد ما تقرأ وتكتب لوحدك'
                      : 'From the first letter to reading and writing independently'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="launch-gate-speak-literacy"
                aria-label={isArabic ? 'اسمع شرح اتعلّم القراءة والكتابة' : 'Hear Learn Reading and Writing'}
                onClick={() =>
                  speakPrompt(
                    isArabic
                      ? 'اتعلّم القراءة والكتابة، من أول حرف لحد ما تقرأ وتكتب لوحدك. دوس على الزرار الأخضر عشان تبدأ.'
                      : 'Learn Reading and Writing. Tap the green button to start from the first letter.',
                    isArabic ? 'ar' : 'en'
                  )
                }
                className="h-12 w-12 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={22} />
              </button>
            </div>
            <button
              type="button"
              data-testid="launch-gate-literacy"
              onClick={handleOpenLiteracy}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              style={{ boxShadow: '0 8px 20px rgba(16, 185, 129, 0.24)' }}
            >
              <span>{isArabic ? 'ابدأ من أول حرف' : 'Start From Letter One'}</span>
            </button>
          </section>

          {/* Card 1: Learn Languages */}
          <section
            className="rounded-3xl p-5 bg-[#131C31] border border-emerald-400/20 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 12px 32px rgba(2, 6, 23, 0.42)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/12 border border-emerald-400/20 flex items-center justify-center text-emerald-300 shrink-0">
                  <Globe size={30} strokeWidth={2} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                    {isArabic ? 'تعلّم اللغات' : 'Learn Languages'}
                  </h2>
                  <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                    {isArabic ? 'دروس هادئة وواضحة خطوة بخطوة' : 'Calm, clear step-by-step lessons'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="launch-gate-speak-languages"
                aria-label={isArabic ? 'استمع لخيار تعلم اللغات' : 'Hear Learn Languages'}
                onClick={() =>
                  speakPrompt(
                    isArabic ? 'تعلم اللغات. اضغط على ابدأ التعلم.' : 'Learn Languages. Tap Start Learning.',
                    isArabic ? 'ar' : 'en'
                  )
                }
                className="h-11 w-11 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={20} />
              </button>
            </div>
            <button
              type="button"
              data-testid="launch-gate-languages"
              onClick={handleOpenLanguages}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              style={{ boxShadow: '0 8px 20px rgba(16, 185, 129, 0.24)' }}
            >
              <span>{isArabic ? 'ابدأ التعلم' : 'Start Learning'}</span>
            </button>
          </section>

          {/* Card 2: Holy Quran */}
          <section
            className="rounded-3xl p-5 bg-[#131C31] border border-amber-400/20 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 12px 32px rgba(2, 6, 23, 0.42)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/12 border border-amber-400/20 flex items-center justify-center text-amber-300 shrink-0">
                  <OpenMushafIcon size={32} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                    {isArabic ? 'القرآن الكريم' : 'Holy Quran'}
                  </h2>
                  <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                    {isArabic ? 'قراءة واستماع وحفظ بدون إنترنت' : 'Read, listen, and memorize offline'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="launch-gate-speak-quran"
                aria-label={isArabic ? 'استمع لخيار القرآن الكريم' : 'Hear Quran Hifz'}
                onClick={() =>
                  speakPrompt(
                    isArabic ? 'القرآن الكريم. اضغط على افتح المصحف.' : 'Holy Quran. Tap Open Mushaf.',
                    isArabic ? 'ar' : 'en'
                  )
                }
                className="h-11 w-11 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={20} />
              </button>
            </div>
            <button
              type="button"
              data-testid="launch-gate-quran"
              onClick={handleOpenQuran}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              style={{ boxShadow: '0 8px 20px rgba(245, 158, 11, 0.2)' }}
            >
              <span>{isArabic ? 'افتح المصحف' : 'Open Mushaf'}</span>
            </button>
          </section>

          {/* Card 4: Sahih al-Bukhari */}
          <section
            data-testid="launch-gate-sunnah-nahw"
            className="rounded-3xl p-5 bg-[#131C31] border border-slate-400/15 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.36)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center text-amber-300 shrink-0">
                  <BookOpen size={28} strokeWidth={2} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                    {isArabic ? 'صحيح البخاري' : 'Sahih al-Bukhari'}
                  </h2>
                  <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                    {isArabic ? 'الأحاديث النبوية بخط واضح ومريح' : 'Prophetic traditions with clear reading'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="launch-gate-speak-hadith"
                aria-label={isArabic ? 'استمع لخيار صحيح البخاري' : 'Hear Sahih al-Bukhari'}
                onClick={() =>
                  speakPrompt(
                    isArabic
                      ? 'صحيح البخاري. الأحاديث النبوية بخط واضح ومريح. اضغط على افتح صحيح البخاري.'
                      : 'Sahih al-Bukhari. Tap Open Sahih al-Bukhari.',
                    isArabic ? 'ar' : 'en'
                  )
                }
                className="h-11 w-11 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={20} />
              </button>
            </div>
            <button
              type="button"
              data-testid="launch-gate-hadith"
              onClick={handleOpenHadith}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#1B2742] hover:bg-[#233254] border border-amber-400/25 text-[#FEF3C7] font-bold text-[18px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <span>{isArabic ? 'افتح صحيح البخاري' : 'Open Sahih al-Bukhari'}</span>
            </button>
          </section>

          {/* Card 5: Arabic Grammar (Nahw) */}
          <section
            className="rounded-3xl p-5 bg-[#131C31] border border-slate-400/15 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.36)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0">
                  <PenTool size={26} strokeWidth={2} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                    {isArabic ? 'تعلّم النحو' : 'Learn Nahw'}
                  </h2>
                  <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                    {isArabic ? 'قواعد اللغة العربية بأسلوب مبسّط' : 'Arabic grammar made clear and easy'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="launch-gate-speak-nahw"
                aria-label={isArabic ? 'استمع لخيار تعلّم النحو' : 'Hear Learn Nahw'}
                onClick={() =>
                  speakPrompt(
                    isArabic
                      ? 'تعلّم النحو. قواعد اللغة العربية بأسلوب مبسّط. اضغط على افتح دروس النحو.'
                      : 'Learn Arabic Grammar. Tap Open Grammar Lessons.',
                    isArabic ? 'ar' : 'en'
                  )
                }
                className="h-11 w-11 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              >
                <Volume2 size={20} />
              </button>
            </div>
            <button
              type="button"
              data-testid="launch-gate-nahw"
              onClick={handleOpenNahw}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#1B2742] hover:bg-[#233254] border border-sky-400/25 text-[#E0F2FE] font-bold text-[18px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <span>{isArabic ? 'افتح دروس النحو' : 'Open Grammar Lessons'}</span>
            </button>
          </section>

          {onLaunchDiscoveryFeature && (
            <TrySomethingNewCard
              isArabic={isArabic}
              onLaunchFeature={(featureId) => {
                markLaunchGateSeen();
                onLaunchDiscoveryFeature(featureId);
              }}
            />
          )}

          <footer className="w-full pt-1 pb-2 text-center">
            <p className="text-[15px] font-medium text-[#94A3B8]">
              {isArabic ? 'مجاني بالكامل · يعمل بدون إنترنت' : '100% Free · Works Offline'}
            </p>
          </footer>
        </main>
      </div>
    );
  }

  return (
    <div
      data-testid="launch-gate-screen"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[220] h-[100dvh] w-full max-w-[100vw] overflow-y-auto overflow-x-hidden flex flex-col px-4 sm:px-6 pt-safe pb-safe select-none"
      style={{ backgroundColor: '#0B1120', color: '#F8FAFC' }}
    >
      {/* Top Anchor: Row 1 Utility Bar (Uniform RTL Back + Audio + Simple Toggle) + Row 2 Greeting */}
      <header className="w-full max-w-lg mx-auto pt-3 pb-1 flex flex-col gap-2.5 shrink-0">
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="h-11 px-3.5 rounded-2xl border border-slate-500/35 bg-[#1B2742] text-[#F8FAFC] font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition shrink-0"
              >
                {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
                <span>{isArabic ? 'رجوع' : 'Back'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="launch-gate-speak-greeting"
              onClick={() => speakPrompt(greetingText, isArabic ? 'ar' : 'en')}
              aria-label={isArabic ? 'استمع للترحيب' : 'Listen to greeting'}
              className="h-11 w-11 rounded-2xl border border-[#10B981]/45 bg-[#131C31] text-[#10B981] flex items-center justify-center cursor-pointer active:scale-[0.98] transition shrink-0"
            >
              <Volume2 size={20} />
            </button>
          </div>

          <button
            type="button"
            data-testid="launch-gate-mode-toggle"
            onClick={() => setUiMode('simple')}
            aria-label={isArabic ? 'تفعيل الوضع البسيط' : 'Enable Simple Mode'}
            className="h-11 px-3.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-300 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            <Sparkles size={14} className="shrink-0" />
            <span>{isArabic ? 'الوضع البسيط' : 'Simple Mode'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <AmrGuide mood="welcome" isArabic={isArabic} size={54} />
          <div className="min-w-0 flex-1 text-start">
            <h1 className="text-base sm:text-xl font-black text-[#F8FAFC] leading-snug">
              {greetingText}
            </h1>
          </div>
        </div>
      </header>

      {/* Center Stage: 3 Calm Top-Level Cards (Languages, Quran, Adult Literacy) + Sunnah & Nahw */}
      <main className="w-full max-w-lg mx-auto py-3 flex flex-col gap-3 shrink-0">
        {/* Card 1: Learn Languages */}
        <div
          role="button"
          tabIndex={0}
          data-testid="launch-gate-languages"
          onClick={handleOpenLanguages}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenLanguages();
            }
          }}
          className="w-full rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-3.5 cursor-pointer bg-[#131C31] hover:bg-[#17233B] border border-emerald-400/30 transition active:scale-[0.99]"
          style={{
            boxShadow: '0 8px 24px rgba(2, 6, 23, 0.36)',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1 text-start">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0 text-emerald-300">
              <Globe size={34} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-black text-[#F8FAFC] leading-tight">
                {isArabic ? 'تعلم اللغات' : 'Learn Languages'}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#CBD5E1] mt-1">
                {isArabic ? 'جسر التفكير · إنجليزي و4 لغات' : 'Thinking Bridge · English & more'}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="launch-gate-speak-languages"
            aria-label={isArabic ? 'استمع لخيار تعلم اللغات' : 'Hear Learn Languages'}
            onClick={(e) => {
              e.stopPropagation();
              speakPrompt(
                isArabic
                  ? 'تعلم اللغات. اضغط هنا لبدء جسر التفكير.'
                  : 'Learn Languages. Tap here to start Thinking Bridge.',
                isArabic ? 'ar' : 'en'
              );
            }}
            className="min-h-[48px] min-w-[48px] rounded-2xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
          >
            <Volume2 size={22} />
          </button>
        </div>

        {/* Card 2: Quran Hifz Sanctuary (Direct In-App Route /quran) */}
        <div
          role="button"
          tabIndex={0}
          data-testid="launch-gate-quran"
          onClick={handleOpenQuran}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenQuran();
            }
          }}
          className="w-full rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-3.5 cursor-pointer bg-[#131C31] hover:bg-[#17233B] border border-amber-400/30 transition active:scale-[0.99]"
          style={{
            boxShadow: '0 8px 24px rgba(2, 6, 23, 0.36)',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1 text-start">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center shrink-0 text-amber-300">
              <OpenMushafIcon size={36} />
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-black text-[#F8FAFC] leading-tight">
                {isArabic ? 'القرآن الكريم' : 'Quran Hifz'}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#CBD5E1] mt-1">
                {isArabic ? 'قراءة واستماع وحفظ بدون إنترنت' : 'Quran Hifz Sanctuary · Offline'}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="launch-gate-speak-quran"
            aria-label={isArabic ? 'استمع لخيار القرآن الكريم' : 'Hear Quran Hifz'}
            onClick={(e) => {
              e.stopPropagation();
              speakPrompt(
                isArabic
                  ? 'القرآن الكريم. اضغط هنا لفتح ملاذ حفظ القرآن.'
                  : 'Quran Hifz. Tap here to open Quran Hifz Sanctuary.',
                isArabic ? 'ar' : 'en'
              );
            }}
            className="min-h-[48px] min-w-[48px] rounded-2xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/25 text-amber-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
          >
            <Volume2 size={22} />
          </button>
        </div>

        {/* Card 3: Top-Level Adult Literacy Card (Promoted out of Sunnah & Nahw) */}
        <div
          role="button"
          tabIndex={0}
          data-testid="launch-gate-literacy"
          onClick={handleOpenLiteracy}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenLiteracy();
            }
          }}
          className="w-full rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-3.5 cursor-pointer bg-[#131C31] hover:bg-[#17233B] border border-teal-400/30 transition active:scale-[0.99]"
          style={{
            boxShadow: '0 8px 24px rgba(2, 6, 23, 0.36)',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1 text-start">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center shrink-0 text-teal-300">
              <PenTool size={32} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-black text-[#F8FAFC] leading-tight">
                {isArabic ? 'اتعلّم القراءة والكتابة' : 'Learn Reading & Writing'}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#CBD5E1] mt-1">
                {isArabic ? 'من أول حرف لحد ما تقرأ وتكتب لوحدك' : 'From the first letter to independent reading'}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="launch-gate-speak-literacy"
            aria-label={isArabic ? 'استمع لخيار اتعلّم القراءة والكتابة' : 'Hear Learn Reading and Writing'}
            onClick={(e) => {
              e.stopPropagation();
              speakPrompt(
                isArabic
                  ? 'اتعلّم القراءة والكتابة، من أول حرف لحد ما تقرأ وتكتب لوحدك.'
                  : 'Learn Reading and Writing, from the first letter.',
                isArabic ? 'ar' : 'en'
              );
            }}
            className="min-h-[48px] min-w-[48px] rounded-2xl bg-teal-500/12 hover:bg-teal-500/20 border border-teal-400/25 text-teal-300 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
          >
            <Volume2 size={22} />
          </button>
        </div>

        {/* Compact 4th Slot: Sunnah & Arabic Grammar (السنة والنحو) */}
        <section
          data-testid="launch-gate-sunnah-nahw"
          aria-label={isArabic ? 'السنة والنحو' : 'Sunnah & Arabic Grammar'}
          className="w-full rounded-[24px] p-3.5 sm:p-4 border border-slate-400/20 bg-[#131C31]/95 shrink-0"
          style={{
            boxShadow: '0 8px 24px rgba(2, 6, 23, 0.36)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
            <h2 className="text-sm sm:text-base font-black text-[#F8FAFC] leading-tight">
              {isArabic ? 'السنة والنحو' : 'Sunnah & Arabic Grammar'}
            </h2>
            <span className="text-[11px] font-bold text-[#94A3B8] shrink-0">
              {isArabic ? 'علوم شرعية ولغوية' : 'Hadith & Grammar'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              data-testid="launch-gate-hadith"
              onClick={handleOpenHadith}
              className="min-h-[50px] w-full px-3 py-2.5 rounded-2xl border border-amber-400/25 bg-[#1B2742] hover:bg-[#233254] text-[#FEF3C7] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition text-center"
            >
              <span aria-hidden="true">📜</span>
              <span className="truncate">{isArabic ? 'صحيح البخاري' : 'Sahih al-Bukhari'}</span>
            </button>

            <button
              type="button"
              data-testid="launch-gate-nahw"
              onClick={handleOpenNahw}
              className="min-h-[50px] w-full px-3 py-2.5 rounded-2xl border border-sky-400/25 bg-[#1B2742] hover:bg-[#233254] text-[#E0F2FE] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition text-center"
            >
              <span aria-hidden="true">✍️</span>
              <span className="truncate">{isArabic ? 'تعلّم النحو' : 'Learn Nahw'}</span>
            </button>
          </div>
        </section>

        {onLaunchDiscoveryFeature && (
          <TrySomethingNewCard
            isArabic={isArabic}
            onLaunchFeature={(featureId) => {
              markLaunchGateSeen();
              onLaunchDiscoveryFeature(featureId);
            }}
          />
        )}
      </main>

      {/* Subtle Footer Tag */}
      <footer className="w-full max-w-lg mx-auto mt-auto pt-3 pb-6 flex flex-wrap items-center justify-center gap-2 text-center shrink-0">
        <p className="text-xs font-bold text-[#CBD5E1]/80">
          {isArabic ? 'مجاني 100% · يعمل بدون إنترنت' : '100% Free · Works Offline'}
        </p>
        <DownloadsBadge isArabic={isArabic} variant="subtle" />
      </footer>
    </div>
  );
};
