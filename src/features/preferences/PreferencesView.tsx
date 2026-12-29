// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  Database,
  Download,
  Globe,
  Heart,
  Moon,
  Palette,
  RotateCcw,
  Sliders,
  Smartphone,
  Sun,
  Upload,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { ANDROID_APK_RELEASE, APP_VERSION_LABEL } from '../../config/releaseFlags';
import { TabTutorialModal } from '../../components/TabTutorialModal';
import { LanguageFlag } from '../../components/LanguageFlag';
import { CATEGORY_LABELS, CATEGORY_LABELS_AR, PreferenceCategory } from './settingsSchema';
import { usePreferences } from './usePreferences';
import { FieldRenderer } from './FieldRenderer';
import { UserProfile, UserProgress, SourceLanguage, TargetLanguage } from '../../types';
import { TARGET_LANGUAGE_META } from '../../data/languages';
import { downloadProgressBackup, importUserProgressJson } from '../../utils/storage';
import { API_BASE_URL } from '../../utils/api';
import { consumeDailyApiQuota } from '../../utils/apiQuota';
import { getUserGeminiKey, setUserGeminiKey } from '../../services/geminiLexicon';
import { AgeTrackSlider } from '../../components/AgeTrack';
import { ParentGateLink } from '../../components/ParentGateLink';
import { useThemeStore } from '../gamification/themeStore';
import { usePwaInstall } from '../../hooks/usePWAInstall';
import { haptics, setHapticsEnabled } from '../../utils/haptics';
import {
  ARABIC_VOICE_PREVIEW_TEXT,
  normalizeArabicVoiceId,
  setSelectedArabicVoice,
  speakWithEngine,
  type ArabicVoiceId,
} from '../../utils/speechEngine';
import { unlockAudio } from '../../utils/audio';
import { soundFX } from '../../utils/soundFX';
import { speakUnified, TTS_RATE_NORMAL } from '../../utils/offlineTts';
import {
  useGuidePreferences,
  type GuideMode,
  type LearnerTrack as GuideLearnerTrack,
} from '../../utils/guideMode';
import { useUiPreset, type UiPreset } from '../../utils/uiMode';
import type { ProgressionState } from '../../progression/types';
import { OfflinePacksCard } from './OfflinePacksCard';
import { StreakReminderCard } from './StreakReminderCard';
import { FullQuranDownloadCard } from '../quran/FullQuranDownloadCard';
import {
  loadHifzState,
  saveHifzState,
  type QuranAudioBitrate,
  type QuranHifzStoreState,
  type QuranReciterId,
} from '../quran/hifzEngine';
import {
  type ActiveDownloadProgress,
  type QuranDownloadIndex,
  cancelSharedQuranDownload,
  deleteSharedReciterAudio,
  getSharedActiveDownload,
  loadDownloadIndex,
  pauseSharedQuranDownload,
  resumeSharedQuranDownload,
  startSharedFullQuranDownload,
  subscribeQuranDownloads,
} from '../quran/quranDownloadManager';
import {
  getCurrentMotionTier,
  getMotionPreference,
  setMotionPreference,
  type MotionPreference,
  type MotionTier,
} from '../../lib/motionTier';
import { isUiSoundEnabled, playWoodClick, setUiSoundEnabled } from '../../lib/uiSound';
import {
  CORE_UNLOCKED_MODULE_IDS,
  GATED_MODULE_IDS,
  MODULE_META,
  SELECTED_MODULES_EVENT,
  UNLOCK_SECONDARY_MODULES_EVENT,
  VISIBLE_MODULE_IDS,
  getDisplayedModuleIds,
  isSecondaryModulesOverrideEnabled,
  markModulesCustomized,
  saveSelectedModules,
  setSecondaryModulesOverride,
  type ModuleId,
} from '../../app/modules';
import './preferences.css';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

