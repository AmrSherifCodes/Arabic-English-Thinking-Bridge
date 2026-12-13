// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Flame,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DualSpeedAudio } from '../../../components/DualSpeedAudio';
import { AmrGuide } from '../../../components/AmrGuide';
import {
  buildDerangedMatchingColumns,
  fisherYatesShuffle,
  shuffleMcqOptions,
} from '../../../utils/shuffle';
import { speakWithEngine } from '../../../utils/speechEngine';
import { speakUnified } from '../../../utils/offlineTts';
import { getPhrasePhoneticAr, getWordPhoneticAr } from '../../../utils/arabicPhonetics';
import { unlockAudio } from '../../../utils/audio';
import { soundFX } from '../../../utils/soundFX';
import { haptics } from '../../../utils/haptics';
import {
  STAGE_ORDER,
  completeBossGate,
  diagnoseArabicOrderSlip,
  gradeActiveRecall,
  normalizeRecallText,
  recordStageCompletion,
} from '../engine/cognitiveEngine';
import type {
  CognitiveLevelDefinition,
  CognitiveStageKey,
} from '../engine/types';

export interface CognitiveStageRunnerProps {
  level: CognitiveLevelDefinition;
  initialStage?: CognitiveStageKey;
  hasNextLevel: boolean;
  isArabic: boolean;
  onStageCompleted?: (stage: CognitiveStageKey) => void;
  onLevelPassed?: (result: { starsEarned: number; xpEarned: number; coinsEarned: number }) => void;
  onAdvanceNextLevel?: () => void;
  onClose: () => void;
}

const STAGE_META: Record<CognitiveStageKey, { num: number; ar: string; en: string }> = {
  mental_model: { num: 1, ar: 'سر التفكير', en: 'Mental Model' },
  micro_pattern: { num: 2, ar: 'البطاقات والنمط', en: 'Cards & Pattern' },
  living_context: { num: 3, ar: 'السياق والواقع', en: 'Living Context' },
  boss_recall: { num: 4, ar: 'تحدي الإتقان', en: 'Boss Recall' },
};

