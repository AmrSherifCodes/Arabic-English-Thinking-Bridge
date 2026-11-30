// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2, Link2, RotateCcw, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { LITERACY_COACH_LINES, STITCH_WORDS } from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LiteracyProgressState } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';

export interface Stage3StitchingProps {
  progress: LiteracyProgressState;
  onStitchWord: (wordId: string) => void;
  onCompleteStage: () => void;
}

export const Stage3Stitching: React.FC<Stage3StitchingProps> = ({
  progress,
  onStitchWord,
  onCompleteStage,
}) => {
  const [wordIndex, setWordIndex] = useState(0);
  const [tappedTiles, setTappedTiles] = useState<number[]>([]);
  const [isJoined, setIsJoined] = useState(false);

  const current = STITCH_WORDS[wordIndex];

  const handleSelectWord = (nextIdx: number) => {
    const safeIdx = Math.max(0, Math.min(STITCH_WORDS.length - 1, nextIdx));
    setWordIndex(safeIdx);
    setTappedTiles([]);
    setIsJoined(false);
  };

  const handleTapTile = (idx: number) => {
    const tile = current.tiles[idx];
    void speakTashkeel(tile.spoken, tile.audioUrl);
    if (!tappedTiles.includes(idx)) {
      const nextTapped = [...tappedTiles, idx];
      setTappedTiles(nextTapped);
      if (nextTapped.length === current.tiles.length) {
        window.setTimeout(() => {
          handleJoinWord();
        }, 380);
      }
    }
  };

  const handleJoinWord = () => {
    setIsJoined(true);
    onStitchWord(current.id);
    void speakTashkeel(current.word, current.audioUrl);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage3Intro} />

      {/* Non-connectors quick reminder */}
      <button
        type="button"
        onClick={() =>
          void speakCoach(
            'خلي بالك: في ست حروف بس مش بيمسكوا في الحرف اللي بعدهم: الألف، والدال، والذال، والراء، والزاي، والواو.'
          )
        }
        className="w-full rounded-2xl bg-[#131C31] border border-amber-400/25 p-3.5 flex items-center justify-between gap-2 text-start cursor-pointer active:scale-[0.99] transition"
      >
        <div className="min-w-0">
          <div className="text-xs font-bold text-amber-300">حروف مش بتمسك في اللي بعدها</div>
          <div className="text-xl font-black text-[#F8FAFC] tracking-widest mt-1">
            أ · د · ذ · ر · ز · و
          </div>
        </div>
        <Volume2 size={22} className="text-amber-300 shrink-0" />
      </button>

      {/* Interactive Word-Stitcher Card */}
      <section className="w-full rounded-3xl bg-[#131C31] border border-emerald-400/25 p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={wordIndex === 0}
            onClick={() => handleSelectWord(wordIndex - 1)}
            aria-label="الكلمة السابقة"
            className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#1B2742] disabled:opacity-35 text-[#F8FAFC] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <ChevronRight size={24} />
          </button>

          <div className="text-center min-w-0">
            <div className="text-xs font-bold text-emerald-300">
              كلمة {wordIndex + 1} من {STITCH_WORDS.length}
            </div>
            <div className="text-base font-bold text-[#CBD5E1]">{current.meaning}</div>
          </div>

          <button
            type="button"
            disabled={wordIndex === STITCH_WORDS.length - 1}
            onClick={() => handleSelectWord(wordIndex + 1)}
            aria-label="الكلمة التالية"
            className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#1B2742] disabled:opacity-35 text-[#F8FAFC] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
          >
            <ChevronLeft size={24} />
          </button>
        </div>

        {/* Separated Letter Tiles */}
        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {current.tiles.map((tile, idx) => {
            const isTapped = tappedTiles.includes(idx) || isJoined;
            return (
              <React.Fragment key={`${current.id}-${idx}`}>
                <button
                  type="button"
                  data-testid={`stitch-tile-${idx}`}
                  onClick={() => handleTapTile(idx)}
                  className={`min-w-[64px] min-h-[76px] px-3 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all duration-300 ${
                    isJoined
                      ? 'bg-emerald-500/20 border-2 border-emerald-400 scale-95'
                      : isTapped
                        ? 'bg-amber-500/20 border-2 border-amber-400'
                        : 'bg-[#1B2742] border border-slate-400/25 hover:bg-[#233254]'
                  }`}
                >
                  <span className="text-3xl font-black text-[#F8FAFC] leading-none">
                    {tile.display}
                  </span>
                  <span className="text-[11px] font-bold text-[#CBD5E1]">{tile.position}</span>
                </button>
                {idx < current.tiles.length - 1 && (
                  <span className="text-lg font-black text-amber-300" aria-hidden="true">
                    +
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Joined Result Showcase */}
        <div
          className={`w-full rounded-2xl p-4 border text-center transition-all duration-300 ${
            isJoined
              ? 'bg-emerald-500/15 border-emerald-400/50 scale-100'
              : 'bg-[#0B1120] border-slate-400/15'
          }`}
        >
          {isJoined ? (
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-bold text-emerald-300">الكلمة بعد الشبك</span>
              <button
                type="button"
                onClick={() => void speakTashkeel(current.word, current.audioUrl)}
                className="text-5xl font-black text-[#F8FAFC] flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>{current.word}</span>
                <Volume2 size={28} className="text-emerald-300 shrink-0" />
              </button>
              <span className="text-sm font-bold text-amber-200">✨ عاش يا بطل! كمّل</span>
            </div>
          ) : (
            <p className="text-sm sm:text-base font-semibold text-[#94A3B8]">
              دوس على الحروف فوق، أو دوس «اشبك الحروف مع بعض» عشان تشوفهم بيتجمعوا
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="stitch-join-btn"
            onClick={handleJoinWord}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <Link2 size={20} />
            <span>اشبك الحروف مع بعض</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTappedTiles([]);
              setIsJoined(false);
            }}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/25 text-[#F8FAFC] font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <RotateCcw size={20} />
            <span>فكّها وجرّب تاني</span>
          </button>
        </div>
      </section>

      <div className="text-center text-sm font-semibold text-[#94A3B8]">
        كلمات شبكتها: {progress.stitchedWordIds.length} / {STITCH_WORDS.length}
      </div>

      <button
        type="button"
        onClick={onCompleteStage}
        className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
      >
        <CheckCircle2 size={22} />
        <span>خلصت شبك الحروف — كمّل للمدود والسكون</span>
      </button>
    </div>
  );
};
