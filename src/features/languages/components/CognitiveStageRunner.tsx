// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Brain,
  CheckCircle2,
  Flame,
  Keyboard,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { renderBidiText } from '../../../utils/bidiText';
import { fireSafeConfetti, isLitePerfMode, resetConfetti } from '../../../utils/devicePerf';
import { useVisualViewportHeight } from '../../../hooks/useVisualViewportHeight';
import { normalizeWordKey, useWordBank } from '../../../utils/wordBank';
import { recordMistake, recordRecallAttempt } from '../../../lib/mistakeBank';
import {
  resolveDictationLocale,
  useSpeechDictation,
} from '../../../native/offlineSpeechBridge';
import {
  ColorGrammarText,
  LiteralTrapFlipCard,
  LivingContextBubble,
  PhoneticChipWithCue,
  ThinkingBridgeCard,
} from './StageVisualCards';
import { DualSpeedAudio } from '../../../components/DualSpeedAudio';
import { AmrGuide } from '../../../components/AmrGuide';
import { SceneIllustration } from './SceneIllustration';
import { isDoubleXpActive } from '../../gamification/economy';
import { BridgeCoinIcon } from '../../gamification/store/BridgeCoinIcon';
import { toWesternDigits } from '../../../utils/numerals';
import {
  buildDerangedMatchingColumns,
  fisherYatesShuffle,
  shuffleMcqOptions,
} from '../../../utils/shuffle';
import { preloadSpeechClip, speakWithEngine } from '../../../utils/speechEngine';
import { speakUnified } from '../../../utils/offlineTts';
import { getPhrasePhoneticAr, getWordPhoneticAr } from '../../../utils/arabicPhonetics';
import { unlockAudio } from '../../../utils/audio';
import { soundFX } from '../../../utils/soundFX';
import { haptics } from '../../../utils/haptics';
import { shareAchievementCard } from '../../../utils/shareAchievementCard';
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

function toArabicDigits(value: number | string): string {
  return String(value);
}

