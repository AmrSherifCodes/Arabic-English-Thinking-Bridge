// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2, CheckCircle2, Headphones, BookOpen } from 'lucide-react';
import {
  LITERACY_COACH_LINES,
  MADD_GROUPS,
  MADD_QUIZ,
} from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LiteracyProgressState } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';

export interface Stage4MaddSukoonProps {
  progress: LiteracyProgressState;
  onMasterWord: (wordId: string) => void;
  onCompleteStage: () => void;
}

export const Stage4MaddSukoon: React.FC<Stage4MaddSukoonProps> = ({
  progress,
  onMasterWord,
  onCompleteStage,
}) => {
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  const [quizIdx, setQuizIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'good' | 'retry'; text: string } | null>(null);

  const currentQuiz = MADD_QUIZ[quizIdx];

  const handleChoose = (option: string) => {
    if (option === currentQuiz.targetWord) {
      onMasterWord(currentQuiz.id);
      const praise = LITERACY_COACH_LINES.praise[quizIdx % LITERACY_COACH_LINES.praise.length];
      setFeedback({ kind: 'good', text: praise });
      void speakCoach(praise);
    } else {
      setFeedback({ kind: 'retry', text: LITERACY_COACH_LINES.gentleRetry });
      void speakCoach(LITERACY_COACH_LINES.gentleRetry);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage4Intro} />

      <div className="grid grid-cols-2 gap-2.5 w-full">
        <button
          type="button"
          onClick={() => setMode('learn')}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            mode === 'learn'
              ? 'bg-[#10B981] text-[#071318]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <BookOpen size={20} />
          <span>اسمع الكلمات</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('quiz');
            void speakTashkeel(currentQuiz.targetWord, currentQuiz.audioUrl);
          }}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            mode === 'quiz'
              ? 'bg-[#F59E0B] text-[#0B1120]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <Headphones size={20} />
          <span>اختبر ودنك</span>
        </button>
      </div>

      {mode === 'learn' ? (
        <div className="flex flex-col gap-4">
          {MADD_GROUPS.map((group) => (
            <section
              key={group.id}
              className="w-full rounded-3xl bg-[#131C31] border border-slate-400/20 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-2xl font-black text-emerald-300 shrink-0"
                    style={{ fontFamily: "'Amiri', 'Noto Naskh Arabic', 'Segoe UI', Tahoma, serif" }}
                  >
                    {group.symbol}
                  </div>
                  <div className="min-w-0 text-start">
                    <h3
                      className="text-lg sm:text-xl font-black text-[#F8FAFC]"
                      style={{ fontFamily: "'Amiri', 'Noto Naskh Arabic', 'Readex Pro', 'Segoe UI', serif" }}
                    >
                      {group.title}
                    </h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{group.coachHint}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void speakCoach(group.coachHint)}
                  aria-label={`اسمع شرح ${group.title}`}
                  className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#1B2742] text-amber-300 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
                >
                  <Volume2 size={22} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {group.words.map((w) => {
                  const done = progress.masteredMaddIds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        onMasterWord(w.id);
                        void speakTashkeel(w.word, w.audioUrl);
                      }}
                      className={`min-h-[88px] p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition ${
                        done
                          ? 'bg-emerald-500/15 border border-emerald-400/40'
                          : 'bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20'
                      }`}
                    >
                      <span className="text-3xl font-black text-[#F8FAFC]">{w.word}</span>
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-200">
                        {w.syllables.map((s, idx) => (
                          <span
                            key={`${w.id}-s-${idx}`}
                            className="px-2 py-0.5 rounded-lg bg-[#0B1120]/80"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <button
            type="button"
            onClick={onCompleteStage}
            className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <CheckCircle2 size={22} />
            <span>خلصت المدود — كمّل لقراءة الشارع</span>
          </button>
        </div>
      ) : (
        <section className="w-full rounded-3xl bg-[#131C31] border border-amber-400/25 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-[#F8FAFC]">اسمع واختار الكلمة الصح</h3>
            <span className="text-sm font-bold text-amber-300">
              {quizIdx + 1} / {MADD_QUIZ.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void speakTashkeel(currentQuiz.targetWord, currentQuiz.audioUrl)}
            className="w-full min-h-[64px] px-5 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-xl flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] transition"
          >
            <Volume2 size={28} />
            <span>اسمع الكلمة</span>
          </button>

          <div className="grid grid-cols-1 gap-3">
            {currentQuiz.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleChoose(opt)}
                className={`w-full min-h-[64px] rounded-2xl font-black text-3xl cursor-pointer active:scale-[0.98] transition ${
                  feedback?.kind === 'good' && opt === currentQuiz.targetWord
                    ? 'bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200'
                    : 'bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 text-[#F8FAFC]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {feedback && (
            <div
              role="status"
              className={`w-full rounded-2xl px-4 py-3 text-center text-base font-bold ${
                feedback.kind === 'good'
                  ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/15 border border-amber-400/40 text-amber-200'
              }`}
            >
              {feedback.kind === 'good' ? '✨ ' : '💛 '}
              {feedback.text}
            </div>
          )}

          {feedback?.kind === 'good' && (
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                if (quizIdx < MADD_QUIZ.length - 1) {
                  const next = MADD_QUIZ[quizIdx + 1];
                  setQuizIdx(quizIdx + 1);
                  void speakTashkeel(next.targetWord, next.audioUrl);
                } else {
                  onCompleteStage();
                }
              }}
              className="w-full min-h-[56px] rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <CheckCircle2 size={22} />
              <span>
                {quizIdx < MADD_QUIZ.length - 1
                  ? 'الكلمة اللي بعدها'
                  : 'أتممت المرحلة — كمّل لقراءة الشارع'}
              </span>
            </button>
          )}
        </section>
      )}
    </div>
  );
};
