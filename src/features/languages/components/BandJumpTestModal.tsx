// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FastForward,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  CEFR_BAND_DEFINITIONS,
  type CefrBandDefinition,
} from '../engine/cefrLevelSynthesizer';
import { getLanguageBandCurriculum } from '../engine/cognitiveEngine';
import type { CefrBandKey } from '../engine/types';
import { haptics } from '../../../utils/haptics';
import { soundFX } from '../../../utils/soundFX';

export interface BandJumpTestModalProps {
  isOpen: boolean;
  lang: string;
  targetBand: CefrBandDefinition;
  isArabic: boolean;
  onClose: () => void;
  onPassed: (band: CefrBandKey) => void;
}

interface JumpQuestion {
  id: string;
  promptAr: string;
  promptEn: string;
  options: readonly string[];
  correctIndex: number;
  noteAr: string;
  noteEn: string;
}

const PASS_THRESHOLD = 3; // 3 out of 4 (75%)
const QUESTION_COUNT = 4;

function normalizeOpt(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:¡¿"'()[\]«»—–،؛؟-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildBandJumpQuestions(lang: string, targetBand: CefrBandDefinition): JumpQuestion[] {
  const bandIdx = CEFR_BAND_DEFINITIONS.findIndex((b) => b.key === targetBand.key);
  const prevBand = CEFR_BAND_DEFINITIONS[Math.max(0, bandIdx - 1)];

  const prevLevels = getLanguageBandCurriculum(lang, prevBand.key);
  const targetLevels = getLanguageBandCurriculum(lang, targetBand.key);
  const poolLevels = [
    prevLevels[Math.max(0, prevLevels.length - 8)],
    prevLevels[Math.max(0, prevLevels.length - 4)],
    prevLevels[Math.max(0, prevLevels.length - 1)],
    targetLevels[0],
  ].filter(Boolean);

  // Collect extra sentences across the bands for clean distractors
  const allTargets: string[] = [];
  for (const lvl of [...prevLevels, ...targetLevels]) {
    for (const card of lvl.stage1.contrastCards) {
      if (card.nativeTarget) allTargets.push(card.nativeTarget);
    }
    for (const fc of lvl.stage2.flashcards) {
      if (fc.frontTarget) allTargets.push(fc.frontTarget);
    }
  }

  const questions: JumpQuestion[] = [];
  const usedCorrectKeys = new Set<string>();

  poolLevels.forEach((lvl, qIdx) => {
    if (questions.length >= QUESTION_COUNT) return;
    const card =
      lvl.stage1.contrastCards.find((c) => !usedCorrectKeys.has(normalizeOpt(c.nativeTarget))) ||
      lvl.stage1.contrastCards[0];
    const fc = lvl.stage2.flashcards[0];

    const correct = (card?.nativeTarget || fc?.frontTarget || '').trim();
    if (!correct) return;
    const correctKey = normalizeOpt(correct);
    usedCorrectKeys.add(correctKey);

    const promptAr = card?.arabicThought || fc?.backAr || lvl.titleAr;
    const promptEn = fc?.backEn || lvl.titleEn;
    const noteAr = card?.noteAr || lvl.subtitleAr;
    const noteEn = card?.noteEn || lvl.subtitleEn;

    const seenOpts = new Set<string>([correctKey]);
    const distractors: string[] = [];

    if (card?.literalTrap) {
      const trapKey = normalizeOpt(card.literalTrap);
      if (trapKey && !seenOpts.has(trapKey)) {
        seenOpts.add(trapKey);
        distractors.push(card.literalTrap.trim());
      }
    }

    const startScan = (qIdx * 7 + 3) % Math.max(1, allTargets.length);
    for (let step = 0; step < allTargets.length && distractors.length < 2; step += 1) {
      const candidate = allTargets[(startScan + step) % allTargets.length];
      const key = normalizeOpt(candidate);
      if (!key || seenOpts.has(key)) continue;
      seenOpts.add(key);
      distractors.push(candidate.trim());
    }

    while (distractors.length < 2) {
      distractors.push(distractors.length === 0 ? `${correct} ?` : `(${correct})`);
    }

    // Deterministic rotation so correct option position varies cleanly across questions
    const correctIndex = (qIdx + bandIdx) % 3;
    const options = [...distractors];
    options.splice(correctIndex, 0, correct);

    questions.push({
      id: `jump-${lang}-${targetBand.key}-q${qIdx + 1}`,
      promptAr,
      promptEn,
      options,
      correctIndex,
      noteAr,
      noteEn,
    });
  });

  return questions;
}