export const CognitiveStageRunner: React.FC<CognitiveStageRunnerProps> = ({
  level,
  initialStage = 'mental_model',
  hasNextLevel,
  isArabic,
  onStageCompleted,
  onLevelPassed,
  onAdvanceNextLevel,
  onClose,
}) => {
  const [stage, setStage] = useState<CognitiveStageKey>(initialStage);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [xpBurst, setXpBurst] = useState<{ id: number; amount: number } | null>(null);
  const xpTimerRef = useRef<number | null>(null);
  const matchTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const triggerXpBurst = (amount = 10) => {
    if (xpTimerRef.current !== null) {
      window.clearTimeout(xpTimerRef.current);
    }
    setXpBurst({ id: Date.now(), amount });
    xpTimerRef.current = window.setTimeout(() => {
      setXpBurst(null);
      xpTimerRef.current = null;
    }, 980);
  };

  useEffect(() => {
    return () => {
      if (xpTimerRef.current !== null) window.clearTimeout(xpTimerRef.current);
      if (matchTimerRef.current !== null) window.clearTimeout(matchTimerRef.current);
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    };
  }, []);

  // Stage 2 state: Flashcards + Sentence Rearrange Builder
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [drillMode, setDrillMode] = useState<'cards' | 'builder'>('cards');
  const [drillIdx, setDrillIdx] = useState(0);
  const [placedChipIndices, setPlacedChipIndices] = useState<number[]>([]);
  const [coachHint, setCoachHint] = useState<string | null>(null);
  const [drillCorrect, setDrillCorrect] = useState(false);
  const [trayShakeKey, setTrayShakeKey] = useState(0);

  // Stage 3 state: Living Context dialogue
  const [turnIdx, setTurnIdx] = useState(0);
  const [selectedTurnOption, setSelectedTurnOption] = useState<number | null>(null);
  const [turnFeedback, setTurnFeedback] = useState<string | null>(null);
  const [showTurnHint, setShowTurnHint] = useState(false);

  // Stage 4 state: Lightning Match + Active Recall Boss
  const [bossStep, setBossStep] = useState<'match' | 'recall' | 'summary'>('match');
  const [matchRoundKey, setMatchRoundKey] = useState(0);
  const [selectedTargetPairId, setSelectedTargetPairId] = useState<string | null>(null);
  const [selectedArabicPairId, setSelectedArabicPairId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongPairId, setWrongPairId] = useState<string | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);

  const [recallIdx, setRecallIdx] = useState(0);
  const [recallInput, setRecallInput] = useState('');
  const [recallMistakes, setRecallMistakes] = useState(0);
  const [recallChecked, setRecallChecked] = useState<'idle' | 'canonical' | 'alternative' | 'wrong'>('idle');
  const [showRecallHint, setShowRecallHint] = useState(false);
  const [showArabicPhonetics, setShowArabicPhonetics] = useState(true);
  const [recallUseKeyboard, setRecallUseKeyboard] = useState(() => level.levelNumber > 2);
  const [recallPlacedIndices, setRecallPlacedIndices] = useState<number[]>([]);
  const touchStartXRef = useRef<number | null>(null);
  const [bossResult, setBossResult] = useState<{
    starsEarned: 0 | 1 | 2 | 3;
    passed: boolean;
    accuracyPercent: number;
    xpEarned: number;
    coinsEarned: number;
  } | null>(null);

  const currentDrill = level.stage2.sentenceDrills[drillIdx];
  const shuffledChips = useMemo(() => {
    if (!currentDrill) return [];
    return fisherYatesShuffle(currentDrill.chips);
  }, [currentDrill]);

  const shuffledDialogueByTurn = useMemo(() => {
    return level.stage3.turns.map((turn) =>
      turn.options && turn.options.length > 0
        ? shuffleMcqOptions(turn.options, turn.correctOptionIndex ?? 0)
        : null
    );
  }, [level.id, level.stage3.turns]);

  const { left: shuffledTargetPairs, right: shuffledArabicPairs } = useMemo(() => {
    void matchRoundKey;
    return buildDerangedMatchingColumns(level.stage4.lightningPairs);
  }, [level.stage4.lightningPairs, matchRoundKey]);

  const stage1InlineExamples = useMemo(() => {
    const matches = level.stage1.explanationAr.match(/\b[A-Za-z]{2,}\b/g) || [];
    const seen = new Set<string>();
    const out: Array<{ word: string; phoneticAr: string }> = [];
    for (const w of matches) {
      const lower = w.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      const phoneticAr = getWordPhoneticAr(w);
      if (phoneticAr) out.push({ word: w, phoneticAr });
    }
    return out.slice(0, 6);
  }, [level.stage1.explanationAr]);

  const speakTarget = (text: string, rate = 1.0) => {
    unlockAudio();
    void speakWithEngine({ text, lang: level.lang, rate });
  };

  const speakExplanation = () => {
    unlockAudio();
    void speakUnified({
      text: isArabic ? level.stage1.explanationAr : level.stage1.explanationEn,
      lang: isArabic ? 'ar-EG' : 'en-US',
      rate: 0.9,
      isArabic,
    });
  };

  const advanceToStage = (next: CognitiveStageKey) => {
    haptics.tap();
    recordStageCompletion(level.lang, level.id, stage);
    onStageCompleted?.(stage);
    setStage(next);
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore
    }
  };

  // --- Stage 2 Sentence Builder handlers ---
  const handlePickChip = (chipIndex: number) => {
    if (!currentDrill || drillCorrect) return;
    if (placedChipIndices.includes(chipIndex)) return;
    const pickedWord = shuffledChips[chipIndex];
    if (pickedWord) {
      speakTarget(pickedWord, 0.95);
    }
    const nextIndices = [...placedChipIndices, chipIndex];
    setPlacedChipIndices(nextIndices);

    const placedWords = nextIndices.map((i) => shuffledChips[i]);
    const slip = diagnoseArabicOrderSlip(
      placedWords,
      currentDrill.targetSentence,
      currentDrill.l1TrapPrefix,
      isArabic ? currentDrill.cognitiveCoachHintAr : currentDrill.cognitiveCoachHintEn
    );
    if (slip) {
      setCoachHint(slip);
      setTrayShakeKey((k) => k + 1);
      soundFX.playError();
      haptics.gentleNudge();
      return;
    }

    setCoachHint(null);
    const assembled = placedWords.join(' ').replace(/\s+([.,!?;:])/g, '$1');
    if (normalizeRecallText(assembled) === normalizeRecallText(currentDrill.targetSentence)) {
      setDrillCorrect(true);
      soundFX.playCorrect();
      haptics.success();
      triggerXpBurst(15);
      speakTarget(currentDrill.targetSentence);
    } else {
      haptics.tap();
      soundFX.playChipSelect();
    }
  };

  const handleUseBuilderHint = () => {
    if (!currentDrill || drillCorrect) return;
    haptics.gentleNudge();
    // 100% Unlimited Hints everywhere — zero hint token limit or cost
    setHintsUsed((h) => h + 1);
    const targetWords = currentDrill.targetSentence.split(/\s+/);
    const nextPos = placedChipIndices.length;
    if (nextPos >= targetWords.length) return;
    const neededWord = normalizeRecallText(targetWords[nextPos]);
    const availableIdx = shuffledChips.findIndex(
      (chip, idx) => !placedChipIndices.includes(idx) && normalizeRecallText(chip) === neededWord
    );
    if (availableIdx >= 0) {
      handlePickChip(availableIdx);
    }
  };

  // --- Stage 3 Dialogue handlers ---
  const currentTurn = level.stage3.turns[turnIdx];
  const currentTurnShuffled = shuffledDialogueByTurn[turnIdx];
  const currentTurnCorrectIdx = currentTurnShuffled?.correctIndex ?? (currentTurn?.correctOptionIndex ?? 0);
  const handleSelectDialogueOption = (optIdx: number) => {
    if (!currentTurn || currentTurn.speaker !== 'learner') return;
    setSelectedTurnOption(optIdx);
    if (optIdx === currentTurnCorrectIdx) {
      soundFX.playCorrect();
      haptics.success();
      triggerXpBurst(15);
      setTurnFeedback(currentTurn.coachNoteAr || (isArabic ? 'أحسنت! استجابة طبيعية ١٠٠٪.' : 'Great natural response!'));
      speakTarget(currentTurn.targetText);
    } else {
      soundFX.playError();
      haptics.gentleNudge();
      setHintsUsed((h) => h + 1);
      setTurnFeedback(
        isArabic
          ? 'لاحظ الترتيب العربي اللي تسلّل للجملة — جرّب الاختيار اللي يطابق القاعدة اللي اتعلمناها!'
          : 'Watch the word order trap — pick the option matching the mental model!'
      );
    }
  };

  // --- Stage 4 Boss Match + Recall handlers ---
  const resolveMatchAttempt = (targetId: string, arabicId: string) => {
    if (targetId === arabicId) {
      const nextMatched = [...matchedPairIds, targetId];
      setMatchedPairIds(nextMatched);
      setSelectedTargetPairId(null);
      setSelectedArabicPairId(null);
      setWrongPairId(null);
      soundFX.playCorrect();
      haptics.success();
      triggerXpBurst(10);
      if (nextMatched.length >= level.stage4.lightningPairs.length) {
        if (matchTimerRef.current !== null) window.clearTimeout(matchTimerRef.current);
        matchTimerRef.current = window.setTimeout(() => setBossStep('recall'), 420);
      }
    } else {
      setMatchMistakes((m) => m + 1);
      setSelectedTargetPairId(null);
      setSelectedArabicPairId(null);
      setWrongPairId(arabicId);
      soundFX.playError();
      haptics.gentleNudge();
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(() => setWrongPairId(null), 320);
    }
  };

  const handleMatchTargetTap = (pairId: string, targetText: string) => {
    if (matchedPairIds.includes(pairId)) return;
    haptics.tap();
    soundFX.playChipSelect();
    speakTarget(targetText, 0.95);
    if (selectedArabicPairId) {
      resolveMatchAttempt(pairId, selectedArabicPairId);
    } else {
      setSelectedTargetPairId((prev) => (prev === pairId ? null : pairId));
    }
  };

  const handleMatchArabicTap = (pairId: string) => {
    if (matchedPairIds.includes(pairId)) return;
    haptics.tap();
    if (selectedTargetPairId) {
      resolveMatchAttempt(selectedTargetPairId, pairId);
    } else {
      soundFX.playChipSelect();
      setSelectedArabicPairId((prev) => (prev === pairId ? null : pairId));
    }
  };

  const currentRecall = level.stage4.recallPrompts[recallIdx];
  const recallTilePool = useMemo(() => {
    if (!currentRecall) return [];
    const words = currentRecall.targetAnswer.split(/\s+/).filter(Boolean);
    return fisherYatesShuffle(words);
  }, [currentRecall]);

  const handlePickRecallTile = (tileIdx: number) => {
    if (isRecallCorrect || recallPlacedIndices.includes(tileIdx)) return;
    const word = recallTilePool[tileIdx];
    if (word) speakTarget(word, 0.95);
    haptics.tap();
    soundFX.playChipSelect();
    const next = [...recallPlacedIndices, tileIdx];
    setRecallPlacedIndices(next);
    setRecallInput(next.map((i) => recallTilePool[i]).join(' '));
    if (recallChecked !== 'idle') setRecallChecked('idle');
  };

  const handleRemoveRecallTile = (pos: number) => {
    if (isRecallCorrect) return;
    haptics.tap();
    const next = recallPlacedIndices.filter((_, i) => i !== pos);
    setRecallPlacedIndices(next);
    setRecallInput(next.map((i) => recallTilePool[i]).join(' '));
    if (recallChecked !== 'idle') setRecallChecked('idle');
  };

  const isRecallCorrect = recallChecked === 'canonical' || recallChecked === 'alternative';
  const handleCheckRecall = () => {
    if (!currentRecall || !recallInput.trim()) return;
    const grade = gradeActiveRecall(recallInput, currentRecall);

    if (grade.isCorrect) {
      setRecallChecked(grade.matchType === 'canonical' ? 'canonical' : 'alternative');
      soundFX.playCorrect();
      haptics.success();
      triggerXpBurst(20);
      speakTarget(currentRecall.targetAnswer);
    } else {
      setRecallChecked('wrong');
      setRecallMistakes((m) => m + 1);
      soundFX.playError();
      haptics.gentleNudge();
    }
  };

  const handleAdvanceRecallOrFinish = () => {
    haptics.tap();
    if (recallIdx + 1 < level.stage4.recallPrompts.length) {
      setRecallIdx((i) => i + 1);
      setRecallInput('');
      setRecallPlacedIndices([]);
      setRecallChecked('idle');
      setShowRecallHint(false);
      return;
    }

    const totalItems = Math.max(
      1,
      level.stage4.lightningPairs.length + level.stage4.recallPrompts.length
    );
    const totalMistakes = matchMistakes + recallMistakes;
    const accuracyPercent = Math.max(0, Math.min(100, Math.round(((totalItems - totalMistakes * 0.65) / totalItems) * 100)));

    const res = completeBossGate(level.lang, level.id, accuracyPercent, hintsUsed);
    setBossResult({
      starsEarned: res.starsEarned,
      passed: res.passed,
      accuracyPercent,
      xpEarned: res.xpEarned,
      coinsEarned: res.coinsEarned,
    });
    setBossStep('summary');

    if (res.passed) {
      haptics.celebrate();
      onLevelPassed?.({
        starsEarned: res.starsEarned,
        xpEarned: res.xpEarned,
        coinsEarned: res.coinsEarned,
      });
      try {
        void confetti({ particleCount: 70, spread: 68, origin: { y: 0.65 } });
      } catch {
        // Ignore in headless environments
      }
    } else {
      haptics.gentleNudge();
    }
  };

  const stageIndex = STAGE_ORDER.indexOf(stage);

  return (
    <div
      data-testid="cognitive-stage-runner"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="fixed inset-0 z-[130] overflow-y-auto overflow-x-clip flex flex-col pt-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Top Sticky Runner Bar */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md px-3 sm:px-5 py-3"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-2xl mx-auto space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label={isArabic ? 'إغلاق الدرس' : 'Close lesson'}
              className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <X size={20} />
            </button>

            <div className="min-w-0 flex-1 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-black" style={{ color: 'var(--accent)' }}>
                {!isArabic && (
                  <>
                    <span>{level.cefr}</span>
                    <span>·</span>
                  </>
                )}
                <span>
                  {isArabic
                    ? level.levelNumber === 1
                      ? 'المستوى ١ (البداية)'
                      : `المستوى ${level.levelNumber}`
                    : `Level ${level.levelNumber}`}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-black truncate" style={{ color: 'var(--ink)' }}>
                {isArabic ? level.titleAr : level.titleEn}
              </h1>
            </div>

            <div
              data-testid="unlimited-hints-badge"
              className="min-h-[40px] px-2.5 rounded-xl border flex items-center gap-1 text-xs font-black shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--border)', color: 'var(--gold)' }}
              aria-label={isArabic ? 'تلميحات غير محدودة مجاناً' : 'Unlimited free hints'}
              title={isArabic ? 'التلميحات مفتوحة بدون حدود مجاناً' : 'Unlimited free hints'}
            >
              <Lightbulb size={14} />
              <span>∞</span>
              <span className="hidden sm:inline text-[11px]">{isArabic ? 'تلميح مجاني' : 'Free Hints'}</span>
            </div>
          </div>

          {/* 4-Stage Stepper Pills — zero ellipsis clipping on 360px-390px mobile */}
          <div className="grid grid-cols-4 gap-1 sm:gap-1.5" data-testid="stage-stepper-pills">
            {STAGE_ORDER.map((sKey, idx) => {
              const meta = STAGE_META[sKey];
              const isCurrent = sKey === stage;
              const isPast = idx < stageIndex;
              return (
                <button
                  key={sKey}
                  type="button"
                  data-testid={`stage-tab-${sKey}`}
                  onClick={() => {
                    haptics.tap();
                    soundFX.playChipSelect();
                    setStage(sKey);
                  }}
                  className="min-h-[48px] px-1 sm:px-2 py-1.5 rounded-xl border text-[10.5px] sm:text-xs font-black leading-[1.2] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 text-center whitespace-normal break-words cursor-pointer tb-pressable"
                  style={
                    isCurrent
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : isPast
                        ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
                        : { backgroundColor: 'var(--surface)', color: 'var(--ink-muted)', borderColor: 'var(--border)' }
                  }
                >
                  <span className="shrink-0 opacity-85">{meta.num}.</span>
                  <span>{isArabic ? meta.ar : meta.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* =============================================================== */}
        {/* STAGE 1: MENTAL MODEL CONTRAST                                  */}
        {/* =============================================================== */}
        {stage === 'mental_model' && (
          <div key="mental_model" className="space-y-4 tb-tab-panel">
            <div className="tb-card-elevated rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--accent)' }}>
                  <Brain size={18} />
                  <span>{isArabic ? 'المرحلة ١ · سر التفكير' : 'Stage 1 · Mental Model Contrast'}</span>
                </div>
                <button
                  type="button"
                  data-testid="stage1-speak-explanation-btn"
                  onClick={() => {
                    haptics.tap();
                    speakExplanation();
                  }}
                  className="min-h-[48px] px-3.5 rounded-2xl border font-black text-xs inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  <Volume2 size={16} />
                  <span>{isArabic ? '🔊 اسمع الشرح والأمثلة' : '🔊 Hear Explanation'}</span>
                </button>
              </div>
              <h2 className="text-lg sm:text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                {isArabic ? level.stage1.titleAr : level.stage1.titleEn}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? level.stage1.explanationAr : level.stage1.explanationEn}
              </p>

              {isArabic && stage1InlineExamples.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <span className="text-[11px] font-black block" style={{ color: 'var(--gold)' }}>
                    {isArabic ? 'اضغط على أي كلمة عشان تسمع نطقها:' : 'Tap any example to hear it:'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {stage1InlineExamples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        onClick={() => {
                          haptics.tap();
                          speakTarget(ex.word, 0.9);
                        }}
                        className="min-h-[48px] px-3 py-1.5 rounded-2xl border flex items-center gap-2 cursor-pointer tb-pressable"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                      >
                        <Volume2 size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
                        <span dir="ltr" className="text-sm font-black" style={{ unicodeBidi: 'isolate' }}>
                          {ex.word}
                        </span>
                        <span className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                          ({ex.phoneticAr})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {level.stage1.contrastCards.map((card) => (
                <div key={card.id} className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black px-2.5 py-1 rounded-full" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}>
                      {isArabic ? 'الفكرة بالعربي:' : 'Arabic Thought:'} {card.arabicThought}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 space-y-1">
                      <span className="text-[11px] font-black text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                        <X size={13} className="shrink-0" aria-hidden="true" />
                        <span>{isArabic ? 'فخ الترجمة الحرفية' : 'Literal Trap'}</span>
                      </span>
                      <p dir="ltr" className="text-sm font-bold line-through opacity-85" style={{ color: 'var(--ink)' }}>
                        {card.literalTrap}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl border space-y-1" style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}>
                      <span className="text-[11px] font-black block" style={{ color: 'var(--accent)' }}>
                        ✓ {isArabic ? 'التفكير الطبيعي' : 'Native Pattern'}
                      </span>
                      <p dir="ltr" className="text-sm sm:text-base font-black" style={{ color: 'var(--ink)' }}>
                        {card.nativeTarget}
                      </p>
                      {isArabic && level.lang === 'en' && (
                        <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                          ({getPhrasePhoneticAr(card.nativeTarget)})
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    💡 {isArabic ? card.noteAr : card.noteEn}
                  </p>

                  <DualSpeedAudio text={card.nativeTarget} targetLang={level.lang} isArabic={isArabic} />
                </div>
              ))}
            </div>

            <button
              type="button"
              data-testid="stage1-inline-next-btn"
              onClick={() => advanceToStage('micro_pattern')}
              className="w-full min-h-[56px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald shadow-lg"
            >
              <span>{isArabic ? 'التالي: البطاقات ←' : 'Next: Flashcards →'}</span>
            </button>
          </div>
        )}

        {/* =============================================================== */}
        {/* STAGE 2: MICRO-PATTERN DRILL (3D FLASHCARDS + SENTENCE BUILDER) */}
        {/* =============================================================== */}
        {stage === 'micro_pattern' && (
          <div key="micro_pattern" className="space-y-4 tb-tab-panel">
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  soundFX.playChipSelect();
                  setDrillMode('cards');
                }}
                className="min-h-[48px] rounded-xl text-xs sm:text-sm font-black cursor-pointer tb-pressable"
                style={
                  drillMode === 'cards'
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                {isArabic ? `١. البطاقات (${cardIdx + 1}/${level.stage2.flashcards.length})` : `1. Flashcards (${cardIdx + 1}/${level.stage2.flashcards.length})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  soundFX.playChipSelect();
                  setDrillMode('builder');
                }}
                className="min-h-[48px] rounded-xl text-xs sm:text-sm font-black cursor-pointer tb-pressable"
                style={
                  drillMode === 'builder'
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                {isArabic ? `٢. بناء النمط (${drillIdx + 1}/${level.stage2.sentenceDrills.length})` : `2. Pattern Builder (${drillIdx + 1}/${level.stage2.sentenceDrills.length})`}
              </button>
            </div>

            {drillMode === 'cards' && level.stage2.flashcards[cardIdx] && (() => {
              const card = level.stage2.flashcards[cardIdx];
              return (
                <div className="space-y-4 tb-tab-panel" key={card.id}>
                  <div
                    className="tb-flip-scene"
                    onTouchStart={(e) => {
                      touchStartXRef.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartXRef.current === null) return;
                      const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                      const delta = endX - touchStartXRef.current;
                      touchStartXRef.current = null;
                      if (Math.abs(delta) < 48) return;
                      const goNext = isArabic ? delta > 0 : delta < 0;
                      if (goNext) {
                        setCardFlipped(false);
                        if (cardIdx + 1 < level.stage2.flashcards.length) {
                          setCardIdx((i) => i + 1);
                        } else {
                          setDrillMode('builder');
                        }
                      } else if (cardIdx > 0) {
                        setCardFlipped(false);
                        setCardIdx((i) => Math.max(0, i - 1));
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-pressed={cardFlipped}
                      data-flipped={cardFlipped ? 'true' : 'false'}
                      onClick={() => {
                        haptics.tap();
                        soundFX.playChipSelect();
                        setCardFlipped((f) => !f);
                        if (!cardFlipped) speakTarget(card.frontTarget);
                      }}
                      className="tb-flip-card w-full cursor-pointer text-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                    >
                      {/* Front face */}
                      <div
                        className="tb-flip-face min-h-[240px] rounded-3xl border-2 p-6 flex flex-col items-center justify-center gap-3 tb-card-elevated"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <span className="text-[11px] font-black px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                          {isArabic ? 'اضغط لقلب البطاقة' : 'Tap to flip card'}
                        </span>
                        <div dir="ltr" className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--ink)', unicodeBidi: 'isolate' }}>
                          {card.frontTarget}
                        </div>
                        {card.frontPhonetic && (
                          <div className="text-sm font-bold" style={{ color: 'var(--gold)' }}>
                            ({card.frontPhonetic})
                          </div>
                        )}
                      </div>

                      {/* Back face */}
                      <div
                        className="tb-flip-face tb-flip-face-back min-h-[240px] rounded-3xl border-2 p-6 flex flex-col items-center justify-center gap-2.5 tb-card-elevated"
                        style={{ borderColor: 'var(--accent)' }}
                      >
                        <span className="text-[11px] font-black px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                          {isArabic ? 'المعنى والمثال' : 'Meaning & Example'}
                        </span>
                        <div dir="ltr" className="text-lg font-black opacity-85" style={{ color: 'var(--ink)', unicodeBidi: 'isolate' }}>
                          {card.frontTarget}
                        </div>
                        <p className="text-xl font-black" style={{ color: 'var(--accent)' }}>
                          {isArabic ? card.backAr : card.backEn}
                        </p>
                        <div className="space-y-1 pt-2 border-t w-full" style={{ borderColor: 'var(--border)' }}>
                          <p dir="ltr" className="text-sm font-bold" style={{ color: 'var(--ink)', unicodeBidi: 'isolate' }}>
                            “{card.exampleTarget}”
                          </p>
                          <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                            {card.exampleAr}
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>

                  <DualSpeedAudio text={card.exampleTarget} targetLang={level.lang} isArabic={isArabic} />

                  {/* Explicit inline flashcard navigation so learners always see Prev / Next */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      data-testid="flashcard-prev-btn"
                      disabled={cardIdx === 0}
                      onClick={() => {
                        haptics.tap();
                        setCardIdx((i) => Math.max(0, i - 1));
                        setCardFlipped(false);
                      }}
                      className="min-h-[54px] px-4 rounded-2xl border font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer tb-tactile-btn disabled:opacity-40"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      <span>{isArabic ? '→ السابقة' : '← Previous'}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="flashcard-next-btn"
                      onClick={() => {
                        haptics.tap();
                        setCardFlipped(false);
                        if (cardIdx + 1 < level.stage2.flashcards.length) {
                          setCardIdx((i) => i + 1);
                        } else {
                          setDrillMode('builder');
                        }
                      }}
                      className="min-h-[54px] px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer tb-tactile-btn tb-btn-emerald"
                    >
                      <span>
                        {cardIdx + 1 < level.stage2.flashcards.length
                          ? isArabic
                            ? 'البطاقة التالية ←'
                            : 'Next Card →'
                          : isArabic
                            ? 'بناء الجملة ←'
                            : 'Build Pattern →'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {drillMode === 'builder' && currentDrill && (
              <div key={currentDrill.id} className="tb-card-elevated tb-tab-panel rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                    {isArabic ? 'رتّب الكلمات بالنمط الصحيح (اضغط لسماع الكلمة)' : 'Build the Native Pattern'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isArabic && level.lang === 'en' && (
                      <button
                        type="button"
                        data-testid="toggle-arabic-phonetics-btn"
                        onClick={() => {
                          haptics.tap();
                          setShowArabicPhonetics((v) => !v);
                        }}
                        className="min-h-[48px] px-3 rounded-xl border text-[11px] font-black cursor-pointer tb-pressable"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                      >
                        {showArabicPhonetics ? 'إخفاء النطق العربي' : 'إظهار النطق العربي'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleUseBuilderHint}
                      disabled={drillCorrect}
                      className="min-h-[48px] px-3.5 rounded-xl border text-xs font-black flex items-center gap-1 cursor-pointer tb-pressable disabled:opacity-40"
                      style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
                    >
                      <Lightbulb size={14} />
                      <span>{isArabic ? 'تلميح' : 'Hint'}</span>
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? currentDrill.promptAr : currentDrill.promptEn}
                </h3>

                {/* Drop tray */}
                <div
                  key={`tray-${trayShakeKey}`}
                  dir="ltr"
                  className={`min-h-[76px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 ${trayShakeKey > 0 && coachHint ? 'tb-boss-hit' : ''}`}
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: drillCorrect ? 'var(--accent)' : coachHint ? '#F43F5E' : 'var(--border)',
                  }}
                >
                  {placedChipIndices.length === 0 && (
                    <span dir={isArabic ? 'rtl' : 'ltr'} className="text-xs font-semibold opacity-70" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? 'اضغط على الكلمات بالأسفل بالترتيب الصحيح...' : 'Tap words below in order...'}
                    </span>
                  )}
                  {placedChipIndices.map((chipIdx, pos) => (
                    <button
                      key={`${chipIdx}-${pos}`}
                      type="button"
                      disabled={drillCorrect}
                      onClick={() => {
                        haptics.tap();
                        soundFX.playChipSelect();
                        setPlacedChipIndices((prev) => prev.filter((_, i) => i !== pos));
                        setCoachHint(null);
                      }}
                      className="min-h-[48px] px-3.5 py-2 rounded-xl border font-bold text-sm cursor-pointer tb-word-tile tb-tile-snap"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                    >
                      {shuffledChips[chipIdx]}
                    </button>
                  ))}
                </div>

                {/* Cognitive Coach Instant Hint */}
                {coachHint && (
                  <div
                    role="status"
                    className="p-3.5 rounded-2xl border border-rose-500/45 bg-rose-500/12 flex items-start gap-2.5 text-start tb-tab-panel"
                  >
                    <Sparkles size={18} className="text-rose-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs font-bold" style={{ color: 'var(--ink)' }}>
                      <span className="text-rose-400 block font-black">
                        {isArabic ? 'تنبيه المدرب المعرفي:' : 'Cognitive Coach:'}
                      </span>
                      <p>{coachHint}</p>
                    </div>
                  </div>
                )}

                {drillCorrect && (
                  <div
                    className="p-3.5 rounded-2xl border flex items-center justify-between gap-2 tb-tab-panel"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                  >
                    <div className="flex items-center gap-2 font-black text-sm">
                      <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
                      <span>{isArabic ? 'ممتاز! تركيب سليم ١٠٠٪' : 'Spot-on native order!'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakTarget(currentDrill.targetSentence)}
                      className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                      aria-label={isArabic ? 'اسمع' : 'Listen'}
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                )}

                {/* Word chips pool — used slots stay in place as quiet ghosts for zero layout shift */}
                <div dir="ltr" className="flex flex-wrap gap-2 justify-center pt-1">
                  {shuffledChips.map((word, idx) => {
                    const used = placedChipIndices.includes(idx);
                    const phoneticAr = isArabic && showArabicPhonetics && level.lang === 'en' ? getWordPhoneticAr(word) : '';
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={used || drillCorrect}
                        onClick={() => handlePickChip(idx)}
                        className={`min-h-[54px] px-4 py-2 rounded-2xl border font-bold text-sm flex flex-col items-center justify-center leading-tight tb-word-tile ${
                          used ? 'opacity-25 pointer-events-none' : 'cursor-pointer tb-tactile-btn'
                        }`}
                        style={{
                          backgroundColor: 'var(--surface-2)',
                          borderColor: 'var(--border)',
                          borderStyle: used ? 'dashed' : 'solid',
                          color: used ? 'transparent' : 'var(--ink)',
                        }}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Volume2 size={12} className="opacity-65 shrink-0" style={{ color: used ? 'transparent' : 'var(--accent)' }} />
                          <span>{word}</span>
                        </span>
                        {phoneticAr && (
                          <span dir="rtl" className="text-[11px] font-bold mt-0.5" style={{ color: used ? 'transparent' : 'var(--gold)' }}>
                            {phoneticAr}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* STAGE 3: LIVING CONTEXT MINI-DIALOGUE                           */}
        {/* =============================================================== */}
        {stage === 'living_context' && (
          <div key="living_context" className="space-y-4 tb-tab-panel">
            <div className="tb-card-elevated rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--fever)' }}>
                <MessageCircle size={17} />
                <span>{isArabic ? 'المرحلة ٣ · السياق والواقع' : 'Stage 3 · Living Context'}</span>
              </div>
              <h2 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? level.stage3.sceneTitleAr : level.stage3.sceneTitleEn}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? level.stage3.sceneSettingAr : level.stage3.sceneSettingEn}
              </p>
            </div>

            <div className="space-y-3">
              {level.stage3.turns.slice(0, turnIdx + 1).map((turn, idx) => {
                const isCurrentLearnerTurn = idx === turnIdx && turn.speaker === 'learner';
                return (
                  <div
                    key={turn.id}
                    className="tb-card-elevated rounded-3xl p-4 space-y-3"
                    style={{
                      borderColor: turn.speaker === 'learner' ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--gold)' }}>
                        {isArabic ? turn.speakerNameAr : turn.speakerNameEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tap();
                          speakTarget(turn.targetText);
                        }}
                        className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer tb-pressable"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                        aria-label={isArabic ? 'استمع' : 'Listen'}
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>

                    {!isCurrentLearnerTurn || selectedTurnOption === (shuffledDialogueByTurn[idx]?.correctIndex ?? (turn.correctOptionIndex ?? 0)) ? (
                      <>
                        <p dir="ltr" className="text-base font-black" style={{ color: 'var(--ink)' }}>
                          {turn.targetText}
                        </p>
                        {isArabic && level.lang === 'en' && (
                          <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                            ({getPhrasePhoneticAr(turn.targetText)})
                          </p>
                        )}
                        <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                          {turn.arabicMeaning}
                        </p>
                      </>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold flex-1" style={{ color: 'var(--ink)' }}>
                            {isArabic ? `اختر الرد الصحيح للتعبير عن: «${turn.arabicMeaning}»` : `Choose the natural response for: "${turn.arabicMeaning}"`}
                          </p>
                          <button
                            type="button"
                            data-testid="dialogue-inline-hint-btn"
                            onClick={() => {
                              haptics.tap();
                              if (!showTurnHint) setHintsUsed((h) => h + 1);
                              setShowTurnHint((v) => !v);
                            }}
                            className="min-h-[40px] px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer active:scale-[0.97] transition-transform duration-150 ease-out"
                            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
                          >
                            <Lightbulb size={14} />
                            <span>{isArabic ? 'تلميح' : 'Hint'}</span>
                          </button>
                        </div>
                        {showTurnHint && (
                          <p className="text-xs font-bold px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--ink)' }}>
                            💡 {isArabic
                              ? (turn.coachNoteAr || `فكّر في المعنى الطبيعي لـ «${turn.arabicMeaning}»`)
                              : `Pick the natural reply for "${turn.arabicMeaning}"`}
                          </p>
                        )}
                        {(shuffledDialogueByTurn[idx]?.options ?? turn.options ?? []).map((opt, optIdx) => {
                          const picked = selectedTurnOption === optIdx;
                          const isRight = optIdx === (shuffledDialogueByTurn[idx]?.correctIndex ?? (turn.correctOptionIndex ?? 0));
                          return (
                            <button
                              key={opt}
                              type="button"
                              dir="ltr"
                              onClick={() => handleSelectDialogueOption(optIdx)}
                              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-left text-sm font-bold cursor-pointer tb-tactile-btn"
                              style={
                                picked
                                  ? isRight
                                    ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                                    : { backgroundColor: 'rgba(244, 63, 94, 0.14)', borderColor: '#F43F5E', color: 'var(--ink)' }
                                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
                              }
                            >
                              {opt}
                            </button>
                          );
                        })}
                        {turnFeedback && (
                          <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                            {turnFeedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* STAGE 4: BOSS RECALL & STAR GRADING                             */}
        {/* =============================================================== */}
        {stage === 'boss_recall' && (
          <div key="boss_recall" className="space-y-4 tb-tab-panel">
            {bossStep === 'match' && (
              <div
                data-testid="stage4a-match-board"
                className="rounded-3xl border-2 p-4 sm:p-5 space-y-4 shadow-md"
                style={{
                  backgroundColor: '#FFFDF8',
                  borderColor: '#E5DEC9',
                  color: '#1C1917',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C2572A' }}>
                    <Zap size={17} />
                    <span>{isArabic ? 'المرحلة ٤أ · التوصيل السريع' : 'Stage 4A · Lightning Match'}</span>
                  </div>
                  <span
                    className="text-xs font-black tabular-nums px-2.5 py-1 rounded-full border"
                    style={{ backgroundColor: '#F7F3EA', borderColor: '#E5DEC9', color: '#C2572A' }}
                  >
                    {matchedPairIds.length}/{level.stage4.lightningPairs.length}
                  </span>
                </div>

                <p className="text-xs font-bold leading-relaxed" style={{ color: '#57534E' }}>
                  {isArabic ? 'اختر العبارة ثم اختر معناها بالعربي بأسرع وقت بدون أخطاء لتحصد ٣ نجوم ⭐' : 'Tap each target phrase then match its Arabic meaning for 3 Stars ⭐'}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2.5" data-testid="stage4a-target-column">
                    {shuffledTargetPairs.map((pair) => {
                      const done = matchedPairIds.includes(pair.id);
                      const selected = selectedTargetPairId === pair.id;
                      const phoneticAr = isArabic && level.lang === 'en' ? getPhrasePhoneticAr(pair.target) : '';
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          dir="ltr"
                          data-pair-id={pair.id}
                          disabled={done}
                          onClick={() => handleMatchTargetTap(pair.id, pair.target)}
                          className="w-full min-h-[60px] px-3 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-black cursor-pointer transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] flex flex-col items-center justify-center gap-0.5"
                          style={
                            done
                              ? {
                                  backgroundColor: '#ECFDF5',
                                  color: '#2F6F4E',
                                  borderColor: '#2F6F4E',
                                  opacity: 0.78,
                                }
                              : selected
                                ? {
                                    backgroundColor: '#C2572A',
                                    color: '#FFFDF8',
                                    borderColor: '#9E421B',
                                    boxShadow: '0 4px 12px -2px rgba(194, 87, 42, 0.35)',
                                  }
                                : {
                                    backgroundColor: '#F7F3EA',
                                    color: '#1C1917',
                                    borderColor: '#D8CEB8',
                                  }
                          }
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {done ? (
                              <CheckCircle2 size={14} className="shrink-0" style={{ color: '#2F6F4E' }} />
                            ) : (
                              <Volume2 size={14} className="shrink-0 opacity-85" />
                            )}
                            <span>{pair.target}</span>
                          </span>
                          {phoneticAr && (
                            <span
                              dir="rtl"
                              className="text-[11px] font-bold"
                              style={{ color: done ? '#2F6F4E' : selected ? '#FFFDF8' : '#9A3412' }}
                            >
                              ({phoneticAr})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5" data-testid="stage4a-arabic-column">
                    {shuffledArabicPairs.map((pair) => {
                      const done = matchedPairIds.includes(pair.id);
                      const selected = selectedArabicPairId === pair.id;
                      const isWrong = wrongPairId === pair.id;
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          dir="rtl"
                          data-pair-id={pair.id}
                          disabled={done}
                          onClick={() => handleMatchArabicTap(pair.id)}
                          className={`w-full min-h-[60px] px-3 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-black cursor-pointer transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] flex items-center justify-center gap-1.5 ${
                            isWrong ? 'tb-boss-hit' : ''
                          }`}
                          style={
                            done
                              ? {
                                  backgroundColor: '#ECFDF5',
                                  color: '#2F6F4E',
                                  borderColor: '#2F6F4E',
                                  opacity: 0.78,
                                }
                              : isWrong
                                ? {
                                    backgroundColor: '#FEF2F2',
                                    color: '#991B1B',
                                    borderColor: '#DC2626',
                                  }
                                : selected
                                  ? {
                                      backgroundColor: '#C2572A',
                                      color: '#FFFDF8',
                                      borderColor: '#9E421B',
                                      boxShadow: '0 4px 12px -2px rgba(194, 87, 42, 0.35)',
                                    }
                                  : {
                                      backgroundColor: '#EFE9DC',
                                      color: '#1C1917',
                                      borderColor: '#D8CEB8',
                                    }
                          }
                        >
                          {done && <CheckCircle2 size={14} className="shrink-0" style={{ color: '#2F6F4E' }} />}
                          <span>{pair.arabic}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {bossStep === 'recall' && currentRecall && (
              <div className="tb-card-elevated tb-tab-panel rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                    {isArabic
                      ? `المرحلة ٤ب · كوّن الجملة بنفسك (${recallIdx + 1}/${level.stage4.recallPrompts.length})`
                      : `Stage 4B · Build the Sentence (${recallIdx + 1}/${level.stage4.recallPrompts.length})`}
                  </span>
                  <button
                    type="button"
                    data-testid="recall-hint-btn"
                    onClick={() => {
                      haptics.tap();
                      if (!showRecallHint) {
                        setHintsUsed((h) => h + 1);
                      }
                      setShowRecallHint(true);
                    }}
                    className="min-h-[48px] px-3.5 rounded-xl border text-xs font-black flex items-center gap-1 cursor-pointer tb-pressable"
                    style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
                  >
                    <Lightbulb size={14} />
                    <span>{isArabic ? 'تلميح مجاني' : 'Free Hint'}</span>
                  </button>
                </div>

                <h3 className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? currentRecall.promptAr : currentRecall.promptEn}
                </h3>

                {showRecallHint && (
                  <p className="text-xs font-bold px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}>
                    💡 {isArabic ? currentRecall.hintAr : currentRecall.hintEn}
                  </p>
                )}

                {!recallUseKeyboard ? (
                  <div className="space-y-3" data-testid="recall-tile-builder">
                    {/* Assembled tray */}
                    <div
                      dir="ltr"
                      className="min-h-[68px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: isRecallCorrect ? 'var(--accent)' : recallChecked === 'wrong' ? '#F43F5E' : 'var(--border)',
                      }}
                    >
                      {recallPlacedIndices.length === 0 ? (
                        <span dir={isArabic ? 'rtl' : 'ltr'} className="text-xs font-semibold opacity-70" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? 'اضغط على الكلمات تحت بالترتيب لتكوين الجملة...' : 'Tap words below in order...'}
                        </span>
                      ) : (
                        recallPlacedIndices.map((tileIdx, pos) => (
                          <button
                            key={`${tileIdx}-${pos}`}
                            type="button"
                            disabled={isRecallCorrect}
                            onClick={() => handleRemoveRecallTile(pos)}
                            className="min-h-[48px] px-3.5 py-2 rounded-xl border font-bold text-sm cursor-pointer tb-word-tile"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                          >
                            {recallTilePool[tileIdx]}
                          </button>
                        ))
                      )}
                    </div>

                    {/* Word tile pool */}
                    <div dir="ltr" className="flex flex-wrap gap-2 justify-center">
                      {recallTilePool.map((word, idx) => {
                        const used = recallPlacedIndices.includes(idx);
                        const phoneticAr = isArabic && showArabicPhonetics && level.lang === 'en' ? getWordPhoneticAr(word) : '';
                        return (
                          <button
                            key={`${word}-${idx}`}
                            type="button"
                            disabled={used || isRecallCorrect}
                            onClick={() => handlePickRecallTile(idx)}
                            className={`min-h-[54px] px-4 py-2 rounded-2xl border font-bold text-sm flex flex-col items-center justify-center leading-tight ${
                              used ? 'opacity-25 pointer-events-none' : 'cursor-pointer tb-tactile-btn'
                            }`}
                            style={{
                              backgroundColor: 'var(--surface-2)',
                              borderColor: 'var(--border)',
                              color: used ? 'transparent' : 'var(--ink)',
                            }}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Volume2 size={12} className="opacity-65 shrink-0" style={{ color: used ? 'transparent' : 'var(--accent)' }} />
                              <span>{word}</span>
                            </span>
                            {phoneticAr && (
                              <span dir="rtl" className="text-[11px] font-bold mt-0.5" style={{ color: used ? 'transparent' : 'var(--gold)' }}>
                                {phoneticAr}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        data-testid="toggle-recall-keyboard-btn"
                        onClick={() => {
                          haptics.tap();
                          setRecallUseKeyboard(true);
                        }}
                        className="min-h-[48px] px-4 rounded-xl border text-xs font-bold cursor-pointer tb-pressable"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                      >
                        {isArabic ? '⌨️ أو اكتب بالكيبورد لو حابب' : '⌨️ Or type with keyboard'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="active-recall-input"
                      value={recallInput}
                      onChange={(e) => {
                        setRecallInput(e.target.value);
                        if (recallChecked !== 'idle') setRecallChecked('idle');
                      }}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        e.preventDefault();
                        if (isRecallCorrect) {
                          handleAdvanceRecallOrFinish();
                        } else if (recallInput.trim()) {
                          handleCheckRecall();
                        }
                      }}
                      placeholder={isArabic ? 'رتّب أو اكتب الجملة بالإنجليزي...' : 'Type your answer...'}
                      className="w-full min-h-[54px] px-4 rounded-2xl border text-base font-bold outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: isRecallCorrect ? 'var(--accent)' : recallChecked === 'wrong' ? '#F43F5E' : 'var(--border)',
                        color: 'var(--ink)',
                      }}
                    />
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tap();
                          setRecallUseKeyboard(false);
                          setRecallPlacedIndices([]);
                          setRecallInput('');
                          setRecallChecked('idle');
                        }}
                        className="min-h-[48px] px-4 rounded-xl border text-xs font-bold cursor-pointer tb-pressable"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                      >
                        {isArabic ? '🧩 رجوع لترتيب الكلمات بالضغط' : '🧩 Switch to word tiles'}
                      </button>
                    </div>
                  </div>
                )}

                {recallChecked === 'wrong' && (
                  <div
                    data-testid="active-recall-feedback-wrong"
                    className="p-3 rounded-2xl border border-rose-500/40 bg-rose-500/12 text-xs font-bold space-y-1"
                  >
                    <span className="text-rose-400 block">
                      {isArabic ? 'قريبة جداً! راجع الإجابة النموذجية وجرّب تكتبها بإيدك:' : 'Almost! Check the model answer and try again:'}
                    </span>
                    <span dir="ltr" className="block font-black" style={{ color: 'var(--ink)' }}>
                      {currentRecall.targetAnswer}
                    </span>
                  </div>
                )}

                {recallChecked === 'canonical' && (
                  <div
                    data-testid="active-recall-feedback-correct"
                    className="p-3 rounded-2xl border flex items-center gap-2 text-xs font-black"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                  >
                    <CheckCircle2 size={18} className="shrink-0" />
                    <span>{isArabic ? 'ممتاز! إجابة متقنة.' : 'Accurate recall!'}</span>
                  </div>
                )}

                {recallChecked === 'alternative' && (
                  <div
                    data-testid="active-recall-feedback-alternative"
                    className="p-3 rounded-2xl border flex items-start gap-2 text-xs font-black leading-relaxed"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                  >
                    <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                    <span>
                      {isArabic ? (
                        <>
                          إجابة صحيحة وممتازة! (والإجابة النموذجية في الدرس:{' '}
                          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                            {currentRecall.targetAnswer}
                          </span>
                          )
                        </>
                      ) : (
                        <>
                          Great valid answer! (Lesson model answer:{' '}
                          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                            {currentRecall.targetAnswer}
                          </span>
                          )
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}

            {bossStep === 'summary' && bossResult && (
              <div className="relative tb-card-elevated tb-celebrate-pop rounded-3xl p-6 text-center space-y-5 overflow-hidden">
                {bossResult.passed && (
                  <span
                    aria-hidden="true"
                    className="tb-celebrate-ring pointer-events-none absolute inset-4 rounded-3xl border-2"
                    style={{ borderColor: 'var(--gold)' }}
                  />
                )}
                <div className="flex justify-center">
                  <AmrGuide
                    mood={bossResult.passed ? (bossResult.starsEarned >= 3 ? 'celebrate' : 'proud') : 'encourage'}
                    isArabic={isArabic}
                    size={104}
                  />
                </div>
                <div className="relative flex items-center justify-center gap-2 py-2">
                  {[1, 2, 3].map((slot) => {
                    const earned = bossResult.starsEarned >= slot;
                    return (
                      <div
                        key={slot}
                        className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center tb-star-pop ${
                          slot === 2 ? '-translate-y-2' : ''
                        }`}
                        style={{
                          animationDelay: `${slot * 110}ms`,
                          backgroundColor: earned ? 'var(--gold-soft)' : 'var(--surface-2)',
                          borderColor: earned ? 'var(--gold)' : 'var(--border)',
                        }}
                      >
                        <Star
                          size={28}
                          fill={earned ? 'var(--gold)' : 'transparent'}
                          style={{ color: earned ? 'var(--gold)' : 'var(--ink-muted)' }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <h2 className="text-2xl font-black" style={{ color: 'var(--ink)' }}>
                    {bossResult.passed
                      ? (isArabic ? `عاش! أتقنت المستوى ${level.levelNumber}` : `Level ${level.levelNumber} Mastered!`)
                      : (isArabic ? 'قريبة جداً — أعد التحدي لفتح المستوى التالي' : 'Almost there — retry to unlock next level')}
                  </h2>
                  <p className="text-sm font-bold" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? `الدقة: ${bossResult.accuracyPercent}% · التلميحات المستخدمة: ${hintsUsed}`
                      : `Accuracy: ${bossResult.accuracyPercent}% · Hints used: ${hintsUsed}`}
                  </p>
                </div>

                {bossResult.passed && (
                  <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                    <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                      <span className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>XP</span>
                      <span className="text-lg font-black tabular-nums" style={{ color: 'var(--fever)' }}>+{bossResult.xpEarned}</span>
                    </div>
                    <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                      <span className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'العملات' : 'Coins'}</span>
                      <span className="text-lg font-black tabular-nums" style={{ color: 'var(--gold)' }}>+{bossResult.coinsEarned} 🪙</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Sticky Bottom Thumb-Zone Action Bar (6.7" Android Ergonomics + Safe Area) */}
      <footer
        data-testid="stage-thumb-bar"
        className="sticky bottom-0 z-30 border-t backdrop-blur-md px-4 pt-3"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="relative max-w-2xl mx-auto">
          {/* Instant Floating +XP Micro-Pill */}
          {xpBurst && (
            <div
              key={xpBurst.id}
              data-testid="floating-xp-pill"
              aria-live="polite"
              className="tb-xp-float absolute -top-9 left-1/2 z-40 px-3.5 py-1 rounded-full text-xs font-black shadow-lg border flex items-center gap-1 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
                borderColor: 'var(--gold)',
              }}
            >
              <Sparkles size={13} />
              <span dir="ltr">+{xpBurst.amount} XP</span>
            </div>
          )}

          {stage === 'mental_model' && (
            <div className="flex items-center gap-2">
              {level.stage1.contrastCards[0] && (
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    speakTarget(level.stage1.contrastCards[0].nativeTarget);
                  }}
                  aria-label={isArabic ? 'اسمع' : 'Listen'}
                  className="min-h-[54px] px-4 rounded-2xl border font-black text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer tb-tactile-btn shrink-0"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                >
                  <Volume2 size={18} />
                  <span>{isArabic ? 'اسمع' : 'Listen'}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="stage1-next-btn"
                onClick={() => advanceToStage('micro_pattern')}
                className="flex-1 min-h-[54px] px-5 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                <span>{isArabic ? 'فهمت الفكرة — التالي' : 'Got It — Next'}</span>
                {isArabic ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
              </button>
            </div>
          )}

          {stage === 'micro_pattern' && drillMode === 'cards' && level.stage2.flashcards[cardIdx] && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={cardIdx === 0}
                onClick={() => {
                  haptics.tap();
                  setCardIdx((i) => Math.max(0, i - 1));
                  setCardFlipped(false);
                }}
                className="min-h-[54px] px-3.5 rounded-2xl border font-bold text-sm cursor-pointer tb-tactile-btn disabled:opacity-40 shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? 'السابق' : 'Prev'}
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  speakTarget(level.stage2.flashcards[cardIdx].frontTarget);
                }}
                aria-label={isArabic ? 'اسمع' : 'Listen'}
                className="min-h-[54px] min-w-[54px] px-3 rounded-2xl border inline-flex items-center justify-center gap-1 font-black text-xs cursor-pointer tb-tactile-btn shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
              >
                <Volume2 size={18} />
                <span className="hidden sm:inline">{isArabic ? 'اسمع' : 'Listen'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setCardFlipped(false);
                  if (cardIdx + 1 < level.stage2.flashcards.length) {
                    setCardIdx((i) => i + 1);
                  } else {
                    setDrillMode('builder');
                  }
                }}
                className="flex-1 min-h-[54px] px-4 rounded-2xl font-black text-sm sm:text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                {cardIdx + 1 < level.stage2.flashcards.length
                  ? (isArabic ? 'البطاقة التالية' : 'Next Card')
                  : (isArabic ? 'بناء النمط ←' : 'Pattern Builder →')}
              </button>
            </div>
          )}

          {stage === 'micro_pattern' && drillMode === 'builder' && currentDrill && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setPlacedChipIndices([]);
                  setCoachHint(null);
                }}
                disabled={drillCorrect || placedChipIndices.length === 0}
                className="min-h-[54px] px-4 rounded-2xl border flex items-center gap-1.5 text-sm font-bold cursor-pointer tb-tactile-btn disabled:opacity-40 shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <RotateCcw size={16} />
                <span>{isArabic ? 'مسح' : 'Clear'}</span>
              </button>

              <button
                type="button"
                disabled={!drillCorrect}
                onClick={() => {
                  haptics.tap();
                  if (drillIdx + 1 < level.stage2.sentenceDrills.length) {
                    setDrillIdx((i) => i + 1);
                    setPlacedChipIndices([]);
                    setCoachHint(null);
                    setDrillCorrect(false);
                  } else {
                    advanceToStage('living_context');
                  }
                }}
                className="flex-1 min-h-[54px] px-5 rounded-2xl font-black text-sm sm:text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                {drillIdx + 1 < level.stage2.sentenceDrills.length
                  ? (isArabic ? 'التالي' : 'Next Sentence')
                  : (isArabic ? 'السياق الحي ←' : 'Living Context →')}
              </button>
            </div>
          )}

          {stage === 'living_context' && (
            <div className="flex items-center gap-2">
              {currentTurn && (
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    speakTarget(currentTurn.targetText);
                  }}
                  aria-label={isArabic ? 'اسمع' : 'Listen'}
                  className="min-h-[54px] px-4 rounded-2xl border font-black text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer tb-tactile-btn shrink-0"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                >
                  <Volume2 size={18} />
                  <span>{isArabic ? 'اسمع' : 'Listen'}</span>
                </button>
              )}
              <button
                type="button"
                disabled={
                  currentTurn?.speaker === 'learner' &&
                  selectedTurnOption !== currentTurnCorrectIdx
                }
                onClick={() => {
                  haptics.tap();
                  if (turnIdx + 1 < level.stage3.turns.length) {
                    setTurnIdx((i) => i + 1);
                    setSelectedTurnOption(null);
                    setTurnFeedback(null);
                    setShowTurnHint(false);
                  } else {
                    advanceToStage('boss_recall');
                  }
                }}
                className="flex-1 min-h-[54px] px-5 rounded-2xl font-black text-sm sm:text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                {turnIdx + 1 < level.stage3.turns.length
                  ? (isArabic ? 'التالي' : 'Continue')
                  : (isArabic ? 'تحدي الإتقان ⚡' : 'Boss Recall ⚡')}
              </button>
            </div>
          )}

          {stage === 'boss_recall' && bossStep === 'match' && (
            <div
              className="min-h-[50px] px-4 rounded-2xl border flex items-center justify-between gap-2 text-xs font-black"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--gold)' }}>
                <Zap size={15} />
                <span>{isArabic ? 'وصّل العبارة بمعناها' : 'Match each phrase'}</span>
              </span>
              <span className="tabular-nums" style={{ color: 'var(--accent)' }}>
                {matchedPairIds.length}/{level.stage4.lightningPairs.length}
              </span>
            </div>
          )}

          {stage === 'boss_recall' && bossStep === 'recall' && currentRecall && (
            <div className="flex items-center gap-2">
              {!isRecallCorrect ? (
                <button
                  type="button"
                  data-testid="active-recall-check-btn"
                  disabled={!recallInput.trim()}
                  onClick={handleCheckRecall}
                  className="w-full min-h-[54px] px-6 rounded-2xl font-black text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
                >
                  {isArabic ? 'تحقق' : 'Check'}
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="active-recall-next-btn"
                  onClick={handleAdvanceRecallOrFinish}
                  className="w-full min-h-[54px] px-6 rounded-2xl font-black text-base cursor-pointer tb-tactile-btn tb-btn-gold"
                >
                  {recallIdx + 1 < level.stage4.recallPrompts.length
                    ? (isArabic ? 'التالي' : 'Next')
                    : (isArabic ? 'اعرض النتيجة والنجوم ⭐' : 'See Stars & Results ⭐')}
                </button>
              )}
            </div>
          )}

          {stage === 'boss_recall' && bossStep === 'summary' && bossResult && (
            bossResult.passed && hasNextLevel && onAdvanceNextLevel ? (
              <button
                type="button"
                data-testid="cognitive-next-level-btn"
                onClick={() => {
                  haptics.tap();
                  onAdvanceNextLevel();
                }}
                className="w-full min-h-[54px] px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                <Flame size={20} />
                <span>{isArabic ? `افتح وابدأ المستوى ${level.levelNumber + 1}` : `Launch Level ${level.levelNumber + 1}`}</span>
              </button>
            ) : !bossResult.passed ? (
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setBossStep('match');
                  setMatchRoundKey((k) => k + 1);
                  setMatchedPairIds([]);
                  setSelectedTargetPairId(null);
                  setSelectedArabicPairId(null);
                  setWrongPairId(null);
                  setMatchMistakes(0);
                  setRecallIdx(0);
                  setRecallInput('');
                  setRecallMistakes(0);
                  setRecallChecked('idle');
                  setBossResult(null);
                }}
                className="w-full min-h-[54px] px-6 rounded-2xl font-black text-base cursor-pointer tb-tactile-btn tb-btn-gold"
              >
                {isArabic ? 'أعد تحدي الإتقان الآن' : 'Retry Boss Recall Now'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  onClose();
                }}
                className="w-full min-h-[54px] px-6 rounded-2xl font-black text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                {isArabic ? 'العودة إلى المسار' : 'Return to Path'}
              </button>
            )
          )}
        </div>
      </footer>
    </div>
  );
};
