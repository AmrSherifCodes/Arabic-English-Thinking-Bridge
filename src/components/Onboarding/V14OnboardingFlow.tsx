// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Languages,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { speakUnified } from '../../utils/offlineTts';
import { speakWithEngine } from '../../utils/speechEngine';
import { unlockAudio } from '../../utils/audio';
import { soundFX } from '../../utils/soundFX';
import { haptics } from '../../utils/haptics';
import { AmrGuide } from '../AmrGuide';
import type { CefrLevelId, CefrStage } from '../../progression/types';
import type { SourceLanguage, TargetLanguage, UserProfile } from '../../types';
import type { GuideMode } from '../../utils/guideMode';
import type { UiPreset } from '../../utils/uiMode';
import type { AgeBand as SimpleAgeBand } from '../../utils/ageProfile';
import type { ModuleId } from '../../app/modules';

export type OnboardingStartingDoor = 'english' | 'arabic_from_en' | 'literacy' | 'quran' | 'hadith' | 'nahw' | 'science' | 'german';

export interface OnboardingCompletionResult {
  sourceLang: SourceLanguage;
  targetLang: TargetLanguage;
  guideMode: GuideMode;
  uiPreset: UiPreset;
  startingLevel: CefrLevelId;
  startingStage: CefrStage;
  startingDoor: OnboardingStartingDoor;
  selectedModules: ModuleId[];
  ageBand: SimpleAgeBand;
  learnerTrack: NonNullable<UserProfile['learnerTrack']>;
  autoAudio: boolean;
  bonusXp?: number;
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

type OnboardingStep = 'hook' | 'welcome' | 'needs' | 'tour';

interface InterestModuleOption {
  id: ModuleId;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const INTEREST_MODULES: readonly InterestModuleOption[] = [
  {
    id: 'languages',
    icon: Languages,
    titleAr: 'تعلّم اللغات (٦ لغات + عربي للإنجليز)',
    titleEn: 'Languages (6 Tracks + Arabic)',
    descAr: 'إنجليزي، ألماني، فرنسي، إسباني، إيطالي وتركي من الصفر بدون إنترنت.',
    descEn: 'English, Arabic, German, French, Spanish, Italian & Turkish offline.',
  },
  {
    id: 'quran',
    icon: BookOpen,
    titleAr: 'القرآن الكريم والتحفيظ',
    titleEn: 'Holy Quran & Hifz',
    descAr: 'مصحف المدينة المنورة ٦٠٤ صفحة مع تلاوات وحفظ هادئ.',
    descEn: '604-page Madani Mushaf with calm offline memorization.',
  },
  {
    id: 'literacy',
    icon: GraduationCap,
    titleAr: 'محو الأمية وتأسيس الأطفال (KG)',
    titleEn: 'Literacy & Early Reading (KG)',
    descAr: 'الحروف والأصوات والقراءة من أول خطوة بالصوت.',
    descEn: 'Letters, phonics, and foundational reading step by step.',
  },
  {
    id: 'science',
    icon: FlaskConical,
    titleAr: 'علوم+ (الجدول الدوري والكيمياء)',
    titleEn: 'Science+ (Chemistry & 3D Lab)',
    descAr: 'الجدول الدوري التفاعلي والجزيئات وتجارب مبسّطة.',
    descEn: 'Interactive periodic table, molecules & visual experiments.',
  },
];

const TOUR_ITEMS = [
  {
    icon: Compass,
    titleAr: '١. خريطة الدروس (٤ مراحل ذكية)',
    titleEn: '1. Smart 4-Stage Roadmap',
    descAr: 'كل درس يبدأ بفكرة بسيطة، ثم تركيب جمل، حوار، وتثبيت سريع بدون ملل.',
    descEn: 'Every lesson flows from mental model → builder → dialogue → quick recall.',
  },
  {
    icon: Languages,
    titleAr: '٢. الشريط العلوي (تبديل اللغة والعملات)',
    titleEn: '2. Top Bar (Languages & Coin Shop)',
    descAr: 'بدّل بين العربي والإنجليزي أو أي لغة بضغطة، واجمع عملات لتخصيص الثيمات.',
    descEn: 'Switch language tracks (including EN → AR) in one tap and unlock themes.',
  },
  {
    icon: SlidersHorizontal,
    titleAr: '٣. خصّص تطبيقك في أي وقت',
    titleEn: '3. Tailor Anytime in Settings',
    descAr: 'تقدر تضيف أو تخفي أي قسم من الإعدادات، أو تضغط (؟) لو احتجت مساعدة سريعة.',
    descEn: 'Add or hide modules anytime in Settings, or tap (?) whenever you want a tip.',
  },
] as const;

export const V14OnboardingFlow: React.FC<V14OnboardingFlowProps> = ({
  isOpen,
  guideMode,
  sourceLang,
  targetLang,
  onChangeGuideMode,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<OnboardingStep>('hook');
  const [hookChoice, setHookChoice] = useState<'none' | 'trap' | 'correct'>('none');
  const [selectedGuide, setSelectedGuide] = useState<GuideMode>(guideMode);
  const [selectedModules, setSelectedModules] = useState<ModuleId[]>(['languages', 'quran']);
  const [startingDoor, setStartingDoor] = useState<OnboardingStartingDoor>(
    targetLang === 'de' ? 'german' : sourceLang === 'en' && targetLang === 'ar' ? 'arabic_from_en' : 'english'
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep('hook');
    setHookChoice('none');
    setSelectedGuide(guideMode);
    setSelectedModules(['languages', 'quran']);
    setStartingDoor(
      targetLang === 'de' ? 'german' : sourceLang === 'en' && targetLang === 'ar' ? 'arabic_from_en' : 'english'
    );
  }, [isOpen, guideMode, sourceLang, targetLang]);

  if (!isOpen) return null;

  const liveIsArabic = selectedGuide !== 'english_guided';
  const stepNumber = step === 'hook' ? 0 : step === 'welcome' ? 1 : step === 'needs' ? 2 : 3;

  const speakHookPhrase = () => {
    try {
      haptics.tap();
      unlockAudio();
      void speakWithEngine({ text: 'I agree', lang: 'en-US', rate: 0.92 });
    } catch {
      // Ignore audio errors
    }
  };

  const handleSelectHookOption = (choice: 'trap' | 'correct') => {
    setHookChoice(choice);
    if (choice === 'correct') {
      haptics.success();
      soundFX.playComboChord(1);
      try {
        unlockAudio();
        void speakWithEngine({ text: 'I agree', lang: 'en-US', rate: 0.95 });
      } catch {
        // Ignore audio errors
      }
    } else {
      haptics.gentleNudge();
      soundFX.playError();
    }
  };

  const toggleModule = (id: ModuleId) => {
    setSelectedModules((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Always keep at least 1 active module
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const speakCurrentStep = () => {
    try {
      unlockAudio();
      setSpeaking(true);
      const msgAr =
        step === 'welcome'
          ? 'أهلاً بيك في جسر التفكير! تطبيقك الذكي المجاني بالكامل وبدون إنترنت. خلّينا نظبطلك التطبيق على مزاجك في خطوتين.'
          : step === 'needs'
            ? 'اختار الأقسام اللي تهمك بس عشان التطبيق يفضل بسيط وهادئ، وتقدر تغيرهم من الإعدادات في أي وقت.'
            : 'دي جولة سريعة في التطبيق: خريطة الدروس من ٤ مراحل، الشريط العلوي لتبديل اللغة، والإعدادات لتخصيص الأقسام.';
      const msgEn =
        step === 'welcome'
          ? 'Welcome to Thinking Bridge! Free, offline, and tailored to what you actually need.'
          : step === 'needs'
            ? 'Pick only the modules you want in your app. You can add or hide them anytime in Settings.'
            : 'Quick tour: 4-stage lessons on your roadmap, top bar to switch languages, and Settings to tailor your workspace.';
      void speakUnified({
        text: liveIsArabic ? msgAr : msgEn,
        lang: liveIsArabic ? 'ar-EG' : 'en-US',
        rate: 0.92,
        isArabic: liveIsArabic,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    } catch {
      setSpeaking(false);
    }
  };

  const handleFinish = () => {
    const modulesToSave: ModuleId[] = selectedModules.length > 0 ? selectedModules : ['languages'];
    const isEnToAr = startingDoor === 'arabic_from_en' || selectedGuide === 'english_guided';
    const resolvedSource: SourceLanguage = isEnToAr ? 'en' : 'ar';
    const resolvedTarget: TargetLanguage =
      startingDoor === 'german' ? 'de' : isEnToAr ? 'ar' : 'en';

    // Pick first matching starting door if user deselected languages
    let resolvedDoor: OnboardingStartingDoor = startingDoor;
    if (!modulesToSave.includes('languages')) {
      if (modulesToSave.includes('quran')) resolvedDoor = 'quran';
      else if (modulesToSave.includes('literacy')) resolvedDoor = 'literacy';
      else if (modulesToSave.includes('science')) resolvedDoor = 'science';
    }

    onComplete({
      sourceLang: resolvedSource,
      targetLang: resolvedTarget,
      guideMode: selectedGuide,
      uiPreset: 'standard',
      startingLevel: 'A1',
      startingStage: 'Pre-A0',
      startingDoor: resolvedDoor,
      selectedModules: modulesToSave,
      ageBand: 'adult',
      learnerTrack: 'street_starter',
      autoAudio: false,
      bonusXp: hookChoice === 'correct' ? 25 : 0,
    });
  };

  const content = (
    <div
      data-testid="v17-onboarding-modal"
      dir={liveIsArabic ? 'rtl' : 'ltr'}
      lang={liveIsArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={liveIsArabic ? 'خصّص جسر التفكير لاحتياجك' : 'Tailor Thinking Bridge'}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 sm:pt-safe sm:pb-safe"
      style={{ isolation: 'isolate' }}
    >
      <div
        className="tb-android-sheet tb-ai-reveal w-full sm:max-w-lg max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Futuristic Header */}
        <div className="shrink-0 px-5 pt-4 pb-3 border-b space-y-3" style={{ borderColor: 'var(--border)' }}>
          <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black min-w-0" style={{ color: 'var(--accent)' }}>
              <Sparkles size={16} className="shrink-0" />
              <span className="truncate">
                {liveIsArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-black tabular-nums border"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                {step === 'hook'
                  ? (liveIsArabic ? 'تحدي ٣٠ث' : '30s Try')
                  : (liveIsArabic ? `${stepNumber} / ٣` : `${stepNumber} / 3`)}
              </span>
              <button
                type="button"
                data-testid="onboarding-skip-btn"
                onClick={onSkip}
                aria-label={liveIsArabic ? 'تخطي' : 'Skip'}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span>{liveIsArabic ? 'تخطي' : 'Skip'}</span>
                <X size={14} />
              </button>
            </div>
          </div>

          {step !== 'hook' && (
            <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: idx <= stepNumber ? 'var(--accent)' : 'var(--border)',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-5 space-y-5">
          {step === 'hook' && (
            <div data-testid="onboarding-cold-open-hook" className="space-y-4 tb-ai-reveal">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-3 py-1 rounded-full text-xs font-black border"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--gold)',
                    color: 'var(--gold)',
                  }}
                >
                  {liveIsArabic ? '⚡ تحدي سريع في ٣٠ ثانية' : '⚡ 30-Second Quick Challenge'}
                </span>
                <button
                  type="button"
                  data-testid="onboarding-hook-audio-btn"
                  onClick={speakHookPhrase}
                  aria-label={liveIsArabic ? 'اسمع النطق الصح' : 'Hear native pronunciation'}
                  className="min-h-[48px] px-3 rounded-2xl border font-black text-xs inline-flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  <Volume2 size={16} />
                  <span>{liveIsArabic ? 'اسمع الصح' : 'Listen'}</span>
                </button>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-1.5 text-start"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic ? 'فخ الترجمة الحرفية من العربي:' : 'Classic Arabic → English literal trap:'}
                </p>
                <h2 className="text-lg sm:text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic
                    ? 'لو عايز تقول «أنا موافق» بالإنجليزي — أنهي جملة صح؟'
                    : 'How do you naturally say "أنا موافق" in English?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  data-testid="onboarding-hook-opt-trap"
                  aria-pressed={hookChoice === 'trap'}
                  onClick={() => handleSelectHookOption('trap')}
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: hookChoice === 'trap' ? 'var(--danger-soft)' : 'var(--bg)',
                    borderColor: hookChoice === 'trap' ? 'var(--danger)' : 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span dir="ltr" className="text-base font-black" style={{ unicodeBidi: 'isolate' }}>
                    I am agree
                  </span>
                  <span className="text-xs font-bold" style={{ color: hookChoice === 'trap' ? 'var(--danger)' : 'var(--ink-muted)' }}>
                    {hookChoice === 'trap'
                      ? (liveIsArabic ? 'فخ عربي!' : 'Literal trap!')
                      : (liveIsArabic ? 'اختار' : 'Pick')}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="onboarding-hook-opt-correct"
                  aria-pressed={hookChoice === 'correct'}
                  onClick={() => handleSelectHookOption('correct')}
                  className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: hookChoice === 'correct' ? 'var(--fever-soft)' : 'var(--bg)',
                    borderColor: hookChoice === 'correct' ? 'var(--fever)' : 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span dir="ltr" className="text-base font-black" style={{ unicodeBidi: 'isolate' }}>
                    I agree
                  </span>
                  <span className="text-xs font-black" style={{ color: hookChoice === 'correct' ? 'var(--fever)' : 'var(--ink-muted)' }}>
                    {hookChoice === 'correct'
                      ? (liveIsArabic ? '✓ صح ١٠٠٪' : '✓ Spot on!')
                      : (liveIsArabic ? 'اختار' : 'Pick')}
                  </span>
                </button>
              </div>

              {hookChoice === 'trap' && (
                <div
                  data-testid="onboarding-hook-feedback-trap"
                  role="status"
                  className="rounded-2xl border-2 p-3.5 space-y-1 text-start tb-tab-panel"
                  style={{ backgroundColor: 'var(--danger-soft)', borderColor: 'var(--danger)' }}
                >
                  <div className="text-xs font-black" style={{ color: 'var(--danger)' }}>
                    {liveIsArabic ? 'ده أشهر فخ بيقع فيه العرب!' : 'Most common literal trap!'}
                  </div>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic
                      ? 'في الإنجليزي كلمة agree فعل جاهز — مفيش am قبلها. اضغط على I agree وشوف الفرق!'
                      : '"agree" is already a verb in English, so you never put "am" before it. Tap "I agree"!'}
                  </p>
                </div>
              )}

              {hookChoice === 'correct' && (
                <div
                  data-testid="onboarding-hook-feedback-correct"
                  role="status"
                  className="rounded-2xl border-2 p-3.5 space-y-2 text-start tb-tab-panel"
                  style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--fever)' }}>
                      <CheckCircle2 size={18} className="shrink-0" />
                      <span>{liveIsArabic ? '🔥 عاش! كومبو ×١' : '🔥 Nailed it! Combo x1'}</span>
                    </span>
                    <span
                      data-testid="onboarding-hook-xp-badge"
                      dir="ltr"
                      className="px-2.5 py-1 rounded-full text-xs font-black tabular-nums"
                      style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}
                    >
                      +25 XP
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic
                      ? 'بالظبط! كلمة agree فعل مش صفة، فبنقول I agree على طول — ده أسلوب جسر التفكير في كل درس.'
                      : 'Exactly! "agree" is a verb, not an adjective, so we say "I agree" directly — that is how every Thinking Bridge lesson works.'}
                  </p>
                </div>
              )}
            </div>
          )}
          {step === 'welcome' && (
            <div data-testid="onboarding-step-1" className="space-y-5 text-center py-1 tb-ai-reveal">
              <div className="flex justify-center">
                <div className="rounded-full p-1.5 tb-ai-aura">
                  <AmrGuide mood="welcome" isArabic={liveIsArabic} size={96} />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? 'مساحتك الذكية للتعلّم' : 'Your Smart Offline Workspace'}
                </h2>
                <p className="text-sm font-medium leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'اختار اللي تحتاجه بس — وهنظبطلك التطبيق على مقاسك بدون زحمة، مجاناً وبدون إنترنت.'
                    : 'Pick only what you need — we tailor your workspace so it stays clean, fast, and 100% offline.'}
                </p>
              </div>

              {/* Language / Interface Mode Switcher */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(
                  [
                    { mode: 'egyptian_ar' as const, label: 'مصري بسيط' },
                    { mode: 'standard_ar' as const, label: 'عربي فصحى' },
                    { mode: 'english_guided' as const, label: 'English (EN → AR)' },
                  ] as const
                ).map((item) => {
                  const active = selectedGuide === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      data-testid={`onboarding-guide-${item.mode}`}
                      onClick={() => {
                        setSelectedGuide(item.mode);
                        onChangeGuideMode(item.mode);
                        if (item.mode === 'english_guided') setStartingDoor('arabic_from_en');
                      }}
                      className="min-h-[48px] px-3.5 py-2 rounded-2xl border text-xs font-black cursor-pointer tb-pressable"
                      style={
                        active
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'var(--bg)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="onboarding-speak-btn"
                onClick={speakCurrentStep}
                className="w-full min-h-[54px] px-5 py-3 rounded-2xl border font-black text-sm flex items-center justify-center gap-2.5 cursor-pointer tb-pressable"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--ink)',
                }}
              >
                <Volume2 size={20} className={speaking ? 'animate-pulse' : ''} style={{ color: 'var(--accent)' }} />
                <span>{liveIsArabic ? 'اسمع الترحيب بالصوت' : 'Listen to Welcome'}</span>
              </button>
            </div>
          )}

          {step === 'needs' && (
            <div data-testid="onboarding-step-2" className="space-y-4 tb-ai-reveal">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 text-start">
                  <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? 'محتاج إيه في تطبيقك؟' : 'What do you need in your app?'}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic
                      ? 'اختار الأقسام اللي تهمك (تقدر تعدلهم في أي وقت من الإعدادات).'
                      : 'Select only the features you want (you can change them anytime in Settings).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={speakCurrentStep}
                  aria-label={liveIsArabic ? 'اسمع الخيارات' : 'Hear options'}
                  className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  <Volume2 size={20} />
                </button>
              </div>

              <div className="space-y-2.5">
                {INTEREST_MODULES.map((opt, idx) => {
                  const selected = selectedModules.includes(opt.id);
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`onboarding-need-${opt.id}`}
                      aria-pressed={selected}
                      onClick={() => toggleModule(opt.id)}
                      className={`w-full min-h-[72px] p-3.5 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable tb-ai-reveal tb-ai-stagger-${idx + 1}`}
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                          style={{
                            backgroundColor: selected ? 'var(--accent)' : 'var(--surface-2)',
                            color: selected ? 'var(--accent-ink)' : 'var(--ink-muted)',
                          }}
                        >
                          <Icon size={20} />
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-sm font-black leading-snug">
                            {liveIsArabic ? opt.titleAr : opt.titleEn}
                          </div>
                          <div className="text-xs font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                            {liveIsArabic ? opt.descAr : opt.descEn}
                          </div>
                        </div>
                      </div>
                      <span
                        className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0"
                        style={
                          selected
                            ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                            : { backgroundColor: 'transparent', borderColor: 'var(--border)' }
                        }
                      >
                        {selected && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'tour' && (
            <div data-testid="onboarding-step-3" className="space-y-4 tb-ai-reveal">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 text-start">
                  <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? 'دليل سريع في ١٠ ثواني' : '10-Second Quick Tour'}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic
                      ? 'كل اللي محتاج تعرفه عشان تتحرك بسلاسة من أول ثانية.'
                      : 'Everything you need to navigate effortlessly from second one.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={speakCurrentStep}
                  aria-label={liveIsArabic ? 'اسمع الدليل' : 'Hear tour'}
                  className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  <Volume2 size={20} />
                </button>
              </div>

              <div className="space-y-2.5">
                {TOUR_ITEMS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.titleEn}
                      className={`p-3.5 rounded-2xl border flex items-start gap-3 text-start tb-ai-reveal tb-ai-stagger-${idx + 1}`}
                      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                    >
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                          {liveIsArabic ? item.titleAr : item.titleEn}
                        </div>
                        <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                          {liveIsArabic ? item.descAr : item.descEn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedModules.includes('languages') && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-black text-start" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic ? 'نبدأ بأي مسار دلوقتي؟' : 'Start with which track?'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'english' as const, labelAr: '🇬🇧 إنجليزي', labelEn: '🇬🇧 English (from AR)' },
                        { id: 'arabic_from_en' as const, labelAr: '🇪🇬 عربي (EN → AR)', labelEn: '🇪🇬 Arabic (EN → AR)' },
                        { id: 'german' as const, labelAr: '🇩🇪 ألماني', labelEn: '🇩🇪 German' },
                        ...(selectedModules.includes('quran')
                          ? [{ id: 'quran' as const, labelAr: '📖 القرآن الكريم', labelEn: '📖 Holy Quran' }]
                          : []),
                      ] as const
                    ).map((opt) => {
                      const active = startingDoor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`onboarding-door-${opt.id}`}
                          onClick={() => setStartingDoor(opt.id)}
                          className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black cursor-pointer tb-pressable"
                          style={
                            active
                              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                              : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                          }
                        >
                          {liveIsArabic ? opt.labelAr : opt.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div
          className="shrink-0 px-5 py-4 border-t flex items-center gap-2.5"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
          }}
        >
          {step === 'hook' && (
            hookChoice === 'correct' ? (
              <button
                type="button"
                data-testid="onboarding-hook-continue-btn"
                onClick={() => setStep('welcome')}
                className="flex-1 min-h-[54px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                <Sparkles size={18} />
                <span>{liveIsArabic ? 'كمّل وخصّص تطبيقك' : 'Continue to Setup'}</span>
                {liveIsArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
              </button>
            ) : (
              <button
                type="button"
                data-testid="onboarding-hook-skip-btn"
                onClick={() => setStep('welcome')}
                className="flex-1 min-h-[48px] px-5 rounded-2xl border font-bold text-sm flex items-center justify-center gap-2 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                <span>{liveIsArabic ? 'تخطي التحدي للتخصيص' : 'Skip Warm-Up'}</span>
                {liveIsArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </button>
            )
          )}

          {step !== 'hook' && step !== 'welcome' && (
            <button
              type="button"
              onClick={() => setStep(step === 'tour' ? 'needs' : 'welcome')}
              className="min-h-[52px] px-4 rounded-2xl border font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {liveIsArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
              <span>{liveIsArabic ? 'رجوع' : 'Back'}</span>
            </button>
          )}

          {step === 'welcome' && (
            <button
              type="button"
              data-testid="onboarding-next-btn"
              onClick={() => setStep('needs')}
              className="flex-1 min-h-[54px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <Sparkles size={18} />
              <span>{liveIsArabic ? 'خصّص تطبيقك' : 'Tailor My App'}</span>
              {liveIsArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
            </button>
          )}

          {step === 'needs' && (
            <button
              type="button"
              data-testid="onboarding-next-btn"
              onClick={() => setStep('tour')}
              className="flex-1 min-h-[54px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <span>{liveIsArabic ? 'التالي — الدليل السريع' : 'Next — Quick Tour'}</span>
              {liveIsArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
            </button>
          )}

          {step === 'tour' && (
            <button
              type="button"
              data-testid="onboarding-finish-btn"
              onClick={handleFinish}
              className="flex-1 min-h-[54px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <Rocket size={18} />
              <span>{liveIsArabic ? 'ابدأ رحلتي الآن' : 'Launch My Workspace'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