export const BandJumpTestModal: React.FC<BandJumpTestModalProps> = ({
  isOpen,
  lang,
  targetBand,
  isArabic,
  onClose,
  onPassed,
}) => {
  const questions = useMemo(
    () => (isOpen ? buildBandJumpQuestions(lang, targetBand) : []),
    [isOpen, lang, targetBand]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentIdx(0);
    setSelectedIdx(null);
    setRevealed(false);
    setScore(0);
    setFinished(false);
  }, [isOpen, lang, targetBand.key]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || questions.length === 0) return null;

  const currentQuestion = questions[currentIdx];
  const passed = score >= PASS_THRESHOLD;
  const promptText =
    lang === 'ar'
      ? currentQuestion.promptEn
      : isArabic
        ? currentQuestion.promptAr
        : currentQuestion.promptEn;

  const handleConfirm = () => {
    if (selectedIdx === null) return;
    if (!revealed) {
      const isRight = selectedIdx === currentQuestion.correctIndex;
      if (isRight) {
        setScore((s) => s + 1);
        haptics.success();
        soundFX.playCorrect();
      } else {
        haptics.gentleNudge();
        soundFX.playError();
      }
      setRevealed(true);
      return;
    }

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
      setRevealed(false);
    } else {
      setFinished(true);
    }
  };

  const handleRetry = () => {
    haptics.tap();
    setCurrentIdx(0);
    setSelectedIdx(null);
    setRevealed(false);
    setScore(0);
    setFinished(false);
  };

  const progressPct = Math.round(
    ((finished ? questions.length : currentIdx + (revealed ? 1 : 0)) / questions.length) * 100
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isArabic
          ? `اختبار تجاوز إلى ${targetBand.badge}`
          : `Test out into ${targetBand.badge}`
      }
      data-testid="band-jump-test-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[230] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border-2 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: targetBand.accentVar,
          color: 'var(--ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header
          className="px-4 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: targetBand.bgVar,
            borderColor: targetBand.borderVar,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              dir="ltr"
              className="px-2.5 py-1 rounded-xl border-2 text-xs font-black shrink-0"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: targetBand.accentVar,
                color: targetBand.accentVar,
              }}
            >
              {targetBand.badge}
            </span>
            <div className="min-w-0 text-start">
              <h2 className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                {isArabic
                  ? `اختبار التجاوز إلى ${targetBand.badge}`
                  : `Jump to ${targetBand.badge} · Test Out`}
              </h2>
              <p className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {finished
                  ? isArabic
                    ? `النتيجة: ${score}/${questions.length}`
                    : `Score: ${score}/${questions.length}`
                  : isArabic
                    ? `سؤال ${currentIdx + 1} من ${questions.length} · مطلوب ${PASS_THRESHOLD}/${questions.length}`
                    : `Question ${currentIdx + 1} of ${questions.length} · Need ${PASS_THRESHOLD}/${questions.length}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <X size={18} />
          </button>
        </header>

        {/* Progress Track */}
        <div className="h-1.5 w-full" style={{ backgroundColor: 'var(--surface-2)' }}>
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${Math.max(12, progressPct)}%`,
              backgroundColor: targetBand.accentVar,
            }}
          />
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-start">
          {!finished ? (
            <>
              <div
                className="p-4 rounded-2xl border space-y-1.5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                }}
              >
                <span className="text-[11px] font-black block" style={{ color: targetBand.accentVar }}>
                  {isArabic
                    ? 'اختر التعبير الطبيعي الصحيح:'
                    : 'Choose the most natural expression:'}
                </span>
                <p className="text-base font-black leading-relaxed break-words" style={{ color: 'var(--ink)' }}>
                  <bdi dir="auto">{promptText}</bdi>
                </p>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label={isArabic ? 'الاختيارات' : 'Choices'}>
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedIdx === idx;
                  const isCorrectOpt = idx === currentQuestion.correctIndex;

                  let bg = 'var(--surface)';
                  let border = 'var(--border)';
                  let textColor = 'var(--ink)';

                  if (revealed) {
                    if (isCorrectOpt) {
                      bg = 'var(--fever-soft)';
                      border = 'var(--fever)';
                    } else if (isSelected && !isCorrectOpt) {
                      bg = 'var(--danger-soft)';
                      border = 'var(--danger)';
                    }
                  } else if (isSelected) {
                    bg = 'var(--accent-soft)';
                    border = 'var(--accent)';
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-opt-${idx}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={revealed}
                      data-testid={`band-jump-option-${idx}`}
                      onClick={() => {
                        haptics.tap();
                        setSelectedIdx(idx);
                      }}
                      className="w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 text-start font-bold text-sm flex items-center justify-between gap-2.5 cursor-pointer transition disabled:cursor-default"
                      style={{
                        backgroundColor: bg,
                        borderColor: border,
                        color: textColor,
                      }}
                    >
                      <span dir="auto" className="leading-snug break-words flex-1">
                        {opt}
                      </span>
                      {revealed && isCorrectOpt && (
                        <CheckCircle2 size={18} style={{ color: 'var(--fever)' }} className="shrink-0" />
                      )}
                      {revealed && isSelected && !isCorrectOpt && (
                        <XCircle size={18} style={{ color: 'var(--danger)' }} className="shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div
                  className="p-3 rounded-2xl border text-xs font-bold leading-relaxed"
                  style={{
                    backgroundColor:
                      selectedIdx === currentQuestion.correctIndex
                        ? 'var(--fever-soft)'
                        : 'var(--gold-soft)',
                    borderColor:
                      selectedIdx === currentQuestion.correctIndex
                        ? 'var(--fever)'
                        : 'var(--gold)',
                    color: 'var(--ink)',
                  }}
                >
                  {isArabic ? currentQuestion.noteAr : currentQuestion.noteEn}
                </div>
              )}
            </>
          ) : (
            <div className="py-3 text-center space-y-3.5" data-testid="band-jump-result">
              <div
                className="w-16 h-16 mx-auto rounded-3xl border-2 flex items-center justify-center"
                style={{
                  backgroundColor: passed ? 'var(--fever-soft)' : 'var(--gold-soft)',
                  borderColor: passed ? 'var(--fever)' : 'var(--gold)',
                  color: passed ? 'var(--fever)' : 'var(--gold)',
                }}
              >
                {passed ? <Sparkles size={30} /> : <RotateCcw size={28} />}
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
                  {passed
                    ? isArabic
                      ? `ممتاز! فتحت مسار ${targetBand.badge} بنجاح`
                      : `Awesome! You unlocked ${targetBand.badge}`
                    : isArabic
                      ? `اقتربت جداً! حققت ${score} من ${questions.length}`
                      : `Almost there! You scored ${score}/${questions.length}`}
                </h3>
                <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {passed
                    ? isArabic
                      ? `أجبت ${score} من ${questions.length} بشكل صحيح — يمكنك الآن البدء من المستوى ${targetBand.startLevel} ومراجعة المستويات السابقة في أي وقت.`
                      : `You scored ${score}/${questions.length}. Level ${targetBand.startLevel} is ready now, and all prior levels remain open for review.`
                    : isArabic
                      ? `تحتاج إلى ${PASS_THRESHOLD} إجابات صحيحة لفتح ${targetBand.badge} مباشرة، أو يمكنك إكمال المستويات السابقة بالتدريج.`
                      : `Score ${PASS_THRESHOLD}/${questions.length} to unlock ${targetBand.badge} directly, or continue building step by step.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <footer
          className="px-4 py-3.5 border-t shrink-0"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
          }}
        >
          {!finished ? (
            <button
              type="button"
              disabled={selectedIdx === null}
              data-testid="band-jump-confirm-btn"
              onClick={handleConfirm}
              className="w-full min-h-[52px] px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>
                {!revealed
                  ? isArabic
                    ? 'تحقق من الإجابة'
                    : 'Check Answer'
                  : currentIdx + 1 < questions.length
                    ? isArabic
                      ? 'السؤال التالي'
                      : 'Next Question'
                    : isArabic
                      ? 'عرض النتيجة'
                      : 'See Result'}
              </span>
              {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ) : passed ? (
            <button
              type="button"
              data-testid="band-jump-unlock-confirm-btn"
              onClick={() => {
                haptics.success();
                onPassed(targetBand.key);
                onClose();
              }}
              className="w-full min-h-[52px] px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--fever)',
                color: 'var(--accent-ink)',
              }}
            >
              <FastForward size={16} />
              <span>
                {isArabic
                  ? `افتح ${targetBand.badge} وابدأ من المستوى ${targetBand.startLevel}`
                  : `Unlock ${targetBand.badge} & Start Level ${targetBand.startLevel}`}
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[50px] px-3 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                <RotateCcw size={14} />
                <span>{isArabic ? 'حاول مجدداً' : 'Try Again'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[50px] px-3 rounded-2xl border font-black text-xs cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {isArabic ? 'العودة للمسار' : 'Back to Road'}
              </button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};
