// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { fireSafeConfetti, isLitePerfMode } from '../../utils/devicePerf';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { speakWithEngine } from '../../utils/speechEngine';
import { unlockAudio } from '../../utils/audio';
import { soundFX } from '../../utils/soundFX';
import { haptics } from '../../utils/haptics';
import { AmrGuide } from '../AmrGuide';
import { formatLocaleDigits } from '../../utils/numerals';
import type { CefrLevelId, CefrStage } from '../../progression/types';
import type { SourceLanguage, TargetLanguage, UserProfile } from '../../types';
import type { GuideMode, LearnerTrack as GuideLearnerTrack } from '../../utils/guideMode';
import type { UiPreset } from '../../utils/uiMode';
import type { AgeBand as SimpleAgeBand } from '../../utils/ageProfile';
import type { ModuleId } from '../../app/modules';

export type OnboardingStartingDoor =
  | 'english'
  | 'arabic_from_en'
  | 'literacy'
  | 'quran'
  | 'hadith'
  | 'nahw'
  | 'science'
  | 'german';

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
  guideLearnerTrack?: GuideLearnerTrack;
  userName?: string;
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

type OnboardingStep = 1 | 2 | 3;

interface TrackChoice {
  id: NonNullable<UserProfile['learnerTrack']>;
  guideTrack: GuideLearnerTrack;
  ageBand: SimpleAgeBand;
  uiPreset: UiPreset;
  emoji: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const TRACK_CHOICES: readonly TrackChoice[] = [
  {
    id: 'street_starter',
    guideTrack: 'starter',
    ageBand: 'adult',
    uiPreset: 'beginner_big',
    emoji: '🌱',
    titleAr: 'من تحت الصفر',
    titleEn: 'From Scratch',
    subAr: 'خطوة بخطوة بالراحة وبالصوت',
    subEn: 'Calm, voice-guided basics from zero',
  },
  {
    id: 'prep_stage',
    guideTrack: 'school_igcse',
    ageBand: 'youth',
    uiPreset: 'standard',
    emoji: '🎒',
    titleAr: 'طالب مدرسة / إعدادي',
    titleEn: 'School / Prep Student',
    subAr: 'تأسيس قوي يفيدك في الدراسة والحياة',
    subEn: 'Solid foundation for school & daily life',
  },
  {
    id: 'thanawiya_igcse',
    guideTrack: 'school_igcse',
    ageBand: 'youth',
    uiPreset: 'standard',
    emoji: '🎓',
    titleAr: 'ثانوي / IGCSE',
    titleEn: 'High School / IGCSE',
    subAr: 'جمل طبيعية وقواعد واضحة من غير تعقيد',
    subEn: 'Natural structure and crystal-clear rules',
  },
  {
    id: 'uni_career',
    guideTrack: 'uni_career',
    ageBand: 'adult',
    uiPreset: 'standard',
    emoji: '🚀',
    titleAr: 'جامعة وشغل',
    titleEn: 'University & Career',
    subAr: 'تواصل واثق للمحاضرات والمقابلات والشغل',
    subEn: 'Confident speaking for uni, interviews & work',
  },
];

const MICRO_TILES = ['ready', 'I', 'am'] as const;
const TARGET_ORDER = ['I', 'am', 'ready'] as const;

export const V14OnboardingFlow: React.FC<V14OnboardingFlowProps> = ({
  isOpen,
  guideMode,
  sourceLang,
  targetLang,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [userName, setUserName] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<TrackChoice>(TRACK_CHOICES[0]);
  const [placedIndices, setPlacedIndices] = useState<number[]>([]);
  const [wrongShakeKey, setWrongShakeKey] = useState(0);
  const [microHint, setMicroHint] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const liveIsArabic = guideMode !== 'english_guided';
  const liteMotion = isLitePerfMode();

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setUserName('');
    setSelectedTrack(TRACK_CHOICES[0]);
    setPlacedIndices([]);
    setWrongShakeKey(0);
    setMicroHint(null);
    setSolved(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const handleBack = (event: Event) => {
      event.preventDefault();
      haptics.tap();
      if (step > 1) {
        setStep((prev) => (prev > 1 ? ((prev - 1) as OnboardingStep) : 1));
      } else {
        onSkip();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleBack(event);
      }
    };
    window.addEventListener('tb:hardware-back', handleBack);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('tb:hardware-back', handleBack);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, step, onSkip]);

  if (!isOpen) return null;

  const speakPhrase = (text: string, rate = 0.94) => {
    try {
      unlockAudio();
      void speakWithEngine({ text, lang: 'en-US', rate });
    } catch {
      // Ignore audio errors
    }
  };

  const handlePickTile = (tileIdx: number) => {
    if (solved || placedIndices.includes(tileIdx)) return;
    const pickedWord = MICRO_TILES[tileIdx];
    const nextPos = placedIndices.length;
    const expectedWord = TARGET_ORDER[nextPos];

    if (pickedWord !== expectedWord) {
      haptics.warning();
      soundFX.playError();
      setWrongShakeKey((k) => k + 1);
      setMicroHint(
        nextPos === 1 && pickedWord === 'ready'
          ? liveIsArabic
            ? 'استنى لحظة! في العربي بنقول «أنا جاهز»، بس الإنجليزي بيحتاج كوبري am بين I والصفة.'
            : 'Hold on! English needs the bridge "am" between "I" and the adjective.'
          : liveIsArabic
            ? `ابدأ بكلمة "${expectedWord}" عشان الجملة تطلع طبيعية.`
            : `Start with "${expectedWord}" for natural English order.`
      );
      return;
    }

    const nextPlaced = [...placedIndices, tileIdx];
    setPlacedIndices(nextPlaced);
    setMicroHint(null);
    haptics.snap();
    soundFX.playTileSnap();
    speakPhrase(pickedWord, 0.96);

    if (nextPlaced.length === TARGET_ORDER.length) {
      setSolved(true);
      haptics.celebrate();
      soundFX.playFanfare();
      window.setTimeout(() => speakPhrase('I am ready', 0.92), 360);
      fireSafeConfetti({
        particleCount: 42,
        spread: 58,
        origin: { y: 0.65 },
      });
    }
  };

  const handleRemoveTile = (pos: number) => {
    if (solved) return;
    haptics.tap();
    soundFX.playChipSelect();
    setPlacedIndices((prev) => prev.filter((_, i) => i !== pos));
    setMicroHint(null);
  };

  const handleCompleteFlow = (awardEarnedWin: boolean) => {
    haptics.tap();
    const trimmedName = userName.trim().slice(0, 32);
    onComplete({
      sourceLang: sourceLang || 'ar',
      targetLang: targetLang || 'en',
      guideMode,
      uiPreset: selectedTrack.uiPreset,
      startingLevel: 'A1',
      startingStage: 'Pre-A0',
      startingDoor: 'english',
      selectedModules: ['languages', 'quran'],
      ageBand: selectedTrack.ageBand,
      learnerTrack: selectedTrack.id,
      guideLearnerTrack: selectedTrack.guideTrack,
      userName: trimmedName || undefined,
      autoAudio: false,
      bonusXp: awardEarnedWin ? 15 : 0,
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
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 sm:pt-safe sm:pb-safe"
      style={{ isolation: 'isolate' }}
    >
      <div
        className="tb-android-sheet tb-ai-reveal w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean 3-Step Progress Header with Skip */}
        <div className="shrink-0 px-5 pt-4 pb-3 border-b space-y-3" style={{ borderColor: 'var(--border)' }}>
          <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            {step > 1 ? (
              <button
                type="button"
                data-testid="onboarding-back-btn"
                onClick={() => {
                  haptics.tap();
                  setStep((prev) => (prev > 1 ? ((prev - 1) as OnboardingStep) : 1));
                }}
                aria-label={liveIsArabic ? 'رجوع' : 'Back'}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {liveIsArabic ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
                <span>{liveIsArabic ? 'رجوع' : 'Back'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs font-black min-w-0" style={{ color: 'var(--accent)' }}>
                <Sparkles size={15} className="shrink-0" />
                <span className="truncate">
                  {liveIsArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-black tabular-nums border"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                {liveIsArabic
                  ? `${formatLocaleDigits(step, true)} / 3`
                  : `${step} / 3`}
              </span>
              <button
                type="button"
                data-testid="onboarding-skip-btn"
                onClick={() => {
                  haptics.tap();
                  onSkip();
                }}
                aria-label={liveIsArabic ? 'تخطي' : 'Skip'}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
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
                className="h-1.5 rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: idx <= step ? 'var(--accent)' : 'var(--border)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Step Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain tb-touch-scroll p-5 space-y-5">
          {step === 1 && (
            <div data-testid="onboarding-step-1" className="space-y-5 tb-ai-reveal">
              <div className="flex flex-col items-center text-center gap-3 pt-1">
                <AmrGuide mood="welcome" isArabic={liveIsArabic} size={88} />
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? 'أهلاً بيك في جسر التفكير' : 'Welcome to Thinking Bridge'}
                  </h2>
                  <p className="text-sm sm:text-base font-bold leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic
                      ? 'اتعلم إنجليزي بطريقتك، من غير حفظ ممل ولا كلام كتب'
                      : 'Learn English the natural way — zero boring memorization or textbook jargon'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-start">
                <label
                  htmlFor="onboarding-first-name"
                  className="text-xs font-black block"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {liveIsArabic ? 'اسمك الأول (اختياري):' : 'Your first name (optional):'}
                </label>
                <input
                  id="onboarding-first-name"
                  data-testid="onboarding-name-input"
                  type="text"
                  dir="auto"
                  maxLength={32}
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      haptics.tap();
                      soundFX.playChipSelect();
                      setStep(2);
                    }
                  }}
                  placeholder={liveIsArabic ? 'مثلاً: عمرو، سارة، يوسف...' : 'e.g. Amr, Sara...'}
                  className="w-full min-h-[50px] px-4 rounded-2xl border-2 text-sm font-bold outline-none focus:border-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <button
                type="button"
                data-testid="onboarding-step1-cta"
                onClick={() => {
                  haptics.tap();
                  soundFX.playChipSelect();
                  setStep(2);
                }}
                className="w-full min-h-[54px] px-6 rounded-2xl border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-75 font-black text-base flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderBottomColor: 'var(--accent-lip)',
                  color: 'var(--accent-ink)',
                }}
              >
                <span>{liveIsArabic ? 'يلا نبدأ' : "Let's Start"}</span>
                {liveIsArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
              </button>
            </div>
          )}

          {step === 2 && (
            <div data-testid="onboarding-step-2" className="space-y-4 tb-ai-reveal">
              <div className="space-y-1 text-start">
                <h2 className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic
                    ? userName.trim()
                      ? `اختار مسارك يا ${userName.trim()}`
                      : 'اختار مسارك'
                    : 'Choose Your Track'}
                </h2>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic
                    ? 'ضغطة واحدة ونظبطلك أسلوب الشرح والسرعة على مقاسك.'
                    : 'One tap to tailor explanations and pacing to your goal.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TRACK_CHOICES.map((track) => {
                  const active = selectedTrack.id === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      data-testid={`onboarding-track-${track.id}`}
                      aria-pressed={active}
                      onClick={() => {
                        haptics.select();
                        soundFX.playChipSelect();
                        setSelectedTrack(track);
                        setStep(3);
                      }}
                      className="min-h-[76px] p-3.5 rounded-2xl border-2 border-b-4 active:translate-y-[2px] transition-transform duration-75 text-start flex items-start gap-3 cursor-pointer"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              borderColor: 'var(--accent)',
                              borderBottomColor: 'var(--accent-lip)',
                              color: 'var(--ink)',
                            }
                          : {
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--border)',
                              borderBottomColor: 'var(--border)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      <span aria-hidden="true" className="text-2xl leading-none shrink-0 mt-0.5">
                        {track.emoji}
                      </span>
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span className="text-sm font-black block leading-snug">
                          {liveIsArabic ? track.titleAr : track.titleEn}
                        </span>
                        <span className="text-[11px] font-medium block leading-snug" style={{ color: 'var(--ink-muted)' }}>
                          {liveIsArabic ? track.subAr : track.subEn}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div data-testid="onboarding-step-3" className="space-y-4 tb-ai-reveal">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-3 py-1 rounded-full text-xs font-black border"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--gold)',
                    color: 'var(--gold)',
                  }}
                >
                  {liveIsArabic ? '⚡ أول كسب في 10 ثواني' : '⚡ First Win in 10 Seconds'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    speakPhrase('I am ready', 0.9);
                  }}
                  aria-label={liveIsArabic ? 'اسمع الجملة' : 'Listen to phrase'}
                  className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  <Volume2 size={15} />
                  <span>{liveIsArabic ? 'اسمع' : 'Listen'}</span>
                </button>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-1 text-start"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <span className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>
                  {liveIsArabic ? 'رتّب الكلمات عشان تقول بالإنجليزي:' : 'Tap the 3 tiles in order to say:'}
                </span>
                <h2 className="text-xl font-black" style={{ color: 'var(--ink)' }}>
                  {liveIsArabic ? '«أنا جاهز»' : '“I am ready” (أنا جاهز)'}
                </h2>
              </div>

