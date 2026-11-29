// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  RotateCcw,
  ShieldAlert,
  Users,
  Volume2,
} from 'lucide-react';
import { resolveEnding } from '../engine';
import type {
  EndingDebriefNode,
  EndingId,
  StoryState,
  ZombieStoryPack,
} from '../types';

export interface EndingDebriefViewProps {
  node: EndingDebriefNode;
  pack: ZombieStoryPack;
  state: StoryState;
  isArabic: boolean;
  onSpeak: (text: string) => void;
  onReplay: () => void;
  onChangeSetup: () => void;
  onBack: () => void;
}

const ENDING_TONE_STYLES: Record<EndingId, string> = {
  dawn_over_harbor: 'from-amber-950/60 via-[#121C26] to-emerald-950/40 border-amber-400/60',
  the_heavy_coat: 'from-slate-900 via-[#151B24] to-amber-950/30 border-slate-400/50',
  cold_water: 'from-slate-950 via-[#0F172A] to-cyan-950/40 border-cyan-500/40',
  the_empty_ticket: 'from-rose-950/70 via-[#180E14] to-slate-950 border-rose-500/60',
};

const STATUS_BADGE: Record<string, { ar: string; en: string; cls: string }> = {
  alive: {
    ar: 'على قيد الحياة',
    en: 'Alive',
    cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  injured: {
    ar: 'مصاب',
    en: 'Injured',
    cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  },
  separated: {
    ar: 'مفقود / منفصل',
    en: 'Separated',
    cls: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
  },
  dead: {
    ar: 'فُقد',
    en: 'Lost',
    cls: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  },
};

export const EndingDebriefView: React.FC<EndingDebriefViewProps> = ({
  node,
  pack,
  state,
  isArabic,
  onSpeak,
  onReplay,
  onChangeSetup,
  onBack,
}) => {
  const endingId = resolveEnding(state);
  const ending = node.endings[endingId];
  const [selectedVocab, setSelectedVocab] = useState<string | null>(null);

  const trackedFlags = state.memoryFlags.filter((f) => Boolean(pack.flagSummaries[f]));
  const timeoutCount = state.history.filter((h) => h.timedOut).length;

  return (
    <div data-testid="zombie-ending-debrief" className="space-y-4 pb-8">
      {/* Ending Hero Banner */}
      <section
        className={`rounded-3xl border bg-gradient-to-br p-5 space-y-3.5 shadow-2xl ${ENDING_TONE_STYLES[endingId]}`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500 text-[#0B1120] inline-flex items-center gap-1.5">
            <Award size={14} />
            <span>
              {isArabic
                ? `النهاية ${ending.code} من ٤`
                : `Ending ${ending.code} of 4`}
            </span>
          </span>
          <span className="text-xs font-bold text-slate-300">
            {isArabic
              ? `اكتشفت ${state.completedEndings.length} / ٤ نهايات`
              : `${state.completedEndings.length} / 4 endings unlocked`}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-[#F8FAFC]">
          {isArabic ? ending.titleAr : ending.titleTarget}
        </h2>
        <div className="text-xs font-black text-amber-300">
          {isArabic ? ending.taglineAr : ending.taglineTarget}
        </div>

        <p dir="ltr" className="text-left text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
          {ending.epilogueTarget}
        </p>
        <p dir="rtl" className="text-right text-xs sm:text-sm font-bold text-slate-300 leading-relaxed border-t border-white/10 pt-2.5">
          {ending.epilogueAr}
        </p>

        <div className="rounded-2xl bg-[#0A1018]/85 border border-amber-400/30 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-amber-300">
              {isArabic ? 'آخر كلمة من لينا' : 'Lina'}
            </span>
            <button
              type="button"
              onClick={() => onSpeak(ending.linaFinalQuoteTarget)}
              className="min-h-[40px] px-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <Volume2 size={14} />
              <span>{isArabic ? 'استمع' : 'Speak'}</span>
            </button>
          </div>
          <p dir="ltr" className="text-left text-sm font-black text-white">
            {ending.linaFinalQuoteTarget}
          </p>
          <p dir="rtl" className="text-right text-xs font-bold text-slate-300">
            {ending.linaFinalQuoteAr}
          </p>
        </div>
      </section>

      {/* Final Survival Metrics & Companion Fates */}
      <section className="rounded-3xl bg-[#111824] border border-slate-700/60 p-4 space-y-3">
        <h3 className="text-sm font-black text-[#F8FAFC] flex items-center gap-2">
          <Users size={16} className="text-amber-300" />
          <span>{isArabic ? 'مصير المرافقين والإمدادات' : 'Companion Fates & Status'}</span>
        </h3>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#0B1120] border border-slate-700/60 p-2.5">
            <div className="text-[11px] font-bold text-slate-400">
              {isArabic ? 'ثقة لينا' : 'Trust'}
            </div>
            <div className="text-base font-black text-emerald-300 tabular-nums">
              {state.trust}%
            </div>
          </div>
          <div className="rounded-2xl bg-[#0B1120] border border-slate-700/60 p-2.5">
            <div className="text-[11px] font-bold text-slate-400">
              {isArabic ? 'التأهب' : 'Alert'}
            </div>
            <div className="text-base font-black text-rose-300 tabular-nums">
              {state.alertLevel}%
            </div>
          </div>
          <div className="rounded-2xl bg-[#0B1120] border border-slate-700/60 p-2.5">
            <div className="text-[11px] font-bold text-slate-400">
              {isArabic ? 'لحظات صمت' : 'Timeouts'}
            </div>
            <div className="text-base font-black text-amber-300 tabular-nums">
              {timeoutCount}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'lina', ar: 'لينا', en: 'Lina' },
              { id: 'nadia', ar: 'د. نادية', en: 'Dr. Nadia' },
              { id: 'sami', ar: 'سامي', en: 'Sami' },
            ] as const
          ).map((c) => {
            const st = state.companions[c.id] || 'alive';
            const badge = STATUS_BADGE[st] || STATUS_BADGE.alive;
            return (
              <div
                key={c.id}
                className="rounded-2xl bg-[#0B1120] border border-slate-700/60 p-2.5 text-center space-y-1"
              >
                <div className="text-xs font-black text-[#F8FAFC]">
                  {isArabic ? c.ar : c.en}
                </div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black border ${badge.cls}`}
                >
                  {isArabic ? badge.ar : badge.en}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Telltale Choices & Consequences Ledger */}
      <section className="rounded-3xl bg-[#111824] border border-slate-700/60 p-4 space-y-3">
        <h3 className="text-sm font-black text-[#F8FAFC] flex items-center gap-2">
          <ShieldAlert size={16} className="text-amber-300" />
          <span>
            {isArabic ? 'اختياراتك وعواقبها' : 'Your Choices & Consequences'}
          </span>
        </h3>

        {trackedFlags.length === 0 ? (
          <p className="text-xs text-slate-400 font-bold">
            {isArabic ? 'أكملت العبور بهدوء.' : 'You completed the crossing quietly.'}
          </p>
        ) : (
          <div className="space-y-2">
            {trackedFlags.map((flag) => {
              const info = pack.flagSummaries[flag];
              return (
                <div
                  key={flag}
                  className="rounded-2xl bg-[#0B1120] border border-slate-700/60 p-3 space-y-1"
                >
                  <div className="text-xs font-black text-amber-300">
                    {isArabic ? info.labelAr : info.labelEn}
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    {isArabic ? info.consequenceAr : info.consequenceEn}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Vocabulary Mastered Under Pressure */}
      <section className="rounded-3xl bg-[#111824] border border-slate-700/60 p-4 space-y-3">
        <h3 className="text-sm font-black text-[#F8FAFC] flex items-center gap-2">
          <BookOpen size={16} className="text-emerald-300" />
          <span>
            {isArabic
              ? `كلمات أتقنتها تحت الضغط (${state.wordsMasteredUnderPressure.length})`
              : `Vocabulary Mastered Under Pressure (${state.wordsMasteredUnderPressure.length})`}
          </span>
        </h3>

        {state.wordsMasteredUnderPressure.length === 0 ? (
          <p className="text-xs font-bold text-slate-400">
            {isArabic
              ? 'العب بجولات أسرع لجمع مفردات النجاة.'
              : 'Make active decisions to collect survival vocabulary.'}
          </p>
        ) : (
          <>
            <div dir="ltr" className="flex flex-wrap gap-2">
              {state.wordsMasteredUnderPressure.map((word) => {
                const active = selectedVocab === word;
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => {
                      setSelectedVocab(word);
                      onSpeak(word);
                    }}
                    className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                      active
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : 'bg-[#0B1120] border-slate-600/60 text-amber-200 hover:border-amber-400'
                    }`}
                  >
                    <Volume2 size={13} />
                    <span>{word}</span>
                  </button>
                );
              })}
            </div>
            {selectedVocab && pack.vocabGlossary[selectedVocab] && (
              <div className="rounded-2xl bg-[#0B1120] border border-emerald-400/40 p-3 text-xs font-bold text-emerald-200">
                <span dir="ltr" className="font-black text-white">
                  {selectedVocab}
                </span>{' '}
                — {pack.vocabGlossary[selectedVocab].glossAr}
                {pack.vocabGlossary[selectedVocab].noteAr && (
                  <span className="block text-amber-300 mt-0.5">
                    {pack.vocabGlossary[selectedVocab].noteAr}
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* Action Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          data-testid="zombie-replay-btn"
          onClick={onReplay}
          className="min-h-[52px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={16} />
          <span>{isArabic ? 'العب مساراً جديداً' : 'Replay Crossing'}</span>
        </button>

        <button
          type="button"
          onClick={onChangeSetup}
          className="min-h-[52px] px-4 rounded-2xl bg-[#151E2B] hover:bg-[#1C2838] border border-slate-600/50 text-slate-100 font-black text-sm cursor-pointer"
        >
          {isArabic ? 'تغيير اللغة / المستوى' : 'Change Language / CEFR'}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="min-h-[52px] px-4 rounded-2xl bg-[#0F1520] hover:bg-[#172030] border border-slate-700/60 text-slate-300 font-black text-sm cursor-pointer"
        >
          {isArabic ? 'العودة للتطبيق' : 'Return to App'}
        </button>
      </div>
    </div>
  );
};
