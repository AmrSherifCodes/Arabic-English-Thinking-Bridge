// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import type { AnalyzedWord, ConceptCard } from '../types';
import { CaseColorLegend, TapToInspectSentence } from './TapToInspectSentence';

interface StageConceptCardsProps {
  concepts: ConceptCard[];
  alreadyDone: boolean;
  onSelectWord: (word: AnalyzedWord) => void;
  selectedWord: AnalyzedWord | null;
  onCompleteStage: () => void;
}

export function StageConceptCards({
  concepts,
  alreadyDone,
  onSelectWord,
  selectedWord,
  onCompleteStage,
}: StageConceptCardsProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const currentCard = concepts[cardIndex] ?? concepts[0];
  const isLast = cardIndex >= concepts.length - 1;

  if (!currentCard) return null;

  return (
    <div className="space-y-4" dir="rtl" lang="ar">
      <CaseColorLegend />

      {/* Progress dots */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-slate-300">
          البطاقة {cardIndex + 1} من {concepts.length}
        </span>
        <div className="flex items-center gap-1.5">
          {concepts.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCardIndex(i)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                i === cardIndex ? 'w-7 bg-amber-400' : 'w-2.5 bg-slate-600 hover:bg-slate-500'
              }`}
              aria-label={`البطاقة ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Main concept card */}
      <article className="rounded-3xl border border-slate-400/20 bg-[#131C31] p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
            <BookOpen size={14} />
            {currentCard.badge}
          </span>
          {alreadyDone && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 size={14} />
              مكتمل
            </span>
          )}
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-[#F8FAFC] leading-snug break-words">
          {currentCard.title}
        </h3>

        <p className="text-sm sm:text-base font-medium text-slate-200 leading-relaxed break-words">
          {currentCard.egyptianExplanation}
        </p>

        {/* Golden Rule Box */}
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 space-y-1">
          <div className="text-xs font-extrabold text-emerald-300">القاعدة بالفصحى</div>
          <p className="text-sm sm:text-base font-bold text-emerald-50 leading-relaxed break-words">
            {currentCard.goldenRule}
          </p>
        </div>

        {/* Memory Hook */}
        <div className="rounded-2xl border border-amber-400/25 bg-[#1B2742] p-3.5 flex items-start gap-2.5">
          <Sparkles size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-amber-300 mb-0.5">مفتاح الفهم السريع</div>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed break-words">
              {currentCard.memoryHook}
            </p>
          </div>
        </div>

        {/* Interactive Tap-to-Inspect Examples */}
        <div className="space-y-3 pt-1">
          {currentCard.examples.map((sentence) => (
            <TapToInspectSentence
              key={sentence.id}
              sentence={sentence}
              selectedWord={selectedWord}
              onSelectWord={onSelectWord}
            />
          ))}
        </div>
      </article>

      {/* Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
          disabled={cardIndex === 0}
          className="min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-400/20 bg-[#131C31] text-sm font-bold text-slate-200 inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowRight size={16} />
          السابق
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setCardIndex((prev) => Math.min(concepts.length - 1, prev + 1))}
            className="min-h-[48px] flex-1 sm:flex-initial px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
          >
            الفكرة التالية
            <ArrowLeft size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCompleteStage}
            className="min-h-[48px] flex-1 sm:flex-initial px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
          >
            فهمت! ابدأ «أعربها بنفسك»
            <ArrowLeft size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
