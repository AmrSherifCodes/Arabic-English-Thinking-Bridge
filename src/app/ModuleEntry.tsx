// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState, type CSSProperties } from 'react';
import { Capacitor } from '@capacitor/core';
import { IS_PLAY_STORE_BUILD } from '../utils/distribution';
import { isChildProfile } from '../utils/ageProfile';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Crown,
  Download,
  FlaskConical,
  Globe,
  GraduationCap,
  HelpCircle,
  Languages,
  Lock,
  Minus,
  Moon,
  PenLine,
  Plane,
  Plus,
  ScrollText,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  MODULE_META,
  SELECTED_MODULES_EVENT,
  UNLOCK_SECONDARY_MODULES_EVENT,
  VISIBLE_MODULE_IDS,
  getModuleAccessState,
  isModuleHidden,
  type ModuleId,
} from './modules';
import { usePwaInstall } from '../hooks/usePWAInstall';
import { haptics } from '../utils/haptics';
import { WeeklyStreakStrip } from '../components/StreakExperience';
import { AmrGuide } from '../components/AmrGuide';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';
import { useThemeStore } from '../features/gamification/themeStore';
import { useUiMode } from '../utils/uiMode';
import {
  DAILY_GOAL_PRESETS,
  type DailyGoalPreset,
  setDailyTargetPreset,
  loadGoalsState,
} from '../features/gamification/goalsEngine';
import { loadEconomyState, saveEconomyState } from '../features/gamification/economy';

const ENTRY_NAME_KEY = 'tb.userName.v1';
const INTRO_BONUS_CLAIMED_KEY = 'tb.introWelcomeBonus.v1';

