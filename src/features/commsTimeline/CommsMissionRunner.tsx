// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fireSafeConfetti as confetti } from '../../utils/devicePerf';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Shield,
  ShoppingBag,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  awardMissionCompletion,
  consumeHintToken,
  consumeShield,
  useEconomy,
} from '../gamification/economy';
import { BridgeCoinIcon } from '../gamification/store/BridgeCoinIcon';
import { toWesternDigits } from '../../utils/numerals';
import {
  appendPlacedTileId,
  createWordBankTiles,
  ensureRequiredWordBankTokens,
  normalizeAnswerForComparison,
  normalizeTileWord,
  selectNextHintTile,
  tokenizeTargetSentence,
} from '../../utils/sentenceBuilderHelper';
import { speakUnified } from '../../utils/offlineTts';
import { fisherYatesShuffle } from '../../utils/shuffle';
import { unlockAudio } from '../../utils/audio';
import { playPentatonicChime, playSoftRetryTone, unlockWordInBank } from '../../utils/wordBank';
import { getNextMissionAfter } from './missionsData';
import { completeCommsMission } from './timelineEngine';
import { CommunityChannelsCard } from './CommunityChannelsCard';
import type { CommsDialogueChoice, CommsMission, CommsMissionTurn } from './types';

export interface CommsMissionCompletionResult {
  mission: CommsMission;
  accuracyPercent: number;
  coinsEarned: number;
  starsEarned: 1 | 2 | 3;
  xpEarned: number;
  boostUsed: boolean;
}

export interface CommsMissionRunnerProps {
  mission: CommsMission;
  isArabic: boolean;
  onClose: () => void;
  onMissionCompleted: (result: CommsMissionCompletionResult) => void;
  onLaunchNextMission?: (nextMission: CommsMission) => void;
  onOpenShop?: () => void;
  onToast?: (ar: string, en: string) => void;
}

function shuffleChips(words: string[]): string[] {
  return fisherYatesShuffle(words);
}

