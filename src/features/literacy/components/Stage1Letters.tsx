// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eraser,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_ARABIC_LETTERS, LITERACY_COACH_LINES } from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LetterItem, LiteracyProgressState } from '../types';
import {
  FingerTracingCanvas,
  type FingerTracingCanvasHandle,
} from './FingerTracingCanvas';

const STAGE1_HINT_STORAGE_KEY = 'tb.literacy.stage1DrawingHintDismissed.v1';
const STROKE_WIDTH_PRESETS = [
  { width: 8, dotPx: 7, label: 'رفيع' },
  { width: 14, dotPx: 11, label: 'متوسط' },
  { width: 22, dotPx: 15, label: 'عريض' },
] as const;

function readHintDismissed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(STAGE1_HINT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export interface Stage1LettersProps {
  progress: LiteracyProgressState;
  onBack: () => void;
  onPracticeLetter: (letterId: string) => void;
  onCompleteStage: () => void;
}

export const Stage1Letters: React.FC<Stage1LettersProps> = ({
  progress,
  onBack,
  onPracticeLetter,
  onCompleteStage,
}) => {
  const [letterIndex, setLetterIndex] = useState<number>(() => {
    const firstUnpracticed = ALL_ARABIC_LETTERS.findIndex(
      (l) => !progress.practicedLetters.includes(l.id)
    );
    return firstUnpracticed >= 0 ? firstUnpracticed : 0;
  });
  const [strokePresetIdx, setStrokePresetIdx] = useState<number>(1);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [showHintPopup, setShowHintPopup] = useState<boolean>(() => !readHintDismissed());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canvasRef = useRef<FingerTracingCanvasHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const selectedLetter: LetterItem = ALL_ARABIC_LETTERS[letterIndex] ?? ALL_ARABIC_LETTERS[0];
  const currentStrokePreset = STROKE_WIDTH_PRESETS[strokePresetIdx];
  const isLetterPracticed = progress.practicedLetters.includes(selectedLetter.id);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissHint = useCallback(() => {
    setShowHintPopup(false);
    try {
      localStorage.setItem(STAGE1_HINT_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSpeakLetter = useCallback(() => {
    void speakTashkeel(
      `${selectedLetter.name}، ${selectedLetter.vowelized}، ${selectedLetter.anchorWord}`,
      selectedLetter.audioUrl
    );
  }, [selectedLetter]);

  const handleSelectLetterIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(ALL_ARABIC_LETTERS.length - 1, idx));
    setLetterIndex(clamped);
    setPickerOpen(false);
    const nextItem = ALL_ARABIC_LETTERS[clamped];
    if (nextItem) {
      void speakTashkeel(`${nextItem.name}، ${nextItem.vowelized}`, nextItem.audioUrl);
    }
  }, []);

  const handleCycleStrokeWidth = useCallback(() => {
    setStrokePresetIdx((prev) => (prev + 1) % STROKE_WIDTH_PRESETS.length);
  }, []);

  useEffect(() => {
    setStrokeCount(0);
    canvasRef.current?.clear();
  }, [letterIndex]);

  const handleMarkDone = useCallback(() => {
    if (strokeCount <= 0) {
      const nudge = 'ارسم الحرف بصبعك الأول على النقط ✍️';
      setToastMsg(nudge);
      void speakCoach('ارسم الحرف بصبعك الأول على النقط');
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMsg(null);
        toastTimerRef.current = null;
      }, 2400);
      return;
    }

    onPracticeLetter(selectedLetter.id);
    const praise =
      LITERACY_COACH_LINES.praise[
        progress.practicedLetters.length % LITERACY_COACH_LINES.praise.length
      ];
    setShowHintPopup(false);
    setToastMsg(praise);
    void speakCoach(praise);

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2000);

    // Advance smoothly to the next letter when available
    if (letterIndex < ALL_ARABIC_LETTERS.length - 1) {
      window.setTimeout(() => {
        setLetterIndex((prev) => Math.min(ALL_ARABIC_LETTERS.length - 1, prev + 1));
      }, 450);
    }
  }, [letterIndex, onPracticeLetter, progress.practicedLetters.length, selectedLetter.id, strokeCount]);

  return (
    <div
      data-testid="literacy-stage1-studio"
      dir="rtl"
      lang="ar"
      className="h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-[#0B1120] text-[#F8FAFC] flex flex-col pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] select-none"
    >
      {/* 1. SLIM TOP BAR (64px, 48px touch targets) */}
      <header className="shrink-0 h-16 w-full border-b border-slate-400/15 bg-[#0B1120] px-2.5 sm:px-4">
        <div className="h-full w-full max-w-4xl mx-auto flex items-center justify-between gap-2">
          {/* Back */}
          <button
            type="button"
            data-testid="literacy-back-btn"
            onClick={onBack}
            aria-label="رجوع"
            className="h-12 min-w-[48px] px-3 rounded-xl bg-[#131C31] hover:bg-[#1B2742] border border-slate-400/20 text-[#F8FAFC] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition"
          >
            <ArrowRight size={17} className="shrink-0" />
            <span>رجوع</span>
          </button>

          {/* Current Letter + Tap-to-Hear Audio */}
          <button
            type="button"
            data-testid="literacy-stage1-hear-letter"
            onClick={handleSpeakLetter}
            aria-label={`اسمع حرف ${selectedLetter.name}`}
            className="min-h-[48px] px-3.5 pt-1.5 pb-1 leading-normal rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[#F8FAFC] inline-flex items-center justify-center gap-2 min-w-0 cursor-pointer active:scale-95 transition"
          >
            <span className="text-xl sm:text-2xl font-black leading-normal text-emerald-300">
              {selectedLetter.vowelized}
            </span>
            <span className="text-xs sm:text-sm font-black truncate">
              {selectedLetter.name}
            </span>
            {isLetterPracticed && (
              <CheckCircle2 size={15} className="text-emerald-400 shrink-0" aria-label="تم التدريب" />
            )}
            <Volume2 size={16} className="text-amber-300 shrink-0" />
          </button>

          {/* Compact 1/28 Letter Selector */}
          <button
            type="button"
            data-testid="literacy-stage1-letter-selector"
            onClick={() => setPickerOpen(true)}
            aria-label="اختيار الحرف"
            className="h-12 min-w-[48px] px-3 rounded-xl bg-[#131C31] hover:bg-[#1B2742] border border-amber-400/30 text-amber-200 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums shrink-0 cursor-pointer active:scale-95 transition"
          >
            <span>
              {letterIndex + 1}/{ALL_ARABIC_LETTERS.length}
            </span>
            <ChevronDown size={15} className="shrink-0" />
          </button>
        </div>
      </header>

      {/* 2. FULL-SCREEN DRAWING CANVAS (75%–80%+ of viewport on mobile, expands cleanly on desktop) */}
      <main className="flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-5 py-2 flex flex-col relative">
        {/* One-time dismissible micro-popup on first open */}
        {showHintPopup && (
          <div
            role="status"
            data-testid="literacy-stage1-hint-popup"
            className="absolute top-4 inset-x-4 sm:inset-x-auto sm:start-1/2 sm:-translate-x-1/2 z-20 max-w-sm mx-auto rounded-2xl bg-[#131C31] border border-amber-400/50 px-4 py-1.5 shadow-xl flex items-center justify-between gap-2"
          >
            <span className="text-xs sm:text-sm font-black text-amber-100 leading-snug whitespace-nowrap">
              ارسم الحرف بصابعك هنا
            </span>
            <button
              type="button"
              onClick={dismissHint}
              aria-label="إغلاق التلميح"
              className="w-12 h-12 -my-1.5 -me-2 rounded-xl text-slate-300 inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Brief floating praise toast (never shifts layout) */}
        {toastMsg && (
          <div
            role="status"
            className="absolute bottom-4 inset-x-6 sm:inset-x-auto sm:start-1/2 sm:-translate-x-1/2 z-20 max-w-xs mx-auto rounded-full bg-emerald-500 text-[#071318] px-4 py-1.5 text-center text-xs sm:text-sm font-black shadow-lg pointer-events-none"
          >
            ✨ {toastMsg}
          </div>
        )}

        <FingerTracingCanvas
          ref={canvasRef}
          studioMode={true}
          guideText={selectedLetter.letter}
          strokeWidth={currentStrokePreset.width}
          onStrokeCountChange={setStrokeCount}
          onFirstInteract={showHintPopup ? dismissHint : undefined}
        />
      </main>

      {/* 3. SLIM BOTTOM BAR (64px, 48px touch targets) */}
      <footer className="shrink-0 h-16 w-full border-t border-slate-400/15 bg-[#0B1120] px-2.5 sm:px-4">
        <div className="h-full w-full max-w-4xl mx-auto flex items-center justify-between gap-2">
          {/* Undo (تراجع) */}
          <button
            type="button"
            data-testid="literacy-tracing-undo"
            disabled={strokeCount === 0}
            onClick={() => canvasRef.current?.undo()}
            className="h-12 flex-1 min-w-0 px-2 rounded-xl bg-[#131C31] hover:bg-[#1B2742] disabled:opacity-40 border border-slate-400/20 text-[#F8FAFC] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95 transition"
          >
            <Undo2 size={16} className="shrink-0" />
            <span>تراجع</span>
          </button>

          {/* Clear (امسح) */}
          <button
            type="button"
            data-testid="literacy-tracing-clear"
            disabled={strokeCount === 0}
            onClick={() => canvasRef.current?.clear()}
            className="h-12 flex-1 min-w-0 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/35 text-[#FEF3C7] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95 transition"
          >
            <Eraser size={16} className="shrink-0" />
            <span>امسح</span>
          </button>

          {/* Stroke-Width Toggle */}
          <button
            type="button"
            data-testid="literacy-tracing-stroke-toggle"
            onClick={handleCycleStrokeWidth}
            aria-label={`سمك الخط: ${currentStrokePreset.label}`}
            title={`سمك الخط: ${currentStrokePreset.label}`}
            className="h-12 min-w-[48px] px-3 rounded-xl bg-[#131C31] hover:bg-[#1B2742] border border-slate-400/20 text-[#CBD5E1] font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition"
          >
            <span
              className="rounded-full bg-emerald-400 inline-block shrink-0"
              style={{
                width: `${currentStrokePreset.dotPx}px`,
                height: `${currentStrokePreset.dotPx}px`,
              }}
            />
            <span className="hidden sm:inline">{currentStrokePreset.label}</span>
          </button>

          {/* Done (تم ✓) — strict whitespace-nowrap so ✓ NEVER wraps */}
          <button
            type="button"
            data-testid="literacy-tracing-done"
            onClick={handleMarkDone}
            className={`h-12 flex-1 min-w-0 px-3 rounded-xl font-black text-xs sm:text-sm inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition ${
              strokeCount > 0
                ? 'bg-[#10B981] hover:bg-[#0ea572] text-[#071318]'
                : 'bg-[#1B2742] hover:bg-[#233254] border border-emerald-400/35 text-emerald-200'
            }`}
          >
            <span className="whitespace-nowrap">تم ✓</span>
          </button>
        </div>
      </footer>

      {/* COMPACT 28-LETTER SELECTOR SHEET */}
      {pickerOpen && (
        <div
          data-testid="literacy-stage1-letter-picker"
          className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[82dvh] rounded-t-3xl sm:rounded-3xl bg-[#131C31] border border-slate-400/25 flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-4 py-2 border-b border-slate-400/15 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#F8FAFC]">
                  اختار الحرف ({progress.practicedLetters.length} من 28)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="إغلاق"
                className="w-12 h-12 rounded-xl bg-[#1B2742] text-slate-200 inline-flex items-center justify-center cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-4 sm:grid-cols-7 gap-2">
              {ALL_ARABIC_LETTERS.map((item, idx) => {
                const isSelected = idx === letterIndex;
                const isDone = progress.practicedLetters.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`literacy-letter-${item.id}`}
                    onClick={() => handleSelectLetterIndex(idx)}
                    className={`h-16 rounded-2xl border flex flex-col items-center justify-center relative cursor-pointer active:scale-95 transition ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                        : 'bg-[#0B1120] border-slate-400/20 text-[#F8FAFC] hover:bg-[#1B2742]'
                    }`}
                  >
                    {isDone && (
                      <CheckCircle2
                        size={13}
                        className="text-emerald-400 absolute top-1.5 start-1.5"
                        aria-label="تم التدريب"
                      />
                    )}
                    <span className="text-2xl font-black leading-none">{item.letter}</span>
                    <span className="text-[10px] font-bold text-amber-200/80 mt-0.5">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 p-3 border-t border-slate-400/15">
              <button
                type="button"
                onClick={() => {
                  setPickerOpen(false);
                  onCompleteStage();
                }}
                className="w-full h-12 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95 transition"
              >
                <CheckCircle2 size={18} className="shrink-0" />
                <span>كمّل للمرحلة التانية</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
