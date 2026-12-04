// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  X,
  Compass,
  Globe,
  BookOpen,
  Biohazard,
  BookMarked,
  ScrollText,
  GraduationCap,
  PenTool,
  Award,
  Trophy,
  Settings,
  HelpCircle,
  BookA,
  Smartphone,
  Download,
  Heart,
  Github,
  FileText,
  Youtube,
  LayoutGrid,
} from 'lucide-react';
import { DownloadsBadge } from './DownloadsBadge';
import { TARGET_LANGUAGE_META } from '../data/languages';
import type { TargetLanguage } from '../types';

export interface LandingAllFeaturesModalProps {
  isOpen: boolean;
  onClose: () => void;
  isArabic: boolean;
  targetLang: TargetLanguage;
  apkDownloadUrl: string;
  isInstallable?: boolean;
  showIosHint?: boolean;
  onTriggerPwaInstall?: () => void;
  onLaunchApp: () => void;
  onOpenLanguages: () => void;
  onOpenStory: () => void;
  onOpenZombieStory: () => void;
  onOpenQuran: () => void;
  onOpenHadith: () => void;
  onOpenNahw: () => void;
  onOpenLiteracy: () => void;
  onOpenExam: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenRescue: () => void;
  onOpenDictionary: () => void;
  onOpenSupport: () => void;
}

interface FeatureGridItem {
  id: string;
  testId: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  accentClass: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  onSelect: () => void;
}