export const CommsMissionRunner: React.FC<CommsMissionRunnerProps> = ({
  mission,
  isArabic,
  onClose,
  onMissionCompleted,
  onLaunchNextMission,
  onOpenShop,
  onToast,
}) => {
  const { economy } = useEconomy();
  const [turnIndex, setTurnIndex] = useState(0);
  const [peekTranslation, setPeekTranslation] = useState(false);

  // Boost toggle (settable before finishing mission if user owns doubleCoinBoosts)
  const [boostArmed, setBoostArmed] = useState(false);

  // Per-turn tracking
  const [firstAttemptMissedTurnIds, setFirstAttemptMissedTurnIds] = useState<string[]>([]);
  const [shieldProtectedTurnIds, setShieldProtectedTurnIds] = useState<string[]>([]);
  const [shieldSavedBanner, setShieldSavedBanner] = useState(false);

  // dialogue_reply state
  const [selectedChoice, setSelectedChoice] = useState<CommsDialogueChoice | null>(null);
  const [triedWrongChoiceIds, setTriedWrongChoiceIds] = useState<string[]>([]);
  const [eliminatedChoiceIds, setEliminatedChoiceIds] = useState<string[]>([]);
  const [dialoguePassed, setDialoguePassed] = useState(false);

  // bridge_build state
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [bridgeChecked, setBridgeChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Debrief state
  const [debrief, setDebrief] = useState<CommsMissionCompletionResult | null>(null);
  const [savedPhrases, setSavedPhrases] = useState<Record<string, boolean>>({});
  const completionGuardRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const turns = mission.turns;
  const currentTurn: CommsMissionTurn | undefined = turns[turnIndex];
  const nextMission = useMemo(() => getNextMissionAfter(mission.id), [mission.id]);

  // Reset per-mission state when mission changes
  useEffect(() => {
    setTurnIndex(0);
    setPeekTranslation(false);
    setBoostArmed(false);
    setFirstAttemptMissedTurnIds([]);
    setShieldProtectedTurnIds([]);
    setShieldSavedBanner(false);
    setSelectedChoice(null);
    setTriedWrongChoiceIds([]);
    setEliminatedChoiceIds([]);
    setDialoguePassed(false);
    setPlacedTileIds([]);
    setBridgeChecked('idle');
    setDebrief(null);
    setSavedPhrases({});
    completionGuardRef.current = false;
  }, [mission.id]);

  // Reset per-turn state and scroll to top when turnIndex or debrief changes
  useEffect(() => {
    setPeekTranslation(false);
    setShieldSavedBanner(false);
    setSelectedChoice(null);
    setTriedWrongChoiceIds([]);
    setEliminatedChoiceIds([]);
    setDialoguePassed(false);
    setPlacedTileIds([]);
    setBridgeChecked('idle');
  }, [turnIndex, mission.id]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [turnIndex, debrief, mission.id]);

  const bridgeTiles = useMemo(() => {
    if (!currentTurn || currentTurn.kind !== 'bridge_build') return [];
    const safeWords = ensureRequiredWordBankTokens(currentTurn.wordChips, currentTurn.targetSentence);
    const ordered = shuffleChips(safeWords);
    return createWordBankTiles(currentTurn.id, ordered);
  }, [currentTurn]);

  const bridgeTargetTokens = useMemo(() => {
    if (!currentTurn || currentTurn.kind !== 'bridge_build') return [];
    return tokenizeTargetSentence(currentTurn.targetSentence);
  }, [currentTurn]);

  const placedSentence = useMemo(() => {
    const tileMap = new Map(bridgeTiles.map((t) => [t.id, t.word]));
    return placedTileIds
      .map((id) => tileMap.get(id))
      .filter((w): w is string => Boolean(w))
      .join(' ');
  }, [placedTileIds, bridgeTiles]);

  const speakEn = (text: string) => {
    unlockAudio();
    void speakUnified({ text, lang: 'en-US', rate: 0.95 });
  };

  const handleTurnMistake = (turnId: string) => {
    playSoftRetryTone();
    if (
      firstAttemptMissedTurnIds.includes(turnId) ||
      shieldProtectedTurnIds.includes(turnId)
    ) {
      return;
    }

    const shieldAttempt = consumeShield();
    if (shieldAttempt.ok) {
      setShieldProtectedTurnIds((prev) => [...prev, turnId]);
      setShieldSavedBanner(true);
      return;
    }
    setFirstAttemptMissedTurnIds((prev) => [...prev, turnId]);
  };

  const handleSelectChoice = (choice: CommsDialogueChoice) => {
    if (!currentTurn || currentTurn.kind !== 'dialogue_reply') return;
    if (dialoguePassed) return;
    if (triedWrongChoiceIds.includes(choice.id)) return;

    setSelectedChoice(choice);
    if (choice.isOptimal) {
      playPentatonicChime(turnIndex);
      setDialoguePassed(true);
      speakEn(choice.textEn);
    } else {
      setTriedWrongChoiceIds((prev) => [...prev, choice.id]);
      handleTurnMistake(currentTurn.id);
    }
  };

  const handlePlaceTile = (tileId: string) => {
    if (!currentTurn || currentTurn.kind !== 'bridge_build' || bridgeChecked === 'correct') return;
    setBridgeChecked('idle');
    const maxCount = Math.max(bridgeTargetTokens.length + 2, bridgeTiles.length);
    setPlacedTileIds((prev) => appendPlacedTileId(prev, tileId, maxCount));
  };

  const handleRemovePlacedTile = (tileId: string) => {
    if (bridgeChecked === 'correct') return;
    setBridgeChecked('idle');
    setPlacedTileIds((prev) => prev.filter((id) => id !== tileId));
  };

  const handleCheckBridge = () => {
    if (!currentTurn || currentTurn.kind !== 'bridge_build') return;
    const normalizedUser = normalizeAnswerForComparison(placedSentence, false);
    const validTargets = [
      currentTurn.targetSentence,
      ...(currentTurn.acceptableAlternatives || []),
    ];
    const matched = validTargets.some(
      (candidate) => normalizeAnswerForComparison(candidate, false) === normalizedUser
    );

    if (matched) {
      playPentatonicChime(turnIndex + 1);
      setBridgeChecked('correct');
      speakEn(currentTurn.targetSentence);
    } else {
      setBridgeChecked('wrong');
      handleTurnMistake(currentTurn.id);
    }
  };

  const handleUseHint = () => {
    if (!currentTurn) return;
    if (economy.hintTokens <= 0) {
      onToast?.(
        '💡 نفدت تلميحاتك! افتح متجر عملات الجسر لشراء حزمة جديدة.',
        '💡 Out of hints! Open the Bridge Coin Shop to restock.'
      );
      onOpenShop?.();
      return;
    }

    if (currentTurn.kind === 'dialogue_reply') {
      if (dialoguePassed) return;
      const trapChoice = currentTurn.choices.find(
        (c) => !c.isOptimal && !eliminatedChoiceIds.includes(c.id)
      );
      if (!trapChoice) return;
      const consumed = consumeHintToken();
      if (consumed.ok) {
        setEliminatedChoiceIds((prev) => [...prev, trapChoice.id]);
        if (isArabic) setPeekTranslation(true);
      }
      return;
    }

    if (currentTurn.kind === 'bridge_build') {
      if (bridgeChecked === 'correct') return;
      const tileMap = new Map(bridgeTiles.map((t) => [t.id, t]));
      let validPrefixCount = 0;
      for (let i = 0; i < placedTileIds.length && i < bridgeTargetTokens.length; i += 1) {
        const placedWord = tileMap.get(placedTileIds[i])?.word ?? '';
        if (normalizeTileWord(placedWord) === normalizeTileWord(bridgeTargetTokens[i])) {
          validPrefixCount += 1;
        } else {
          break;
        }
      }
      const healedPrefix = placedTileIds.slice(0, validPrefixCount);
      const nextTile = selectNextHintTile(currentTurn.targetSentence, healedPrefix, bridgeTiles);
      if (!nextTile) {
        if (healedPrefix.length !== placedTileIds.length) {
          setBridgeChecked('idle');
          setPlacedTileIds(healedPrefix);
        }
        return;
      }
      const consumed = consumeHintToken();
      if (consumed.ok) {
        setBridgeChecked('idle');
        setPlacedTileIds(
          appendPlacedTileId(healedPrefix, nextTile.id, bridgeTargetTokens.length + 2)
        );
      }
    }
  };

  const finalizeMission = () => {
    if (completionGuardRef.current) return;
    completionGuardRef.current = true;

    const totalTurns = Math.max(1, turns.length);
    const cleanTurns = Math.max(0, totalTurns - firstAttemptMissedTurnIds.length);
    const accuracyPercent = Math.max(55, Math.round((cleanTurns / totalTurns) * 100));

    const timelineRes = completeCommsMission(mission.id, accuracyPercent);
    const economyRes = awardMissionCompletion(mission.id, accuracyPercent, {
      isBoss: mission.isBoss,
      useBoost: boostArmed,
      firstClear: timelineRes.isFirstClear,
      titleAr: mission.titleAr,
      titleEn: mission.titleEn,
    });

    if (typeof window !== 'undefined' && accuracyPercent >= 80) {
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      } catch {
        // Ignore confetti failures in headless browsers
      }
    }

    const result: CommsMissionCompletionResult = {
      mission,
      accuracyPercent,
      coinsEarned: economyRes.coinsEarned,
      starsEarned: economyRes.starsEarned,
      xpEarned: mission.rewardXp,
      boostUsed: economyRes.boostUsed,
    };

    setDebrief(result);
    onMissionCompleted(result);
  };

  const handleAdvanceTurn = () => {
    if (turnIndex + 1 < turns.length) {
      setTurnIndex((idx) => idx + 1);
    } else {
      finalizeMission();
    }
  };

  const handleSavePhrase = (en: string, ar: string) => {
    unlockWordInBank({
      word: en,
      translationAr: ar,
      egyptianHook: isArabic ? `${mission.letter} · ${mission.titleAr}` : `${mission.letter} · ${mission.titleEn}`,
      targetLang: 'en',
    });
    setSavedPhrases((prev) => ({ ...prev, [en]: true }));
    onToast?.('🔖 تم حفظ التعبير في بنك الكلمات!', '🔖 Saved phrase to Word Bank!');
  };

  const isTurnReadyToAdvance =
    currentTurn?.kind === 'dialogue_reply'
      ? dialoguePassed
      : bridgeChecked === 'correct';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Enter' && !debrief) {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag === 'button' || activeTag === 'a') return;
        if (isTurnReadyToAdvance) {
          event.preventDefault();
          handleAdvanceTurn();
        } else if (
          currentTurn?.kind === 'bridge_build' &&
          placedTileIds.length > 0 &&
          bridgeChecked !== 'correct'
        ) {
          event.preventDefault();
          handleCheckBridge();
        }
      }
    };
    const handleHardwareBack = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('tb:hardware-back', handleHardwareBack);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('tb:hardware-back', handleHardwareBack);
    };
  });

  return (
    <div
      ref={containerRef}
      data-testid="comms-mission-runner"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? `مهمة ${mission.letter}: ${mission.titleAr}` : `Mission ${mission.letter}: ${mission.titleEn}`}
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[120] overflow-y-auto bg-[#0B1120] text-[#F8FAFC] flex flex-col"
    >
      {/* Top Runner HUD */}
      <header className="sticky top-0 z-20 border-b border-slate-400/15 bg-[#0B1120]/95 backdrop-blur-md pt-safe">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              data-testid="mission-runner-close"
              onClick={onClose}
              aria-label={isArabic ? 'إغلاق المهمة' : 'Close mission'}
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#131C31] border border-slate-400/20 flex items-center justify-center text-slate-200 cursor-pointer shrink-0 active:scale-95 transition"
            >
              <X size={20} />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-[#0B1120] font-black text-base flex items-center justify-center shrink-0 shadow">
              {mission.letter}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  {mission.cefr}
                </span>
                {mission.isBoss && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300">
                    👑 {isArabic ? 'بوس' : 'BOSS'}
                  </span>
                )}
              </div>
              <h1 className="text-sm sm:text-base font-black truncate text-[#F8FAFC]">
                {isArabic ? mission.titleAr : mission.titleEn}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!debrief && (
              <button
                type="button"
                data-testid="mission-hint-btn"
                onClick={handleUseHint}
                className="min-h-[40px] px-2.5 rounded-xl bg-[#131C31] border border-amber-400/35 text-amber-300 text-xs font-black flex items-center gap-1 cursor-pointer active:scale-95 transition"
              >
                <Lightbulb size={14} />
                <span className="tabular-nums">{economy.hintTokens}</span>
              </button>
            )}
            <div
              className="min-h-[40px] px-2.5 rounded-xl bg-[#131C31] border border-emerald-400/30 text-emerald-300 text-xs font-black flex items-center gap-1"
              title={isArabic ? 'دروع الدقة' : 'Accuracy Shields'}
            >
              <Shield size={14} />
              <span className="tabular-nums">{economy.shields}</span>
            </div>
            <div className="min-h-[40px] px-2.5 rounded-xl bg-[#131C31] border border-amber-400/40 text-amber-300 text-xs font-black flex items-center gap-1">
              <span>🪙</span>
              <span className="tabular-nums">{economy.coins}</span>
            </div>
          </div>
        </div>

        {/* Turn Progress Bar */}
        {!debrief && (
          <div className="max-w-2xl mx-auto px-4 pb-3 flex items-center gap-3">
            <div className="flex-1 h-2.5 rounded-full bg-[#131C31] overflow-hidden border border-slate-400/15">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${Math.round(((turnIndex + (isTurnReadyToAdvance ? 1 : 0.35)) / turns.length) * 100)}%` }}
              />
            </div>
            <span className="text-xs font-black text-slate-300 tabular-nums shrink-0">
              {turnIndex + 1} / {turns.length}
            </span>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 pb-14 space-y-4">
        {debrief ? (
          /* ======================== DEBRIEF SCREEN ======================== */
          <section
            data-testid="mission-debrief-card"
            className="rounded-3xl p-5 sm:p-6 bg-[#131C31] border border-emerald-400/35 space-y-5 shadow-2xl"
          >
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-black">
                <CheckCircle2 size={15} />
                <span>
                  {isArabic
                    ? `تم إنجاز المحطة ${mission.letter} بنجاح!`
                    : `Mission ${mission.letter} Complete!`}
                </span>
              </div>
              <h2 className="text-2xl font-black text-[#F8FAFC]">
                {isArabic ? mission.titleAr : mission.titleEn}
              </h2>

              {/* Star Rating */}
              <div className="flex items-center justify-center gap-2 pt-1 text-3xl" aria-label={`${debrief.starsEarned} stars`}>
                {[1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className={debrief.starsEarned >= slot ? 'text-amber-400 drop-shadow' : 'text-slate-600'}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* Payout Grid */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-[#0B1120] border border-amber-400/40">
                <div className="text-[11px] font-bold text-slate-400">
                  {isArabic ? 'عملات الجسر' : 'Bridge Coins'}
                </div>
                <div className="text-lg font-black text-amber-300 mt-0.5 tabular-nums inline-flex items-center justify-center gap-1">
                  <span>+{toWesternDigits(debrief.coinsEarned)}</span>
                  <BridgeCoinIcon size={17} />
                </div>
                {debrief.boostUsed && (
                  <div className="text-[10px] font-black text-cyan-300 mt-0.5">2× Boost!</div>
                )}
              </div>
              <div className="p-3 rounded-2xl bg-[#0B1120] border border-cyan-400/35">
                <div className="text-[11px] font-bold text-slate-400">
                  {isArabic ? 'النقاط' : 'XP Earned'}
                </div>
                <div className="text-lg font-black text-cyan-300 mt-0.5 tabular-nums">
                  +{debrief.xpEarned} ⚡
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B1120] border border-emerald-400/35">
                <div className="text-[11px] font-bold text-slate-400">
                  {isArabic ? 'الدقة' : 'Accuracy'}
                </div>
                <div className="text-lg font-black text-emerald-300 mt-0.5 tabular-nums">
                  {debrief.accuracyPercent}%
                </div>
              </div>
            </div>

            {/* Wallet Summary */}
            <div className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#0B1120] border border-slate-400/20">
              <div className="text-xs font-bold text-slate-300">
                {isArabic ? 'رصيدك الحالي:' : 'Updated Wallet:'}{' '}
                <span className="text-amber-300 font-black tabular-nums inline-flex items-center gap-1">
                  <span>{toWesternDigits(economy.coins)}</span>
                  <BridgeCoinIcon size={15} />
                </span>
              </div>
              {onOpenShop && (
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag size={14} />
                  <span>{isArabic ? 'المتجر' : 'Coin Shop'}</span>
                </button>
              )}
            </div>

            {/* Key Phrases Takeaways */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-slate-300">
                {isArabic ? 'أهم عبارات المهمة (احفظها في بنك الكلمات):' : 'Key Mission Phrases (Save to Word Bank):'}
              </h3>
              <div className="space-y-2">
                {mission.keyPhrases.map((phrase) => {
                  const saved = Boolean(savedPhrases[phrase.en]);
                  return (
                    <div
                      key={phrase.en}
                      className="p-3 rounded-2xl bg-[#0B1120] border border-slate-400/15 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 text-start">
                        <div dir="ltr" className="text-sm font-black text-[#F8FAFC] break-words">
                          {phrase.en}
                        </div>
                        {isArabic && (
                          <div className="text-xs font-medium text-slate-400 mt-0.5">{phrase.ar}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakEn(phrase.en)}
                          aria-label={isArabic ? 'استمع للعبارة' : 'Listen to phrase'}
                          className="h-10 w-10 rounded-xl bg-[#1B2742] text-cyan-300 flex items-center justify-center cursor-pointer"
                        >
                          <Volume2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSavePhrase(phrase.en, phrase.ar)}
                          aria-label={isArabic ? 'حفظ في بنك الكلمات' : 'Save to Word Bank'}
                          className={`h-10 px-2.5 rounded-xl border text-xs font-black flex items-center gap-1 cursor-pointer ${
                            saved
                              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                              : 'bg-[#1B2742] border-slate-400/20 text-amber-300'
                          }`}
                        >
                          {saved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Community Channels Promo */}
            <CommunityChannelsCard isArabic={isArabic} compact />

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {nextMission && onLaunchNextMission && (
                <button
                  type="button"
                  data-testid="mission-next-btn"
                  onClick={() => onLaunchNextMission(nextMission)}
                  className="flex-1 min-h-[52px] px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  <span>
                    {isArabic
                      ? `المهمة التالية (${nextMission.letter}): ${nextMission.titleAr}`
                      : `Next Mission (${nextMission.letter}): ${nextMission.titleEn}`}
                  </span>
                  {isArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
                </button>
              )}
              <button
                type="button"
                data-testid="mission-back-timeline-btn"
                onClick={onClose}
                className="min-h-[52px] px-5 rounded-2xl bg-[#1B2742] border border-slate-400/25 text-[#F8FAFC] font-black text-sm flex items-center justify-center cursor-pointer"
              >
                {isArabic ? 'العودة إلى مسار A-Z' : 'Back to A-Z Timeline'}
              </button>
            </div>
          </section>
        ) : currentTurn ? (
          /* ======================== ACTIVE TURN ======================== */
          <>
            {/* Optional 2x Coin Boost Pill */}
            {economy.doubleCoinBoosts > 0 && turnIndex === 0 && (
              <div className="rounded-2xl p-3 bg-[#131C31] border border-amber-400/35 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                  <Zap size={16} className="text-amber-300 shrink-0" />
                  <span>
                    {isArabic
                      ? `معك مضاعف عملات 2× (${economy.doubleCoinBoosts})`
                      : `You have ${economy.doubleCoinBoosts}× Double Coin Boost`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBoostArmed((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                    boostArmed
                      ? 'bg-amber-400 text-[#0B1120] border-amber-300'
                      : 'bg-[#0B1120] text-amber-300 border-amber-400/40'
                  }`}
                >
                  {boostArmed
                    ? isArabic
                      ? 'مُفعّل (2×) ✓'
                      : '2× Armed ✓'
                    : isArabic
                      ? 'تفعيل 2×'
                      : 'Arm 2×'}
                </button>
              </div>
            )}

            {/* Shield Protection Toast Banner */}
            {shieldSavedBanner && (
              <div
                role="status"
                className="rounded-2xl px-3.5 py-2.5 bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center gap-2"
              >
                <Shield size={16} className="shrink-0" />
                <span>
                  {isArabic
                    ? '🛡️ درع الدقة حما نقاطك! جرب خياراً آخر بدون خسارة الدقة.'
                    : '🛡️ Accuracy Shield protected your streak! Try another reply with no penalty.'}
                </span>
              </div>
            )}

            {/* NPC Incoming Comms Card */}
            <section className="rounded-3xl p-4 sm:p-5 bg-[#131C31] border border-slate-400/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-[#1B2742] border border-slate-400/25 flex items-center justify-center text-2xl shrink-0">
                    {currentTurn.speakerEmoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-[#F8FAFC] truncate">
                      {currentTurn.speakerName} ·{' '}
                      <span className="text-cyan-300">
                        {isArabic ? currentTurn.speakerRoleAr : currentTurn.speakerRoleEn}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400 truncate">
                      {isArabic ? mission.locationAr : mission.locationEn}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakEn(currentTurn.incomingEn)}
                    aria-label={isArabic ? 'استمع للرسالة' : 'Listen to message'}
                    className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 flex items-center justify-center cursor-pointer active:scale-95 transition"
                  >
                    <Volume2 size={18} />
                  </button>
                  {isArabic && (
                    <button
                      type="button"
                      onClick={() => setPeekTranslation((v) => !v)}
                      aria-label="عرض أو إخفاء الترجمة"
                      className="h-10 w-10 rounded-xl bg-[#1B2742] border border-slate-400/20 text-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      {peekTranslation ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  )}
                </div>
              </div>

              <div
                dir="ltr"
                className="p-3.5 rounded-2xl bg-[#0B1120] border border-slate-400/15 text-left text-base font-bold text-[#F8FAFC] leading-relaxed"
              >
                “{currentTurn.incomingEn}”
              </div>

              {isArabic && peekTranslation && (
                <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs font-bold text-amber-200">
                  {currentTurn.incomingAr}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-black text-emerald-300">
                <Sparkles size={14} className="shrink-0" />
                <span>{isArabic ? currentTurn.objectiveAr : currentTurn.objectiveEn}</span>
              </div>
            </section>

            {/* Turn Body: Dialogue Reply vs Bridge Build */}
            {currentTurn.kind === 'dialogue_reply' ? (
              <section className="space-y-2.5">
                {currentTurn.choices.map((choice) => {
                  const isEliminated = eliminatedChoiceIds.includes(choice.id);
                  const isTriedWrong = triedWrongChoiceIds.includes(choice.id);
                  const isSelected = selectedChoice?.id === choice.id;
                  const showSuccess = isSelected && choice.isOptimal;
                  const showWrong = (isSelected && !choice.isOptimal) || isTriedWrong;

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={isEliminated || isTriedWrong || dialoguePassed}
                      onClick={() => handleSelectChoice(choice)}
                      className={`w-full p-4 rounded-2xl border-2 text-start transition cursor-pointer disabled:cursor-default ${
                        showSuccess
                          ? 'bg-emerald-500/15 border-emerald-400 text-[#F8FAFC]'
                          : showWrong
                            ? 'bg-rose-500/15 border-rose-400/70 text-rose-100 opacity-75'
                            : isEliminated
                              ? 'bg-[#0B1120]/40 border-slate-700/40 opacity-40 line-through'
                              : 'bg-[#131C31] border-slate-400/20 hover:border-cyan-400/50 text-[#F8FAFC]'
                      }`}
                    >
                      <div dir="ltr" className="text-left text-sm sm:text-base font-bold leading-snug">
                        {choice.textEn}
                      </div>
                      {isArabic && (peekTranslation || isSelected) && (
                        <div className="text-xs font-semibold text-slate-300 mt-1.5">
                          {choice.meaningAr}
                        </div>
                      )}
                    </button>
                  );
                })}

                {selectedChoice && (
                  <div
                    className={`rounded-2xl p-3.5 border text-xs sm:text-sm font-bold leading-relaxed ${
                      selectedChoice.isOptimal
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                        : 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                    }`}
                  >
                    {isArabic ? selectedChoice.feedbackAr : selectedChoice.feedbackEn}
                  </div>
                )}
              </section>
            ) : (
              /* ======================== BRIDGE BUILD TURN ======================== */
              <section className="rounded-3xl p-4 sm:p-5 bg-[#131C31] border border-cyan-400/25 space-y-4">
                {isArabic && (
                  <div className="p-3 rounded-2xl bg-[#0B1120] border border-amber-400/25 text-sm font-black text-amber-200">
                    💭 {currentTurn.arabicThought}
                  </div>
                )}

                {/* Assembly Tray */}
                <div
                  dir="ltr"
                  data-testid="bridge-build-tray"
                  className="min-h-[68px] p-3 rounded-2xl bg-[#0B1120] border-2 border-dashed border-slate-500/40 flex flex-wrap items-center gap-2"
                >
                  {placedTileIds.length === 0 ? (
                    <span className="text-xs font-semibold text-slate-500 px-1">
                      {isArabic
                        ? 'اضغط على الكلمات بالأسفل لبناء الجملة بالإنجليزية...'
                        : 'Tap word chips below to build your English response...'}
                    </span>
                  ) : (
                    placedTileIds.map((tileId) => {
                      const tile = bridgeTiles.find((t) => t.id === tileId);
                      if (!tile) return null;
                      return (
                        <button
                          key={tileId}
                          type="button"
                          onClick={() => handleRemovePlacedTile(tileId)}
                          className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-[#F8FAFC] text-sm font-black cursor-pointer active:scale-95 transition"
                        >
                          {tile.word}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Word Chip Bank */}
                <div dir="ltr" className="flex flex-wrap gap-2">
                  {bridgeTiles.map((tile) => {
                    const isUsed = placedTileIds.includes(tile.id);
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        disabled={isUsed || bridgeChecked === 'correct'}
                        onClick={() => handlePlaceTile(tile.id)}
                        data-testid="comms-word-chip"
                        data-word={tile.word}
                        className={`px-3.5 py-2.5 rounded-xl border text-sm font-black transition cursor-pointer ${
                          isUsed
                            ? 'opacity-25 bg-slate-800 border-slate-700 text-slate-500 cursor-default'
                            : 'bg-[#1B2742] hover:bg-[#233254] border-slate-400/30 text-[#F8FAFC] active:scale-95'
                        }`}
                      >
                        {tile.word}
                      </button>
                    );
                  })}
                </div>

                {/* Check / Reset Row */}
                {bridgeChecked !== 'correct' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPlacedTileIds([]);
                        setBridgeChecked('idle');
                      }}
                      aria-label={isArabic ? 'إعادة ضبط' : 'Reset'}
                      className="min-h-[48px] px-3.5 rounded-2xl bg-[#1B2742] border border-slate-400/20 text-slate-200 flex items-center justify-center cursor-pointer"
                    >
                      <RotateCcw size={17} />
                    </button>
                    <button
                      type="button"
                      data-testid="bridge-check-btn"
                      disabled={placedTileIds.length === 0}
                      onClick={handleCheckBridge}
                      className="flex-1 min-h-[48px] px-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-[#0B1120] font-black text-sm cursor-pointer transition"
                    >
                      {isArabic ? 'تحقق من البناء ✓' : 'Check Sentence ✓'}
                    </button>
                  </div>
                )}

                {bridgeChecked !== 'idle' && (
                  <div
                    className={`rounded-2xl p-3.5 border text-xs sm:text-sm font-bold leading-relaxed ${
                      bridgeChecked === 'correct'
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                    }`}
                  >
                    {bridgeChecked === 'correct'
                      ? isArabic
                        ? `✅ ممتاز! ${currentTurn.tipAr}`
                        : `✅ Spot on! ${currentTurn.tipEn}`
                      : isArabic
                        ? `⚠️ جرّب ترتيب الكلمات مرة أخرى. تلميح: ${currentTurn.tipAr}`
                        : `⚠️ Try adjusting the word order. Tip: ${currentTurn.tipEn}`}
                  </div>
                )}
              </section>
            )}

            {/* Advance Button */}
            {isTurnReadyToAdvance && (
              <button
                type="button"
                data-testid="mission-advance-btn"
                onClick={handleAdvanceTurn}
                className="w-full min-h-[54px] px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <span>
                  {turnIndex + 1 < turns.length
                    ? isArabic
                      ? 'الجولة التالية'
                      : 'Next Exchange'
                    : isArabic
                      ? `إنهاء المهمة واستلام +${mission.rewardCoins} 🪙`
                      : `Complete Mission & Claim +${mission.rewardCoins} 🪙`}
                </span>
                {isArabic ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
              </button>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
};