function formatArabicActiveSections(count: number): string {
  if (count === 1) return 'قسم واحد مفعّل';
  if (count === 2) return 'قسمين مفعّلين';
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} أقسام مفعّلة`;
  return `${toArabicDigits(count)} قسماً مفعّلاً`;
}

interface PreferencesViewProps {
  onBack: () => void;
  profile?: UserProfile | null;
  onSaveProfile?: (profile: UserProfile) => void;
  progress?: UserProgress;
  progression?: ProgressionState;
  updateAndSaveProgress?: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast?: (msg: string) => void;
  onOpenReview?: () => void;
  sourceLang?: SourceLanguage;
  targetLang?: TargetLanguage;
  isArabic?: boolean;
  onOpenLanguageSelector?: () => void;
  onOpenLaunchGate?: () => void;
  onOpenHome?: () => void;
}

export function PreferencesView({
  onBack,
  profile,
  onSaveProfile,
  progress,
  progression,
  updateAndSaveProgress,
  onToast,
  onOpenReview,
  sourceLang = 'ar',
  targetLang = 'en',
  isArabic: propIsArabic,
  onOpenLanguageSelector,
  onOpenLaunchGate,
  onOpenHome,
}: PreferencesViewProps) {
  const [showGuide, setShowGuide] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { values, set, schema } = usePreferences();
  const {
    guideMode,
    setGuideMode,
    learnerTrack: guideLearnerTrack,
    setLearnerTrack: setGuideLearnerTrack,
  } = useGuidePreferences();
  const [uiPreset, setUiPreset] = useUiPreset();
  const isArabic = propIsArabic ?? (profile?.language !== 'english');

  // Quran reciter & offline full-Quran download state (synced with Quran Sanctuary)
  const [hifzState, setHifzState] = useState<QuranHifzStoreState>(() => loadHifzState());
  const [quranIndex, setQuranIndex] = useState<QuranDownloadIndex>(() => loadDownloadIndex());
  const [activeQuranDownload, setActiveQuranDownload] = useState<ActiveDownloadProgress | null>(
    () => getSharedActiveDownload()
  );

  useEffect(() => {
    return subscribeQuranDownloads(({ activeDownload, downloadIndex }) => {
      setActiveQuranDownload(activeDownload);
      setQuranIndex(downloadIndex);
    });
  }, []);

  const updateHifz = (updater: (prev: QuranHifzStoreState) => QuranHifzStoreState) => {
    setHifzState((prev) => {
      const next = updater(prev);
      saveHifzState(next);
      return next;
    });
  };

  const isSourceArabic = sourceLang === 'ar' || sourceLang === 'arz';
  const sourceLabel = isSourceArabic
    ? isArabic
      ? 'العربية'
      : 'Arabic'
    : isArabic
      ? 'الإنجليزية'
      : 'English';
  const targetMeta = TARGET_LANGUAGE_META[targetLang];
  const targetLabel = targetMeta
    ? isArabic
      ? targetMeta.nameAr
      : targetMeta.nameEn
    : targetLang.toUpperCase();

  const syncedSliderTrack = values.ageBand
    ? ((values.learnerTrack as any) || 'street_starter')
    : guideLearnerTrack === 'school_igcse'
      ? 'thanawiya_igcse'
      : guideLearnerTrack === 'uni_career'
        ? 'uni_career'
        : 'street_starter';
  const syncedAgeBand =
    (values.ageBand as any) ||
    (guideLearnerTrack === 'school_igcse'
      ? '15-18'
      : guideLearnerTrack === 'uni_career'
        ? '18-30'
        : null);

  const { themeId, selectTheme } = useThemeStore();
  const [motionPref, setMotionPrefState] = useState<MotionPreference>(() => getMotionPreference());
  const [activeMotionTier, setActiveMotionTier] = useState<MotionTier>(() => getCurrentMotionTier());
  const [uiSoundOn, setUiSoundOn] = useState<boolean>(() => isUiSoundEnabled());
  const [secondaryUnlocked, setSecondaryUnlocked] = useState<boolean>(() =>
    isSecondaryModulesOverrideEnabled()
  );
  const [activeModules, setActiveModules] = useState<ModuleId[]>(() => getDisplayedModuleIds());
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    const syncModules = () => {
      setActiveModules(getDisplayedModuleIds());
      setSecondaryUnlocked(isSecondaryModulesOverrideEnabled());
    };
    window.addEventListener(SELECTED_MODULES_EVENT, syncModules);
    window.addEventListener(UNLOCK_SECONDARY_MODULES_EVENT, syncModules);
    return () => {
      window.removeEventListener(SELECTED_MODULES_EVENT, syncModules);
      window.removeEventListener(UNLOCK_SECONDARY_MODULES_EVENT, syncModules);
    };
  }, []);
  const { isInstallable, isStandalone, dismissed: pwaDismissed, triggerInstall, dismissInstallPill } =
    usePwaInstall();

  const [customGeminiKey, setCustomGeminiKey] = useState<string>(() => getUserGeminiKey());
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error'; msg: string } | null>(
    null
  );
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);
  const [isTestingSound, setIsTestingSound] = useState(false);

  const selectedArabicVoice: ArabicVoiceId = normalizeArabicVoiceId(values.arabicVoice);

  const grouped = useMemo(() => {
    const m = new Map<PreferenceCategory, typeof schema>();
    for (const f of schema) {
      const list = m.get(f.category) ?? [];
      (list as (typeof schema)[number][]).push(f);
      m.set(f.category, list as typeof schema);
    }
    return m;
  }, [schema]);

  const handleSelectGuideMode = (next: GuideMode) => {
    haptics.tap();
    setGuideMode(next);
    onToast?.(
      next === 'english_guided'
        ? 'Guide language set to English'
        : next === 'standard_ar'
          ? 'تم اختيار الشرح بالعربية الفصحى'
          : 'تم اختيار الشرح بالعامية المصرية'
    );
  };

  const handleThemeChange = (newTheme: 'warm-daylight' | 'midnight-navy' | 'amoled-obsidian') => {
    const prevScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    haptics.tap();
    selectTheme(newTheme);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - prevScrollY) > 2) {
          window.scrollTo({ top: prevScrollY, behavior: 'instant' as ScrollBehavior });
        }
      });
    }
    onToast?.(
      isArabic
        ? newTheme === 'warm-daylight'
          ? 'تم تفعيل الوضع النهاري الدافئ'
          : newTheme === 'amoled-obsidian'
            ? 'تم تفعيل الأسود الداكن جداً (OLED)'
            : 'تم تفعيل الوضع الليلي الدافئ'
        : newTheme === 'warm-daylight'
          ? 'Switched to Warm Light'
          : newTheme === 'amoled-obsidian'
            ? 'Switched to Deep Black (OLED)'
            : 'Switched to Warm Ink Dark'
    );
  };

  const handleConfirmResetProgress = () => {
    haptics.warning();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.clear();
      }
    } catch {
      // Ignore storage errors
    }
    setResetConfirmOpen(false);
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  const handleSelectUiPreset = (preset: UiPreset) => {
    haptics.tap();
    setUiPreset(preset);
    onToast?.(
      isArabic
        ? preset === 'beginner_big'
          ? 'تم تفعيل النص الكبير والمريح'
          : preset === 'pro_compact'
            ? 'تم تفعيل الحجم المضغوط'
            : 'تم تفعيل الحجم التلقائي حسب جهازك'
        : preset === 'beginner_big'
          ? 'Large comfortable scale enabled'
          : preset === 'pro_compact'
            ? 'Compact scale enabled'
            : 'Auto device scale enabled'
    );
  };

  const handleToggleUiSound = () => {
    const next = !uiSoundOn;
    haptics.tap();
    setUiSoundEnabled(next);
    setUiSoundOn(next);
    if (next) playWoodClick();
    onToast?.(
      isArabic
        ? next
          ? 'تم تفعيل المؤثرات الصوتية الهادئة'
          : 'تم كتم المؤثرات الصوتية'
        : next
          ? 'Tactile UI sounds enabled'
          : 'Tactile UI sounds muted'
    );
  };

  const handleSelectMotionPref = (pref: MotionPreference) => {
    haptics.tap();
    const resolved = setMotionPreference(pref);
    setMotionPrefState(pref);
    setActiveMotionTier(resolved);
    onToast?.(
      isArabic
        ? pref === 'auto'
          ? 'تم ضبط الحركة على الوضع التلقائي'
          : pref === 'rich'
            ? 'تم تفعيل الحركة الغنية'
            : 'تم تفعيل الوضع الخفيف للحركة'
        : `Motion set to ${pref === 'auto' ? 'Auto' : pref === 'rich' ? 'Rich' : 'Lite'}`
    );
  };

  const handleSelectArabicVoice = (voice: ArabicVoiceId) => {
    haptics.tap();
    setSelectedArabicVoice(voice);
    set('arabicVoice', voice);
    set('voiceModel', voice === 'male' ? 'ar-EG-ShakirNeural' : 'ar-EG-SalmaNeural');
    onToast?.(
      isArabic
        ? voice === 'male'
          ? 'تم اختيار صوت شاكر (مصري)'
          : 'تم اختيار صوت سلمى (مصري)'
        : voice === 'male'
          ? 'Arabic voice set to Shakir'
          : 'Arabic voice set to Salma'
    );
  };

  const handleSoundTest = async () => {
    if (isTestingSound) return;
    haptics.tap();
    unlockAudio();
    setIsTestingSound(true);
    try {
      soundFX.playCorrect();
      await new Promise((r) => setTimeout(r, 450));
      const arOk = await speakUnified({
        text: 'أهلاً بك في جسر التفكير',
        lang: 'ar-EG',
        rate: TTS_RATE_NORMAL,
        isArabic,
      });
      if (arOk) {
        await speakUnified({
          text: 'Welcome to Thinking Bridge',
          lang: 'en-US',
          rate: TTS_RATE_NORMAL,
          isArabic,
        });
      }
    } finally {
      setIsTestingSound(false);
    }
  };

  const handlePreviewArabicVoice = () => {
    haptics.tap();
    unlockAudio();
    setIsPreviewingVoice(true);
    void speakWithEngine({
      text: ARABIC_VOICE_PREVIEW_TEXT,
      lang: 'ar-EG',
      arabicVoice: selectedArabicVoice,
      rate: typeof values.speechRate === 'number' ? values.speechRate : 1.0,
      onEnd: () => setIsPreviewingVoice(false),
      onError: () => setIsPreviewingVoice(false),
    });
  };

  const handleFieldChange = (fId: string, v: boolean | string | number) => {
    set(fId, v);
    if (fId === 'hapticsEnabled' && typeof v === 'boolean') {
      setHapticsEnabled(v);
      if (v) haptics.tap();
    }
    if (profile && onSaveProfile) {
      if (fId === 'dialect' || fId === 'level' || fId === 'goal') {
        onSaveProfile({ ...profile, [fId]: v as any });
      }
    }
    onToast?.(isArabic ? 'تم حفظ التغيير تلقائياً' : 'Saved automatically');
  };

  const handleSaveGeminiKey = (val: string) => {
    const trimmed = val.trim();
    setCustomGeminiKey(trimmed);
    setTestResult(null);
    if (!setUserGeminiKey(trimmed)) {
      onToast?.(
        isArabic
          ? 'تعذر حفظ المفتاح. تحقق من إعدادات التخزين.'
          : 'Unable to save key in browser storage.'
      );
      return;
    }
    onToast?.(
      trimmed
        ? isArabic
          ? 'تم حفظ المفتاح الشخصي'
          : 'Custom key saved'
        : isArabic
          ? 'تم إزالة المفتاح الشخصي'
          : 'Custom key removed'
    );
  };

  const handleTestKey = async () => {
    const trimmed = customGeminiKey.trim();
    if (!trimmed) {
      setTestResult({
        status: 'error',
        msg: isArabic ? 'يرجى إدخال المفتاح أولاً' : 'Please enter a key first',
      });
      return;
    }
    setIsTestingKey(true);
    setTestResult(null);
    try {
      if (!consumeDailyApiQuota()) {
        setTestResult({
          status: 'error',
          msg: isArabic ? 'تم الوصول إلى الحد اليومي. يتجدد غداً.' : 'Daily limit reached. Resets tomorrow.',
        });
        return;
      }
      const res = await fetch(`${API_BASE_URL}/api/gemini`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-api-key': trimmed,
          'X-User-Gemini-Key': trimmed,
        },
        body: JSON.stringify({ operation: 'test-key' }),
      });
      const data = await res.json();
      if (res.ok && data?.data?.status === 'verified') {
        setUserGeminiKey(trimmed);
        setTestResult({
          status: 'success',
          msg: isArabic ? 'تم التحقق من المفتاح بنجاح' : 'Key verified successfully',
        });
      } else {
        throw new Error(data?.error?.message || 'Invalid key');
      }
    } catch {
      setTestResult({
        status: 'error',
        msg: isArabic ? 'فشل التحقق من المفتاح. تأكد من صحته.' : 'Verification failed. Please check the key.',
      });
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleExportBackup = () => {
    if (!progress) return;
    try {
      downloadProgressBackup(progress);
      onToast?.(isArabic ? 'تم حفظ نسخة احتياطية من تقدمك' : 'Progress backup saved');
    } catch {
      onToast?.(isArabic ? 'تعذر حفظ النسخة الاحتياطية' : 'Failed to export backup');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importUserProgressJson(text);
      if (res.success && res.progress && updateAndSaveProgress) {
        updateAndSaveProgress(() => res.progress!);
        onToast?.(isArabic ? 'تم استعادة تقدمك بنجاح' : 'Progress restored successfully');
      } else {
        onToast?.(isArabic ? 'الملف غير صالح أو تالف' : 'Invalid or corrupted backup file');
      }
    } catch {
      onToast?.(isArabic ? 'حدث خطأ أثناء قراءة الملف' : 'Failed to read backup file');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="pref-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="pref-header sticky top-0 z-40 backdrop-blur-md pt-safe">
        <button
          type="button"
          onClick={onBack}
          className="pref-header__back-btn min-h-[48px] px-3.5 font-black text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          aria-label={isArabic ? 'رجوع' : 'Back'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
          >
            {isArabic ? (
              <>
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </>
            ) : (
              <>
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </>
            )}
          </svg>
          <span>{isArabic ? 'رجوع' : 'Back'}</span>
        </button>

        <div className="pref-header__title-group">
          <h1 className="pref-header__title">{isArabic ? 'الإعدادات' : 'Settings'}</h1>
          <span className="pref-header__badge inline-flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1">
              <LanguageFlag code={sourceLang} size={14} />
              <span>{sourceLabel}</span>
            </span>
            <span aria-hidden="true">{isArabic ? '←' : '→'}</span>
            <span className="inline-flex items-center gap-1">
              <LanguageFlag code={targetLang} size={14} />
              <span>{targetLabel}</span>
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="pref-header__guide-btn min-h-[48px] min-w-[48px]"
          aria-label={isArabic ? 'دليل الإعدادات' : 'Settings Guide'}
        >
          {isArabic ? '؟' : '?'}
        </button>
      </header>

      <main className="pref-content space-y-5">
        {/* Optional PWA Install Pill (Web only, dismissible) */}
        {isInstallable && !isStandalone && !pwaDismissed && (
          <div
            data-testid="settings-pwa-install-pill"
            className="p-3 rounded-2xl border flex items-center justify-between gap-2.5"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <button
              type="button"
              onClick={async () => {
                haptics.tap();
                const accepted = await triggerInstall();
                if (accepted) {
                  haptics.success();
                  onToast?.(isArabic ? 'تم تثبيت التطبيق بنجاح' : 'App installed');
                }
              }}
              className="flex-1 min-h-[48px] flex items-center gap-2.5 text-start cursor-pointer"
            >
              <Download size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="text-xs sm:text-sm font-black leading-snug">
                {isArabic
                  ? 'ثبّت التطبيق على جهازك للعمل بدون إنترنت'
                  : 'Install app on your device to use offline'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                dismissInstallPill();
              }}
              aria-label={isArabic ? 'إخفاء' : 'Dismiss'}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ============================================================
            ESSENTIAL 1: Language Pair & Guide Language
           ============================================================ */}
        <section
          data-testid="pref-essential-language"
          aria-label={isArabic ? 'اللغة ولغة الشرح' : 'Language & Guide'}
          className="pref-card space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-primary shrink-0" />
            <h2 className="font-black text-base text-text m-0">
              {isArabic ? 'اللغة ولغة الشرح' : 'Language & Guide'}
            </h2>
          </div>

          {onOpenLanguageSelector && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-surface border border-border">
              <div className="min-w-0">
                <div className="text-xs font-bold text-muted">
                  {isArabic ? 'مسار التعلّم الحالي' : 'Active Language Pair'}
                </div>
                <div className="text-sm font-black text-text mt-0.5 inline-flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5">
                    <LanguageFlag code={sourceLang} size={16} />
                    <span>{sourceLabel}</span>
                  </span>
                  <span aria-hidden="true">{isArabic ? '←' : '→'}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <LanguageFlag code={targetLang} size={16} />
                    <span>{targetLabel}</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                data-testid="pref-switch-language-btn"
                onClick={onOpenLanguageSelector}
                className="min-h-[48px] px-4 py-2 rounded-xl border font-black text-xs cursor-pointer transition active:scale-95 shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--ink)',
                }}
              >
                {isArabic ? 'تغيير اللغة' : 'Change Language'}
              </button>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-muted">
              {isArabic ? 'لغة الشرح والواجهة' : 'Guide Language'}
            </div>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={isArabic ? 'لغة الشرح' : 'Guide Language'}>
              {(
                [
                  { id: 'egyptian_ar' as const, label: 'مصري' },
                  { id: 'standard_ar' as const, label: 'فصحى' },
                  { id: 'english_guided' as const, label: 'English' },
                ] as const
              ).map((opt) => {
                const active = guideMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`pref-guide-${opt.id}`}
                    onClick={() => handleSelectGuideMode(opt.id)}
                    className="min-h-[48px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-black cursor-pointer transition active:scale-95"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderColor: 'var(--accent)',
                          }
                        : {
                            backgroundColor: 'var(--surface)',
                            color: 'var(--ink)',
                            borderColor: 'var(--border)',
                          }
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            ESSENTIAL 2: Appearance (Warm Ink Dark / Light) & Text Scale
           ============================================================ */}
        <section
          data-testid="pref-essential-appearance"
          aria-label={isArabic ? 'المظهر وحجم النص' : 'Appearance & Text Scale'}
          className="pref-card space-y-4"
        >
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-primary shrink-0" />
            <h2 className="font-black text-base text-text m-0">
              {isArabic ? 'المظهر وحجم النص' : 'Appearance & Text Scale'}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="pref-theme-dark"
              onClick={() => handleThemeChange('midnight-navy')}
              className="min-h-[52px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
              style={
                themeId === 'midnight-navy' || themeId === 'amoled-obsidian'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border)',
                    }
              }
            >
              <Moon size={16} className="shrink-0" />
              <span>{isArabic ? 'ليلي دافئ' : 'Warm Ink Dark'}</span>
            </button>

            <button
              type="button"
              data-testid="pref-theme-warm-paper"
              onClick={() => handleThemeChange('warm-daylight')}
              className="min-h-[52px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
              style={
                themeId === 'warm-daylight'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border)',
                    }
              }
            >
              <Sun size={16} className="shrink-0" />
              <span>{isArabic ? 'نهاري دافئ' : 'Warm Light'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-muted">
              {isArabic ? 'حجم النص والأزرار (يتكيّف مع شاشة جهازك)' : 'Text & Button Scale (Adapts to Device)'}
            </div>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={isArabic ? 'حجم النص' : 'Text Scale'}>
              {(
                [
                  { id: 'standard' as const, ar: 'تلقائي', en: 'Auto' },
                  { id: 'beginner_big' as const, ar: 'كبير ومريح', en: 'Large' },
                  { id: 'pro_compact' as const, ar: 'مضغوط', en: 'Compact' },
                ] as const
              ).map((opt) => {
                const active = uiPreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`pref-scale-${opt.id}`}
                    onClick={() => handleSelectUiPreset(opt.id)}
                    className="min-h-[48px] px-2.5 py-2 rounded-xl border text-xs font-black cursor-pointer transition active:scale-95"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderColor: 'var(--accent)',
                          }
                        : {
                            backgroundColor: 'var(--surface)',
                            color: 'var(--ink)',
                            borderColor: 'var(--border)',
                          }
                    }
                  >
                    {isArabic ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            ESSENTIAL 3: Quran Reciter & Offline Quran Audio
           ============================================================ */}
        <section
          data-testid="pref-essential-quran"
          aria-label={isArabic ? 'قارئ القرآن والصوت بدون إنترنت' : 'Quran Reciter & Offline Audio'}
          className="space-y-2"
        >
          <div className="flex items-center gap-2 px-1">
            <BookOpen size={16} className="text-primary shrink-0" />
            <h2 className="font-black text-sm text-muted m-0">
              {isArabic ? 'القرآن الكريم والصوت بدون إنترنت' : 'Quran Reciter & Offline Audio'}
            </h2>
          </div>
          <FullQuranDownloadCard
            isArabic={isArabic}
            reciterId={hifzState.reciterId}
            bitrate={hifzState.audioBitrate || 64}
            downloadIndex={quranIndex}
            activeDownload={activeQuranDownload}
            variant="settings"
            onSelectReciter={(nextReciter: QuranReciterId) => {
              haptics.tap();
              updateHifz((prev) => ({ ...prev, reciterId: nextReciter }));
              onToast?.(isArabic ? 'تم تحديث القارئ المفضّل' : 'Reciter updated');
            }}
            onSelectBitrate={(nextRate: QuranAudioBitrate) => {
              haptics.tap();
              updateHifz((prev) => ({ ...prev, audioBitrate: nextRate }));
            }}
            onStartFullDownload={(sheikhId, bitrate) => {
              haptics.tap();
              void startSharedFullQuranDownload(sheikhId, bitrate);
              onToast?.(
                isArabic
                  ? 'بدأ تحميل المصحف كاملاً في الخلفية'
                  : 'Full Quran download started in the background'
              );
            }}
            onPauseDownload={() => {
              haptics.tap();
              pauseSharedQuranDownload();
            }}
            onResumeDownload={() => {
              haptics.tap();
              resumeSharedQuranDownload();
            }}
            onCancelDownload={() => {
              haptics.tap();
              cancelSharedQuranDownload();
              onToast?.(isArabic ? 'تم إلغاء التحميل مع الاحتفاظ بما تم تنزيله' : 'Download cancelled; completed surahs kept');
            }}
            onDeleteReciter={async (sheikhId) => {
              haptics.tap();
              await deleteSharedReciterAudio(sheikhId);
              onToast?.(isArabic ? 'تم حذف صوت القارئ وتوفير المساحة' : 'Reciter audio deleted');
            }}
          />
        </section>

        {/* ============================================================
            ESSENTIAL 4: Offline Language Packs
           ============================================================ */}
        <OfflinePacksCard isArabic={isArabic} onToast={onToast} />

        {/* ============================================================
            ESSENTIAL 5: Daily Streak Reminder
           ============================================================ */}
        <StreakReminderCard isArabic={isArabic} onToast={onToast} />

        {/* ============================================================
            COLLAPSED ADVANCED ACCORDION (Power-user & Secondary Settings)
           ============================================================ */}
        <details
          data-testid="preferences-advanced-accordion"
          className="rounded-2xl bg-surface-2 border border-border overflow-hidden"
        >
          <summary className="min-h-[56px] px-4 py-3.5 font-black text-sm text-text cursor-pointer select-none flex items-center justify-between gap-2 list-none">
            <span className="inline-flex items-center gap-2">
              <Sliders size={17} className="text-primary shrink-0" />
              <span>{isArabic ? 'خيارات متقدمة' : 'Advanced'}</span>
            </span>
            <ChevronDown size={18} className="text-muted shrink-0 pref-accordion-chevron" />
          </summary>

          <div className="p-4 pt-3 border-t border-border space-y-6">
            {/* Learner Stage */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-muted m-0">
                {isArabic ? 'المرحلة العمرية والمسار الدراسي' : 'Learner Stage'}
              </h3>
              <AgeTrackSlider
                value={syncedSliderTrack}
                ageBand={syncedAgeBand}
                onChange={(track, band) => {
                  set('learnerTrack', track);
                  set('ageBand', band ?? '');
                  const mappedGuideTrack: GuideLearnerTrack =
                    track === 'thanawiya_igcse' || track === 'prep_stage'
                      ? 'school_igcse'
                      : track === 'uni_career'
                        ? 'uni_career'
                        : 'starter';
                  setGuideLearnerTrack(mappedGuideTrack);
                }}
                isArabic={isArabic}
              />
            </div>

            {/* Extra Theme (Deep Black OLED), Motion Tier & Tactile Sound */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-muted m-0">
                {isArabic ? 'الحركة والأداء والصوت التفاعلي' : 'Motion, Performance & UI Sounds'}
              </h3>

              <div
                className="w-full min-h-[56px] px-3.5 py-2.5 rounded-xl border text-xs font-black flex items-center justify-between gap-3"
                style={
                  themeId === 'amoled-obsidian'
                    ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                    : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                }
              >
                <span className="min-w-0 leading-snug">
                  {isArabic ? 'مظهر أسود داكن جداً (لتوفير البطارية)' : 'Deep Black Mode (OLED Battery Saver)'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={themeId === 'amoled-obsidian'}
                  aria-label={isArabic ? 'مظهر أسود داكن جداً (لتوفير البطارية)' : 'Deep Black Mode (OLED Battery Saver)'}
                  data-testid="pref-theme-oled-toggle"
                  onClick={() =>
                    handleThemeChange(themeId === 'amoled-obsidian' ? 'midnight-navy' : 'amoled-obsidian')
                  }
                  className={`pref-toggle ${themeId === 'amoled-obsidian' ? 'is-on' : ''}`}
                >
                  <span className="pref-toggle__thumb" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-text">
                    {isArabic ? 'مستوى حركة الواجهة' : 'Animation Level'}
                  </span>
                  <span
                    data-testid="motion-active-tier-badge"
                    className="text-[11px] font-black px-2 py-0.5 rounded-lg border"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--border)',
                      color: 'var(--accent)',
                    }}
                  >
                    {activeMotionTier === 'rich'
                      ? isArabic
                        ? 'كامل'
                        : 'Rich'
                      : isArabic
                        ? 'خفيف'
                        : 'Lite'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'auto' as const, ar: 'تلقائي', en: 'Auto' },
                      { id: 'rich' as const, ar: 'كامل', en: 'Rich' },
                      { id: 'lite' as const, ar: 'خفيف', en: 'Lite' },
                    ] as const
                  ).map((opt) => {
                    const active = motionPref === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`motion-pref-${opt.id}`}
                        onClick={() => handleSelectMotionPref(opt.id)}
                        className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black cursor-pointer"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : { backgroundColor: 'var(--surface-2)', color: 'var(--ink)', borderColor: 'var(--border)' }
                        }
                      >
                        {isArabic ? opt.ar : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-bold text-xs text-text block">
                    {isArabic ? 'نغمة الضغط والإجابات' : 'Tactile UI Sound Effects'}
                  </span>
                  <span className="text-[11px] text-muted">
                    {isArabic ? 'صوت هادئ عند الضغط والإجابة الصحيحة' : 'Subtle clicks and answer chimes'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={uiSoundOn}
                  data-testid="ui-sound-toggle"
                  onClick={handleToggleUiSound}
                  className="min-h-[48px] px-4 rounded-xl border text-xs font-black shrink-0 cursor-pointer"
                  style={
                    uiSoundOn
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }
                  }
                >
                  {uiSoundOn ? (isArabic ? 'مُفعّل' : 'On') : isArabic ? 'صامت' : 'Off'}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2.5">
                <div className="min-w-0">
                  <span className="font-bold text-xs text-text block">
                    {isArabic ? 'خصّص أقسام تطبيقك' : 'Customize Your Active Modules'}
                  </span>
                  <span className="text-[11px] text-muted">
                    {isArabic
                      ? 'اختار الأقسام اللي تظهر في قائمة الأقسام — تقدر تضيف أو تخفي أي قسم في أي وقت'
                      : 'Choose which sections appear in your workspace — add or hide anytime'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {VISIBLE_MODULE_IDS.map((modId) => {
                    const meta = MODULE_META[modId];
                    const enabled = activeModules.includes(modId);
                    return (
                      <button
                        key={modId}
                        type="button"
                        data-testid={`pref-module-toggle-${modId}`}
                        aria-pressed={enabled}
                        onClick={() => {
                          haptics.tap();
                          const next = enabled
                            ? activeModules.length > 1
                              ? activeModules.filter((m) => m !== modId)
                              : activeModules
                            : [...activeModules, modId];
                          markModulesCustomized();
                          const saved = saveSelectedModules(next);
                          setActiveModules(saved.length > 0 ? saved : [...CORE_UNLOCKED_MODULE_IDS]);
                          onToast?.(
                            isArabic
                              ? `تم تحديث الأقسام (${formatArabicActiveSections(saved.length)})`
                              : `Workspace updated (${saved.length} ${saved.length === 1 ? 'section' : 'sections'} active)`
                          );
                        }}
                        className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black text-start flex items-center justify-between gap-2 cursor-pointer tb-pressable"
                        style={
                          enabled
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                            : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                        }
                      >
                        <span className="truncate">{isArabic ? meta.ar : meta.en}</span>
                        <span className="text-[10px] shrink-0">{enabled ? '✓' : '+'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-bold text-xs text-text block">
                    {isArabic ? 'فتح التخصصات الإضافية فوراً' : 'Unlock Secondary Specialties Now'}
                  </span>
                  <span className="text-[11px] text-muted">
                    {isArabic
                      ? 'يفتح محو الأمية وعلوم+ مباشرة بدون انتظار المستوى ٣'
                      : 'Unlocks Literacy & Science+ immediately without waiting for Level 3'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={secondaryUnlocked}
                  data-testid="pref-unlock-secondary-modules-toggle"
                  onClick={() => {
                    const next = !secondaryUnlocked;
                    haptics.tap();
                    setSecondaryModulesOverride(next);
                    setSecondaryUnlocked(next);
                    const currentDisplayed = getDisplayedModuleIds();
                    const nextModules: ModuleId[] = next
                      ? Array.from(new Set([...currentDisplayed, ...GATED_MODULE_IDS]))
                      : currentDisplayed.filter((m) => !GATED_MODULE_IDS.includes(m));
                    const saved = saveSelectedModules(
                      nextModules.length > 0 ? nextModules : [...CORE_UNLOCKED_MODULE_IDS]
                    );
                    setActiveModules(saved.length > 0 ? saved : [...CORE_UNLOCKED_MODULE_IDS]);
                    onToast?.(
                      isArabic
                        ? next
                          ? 'تم فتح التخصصات الإضافية في قائمة الأقسام'
                          : 'تم إعادة قفل التخصصات حتى المستوى ٣'
                        : next
                          ? 'Secondary specialties unlocked in Sections'
                          : 'Secondary specialties restored to Level 3 gate'
                    );
                  }}
                  className="min-h-[48px] px-4 rounded-xl border text-xs font-black shrink-0 cursor-pointer"
                  style={
                    secondaryUnlocked
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }
                  }
                >
                  {secondaryUnlocked ? (isArabic ? 'مفتوح' : 'Unlocked') : isArabic ? 'مغلق' : 'Gated'}
                </button>
              </div>
            </div>

            {/* Schema Categories (Audio, Pedagogy, System) */}
            {Array.from(grouped.entries()).map(([cat, fields]) => (
              <div key={cat} className="space-y-2.5">
                <h3 className="text-xs font-black text-muted m-0">
                  {isArabic ? CATEGORY_LABELS_AR[cat] : CATEGORY_LABELS[cat]}
                </h3>
                <div className="pref-section__fields">
                  {cat === 'audio' && (
                    <div className="p-3.5 space-y-3 border-b border-border">
                      <button
                        type="button"
                        data-testid="sound-test-button"
                        onClick={() => void handleSoundTest()}
                        aria-busy={isTestingSound}
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-surface-2 border border-border text-text font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Volume2 size={16} className={isTestingSound ? 'text-success animate-pulse' : 'text-primary'} />
                        <span>{isArabic ? 'اختبار الصوت' : 'Test Sound'}</span>
                      </button>

                      <div data-testid="arabic-voice-selector" className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs text-text">
                            {isArabic ? 'الصوت العربي (مصري)' : 'Arabic Voice (Egyptian)'}
                          </span>
                          <button
                            type="button"
                            data-testid="arabic-voice-preview"
                            onClick={handlePreviewArabicVoice}
                            className="min-h-[48px] px-3 py-1.5 rounded-xl bg-surface-2 border border-border text-text font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Volume2 size={14} className={isPreviewingVoice ? 'text-success animate-pulse' : 'text-primary'} />
                            <span>{isArabic ? 'جرّب الصوت' : 'Preview'}</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2" role="radiogroup">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={selectedArabicVoice === 'female'}
                            data-testid="arabic-voice-female"
                            onClick={() => handleSelectArabicVoice('female')}
                            className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black cursor-pointer"
                            style={
                              selectedArabicVoice === 'female'
                                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                                : { backgroundColor: 'var(--surface-2)', color: 'var(--ink)', borderColor: 'var(--border)' }
                            }
                          >
                            {isArabic ? 'سلمى (افتراضي)' : 'Salma (Default)'}
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={selectedArabicVoice === 'male'}
                            data-testid="arabic-voice-male"
                            onClick={() => handleSelectArabicVoice('male')}
                            className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black cursor-pointer"
                            style={
                              selectedArabicVoice === 'male'
                                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                                : { backgroundColor: 'var(--surface-2)', color: 'var(--ink)', borderColor: 'var(--border)' }
                            }
                          >
                            {isArabic ? 'شاكر' : 'Shakir'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {fields.map((f) => {
                    const effectiveValue =
                      f.id === 'dialect' && profile?.dialect
                        ? profile.dialect
                        : f.id === 'level' && profile?.level
                          ? profile.level
                          : f.id === 'goal' && profile?.goal
                            ? profile.goal
                            : values[f.id];
                    return (
                      <FieldRenderer
                        key={f.id}
                        field={f}
                        value={effectiveValue as boolean | string | number}
                        isArabic={isArabic}
                        onChange={(v) => handleFieldChange(f.id, v)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Progress Backup & Restore */}
            {progress && (
              <div className="p-4 rounded-xl bg-surface border border-border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-xs text-text inline-flex items-center gap-1.5">
                    <Database size={15} className="text-primary" />
                    <span>{isArabic ? 'نسخة احتياطية من تقدمك' : 'Progress Backup'}</span>
                  </span>
                  <span className="text-[11px] font-bold text-muted tabular-nums">
                    {Math.max(progress.score || 0, progression?.xp || 0)}{' '}
                    {isArabic ? 'نقطة' : 'pts'}
                  </span>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={handleImportFile}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="pref-vault-btn"
                  >
                    <Download size={15} />
                    <span>{isArabic ? 'حفظ ملف التقدم' : 'Save Backup'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="pref-vault-btn"
                  >
                    <Upload size={15} />
                    <span>{isArabic ? 'استعادة من ملف' : 'Restore Backup'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* 100% Offline, API-Key-Free — Personal API key input removed for clean public release */}

            {/* Secondary Shortcuts (Launch Gate, Android APK on Web, Review, YouTube) */}
            <div className="flex flex-wrap gap-2">
              {onOpenLaunchGate && (
                <button
                  type="button"
                  data-testid="preferences-open-launch-gate"
                  onClick={onOpenLaunchGate}
                  className="min-h-[48px] px-4 rounded-xl bg-surface border border-border text-text font-bold text-xs cursor-pointer"
                >
                  {isArabic ? 'اختيار الأقسام الرئيسية' : 'Choose Main Sections'}
                </button>
              )}
              {onOpenHome && (
                <button
                  type="button"
                  onClick={onOpenHome}
                  className="min-h-[48px] px-4 rounded-xl bg-surface border border-border text-text font-bold text-xs cursor-pointer"
                >
                  {isArabic ? 'الصفحة الرئيسية' : 'Home Screen'}
                </button>
              )}
              {onOpenReview && (
                <button
                  type="button"
                  onClick={onOpenReview}
                  className="min-h-[48px] px-4 rounded-xl bg-surface border border-border text-text font-bold text-xs cursor-pointer"
                >
                  {isArabic ? 'قيّم التطبيق' : 'Review App'}
                </button>
              )}
              {!Capacitor.isNativePlatform() && (
                <a
                  data-testid="settings-apk-download-btn"
                  href={ANDROID_APK_RELEASE.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 rounded-xl bg-surface border border-border text-text font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Smartphone size={15} />
                  <span>{isArabic ? 'تطبيق الأندرويد' : 'Android App'}</span>
                </a>
              )}
              <ParentGateLink
                href="https://youtube.com/@sciamrsherif"
                isArabic={isArabic}
                data-testid="preferences-youtube-link"
                className="min-h-[48px] px-4 rounded-xl bg-surface border border-border text-text font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Youtube size={15} />
                <span>{isArabic ? 'شروحات يوتيوب' : 'YouTube Tutorials'}</span>
              </ParentGateLink>
            </div>

            {/* Guarded Progress Reset (Fresh Start / QA Support) */}
            <div className="p-4 rounded-xl bg-surface border border-border flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-0.5">
                <span className="font-black text-xs text-text block">
                  {isArabic ? 'إعادة ضبط التقدم (بداية جديدة)' : 'Reset Progress (Fresh Start)'}
                </span>
                <span className="text-[11px] text-muted block leading-snug">
                  {isArabic
                    ? 'يمسح تقدمك وإعداداتك المحلية على هذا الجهاز فقط بعد التأكيد.'
                    : 'Clears local progress and settings on this device after confirmation.'}
                </span>
              </div>
              <button
                type="button"
                data-testid="pref-reset-progress-btn"
                onClick={() => {
                  haptics.tap();
                  setResetConfirmOpen(true);
                }}
                className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition active:scale-95"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--danger)',
                  color: 'var(--danger)',
                }}
              >
                <RotateCcw size={14} className="shrink-0" />
                <span>{isArabic ? 'إعادة ضبط التقدم' : 'Reset Progress'}</span>
              </button>
            </div>

            <p className="text-[11px] text-muted pt-2 border-t border-border m-0 leading-relaxed flex flex-wrap items-center justify-between gap-2">
              <span>
                {isArabic
                  ? 'مجاني للأبد بدون إعلانات وبدون تتبّع · تصميم وتطوير عمرو شريف — الإسكندرية، مصر.'
                  : '100% free forever, zero ads, zero tracking · Built by Amr Sherif — Alexandria, Egypt.'}
              </span>
              <span
                dir="ltr"
                data-testid="preferences-app-version"
                className="font-mono font-black px-2 py-0.5 rounded-lg border"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {APP_VERSION_LABEL}
              </span>
            </p>
          </div>
        </details>

        {/* ============================================================
            CREDITS & ACKNOWLEDGMENTS (شكر وتقدير)
           ============================================================ */}
        <section
          data-testid="preferences-credits-card"
          aria-label={isArabic ? 'شكر وتقدير' : 'Credits & Acknowledgments'}
          className="pref-card space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Heart size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <h2 className="font-black text-base m-0" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'شكر وتقدير' : 'Credits & Acknowledgments'}
              </h2>
            </div>
            <span
              dir="ltr"
              data-testid="preferences-credits-version"
              className="text-[11px] font-mono font-black px-2.5 py-1 rounded-full border shrink-0"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink-muted)',
              }}
            >
              {APP_VERSION_LABEL}
            </span>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed m-0" style={{ color: 'var(--ink)' }}>
            {isArabic
              ? 'تطبيق «اقرأ — جسر التفكير» مشروع تعليمي حرّ ومجاني ١٠٠٪ للأبد، بلا إعلانات وبلا تتبّع، يعمل بدون إنترنت؛ من تصميم وتطوير عمرو شريف (الإسكندرية، مصر) ليكون جسراً حقيقياً لتعلّم اللغات والقرآن والمعرفة لكل متعلّم في العالم العربي.'
              : 'Thinking Bridge is a 100% free, ad-free, offline-first educational project built by Amr Sherif (Alexandria, Egypt) to make languages, Quran study, and joyful learning accessible to everyone.'}
          </p>

          <div
            className="rounded-xl border p-3 space-y-1.5 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--ink-muted)',
            }}
          >
            <div>
              <strong style={{ color: 'var(--ink)' }}>
                {isArabic ? 'المصادر المفتوحة والمجتمع: ' : 'Open Resources & Community: '}
              </strong>
              <span>
                {isArabic
                  ? 'الشكر الجزيل لكل من ساهم بنشر العلم المفتوح — مشروع Tanzil للنص القرآني، خط Amiri Quran، قواميس Wiktionary / Kaikki المفتوحة، ومجتمع البرمجيات الحرة (AGPLv3).'
                  : 'Deep gratitude to the open-knowledge community — Tanzil Quranic text, Amiri Quran typography, open Wiktionary/Kaikki lexicons, and open-source contributors (AGPLv3).'}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--ink)' }}>
                {isArabic ? 'رسالة التعلّم: ' : 'Spirit of Learning: '}
              </strong>
              <span>
                {isArabic
                  ? 'خيرُ العلمِ ما نُشِرَ وتُعلِّمَ وعُلِّمَ — شارك التطبيق مع من تحب ليبقى الأثر مستمراً.'
                  : 'Knowledge grows when shared freely — pass it on to anyone beginning their learning journey.'}
              </span>
            </div>
          </div>
        </section>
      </main>

      {resetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-progress-title"
          data-testid="pref-reset-confirm-modal"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setResetConfirmOpen(false)}
          />
          <div
            className="relative w-full max-w-sm rounded-3xl border p-5 shadow-2xl space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
              >
                <AlertTriangle size={20} />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 id="reset-progress-title" className="text-base font-black m-0" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'تأكيد إعادة ضبط التقدم؟' : 'Confirm Reset Progress?'}
                </h3>
                <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic
                    ? 'سيتم مسح جميع الدروس المكتملة، النقاط، الإعدادات المحلية والبدء من جديد على هذا الجهاز. لا يمكن التراجع عن هذا الإجراء.'
                    : 'This will clear all local progress, XP, and settings on this device and start fresh. This cannot be undone.'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-testid="pref-reset-cancel-btn"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[48px] px-4 rounded-xl border text-xs font-black cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {isArabic ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                data-testid="pref-reset-confirm-btn"
                onClick={handleConfirmResetProgress}
                className="min-h-[48px] px-4 rounded-xl border text-xs font-black cursor-pointer"
                style={{
                  backgroundColor: 'var(--danger)',
                  borderColor: 'var(--danger)',
                  color: '#FFFFFF',
                }}
              >
                {isArabic ? 'نعم، ابدأ من جديد' : 'Yes, Reset All'}
              </button>
            </div>
          </div>
        </div>
      )}

      <TabTutorialModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        language={profile?.language ?? 'english'}
        initialTab="preferences"
      />
    </div>
  );
}
