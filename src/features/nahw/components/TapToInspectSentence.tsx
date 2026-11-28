// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect } from 'react';
import { Lightbulb, Sparkles, X } from 'lucide-react';
import type { AnalyzedWord, AnnotatedSentence } from '../types';
import { CASE_STYLE_MAP } from '../nahwEngine';

interface TapToInspectSentenceProps {
  sentence: AnnotatedSentence;
  selectedWord: AnalyzedWord | null;
  onSelectWord: (word: AnalyzedWord) => void;
  compact?: boolean;
}

export function TapToInspectSentence({
  sentence,
  selectedWord,
  onSelectWord,
  compact = false,
}: TapToInspectSentenceProps) {
  return (
    <div
      className="w-full rounded-2xl border border-slate-400/15 bg-[#0B1120]/80 p-3.5 sm:p-4"
      dir="rtl"
      lang="ar"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
          <Sparkles size={14} className="shrink-0" />
          اضغط على أي كلمة لكشف إعرابها
        </span>
        {sentence.source && (
          <span className="rounded-full border border-slate-400/20 bg-[#131C31] px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
            {sentence.source}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {sentence.words.map((word, idx) => {
          const style = CASE_STYLE_MAP[word.grammaticalCase];
          const isSelected =
            selectedWord?.text === word.text && selectedWord?.formalIrab === word.formalIrab;

          return (
            <button
              key={`${sentence.id}-w-${idx}`}
              type="button"
              onClick={() => onSelectWord(word)}
              className={`min-h-[48px] rounded-xl border px-3.5 py-2 text-right transition-all cursor-pointer active:scale-[0.97] ${style.bgClass} ${style.borderClass} ${style.textClass} ${
                isSelected ? `ring-2 ${style.ringClass} shadow-lg` : 'hover:brightness-110'
              }`}
              aria-label={`${word.text} — ${style.shortAr} — اضغط لعرض الإعراب`}
            >
              <span
                className={`block font-bold leading-relaxed ${
                  compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
                }`}
              >
                {word.text}
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold opacity-90">
                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dotClass}`} />
                {style.shortAr}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface IrabInspectorPopoverProps {
  word: AnalyzedWord | null;
  onClose: () => void;
}

export function IrabInspectorPopover({ word, onClose }: IrabInspectorPopoverProps) {
  useEffect(() => {
    if (!word) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [word, onClose]);

  if (!word) return null;

  const style = CASE_STYLE_MAP[word.grammaticalCase];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="مُحلِّل الإعراب التفاعلي"
      dir="rtl"
      lang="ar"
    >
      <div
        className="w-full max-w-lg rounded-3xl border bg-[#131C31] p-4 sm:p-5 shadow-2xl"
        style={{ borderColor: style.hex }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl sm:text-3xl font-black text-[#F8FAFC] leading-relaxed">
                {word.text}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-extrabold ${style.bgClass} ${style.borderClass} ${style.textClass}`}
              >
                <span className={`h-2 w-2 rounded-full ${style.dotClass}`} />
                {style.labelAr}
              </span>
              <span className="rounded-full bg-[#1B2742] px-2.5 py-1 text-xs font-bold text-slate-200">
                {word.role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] min-w-[48px] shrink-0 rounded-2xl border border-slate-400/20 bg-[#0B1120] text-slate-200 flex items-center justify-center cursor-pointer hover:bg-[#1B2742]"
            aria-label="إغلاق نافذة الإعراب"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-3.5">
            <div className="text-[11px] font-extrabold text-emerald-400 mb-1">
              الإعراب الرسمي الدقيق
            </div>
            <p className="text-sm sm:text-base font-bold text-[#F8FAFC] leading-relaxed break-words">
              {word.formalIrab}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#131C31] px-2.5 py-1 text-xs font-bold text-slate-300">
              <span>العلامة:</span>
              <span className={style.textClass}>{word.sign}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300 mb-1">
              <Lightbulb size={15} className="shrink-0" />
              ليه كده؟ (ببساطة بالمصري)
            </div>
            <p className="text-sm font-semibold text-amber-50 leading-relaxed break-words">
              {word.egyptianHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CaseColorLegend() {
  const cases = ['marfu', 'mansub', 'majrur', 'majzum'] as const;
  return (
    <div
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-400/15 bg-[#131C31] px-3 py-2.5"
      dir="rtl"
      lang="ar"
    >
      <span className="text-xs font-extrabold text-slate-300 ml-1">دليل الألوان:</span>
      {cases.map((c) => {
        const meta = CASE_STYLE_MAP[c];
        return (
          <span
            key={c}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
            {meta.shortAr}
          </span>
        );
      })}
    </div>
  );
}
