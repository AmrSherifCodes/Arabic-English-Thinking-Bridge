// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Languages,
  PenTool,
  Rocket,
  Sparkles,
  Sprout,
  Volume2,
  X,
} from 'lucide-react';
import { speakUnified } from '../../utils/offlineTts';
import { unlockAudio } from '../../utils/audio';
import { AmrGuide } from '../AmrGuide';
import type { CefrLevelId, CefrStage } from '../../progression/types';
import type { SourceLanguage, TargetLanguage, UserProfile } from '../../types';
import type { GuideMode } from '../../utils/guideMode';
import type { UiPreset } from '../../utils/uiMode';
import type { AgeBand as SimpleAgeBand } from '../../utils/ageProfile';

export type OnboardingStartingDoor = 'english' | 'literacy' | 'quran' | 'hadith' | 'nahw' | 'science' | 'german';

export interface OnboardingCompletionResult {
  sourceLang: SourceLanguage;
  targetLang: TargetLanguage;
  guideMode: GuideMode;
  uiPreset: UiPreset;
  startingLevel: CefrLevelId;
  startingStage: CefrStage;
  startingDoor: OnboardingStartingDoor;
  ageBand: SimpleAgeBand;
  learnerTrack: NonNullable<UserProfile['learnerTrack']>;
  autoAudio: boolean;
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

type OnboardingStep = 'welcome' | 'track' | 'door';

interface TrackOption {
  id: 'zero_adult' | 'child_school' | 'career_travel';
  emoji: string;
  preset: UiPreset;
  ageBand: SimpleAgeBand;
  learnerTrack: NonNullable<UserProfile['learnerTrack']>;
  autoAudio: boolean;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const TRACK_OPTIONS: readonly TrackOption[] = [
  {
    id: 'zero_adult',
    emoji: '🌱',
    preset: 'beginner_big',
    ageBand: 'adult',
    learnerTrack: 'street_starter',
    autoAudio: true,
    titleAr: 'ببدأ من تحت الصفر (كبار — خطوة بخطوة)',
    titleEn: 'Starting from Absolute Zero (Step by Step)',
    descAr: 'أزرار كبيرة، صوت يشتغل تلقائي، نطق عربي تحت كل كلمة، وبدون أي كلام معقّد.',
    descEn: 'Big buttons, audio-first guidance, and step-by-step simple flow.',
  },
  {
    id: 'child_school',
    emoji: '🎒',
    preset: 'beginner_big',
    ageBand: 'child',
    learnerTrack: 'kg_primary',
    autoAudio: true,
    titleAr: 'طفل / مدرسة (كي جي — ثانوي)',
    titleEn: 'Kids & School (KG to High School)',
    descAr: 'مسار ممتع ومناسب للسن، بألوان هادية وصوت واضح وحماية كاملة للأطفال.',
    descEn: 'Fun age-tailored track with clear audio and child-safe settings.',
  },
  {
    id: 'career_travel',
    emoji: '🚀',
    preset: 'standard',
    ageBand: 'adult',
    learnerTrack: 'uni_career',
    autoAudio: false,
    titleAr: 'عايز أطور لغتي (جامعة / شغل / سفر)',
    titleEn: 'Level Up My Language (Uni / Work / Travel)',
    descAr: 'مسار سريع ومركّز لمواقف الحياة اليومية والعمل والسفر بدون إنترنت.',
    descEn: 'Focused everyday, workplace, and travel track 100% offline.',
  },
];

const DOOR_OPTIONS: ReadonlyArray<{
  id: OnboardingStartingDoor;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  emoji: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  targetLang: TargetLanguage;
}> = [
  {
    id: 'english',
    icon: Languages,
    emoji: '🗣️',
    titleAr: 'إنجليزي من الصفر',
    titleEn: 'English from Zero',
    subAr: 'ابدأ الدرس الأول فوراً بالصوت والنطق العربي',
    subEn: 'Jump right into Lesson 1 with clear audio',
    targetLang: 'en',
  },
  {
    id: 'literacy',
    icon: PenTool,
    emoji: '✍️',
    titleAr: 'محو الأمية بالعربي',
    titleEn: 'Arabic Literacy',
    subAr: 'اتعلّم القراءة والكتابة من أول حرف بصبعك وبالصوت',
    subEn: 'Learn Arabic reading & writing step by step',
    targetLang: 'en',
  },
  {
    id: 'quran',
    icon: BookOpen,
    emoji: '📖',
    titleAr: 'القرآن الكريم',
    titleEn: 'Holy Quran',
    subAr: 'مصحف المدينة المنورة ٦٠٤ صفحة وتحفيظ',
    subEn: 'Offline 604-page Madani Mushaf & Hifz',
    targetLang: 'en',
  },
  {
    id: 'hadith',
    icon: BookOpen,
    emoji: '📜',
    titleAr: 'صحيح البخاري',
    titleEn: 'Sahih al-Bukhari',
    subAr: 'أحاديث نبوية مختارة بشرح واضح',
    subEn: 'Authentic Hadith with clear notes',
    targetLang: 'en',
  },
  {
    id: 'nahw',
    icon: PenTool,
    emoji: '🖋️',
    titleAr: 'النحو العربي',
    titleEn: 'Arabic Grammar',
    subAr: 'قواعد الإعراب واللغة العربية ببساطة',
    subEn: 'Arabic grammar made clear',
    targetLang: 'en',
  },
  {
    id: 'science',
    icon: GraduationCap,
    emoji: '🧪',
    titleAr: 'علوم+ (كيمياء)',
    titleEn: 'Science+ Chemistry',
    subAr: 'الجدول الدوري والكيمياء التفاعلية',
    subEn: 'Periodic table & interactive chemistry',
    targetLang: 'en',
  },
  {
    id: 'german',
    icon: GraduationCap,
    emoji: '🌍',
    titleAr: 'ألماني',
    titleEn: 'German',
    subAr: 'مسار الألماني خطوة بخطوة للشغل والدراسة والسفر',
    subEn: 'Step-by-step German for study, work & travel',
    targetLang: 'de',
  },
];

export const V14OnboardingFlow: React.FC<V14OnboardingFlowProps> = ({
  isOpen,
  guideMode,
  sourceLang,
  targetLang,
  onChangeGuideMode,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [selectedGuide, setSelectedGuide] = useState<GuideMode>(guideMode);
  const [selectedTrack, setSelectedTrack] = useState<TrackOption>(TRACK_OPTIONS[0]);
  const [selectedDoor, setSelectedDoor] = useState<OnboardingStartingDoor>(
    targetLang === 'de' ? 'german' : 'english'
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep('welcome');
    setSelectedGuide(guideMode);
    setSelectedTrack(TRACK_OPTIONS[0]);
    setSelectedDoor(targetLang === 'de' ? 'german' : 'english');
  }, [isOpen, guideMode, targetLang]);

  if (!isOpen) return null;

  const liveIsArabic = selectedGuide !== 'english_guided';
  const stepNumber = step === 'welcome' ? 1 : step === 'track' ? 2 : 3;

  const speakCurrentStep = () => {
    try {
      unlockAudio();
      setSpeaking(true);
      const msgAr =
        step === 'welcome'
          ? 'أهلاً بيك في جسر التفكير! هنا هنتعلم سوا بالصوت والصور خطوة بخطوة، ومجاني مية في المية بدون إنترنت. دوس ابدأ عشان نختار مسارك.'
          : step === 'track'
            ? 'اختار اللي يناسبك: أول اختيار لو بتبدأ من تحت الصفر، التاني لو لطفل أو مدرسة، والتالت لو عايز تطور لغتك للجامعة والشغل.'
            : 'اختار تحب تبدأ بإيه دلوقتي: إنجليزي من الصفر، محو الأمية بالعربي، القرآن الكريم، أو ألماني.';
      const msgEn =
        step === 'welcome'
          ? 'Welcome to Thinking Bridge! Free, offline, audio-first learning step by step.'
          : step === 'track'
            ? 'Choose the track that fits you best.'
            : 'Pick where you want to start right now.';
      void speakUnified({
        text: liveIsArabic ? msgAr : msgEn,
        lang: liveIsArabic ? 'ar-EG' : 'en-US',
        rate: 0.9,
        isArabic: liveIsArabic,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    } catch {
      setSpeaking(false);
    }
  };

  const handleFinish = (doorOverride?: OnboardingStartingDoor) => {
    const door = doorOverride ?? selectedDoor;
    const doorMeta = DOOR_OPTIONS.find((d) => d.id === door) ?? DOOR_OPTIONS[0];
    const resolvedSource: SourceLanguage = selectedGuide === 'english_guided' ? 'en' : (sourceLang.startsWith('ar') ? 'ar' : 'ar');
    onComplete({
      sourceLang: resolvedSource,
      targetLang: doorMeta.targetLang,
      guideMode: selectedGuide,
      uiPreset: selectedTrack.preset,
      startingLevel: 'A1',
      startingStage: 'Pre-A0',
      startingDoor: door,
      ageBand: selectedTrack.ageBand,
      learnerTrack: selectedTrack.learnerTrack,
      autoAudio: selectedTrack.autoAudio,
    });
  };

  const content = (
    <div
      data-testid="v17-onboarding-modal"
      dir={liveIsArabic ? 'rtl' : 'ltr'}
      lang={liveIsArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={liveIsArabic ? 'أهلاً بيك في جسر التفكير' : 'Welcome to Thinking Bridge'}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 sm:pt-safe sm:pb-safe"
      style={{ isolation: 'isolate' }}
    >
      <div
        className="tb-android-sheet w-full sm:max-w-lg max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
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
                {liveIsArabic ? `خطوة ${stepNumber} من ٣` : `${stepNumber}/3`}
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

          <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-1.5 rounded-full transition-colors duration-200"
                style={{
                  backgroundColor: idx <= stepNumber ? 'var(--accent)' : 'var(--border)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-5 space-y-5">
          {step === 'welcome' && (
            <div data-testid="onboarding-step-1" className="space-y-5 text-center py-2">
              <div className="flex justify-center">
                <AmrGuide mood="welcome" isArabic={liveIsArabic} size={104} />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? 'أهلاً بيك في جسر التفكير!' : 'Welcome to Thinking Bridge!'}
                </h2>
                <p className="text-sm sm:text-base font-bold leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'هنتعلّم سوا بالصوت والصور خطوة بخطوة — مجاني ١٠٠٪ وبدون إنترنت.'
                    : 'Learn step by step with clear audio — 100% free and offline.'}
                </p>
              </div>

              {/* Huge Audio Greeting Button */}
              <button
                type="button"
                data-testid="onboarding-speak-btn"
                onClick={speakCurrentStep}
                className={`w-full min-h-[68px] px-6 py-4 rounded-3xl border-2 font-black text-lg flex items-center justify-center gap-3 cursor-pointer tb-pressable shadow-lg ${
                  speaking ? 'ring-2 ring-[var(--accent)]' : ''
                }`}
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--ink)',
                }}
              >
                <Volume2 size={28} className={speaking ? 'animate-pulse' : ''} style={{ color: 'var(--accent)' }} />
                <span>{liveIsArabic ? '🔊 اسمعني' : '🔊 Listen to Welcome'}</span>
              </button>

              {/* Compact language preference toggle */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                {(
                  [
                    { mode: 'egyptian_ar' as const, label: 'مصري بسيط' },
                    { mode: 'standard_ar' as const, label: 'عربي فصحى' },
                    { mode: 'english_guided' as const, label: 'English' },
                  ] as const
                ).map((item) => {
                  const active = selectedGuide === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => {
                        setSelectedGuide(item.mode);
                        onChangeGuideMode(item.mode);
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
            </div>
          )}

          {step === 'track' && (
            <div data-testid="onboarding-step-2" className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 text-start">
                  <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? 'مين اللي هيتعلّم النهارده؟' : 'Who is learning today?'}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic
                      ? 'اختار المسار اللي يريحك — وتقدر تغيّره في أي وقت.'
                      : 'Pick the track that fits you best — you can change it anytime.'}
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

              <div className="space-y-3">
                {TRACK_OPTIONS.map((opt) => {
                  const selected = selectedTrack.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`onboarding-track-${opt.id}`}
                      onClick={() => setSelectedTrack(opt)}
                      className="w-full min-h-[76px] p-4 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-2xl shrink-0 mt-0.5" aria-hidden="true">
                          {opt.emoji}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm sm:text-base font-black leading-snug">
                            {liveIsArabic ? opt.titleAr : opt.titleEn}
                          </div>
                          <div className="text-xs font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                            {liveIsArabic ? opt.descAr : opt.descEn}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          <Check size={16} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'door' && (
            <div data-testid="onboarding-step-3" className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 text-start">
                  <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? 'تحب تبدأ بإيه دلوقتي؟' : 'Where do you want to start?'}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic
                      ? 'دوس على القسم اللي عايزه وهنفتحلك أول درس فوراً.'
                      : 'Tap a section to jump straight into Lesson 1.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={speakCurrentStep}
                  aria-label={liveIsArabic ? 'اسمع الأقسام' : 'Hear sections'}
                  className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  <Volume2 size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOOR_OPTIONS.map((door) => {
                  const selected = selectedDoor === door.id;
                  return (
                    <button
                      key={door.id}
                      type="button"
                      data-testid={`onboarding-door-${door.id}`}
                      onClick={() => setSelectedDoor(door.id)}
                      className="min-h-[84px] p-4 rounded-2xl border-2 text-start flex flex-col justify-between gap-2 cursor-pointer tb-pressable"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-2xl" aria-hidden="true">{door.emoji}</span>
                        {selected && (
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                          >
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="text-sm sm:text-base font-black">
                          {liveIsArabic ? door.titleAr : door.titleEn}
                        </div>
                        <div className="text-[11px] font-medium mt-0.5 leading-snug" style={{ color: 'var(--ink-muted)' }}>
                          {liveIsArabic ? door.subAr : door.subEn}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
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
          {step !== 'welcome' && (
            <button
              type="button"
              onClick={() => setStep(step === 'door' ? 'track' : 'welcome')}
              className="min-h-[54px] px-4 rounded-2xl border font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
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
              onClick={() => setStep('track')}
              className="flex-1 min-h-[56px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <Sprout size={19} />
              <span>{liveIsArabic ? 'يلا نبدأ' : "Let's Start"}</span>
              {liveIsArabic ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
            </button>
          )}

          {step === 'track' && (
            <button
              type="button"
              data-testid="onboarding-next-btn"
              onClick={() => setStep('door')}
              className="flex-1 min-h-[56px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <span>{liveIsArabic ? 'التالي' : 'Next'}</span>
              {liveIsArabic ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
            </button>
          )}

          {step === 'door' && (
            <button
              type="button"
              data-testid="onboarding-finish-btn"
              onClick={() => handleFinish()}
              className="flex-1 min-h-[56px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
            >
              <Rocket size={19} />
              <span>{liveIsArabic ? 'ابدأ الدرس الأول دلوقتي' : 'Start Lesson 1 Now'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }
  return content;
};
