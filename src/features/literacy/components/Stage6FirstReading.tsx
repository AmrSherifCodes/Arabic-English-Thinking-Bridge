// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2, BookOpen, MessageSquareText, Award, CheckCircle2 } from 'lucide-react';
import {
  LITERACY_COACH_LINES,
  READING_SENTENCES,
  SURAH_AL_FATIHA,
} from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LiteracyProgressState } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';

export interface Stage6FirstReadingProps {
  progress: LiteracyProgressState;
  onReadSentence: (sentenceId: string) => void;
  onCompleteFatiha: () => void;
  onCompleteStage: () => void;
}

export const Stage6FirstReading: React.FC<Stage6FirstReadingProps> = ({
  progress,
  onReadSentence,
  onCompleteFatiha,
  onCompleteStage,
}) => {
  const [subTab, setSubTab] = useState<'sentences' | 'fatiha'>('sentences');
  const [activeWordKey, setActiveWordKey] = useState<string | null>(null);
  const [celebrated, setCelebrated] = useState(progress.fatihaCompleted);

  const handleTapWord = (key: string, word: string, audioUrl?: string) => {
    setActiveWordKey(key);
    void speakTashkeel(word, audioUrl, () => {
      setActiveWordKey((prev) => (prev === key ? null : prev));
    });
  };

  const handleCelebrateVictory = () => {
    setCelebrated(true);
    onCompleteFatiha();
    onCompleteStage();
    void speakCoach(
      'ألف مبروك يا بطل! انت دلوقتي قرأت جمل كاملة وسورة الفاتحة. فخورين بيك جداً!'
    );
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage6Intro} />

      <div className="grid grid-cols-2 gap-2.5 w-full">
        <button
          type="button"
          onClick={() => setSubTab('sentences')}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            subTab === 'sentences'
              ? 'bg-[#10B981] text-[#071318]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <MessageSquareText size={20} className="shrink-0" />
          <span>جُمل يومية</span>
        </button>

        <button
          type="button"
          data-testid="literacy-tab-fatiha"
          onClick={() => setSubTab('fatiha')}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            subTab === 'fatiha'
              ? 'bg-[#F59E0B] text-[#0B1120]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <BookOpen size={20} className="shrink-0" />
          <span>سورة الفاتحة</span>
        </button>
      </div>

      {subTab === 'sentences' ? (
        <div className="flex flex-col gap-3.5">
          {READING_SENTENCES.map((sentence) => {
            const isRead = progress.readSentenceIds.includes(sentence.id);
            return (
              <section
                key={sentence.id}
                className={`w-full rounded-3xl bg-[#131C31] border p-4 flex flex-col gap-3 ${
                  isRead ? 'border-emerald-400/40' : 'border-slate-400/20'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {sentence.words.map((w, idx) => {
                    const key = `${sentence.id}-${idx}`;
                    const isActive = activeWordKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          onReadSentence(sentence.id);
                          handleTapWord(key, w.text, w.audioUrl);
                        }}
                        className={`min-h-[52px] px-3.5 py-2 rounded-2xl text-2xl font-black cursor-pointer active:scale-95 transition ${
                          isActive
                            ? 'bg-[#F59E0B] text-[#0B1120] scale-105'
                            : 'bg-[#1B2742] hover:bg-[#233254] text-[#F8FAFC]'
                        }`}
                      >
                        {w.text}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onReadSentence(sentence.id);
                    void speakTashkeel(sentence.fullText, sentence.audioUrl);
                  }}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
                >
                  <Volume2 size={18} />
                  <span>اسمع الجملة كاملة</span>
                </button>
              </section>
            );
          })}

          <button
            type="button"
            onClick={() => setSubTab('fatiha')}
            className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <BookOpen size={22} />
            <span>اقرأ سورة الفاتحة كلمة بكلمة</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          <div className="w-full rounded-3xl bg-[#131C31] border border-amber-400/30 p-4 text-center">
            <h3 className="text-2xl font-black text-amber-300">سُورَةُ الْفَاتِحَةِ</h3>
            <p className="text-sm text-[#CBD5E1] mt-1">
              دوس على أي كلمة عشان تسمعها وتقرأها بهدوء
            </p>
          </div>

          {SURAH_AL_FATIHA.map((ayah) => (
            <section
              key={ayah.number}
              data-testid={`fatiha-ayah-${ayah.number}`}
              className="w-full rounded-3xl bg-[#131C31] border border-slate-400/20 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 font-bold text-xs">
                  الآية {ayah.number}
                </span>
                <button
                  type="button"
                  onClick={() => void speakTashkeel(ayah.fullText, ayah.audioUrl)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
                >
                  <Volume2 size={16} />
                  <span>اسمع الآية</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 leading-loose">
                {ayah.words.map((w, idx) => {
                  const key = `fatiha-${ayah.number}-${idx}`;
                  const isActive = activeWordKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleTapWord(key, w.text, w.audioUrl)}
                      className={`min-h-[52px] px-3.5 py-2 rounded-2xl text-2xl sm:text-3xl font-bold cursor-pointer active:scale-95 transition ${
                        isActive
                          ? 'bg-[#10B981] text-[#071318] scale-105'
                          : 'bg-[#1B2742] hover:bg-[#233254] text-[#F8FAFC]'
                      }`}
                    >
                      {w.text}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {celebrated ? (
            <div className="w-full rounded-3xl bg-emerald-500/15 border-2 border-emerald-400/50 p-5 text-center flex flex-col items-center gap-2">
              <Award size={40} className="text-amber-300" />
              <h4 className="text-xl font-black text-[#F8FAFC]">
                ألف مبروك! أتممت رحلة القراءة والكتابة
              </h4>
              <p className="text-sm sm:text-base text-emerald-200 leading-relaxed">
                تقدر ترجع لأي مرحلة في أي وقت وتتمرّن براحتك.
              </p>
            </div>
          ) : (
            <button
              type="button"
              data-testid="literacy-complete-fatiha"
              onClick={handleCelebrateVictory}
              className="w-full min-h-[60px] px-6 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <CheckCircle2 size={24} />
              <span>قرأت سورة الفاتحة بحمد الله ✓</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
