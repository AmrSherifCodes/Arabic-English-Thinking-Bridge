// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { LETTER_FAMILIES, LITERACY_COACH_LINES } from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LetterItem, LiteracyProgressState } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';
import { FingerTracingCanvas } from './FingerTracingCanvas';

export interface Stage1LettersProps {
  progress: LiteracyProgressState;
  onPracticeLetter: (letterId: string) => void;
  onCompleteStage: () => void;
}

export const Stage1Letters: React.FC<Stage1LettersProps> = ({
  progress,
  onPracticeLetter,
  onCompleteStage,
}) => {
  const [familyIndex, setFamilyIndex] = useState(0);
  const currentFamily = LETTER_FAMILIES[familyIndex];
  const [selectedLetter, setSelectedLetter] = useState<LetterItem>(currentFamily.letters[0]);
  const [coachFeedback, setCoachFeedback] = useState<string | null>(null);

  const handleSelectFamily = (nextIdx: number) => {
    const safeIdx = Math.max(0, Math.min(LETTER_FAMILIES.length - 1, nextIdx));
    const fam = LETTER_FAMILIES[safeIdx];
    setFamilyIndex(safeIdx);
    setSelectedLetter(fam.letters[0]);
    setCoachFeedback(null);
    void speakCoach(fam.coachTip);
  };

  const handleTapLetter = (item: LetterItem) => {
    setSelectedLetter(item);
    setCoachFeedback(null);
    void speakTashkeel(`${item.name}، ${item.vowelized}، ${item.anchorWord}`, item.audioUrl);
  };

  const handleSpeakAnchor = (item: LetterItem) => {
    void speakTashkeel(item.anchorWord, item.anchorAudioUrl);
  };

  const handleMarkPracticed = () => {
    onPracticeLetter(selectedLetter.id);
    const praise =
      LITERACY_COACH_LINES.praise[progress.practicedLetters.length % LITERACY_COACH_LINES.praise.length];
    setCoachFeedback(praise);
    void speakCoach(praise);
  };

  const practicedCount = progress.practicedLetters.length;

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage1Intro} />

      {/* Progress summary pill */}
      <div className="w-full rounded-2xl bg-[#131C31] border border-slate-400/20 px-4 py-3 flex items-center justify-between gap-2">
        <span className="text-sm sm:text-base font-bold text-[#CBD5E1]">
          الحروف اللي اتمرّنت عليها
        </span>
        <span className="text-base sm:text-lg font-black text-emerald-300">
          {practicedCount} / 28
        </span>
      </div>

      {/* Look-Alike Family Selector */}
      <div className="w-full rounded-3xl bg-[#131C31] border border-amber-400/25 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={familyIndex === 0}
            onClick={() => handleSelectFamily(familyIndex - 1)}
            aria-label="العائلة السابقة"
            className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#1B2742] disabled:opacity-35 text-[#F8FAFC] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <ChevronRight size={24} />
          </button>

          <div className="text-center min-w-0 flex-1">
            <div className="text-xs font-bold text-amber-300">
              عائلة {familyIndex + 1} من {LETTER_FAMILIES.length}
            </div>
            <h2 className="text-lg sm:text-xl font-black text-[#F8FAFC] leading-snug">
              {currentFamily.title}
            </h2>
          </div>

          <button
            type="button"
            disabled={familyIndex === LETTER_FAMILIES.length - 1}
            onClick={() => handleSelectFamily(familyIndex + 1)}
            aria-label="العائلة التالية"
            className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#1B2742] disabled:opacity-35 text-[#F8FAFC] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <ChevronLeft size={24} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void speakCoach(currentFamily.coachTip)}
          className="w-full min-h-[48px] px-3.5 py-2 rounded-2xl bg-[#0B1120] border border-slate-400/15 text-sm text-[#CBD5E1] flex items-center justify-between gap-2 text-start cursor-pointer active:scale-[0.99] transition"
        >
          <span className="leading-relaxed">{currentFamily.coachTip}</span>
          <Volume2 size={20} className="text-amber-300 shrink-0" />
        </button>

        {/* Family Letter Tiles */}
        <div
          className={`grid gap-3 ${
            currentFamily.letters.length === 1
              ? 'grid-cols-1'
              : currentFamily.letters.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-3'
          }`}
        >
          {currentFamily.letters.map((item) => {
            const isSelected = selectedLetter.id === item.id;
            const isDone = progress.practicedLetters.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`literacy-letter-${item.id}`}
                onClick={() => handleTapLetter(item)}
                className={`min-h-[112px] rounded-3xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-[0.97] transition relative ${
                  isSelected
                    ? 'bg-emerald-500/20 border-2 border-emerald-400 text-[#F8FAFC]'
                    : 'bg-[#1B2742] border border-slate-400/20 text-[#F8FAFC] hover:bg-[#233254]'
                }`}
              >
                {isDone && (
                  <CheckCircle2
                    size={18}
                    className="text-emerald-400 absolute top-2.5 start-2.5"
                    aria-label="تم التدريب"
                  />
                )}
                <span className="text-5xl font-black leading-none">{item.vowelized}</span>
                <span className="text-sm font-bold text-amber-200 mt-1">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Letter Anchor Word Card */}
      <div className="w-full rounded-3xl bg-[#131C31] border border-emerald-400/25 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-3xl shrink-0">
              <span aria-hidden="true">{selectedLetter.anchorIcon}</span>
            </div>
            <div className="min-w-0 text-start">
              <div className="text-3xl font-black text-[#F8FAFC] leading-tight">
                {selectedLetter.anchorWord}
              </div>
              <div className="text-sm font-semibold text-[#CBD5E1] mt-0.5">
                {selectedLetter.soundHint} · {selectedLetter.anchorMeaning}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSpeakAnchor(selectedLetter)}
            aria-label={`اسمع كلمة ${selectedLetter.anchorWord}`}
            className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <Volume2 size={26} />
          </button>
        </div>
      </div>

      {/* HTML5 Finger-Tracing Canvas */}
      <FingerTracingCanvas
        guideText={selectedLetter.letter}
        title={`ارسم حرف ( ${selectedLetter.name} ) بإيدك`}
        onPracticeComplete={handleMarkPracticed}
        completeLabel="تم التدريب على الحرف ✓"
      />

      {coachFeedback && (
        <div
          role="status"
          className="w-full rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-center text-base font-bold text-emerald-200"
        >
          ✨ {coachFeedback}
        </div>
      )}

      {/* Stage completion button */}
      <button
        type="button"
        onClick={onCompleteStage}
        className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
      >
        <CheckCircle2 size={22} />
        <span>خلصت المرحلة الأولى — كمّل للتشكيل</span>
      </button>
    </div>
  );
};