function grantOneTimeWelcomeBonus(): boolean {
  try {
    if (localStorage.getItem(INTRO_BONUS_CLAIMED_KEY) === '1') return false;
    const econ = loadEconomyState();
    saveEconomyState({
      ...econ,
      coins: econ.coins + 50,
      coinHistory: [
        {
          id: `tx-welcome-${Date.now()}`,
          delta: 50,
          reasonAr: 'مكافأة الترحيب وإعداد مسارك',
          reasonEn: 'Welcome Setup Bonus',
          timestampISO: new Date().toISOString(),
        },
        ...econ.coinHistory,
      ].slice(0, 40),
    });
    localStorage.setItem(INTRO_BONUS_CLAIMED_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

function loadSavedName(): string {
  try {
    return localStorage.getItem(ENTRY_NAME_KEY) || '';
  } catch {
    return '';
  }
}

function saveUserName(name: string): void {
  try {
    const trimmed = name.trim();
    if (trimmed) localStorage.setItem(ENTRY_NAME_KEY, trimmed);
    else localStorage.removeItem(ENTRY_NAME_KEY);
  } catch {
    // ignore storage quota errors
  }
}

const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  languages: Languages,
  literacy: GraduationCap,
  quran: BookOpen,
  hadith: ScrollText,
  nahw: PenLine,
  science: FlaskConical,
};

const MODULE_TINTS: Record<ModuleId, { bg: string; color: string }> = {
  languages: { bg: 'var(--accent-soft)', color: 'var(--accent)' },
  literacy: { bg: 'var(--gold-soft)', color: 'var(--gold)' },
  quran: { bg: 'var(--fever-soft)', color: 'var(--fever)' },
  hadith: { bg: 'var(--gold-soft)', color: 'var(--gold)' },
  nahw: { bg: 'var(--accent-soft)', color: 'var(--accent)' },
  science: { bg: 'var(--fever-soft)', color: 'var(--fever)' },
};

const ACCENT = 'var(--accent)';

function renderModuleLabel(id: ModuleId, isArabic: boolean) {
  if (id === 'literacy' && isArabic) {
    return (
      <>
        محو الأمية و<span className="whitespace-nowrap">كي جي</span>
      </>
    );
  }
  return isArabic ? MODULE_META[id].ar : MODULE_META[id].en;
}

function HomeHeroBlock({
  isArabic,
  onStartLanguages,
  onOpenQuran,
}: {
  isArabic: boolean;
  onStartLanguages: () => void;
  onOpenQuran?: () => void;
}) {
  return (
    <section
      data-testid="home-hero-block"
      className="tb-card-calm w-full rounded-3xl p-4 sm:p-6 text-center space-y-3"
    >
      <h1
        className="text-xl sm:text-2xl md:text-3xl font-black leading-tight tracking-tight"
        style={{ color: 'var(--ink)' }}
      >
        {isArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}
      </h1>
      <p
        className="text-xs sm:text-sm font-medium leading-relaxed max-w-xl mx-auto"
        style={{ color: 'var(--ink-muted)' }}
      >
        {isArabic
          ? 'اتعلم لغات من الصفر واحفظ القرآن الكريم — مجاني ١٠٠٪، بدون إعلانات، بدون إنترنت'
          : 'Learn languages from zero and memorize the Holy Quran — 100% free, ad-free & offline'}
      </p>
      <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          data-testid="home-hero-cta"
          onClick={() => {
            haptics.tap();
            onStartLanguages();
          }}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-btn-primary"
          style={{
            backgroundColor: 'var(--accent)',
            borderBottomColor: 'var(--accent-lip)',
            color: 'var(--accent-ink)',
          }}
        >
          <Sparkles size={17} className="shrink-0" />
          <span>{isArabic ? 'ابدأ أول دقيقتين دلوقتي' : 'Start your first 2 minutes now'}</span>
        </button>
        {onOpenQuran && (
          <button
            type="button"
            data-testid="home-hero-quran-cta"
            onClick={() => {
              haptics.tap();
              onOpenQuran();
            }}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer tb-btn-secondary"
            style={{
              color: 'var(--ink)',
            }}
          >
            <BookOpen size={17} className="shrink-0" style={{ color: 'var(--accent)' }} />
            <span>{isArabic ? 'افتح المصحف الآن' : 'Open Quran Now'}</span>
          </button>
        )}
      </div>
    </section>
  );
}

interface TileProps {
  id: ModuleId;
  isArabic: boolean;
  selected?: boolean;
  onClick: () => void;
  className?: string;
  pressable?: boolean;
}

function ModuleTile({ id, isArabic, selected = false, onClick, className = '', pressable = false }: TileProps) {
  const Icon = MODULE_ICONS[id];
  return (
    <button
      type="button"
      data-testid={`module-tile-${id}`}
      onClick={() => {
        haptics.tap();
        onClick();
      }}
      aria-pressed={pressable ? selected : undefined}
      className={`relative min-h-[108px] min-w-0 overflow-hidden rounded-3xl flex flex-col items-center justify-center gap-2.5 md:gap-3 p-3.5 cursor-pointer tb-card-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${className}`}
      style={{
        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface)',
        borderColor: selected ? ACCENT : 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <Icon
        aria-hidden="true"
        className="w-8 h-8 md:w-10 md:h-10 shrink-0 [@media(max-height:460px)]:hidden"
        style={{ color: selected ? ACCENT : 'var(--ink-muted)' }}
        strokeWidth={1.75}
      />
      <span className="text-base sm:text-lg md:text-xl font-bold leading-tight text-center">{renderModuleLabel(id, isArabic)}</span>
      {pressable && selected && (
        <span
          aria-hidden="true"
          className="absolute top-2.5 start-2.5 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ backgroundColor: ACCENT, color: 'var(--accent-ink)' }}
        >
          <Check size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/** Compact header control that opens the modules sheet. */
export function ModulesButton({ isArabic, onClick }: { isArabic: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      data-testid="modules-btn"
      onClick={onClick}
      aria-label={isArabic ? 'الأقسام' : 'Sections'}
      className="h-12 min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
    >
      <Plus size={16} style={{ color: ACCENT }} className="shrink-0" />
      <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* First-visit tailored "أقسام" entry page: all 6 modules + Amr guide  */
/* ------------------------------------------------------------------ */

export type AqsamQuickLink = 'story' | 'bubble-arcade' | 'exam' | 'dictionary' | 'chess';

export interface ModulePickerProps {
  isArabic: boolean;
  initialSelection?: readonly ModuleId[];
  onConfirm: (ids: ModuleId[]) => void;
  onQuickStartLanguages?: () => void;
  onQuickLink?: (link: AqsamQuickLink) => void;
  onOpenSettings?: () => void;
  onToggleLanguage?: () => void;
  initialUserName?: string;
  onSaveUserName?: (name: string) => void;
}

export function ModulePicker({
  isArabic,
  onConfirm,
  onQuickLink,
  onOpenSettings,
  onToggleLanguage,
  initialUserName,
  onSaveUserName,
}: ModulePickerProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [speakingIntro, setSpeakingIntro] = useState(false);
  const [userName, setUserName] = useState<string>(() => (initialUserName ?? '').trim() || loadSavedName());
  const [dailyPreset, setDailyPreset] = useState<DailyGoalPreset>(() => loadGoalsState().preset);
  const { isDark, selectTheme } = useThemeStore();
  const [uiMode, setUiMode] = useUiMode();
  const ArrowIcon = isArabic ? ArrowLeft : ArrowRight;
  const BackArrowIcon = isArabic ? ArrowRight : ArrowLeft;
  const trimmedName = userName.trim();

  useEffect(() => {
    const incoming = (initialUserName ?? '').trim();
    if (incoming && !userName.trim()) {
      setUserName(incoming);
    }
  }, [initialUserName, userName]);

  const handleHearAmrIntro = () => {
    haptics.tap();
    try {
      unlockAudio();
      setSpeakingIntro(true);
      void speakUnified({
        text: isArabic
          ? 'أهلاً بيك في اقرأ جسر التفكير! في ٣٠ ثانية بس هنظبط اسمك وهدفك اليومي والمظهر اللي يريحك، وبعدها تختار قسمك الأساسي وتستلم ٥٠ عملة ترحيب مجانية تبدأ بيها التخصيص.'
          : 'Welcome to Iqra Thinking Bridge! In 30 seconds we will set your daily goal and look, then you pick your primary Home track and unlock 50 free welcome coins.',
        lang: isArabic ? 'ar-EG' : 'en-US',
        rate: 0.92,
        isArabic,
        onEnd: () => setSpeakingIntro(false),
        onError: () => setSpeakingIntro(false),
      });
    } catch {
      setSpeakingIntro(false);
    }
  };

  const handleSelectDailyPreset = (preset: DailyGoalPreset) => {
    haptics.tap();
    setDailyPreset(preset);
    setDailyTargetPreset(preset);
  };

  const handleFinishWithModule = (id: ModuleId) => {
    haptics.tap();
    if (trimmedName) {
      saveUserName(trimmedName);
      onSaveUserName?.(trimmedName);
    }
    setDailyTargetPreset(dailyPreset);
    grantOneTimeWelcomeBonus();
    onConfirm([id]);
  };

  const stepLabels = isArabic
    ? ['١. الترحيب والهدف', '٢. المظهر والأسلوب', '٣. اختار مسارك']
    : ['1. Welcome & Goal', '2. Look & Feel', '3. Pick Track'];

  return (
    <div
      data-testid="module-picker"
      className="tb-entry-screen flex flex-col"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <div className="mx-auto w-full max-w-md md:max-w-4xl flex-1 min-h-0 flex flex-col gap-4 py-2 sm:py-4">
        {/* Top Masthead */}
        <header className="flex items-center justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-black leading-tight tracking-tight" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}
            </h1>
            <p className="text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'مجاني ١٠٠٪ · بدون إعلانات · يعمل بدون إنترنت' : '100% Free · Ad-Free · Offline-First'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {step < 3 && (
              <button
                type="button"
                data-testid="intro-skip-btn"
                onClick={() => {
                  haptics.tap();
                  setStep(3);
                }}
                className="min-h-[48px] px-3 rounded-2xl border text-xs font-black shrink-0 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                {isArabic ? 'تخطّي' : 'Skip'}
              </button>
            )}
            {onToggleLanguage && (
              <button
                type="button"
                data-testid="hub-lang-toggle"
                onClick={() => {
                  haptics.tap();
                  onToggleLanguage();
                }}
                aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
                className="min-h-[48px] px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black shrink-0 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
              >
                <Globe size={15} className="shrink-0" />
                <span>{isArabic ? 'EN' : 'عربي'}</span>
              </button>
            )}
            {onOpenSettings && (
              <button
                type="button"
                data-testid="aqsam-settings-btn"
                onClick={() => {
                  haptics.tap();
                  onOpenSettings();
                }}
                aria-label={isArabic ? 'الإعدادات' : 'Settings'}
                className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Settings size={18} />
              </button>
            )}
          </div>
        </header>

        {/* 3-Step Interactive Progress Rail */}
        <nav aria-label={isArabic ? 'خطوات الإعداد' : 'Setup steps'} className="grid grid-cols-3 gap-1.5" data-testid="intro-step-rail">
          {([1, 2, 3] as const).map((idx) => {
            const active = step === idx;
            const done = step > idx;
            return (
              <button
                key={idx}
                type="button"
                data-testid={`intro-step-pill-${idx}`}
                onClick={() => {
                  haptics.tap();
                  setStep(idx);
                }}
                className="min-h-[48px] px-2 rounded-xl border text-[11px] font-black transition cursor-pointer truncate"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : done
                      ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                }
              >
                {done ? '✓ ' : ''}
                {stepLabels[idx - 1]}
              </button>
            );
          })}
        </nav>

        {/* STEP 1: WELCOME, IDENTITY & DAILY PACE */}
        {step === 1 && (
          <div className="space-y-4" data-testid="intro-step-1">
            <section
              data-testid="amr-welcome-intro-card"
              className="tb-card-calm rounded-3xl p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4"
            >
              <AmrGuide mood="welcome" isArabic={isArabic} size={80} className="shrink-0" />
              <div className="flex-1 min-w-0 text-start space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Sparkles size={12} className="shrink-0" />
                    <span>
                      {trimmedName
                        ? isArabic
                          ? `أهلاً بيك يا ${trimmedName}`
                          : `Welcome, ${trimmedName}`
                        : isArabic
                          ? 'أهلاً بيك مع عمرو'
                          : 'Welcome with Amr'}
                    </span>
                  </span>
                  <button
                    type="button"
                    data-testid="amr-intro-speak-btn"
                    onClick={handleHearAmrIntro}
                    className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                  >
                    <Volume2 size={15} className={speakingIntro ? 'animate-pulse' : ''} />
                    <span>{isArabic ? 'اسمعني' : 'Listen'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {isArabic
                    ? 'في ٣٠ ثانية بس هنظبّط هدفك اليومي والمظهر اللي يريحك، وبعدها تختار قسمك الأساسي وتستلم +٥٠ عملة ترحيب مجانية تبدأ بيها التخصيص.'
                    : 'In 30 seconds we will set your daily pace and look, then you pick your primary track and unlock +50 free welcome coins for customization.'}
                </p>
              </div>
            </section>

            {/* Name + Daily Goal Card */}
            <section
              className="rounded-3xl border p-4 sm:p-5 space-y-4"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="entry-name-input"
                  className="block text-xs font-black"
                  style={{ color: 'var(--ink)' }}
                >
                  {isArabic ? 'تحب نناديك بإيه؟ (اختياري)' : 'What should we call you? (optional)'}
                </label>
                <input
                  id="entry-name-input"
                  data-testid="entry-name-input"
                  type="text"
                  value={userName}
                  onChange={(e) => {
                    const next = e.target.value;
                    setUserName(next);
                    saveUserName(next);
                    onSaveUserName?.(next);
                  }}
                  placeholder={isArabic ? 'مثال: سارة / أحمد / يوسف' : 'e.g., Sarah / Ahmed / Lukas'}
                  className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
                    {isArabic ? 'اختار وتيرتك اليومية (تقدر تغيرها في أي وقت)' : 'Pick your daily pace (change anytime)'}
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: 'var(--gold)' }}>
                    {isArabic ? 'مهام يومية + أسبوعية + شهرية' : 'Daily · Weekly · Monthly'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['light', 'steady', 'academic'] as DailyGoalPreset[]).map((presetKey) => {
                    const active = dailyPreset === presetKey;
                    const meta = DAILY_GOAL_PRESETS[presetKey];
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        data-testid={`intro-pace-${presetKey}`}
                        onClick={() => handleSelectDailyPreset(presetKey)}
                        className="min-h-[60px] p-2.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer tb-pressable"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
                        }
                      >
                        <span className="text-xs font-black leading-tight">
                          {isArabic ? meta.labelAr : meta.labelEn}
                        </span>
                        <span className="text-[10px] font-bold opacity-80 tabular-nums">
                          {meta.pointsTarget} {isArabic ? 'نقطة' : 'XP'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Welcome Bonus Preview */}
              <div
                className="p-3 rounded-2xl border flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)' }}
              >
                <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? '🎁 هدية البداية بعد اختيار مسارك:' : '🎁 Setup reward when you pick a track:'}
                </span>
                <span className="text-xs font-black px-2.5 py-1 rounded-xl shrink-0" style={{ backgroundColor: 'var(--surface)', color: 'var(--gold)' }}>
                  +50 🪙
                </span>
              </div>
            </section>

            <button
              type="button"
              data-testid="intro-next-to-2"
              onClick={() => {
                haptics.tap();
                setStep(2);
              }}
              className="w-full min-h-[52px] px-5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-btn-primary"
              style={{
                backgroundColor: 'var(--accent)',
                borderBottomColor: 'var(--accent-lip)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>{isArabic ? 'التالي: اختار المظهر والأسلوب' : 'Next: Choose Look & Feel'}</span>
              <ArrowIcon size={18} />
            </button>
          </div>
        )}

        {/* STEP 2: LIVE THEME & INTERFACE MODE + HOW IT WORKS */}
        {step === 2 && (
          <div className="space-y-4" data-testid="intro-step-2">
            <section
              className="rounded-3xl border p-4 sm:p-5 space-y-4"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="space-y-1">
                <h2 className="text-base font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'جرّب المظهر اللي يريح عينك دلوقتي' : 'Pick the look that feels best'}
                </h2>
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic
                    ? 'التغيير بيشتغل فوراً، وكمان تقدر تفتح ثيمات وإطارات وألقاب إضافية بعملات الجسر مجاناً.'
                    : 'Changes apply live — and you can unlock extra themes, frames & titles free with Bridge Coins.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="block text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'المظهر' : 'Theme'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="entry-theme-light"
                      onClick={() => {
                        haptics.tap();
                        selectTheme('warm-daylight');
                      }}
                      className="min-h-[52px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: !isDark ? 'var(--accent)' : 'var(--surface-2)',
                        borderColor: !isDark ? 'var(--accent)' : 'var(--border)',
                        color: !isDark ? 'var(--accent-ink)' : 'var(--ink)',
                      }}
                    >
                      <Sun size={16} className="shrink-0" />
                      <span>{isArabic ? 'فاتح' : 'Light'}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="entry-theme-dark"
                      onClick={() => {
                        haptics.tap();
                        selectTheme('midnight-navy');
                      }}
                      className="min-h-[52px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: isDark ? 'var(--accent)' : 'var(--surface-2)',
                        borderColor: isDark ? 'var(--accent)' : 'var(--border)',
                        color: isDark ? 'var(--accent-ink)' : 'var(--ink)',
                      }}
                    >
                      <Moon size={16} className="shrink-0" />
                      <span>{isArabic ? 'داكن' : 'Dark'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'وضع الواجهة' : 'Interface Mode'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="entry-mode-simple"
                      onClick={() => {
                        haptics.tap();
                        setUiMode('simple');
                      }}
                      className="min-h-[52px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: uiMode === 'simple' ? 'var(--accent)' : 'var(--surface-2)',
                        borderColor: uiMode === 'simple' ? 'var(--accent)' : 'var(--border)',
                        color: uiMode === 'simple' ? 'var(--accent-ink)' : 'var(--ink)',
                      }}
                    >
                      <span>{isArabic ? 'مبسّط وهادي' : 'Easy & Calm'}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="entry-mode-standard"
                      onClick={() => {
                        haptics.tap();
                        setUiMode('standard');
                      }}
                      className="min-h-[52px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: uiMode !== 'simple' ? 'var(--accent)' : 'var(--surface-2)',
                        borderColor: uiMode !== 'simple' ? 'var(--accent)' : 'var(--border)',
                        color: uiMode !== 'simple' ? 'var(--accent-ink)' : 'var(--ink)',
                      }}
                    >
                      <span>{isArabic ? 'كامل ومتقدم' : 'Full Standard'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Quick Value Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {[
                  {
                    icon: '🧭',
                    ar: 'منهج CEFR من A0 لـ C1 لكل اللغات',
                    en: 'Full A0 → C1 CEFR curve for every language',
                  },
                  {
                    icon: '🏆',
                    ar: 'مهام يومية وأسبوعية وشهرية بعملات',
                    en: 'Daily, weekly & monthly coin quests',
                  },
                  {
                    icon: '🎨',
                    ar: 'ثيمات وإطارات مصحف وألقاب من تعبك',
                    en: 'Unlock themes, Mushaf frames & titles',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-2xl border flex items-center gap-2 text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    <span className="text-base shrink-0">{item.icon}</span>
                    <span>{isArabic ? item.ar : item.en}</span>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setStep(1);
                }}
                className="min-h-[52px] px-4 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <BackArrowIcon size={16} />
                <span>{isArabic ? 'رجوع' : 'Back'}</span>
              </button>
              <button
                type="button"
                data-testid="intro-next-to-3"
                onClick={() => {
                  haptics.tap();
                  setStep(3);
                }}
                className="flex-1 min-h-[52px] px-5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-btn-primary"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderBottomColor: 'var(--accent-lip)',
                  color: 'var(--accent-ink)',
                }}
              >
                <span>{isArabic ? 'التالي: اختار مسارك الأساسي' : 'Next: Pick Your Primary Track'}</span>
                <ArrowIcon size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PRIMARY HOME TRACK PICKER */}
        {step === 3 && (
          <div className="space-y-4" data-testid="intro-step-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'اختار مسارك الأساسي الآن' : 'Pick Your Primary Home Track'}
                </h2>
                <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic
                    ? 'التطبيق هيفتح تلقائياً على اختيارك المرة الجاية بدون زحمة (+٥٠ 🪙 هدية ترحيب)'
                    : 'Opens directly here next time — zero clutter (+50 🪙 welcome bonus)'}
                </p>
              </div>
              <span className="text-xs font-bold shrink-0" style={{ color: 'var(--fever)' }}>
                {isArabic ? 'ضغطة واحدة' : '1-tap start'}
              </span>
            </div>

            {/* Core & Unlockable Modules Grid */}
            <div
              role="group"
              aria-label={isArabic ? 'الأقسام' : 'Sections'}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5"
            >
              {VISIBLE_MODULE_IDS.map((id) => {
                const Icon = MODULE_ICONS[id];
                const meta = MODULE_META[id];
                const tint = MODULE_TINTS[id];
                const access = getModuleAccessState(id);
                const isLocked = !access.unlocked;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`module-tile-${id}`}
                    aria-disabled={isLocked || undefined}
                    onClick={() => {
                      if (isLocked) {
                        haptics.gentleNudge();
                        return;
                      }
                      handleFinishWithModule(id);
                    }}
                    className="group min-h-[82px] sm:min-h-[112px] p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border text-start flex items-center sm:flex-col sm:items-start sm:justify-between gap-3 cursor-pointer tb-card-interactive"
                    style={{
                      backgroundColor: isLocked ? 'var(--surface-2)' : 'var(--surface)',
                      borderColor: 'var(--border)',
                      borderStyle: isLocked ? 'dashed' : 'solid',
                      color: 'var(--ink)',
                      opacity: isLocked ? 0.85 : 1,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 sm:w-full shrink-0">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isLocked ? 'var(--surface)' : tint.bg,
                          color: isLocked ? 'var(--ink-muted)' : tint.color,
                        }}
                      >
                        {isLocked ? <Lock size={20} strokeWidth={2.2} /> : <Icon size={22} strokeWidth={2} />}
                      </div>
                      {isLocked ? (
                        <span
                          data-testid={`module-lock-badge-${id}`}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black border tabular-nums"
                          style={{
                            backgroundColor: 'var(--surface)',
                            borderColor: 'var(--border)',
                            color: 'var(--ink-muted)',
                          }}
                        >
                          <Lock size={10} />
                          <span>{access.progress}/{access.required}</span>
                        </span>
                      ) : (
                        <ArrowIcon
                          size={16}
                          className="hidden sm:block opacity-50 group-hover:opacity-100 transition-opacity"
                          style={{ color: tint.color }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-sm sm:text-base font-black leading-snug break-words" style={{ color: 'var(--ink)' }}>
                        {renderModuleLabel(id, isArabic)}
                      </div>
                      <div className="text-xs font-medium leading-snug break-words" style={{ color: 'var(--ink-muted)' }}>
                        {isLocked
                          ? isArabic
                            ? `يُفتح بعد إكمال ${access.required} مستويات في اللغات`
                            : `Unlocks after ${access.required} Languages levels`
                          : isArabic
                            ? meta.subAr
                            : meta.subEn}
                      </div>
                      {!isLocked && (
                        <span
                          data-testid={`module-offline-badge-${id}`}
                          className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold leading-tight"
                          style={{
                            backgroundColor: meta.offlineTone === 'full' ? 'var(--accent-soft)' : 'var(--gold-soft)',
                            color: meta.offlineTone === 'full' ? 'var(--accent)' : 'var(--gold)',
                          }}
                        >
                          {isArabic ? meta.offlineBadgeAr : meta.offlineBadgeEn}
                        </span>
                      )}
                    </div>
                    {!isLocked && (
                      <ArrowIcon
                        size={16}
                        className="sm:hidden shrink-0 opacity-60"
                        style={{ color: tint.color }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Clean Secondary Quick Links */}
            {onQuickLink && (
              <section className="space-y-2 pt-1" data-testid="aqsam-secondary-links">
                <h3 className="text-xs font-black px-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'أدوات سريعة وممتعة' : 'Quick Practice Tools'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(
                    [
                      { id: 'story' as const, Icon: Plane, ar: 'القصة التفاعلية', en: 'Interactive Story' },
                      { id: 'bubble-arcade' as const, Icon: Sparkles, ar: 'فقاعات الكلمات', en: 'Bubble Arcade' },
                      { id: 'chess' as const, Icon: Crown, ar: 'شطرنج اللغات', en: 'Chess Bridge' },
                      { id: 'exam' as const, Icon: Compass, ar: 'تحديد المستوى', en: 'Level Exam' },
                      { id: 'dictionary' as const, Icon: BookOpen, ar: 'القاموس الناطق', en: 'Dictionary' },
                    ] as const
                  ).map(({ id, Icon: QuickIcon, ar, en }) => (
                    <button
                      key={id}
                      type="button"
                      data-testid={`aqsam-quick-${id}`}
                      onClick={() => {
                        haptics.tap();
                        onQuickLink(id);
                      }}
                      className="min-h-[48px] px-3 py-2 rounded-2xl border flex items-center gap-2 text-start text-xs font-black cursor-pointer tb-pressable"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      <QuickIcon size={16} style={{ color: 'var(--accent)' }} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{isArabic ? ar : en}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Minimal launcher: only the learner's selected modules.              */
/* ------------------------------------------------------------------ */

export interface ModuleLauncherProps {
  isArabic: boolean;
  modules: readonly ModuleId[];
  streak?: number;
  hasRealProgress?: boolean;
  onResumeLast?: () => void;
  onOpenModule: (id: ModuleId) => void;
  onOpenModules: () => void;
  onOpenHelp?: () => void;
  onOpenSettings?: () => void;
  onToggleLanguage?: () => void;
}

export function ModuleLauncher({
  isArabic,
  modules,
  streak = 0,
  hasRealProgress = false,
  onResumeLast,
  onOpenModule,
  onOpenModules,
  onOpenHelp,
  onOpenSettings,
  onToggleLanguage,
}: ModuleLauncherProps) {
  const [, setSyncTick] = useState(0);

  useEffect(() => {
    const bump = () => setSyncTick((n) => n + 1);
    window.addEventListener(SELECTED_MODULES_EVENT, bump);
    window.addEventListener(UNLOCK_SECONDARY_MODULES_EVENT, bump);
    return () => {
      window.removeEventListener(SELECTED_MODULES_EVENT, bump);
      window.removeEventListener(UNLOCK_SECONDARY_MODULES_EVENT, bump);
    };
  }, []);

  const visibleModules = modules.filter((id) => !isModuleHidden(id) && getModuleAccessState(id).unlocked);
  const displayModules: readonly ModuleId[] = visibleModules.length > 0 ? visibleModules : ['languages', 'quran'];
  const singleColumnMobile = displayModules.length <= 3;
  const { isInstallable, isStandalone, showIosHint, dismissed: pwaDismissed, triggerInstall, dismissInstallPill } = usePwaInstall();
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  useEffect(() => {
    if (hasInteracted) return;
    const markInteracted = () => setHasInteracted(true);
    window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
    window.addEventListener('keydown', markInteracted, { once: true });
    return () => {
      window.removeEventListener('pointerdown', markInteracted);
      window.removeEventListener('keydown', markInteracted);
    };
  }, [hasInteracted]);

  const showHomeInstallPill = hasInteracted && isInstallable && !isStandalone && !pwaDismissed;
  const showHomeIosPill = hasInteracted && showIosHint && !isStandalone && !pwaDismissed;

  return (
    <div
      data-testid="module-launcher"
      className="tb-entry-screen flex flex-col gap-2 sm:gap-3.5"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <header className="mx-auto w-full max-w-md md:max-w-5xl min-h-[48px] shrink-0 flex items-center justify-between gap-2">
        <span className="text-base md:text-lg font-black truncate min-w-0">
          {isArabic ? (
            <>
              اقرأ<span className="hidden sm:inline"> — جسر التفكير</span>
            </>
          ) : (
            <>
              Iqra<span className="hidden sm:inline"> — Thinking Bridge</span>
            </>
          )}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              data-testid="hub-lang-toggle"
              onClick={() => {
                haptics.tap();
                onToggleLanguage();
              }}
              aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
              className="h-12 min-h-[48px] px-2.5 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
            >
              <Globe size={15} className="shrink-0" />
              <span>{isArabic ? 'EN' : 'عربي'}</span>
            </button>
          )}
          {onOpenHelp && (
            <button
              type="button"
              data-testid="launcher-help-btn"
              onClick={onOpenHelp}
              aria-label={isArabic ? 'مساعدة / جولة تعريفية' : 'Help / Quick Tour'}
              className="h-12 min-h-[48px] min-w-[48px] px-2.5 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer transition active:scale-[0.98]"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <HelpCircle size={18} style={{ color: 'var(--gold)' }} />
              <span className="hidden sm:inline">{isArabic ? 'جولة سريعة' : 'Quick Tour'}</span>
            </button>
          )}
          {onOpenSettings && (
            <button
              type="button"
              data-testid="launcher-settings-btn"
              onClick={onOpenSettings}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              className="h-12 w-12 min-h-[48px] min-w-[48px] rounded-2xl border inline-flex items-center justify-center cursor-pointer transition active:scale-[0.98]"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <Settings size={18} />
            </button>
          )}
          <ModulesButton isArabic={isArabic} onClick={onOpenModules} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md md:max-w-5xl flex-1 min-h-0 flex flex-col justify-start md:justify-center gap-3 md:gap-5 pt-0.5">
        <HomeHeroBlock
          isArabic={isArabic}
          onStartLanguages={() => onOpenModule('languages')}
          onOpenQuran={() => onOpenModule('quran')}
        />

        <WeeklyStreakStrip
          streak={streak}
          isArabic={isArabic}
          compact
          onTapIgnite={() => onOpenModule('languages')}
        />

        <div className="flex items-center justify-between gap-2 px-0.5 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm sm:text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'عايز تبدأ بإيه النهاردة؟' : 'What would you like to start today?'}
            </h2>
            {isOffline && (
              <span
                data-testid="home-offline-status-pill"
                className="px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--border)',
                  color: 'var(--gold)',
                }}
              >
                {isArabic ? 'بدون نت · شغّال محلياً' : 'Offline · Local'}
              </span>
            )}
          </div>
          {hasRealProgress && onResumeLast && (
            <button
              type="button"
              data-testid="home-resume-chip"
              onClick={() => {
                haptics.tap();
                onResumeLast();
              }}
              className="min-h-[48px] px-3.5 py-1.5 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border)',
                color: 'var(--accent)',
              }}
            >
              <Sparkles size={14} className="shrink-0" />
              <span>{isArabic ? 'كمّل من آخر مكان' : 'Resume'}</span>
            </button>
          )}
        </div>

        <div
          className={`w-full grid auto-rows-[minmax(112px,1fr)] gap-3 md:h-56 md:gap-4 md:[grid-template-columns:repeat(var(--tb-cols),minmax(0,1fr))] ${
            singleColumnMobile ? 'grid-cols-1' : 'grid-cols-2'
          }`}
          style={{ '--tb-cols': displayModules.length } as CSSProperties}
        >
          {displayModules.map((id, i) => (
            <ModuleTile
              key={id}
              id={id}
              isArabic={isArabic}
              onClick={() => onOpenModule(id)}
              className={!singleColumnMobile && displayModules.length % 2 === 1 && i === displayModules.length - 1 ? 'col-span-2 md:col-span-1' : ''}
            />
          ))}
        </div>

        {showHomeInstallPill && (
          <div
            data-testid="home-pwa-install-pill"
            className="w-full rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 shadow-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <button
              type="button"
              onClick={async () => {
                haptics.tap();
                const accepted = await triggerInstall();
                if (accepted) haptics.success();
              }}
              className="flex-1 min-h-[48px] flex items-center gap-2 text-start cursor-pointer"
            >
              <Download size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="text-xs font-black leading-snug">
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
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {showHomeIosPill && !showHomeInstallPill && (
          <div
            data-testid="home-ios-install-pill"
            className="w-full rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 shadow-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <div className="flex-1 text-start text-xs font-bold leading-snug">
              {isArabic
                ? '📱 على الآيفون: اضغط مشاركة ➔ إضافة إلى الشاشة الرئيسية لحفظ تقدمك بدون إنترنت'
                : '📱 On iPhone: Tap Share ➔ Add to Home Screen to keep your progress safe offline'}
            </div>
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
              <X size={15} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "+ الأقسام" sheet: add / switch modules, Settings, APK.             */
/* ------------------------------------------------------------------ */

export interface ModulesSheetProps {
  isOpen: boolean;
  isArabic: boolean;
  selected: readonly ModuleId[];
  current: ModuleId | null;
  onClose: () => void;
  onOpenModule: (id: ModuleId) => void;
  onRemoveModule: (id: ModuleId) => void;
  onOpenSettings: () => void;
}

export function ModulesSheet({
  isOpen,
  isArabic,
  selected,
  current,
  onClose,
  onOpenModule,
  onRemoveModule,
  onOpenSettings,
}: ModulesSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const visibleSelected = selected.filter((id) => !isModuleHidden(id));
  const ordered = [...visibleSelected, ...VISIBLE_MODULE_IDS.filter((id) => !visibleSelected.includes(id))];
  const rowClass =
    'flex-1 min-w-0 min-h-[52px] px-3 rounded-2xl flex items-center gap-3 text-start text-base font-bold cursor-pointer transition active:scale-[0.99]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'الأقسام' : 'Sections'}
      data-testid="modules-sheet"
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-4"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <button
        type="button"
        aria-label={isArabic ? 'إغلاق' : 'Close'}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-default"
        onClick={onClose}
      />
      <div
        className="tb-android-sheet relative w-full sm:max-w-md max-h-[88dvh] overflow-y-auto overflow-x-hidden rounded-t-3xl sm:rounded-3xl border-t sm:border p-3 sm:p-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="tb-sheet-handle sm:hidden mb-2.5" aria-hidden="true" />
        <div className="flex items-center justify-between px-1 pb-2">
          <h2 className="text-lg font-black">{isArabic ? 'الأقسام' : 'Sections'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--ink-muted, #CBD5E1)' }}
          >
            <X size={20} />
          </button>
        </div>

        <ul className="flex flex-col gap-1.5">
          {ordered.map((id) => {
            const Icon = MODULE_ICONS[id];
            const access = getModuleAccessState(id);
            const isLocked = !access.unlocked;
            const isSelected = !isLocked && visibleSelected.includes(id);
            const isCurrent = !isLocked && current === id;
            return (
              <li key={id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid={`modules-sheet-open-${id}`}
                  aria-disabled={isLocked || undefined}
                  onClick={() => {
                    if (isLocked) {
                      haptics.gentleNudge();
                      return;
                    }
                    onOpenModule(id);
                  }}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={rowClass}
                  style={{
                    backgroundColor: isCurrent ? 'var(--accent-soft)' : isLocked ? 'var(--surface-2)' : 'var(--surface)',
                    color: isLocked ? 'var(--ink-muted)' : 'var(--ink)',
                    opacity: isLocked ? 0.85 : 1,
                  }}
                >
                  {isLocked ? (
                    <Lock size={20} strokeWidth={2} className="shrink-0" style={{ color: 'var(--ink-muted)' }} />
                  ) : (
                    <Icon size={22} strokeWidth={1.75} className="shrink-0" style={{ color: isSelected ? ACCENT : 'var(--ink-muted, #CBD5E1)' }} />
                  )}
                  <span className="flex-1 truncate">{renderModuleLabel(id, isArabic)}</span>
                  {isLocked ? (
                    <span className="text-xs font-black tabular-nums shrink-0" style={{ color: 'var(--ink-muted)' }}>
                      {access.progress}/{access.required}
                    </span>
                  ) : isSelected ? (
                    <Check size={18} className="shrink-0" style={{ color: ACCENT }} aria-hidden="true" />
                  ) : (
                    <Plus size={18} className="shrink-0 opacity-70" aria-hidden="true" />
                  )}
                </button>
                {isSelected && selected.length > 1 && (
                  <button
                    type="button"
                    data-testid={`modules-sheet-remove-${id}`}
                    onClick={() => onRemoveModule(id)}
                    aria-label={isArabic ? `إزالة ${MODULE_META[id].ar}` : `Remove ${MODULE_META[id].en}`}
                    className="w-12 min-h-[52px] rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--ink-muted, #CBD5E1)' }}
                  >
                    <Minus size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="my-3 h-px" style={{ backgroundColor: 'var(--border)' }} />

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            data-testid="modules-sheet-settings"
            onClick={onOpenSettings}
            className={rowClass}
            style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
          >
            <Settings size={20} className="shrink-0 opacity-80" />
            <span>{isArabic ? 'الإعدادات' : 'Settings'}</span>
          </button>
          {!IS_PLAY_STORE_BUILD && !Capacitor.isNativePlatform() && !isChildProfile() && (
            <a
              href="/download"
              data-testid="modules-sheet-apk"
              className={rowClass}
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            >
              <Download size={20} className="shrink-0 opacity-80" />
              <span>{isArabic ? 'تحميل التطبيق' : 'Download app'}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