              {/* Drop Tray */}
              <div
                key={`onb-tray-${wrongShakeKey}`}
                dir="ltr"
                className={`min-h-[68px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center justify-center gap-2 ${
                  wrongShakeKey > 0 && microHint ? 'tb-boss-hit' : ''
                }`}
                style={{
                  backgroundColor: solved ? 'var(--fever-soft)' : 'var(--bg)',
                  borderColor: solved ? 'var(--fever)' : microHint ? 'var(--danger)' : 'var(--border)',
                }}
              >
                {placedIndices.length === 0 ? (
                  <span dir={liveIsArabic ? 'rtl' : 'ltr'} className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                    {liveIsArabic ? 'اضغط على 3 كلمات تحت بالترتيب...' : 'Tap the 3 tiles below in order...'}
                  </span>
                ) : (
                  placedIndices.map((tileIdx, pos) => (
                    <motion.button
                      key={`placed-${tileIdx}`}
                      layoutId={liteMotion ? undefined : `onb-tile-${tileIdx}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      type="button"
                      disabled={solved}
                      onClick={() => handleRemoveTile(pos)}
                      className="min-h-[48px] min-w-[68px] px-4 rounded-xl border-2 font-black text-base cursor-pointer"
                      style={{
                        backgroundColor: solved ? 'var(--fever)' : 'var(--surface)',
                        borderColor: solved ? 'var(--fever-lip)' : 'var(--accent)',
                        color: solved ? 'var(--accent-ink)' : 'var(--ink)',
                      }}
                    >
                      {MICRO_TILES[tileIdx]}
                    </motion.button>
                  ))
                )}
              </div>

              {microHint && !solved && (
                <div
                  role="status"
                  className="p-3 rounded-2xl border text-xs font-bold leading-relaxed text-start"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--gold)',
                    color: 'var(--ink)',
                  }}
                >
                  💡 {microHint}
                </div>
              )}

              {/* Tile Bank (unmounts cleanly once solved) */}
              {!solved && (
                <div dir="ltr" className="flex items-center justify-center gap-2.5 pt-1">
                  {MICRO_TILES.map((word, idx) => {
                    const used = placedIndices.includes(idx);
                    if (used) {
                      return (
                        <div
                          key={`ghost-${word}`}
                          aria-hidden="true"
                          className="min-h-[52px] min-w-[76px] rounded-2xl border-2 border-dashed opacity-25"
                          style={{ borderColor: 'var(--border)' }}
                        />
                      );
                    }
                    return (
                      <motion.button
                        key={`bank-${word}`}
                        layoutId={liteMotion ? undefined : `onb-tile-${idx}`}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        type="button"
                        data-testid={`onboarding-tile-${word.toLowerCase()}`}
                        onClick={() => handlePickTile(idx)}
                        className="min-h-[52px] min-w-[76px] px-4 rounded-2xl border-2 border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-75 font-black text-base cursor-pointer"
                        style={{
                          backgroundColor: 'var(--surface-2)',
                          borderColor: 'var(--border)',
                          borderBottomColor: 'var(--accent)',
                          color: 'var(--ink)',
                        }}
                      >
                        {word}
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {solved && (
                <div
                  data-testid="onboarding-first-win-banner"
                  className="p-4 rounded-2xl border-2 space-y-2 text-start tb-ai-reveal"
                  style={{
                    backgroundColor: 'var(--fever-soft)',
                    borderColor: 'var(--fever)',
                    color: 'var(--ink)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-black" style={{ color: 'var(--fever)' }}>
                      <CheckCircle2 size={18} />
                      <span>{liveIsArabic ? 'عاش! أول كسب ليك' : 'Awesome! Your first win'}</span>
                    </span>
                    <span
                      dir="ltr"
                      className="px-2.5 py-0.5 rounded-full text-xs font-black tabular-nums"
                      style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}
                    >
                      +15 XP
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                    {liveIsArabic ? (
                      <>
                        💡 سر جسر التفكير: الإنجليزي بيحتاج كوبري{' '}
                        <bdi dir="ltr" className="font-black px-1" style={{ color: 'var(--accent)', unicodeBidi: 'isolate' }}>
                          am
                        </bdi>{' '}
                        بينك وبين الصفة!
                      </>
                    ) : (
                      <>
                        💡 Thinking Bridge insight: English always places a bridge{' '}
                        <bdi dir="ltr" className="font-black px-1" style={{ color: 'var(--accent)', unicodeBidi: 'isolate' }}>
                          am
                        </bdi>{' '}
                        between you and the adjective!
                      </>
                    )}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                {!solved && placedIndices.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tap();
                      setPlacedIndices([]);
                      setMicroHint(null);
                    }}
                    className="min-h-[52px] px-4 rounded-2xl border font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    <RotateCcw size={15} />
                    <span>{liveIsArabic ? 'إعادة' : 'Reset'}</span>
                  </button>
                )}

                {solved && (
                  <button
                    type="button"
                    data-testid="onboarding-finish-btn"
                    onClick={() => handleCompleteFlow(true)}
                    className="w-full min-h-[54px] px-6 rounded-2xl border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-75 font-black text-base flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--fever)',
                      borderBottomColor: 'var(--fever-lip)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <span>
                      {liveIsArabic
                        ? 'ادخل المستوى 1 (+15 XP)'
                        : 'Enter Level 1 (+15 XP)'}
                    </span>
                    {liveIsArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' && document.body
    ? createPortal(content, document.body)
    : content;
};
