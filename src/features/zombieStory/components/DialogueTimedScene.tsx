// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, Eye, EyeOff, Lock, Volume2 } from 'lucide-react';
import { getHintPolicy, getTimerSecondsForLevel } from '../engine';
import type {
  CefrLevel,
  DialogueChoice,
  DialogueTimedNode,
  TimedOutcome,
  WordHint,
} from '../types';
import { TensionTimerBar } from './TensionTimerBar';

export interface DialogueTimedSceneProps {
  node: DialogueTimedNode;
  cefrLevel: CefrLevel;
  ttsLang: string;
  ttsEnabled: boolean;
  sfxEnabled: boolean;
  isArabic: boolean;
  memoryFlags: string[];
  committedOutcome: {
    outcomeTarget: string;
    outcomeAr: string;
    timedOut: boolean;
    choiceId: string;
  } | null;
  onSpeak: (text: string) => void;
  onSelectChoice: (choice: DialogueChoice) => void;
  onTimeout: (outcome: TimedOutcome) => void;
  onContinue: () => void;
}

export const DialogueTimedScene: React.FC<DialogueTimedSceneProps> = ({
  node,
  cefrLevel,
  ttsEnabled,
  sfxEnabled,
  isArabic,
  memoryFlags,
  committedOutcome,
  onSpeak,
  onSelectChoice,
  onTimeout,
  onContinue,
}) => {
  const hintPolicy = getHintPolicy(cefrLevel);
  const timerSeconds = getTimerSecondsForLevel(cefrLevel);
  const isResolved = committedOutcome !== null;

  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState<boolean>(hintPolicy === 'full');

  const visibleHints: WordHint[] =
    hintPolicy === 'full'
      ? node.wordHints
      : hintPolicy === 'keywords'
        ? node.wordHints.filter((h) => h.isKeyWord)
        : [];

  const activeCallback = node.memoryCallbacks?.find((cb) =>
    memoryFlags.includes(cb.requiresFlag)
  );

  const hintsLocked = hintPolicy === 'immersion' && !isResolved;

  return (
    <div className="space-y-4">
      <TensionTimerBar
        durationSeconds={timerSeconds}
        active={!isResolved}
        timerKey={node.id}
        sfxEnabled={sfxEnabled}
        isArabic={isArabic}
        onExpire={() => onTimeout(node.onTimeout)}
      />

      {/* Atmospheric Narration Card */}
      <section className="rounded-3xl bg-[#111824]/95 border border-slate-700/60 p-4 sm:p-5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/15 border border-amber-400/35 text-amber-200">
            {isArabic ? node.locationAr : node.locationTarget}
          </span>
          <span className="text-[11px] font-bold text-slate-400">
            {isArabic ? `المستوى ${cefrLevel}` : `CEFR ${cefrLevel}`}
          </span>
        </div>

        <p dir="ltr" className="text-left text-sm sm:text-base font-semibold text-slate-200 leading-relaxed">
          {node.narrationTarget}
        </p>

        {(!hintsLocked || isResolved) && (
          <p dir="rtl" className="text-right text-xs sm:text-sm font-bold text-slate-300/90 leading-relaxed border-t border-slate-800 pt-2.5">
            {node.narrationAr}
          </p>
        )}

        {activeCallback && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 px-3.5 py-2.5 text-xs font-bold text-amber-200">
            {isArabic ? activeCallback.textAr : activeCallback.textEn}
          </div>
        )}
      </section>

      {/* Speaker Dialogue Block */}
      <section className="rounded-3xl bg-[#0E1520] border border-amber-500/30 p-4 sm:p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-black text-amber-300">
              {isArabic ? node.speakerNameAr : node.speakerName}
            </div>
            <div className="text-[11px] font-bold text-slate-400">
              {node.speakerRoleAr}
            </div>
          </div>

          <button
            type="button"
            data-testid="zombie-speak-line-btn"
            onClick={() => onSpeak(node.speakerLineTarget)}
            className="min-h-[48px] px-3.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 transition"
          >
            <Volume2 size={16} />
            <span>{ttsEnabled ? (isArabic ? 'استمع' : 'Listen') : isArabic ? 'نطق' : 'Speak'}</span>
          </button>
        </div>

        <blockquote
          dir="ltr"
          className="text-left text-base sm:text-lg font-black text-[#F8FAFC] leading-relaxed"
        >
          {node.speakerLineTarget}
        </blockquote>

        {/* CEFR-Scaled Arabic Hint Drawer */}
        {hintsLocked ? (
          <div className="rounded-2xl bg-slate-900/90 border border-slate-700/60 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-slate-400">
            <Lock size={14} className="text-rose-400 shrink-0" />
            <span>
              {isArabic
                ? `وضع الانغماس (${cefrLevel}): التلميح العربي مقفول أثناء العد التنازلي`
                : `Immersion Mode (${cefrLevel}): Arabic hints locked during active timer`}
            </span>
          </div>
        ) : (
          <div dir="rtl" className="rounded-2xl bg-[#141E2E] border border-slate-700/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="w-full min-h-[48px] px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-black text-amber-200 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                {drawerOpen ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>
                  {isArabic
                    ? hintPolicy === 'keywords'
                      ? 'تلميح الكلمات المفتاحية'
                      : 'المساعد العربي والكلمات'
                    : 'Arabic Scaffolding & Hints'}
                </span>
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform ${drawerOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {drawerOpen && (
              <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-slate-700/50 pt-2.5">
                {(hintPolicy === 'full' || isResolved) && (
                  <p className="text-xs sm:text-sm font-bold text-slate-200 leading-relaxed">
                    {node.speakerLineAr}
                  </p>
                )}

                {visibleHints.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {visibleHints.map((hint) => {
                      const shown = Boolean(revealedHints[hint.word]);
                      return (
                        <button
                          key={hint.word}
                          type="button"
                          onClick={() =>
                            setRevealedHints((prev) => ({
                              ...prev,
                              [hint.word]: !prev[hint.word],
                            }))
                          }
                          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[#0B1120] border border-amber-400/35 text-xs font-bold text-start cursor-pointer transition hover:border-amber-400"
                        >
                          <span dir="ltr" className="text-amber-300 font-black">
                            {hint.word}
                          </span>
                          {shown ? (
                            <span className="text-emerald-300 mx-1.5">
                              — {hint.glossAr}
                              {hint.grammarNoteAr ? ` (${hint.grammarNoteAr})` : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400 mx-1.5">
                              {isArabic ? '(اضغط للمعنى)' : '(tap)'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Telltale Lower-Third Choices OR Irreversible Consequence */}
      {!isResolved ? (
        <section className="space-y-2.5" aria-label={isArabic ? 'خيارات الحوار' : 'Dialogue Choices'}>
          {node.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              data-testid={`zombie-choice-${choice.id}`}
              onClick={() => onSelectChoice(choice)}
              className="w-full min-h-[56px] p-3.5 rounded-2xl bg-[#151E2B] hover:bg-[#1C2838] border border-slate-600/50 hover:border-amber-400/70 text-start transition active:scale-[0.98] cursor-pointer space-y-1 shadow-lg"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  {isArabic ? choice.toneTagAr : choice.toneTagEn}
                </span>
              </div>
              <div dir="ltr" className="text-left text-sm sm:text-base font-black text-[#F8FAFC] leading-snug">
                {choice.textTarget}
              </div>
              {hintPolicy === 'full' && (
                <div dir="rtl" className="text-right text-xs font-bold text-slate-300">
                  {choice.textAr}
                </div>
              )}
            </button>
          ))}
        </section>
      ) : (
        <section
          data-testid="zombie-outcome-card"
          className={`rounded-3xl border p-4 sm:p-5 space-y-3 shadow-2xl ${
            committedOutcome.timedOut
              ? 'bg-[#221016] border-rose-500/60'
              : 'bg-[#122026] border-emerald-500/50'
          }`}
        >
          <div className="text-xs font-black uppercase tracking-wide text-amber-300">
            {committedOutcome.timedOut
              ? isArabic
                ? 'انتهى الوقت — التزمت الصمت'
                : 'Time Expired — Silence Committed'
              : isArabic
                ? 'نتيجة قرارك (لا رجعة فيها)'
                : 'Outcome (Irreversible)'}
          </div>
          <p dir="ltr" className="text-left text-sm sm:text-base font-bold text-[#F8FAFC] leading-relaxed">
            {committedOutcome.outcomeTarget}
          </p>
          <p dir="rtl" className="text-right text-xs sm:text-sm font-bold text-slate-200 leading-relaxed">
            {committedOutcome.outcomeAr}
          </p>
          <button
            type="button"
            data-testid="zombie-continue-btn"
            onClick={onContinue}
            className="w-full min-h-[52px] px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <span>{isArabic ? 'المتابعة' : 'Continue'}</span>
            <ChevronLeft size={18} />
          </button>
        </section>
      )}
    </div>
  );
};