const STAGE_META: Record<CognitiveStageKey, { num: number; ar: string; en: string }> = {
  mental_model: { num: 1, ar: 'الفهم', en: 'Understand' },
  micro_pattern: { num: 2, ar: 'التدريب', en: 'Practice' },
  living_context: { num: 3, ar: 'الموقف', en: 'Scene' },
  boss_recall: { num: 4, ar: 'الاختبار', en: 'Check' },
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
  const [comboCount, setComboCount] = useState(0);
  const [xpBurst, setXpBurst] = useState<{ id: number; amount: number; combo: number } | null>(null);
  const xpTimerRef = useRef<number | null>(null);
  const matchTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const triggerXpBurst = (amount = 10) => {
    const nextCombo = comboCount + 1;
    setComboCount(nextCombo);
    const baseScaled = amount + Math.min(15, (nextCombo - 1) * 5);
    const doubleActive = typeof window !== 'undefined' && isDoubleXpActive();
    const scaledAmount = doubleActive ? baseScaled * 2 : baseScaled;
    soundFX.playComboChord(nextCombo);
    if (xpTimerRef.current !== null) {
      window.clearTimeout(xpTimerRef.current);
    }
    setXpBurst({ id: Date.now(), amount: scaledAmount, combo: nextCombo });
    xpTimerRef.current = window.setTimeout(() => {
      setXpBurst(null);
      xpTimerRef.current = null;
    }, 1050);
  };

  useEffect(() => {
    return () => {
      if (xpTimerRef.current !== null) window.clearTimeout(xpTimerRef.current);
      if (matchTimerRef.current !== null) window.clearTimeout(matchTimerRef.current);
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    };
  }, []);

  // Stage 2 state: Flashcards + Sentence Rearrange Builder
  const { words: savedWords, unlockWord } = useWordBank();
  const savedWordKeySet = useMemo(() => new Set(savedWords.map((w) => w.id)), [savedWords]);
  const [savedToastWord, setSavedToastWord] = useState<string | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [drillMode, setDrillMode] = useState<'cards' | 'builder'>('cards');
  const [drillIdx, setDrillIdx] = useState(0);
  const [placedChipIndices, setPlacedChipIndices] = useState<number[]>([]);
  const [hintedChipIdx, setHintedChipIdx] = useState<number | null>(null);
  const [coachHint, setCoachHint] = useState<string | null>(null);
  const [drillCorrect, setDrillCorrect] = useState(false);
  const [trayShakeKey, setTrayShakeKey] = useState(0);
  const [recallShaking, setRecallShaking] = useState(false);
  const recallShakeTimerRef = useRef<number | null>(null);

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
  const [recallInputMode, setRecallInputMode] = useState<'tiles' | 'type' | 'speak'>(() =>
    level.levelNumber > 2 ? 'type' : 'tiles'
  );
  const [recallInputFocused, setRecallInputFocused] = useState(false);
  const recallInputRef = useRef<HTMLInputElement | null>(null);
  const { height: viewportHeight, isKeyboardOpen } = useVisualViewportHeight(recallInputFocused);
  const dictationLocale = resolveDictationLocale(level.lang);
  const dictation = useSpeechDictation({
    locale: dictationLocale,
    onTranscript: (text) => {
      setRecallInput(text);
      setRecallChecked('idle');
    },
  });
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
    const text = level.stage1.explanationAr;
    // First harvest any explicit inline pronunciation glosses such as "(Hola تُنطق أولَا)" or "(José = خوسيه)"
    const explicitPhonetics = new Map<string, string>();
    const glossRe =
      /([A-Za-z\u00C0-\u024F]{2,}(?:['’][A-Za-z\u00C0-\u024F]+)*)\s*(?:=|تُنطق|تُلفظ|ينطق|يلفظ)\s*«?([\u0600-\u06FF\u064B-\u065F\u0670]+(?:\s+[\u0600-\u06FF\u064B-\u065F\u0670]+)?)»?/g;
    let m: RegExpExecArray | null;
    while ((m = glossRe.exec(text)) !== null) {
      explicitPhonetics.set(m[1].toLowerCase(), m[2].trim());
    }

    const matches = text.match(/[A-Za-z\u00C0-\u024F]{2,}(?:['’][A-Za-z\u00C0-\u024F]+)*/g) || [];
    const seen = new Set<string>();
    const out: Array<{ word: string; phoneticAr: string }> = [];
    for (const w of matches) {
      const lower = w.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      const phoneticAr = explicitPhonetics.get(lower) || getWordPhoneticAr(w);
      if (phoneticAr) out.push({ word: w, phoneticAr });
    }
    return out.slice(0, 6);
  }, [level.stage1.explanationAr]);

  const speechDelayTimerRef = useRef<number | null>(null);

  // Zero-lag next-card audio preload: while on card/drill i, silently warm offline/cached audio for i + 1.
  useEffect(() => {
    const candidates: string[] = [];
    if (stage === 'mental_model') {
      if (level.stage1.contrastCards[1]?.nativeTarget) {
        candidates.push(level.stage1.contrastCards[1].nativeTarget);
      }
      if (level.stage2.flashcards[0]?.frontTarget) {
        candidates.push(level.stage2.flashcards[0].frontTarget);
      }
    } else if (stage === 'micro_pattern' && drillMode === 'cards') {
      const nextCard = level.stage2.flashcards[cardIdx + 1];
      if (nextCard) {
        if (nextCard.frontTarget) candidates.push(nextCard.frontTarget);
        if (nextCard.exampleTarget) candidates.push(nextCard.exampleTarget);
      } else if (level.stage2.sentenceDrills[0]?.targetSentence) {
        candidates.push(level.stage2.sentenceDrills[0].targetSentence);
      }
    } else if (stage === 'micro_pattern' && drillMode === 'builder') {
      const nextDrill = level.stage2.sentenceDrills[drillIdx + 1];
      if (nextDrill?.targetSentence) {
        candidates.push(nextDrill.targetSentence);
      } else if (level.stage3.turns[0]?.targetText) {
        candidates.push(level.stage3.turns[0].targetText);
      }
    } else if (stage === 'living_context') {
      const nextTurn = level.stage3.turns[turnIdx + 1];
      if (nextTurn?.targetText) {
        candidates.push(nextTurn.targetText);
      }
    } else if (stage === 'boss_recall' && bossStep === 'recall') {
      const nextRecall = level.stage4.recallPrompts[recallIdx + 1];
      if (nextRecall?.targetAnswer) {
        candidates.push(nextRecall.targetAnswer);
      }
    }

    for (const phrase of candidates) {
      void preloadSpeechClip(phrase, level.lang);
    }
  }, [stage, drillMode, cardIdx, drillIdx, turnIdx, recallIdx, bossStep, level]);

  useEffect(() => {
    return () => {
      if (speechDelayTimerRef.current !== null) {
        window.clearTimeout(speechDelayTimerRef.current);
        speechDelayTimerRef.current = null;
      }
      if (recallShakeTimerRef.current !== null) {
        window.clearTimeout(recallShakeTimerRef.current);
        recallShakeTimerRef.current = null;
      }
    };
  }, []);

  const clearPendingSpeech = () => {
    if (speechDelayTimerRef.current !== null) {
      window.clearTimeout(speechDelayTimerRef.current);
      speechDelayTimerRef.current = null;
    }
  };

  const speakTarget = (text: string, rate = 1.0) => {
    clearPendingSpeech();
    unlockAudio();
    void speakWithEngine({ text, lang: level.lang, rate });
  };

  const speakTargetAfterDelay = (text: string, delayMs = 380, rate = 1.0) => {
    clearPendingSpeech();
    unlockAudio();
    speechDelayTimerRef.current = window.setTimeout(() => {
      speechDelayTimerRef.current = null;
      void speakWithEngine({ text, lang: level.lang, rate });
    }, delayMs);
  };

  const speakExplanation = () => {
    clearPendingSpeech();
    unlockAudio();
    void speakUnified({
      text: isArabic ? level.stage1.explanationAr : level.stage1.explanationEn,
      lang: isArabic ? 'ar-EG' : 'en-US',
      rate: 0.9,
      isArabic,
    });
  };

  const advanceToStage = (next: CognitiveStageKey) => {
    clearPendingSpeech();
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
    setHintedChipIdx(null);
    const pickedWord = shuffledChips[chipIndex];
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
      if (pickedWord) speakTarget(pickedWord, 0.95);
      setComboCount(0);
      setCoachHint(slip);
      setTrayShakeKey((k) => k + 1);
      soundFX.playError();
      haptics.warning();
      return;
    }

    setCoachHint(null);
    const assembled = placedWords.join(' ').replace(/\s+([.,!?;:])/g, '$1');
    if (normalizeRecallText(assembled) === normalizeRecallText(currentDrill.targetSentence)) {
      setDrillCorrect(true);
      soundFX.playCorrect();
      haptics.success();
      triggerXpBurst(15);
      // Clean latency handoff so full-sentence voice never overlaps with tile-tap audio
      speakTargetAfterDelay(currentDrill.targetSentence, 420);
    } else {
      if (pickedWord) speakTarget(pickedWord, 0.95);
      haptics.snap();
      soundFX.playTileSnap();
    }
  };

  const handleUseBuilderHint = () => {
    if (!currentDrill || drillCorrect) return;
    haptics.gentleNudge();
    // 100% Unlimited Hints — softly highlight the next correct word chip so the learner taps it
    setHintsUsed((h) => h + 1);
    const targetWords = currentDrill.targetSentence.split(/\s+/);
    const nextPos = placedChipIndices.length;
    if (nextPos >= targetWords.length) return;
    const neededWord = normalizeRecallText(targetWords[nextPos]);
    const availableIdx = shuffledChips.findIndex(
      (chip, idx) => !placedChipIndices.includes(idx) && normalizeRecallText(chip) === neededWord
    );
    if (availableIdx >= 0) {
      setHintedChipIdx(availableIdx);
      const word = shuffledChips[availableIdx];
      if (word) speakTarget(word, 0.92);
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
    haptics.snap();
    soundFX.playTileSnap();
    const next = [...recallPlacedIndices, tileIdx];
    setRecallPlacedIndices(next);
    setRecallInput(next.map((i) => recallTilePool[i]).join(' '));
    if (recallChecked !== 'idle') setRecallChecked('idle');
  };

  const handleRemoveRecallTile = (pos: number) => {
    if (isRecallCorrect) return;
    haptics.tap();
    soundFX.playChipSelect();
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
      speakTargetAfterDelay(currentRecall.targetAnswer, 380);
      recordRecallAttempt({
        lang: level.lang,
        lessonId: level.id,
        promptEn: currentRecall.promptEn,
        targetAnswer: currentRecall.targetAnswer,
        isCorrect: true,
      });
    } else {
      setRecallChecked('wrong');
      setRecallMistakes((m) => m + 1);
      setRecallShaking(true);
      if (recallShakeTimerRef.current !== null) {
        window.clearTimeout(recallShakeTimerRef.current);
      }
      recallShakeTimerRef.current = window.setTimeout(() => {
        setRecallShaking(false);
        recallShakeTimerRef.current = null;
      }, 360);
      soundFX.playError();
      haptics.warning();
      recordMistake({
        lang: level.lang,
        lessonId: level.id,
        promptAr: currentRecall.promptAr,
        promptEn: currentRecall.promptEn,
        targetAnswer: currentRecall.targetAnswer,
        hintAr: currentRecall.hintAr,
        hintEn: currentRecall.hintEn,
      });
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
      soundFX.playFanfare();
      onLevelPassed?.({
        starsEarned: res.starsEarned,
        xpEarned: res.xpEarned,
        coinsEarned: res.coinsEarned,
      });
      void fireSafeConfetti({ particleCount: 70, spread: 68, origin: { y: 0.65 } });
    } else {
      haptics.gentleNudge();
    }
  };

  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  const hasUnsavedMidLessonProgress =
    bossStep !== 'summary' &&
    stage !== 'mental_model' &&
    (drillIdx > 0 ||
      placedChipIndices.length > 0 ||
      turnIdx > 0 ||
      matchedPairIds.length > 0 ||
      recallIdx > 0 ||
      recallInput.trim().length > 0);

  const handleRequestExit = () => {
    haptics.tap();
    if (hasUnsavedMidLessonProgress && !exitConfirmOpen) {
      setExitConfirmOpen(true);
      return;
    }
    setExitConfirmOpen(false);
    onClose();
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      if (exitConfirmOpen) {
        setExitConfirmOpen(false);
      } else if (hasUnsavedMidLessonProgress) {
        setExitConfirmOpen(true);
      } else {
        onClose();
      }
    };
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [onClose, exitConfirmOpen, hasUnsavedMidLessonProgress]);

  useEffect(() => {
    return () => {
      resetConfetti();
    };
  }, []);

  const stageIndex = STAGE_ORDER.indexOf(stage);

  const runnerContent = (
    <div
      data-testid="cognitive-stage-runner"
      data-keyboard-open={isKeyboardOpen ? 'true' : 'false'}
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="fixed inset-0 z-[200] overflow-hidden flex flex-col pt-safe"
      style={{
        height: viewportHeight ? `${viewportHeight}px` : '100dvh',
        maxHeight: viewportHeight ? `${viewportHeight}px` : '100dvh',
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
        isolation: 'isolate',
      }}
    >
      {/* Fixed Top Runner Bar (flex-shrink-0 so content never bleeds above header) */}
      <header
        data-testid="stage-runner-header"
        className={`flex-shrink-0 z-20 border-b backdrop-blur-md px-3 sm:px-5 ${
          isKeyboardOpen ? 'py-1.5' : 'py-3'
        }`}
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className={`max-w-2xl mx-auto ${isKeyboardOpen ? 'space-y-1' : 'space-y-2'}`}>
          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              data-testid="stage-runner-close-btn"
              onClick={handleRequestExit}
              aria-label={isArabic ? 'رجوع للمسار' : 'Back to path'}
              className="min-h-[48px] px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer tb-pressable shrink-0"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isArabic ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
              <span>{isArabic ? 'رجوع' : 'Back'}</span>
            </button>

            {/* Continuous Duolingo-style Progress Bar */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black">
                <span className="truncate" style={{ color: 'var(--ink)' }}>
                  {isArabic ? renderBidiText(level.titleAr) : level.titleEn}
                </span>
                <span className="tabular-nums shrink-0" style={{ color: 'var(--accent)' }}>
                  {`${stageIndex + 1}/4`}
                </span>
              </div>
              <div
                data-testid="lesson-continuous-progress"
                role="progressbar"
                aria-valuenow={Math.round(((stageIndex + 1) / STAGE_ORDER.length) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--surface-2)' }}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-300 ease-out"
                  style={{
                    width: `${Math.round(((stageIndex + 1) / STAGE_ORDER.length) * 100)}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>
            </div>

            {comboCount >= 2 && (
              <span
                data-testid="lesson-combo-badge"
                className="min-h-[36px] px-2 rounded-xl border flex items-center gap-1 text-xs font-black shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                <span>🔥 x{comboCount}</span>
              </span>
            )}
          </div>

          {/* Flat, Whisper-Quiet Stage Revisitor Strip (compacts automatically when soft keyboard is open) */}
          <div
            className="grid grid-cols-4 gap-1"
            data-testid="stage-stepper-pills"
          >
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
                  className={`${
                    isKeyboardOpen ? 'min-h-[32px] py-1 text-[10px]' : 'min-h-[48px] py-1.5 text-[11px]'
                  } px-1 rounded-xl font-black leading-tight flex items-center justify-center gap-1 text-center whitespace-normal break-words cursor-pointer transition-colors`}
                  style={
                    isCurrent
                      ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                      : isPast
                        ? { backgroundColor: 'transparent', color: 'var(--fever)' }
                        : { backgroundColor: 'transparent', color: 'var(--ink-muted)' }
                  }
                >
                  {isPast ? (
                    <span aria-hidden="true">✓</span>
                  ) : (
                    <span className="shrink-0 tabular-nums">{`${meta.num}.`}</span>
                  )}
                  {!isKeyboardOpen && <span className="truncate">{isArabic ? meta.ar : meta.en}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Single Full-Width Scrollable Body (zero nested inner scrollbar) */}
      <div
        className="min-h-0 flex-1 w-full overflow-y-auto overscroll-contain"
        style={{ scrollPaddingBottom: '96px' }}
      >
      <main className="w-full max-w-2xl mx-auto px-4 py-4 sm:py-5 space-y-4">
        {/* =============================================================== */}
        {/* STAGE 1: MENTAL MODEL CONTRAST                                  */}
        {/* =============================================================== */}
        {stage === 'mental_model' && (
          <div key="mental_model" className="space-y-4 tb-tab-panel">
            {level.stage1.contrastCards[0] && (
              <ThinkingBridgeCard
                card={level.stage1.contrastCards[0]}
                isArabic={isArabic}
                onSpeak={speakTarget}
              />
            )}

            <div data-testid="stage1-scene-header" className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
              {/* Editorial SVG Scene Card + Amr Guide Pose */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex-1 min-w-0">
                  <SceneIllustration level={level} isArabic={isArabic} compact />
                </div>
                <AmrGuide mood="study" isArabic={isArabic} size={74} className="shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--accent)' }}>
                  <Brain size={18} />
                  <span>{isArabic ? 'المرحلة 1 · سر التفكير' : 'Stage 1 · Mental Model Contrast'}</span>
                </div>
                <button
                  type="button"
                  data-testid="stage1-speak-explanation-btn"
                  onClick={() => {
                    haptics.tap();
                    speakExplanation();
                  }}
                  className="min-h-[48px] px-3.5 rounded-2xl border border-b-[3px] active:translate-y-[2px] transition-transform duration-150 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  <Volume2 size={16} />
                  <span>{isArabic ? 'اسمع الشرح والأمثلة' : 'Hear Explanation'}</span>
                </button>
              </div>
              <h2 className="text-lg sm:text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                {isArabic ? renderBidiText(level.stage1.titleAr) : level.stage1.titleEn}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? renderBidiText(level.stage1.explanationAr) : level.stage1.explanationEn}
              </p>

              {isArabic && stage1InlineExamples.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <span className="text-[11px] font-black block" style={{ color: 'var(--gold)' }}>
                    {isArabic ? 'اضغط على أي كلمة عشان تسمع نطقها:' : 'Tap any example to hear it:'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {stage1InlineExamples.map((ex) => (
                      <PhoneticChipWithCue
                        key={ex.word}
                        word={ex.word}
                        phoneticAr={ex.phoneticAr}
                        onPlay={() => speakTarget(ex.word, 0.9)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {level.stage1.contrastCards.map((card) => (
                <div key={card.id} className="space-y-2">
                  <LiteralTrapFlipCard
                    card={card}
                    isArabic={isArabic}
                    lang={level.lang}
                    onSpeak={speakTarget}
                  />
                  <div className="px-1">
                    <DualSpeedAudio text={card.nativeTarget} targetLang={level.lang} isArabic={isArabic} />
                  </div>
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
                {isArabic
                  ? `1. البطاقات (${toArabicDigits(cardIdx + 1)}/${toArabicDigits(level.stage2.flashcards.length)})`
                  : `1. Flashcards (${cardIdx + 1}/${level.stage2.flashcards.length})`}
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
                {isArabic
                  ? `2. بناء النمط (${toArabicDigits(drillIdx + 1)}/${toArabicDigits(level.stage2.sentenceDrills.length)})`
                  : `2. Pattern Builder (${drillIdx + 1}/${level.stage2.sentenceDrills.length})`}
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
                        haptics.select();
                        soundFX.playCardFlip();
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

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="flex-1 min-w-0">
                      <DualSpeedAudio text={card.exampleTarget} targetLang={level.lang} isArabic={isArabic} />
                    </div>
                    {(() => {
                      const isSaved = savedWordKeySet.has(normalizeWordKey(card.frontTarget, level.lang));
                      return (
                        <button
                          type="button"
                          data-testid="flashcard-save-word-btn"
                          onClick={() => {
                            haptics.select();
                            soundFX.playChipSelect();
                            unlockWord({
                              word: card.frontTarget,
                              translationAr: card.backAr || card.backEn,
                              egyptianHook: card.exampleAr,
                              targetLang: level.lang,
                            });
                            setSavedToastWord(card.frontTarget);
                            window.setTimeout(() => setSavedToastWord((cur) => (cur === card.frontTarget ? null : cur)), 2000);
                          }}
                          aria-label={isArabic ? 'حفظ في بنك الكلمات' : 'Save to Word Bank'}
                          className="min-h-[48px] min-w-[48px] px-4 rounded-2xl border-2 border-b-[3px] active:translate-y-[2px] active:border-b-0 transition-transform duration-75 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          style={
                            isSaved
                              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }
                              : { backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                          }
                        >
                          {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                          <span>
                            {savedToastWord === card.frontTarget
                              ? isArabic
                                ? 'تم الحفظ في بنك الكلمات ✓'
                                : 'Saved to Word Bank ✓'
                              : isSaved
                                ? isArabic
                                  ? 'محفوظة في بنك الكلمات'
                                  : 'Saved'
                                : isArabic
                                  ? 'حفظ في بنك الكلمات'
                                  : 'Save Word'}
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })()}

            {drillMode === 'builder' && currentDrill && (
              <div key={currentDrill.id} className="tb-card-elevated tb-tab-panel rounded-3xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="text-xs font-black leading-relaxed" style={{ color: 'var(--accent)' }}>
                    {isArabic ? 'رتّب الكلمات بالنمط الصحيح (اضغط لسماع الكلمة)' : 'Build the Native Pattern'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {isArabic && level.lang === 'en' && (
                      <button
                        type="button"
                        data-testid="toggle-arabic-phonetics-btn"
                        onClick={() => {
                          haptics.select();
                          soundFX.playChipSelect();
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
                  dir={level.lang === 'ar' ? 'rtl' : 'ltr'}
                  className={`min-h-[76px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 ${trayShakeKey > 0 && coachHint ? 'tb-boss-hit' : ''}`}
                  style={{
                    backgroundColor: drillCorrect ? 'var(--fever-soft)' : 'var(--bg)',
                    borderColor: drillCorrect ? 'var(--fever)' : coachHint ? 'var(--danger)' : 'var(--border)',
                  }}
                >
                  {placedChipIndices.length === 0 && (
                    <span dir={isArabic ? 'rtl' : 'ltr'} className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? 'اضغط على الكلمات بالأسفل بالترتيب الصحيح...' : 'Tap words below in order...'}
                    </span>
                  )}
                  {placedChipIndices.map((chipIdx, pos) => (
                    <motion.button
                      key={`placed-${currentDrill.id}-${chipIdx}`}
                      layoutId={isLitePerfMode() ? undefined : `s2-tile-${currentDrill.id}-${chipIdx}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      type="button"
                      disabled={drillCorrect}
                      onClick={() => {
                        haptics.tap();
                        soundFX.playChipSelect();
                        setPlacedChipIndices((prev) => prev.filter((_, i) => i !== pos));
                        setCoachHint(null);
                      }}
                      className="min-h-[48px] px-3.5 py-2 rounded-xl border-2 font-bold text-sm cursor-pointer tb-word-tile"
                      style={{
                        backgroundColor: drillCorrect ? 'var(--surface)' : 'var(--surface-2)',
                        borderColor: drillCorrect ? 'var(--fever)' : 'var(--accent)',
                        color: 'var(--ink)',
                      }}
                    >
                      {shuffledChips[chipIdx]}
                    </motion.button>
                  ))}
                </div>

                {/* Cognitive Coach Instant Hint */}
                {coachHint && (
                  <div
                    role="status"
                    className="p-3.5 rounded-2xl border-2 flex items-start gap-2.5 text-start tb-tab-panel"
                    style={{
                      backgroundColor: 'var(--danger-soft)',
                      borderColor: 'var(--danger)',
                    }}
                  >
                    <Sparkles size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--danger)' }} />
                    <div className="space-y-1 text-xs font-bold" style={{ color: 'var(--ink)' }}>
                      <span className="block font-black" style={{ color: 'var(--danger)' }}>
                        {isArabic ? 'تنبيه المدرب المعرفي:' : 'Cognitive Coach:'}
                      </span>
                      <p>{coachHint}</p>
                    </div>
                  </div>
                )}

                {drillCorrect && (
                  <div
                    data-testid="stage2b-success-banner"
                    className="p-3.5 rounded-2xl border-2 flex items-center justify-between gap-2 tb-tab-panel"
                    style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
                  >
                    <div className="flex items-center gap-2 font-black text-sm" style={{ color: 'var(--fever)' }}>
                      <CheckCircle2 size={18} style={{ color: 'var(--fever)' }} />
                      <span>{isArabic ? 'ممتاز! تركيب سليم 100%' : 'Spot-on native order!'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakTarget(currentDrill.targetSentence)}
                      className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable"
                      style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}
                      aria-label={isArabic ? 'اسمع' : 'Listen'}
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                )}

                {/* Word chips pool — unmounted cleanly once Stage 2b is solved */}
                {!drillCorrect && (
                  <div dir={level.lang === 'ar' ? 'rtl' : 'ltr'} className="flex flex-wrap gap-2 justify-center pt-1">
                    {shuffledChips.map((word, idx) => {
                      const used = placedChipIndices.includes(idx);
                      const isHinted = !used && hintedChipIdx === idx;
                      const phoneticAr = isArabic && showArabicPhonetics && level.lang === 'en' ? getWordPhoneticAr(word) : '';
                      if (used) {
                        return (
                          <div
                            key={`ghost-${word}-${idx}`}
                            aria-hidden="true"
                            className="min-h-[54px] px-4 py-2 rounded-2xl border-2 border-dashed opacity-25 pointer-events-none select-none flex flex-col items-center justify-center leading-tight"
                            style={{ borderColor: 'var(--border)', color: 'transparent' }}
                          >
                            <span className="text-sm font-bold">{word}</span>
                            {phoneticAr && <span className="text-[11px] font-bold mt-0.5">{phoneticAr}</span>}
                          </div>
                        );
                      }
                      return (
                        <motion.button
                          key={`bank-${currentDrill.id}-${idx}`}
                          layoutId={isLitePerfMode() ? undefined : `s2-tile-${currentDrill.id}-${idx}`}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          type="button"
                          onClick={() => handlePickChip(idx)}
                          className={`min-h-[54px] px-4 py-2 rounded-2xl border-2 border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-75 font-bold text-sm flex flex-col items-center justify-center leading-tight tb-word-tile cursor-pointer ${
                            isHinted ? 'tb-ai-aura' : ''
                          }`}
                          style={{
                            backgroundColor: isHinted ? 'var(--accent-soft)' : 'var(--surface-2)',
                            borderColor: isHinted ? 'var(--accent)' : 'var(--border)',
                            color: 'var(--ink)',
                          }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Volume2 size={12} className="opacity-65 shrink-0" style={{ color: 'var(--accent)' }} />
                            <span>{word}</span>
                          </span>
                          {phoneticAr && (
                            <span dir="rtl" className="text-[11px] font-bold mt-0.5" style={{ color: 'var(--gold)' }}>
                              {phoneticAr}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* STAGE 3: LIVING CONTEXT MINI-DIALOGUE                           */}
        {/* =============================================================== */}
        {stage === 'living_context' && (
          <div key="living_context" className="space-y-4 tb-tab-panel">
            <div data-testid="stage3-scene-header" className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
              {/* Editorial SVG Scene Card + Amr Guide Pose */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex-1 min-w-0">
                  <SceneIllustration level={level} isArabic={isArabic} compact />
                </div>
                <AmrGuide mood="encourage" isArabic={isArabic} size={74} className="shrink-0" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--fever)' }}>
                  <MessageCircle size={17} />
                  <span>{isArabic ? 'المرحلة 3 · السياق والواقع' : 'Stage 3 · Living Context'}</span>
                </div>
                <h2 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? level.stage3.sceneTitleAr : level.stage3.sceneTitleEn}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? level.stage3.sceneSettingAr : level.stage3.sceneSettingEn}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {level.stage3.turns.slice(0, turnIdx + 1).map((turn, idx) => {
                const isCurrentLearnerTurn = idx === turnIdx && turn.speaker === 'learner';
                const correctIndex = shuffledDialogueByTurn[idx]?.correctIndex ?? (turn.correctOptionIndex ?? 0);
                const isResolved = selectedTurnOption === correctIndex;
                return (
                  <LivingContextBubble
                    key={turn.id}
                    turn={turn}
                    isCurrentLearnerTurn={isCurrentLearnerTurn}
                    isResolved={isResolved}
                    isArabic={isArabic}
                    lang={level.lang}
                    options={shuffledDialogueByTurn[idx]?.options ?? turn.options ?? []}
                    correctIndex={correctIndex}
                    selectedOption={selectedTurnOption}
                    showHint={showTurnHint}
                    feedback={turnFeedback}
                    onToggleHint={() => {
                      if (!showTurnHint) setHintsUsed((h) => h + 1);
                      setShowTurnHint((v) => !v);
                    }}
                    onSelectOption={handleSelectDialogueOption}
                    onSpeak={(text, rate) => speakTarget(text, rate)}
                  />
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
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--accent)' }}>
                    <Zap size={17} />
                    <span>{isArabic ? 'المرحلة 4أ · التوصيل السريع' : 'Stage 4A · Lightning Match'}</span>
                  </div>
                  <span
                    className="text-xs font-black tabular-nums px-2.5 py-1 rounded-full border"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                  >
                    {isArabic
                      ? `${toArabicDigits(matchedPairIds.length)}/${toArabicDigits(level.stage4.lightningPairs.length)}`
                      : `${matchedPairIds.length}/${level.stage4.lightningPairs.length}`}
                  </span>
                </div>

                <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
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
                                  backgroundColor: 'var(--fever-soft)',
                                  color: 'var(--fever)',
                                  borderColor: 'var(--fever)',
                                }
                              : selected
                                ? {
                                    backgroundColor: 'var(--accent)',
                                    color: 'var(--accent-ink)',
                                    borderColor: 'var(--accent-lip)',
                                    boxShadow: '0 4px 0 var(--accent-lip)',
                                  }
                                : {
                                    backgroundColor: 'var(--surface-2)',
                                    color: 'var(--ink)',
                                    borderColor: 'var(--border)',
                                  }
                          }
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {done ? (
                              <CheckCircle2 size={14} className="shrink-0" style={{ color: 'var(--fever)' }} />
                            ) : (
                              <Volume2 size={14} className="shrink-0" />
                            )}
                            <span>{pair.target}</span>
                          </span>
                          {phoneticAr && (
                            <span
                              dir="rtl"
                              className="text-[11px] font-bold"
                              style={{ color: done ? 'var(--fever)' : selected ? 'var(--accent-ink)' : 'var(--gold)' }}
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
                                  backgroundColor: 'var(--fever-soft)',
                                  color: 'var(--fever)',
                                  borderColor: 'var(--fever)',
                                }
                              : isWrong
                                ? {
                                    backgroundColor: 'var(--danger-soft)',
                                    color: 'var(--danger)',
                                    borderColor: 'var(--danger)',
                                  }
                                : selected
                                  ? {
                                      backgroundColor: 'var(--accent)',
                                      color: 'var(--accent-ink)',
                                      borderColor: 'var(--accent-lip)',
                                      boxShadow: '0 4px 0 var(--accent-lip)',
                                    }
                                  : {
                                      backgroundColor: 'var(--surface-2)',
                                      color: 'var(--ink)',
                                      borderColor: 'var(--border)',
                                    }
                          }
                        >
                          {done && <CheckCircle2 size={14} className="shrink-0" style={{ color: 'var(--fever)' }} />}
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
                      ? `المرحلة 4ب · كوّن الجملة بنفسك (${toArabicDigits(recallIdx + 1)}/${toArabicDigits(level.stage4.recallPrompts.length)})`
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
                    className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer tb-pressable"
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

                {/* 3-Way Segmented Mode Pill: Tiles | Type | Speak */}
                <div
                  data-testid="recall-mode-segmented-pill"
                  className={`grid ${dictation.supported ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 rounded-2xl border`}
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  {(
                    [
                      { id: 'tiles' as const, Icon: LayoutGrid, ar: 'اضغط', en: 'Tiles' },
                      { id: 'type' as const, Icon: Keyboard, ar: 'اكتب', en: 'Type' },
                      ...(dictation.supported
                        ? [{ id: 'speak' as const, Icon: Mic, ar: 'اتكلم', en: 'Speak' }]
                        : []),
                    ] as const
                  ).map(({ id, Icon: ModeIcon, ar, en }) => {
                    const active = recallInputMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-testid={`recall-mode-${id}`}
                        onClick={() => {
                          haptics.tap();
                          setRecallInputMode(id);
                          setRecallUseKeyboard(id !== 'tiles');
                          if (id === 'tiles') {
                            void dictation.stop();
                            setRecallPlacedIndices([]);
                            setRecallInput('');
                            setRecallChecked('idle');
                          } else if (id === 'speak') {
                            void dictation.start();
                          } else {
                            void dictation.stop();
                            window.setTimeout(() => recallInputRef.current?.focus(), 60);
                          }
                        }}
                        className="min-h-[48px] px-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                            : { backgroundColor: 'transparent', color: 'var(--ink-muted)' }
                        }
                      >
                        <ModeIcon size={14} className="shrink-0" />
                        <span>{isArabic ? ar : en}</span>
                      </button>
                    );
                  })}
                </div>

                {recallInputMode === 'tiles' && !recallUseKeyboard ? (
                  <div className="space-y-3" data-testid="recall-tile-builder">
                    {/* Assembled tray */}
                    <div
                      dir={level.lang === 'ar' ? 'rtl' : 'ltr'}
                      className={`min-h-[68px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 ${
                        recallShaking ? 'tb-boss-hit' : ''
                      }`}
                      style={{
                        backgroundColor: isRecallCorrect ? 'var(--fever-soft)' : 'var(--bg)',
                        borderColor: isRecallCorrect ? 'var(--fever)' : recallChecked === 'wrong' ? 'var(--danger)' : 'var(--border)',
                      }}
                    >
                      {recallPlacedIndices.length === 0 ? (
                        <span dir={isArabic ? 'rtl' : 'ltr'} className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? 'اضغط على الكلمات تحت بالترتيب لتكوين الجملة...' : 'Tap words below in order...'}
                        </span>
                      ) : (
                        recallPlacedIndices.map((tileIdx, pos) => (
                          <motion.button
                            key={`r-placed-${recallIdx}-${tileIdx}`}
                            layoutId={isLitePerfMode() ? undefined : `s4-tile-${recallIdx}-${tileIdx}`}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            type="button"
                            disabled={isRecallCorrect}
                            onClick={() => handleRemoveRecallTile(pos)}
                            className="min-h-[48px] px-3.5 py-2 rounded-xl border-2 font-bold text-sm cursor-pointer tb-word-tile"
                            style={{
                              backgroundColor: isRecallCorrect ? 'var(--surface)' : 'var(--surface-2)',
                              borderColor: isRecallCorrect ? 'var(--fever)' : 'var(--accent)',
                              color: 'var(--ink)',
                            }}
                          >
                            {recallTilePool[tileIdx]}
                          </motion.button>
                        ))
                      )}
                    </div>

                    {/* Word tile pool — unmounted once solved */}
                    {!isRecallCorrect && (
                      <div dir="ltr" className="flex flex-wrap gap-2 justify-center">
                        {recallTilePool.map((word, idx) => {
                          const used = recallPlacedIndices.includes(idx);
                          const phoneticAr = isArabic && showArabicPhonetics && level.lang === 'en' ? getWordPhoneticAr(word) : '';
                          if (used) {
                            return (
                              <div
                                key={`r-ghost-${word}-${idx}`}
                                aria-hidden="true"
                                className="min-h-[54px] px-4 py-2 rounded-2xl border-2 border-dashed opacity-25 pointer-events-none select-none flex flex-col items-center justify-center leading-tight"
                                style={{ borderColor: 'var(--border)', color: 'transparent' }}
                              >
                                <span className="text-sm font-bold">{word}</span>
                                {phoneticAr && <span className="text-[11px] font-bold mt-0.5">{phoneticAr}</span>}
                              </div>
                            );
                          }
                          return (
                            <motion.button
                              key={`r-bank-${recallIdx}-${idx}`}
                              layoutId={isLitePerfMode() ? undefined : `s4-tile-${recallIdx}-${idx}`}
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              type="button"
                              onClick={() => handlePickRecallTile(idx)}
                              className="min-h-[54px] px-4 py-2 rounded-2xl border-2 border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-75 font-bold text-sm flex flex-col items-center justify-center leading-tight cursor-pointer"
                              style={{
                                backgroundColor: 'var(--surface-2)',
                                borderColor: 'var(--border)',
                                color: 'var(--ink)',
                              }}
                            >
                              <span className="inline-flex items-center gap-1">
                                <Volume2 size={12} className="opacity-65 shrink-0" style={{ color: 'var(--accent)' }} />
                                <span>{word}</span>
                              </span>
                              {phoneticAr && (
                                <span dir="rtl" className="text-[11px] font-bold mt-0.5" style={{ color: 'var(--gold)' }}>
                                  {phoneticAr}
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* WhatsApp-style input bar with inline Mic button */}
                    <div
                      className={`flex items-center gap-2 p-1.5 rounded-2xl border-2 scroll-mb-24 ${
                        recallShaking ? 'tb-boss-hit' : ''
                      }`}
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: dictation.isListening
                          ? 'var(--accent)'
                          : isRecallCorrect
                            ? 'var(--fever)'
                            : recallChecked === 'wrong'
                              ? 'var(--danger)'
                              : 'var(--border)',
                      }}
                    >
                      <input
                        ref={recallInputRef}
                        type="text"
                        dir={recallInput.trim() ? 'ltr' : isArabic ? 'rtl' : 'ltr'}
                        data-testid="active-recall-input"
                        value={recallInput}
                        onFocus={(e) => {
                          setRecallInputFocused(true);
                          const targetEl = e.currentTarget;
                          window.setTimeout(() => {
                            targetEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
                          }, 150);
                        }}
                        onBlur={() => setRecallInputFocused(false)}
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
                        placeholder={
                          dictation.isListening
                            ? (isArabic ? 'بتسمعك دلوقتي... اتكلم' : 'Listening... speak now')
                            : (isArabic ? 'اكتب أو اتكلم الجملة هنا...' : 'Type or dictate your answer...')
                        }
                        className="flex-1 min-w-0 min-h-[48px] px-3 bg-transparent text-base font-bold outline-none"
                        style={{ color: 'var(--ink)' }}
                      />

                      {dictation.supported && (
                        <button
                          type="button"
                          data-testid="recall-inline-mic-btn"
                          onClick={() => {
                            haptics.tap();
                            if (dictation.isListening) {
                              void dictation.stop();
                            } else {
                              setRecallInputMode('speak');
                              void dictation.start();
                            }
                          }}
                          aria-label={
                            dictation.isListening
                              ? (isArabic ? 'إيقاف الميكروفون' : 'Stop microphone')
                              : (isArabic ? 'اتكلم بالإنجليزي' : 'Dictate answer')
                          }
                          className="min-h-[48px] min-w-[48px] rounded-xl border-b-4 active:translate-y-[2px] transition-transform duration-150 flex items-center justify-center shrink-0 cursor-pointer"
                          style={
                            dictation.isListening
                              ? {
                                  backgroundColor: 'var(--accent)',
                                  borderBottomColor: 'var(--accent-lip)',
                                  color: 'var(--accent-ink)',
                                }
                              : {
                                  backgroundColor: 'var(--accent-soft)',
                                  borderBottomColor: 'var(--border)',
                                  color: 'var(--accent)',
                                }
                          }
                        >
                          {dictation.isListening ? <MicOff size={18} /> : <Mic size={18} />}
                        </button>
                      )}
                    </div>

                    {/* Pulsing terracotta voice wave when listening */}
                    {dictation.isListening && (
                      <div
                        data-testid="recall-voice-wave"
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border"
                        style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
                      >
                        {[0, 1, 2, 3, 4].map((bar) => (
                          <span
                            key={bar}
                            className="tb-voice-bar w-1 h-4 rounded-full"
                            style={{
                              backgroundColor: 'var(--accent)',
                              animationDelay: `${bar * 90}ms`,
                            }}
                          />
                        ))}
                        <span className="text-xs font-black ms-2" style={{ color: 'var(--accent)' }}>
                          {isArabic ? 'جاري الاستماع... تقدر تعدّل أو تضغط تحقق' : 'Listening... edit or tap Check'}
                        </span>
                      </div>
                    )}

                    {/* Structured Bilingual Recovery Toast / Banner for Offline Speech Errors */}
                    {dictation.errorCode && !dictation.isListening && (
                      <div
                        data-testid="recall-speech-recovery-banner"
                        className="p-3 rounded-2xl border space-y-2 text-xs font-bold"
                        style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
                      >
                        <p className="leading-snug">
                          {dictation.errorCode === 'PERMISSION_DENIED'
                            ? (isArabic
                                ? 'محتاجين إذن الميكروفون عشان تسمعنا — فعّل الإذن من إعدادات التطبيق.'
                                : 'Microphone permission is needed for dictation — enable it in app settings.')
                            : dictation.errorCode === 'OFFLINE_PACK_MISSING'
                              ? (isArabic
                                  ? 'حزمة الصوت أوفلاين مش متحمّلة على جهازك لسه.'
                                  : 'Offline voice pack is not downloaded on this device yet.')
                              : (isArabic
                                  ? 'التعرّف على الصوت غير متاح حالياً — تقدر تكتب أو تستخدم البطاقات.'
                                  : 'Voice dictation is currently unavailable — you can type or use tiles.')}
                        </p>
                        {dictation.errorCode === 'OFFLINE_PACK_MISSING' && (
                          <button
                            type="button"
                            data-testid="download-offline-voice-pack-btn"
                            onClick={() => {
                              haptics.tap();
                              void dictation.triggerDownloadPack();
                            }}
                            className="min-h-[48px] px-3.5 rounded-xl border-b-[3px] active:translate-y-[2px] transition-transform duration-150 font-black text-xs cursor-pointer"
                            style={{
                              backgroundColor: 'var(--accent)',
                              borderBottomColor: 'var(--accent-lip)',
                              color: 'var(--accent-ink)',
                            }}
                          >
                            {isArabic ? 'حمّل حزمة الصوت أوفلاين' : 'Download Offline Voice Pack'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {recallChecked === 'wrong' && (
                  <div
                    data-testid="active-recall-feedback-wrong"
                    className="p-3.5 rounded-2xl border-2 text-xs font-bold space-y-1"
                    style={{
                      backgroundColor: 'var(--danger-soft)',
                      borderColor: 'var(--danger)',
                    }}
                  >
                    <span className="block font-black" style={{ color: 'var(--danger)' }}>
                      {isArabic ? 'قريبة جداً! راجع الإجابة النموذجية وجرّب تكتبها بإيدك:' : 'Almost! Check the model answer and try again:'}
                    </span>
                    <span dir="ltr" className="block font-black" style={{ color: 'var(--ink)' }}>
                      <ColorGrammarText sentence={currentRecall.targetAnswer} />
                    </span>
                  </div>
                )}

                {recallChecked === 'canonical' && (
                  <div
                    data-testid="active-recall-feedback-correct"
                    className="p-3 rounded-2xl border-2 flex items-center gap-2 text-xs font-black"
                    style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
                  >
                    <CheckCircle2 size={18} className="shrink-0" />
                    <span>{isArabic ? 'ممتاز! إجابة متقنة.' : 'Accurate recall!'}</span>
                  </div>
                )}

                {recallChecked === 'alternative' && (
                  <div
                    data-testid="active-recall-feedback-alternative"
                    className="p-3 rounded-2xl border-2 flex items-start gap-2 text-xs font-black leading-relaxed"
                    style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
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
                      <span className="text-lg font-black tabular-nums inline-flex items-center justify-center gap-1" style={{ color: 'var(--gold)' }}>
                        <span>+{toWesternDigits(bossResult.coinsEarned)}</span>
                        <BridgeCoinIcon size={18} />
                      </span>
                    </div>
                  </div>
                )}

                {bossResult.passed && (
                  <button
                    type="button"
                    data-testid="share-level-card-btn"
                    onClick={() => {
                      void shareAchievementCard({
                        kind: 'level-up',
                        titleAr: `أتممت المستوى ${level.levelNumber} (${level.cefr})`,
                        titleEn: `Completed Level ${level.levelNumber} (${level.cefr})`,
                        headline: isArabic ? level.titleAr : level.titleEn,
                        subtitle: isArabic ? level.subtitleAr : level.subtitleEn,
                        stars: bossResult.starsEarned,
                        stats: [
                          { label: isArabic ? 'المستوى' : 'Level', value: `${level.levelNumber}/100` },
                          { label: isArabic ? 'الدقة' : 'Accuracy', value: `${Math.round(bossResult.accuracyPercent)}%` },
                          { label: isArabic ? 'النقاط' : 'XP', value: `+${bossResult.xpEarned}` },
                        ],
                        isArabic,
                      });
                    }}
                    className="w-full min-h-[48px] px-4 rounded-2xl border-2 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      borderColor: 'var(--gold)',
                      color: 'var(--ink)',
                    }}
                  >
                    <Share2 size={16} style={{ color: 'var(--gold)' }} />
                    <span>{isArabic ? 'شارك بطاقة إنجازك 📸' : 'Share Achievement Card 📸'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </main>
      </div>

      {/* Fixed Bottom Thumb-Zone Action Bar (flex-shrink-0, stays pinned above soft keyboard) */}
      <footer
        data-testid="stage-thumb-bar"
        className="flex-shrink-0 z-30 border-t px-4 pt-2.5"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          paddingBottom: isKeyboardOpen ? '0.5rem' : 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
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
                data-testid="flashcard-prev-btn"
                disabled={cardIdx === 0}
                onClick={() => {
                  haptics.tap();
                  setCardIdx((i) => Math.max(0, i - 1));
                  setCardFlipped(false);
                }}
                className="min-h-[54px] px-4 rounded-2xl border font-bold text-sm cursor-pointer tb-tactile-btn disabled:opacity-40 shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? '→ السابقة' : '← Prev'}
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
                className="flex-1 min-h-[54px] px-4 rounded-2xl font-black text-sm sm:text-base cursor-pointer tb-tactile-btn tb-btn-emerald"
              >
                {cardIdx + 1 < level.stage2.flashcards.length
                  ? (isArabic ? 'البطاقة التالية ←' : 'Next Card →')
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
                {isArabic
                  ? `${toArabicDigits(matchedPairIds.length)}/${toArabicDigits(level.stage4.lightningPairs.length)}`
                  : `${matchedPairIds.length}/${level.stage4.lightningPairs.length}`}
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

      {/* Lightweight 1-Tap Exit Confirmation Sheet (only when mid-exercise with unsaved answers) */}
      {exitConfirmOpen && (
        <div
          data-testid="stage-exit-confirm-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[10000] bg-black/68 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setExitConfirmOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 pb-safe space-y-4 text-start shadow-2xl"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h2 className="text-base font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'ترجع للمسار؟' : 'Leave this lesson?'}
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'المراحل اللي خلصتها محفوظة، وتقدر ترجع تكمل في أي وقت.'
                  : 'Stages you already finished are saved—you can jump back in anytime.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="stage-exit-stay-btn"
                onClick={() => setExitConfirmOpen(false)}
                className="flex-1 min-h-[48px] px-4 rounded-2xl border font-black text-xs sm:text-sm cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? 'كمّل الدرس' : 'Keep Going'}
              </button>
              <button
                type="button"
                data-testid="stage-exit-confirm-btn"
                onClick={() => {
                  setExitConfirmOpen(false);
                  onClose();
                }}
                className="flex-1 min-h-[48px] px-4 rounded-2xl font-black text-xs sm:text-sm cursor-pointer border-b-4 active:translate-y-[2px] active:border-b-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderBottomColor: 'var(--accent-lip)',
                  color: 'var(--accent-ink)',
                }}
              >
                {isArabic ? 'رجوع للمسار' : 'Back to Path'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(runnerContent, document.body) : runnerContent;
};