export const LandingAllFeaturesModal: React.FC<LandingAllFeaturesModalProps> = ({
  isOpen,
  onClose,
  isArabic,
  targetLang,
  apkDownloadUrl,
  isInstallable = false,
  showIosHint = false,
  onTriggerPwaInstall,
  onLaunchApp,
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
  onOpenRescue,
  onOpenDictionary,
  onOpenSupport,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pushedHashRef = useRef(false);
  const isNative = Capacitor.isNativePlatform();
  const activeLangMeta = TARGET_LANGUAGE_META[targetLang] || TARGET_LANGUAGE_META.en;

  const handleExplicitClose = () => {
    if (pushedHashRef.current && typeof window !== 'undefined' && window.location.hash === '#menu') {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      } catch {
        // Ignore history errors
      }
    }
    pushedHashRef.current = false;
    onClose();
  };

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    closeBtnRef.current?.focus();

    if (window.location.hash !== '#menu') {
      try {
        window.history.pushState({ tbMenu: true }, '', `${window.location.pathname}${window.location.search}#menu`);
        pushedHashRef.current = true;
      } catch {
        pushedHashRef.current = false;
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleExplicitClose();
      }
    };

    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      handleExplicitClose();
    };

    const onPopState = () => {
      if (pushedHashRef.current && window.location.hash !== '#menu') {
        pushedHashRef.current = false;
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
      window.removeEventListener('popstate', onPopState);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const navigateAndClose = (action: () => void) => {
    pushedHashRef.current = false;
    onClose();
    action();
  };

  const featureItems: FeatureGridItem[] = [
    {
      id: 'languages',
      testId: 'menu-link-languages',
      titleAr: 'مسار اللغات',
      titleEn: 'Languages & Path',
      subAr: 'دروس تفاعلية ومراجعة SM-2',
      subEn: 'Lessons & SM-2 review',
      accentClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
      Icon: Compass,
      onSelect: () => navigateAndClose(onLaunchApp),
    },
    {
      id: 'lang-switcher',
      testId: 'menu-link-lang-switcher',
      titleAr: 'تغيير اللغة',
      titleEn: 'Switch Language',
      subAr: `${activeLangMeta.flag} ${activeLangMeta.nameAr}`,
      subEn: `${activeLangMeta.flag} ${activeLangMeta.nameEn}`,
      accentClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35',
      Icon: Globe,
      onSelect: () => navigateAndClose(onOpenLanguages),
    },
    {
      id: 'story',
      testId: 'menu-link-story',
      titleAr: 'وضع القصص',
      titleEn: 'Story Mode',
      subAr: '٥ مدن عالمية تفاعلية',
      subEn: '5 interactive cities',
      accentClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
      Icon: BookOpen,
      onSelect: () => navigateAndClose(onOpenStory),
    },
    {
      id: 'zombie-story',
      testId: 'menu-link-zombie-story',
      titleAr: 'نسخة الزومبي',
      titleEn: 'Zombie Edition',
      subAr: 'العبور الأخير · ٥ لغات',
      subEn: 'The Last Crossing · 5 Langs',
      accentClass: 'bg-rose-500/15 text-rose-300 border-rose-400/40',
      Icon: Biohazard,
      onSelect: () => navigateAndClose(onOpenZombieStory),
    },
    {
      id: 'quran',
      testId: 'menu-link-quran',
      titleAr: 'محراب القرآن',
      titleEn: 'Quran Sanctuary',
      subAr: 'مصحف وبحث وتلاوة',
      subEn: 'Mushaf, search & audio',
      accentClass: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
      Icon: BookMarked,
      onSelect: () => navigateAndClose(onOpenQuran),
    },
    {
      id: 'hadith',
      testId: 'menu-link-hadith',
      titleAr: 'صحيح البخاري',
      titleEn: 'Sahih al-Bukhari',
      subAr: 'الأحاديث والسند والمتن',
      subEn: 'Hadith books & sanad',
      accentClass: 'bg-teal-500/15 text-teal-300 border-teal-400/35',
      Icon: ScrollText,
      onSelect: () => navigateAndClose(onOpenHadith),
    },
    {
      id: 'nahw',
      testId: 'menu-link-nahw',
      titleAr: 'أكاديمية النحو',
      titleEn: 'Nahw Academy',
      subAr: 'إعراب وقواعد العربية',
      subEn: 'Arabic grammar & syntax',
      accentClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35',
      Icon: GraduationCap,
      onSelect: () => navigateAndClose(onOpenNahw),
    },
    {
      id: 'literacy',
      testId: 'menu-link-literacy',
      titleAr: 'محو الأمية',
      titleEn: 'Adult Literacy',
      subAr: 'الحروف والقراءة من الصفر',
      subEn: 'Reading from scratch',
      accentClass: 'bg-lime-500/15 text-lime-300 border-lime-400/35',
      Icon: PenTool,
      onSelect: () => navigateAndClose(onOpenLiteracy),
    },
    {
      id: 'exam',
      testId: 'menu-link-exam',
      titleAr: 'اختبار المستوى CEFR',
      titleEn: 'CEFR Entry Exam',
      subAr: 'تحديد مستواك A0–C1',
      subEn: 'Assess A0–C1 level',
      accentClass: 'bg-violet-500/15 text-violet-300 border-violet-400/35',
      Icon: Award,
      onSelect: () => navigateAndClose(onOpenExam),
    },
    {
      id: 'leaderboard',
      testId: 'menu-link-leaderboard',
      titleAr: 'لوحة المتصدرين',
      titleEn: 'Leaderboard',
      subAr: 'التحديات والدوري',
      subEn: 'Arcade & league ranks',
      accentClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-400/35',
      Icon: Trophy,
      onSelect: () => navigateAndClose(onOpenLeaderboard),
    },
    {
      id: 'dictionary',
      testId: 'menu-link-dictionary',
      titleAr: 'القاموس الذكي',
      titleEn: 'Smart Dictionary',
      subAr: 'بحث فوري بدون نت',
      subEn: 'Offline instant lookup',
      accentClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35',
      Icon: BookA,
      onSelect: () => navigateAndClose(onOpenDictionary),
    },
    {
      id: 'settings',
      testId: 'menu-link-settings',
      titleAr: 'الإعدادات',
      titleEn: 'Settings',
      subAr: 'المظهر والصوت والبيانات',
      subEn: 'Theme, audio & backup',
      accentClass: 'bg-slate-500/20 text-slate-200 border-slate-400/35',
      Icon: Settings,
      onSelect: () => navigateAndClose(onOpenSettings),
    },
    {
      id: 'rescue',
      testId: 'menu-link-rescue',
      titleAr: 'مساعدة سريعة (؟)',
      titleEn: 'Quick Rescue ?',
      subAr: 'الوضع البسيط أو البداية',
      subEn: 'Simple mode & guide',
      accentClass: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
      Icon: HelpCircle,
      onSelect: () => navigateAndClose(onOpenRescue),
    },
  ];

  return (
    <div
      data-testid="landing-all-features-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="landing-all-features-title"
      className="fixed inset-0 z-[240] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 tb-modal-backdrop"
      onClick={handleExplicitClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-cyan-400/30 shadow-2xl flex flex-col max-h-[88dvh] sm:max-h-[84dvh] pb-[max(0.85rem,env(safe-area-inset-bottom,0px))] tb-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-700/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
              <LayoutGrid size={18} />
            </span>
            <div className="min-w-0 text-start">
              <h2 id="landing-all-features-title" className="text-base font-black text-white truncate">
                {isArabic ? 'كل الأقسام والمميزات' : 'All Features & Menu'}
              </h2>
              <p className="text-[11px] font-semibold text-slate-300 truncate">
                {isArabic ? 'انتقال فوري بدون إنترنت' : 'Instant offline navigation'}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            data-testid="all-features-close-btn"
            onClick={handleExplicitClose}
            aria-label={isArabic ? 'إغلاق القائمة' : 'Close menu'}
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#1B2742] hover:bg-[#243456] border border-slate-600/50 text-slate-100 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable 2-Column Icon-Card Grid */}
        <div className="overflow-y-auto px-3.5 py-3 space-y-3 overscroll-contain">
          <div className="grid grid-cols-2 gap-2.5">
            {featureItems.map(({ id, testId, titleAr, titleEn, subAr, subEn, accentClass, Icon, onSelect }) => (
              <button
                key={id}
                type="button"
                data-testid={testId}
                onClick={onSelect}
                className="min-h-[58px] p-2.5 rounded-2xl bg-[#131C31] hover:bg-[#192642] border border-slate-700/70 hover:border-cyan-400/50 flex items-center gap-2.5 text-start cursor-pointer active:scale-[0.98] transition"
              >
                <span className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${accentClass}`}>
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs sm:text-[13px] font-black text-white leading-snug break-words">
                    {isArabic ? titleAr : titleEn}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] font-semibold text-slate-300 leading-tight truncate mt-0.5">
                    {isArabic ? subAr : subEn}
                  </span>
                </span>
              </button>
            ))}

            {/* 14th Card: APK Download / PWA Install */}
            {!isNative ? (
              <a
                data-testid="menu-link-apk"
                href={apkDownloadUrl}
                download="ThinkingBridge-v14.1.0.apk"
                className="min-h-[58px] p-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/45 flex items-center gap-2.5 text-start cursor-pointer active:scale-[0.98] transition"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 flex items-center justify-center shrink-0">
                  <Smartphone size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs sm:text-[13px] font-black text-emerald-200 leading-snug break-words">
                    {isArabic ? 'تحميل APK للأندرويد' : 'Android APK v14.1'}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] font-semibold text-emerald-300/90 leading-tight truncate mt-0.5">
                    {isArabic ? 'نسخة v14.1.0 المجانية' : 'Offline v14.1.0'}
                  </span>
                </span>
              </a>
            ) : (
              <button
                type="button"
                data-testid="menu-link-apk"
                onClick={() => navigateAndClose(onLaunchApp)}
                className="min-h-[58px] p-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/45 flex items-center gap-2.5 text-start cursor-pointer active:scale-[0.98] transition"
              >
                <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 flex items-center justify-center shrink-0">
                  <Smartphone size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs sm:text-[13px] font-black text-emerald-200 leading-snug break-words">
                    {isArabic ? 'التطبيق المثبت v13' : 'Native App v13'}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] font-semibold text-emerald-300/90 leading-tight truncate mt-0.5">
                    {isArabic ? 'يعمل بالكامل بدون نت' : '100% offline active'}
                  </span>
                </span>
              </button>
            )}
          </div>

          {/* Optional PWA Install Action when browser supports install or iOS Safari hint */}
          {!isNative && (isInstallable || showIosHint) && onTriggerPwaInstall && (
            <button
              type="button"
              onClick={onTriggerPwaInstall}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Download size={16} />
              <span>
                {showIosHint
                  ? isArabic
                    ? 'تثبيت على آيفون: اضغط مشاركة ثم "إضافة للشاشة الرئيسية"'
                    : 'Install on iPhone: Tap Share then "Add to Home Screen"'
                  : isArabic
                    ? 'تثبيت كتطبيق على الجهاز (PWA)'
                    : 'Install Web App (PWA)'}
              </span>
            </button>
          )}

          {/* Compact Utility & Attribution Strip */}
          <div className="pt-2 border-t border-slate-800 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <DownloadsBadge isArabic={isArabic} variant="subtle" />
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://youtube.com/@sciamrsherif"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="landing-youtube-card"
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 font-bold inline-flex items-center gap-1.5 hover:bg-rose-500/25 transition"
                >
                  <Youtube size={14} />
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>@sciamrsherif</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    pushedHashRef.current = false;
                    onClose();
                    onOpenSupport();
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 font-bold inline-flex items-center gap-1.5 hover:bg-amber-500/25 cursor-pointer transition"
                >
                  <Heart size={14} />
                  <span>{isArabic ? 'ادعم التطبيق' : 'Support'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>© {new Date().getFullYear()} Amr Sherif Abdelaal · GNU AGPLv3</span>
              <div className="flex items-center gap-3">
                <a
                  href="https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/blob/main/CONSTITUTION.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-emerald-300 transition"
                >
                  <FileText size={12} />
                  <span>{isArabic ? 'الدستور' : 'Constitution'}</span>
                </a>
                <a
                  href="https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-emerald-300 transition"
                >
                  <Github size={12} />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
