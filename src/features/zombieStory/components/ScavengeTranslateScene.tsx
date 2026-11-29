// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Biohazard,
  ChevronLeft,
  FlaskConical,
  Lock,
  Volume2,
} from 'lucide-react';
import { getHintPolicy, getTimerSecondsForLevel } from '../engine';
import type {
  CefrLevel,
  ScavengeOption,
  ScavengeTranslateNode,
  TimedOutcome,
} from '../types';
import { TensionTimerBar } from './TensionTimerBar';

export interface ScavengeTranslateSceneProps {
  node: ScavengeTranslateNode;
  cefrLevel: CefrLevel;
  sfxEnabled: boolean;
  isArabic: boolean;
  committedOutcome: {
    outcomeTarget: string;
    outcomeAr: string;
    timedOut: boolean;
    isCorrect: boolean;
  } | null;
  onSpeak: (text: string) => void;
  onSelectOption: (option: ScavengeOption) => void;
  onTimeout: (outcome: TimedOutcome) => void;
  onContinue: () => void;
}

export const ScavengeTranslateScene: React.FC<ScavengeTranslateSceneProps> = ({
  node,
  cefrLevel,
  sfxEnabled,
  isArabic,
  committedOutcome,
  onSpeak,
  onSelectOption,
  onTimeout,
  onContinue,
}) => {
  const hintPolicy = getHintPolicy(cefrLevel);
  const timerSeconds = getTimerSecondsForLevel(cefrLevel);
  const isResolved = committedOutcome !== null;
  const isImmersion = hintPolicy === 'immersion' && !isResolved;
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const artifactText =
    (cefrLevel === 'B2' || cefrLevel === 'C1') && node.b2C1ArtifactTextTarget
      ? node.b2C1ArtifactTextTarget
      : node.artifactTextTarget;

  const isBottle = node.propStyle === 'medicine_bottle';
  const hintsToRender =
    hintPolicy === 'full'
      ? node.wordHints
      : hintPolicy === 'keywords'
        ? node.wordHints.filter((h) => h.isKeyWord)
        : [];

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

      <section className="rounded-3xl bg-[#111824]/95 border border-slate-700/60 p-4 space-y-3 shadow-xl">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/15 border border-amber-400/35 text-amber-200 inline-block">
          {isArabic ? node.locationAr : node.locationTarget}
        </span>

        <p dir="ltr" className="text-left text-sm sm:text-base font-semibold text-slate-200 leading-relaxed">
          {node.sceneNarrationTarget}
        </p>

        {!isImmersion && (
          <p dir="rtl" className="text-right text-xs sm:text-sm font-bold text-slate-300 leading-relaxed">
            {node.sceneNarrationAr}
          </p>
        )}
      </section>

      {/* Diegetic Artifact Card: Medicine Bottle Label OR Steel Biohazard Door */}
      <section
        className={`rounded-3xl border-2 p-4 sm:p-5 space-y-3 shadow-2xl ${
          isBottle
            ? 'bg-[#EAE3D2] border-amber-700/60 text-[#1C1917]'
            : 'bg-[#1A2029] border-rose-500/50 text-[#F8FAFC]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {isBottle ? (
              <FlaskConical size={20} className="text-amber-800 shrink-0" />
            ) : (
              <Biohazard size={20} className="text-rose-400 shrink-0" />
            )}
            <span className="text-xs font-black tracking-widest uppercase">
              {node.artifactTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSpeak(artifactText)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 ${
              isBottle
                ? 'bg-amber-800/10 border-amber-900/30 text-amber-950'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
            }`}
          >
            <Volume2 size={15} />
            <span>{isArabic ? 'اقرأ' : 'Read'}</span>
          </button>
        </div>

        <div
          dir="ltr"
          className={`text-left text-sm sm:text-base font-black p-3 rounded-2xl border ${
            isBottle
              ? 'bg-white/75 border-amber-900/20 text-[#1C1917]'
              : 'bg-[#0C1016] border-rose-500/30 text-amber-100'
          }`}
        >
          {artifactText}
          {node.artifactSubtextTarget && (
            <div className="text-xs font-bold opacity-75 mt-1">
              {node.artifactSubtextTarget}
            </div>
          )}
        </div>

        {isImmersion ? (
          <div className="rounded-xl bg-black/30 px-3 py-2 flex items-center gap-2 text-xs font-bold text-slate-300">
            <Lock size={14} className="text-rose-400 shrink-0" />
            <span>
              {isArabic
                ? `وضع الانغماس (${cefrLevel}): لا توجد تلميحات عربية أثناء التوقيت`
                : `Immersion (${cefrLevel}): No Arabic hints while timer is active`}
            </span>
          </div>
        ) : (
          hintsToRender.length > 0 && (
            <div dir="rtl" className="flex flex-wrap gap-2">
              {hintsToRender.map((hint) => {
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
                    className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      isBottle
                        ? 'bg-white/80 border-amber-800/30 text-[#1C1917]'
                        : 'bg-[#0B1120] border-amber-400/35 text-slate-100'
                    }`}
                  >
                    <span dir="ltr" className="font-black">
                      {hint.word}
                    </span>
                    <span className="mx-1.5 opacity-85">
                      {shown
                        ? `— ${hint.glossAr}`
                        : isArabic
                          ? '(اضغط للمعنى)'
                          : '(tap)'}
                    </span>
                  </button>
                );
              })}
            </div>
          )
        )}
      </section>

      {/* Scavenge Options OR Result */}
      {!isResolved ? (
        <section className="space-y-2.5">
          <div className="text-xs font-black text-amber-300 px-1">
            {isArabic ? node.promptAr : node.promptEn}
          </div>
          {node.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`zombie-scavenge-${opt.id}`}
              onClick={() => onSelectOption(opt)}
              className="w-full min-h-[54px] p-3.5 rounded-2xl bg-[#151E2B] hover:bg-[#1C2838] border border-slate-600/50 hover:border-amber-400/70 text-start cursor-pointer active:scale-[0.98] transition space-y-1 shadow-lg"
            >
              <div dir="ltr" className="text-left text-sm sm:text-base font-black text-[#F8FAFC]">
                {opt.labelTarget}
              </div>
              {hintPolicy === 'full' && (
                <div dir="rtl" className="text-right text-xs font-bold text-slate-300">
                  {opt.labelAr}
                </div>
              )}
            </button>
          ))}
        </section>
      ) : (
        <section
          data-testid="zombie-outcome-card"
          className={`rounded-3xl border p-4 sm:p-5 space-y-3 shadow-2xl ${
            committedOutcome.isCorrect
              ? 'bg-[#122026] border-emerald-500/50'
              : 'bg-[#221016] border-rose-500/60'
          }`}
        >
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
