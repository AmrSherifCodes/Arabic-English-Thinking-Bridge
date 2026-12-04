// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Capacitor } from '@capacitor/core';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Globe,
  LayoutGrid,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { usePwaInstall } from '../hooks/usePWAInstall';
import { SupportModal } from './SupportModal';
import { LandingAllFeaturesModal } from './LandingAllFeaturesModal';
import { RescueHelpButton } from './RescueSheetModal';
import { TARGET_LANGUAGE_META } from '../data/languages';
import { loadUserPreferences } from '../utils/userPreferences';
import { setGuideMode } from '../utils/guideMode';
import type { TargetLanguage } from '../types';
import './LandingPage.css';

const isTargetLanguage = (code: string): code is TargetLanguage =>
  Object.prototype.hasOwnProperty.call(TARGET_LANGUAGE_META, code);

const APK_V12_DOWNLOAD_URL =
  'https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/releases/download/v14.1.0/ThinkingBridge-v14.1.0.apk';

export interface LandingPageProps {
  onLaunchApp: () => void;
  isArabic?: boolean;
  returningLevel?: string | null;
  currentLevel?: string;
  targetLang?: TargetLanguage;
  onOpenLanguages?: () => void;
  onOpenStory?: () => void;
  onOpenZombieStory?: () => void;
  onOpenQuran?: () => void;
  onOpenHadith?: () => void;
  onOpenNahw?: () => void;
  onOpenLiteracy?: () => void;
  onOpenExam?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenSettings?: () => void;
  onOpenDictionary?: () => void;
  onOpenRescue?: () => void;
}

