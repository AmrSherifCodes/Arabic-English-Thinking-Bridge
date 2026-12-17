import React, { useState, useMemo, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { Youtube, Download, Upload, ShieldCheck, Database, Key, CheckCircle2, XCircle, Loader2, Volume2, X, Smartphone, Lock, WifiOff, Zap } from 'lucide-react';
import { ANDROID_APK_RELEASE } from '../../config/releaseFlags';
import { TabTutorialModal } from '../../components/TabTutorialModal';
import { LanguageFlag } from '../../components/LanguageFlag';
import { CATEGORY_LABELS, CATEGORY_LABELS_AR, PreferenceCategory } from './settingsSchema';
import { usePreferences } from './usePreferences';
import { FieldRenderer } from './FieldRenderer';
import { UserProfile, UserProgress, SourceLanguage, TargetLanguage } from '../../types';
import { SOURCE_LANGUAGES, TARGET_LANGUAGE_META } from '../../data/languages';
import { downloadProgressBackup, importUserProgressJson, getVaultAuditSnapshot } from '../../utils/storage';
import { API_BASE_URL } from '../../utils/api';
import { consumeDailyApiQuota } from '../../utils/apiQuota';
import { getUserGeminiKey, setUserGeminiKey } from '../../services/geminiLexicon';
import { AgeTrackSlider } from '../../components/AgeTrack';
import { SupportModal } from '../../components/SupportModal';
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
import { useGuidePreferences, type LearnerTrack as GuideLearnerTrack } from '../../utils/guideMode';
import type { HighSchoolTrack } from './usePreferences';
import type { ProgressionState } from '../../progression/types';
import { OfflinePacksCard } from './OfflinePacksCard';
import { StreakReminderCard } from './StreakReminderCard';
import {
  getMotionPreference,
  getCurrentMotionTier,
  setMotionPreference,
  type MotionPreference,
  type MotionTier,
} from '../../lib/motionTier';
import { isUiSoundEnabled, playWoodClick, setUiSoundEnabled } from '../../lib/uiSound';
import './preferences.css';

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
  const [supportOpen, setSupportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { values, set, schema } = usePreferences();
  const { learnerTrack: guideLearnerTrack, setLearnerTrack: setGuideLearnerTrack } = useGuidePreferences();
  const isArabic = propIsArabic ?? (profile?.language !== 'english');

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

  // Map guideMode learnerTrack to AgeTrackSlider defaults when user hasn't set an explicit ageBand
  const syncedSliderTrack =
    values.ageBand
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
  const { isInstallable, isStandalone, dismissed: pwaDismissed, triggerInstall, dismissInstallPill } = usePwaInstall();

  const [customGeminiKey, setCustomGeminiKey] = useState<string>(() => getUserGeminiKey());
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error'; msg: string } | null>(null);
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);

  const selectedArabicVoice: ArabicVoiceId = normalizeArabicVoiceId(values.arabicVoice);

  const handleSelectArabicVoice = (voice: ArabicVoiceId) => {
    haptics.tap();
    setSelectedArabicVoice(voice);
    set('arabicVoice', voice);
    set('voiceModel', voice === 'male' ? 'ar-EG-ShakirNeural' : 'ar-EG-SalmaNeural');
    onToast?.(
      isArabic
        ? voice === 'male'
          ? '🎙️ تم اختيار صوت شاكر (مصري)'
          : '🎙️ تم اختيار صوت سلمى (مصري — افتراضي)'
        : voice === 'male'
          ? '🎙️ Switched Arabic voice to Shakir (Egyptian)'
          : '🎙️ Switched Arabic voice to Salma (Egyptian — Default)'
    );
  };

  const [isTestingSound, setIsTestingSound] = useState(false);
  const handleSoundTest = async () => {
    if (isTestingSound) return;
    haptics.tap();
    unlockAudio();
    setIsTestingSound(true);
    try {
      soundFX.playCorrect();
      await new Promise((r) => setTimeout(r, 450));
      const arOk = await speakUnified({ text: 'أهلاً بك في جسر التفكير', lang: 'ar-EG', rate: TTS_RATE_NORMAL, isArabic });
      if (arOk) {
        await speakUnified({ text: 'Welcome to Thinking Bridge', lang: 'en-US', rate: TTS_RATE_NORMAL, isArabic });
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

  const handleThemeChange = (newTheme: 'warm-daylight' | 'midnight-navy' | 'amoled-obsidian') => {
    selectTheme(newTheme);
    onToast?.(
      isArabic
        ? newTheme === 'warm-daylight'
          ? '📜 تم تفعيل ورق مصري دافئ (الافتراضي)'
          : newTheme === 'amoled-obsidian'
            ? '🌑 تم تفعيل الوضع الليلي الأسود'
            : '🌌 تم تفعيل الوضع الليلي الهادئ'
        : newTheme === 'warm-daylight'
          ? '📜 Switched to Warm Egyptian Paper'
          : newTheme === 'amoled-obsidian'
            ? '🌑 Switched to Deep Night Black'
            : '🌌 Switched to Dark Mode'
    );
  };

  const handleSaveGeminiKey = (val: string) => {
    const trimmed = val.trim();
    setCustomGeminiKey(trimmed);
    setTestResult(null);
    if (trimmed) {
      if (!setUserGeminiKey(trimmed)) {
        onToast?.(isArabic ? 'تعذر حفظ المفتاح. تحقق من إعدادات التخزين في المتصفح.' : 'Unable to save the key. Check your browser storage settings.');
        return;
      }
      onToast?.(isArabic ? '✅ تم حفظ مفتاح Gemini الخاص بك!' : '✅ Custom Gemini key saved!');
    } else {
      if (!setUserGeminiKey('')) {
        onToast?.(isArabic ? 'تعذر إزالة المفتاح من التخزين.' : 'Unable to remove the key from browser storage.');
        return;
      }
      onToast?.(isArabic ? '🗑️ تم إزالة المفتاح المخصص' : '🗑️ Custom key removed');
    }
  };

  const handleTestKey = async () => {
    const trimmed = customGeminiKey.trim();
    if (!trimmed) {
      setTestResult({
        status: 'error',
        msg: isArabic ? 'يرجى إدخال مفتاح API أولاً' : 'Please enter an API key first',
      });
      return;
    }

    setIsTestingKey(true);
    setTestResult(null);

    try {
      if (!consumeDailyApiQuota()) {
        setTestResult({
          status: 'error',
          msg: isArabic ? 'تم الوصول إلى الحد اليومي للذكاء الاصطناعي. يتجدد غداً.' : 'Daily AI limit reached. Resets tomorrow.',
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
        if (!setUserGeminiKey(trimmed)) {
          setTestResult({
            status: 'error',
            msg: isArabic ? 'تعذر حفظ المفتاح في تخزين المتصفح.' : 'The key was verified but could not be saved in browser storage.',
          });
          return;
        }

        setTestResult({
          status: 'success',
          msg: isArabic
            ? '✅ المفتاح يعمل بنجاح! طلاقة كاملة وبدون حدود مجانية.'
            : '✅ Key verified successfully! Unlimited AI access active.',
        });
        onToast?.(isArabic ? '✅ تم التحقق من المفتاح بنجاح!' : '✅ Key verified successfully!');
      } else {
        throw new Error(data?.error?.message || data?.error || 'Invalid API key');
      }
    } catch {
      setTestResult({
        status: 'error',
        msg: isArabic
          ? '❌ فشل التحقق من المفتاح. تأكد من صحة المفتاح من Google AI Studio.'
          : '❌ Verification failed. Please check your key from Google AI Studio.',
      });
    } finally {
      setIsTestingKey(false);
    }
  };

  const [discordWebhookUrl, setDiscordWebhookUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('tb.discordWebhook') || '';
    } catch {
      return '';
    }
  });
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [webhookResult, setWebhookResult] = useState<{ status: 'success' | 'error'; msg: string } | null>(null);

  const handleSaveWebhook = (url: string) => {
    try {
      localStorage.setItem('tb.discordWebhook', url.trim());
      setWebhookResult({
        status: 'success',
        msg: isArabic ? '🟢 تم حفظ رابط Discord Webhook بنجاح!' : '🟢 Discord Webhook URL saved successfully!',
      });
    } catch {
      setWebhookResult({
        status: 'error',
        msg: isArabic ? '🔴 تعذر الحفظ محلياً' : '🔴 Failed to save locally',
      });
    }
  };

  const handleTestWebhook = async () => {
    const url = discordWebhookUrl.trim();
    if (!url) {
      setWebhookResult({
        status: 'error',
        msg: isArabic ? 'يرجى إدخال رابط Discord Webhook أولاً' : 'Please enter a Discord Webhook URL first',
      });
      return;
    }
    setIsTestingWebhook(true);
    setWebhookResult(null);

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `🧪 **Thinking Bridge Discord Webhook Test!**\n> Live connection established successfully from ${profile?.name || 'Learner'} 🟢`,
        }),
      });

      if (resp.ok || resp.status === 204) {
        setWebhookResult({
          status: 'success',
          msg: isArabic ? '🟢 وصل الاختبار لسيرفر Discord بنجاح!' : '🟢 Test payload delivered to Discord successfully!',
        });
      } else {
        setWebhookResult({
          status: 'error',
          msg: isArabic ? `🔴 فشل الاتصال بـ Discord (رمز الخطأ: ${resp.status})` : `🔴 Connection failed (HTTP ${resp.status})`,
        });
      }
    } catch (err: any) {
      setWebhookResult({
        status: 'error',
        msg: isArabic ? `🔴 خطأ في الاتصال: ${err.message}` : `🔴 Network error: ${err.message}`,
      });
    } finally {
      setIsTestingWebhook(false);
    }
  };

  const grouped = useMemo(() => {
    const m = new Map<PreferenceCategory, typeof schema>();
    for (const f of schema) {
      const list = m.get(f.category) ?? [];
      (list as typeof schema[number][]).push(f);
      m.set(f.category, list as typeof schema);
    }
    return m;
  }, [schema]);

  const handleFieldChange = (fId: string, v: boolean | string | number) => {
    set(fId, v);
    if (fId === 'hapticsEnabled' && typeof v === 'boolean') {
      setHapticsEnabled(v);
      if (v) haptics.tap();
    }
    if (profile && onSaveProfile) {
      if (fId === 'dialect' || fId === 'level' || fId === 'goal') {
        onSaveProfile({
          ...profile,
          [fId]: v as any,
        });
      }
    }
    onToast?.(isArabic ? 'تم حفظ التفضيلات تلقائياً' : 'Preferences saved automatically');
  };

  const handleExportBackup = () => {
    if (!progress) return;
    try {
      downloadProgressBackup(progress);
      onToast?.(isArabic ? '✅ تم تصدير النسخة الاحتياطية بنجاح' : '✅ Progress exported successfully');
    } catch {
      onToast?.(isArabic ? '❌ فشل تصدير البيانات' : '❌ Failed to export backup');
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
        onToast?.(isArabic ? '🎉 تم استعادة تقدمك بنجاح!' : '🎉 Progress restored successfully!');
      } else {
        onToast?.(isArabic ? '❌ الملف غير صالح أو تالف' : '❌ Invalid or corrupted backup file');
      }
    } catch {
      onToast?.(isArabic ? '❌ حدث خطأ أثناء القراءة' : '❌ Failed to read backup file');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="pref-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="pref-header sticky top-0 z-40 backdrop-blur-md pt-safe">
        <button
          onClick={onBack}
          className="pref-header__back-btn min-h-[52px] px-4 font-black text-sm flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
          aria-label={isArabic ? 'رجوع' : 'Back'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
            {isArabic ? (
              <>
                <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
              </>
            ) : (
              <>
                <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
              </>
            )}
          </svg>
          <span>{isArabic ? 'رجوع' : 'Back'}</span>
        </button>

        <div className="pref-header__title-group">
          <h1 className="pref-header__title">{isArabic ? 'إعدادات التجربة والتفكير' : 'Preferences'}</h1>
          <span className="pref-header__badge inline-flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5">
              <LanguageFlag code={sourceLang} size={16} />
              <span>{sourceLabel}</span>
            </span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isArabic ? 'rotate-180 shrink-0' : 'shrink-0'}>
              <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
            </svg>
            <span className="inline-flex items-center gap-1.5">
              <LanguageFlag code={targetLang} size={16} />
              <span>{targetLabel}</span>
            </span>
          </span>
        </div>

        <button
          onClick={() => setShowGuide(true)}
          className="pref-header__guide-btn min-h-[48px] min-w-[48px]"
          aria-label={isArabic ? 'دليل الإعدادات' : 'Preferences Guide'}
        >
          ❓
        </button>
      </header>

      <div className="pref-content space-y-6">
        {/* Non-intrusive, dismissible Android PWA Install Pill */}
        {isInstallable && !isStandalone && !pwaDismissed && (
          <div
            data-testid="settings-pwa-install-pill"
            className="p-3 rounded-2xl border flex items-center justify-between gap-2.5 shadow-sm"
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
                  onToast?.(isArabic ? '✅ تم تثبيت التطبيق بنجاح!' : '✅ App installed!');
                }
              }}
              className="flex-1 min-h-[44px] flex items-center gap-2.5 text-start cursor-pointer"
            >
              <Download size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="text-xs sm:text-sm font-black leading-snug">
                {isArabic
                  ? 'ثبّت التطبيق على موبايلك — يشتغل بدون نت'
                  : 'Install app on your phone — works offline'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                dismissInstallPill();
              }}
              aria-label={isArabic ? 'إخفاء' : 'Dismiss'}
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Direct Android APK Download Card */}
        {!Capacitor.isNativePlatform() && (
          <section
            data-testid="settings-apk-download-card"
            className="p-4 rounded-3xl border flex flex-wrap items-center justify-between gap-3 shadow-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <Smartphone size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'تحميل تطبيق الموبايل للأندرويد' : 'Download Android App'}
                </h3>
                <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                    {ANDROID_APK_RELEASE.version} · {ANDROID_APK_RELEASE.sizeMb}
                  </span>{' '}
                  · {isArabic ? 'يعمل ١٠٠٪ بدون إنترنت' : '100% Offline Ready'}
                </p>
              </div>
            </div>
            <a
              data-testid="settings-apk-download-btn"
              href={ANDROID_APK_RELEASE.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-4 py-2.5 rounded-2xl font-black text-xs inline-flex items-center justify-center gap-2 shrink-0 tb-btn-3d tb-btn-emerald"
            >
              <Download size={16} />
              <span>{isArabic ? 'تحميل تطبيق الأندرويد' : 'Download Android App'}</span>
            </a>
          </section>
        )}

        {/* Launch Gate Shortcut (Languages vs. Quran Sanctuary) */}
        {onOpenLaunchGate && (
          <section className="p-4 rounded-3xl bg-surface border border-border shadow-md flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider block" style={{ color: 'var(--gold)' }}>
                {isArabic ? 'بوابة البداية السريعة' : '2-Icon Launch Gate'}
              </span>
              <h3 className="text-sm font-black text-text mt-0.5">
                {isArabic ? 'تعلم اللغات / القرآن الكريم' : 'Learn Languages / Quran Hifz'}
              </h3>
            </div>
            <button
              type="button"
              data-testid="preferences-open-launch-gate"
              onClick={onOpenLaunchGate}
              className="min-h-[52px] px-4 py-2 rounded-2xl tb-btn-3d tb-btn-gold font-black text-xs shrink-0 cursor-pointer"
            >
              {isArabic ? 'فتح البوابة 🚪' : 'Open Gate 🚪'}
            </button>
          </section>
        )}

        {/* Language Bridge Banner */}
        {onOpenLanguageSelector && (
          <section className="p-4 rounded-3xl bg-surface border border-border shadow-md flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-success block">
                {isArabic ? 'مسار التفكير النشط' : 'Active Thinking Bridge'}
              </span>
              <h3 className="text-sm font-black text-text mt-0.5 inline-flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <LanguageFlag code={sourceLang} size={16} />
                  <span>{sourceLabel}</span>
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isArabic ? 'rotate-180 shrink-0' : 'shrink-0'}>
                  <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                </svg>
                <span className="inline-flex items-center gap-1.5">
                  <LanguageFlag code={targetLang} size={16} />
                  <span>{targetLabel}</span>
                </span>
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenLanguageSelector}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-surface-2 border border-border text-text font-bold text-xs hover:border-success transition active:scale-95 shrink-0 cursor-pointer"
            >
              {isArabic ? 'تغيير اللغات 🌐' : 'Switch Languages 🌐'}
            </button>
          </section>
        )}

        {/* Role & Age Configurator */}
        <section className="pref-section">
          <h2 className="pref-section__title">
            {isArabic ? '👤 الملف العمري والمسار الدراسي' : '👤 Learner Profile & Stage'}
          </h2>
          <div className="pref-section__fields">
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
        </section>

        {/* Appearance (Simple) */}
        <section className="pref-section">
          <h2 className="pref-section__title">
            {isArabic ? '🎨 ألوان التطبيق' : '🎨 App Colors'}
          </h2>
          <div className="pref-section__fields space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-surface-2 border border-border gap-2.5">
              <span className="font-bold text-sm text-text">
                {isArabic ? 'اختار لون الخلفية المريح لعينك' : 'Choose your theme'}
              </span>
              <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5">
                <button
                  type="button"
                  data-testid="pref-theme-warm-paper"
                  onClick={() => handleThemeChange('warm-daylight')}
                  className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                  style={
                    themeId === 'warm-daylight'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                  }
                >
                  📜 {isArabic ? 'ورق مصري (افتراضي)' : 'Warm Paper'}
                </button>
                <button
                  type="button"
                  data-testid="pref-theme-dark"
                  onClick={() => handleThemeChange('midnight-navy')}
                  className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                  style={
                    themeId === 'midnight-navy'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                  }
                >
                  🌙 {isArabic ? 'ليلي هادئ' : 'Dark Mode'}
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('amoled-obsidian')}
                  className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                  style={
                    themeId === 'amoled-obsidian'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                  }
                >
                  🌑 {isArabic ? 'أسود ليلي' : 'Deep Black'}
                </button>
              </div>
            </div>

            {/* Adaptive Motion Engine Override (Auto / Rich / Lite) */}
            <div className="p-4 rounded-2xl bg-surface-2 border border-border space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-xs text-text">
                  {isArabic ? 'حركة الواجهة والأداء' : 'Motion & Animation Tier'}
                </span>
                <span
                  data-testid="motion-active-tier-badge"
                  className="text-[11px] font-black px-2 py-0.5 rounded-lg border"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                >
                  {activeMotionTier === 'rich'
                    ? (isArabic ? 'غني (Rich)' : 'Rich')
                    : (isArabic ? 'خفيف (Lite)' : 'Lite')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'auto' as const, ar: 'تلقائي', en: 'Auto' },
                    { id: 'rich' as const, ar: 'غني', en: 'Rich' },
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
                      className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black cursor-pointer tb-pressable"
                      style={
                        active
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent-lip)' }
                          : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                      }
                    >
                      {isArabic ? opt.ar : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tactile Micro-SFX Toggle */}
            <div className="p-4 rounded-2xl bg-surface-2 border border-border flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-black text-xs text-text block">
                  {isArabic ? 'المؤثرات الصوتية للضغط والإجابات' : 'Tactile UI Sound Effects'}
                </span>
                <span className="text-[11px] text-muted">
                  {isArabic ? 'نقرة خشبية هادئة ونغمة خفيفة عند الإجابة' : 'Soft wood-click & subtle answer chimes'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={uiSoundOn}
                data-testid="ui-sound-toggle"
                onClick={handleToggleUiSound}
                className="min-h-[48px] px-4 rounded-xl border text-xs font-black shrink-0 cursor-pointer tb-pressable"
                style={
                  uiSoundOn
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent-lip)' }
                    : { backgroundColor: 'var(--surface)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }
                }
              >
                {uiSoundOn ? (isArabic ? 'مُفعّل' : 'On') : (isArabic ? 'صامت' : 'Off')}
              </button>
            </div>

            {/* Collapsed Advanced Developer Settings Drawer (BYOK / Gemini API Key) */}
            <details className="rounded-2xl bg-surface-2 border border-border overflow-hidden">
              <summary className="min-h-[48px] px-4 py-3 font-black text-xs text-muted cursor-pointer select-none flex items-center justify-between">
                <span>{isArabic ? '⚙️ إعدادات متقدمة (للمطورين)' : '⚙️ Advanced Settings (Developers)'}</span>
              </summary>
              <div className="p-4 pt-1 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-text flex items-center gap-1.5">
                    <Key size={16} className="text-primary" />
                    <span>{isArabic ? 'مفتاح الذكاء الاصطناعي الشخصي' : 'Personal Gemini API Key'}</span>
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-success/20 text-success">
                    {isArabic ? 'اختياري' : 'Optional'}
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {isArabic
                    ? 'للمطورين فقط: يمكنك إضافة مفتاحك الشخصي لاستخدام الذكاء الاصطناعي بدون حدود يومية.'
                    : 'For developers: enter your personal key for unlimited AI responses.'}
                </p>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                  <input
                    type="password"
                    value={customGeminiKey}
                    onChange={(e) => setCustomGeminiKey(e.target.value)}
                    placeholder={isArabic ? 'أدخل المفتاح هنا...' : 'Enter API key...'}
                    className="flex-1 p-2.5 rounded-xl bg-surface border border-border text-text text-sm font-mono focus:outline-none focus:border-success w-full"
                  />
                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => handleSaveGeminiKey(customGeminiKey)}
                      className="flex-1 sm:flex-none min-h-[48px] px-4 py-2.5 rounded-xl bg-primary text-on-primary font-black text-xs transition active:scale-95 shadow-md cursor-pointer"
                    >
                      {isArabic ? 'حفظ' : 'Save'}
                    </button>
                    <button
                      type="button"
                      disabled={isTestingKey || !customGeminiKey.trim()}
                      onClick={handleTestKey}
                      className="flex-1 sm:flex-none min-h-[48px] px-4 py-2.5 rounded-xl bg-surface border border-border hover:border-success text-text font-bold text-xs transition active:scale-95 disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isTestingKey ? (
                        <Loader2 size={14} className="animate-spin text-primary" />
                      ) : (
                        <span>{isArabic ? 'اختبار المفتاح 🧪' : 'Test Key 🧪'}</span>
                      )}
                    </button>
                  </div>
                </div>

                {testResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                      testResult.status === 'success'
                        ? 'bg-success/20 border-success text-success'
                        : 'bg-danger/20 border-danger text-danger'
                    }`}
                  >
                    {testResult.status === 'success' ? (
                      <CheckCircle2 size={16} className="shrink-0" />
                    ) : (
                      <XCircle size={16} className="shrink-0" />
                    )}
                    <span>{testResult.msg}</span>
                  </div>
                )}
              </div>
            </details>
          </div>
        </section>

        <OfflinePacksCard isArabic={isArabic} onToast={onToast} />
        <StreakReminderCard isArabic={isArabic} onToast={onToast} />

        {Array.from(grouped.entries()).map(([cat, fields]) => (
          <section key={cat} className="pref-section">
            <h2 className="pref-section__title">
              {isArabic ? CATEGORY_LABELS_AR[cat] : CATEGORY_LABELS[cat]}
            </h2>
            <div className="pref-section__fields">
              {cat === 'audio' && (
                <button
                  type="button"
                  data-testid="sound-test-button"
                  onClick={() => void handleSoundTest()}
                  aria-busy={isTestingSound}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-surface-2 border border-border hover:border-success text-text font-black text-sm flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer break-words"
                >
                  <Volume2 size={16} className={isTestingSound ? 'text-success animate-pulse' : 'text-primary'} />
                  <span>{isArabic ? 'اختبار الصوت 🔊' : 'Test sound 🔊'}</span>
                </button>
              )}
              {cat === 'audio' && (
                <div
                  data-testid="arabic-voice-selector"
                  className="p-3.5 rounded-2xl bg-surface-2 border border-border space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-text">
                      {isArabic ? 'الصوت العربي (المصري)' : 'Arabic Voice (Egyptian)'}
                    </span>
                    <button
                      type="button"
                      data-testid="arabic-voice-preview"
                      onClick={handlePreviewArabicVoice}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface border border-border hover:border-success text-text font-black text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shrink-0"
                    >
                      <Volume2 size={14} className={isPreviewingVoice ? 'text-success animate-pulse' : 'text-primary'} />
                      <span>{isArabic ? 'جرّب الصوت' : 'Preview Voice'}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={isArabic ? 'الصوت العربي (المصري)' : 'Arabic Voice (Egyptian)'}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedArabicVoice === 'female'}
                      data-testid="arabic-voice-female"
                      onClick={() => handleSelectArabicVoice('female')}
                      className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                      style={
                        selectedArabicVoice === 'female'
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                      }
                    >
                      <span>{isArabic ? 'سلمى (مصري — افتراضي)' : 'Salma (Egyptian — Default)'}</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedArabicVoice === 'male'}
                      data-testid="arabic-voice-male"
                      onClick={() => handleSelectArabicVoice('male')}
                      className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
                      style={
                        selectedArabicVoice === 'male'
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                      }
                    >
                      <span>{isArabic ? 'شاكر (مصري)' : 'Shakir (Egyptian)'}</span>
                    </button>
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

            {cat === 'pedagogy' && (
              <div className="pref-dict-card">
                <div className="pref-dict-card__header">
                  <span className="pref-dict-card__badge inline-flex items-center gap-1.5">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                    </svg>
                    <span>{isArabic ? 'القاموس المعتمد' : 'Verified Lexicon'}</span>
                  </span>
                  <span className="pref-dict-card__count">
                    {isArabic ? '+١٠,٠٠٠ كلمة' : '+10,000 Words'}
                  </span>
                </div>
                <p className="pref-dict-card__desc">
                  {isArabic
                    ? 'الكلمات مفلترة بدقة حسب لهجتك ومستواك الحالي، مع مراجعة ذكية تلقائية تفكّرك بالكلمات في وقتها عشان ما تنساش.'
                    : 'Words are filtered to your chosen dialect and level with smart spaced review to help them stick.'}
                </p>
                <div className="pref-dict-card__tags">
                  <span className="pref-dict-card__tag inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{isArabic ? 'عزل كامل للهجات' : 'Strict Dialect Isolation'}</span>
                  </span>
                  <span className="pref-dict-card__tag inline-flex items-center gap-1">
                    <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{isArabic ? '١٠٠٪ بدون إنترنت' : '100% Offline Ready'}</span>
                  </span>
                  <span className="pref-dict-card__tag inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{isArabic ? 'مراجعة ذكية تلقائية' : 'Smart Spaced Review'}</span>
                  </span>
                </div>
              </div>
            )}
          </section>
        ))}

        {/* Progress & Data Vault Section */}
        {progress && (
          <section className="pref-vault-card" aria-label="Progress and Data Vault">
            <div className="pref-vault-card__header">
              <h3 className="pref-vault-card__title">
                <Database className="w-4 h-4 text-teal-400" />
                <span>{isArabic ? 'مخزن البيانات والتقدم' : 'Progress & Data Vault'}</span>
              </h3>
              <span className="pref-vault-card__badge flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
                <span>{isArabic ? 'تخزين آمن ومحمي' : 'Dual-Layer Secured'}</span>
              </span>
            </div>

            <div className="pref-vault-card__grid">
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">
                  {Math.max(progress.score || 0, progression?.xp || 0)}
                </span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'مجموع النقاط' : 'Total Points'}
                </span>
              </div>
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">
                  🔥 {Math.max(progress.streak || 0, progression?.streak || 0)}
                </span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'أيام الاستمرارية' : 'Current Streak'}
                </span>
              </div>
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">
                  ⭐ {Math.max(progress.bestStreak || 0, progression?.streak || 0)}
                </span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'أعلى استمرارية' : 'Best Streak'}
                </span>
              </div>
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">
                  {Math.max(
                    progress.completedLessonIds?.length || 0,
                    progression?.completedLessonIds?.length || 0
                  )}
                </span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'الدروس المنجزة' : 'Lessons Mastered'}
                </span>
              </div>
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">
                  {progress.completedExerciseCount || progress.completedExerciseIds?.length || 0}
                </span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'التمارين المحلولة' : 'Exercises Solved'}
                </span>
              </div>
              <div className="pref-vault-item">
                <span className="pref-vault-item__val">🛡️ {progress.streakShields ?? 2}/5</span>
                <span className="pref-vault-item__lbl">
                  {isArabic ? 'دروع الحماية' : 'Streak Shields'}
                </span>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />

            <details className="rounded-2xl bg-surface-2 border border-border overflow-hidden mt-3">
              <summary className="min-h-[48px] px-4 py-3 font-black text-xs text-muted cursor-pointer select-none flex items-center justify-between">
                <span>{isArabic ? '⚙️ إعدادات متقدمة (للمطورين) — حفظ واسترجاع الملفات' : '⚙️ Advanced Settings (Developers) — File Backup'}</span>
              </summary>
              <div className="p-3 pt-1 border-t border-border pref-vault-actions">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="pref-vault-btn"
                  aria-label={isArabic ? 'حفظ نسخة احتياطية في ملف' : 'Save backup file'}
                >
                  <Download className="w-4 h-4 text-teal-600" />
                  <span>{isArabic ? 'حفظ نسخة من تقدمك في ملف' : 'Save Progress File'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="pref-vault-btn"
                  aria-label={isArabic ? 'استرجاع تقدمك من ملف محفوظ' : 'Load saved progress file'}
                >
                  <Upload className="w-4 h-4 text-teal-600" />
                  <span>{isArabic ? 'استرجاع تقدمك من ملف محفوظ' : 'Load Saved File'}</span>
                </button>
              </div>
            </details>

            {onOpenReview && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={onOpenReview}
                  className="pref-vault-btn w-full justify-center"
                  style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}
                  aria-label={isArabic ? 'تقييم التطبيق واكسب ١٠٠ نقطة' : 'Review app & earn 100 points'}
                >
                  <span>⭐ {isArabic ? 'قيّم التطبيق واكسب ١٠٠ نقطة 🎁' : 'Review & Earn 100 Points 🎁'}</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* 100% Free Forever Note */}
        <section
          className="p-4 rounded-3xl bg-surface-2 border border-[#10B981]/30 space-y-2"
          aria-labelledby="pref-free-title"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 id="pref-free-title" className="font-bold text-sm text-text">
              ✨ {isArabic ? 'مجاني 100% للأبد' : '100% Free Forever'}
            </h3>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-success/20 text-success shrink-0">
              {isArabic ? 'بدون اشتراكات' : 'Zero Paywalls'}
            </span>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            {isArabic
              ? 'جميع الدروس والأركيد وبنك الكلمات والقاموس الناطق مفتوحة بالكامل مجاناً بدون إعلانات وبدون إنترنت.'
              : 'Every lesson, arcade mode, word bank, and talking dictionary is 100% free, ad-free, and offline-ready.'}
          </p>
        </section>

        {/* Creator & Socials Card */}
        <div className="pref-creator-card">
          <div className="pref-creator-card__header">
            <div className="pref-creator-card__avatar-wrap">
              <img
                src="/amr-avatar.png"
                alt="Amr Sherif"
                className="pref-creator-card__avatar"
              />
            </div>
            <div>
              <h3 className="pref-creator-card__name">Amr Sherif</h3>
              <p className="pref-creator-card__sub">
                {isArabic ? 'مبتكر جسر التفكير · الإسكندرية، مصر 🇪🇬' : 'Creator & Architect · Alexandria, Egypt 🇪🇬'}
              </p>
            </div>
          </div>
          <p className="pref-creator-card__bio">
            {isArabic
              ? 'صممت هذا التطبيق مجاناً وبدون أي تتبّع لمساعدة كل عربي على التفكير بالإنجليزية كالمتحدث الأصلي وكسر حواجز الترجمة الحرفية.'
              : 'Designed to help every Arabic speaker bridge the cognitive gap into natural English thinking, 100% free and ad-free.'}
          </p>
          <div className="pref-creator-card__socials flex flex-wrap gap-2">
            <ParentGateLink
              href="https://youtube.com/@sciamrsherif"
              isArabic={isArabic}
              data-testid="preferences-youtube-link"
              className="pref-creator-card__link pref-creator-card__link--yt"
            >
              <Youtube className="w-4 h-4 fill-current" />
              <span>
                {isArabic
                  ? 'شاهد الشروحات على يوتيوب (@sciamrsherif)'
                  : 'Watch Tutorials on YouTube (@sciamrsherif)'}
              </span>
            </ParentGateLink>
            {onOpenHome && (
              <button
                type="button"
                onClick={onOpenHome}
                className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-black cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? '🏠 الصفحة الرئيسية / حول التطبيق' : '🏠 About / Home Screen'}
              </button>
            )}
          </div>
          <p className="text-[11px] text-muted pt-3 mt-3 border-t border-border font-semibold">
            {isArabic
              ? '© 2026 Amr Sherif — All Rights Reserved · جميع الحقوق محفوظة لعمرو شريف (مجاني للاستخدام الشخصي والتعليمي).'
              : '© 2026 Amr Sherif — All Rights Reserved · Free for personal and educational use.'}
          </p>
        </div>
      </div>

      <TabTutorialModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        language={profile?.language ?? 'english'}
        initialTab="preferences"
      />
      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        isArabic={isArabic}
      />
    </div>
  );
}
