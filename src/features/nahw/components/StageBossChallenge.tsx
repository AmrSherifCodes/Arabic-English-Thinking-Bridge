// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import { shuffleMcqOptions } from '../../../utils/shuffle';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { BossQuestion } from '../types';
import { BOSS_INITIAL_SHIELDS } from '../nahwEngine';

interface StageBossChallengeProps {
  levelId: number;
  levelTitle: string;
  xpReward: number;
  questions: BossQuestion[];
  onFinishBoss: (correctCount: number, shieldsLeft: number) => {
    passed: boolean;
    xpAwarded: number;
    unlockedNextLevel: boolean;
  };
  onGoToNextLevel?: () => void;
  onBackToRoad: () => void;
}

export function StageBossChallenge({
  levelId,
  levelTitle,
  xpReward,
  questions,
  onFinishBoss,
  onGoToNextLevel,
  onBackToRoad,
}: StageBossChallengeProps) {
  const [index, setIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [shields, setShields] = useState(BOSS_INITIAL_SHIELDS);
  const [correctCount, setCorrectCount] = useState(0);

  // Per-question state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [lastWasCorrect, setLastWasCorrect] = useState(false);

  // Summary state
  const [summary, setSummary] = useState<{
    passed: boolean;
    xpAwarded: number;
    unlockedNextLevel: boolean;
    finalCorrect: number;
    finalShields: number;
  } | null>(null);

  const q = questions[index];
  const shuffledIrab = useMemo(() => {
    if (!q || q.type !== 'irab-match') return null;
    void shuffleSeed;
    return shuffleMcqOptions(q.options, q.correctIndex);
  }, [q, shuffleSeed]);

  const resetChallenge = () => {
    setIndex(0);
    setShuffleSeed((s) => s + 1);
    setShields(BOSS_INITIAL_SHIELDS);
    setCorrectCount(0);
    setSelectedOption(null);
    setBuiltIndices([]);
    setAnswered(false);
    setLastWasCorrect(false);
    setSummary(null);
  };

  const evaluateAnswer = (isCorrect: boolean) => {
    setAnswered(true);
    setLastWasCorrect(isCorrect);
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setShields((prev) => Math.max(0, prev - 1));
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (answered || !q) return;
    setSelectedOption(optIdx);
    if (q.type === 'irab-match' && shuffledIrab) {
      evaluateAnswer(optIdx === shuffledIrab.correctIndex);
    } else if (q.type === 'spot-error') {
      evaluateAnswer(optIdx === q.errorWordIndex);
    }
  };

  const handleToggleBuildTile = (tileIdx: number) => {
    if (answered || !q || q.type !== 'sentence-build') return;
    setBuiltIndices((prev) =>
      prev.includes(tileIdx) ? prev.filter((i) => i !== tileIdx) : [...prev, tileIdx]
    );
  };

  const handleSubmitSentenceBuild = () => {
    if (answered || !q || q.type !== 'sentence-build') return;
    const builtWords = builtIndices.map((idx) => q.scrambledWords[idx]);
    const isCorrect =
      builtWords.length === q.correctOrder.length &&
      builtWords.every((w, i) => w === q.correctOrder[i]);
    evaluateAnswer(isCorrect);
  };

  const handleNext = () => {
    const outOfShields = shields <= 0;
    const isLast = index >= questions.length - 1;
    if (outOfShields || isLast) {
      const result = onFinishBoss(correctCount, shields);
      setSummary({
        ...result,
        finalCorrect: correctCount,
        finalShields: shields,
      });
      return;
    }
    setIndex((prev) => prev + 1);
    setSelectedOption(null);
    setBuiltIndices([]);
    setAnswered(false);
    setLastWasCorrect(false);
  };

  if (summary) {
    return (
      <div
        className="rounded-3xl border border-slate-400/20 bg-[#131C31] p-5 sm:p-7 text-center space-y-5 shadow-xl"
        dir="rtl"
        lang="ar"
      >
        <div
          className={`mx-auto h-16 w-16 rounded-2xl flex items-center justify-center ${
            summary.passed
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
              : 'bg-rose-500/20 text-rose-400 border border-rose-400/40'
          }`}
        >
          {summary.passed ? <Trophy size={32} /> : <ShieldAlert size={32} />}
        </div>

        <div className="space-y-1.5">
          <h3 className="text-2xl font-black text-[#F8FAFC]">
            {summary.passed ? 'عاش يا بطل! اجتزت تحدي المستوى 🎉' : 'الدرع اتكسر — بس اتعلمت كتير! 💪'}
          </h3>
          <p className="text-sm font-semibold text-slate-300">
            {summary.passed
              ? `أتممت المستوى ${levelId}: ${levelTitle}`
              : 'مفيش مشكلة خالص! خد نفس وارجع جرب التحدي بـ ٣ دروع جداد.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
          <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-3">
            <div className="text-[11px] font-bold text-slate-400">النتيجة</div>
            <div className="text-xl font-black text-emerald-400">
              {summary.finalCorrect}/{questions.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-3">
            <div className="text-[11px] font-bold text-slate-400">الدروع المتبقية</div>
            <div className="text-xl font-black text-sky-400">
              🛡️ {summary.finalShields}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-3">
            <div className="text-[11px] font-bold text-slate-400">نقاط الخبرة</div>
            <div className="text-xl font-black text-amber-400">
              +{summary.xpAwarded}
            </div>
          </div>
        </div>

        {summary.unlockedNextLevel && (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-sm font-extrabold text-amber-200">
            🔓 تم فتح المستوى التالي على خريطة إتقان النحو!
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {summary.passed && onGoToNextLevel ? (
            <button
              type="button"
              onClick={onGoToNextLevel}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] text-sm font-black inline-flex items-center gap-2 cursor-pointer"
            >
              انتقل للمستوى التالي
              <ArrowLeft size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={resetChallenge}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] text-sm font-black inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={16} />
              أعد التحدي بـ ٣ دروع
            </button>
          )}
          <button
            type="button"
            onClick={onBackToRoad}
            className="min-h-[48px] px-5 py-2.5 rounded-2xl border border-slate-400/20 bg-[#0B1120] text-sm font-bold text-slate-200 cursor-pointer hover:bg-[#1B2742]"
          >
            العودة لخريطة النحو
          </button>
        </div>
      </div>
    );
  }

  if (!q) return null;

  const typeBadge =
    q.type === 'irab-match'
      ? '🎯 اختر الإعراب الصحيح'
      : q.type === 'spot-error'
        ? '🔍 اكتشف الخطأ الإعرابي'
        : '🧩 رتّب الجملة الصحيحة';

  return (
    <div className="space-y-4" dir="rtl" lang="ar">
      {/* HUD: Question counter + Shield Protection */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-400/15 bg-[#131C31] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-amber-300">
            سؤال {index + 1} / {questions.length}
          </span>
          <span className="rounded-full bg-[#0B1120] px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            +{xpReward} نقطة
          </span>
        </div>

        <div className="flex items-center gap-1.5" aria-label={`الدروع المتبقية: ${shields} من ${BOSS_INITIAL_SHIELDS}`}>
          <span className="text-[11px] font-bold text-slate-300 ml-1">حماية الدرع:</span>
          {Array.from({ length: BOSS_INITIAL_SHIELDS }).map((_, i) => (
            <span
              key={i}
              className={`inline-flex items-center justify-center h-7 w-7 rounded-lg border text-sm transition ${
                i < shields
                  ? 'border-sky-400/40 bg-sky-500/20 text-sky-300'
                  : 'border-slate-700 bg-slate-800/50 opacity-35 grayscale'
              }`}
            >
              <Shield size={15} />
            </span>
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-400/20 bg-[#131C31] p-4 sm:p-6 space-y-4 shadow-xl">
        <span className="inline-block rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
          {typeBadge}
        </span>

        <h3 className="text-base sm:text-lg font-black text-[#F8FAFC] leading-relaxed break-words">
          {q.prompt}
        </h3>

        {/* TYPE 1: I'RAB MATCH */}
        {q.type === 'irab-match' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-4 text-center">
              <p className="text-xl sm:text-2xl font-black text-[#F8FAFC] leading-loose break-words">
                {q.sentence}
              </p>
              <span className="mt-2 inline-block rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
                الكلمة المطلوبة: «{q.highlightedWord}»
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {(shuffledIrab?.options ?? q.options).map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isCorrect = optIdx === (shuffledIrab?.correctIndex ?? q.correctIndex);
                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`min-h-[48px] rounded-2xl border px-4 py-3 text-right text-sm sm:text-base font-bold transition cursor-pointer break-words ${
                      answered && isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : answered && isSelected && !isCorrect
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : 'border-slate-400/20 bg-[#0B1120] text-slate-100 hover:bg-[#1B2742]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TYPE 2: SPOT THE ERROR */}
        {q.type === 'spot-error' && (
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-300">
              اضغط مباشرة على الكلمة التي بها خطأ نحوي أو تشكيلي:
            </p>
            <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-4 flex flex-wrap items-center justify-center gap-2.5">
              {q.words.map((word, wIdx) => {
                const isSelected = selectedOption === wIdx;
                const isError = wIdx === q.errorWordIndex;
                return (
                  <button
                    key={`${q.id}-err-${wIdx}`}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(wIdx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-2 text-xl sm:text-2xl font-black transition cursor-pointer ${
                      answered && isError
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : answered && isSelected && !isError
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-slate-400/25 bg-[#131C31] text-[#F8FAFC] hover:border-amber-400 hover:bg-[#1B2742]'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
            {answered && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-extrabold text-emerald-200">
                التصحيح الصواب: «{q.correctedWord}»
              </div>
            )}
          </div>
        )}

        {/* TYPE 3: SENTENCE BUILD */}
        {q.type === 'sentence-build' && (
          <div className="space-y-3">
            {/* Drop zone */}
            <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-slate-400/30 bg-[#0B1120] p-3 flex flex-wrap items-center gap-2">
              {builtIndices.length === 0 ? (
                <span className="text-xs font-bold text-slate-400 mx-auto">
                  اضغط على الكلمات بالأسفل بالترتيب الصحيح لتكوين الجملة...
                </span>
              ) : (
                builtIndices.map((tileIdx, pos) => (
                  <button
                    key={`built-${pos}-${tileIdx}`}
                    type="button"
                    disabled={answered}
                    onClick={() => handleToggleBuildTile(tileIdx)}
                    className="min-h-[48px] rounded-xl border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-lg font-black text-amber-100 cursor-pointer"
                  >
                    {q.scrambledWords[tileIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Available scrambled tiles */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {q.scrambledWords.map((word, tileIdx) => {
                const used = builtIndices.includes(tileIdx);
                return (
                  <button
                    key={`tile-${tileIdx}`}
                    type="button"
                    disabled={answered || used}
                    onClick={() => handleToggleBuildTile(tileIdx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-2 text-lg font-black transition cursor-pointer ${
                      used
                        ? 'border-slate-700 bg-slate-800/40 text-slate-500 opacity-40 cursor-not-allowed'
                        : 'border-slate-400/25 bg-[#0B1120] text-[#F8FAFC] hover:border-amber-400'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>

            {!answered && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBuiltIndices([])}
                  disabled={builtIndices.length === 0}
                  className="min-h-[48px] px-4 py-2 rounded-2xl border border-slate-400/20 bg-[#0B1120] text-xs font-bold text-slate-300 cursor-pointer disabled:opacity-40"
                >
                  مسح الترتيب
                </button>
                <button
                  type="button"
                  onClick={handleSubmitSentenceBuild}
                  disabled={builtIndices.length !== q.correctOrder.length}
                  className="min-h-[48px] px-6 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] text-sm font-black cursor-pointer disabled:opacity-40"
                >
                  تأكيد الجملة
                </button>
              </div>
            )}
          </div>
        )}

        {/* Feedback Banner */}
        {answered && (
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              lastWasCorrect
                ? 'border-emerald-400/40 bg-emerald-500/15'
                : 'border-rose-400/40 bg-rose-500/15'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-black">
              {lastWasCorrect ? (
                <>
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span className="text-emerald-200">إجابة ممتازة!</span>
                </>
              ) : (
                <>
                  <XCircle size={18} className="text-rose-400 shrink-0" />
                  <span className="text-rose-200">
                    🛡️ الدرع حماك! (تبقّى {shields} {shields === 1 ? 'درع' : 'دروع'})
                  </span>
                </>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed break-words">
              {q.explanation}
            </p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[48px] w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {shields <= 0 || index >= questions.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}
                <ArrowLeft size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