export function LandingPage({
  onLaunchApp,
  returningLevel = null,
  currentLevel = 'A1',
  targetLang,
  onOpenLanguages,
  onOpenStory,
  onOpenZombieStory,
  onOpenQuran,
  onOpenHadith,
  onOpenNahw,
  onOpenLiteracy,
  onOpenExam,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenDictionary,
  onOpenRescue,
}: LandingPageProps) {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'ar';
  const isAr = lang.startsWith('ar');
  const isNative = Capacitor.isNativePlatform();

  const [allFeaturesOpen, setAllFeaturesOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [iosHintNotice, setIosHintNotice] = useState(false);

  const { isInstallable, triggerInstall, showIosHint } = usePwaInstall();

  const effectiveTargetLang = useMemo<TargetLanguage>(() => {
    if (targetLang && isTargetLanguage(targetLang)) {
      return targetLang;
    }
    const stored = loadUserPreferences().targetLanguage;
    if (stored && isTargetLanguage(stored)) {
      return stored;
    }
    return 'en';
  }, [targetLang]);

  const langMeta = TARGET_LANGUAGE_META[effectiveTargetLang] || TARGET_LANGUAGE_META.en;
  const cefrBadge = returningLevel || currentLevel || 'A1';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = isAr ? 'ar' : 'en';
  }, [isAr]);

  const handleLaunchApp = useCallback(() => {
    onLaunchApp();
  }, [onLaunchApp]);

  const safeAction = useCallback(
    (fn?: () => void) => {
      if (fn) fn();
      else onLaunchApp();
    },
    [onLaunchApp]
  );

  const handleToggleUiLanguage = useCallback(() => {
    const nextLang = isAr ? 'en' : 'ar';
    void i18n.changeLanguage(nextLang);
    setGuideMode(nextLang === 'en' ? 'english_guided' : 'egyptian_ar');
  }, [i18n, isAr]);

  const handleTriggerPwaInstall = useCallback(() => {
    if (showIosHint) {
      setIosHintNotice((v) => !v);
    } else if (isInstallable) {
      void triggerInstall();
    } else {
      handleLaunchApp();
    }
  }, [showIosHint, isInstallable, triggerInstall, handleLaunchApp]);

  return (
    <div
      className={`egyptian-landing landing-hub-root ${isAr ? 'font-arabic' : 'font-sans-en'}`}
      dir={isAr ? 'rtl' : 'ltr'}
      lang={isAr ? 'ar' : 'en'}
    >
      {/* ================= COMPACT SAFE-AREA HEADER ================= */}
      <header className="nav">
        <div className="nav-inner">
          <a
            href="#top"
            className="brand shrink-0"
            aria-label={isAr ? 'جسر التفكير — الرئيسية' : 'Thinking Bridge — Home'}
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17h18M5 17V9l7-5 7 5v8" />
                <path d="M9 17v-4a3 3 0 0 1 6 0v4" />
              </svg>
            </span>
            <span className="truncate">{isAr ? 'جسر التفكير' : 'Thinking Bridge'}</span>
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="landing-lang-toggle"
              onClick={handleToggleUiLanguage}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[42px] min-w-[44px] rounded-2xl border border-[#22D3EE]/50 bg-[#0F172A]/90 text-[#22D3EE] text-xs font-black hover:bg-[#22D3EE] hover:text-[#0B1120] transition whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <Globe size={14} className="shrink-0" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>

            <RescueHelpButton
              isArabic={isAr}
              onClick={() => {
                if (onOpenRescue) onOpenRescue();
                else setAllFeaturesOpen(true);
              }}
            />
          </div>
        </div>
      </header>

      {/* ================= ZERO-SCROLL SINGLE-SCREEN MOBILE HUB ================= */}
      <main className="landing-hub-main">
        <div className="landing-hub-card">
          {/* Quick Language / CEFR Pill + Offline Trust Pill */}
          <div className="flex flex-wrap items-center justify-center gap-2 w-full">
            <button
              type="button"
              data-testid="landing-lang-cefr-pill"
              onClick={() => safeAction(onOpenLanguages)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full bg-[#131C31] hover:bg-[#1B2742] border border-[#22D3EE]/40 text-[#E2E8F0] text-xs font-bold transition cursor-pointer"
            >
              <span aria-hidden="true">{langMeta.flag}</span>
              <span>{isAr ? langMeta.nameAr : langMeta.nameEn}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#22D3EE]/20 text-[#22D3EE] text-[10px] font-black">
                {cefrBadge}
              </span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#34D399] text-xs font-bold">
              <ShieldCheck size={14} className="shrink-0" />
              <span>{isAr ? 'مجاني · بدون نت' : 'Free · Offline'}</span>
            </div>
          </div>

          {/* High-Signal Headline + 1-Line Value Prop */}
          <div className="text-center space-y-1.5 w-full">
            <h1 className="landing-hub-title">
              {isAr ? 'فكّر بالإنجليزي،' : 'Think in English,'}{' '}
              <span className="accent">
                {isAr ? 'مش تترجم.' : "don't translate."}
              </span>
            </h1>

            <p className="landing-hub-sub">
              {isAr
                ? '٥ لغات عالمية، قصص تفاعلية، القرآن، البخاري، والنحو — كلها بدون إنترنت.'
                : '5 global languages, interactive stories & offline drills — 100% free.'}
            </p>
          </div>

          {/* Ultra-Compact Single-Row Stats Strip */}
          <div
            className="grid grid-cols-4 gap-1.5 w-full rounded-2xl border border-slate-700/60 bg-[#11192B]/90 px-2 py-2 text-center"
            aria-label={isAr ? 'إحصائيات التطبيق' : 'App Highlights'}
          >
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-[#22D3EE] leading-tight">
                {isAr ? '٥' : '5'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold text-[#CBD5E1] truncate">
                {isAr ? 'لغات' : 'Langs'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-[#10B981] leading-tight">
                {isAr ? '٢٧' : '27'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold text-[#CBD5E1] truncate">
                {isAr ? 'درس' : 'Lessons'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-[#F59E0B] leading-tight">
                {isAr ? '٤٠٩٠' : '4090'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold text-[#CBD5E1] truncate">
                {isAr ? 'بطاقة' : 'Cards'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-white leading-tight">
                {isAr ? '٠' : '$0'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold text-[#CBD5E1] truncate">
                {isAr ? 'تكلفة' : 'Cost'}
              </div>
            </div>
          </div>

          {/* Thumb-Zone Action Stack */}
          <div className="flex flex-col gap-2.5 w-full">
            <button
              type="button"
              data-testid={returningLevel ? 'landing-continue-returning-btn' : 'landing-start-learning-btn'}
              onClick={handleLaunchApp}
              className="w-full min-h-[54px] px-5 py-3 rounded-2xl text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
            >
              <span>
                {returningLevel
                  ? isAr
                    ? `كمّل من مكان ما وقفت (${returningLevel})`
                    : `Continue Learning (${returningLevel})`
                  : isAr
                    ? 'ابدأ التعلم مجاناً'
                    : 'Start Learning Free'}
              </span>
              <ArrowRight size={18} className={isAr ? 'rotate-180 shrink-0' : 'shrink-0'} />
            </button>

            <button
              type="button"
              data-testid="landing-zombie-story-btn"
              onClick={() => safeAction(onOpenZombieStory || onOpenStory)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-amber-400/45 flex items-center justify-between gap-2 text-start cursor-pointer active:scale-[0.98] transition"
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(225, 29, 72, 0.14))',
              }}
            >
              <span className="min-w-0 flex items-center gap-2">
                <span aria-hidden="true" className="text-base shrink-0">☣️</span>
                <span className="truncate text-xs sm:text-sm font-black text-amber-200">
                  {isAr ? 'العبور الأخير — قصة الزومبي (٥ لغات)' : 'The Last Crossing — Zombie Story'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black shrink-0">
                <Sparkles size={11} />
                <span>{isAr ? 'جديد' : 'NEW'}</span>
              </span>
            </button>

            <button
              type="button"
              data-testid="landing-all-features-btn"
              onClick={() => setAllFeaturesOpen(true)}
              className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1A2642] border border-[#22D3EE]/40 text-white flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <span className="flex items-center gap-2 min-w-0">
                <LayoutGrid size={18} className="text-[#22D3EE] shrink-0" />
                <span className="text-xs sm:text-sm font-black truncate">
                  {isAr ? 'كل الأقسام والمميزات' : 'All Features & Menu'}
                </span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE] text-[11px] font-black shrink-0">
                {isAr ? '١٤ قسم' : '14'}
              </span>
            </button>
          </div>
        </div>
      </main>

      {/* ================= ULTRA-COMPACT SAFE-AREA FOOTER ================= */}
      <footer className="landing-hub-footer">
        <div className="flex items-center justify-between gap-2 w-full max-w-[460px] sm:max-w-[520px] mx-auto px-4 text-[11px] font-semibold text-[#94A3B8]">
          <span className="truncate">
            © {new Date().getFullYear()} {isAr ? 'عمرو شريف · مجاني ومفتوح المصدر' : 'Amr Sherif · Free & Open Source'}
          </span>

          {!isNative && (
            <a
              href={APK_V12_DOWNLOAD_URL}
              download="ThinkingBridge-v14.1.0.apk"
              className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl bg-[#131C31] border border-emerald-400/35 text-emerald-300 font-black hover:bg-emerald-500/15 transition shrink-0"
            >
              <Smartphone size={13} />
              <span>APK v14.1</span>
            </a>
          )}
        </div>

        {iosHintNotice && showIosHint && (
          <div className="text-center text-[11px] font-bold text-[#22D3EE] px-4 pt-1">
            {isAr
              ? 'في سفاري: اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية"'
              : 'In Safari: tap Share then "Add to Home Screen"'}
          </div>
        )}
      </footer>

      {/* ================= COMPACT ALL-FEATURES POP-UP MODAL ================= */}
      <LandingAllFeaturesModal
        isOpen={allFeaturesOpen}
        onClose={() => setAllFeaturesOpen(false)}
        isArabic={isAr}
        targetLang={effectiveTargetLang}
        apkDownloadUrl={APK_V12_DOWNLOAD_URL}
        isInstallable={isInstallable}
        showIosHint={showIosHint}
        onTriggerPwaInstall={handleTriggerPwaInstall}
        onLaunchApp={handleLaunchApp}
        onOpenLanguages={() => safeAction(onOpenLanguages)}
        onOpenStory={() => safeAction(onOpenStory)}
        onOpenZombieStory={() => safeAction(onOpenZombieStory || onOpenStory)}
        onOpenQuran={() => safeAction(onOpenQuran)}
        onOpenHadith={() => safeAction(onOpenHadith)}
        onOpenNahw={() => safeAction(onOpenNahw)}
        onOpenLiteracy={() => safeAction(onOpenLiteracy)}
        onOpenExam={() => safeAction(onOpenExam)}
        onOpenLeaderboard={() => safeAction(onOpenLeaderboard)}
        onOpenSettings={() => safeAction(onOpenSettings)}
        onOpenRescue={() => safeAction(onOpenRescue)}
        onOpenDictionary={() => safeAction(onOpenDictionary)}
        onOpenSupport={() => setSupportOpen(true)}
      />

      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        isArabic={isAr}
      />
    </div>
  );
}
