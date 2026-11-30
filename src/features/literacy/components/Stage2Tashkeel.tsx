// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2, CheckCircle2, Headphones, Sparkles } from 'lucide-react';
import {
  LITERACY_COACH_LINES,
  TASHKEEL_LESSONS,
  TASHKEEL_QUIZ,
} from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LiteracyProgressState } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';

export interface Stage2TashkeelProps {
  progress: LiteracyProgressState;
  onMasterItem: (itemId: string) => void;
  onCompleteStage: () => void;
}

export const Stage2Tashkeel: React.FC<Stage2TashkeelProps> = ({
  progress,
  onMasterItem,
  onCompleteStage,
}) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'quiz'>('learn');
  const [quizIndex, setQuizIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'good' | 'retry'; text: string } | null>(null);

  const currentQuestion = TASHKEEL_QUIZ[quizIndex];

  const handlePlayQuestion = () => {
    void speakTashkeel(currentQuestion.targetWord, currentQuestion.audioUrl);
  };

  const handleAnswer = (option: string) => {
    if (option === currentQuestion.targetWord) {
      onMasterItem(currentQuestion.id);
      const praise = LITERACY_COACH_LINES.praise[quizIndex % LITERACY_COACH_LINES.praise.length];
      setFeedback({ kind: 'good', text: praise });
      void speakCoach(praise);
    } else {
      setFeedback({ kind: 'retry', text: LITERACY_COACH_LINES.gentleRetry });
      void speakCoach(LITERACY_COACH_LINES.gentleRetry);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    if (quizIndex < TASHKEEL_QUIZ.length - 1) {
      const next = TASHKEEL_QUIZ[quizIndex + 1];
      setQuizIndex(quizIndex + 1);
      void speakTashkeel(next.targetWord, next.audioUrl);
    } else {
      onCompleteStage();
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage2Intro} />

      {/* 2 Large Mode Tabs */}
      <div className="grid grid-cols-2 gap-2.5 w-full">
        <button
          type="button"
          onClick={() => setActiveTab('learn')}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            activeTab === 'learn'
              ? 'bg-[#10B981] text-[#071318]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <Sparkles size={20} className="shrink-0" />
          <span>اعرف الحركات</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('quiz');
            void speakTashkeel(currentQuestion.targetWord, currentQuestion.audioUrl);
          }}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            activeTab === 'quiz'
              ? 'bg-[#F59E0B] text-[#0B1120]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <Headphones size={20} className="shrink-0" />
          <span>تمرين سمعي</span>
        </button>
      </div>

      {activeTab === 'learn' ? (
        <div className="flex flex-col gap-4">
          {TASHKEEL_LESSONS.map((lesson) => (
            <section
              key={lesson.id}
              className="w-full rounded-3xl bg-[#131C31] border border-slate-400/20 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-4xl font-black text-amber-300 shrink-0"
                    style={{ fontFamily: "'Amiri', 'Noto Naskh Arabic', 'Segoe UI', Tahoma, serif" }}
                  >
                    {lesson.sampleVowelized}
                  </div>
                  <div className="min-w-0 text-start">
                    <h3
                      className="text-xl font-black text-[#F8FAFC]"
                      style={{ fontFamily: "'Amiri', 'Noto Naskh Arabic', 'Readex Pro', 'Segoe UI', serif" }}
                    >
                      {lesson.name}
                    </h3>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{lesson.coachHint}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void speakCoach(lesson.coachHint)}
                  aria-label={`اسمع شرح ${lesson.name}`}
                  className="min-h-[56px] min-w-[56px] rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
                >
                  <Volume2 size={22} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {lesson.words.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onMasterItem(item.id);
                      void speakTashkeel(item.word, item.audioUrl);
                    }}
                    className="min-h-[68px] px-3 py-2.5 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-[0.98] transition"
                  >
                    <span className="text-2xl font-black text-[#F8FAFC]">{item.word}</span>
                    <span className="text-xs font-semibold text-[#CBD5E1]">{item.meaning}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}

          <button
            type="button"
            onClick={() => {
              setActiveTab('quiz');
              void speakTashkeel(currentQuestion.targetWord, currentQuestion.audioUrl);
            }}
            className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <Headphones size={22} />
            <span>جرّب التمرين السمعي دلوقتي</span>
          </button>
        </div>
      ) : (
        <section className="w-full rounded-3xl bg-[#131C31] border border-amber-400/25 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-black text-[#F8FAFC]">اسمع واختار الكلمة الصح</h3>
            <span className="text-sm font-bold text-amber-300">
              {quizIndex + 1} / {TASHKEEL_QUIZ.length}
            </span>
          </div>

          <button
            type="button"
            data-testid="tashkeel-quiz-play"
            onClick={handlePlayQuestion}
            className="w-full min-h-[64px] px-5 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-xl flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] transition"
          >
            <Volume2 size={28} />
            <span>اسمع الكلمة</span>
          </button>

          <p className="text-center text-sm text-[#CBD5E1]">
            تلميح: {currentQuestion.targetHint}
          </p>

          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((option) => {
              const isSolved =
                feedback?.kind === 'good' && option === currentQuestion.targetWord;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleAnswer(option)}
                  className={`w-full min-h-[64px] px-4 rounded-2xl font-black text-3xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition ${
                    isSolved
                      ? 'bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200'
                      : 'bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 text-[#F8FAFC]'
                  }`}
                >
                  <span>{option}</span>
                </button>
              );
            })}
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
              onClick={handleNextQuestion}
              className="w-full min-h-[56px] px-5 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <CheckCircle2 size={22} />
              <span>
                {quizIndex < TASHKEEL_QUIZ.length - 1
                  ? 'الكلمة اللي بعدها'
                  : 'أتممت المرحلة — كمّل لشبك الحروف'}
              </span>
            </button>
          )}
        </section>
      )}

      <div className="text-center text-xs font-semibold text-[#94A3B8]">
        تمارين منجزة: {progress.masteredTashkeelIds.length}
      </div>
    </div>
  );
};
