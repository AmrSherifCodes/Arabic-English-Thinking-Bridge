// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Eye,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { speakText } from '../../../utils/offlineTts';
import type {
  StoryCulturalTrapBeat,
  StoryCulturalTrapOption,
  StoryForgeBeat,
  StoryForgeTile,
  StoryPropBeat,
  StoryPropOption,
} from '../types';
import { getArticleBadgeStyle } from '../storyEngine';
import { ShadowingControls } from './ShadowingControls';

// ============================================================================
// 1. BUILD-YOUR-REPLY FORGE (`كوّن ردّك بنفسك`)
// ============================================================================

export interface SentenceForgeCardProps {
  beat: StoryForgeBeat;
  ttsLang: string;
  speechRate: number;
  showSubtitles: boolean;
  isSolved: boolean;
  onSolved: (beat: StoryForgeBeat) => void;
}

export const SentenceForgeCard: React.FC<SentenceForgeCardProps> = ({
  beat,
  ttsLang,
  speechRate,
  showSubtitles,
  isSolved,
  onSolved,
}) => {
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [feedbackAr, setFeedbackAr] = useState<string | null>(null);

  const tileById = useMemo(() => {
    const map = new Map<string, StoryForgeTile>();
    for (const tile of beat.tiles) {
      map.set(tile.id, tile);
    }
    return map;
  }, [beat.tiles]);

  const placedTiles = placedTileIds
    .map((id) => tileById.get(id))
    .filter((t): t is StoryForgeTile => Boolean(t));

  const handleToggleTile = (tile: StoryForgeTile) => {
    if (isSolved) return;
    setFeedbackAr(null);
    if (placedTileIds.includes(tile.id)) {
      setPlacedTileIds((prev) => prev.filter((id) => id !== tile.id));
    } else {
      setPlacedTileIds((prev) => [...prev, tile.id]);
    }
  };

  const handleHint = () => {
    if (isSolved) return;
    setFeedbackAr(null);
    const nextIdx = placedTileIds.length;
    if (nextIdx >= beat.correctOrder.length) {
      setFeedbackAr(beat.distractorHintAr);
      return;
    }
    const expectedText = beat.correctOrder[nextIdx];
    const candidate = beat.tiles.find(
      (t) => t.text === expectedText && !placedTileIds.includes(t.id)
    );
    if (candidate) {
      setPlacedTileIds((prev) => [...prev, candidate.id]);
    } else {
      setFeedbackAr(beat.distractorHintAr);
    }
  };

  const handleCheck = () => {
    if (isSolved) return;
    const attempt = placedTiles.map((t) => t.text);
    const matches =
      attempt.length === beat.correctOrder.length &&
      attempt.every((word, idx) => word === beat.correctOrder[idx]);

    if (matches) {
      setFeedbackAr(null);
      onSolved(beat);
    } else {
      setFeedbackAr(`قريبة جداً! ${beat.distractorHintAr}`);
    }
  };

  return (
    <section
      data-testid={`story-forge-${beat.id}`}
      className="rounded-3xl bg-[#131C31] border-2 border-cyan-400/40 p-4 space-y-3.5 shadow-xl"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
            <Puzzle size={20} />
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black text-cyan-300 block">
              كوّن ردّك بنفسك · لـ {beat.speakerName}
            </span>
            <h3 className="text-sm font-black text-[#F8FAFC] leading-snug">{beat.promptAr}</h3>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-black text-cyan-200 shrink-0">
          +{beat.xpBonus} نقطة
        </span>
      </div>

      {showSubtitles && (
        <div className="rounded-2xl bg-[#0B1120]/70 border border-slate-500/20 px-3 py-2 text-xs font-bold text-slate-300">
          المعنى المطلوب: <span className="text-[#F8FAFC]">{beat.translationAr}</span>
        </div>
      )}

      {/* Sentence Tray */}
      <div
        dir="ltr"
        data-testid={`story-forge-tray-${beat.id}`}
        className={`min-h-[60px] rounded-2xl border-2 border-dashed p-2.5 flex flex-wrap items-center gap-2 text-left transition ${
          isSolved
            ? 'bg-emerald-500/15 border-emerald-400/60'
            : 'bg-[#0B1120]/85 border-slate-500/40'
        }`}
      >
        {isSolved ? (
          <span className="text-base font-black text-emerald-200 px-1">{beat.targetSentence}</span>
        ) : placedTiles.length === 0 ? (
          <span dir="rtl" className="w-full text-center text-xs font-bold text-slate-400">
            اضغط على الكلمات تحت لتركيب جملتك هنا…
          </span>
        ) : (
          placedTiles.map((tile) => (
            <button
              key={`placed-${tile.id}`}
              type="button"
              onClick={() => handleToggleTile(tile)}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-sm font-black cursor-pointer active:scale-95 transition flex flex-col items-start ${getArticleBadgeStyle(
                tile.articleGender
              )}`}
            >
              <span>{tile.text}</span>
              {tile.grammarBadge && (
                <span dir="rtl" className="text-[9px] font-bold opacity-85">
                  {tile.grammarBadge}
                </span>
              )}
            </button>
          ))
        )}
      </div>

      {/* Scrambled Word Bank with Article/Grammar Shields */}
      {!isSolved && (
        <>
          <div dir="ltr" className="flex flex-wrap gap-2 justify-start">
            {beat.tiles.map((tile) => {
              const used = placedTileIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  data-testid={`story-forge-tile-${tile.id}`}
                  disabled={used}
                  onClick={() => handleToggleTile(tile)}
                  className={`min-h-[48px] px-3.5 py-2 rounded-2xl border text-sm font-black transition flex flex-col items-start ${
                    used
                      ? 'bg-[#0B1120]/40 border-slate-700/40 text-slate-600 cursor-default'
                      : `cursor-pointer active:scale-95 hover:brightness-110 ${getArticleBadgeStyle(
                          tile.articleGender
                        )}`
                  }`}
                >
                  <span>{tile.text}</span>
                  {tile.grammarBadge && (
                    <span dir="rtl" className="text-[10px] font-bold opacity-85">
                      {tile.grammarBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid={`story-forge-check-${beat.id}`}
              disabled={placedTiles.length === 0}
              onClick={handleCheck}
              className="flex-1 min-h-[48px] px-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-[#1B2742] disabled:text-slate-400 text-[#071318] font-black text-sm cursor-pointer disabled:cursor-not-allowed transition"
            >
              تحقق من الرد ✓
            </button>

            <button
              type="button"
              onClick={handleHint}
              className="min-h-[48px] px-3.5 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-amber-400/35 text-amber-200 text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb size={15} />
              <span>تلميح</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlacedTileIds([]);
                setFeedbackAr(null);
              }}
              aria-label="مسح الكلمات"
              className="min-h-[48px] min-w-[48px] px-3 rounded-2xl bg-[#1B2742] border border-slate-500/30 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </>
      )}

      {feedbackAr && !isSolved && (
        <div
          data-testid={`story-forge-hint-${beat.id}`}
          className="rounded-2xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 text-xs font-bold text-amber-100 leading-relaxed"
        >
          💬 {feedbackAr}
        </div>
      )}

      {isSolved && (
        <div
          data-testid={`story-forge-success-${beat.id}`}
          className="rounded-2xl bg-emerald-500/15 border border-emerald-400/45 p-3.5 space-y-2.5"
        >
          <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
            <CheckCircle2 size={16} />
            <span>عاش! كوّنت الجملة صح (+{beat.xpBonus} نقطة)</span>
          </div>
          <p dir="ltr" className="text-left text-sm font-black text-[#F8FAFC]">
            {beat.speakerEmoji} {beat.successReactionTarget}
          </p>
          {showSubtitles && (
            <p className="text-xs font-bold text-slate-200">{beat.successReactionAr}</p>
          )}
          <ShadowingControls
            text={beat.targetSentence}
            ttsLang={ttsLang}
            speechRate={speechRate}
          />
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 2. INTERACTIVE REAL-WORLD PROP (`افحص المشهد`)
// ============================================================================

const PROP_STYLE_META: Record<
  StoryPropBeat['propType'],
  { icon: string; frameClass: string; headerBg: string; tagLabelAr: string }
> = {
  baggage_tag: {
    icon: '🏷️',
    frameClass: 'border-amber-400/45 bg-gradient-to-br from-amber-500/10 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    tagLabelAr: 'بطاقة أمتعة رسمية',
  },
  metro_ticket: {
    icon: '🚇',
    frameClass: 'border-sky-400/45 bg-gradient-to-br from-sky-500/10 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    tagLabelAr: 'شاشة تذكرة المترو',
  },
  cafe_pharmacy: {
    icon: '☕',
    frameClass: 'border-emerald-400/45 bg-gradient-to-br from-emerald-500/10 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    tagLabelAr: 'قائمة وملصق صيدلي',
  },
  rental_email: {
    icon: '📩',
    frameClass: 'border-indigo-400/45 bg-gradient-to-br from-indigo-500/10 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
    tagLabelAr: 'رسالة وإشعار رسمي',
  },
  presentation: {
    icon: '📊',
    frameClass: 'border-violet-400/45 bg-gradient-to-br from-violet-500/10 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-violet-500/20 text-violet-200 border-violet-400/35',
    tagLabelAr: 'شريحة عرض تنفيذي',
  },
  contract_agenda: {
    icon: '📜',
    frameClass: 'border-amber-300/50 bg-gradient-to-br from-amber-500/15 via-[#0B1120] to-[#131C31]',
    headerBg: 'bg-amber-400/20 text-amber-100 border-amber-300/40',
    tagLabelAr: 'وثيقة وبند عقد رسمي',
  },
};

export interface InteractivePropCardProps {
  beat: StoryPropBeat;
  ttsLang: string;
  speechRate: number;
  showSubtitles: boolean;
  resolvedOption: StoryPropOption | null;
  onSelectOption: (beat: StoryPropBeat, option: StoryPropOption) => void;
}

export const InteractivePropCard: React.FC<InteractivePropCardProps> = ({
  beat,
  ttsLang,
  speechRate,
  showSubtitles,
  resolvedOption,
  onSelectOption,
}) => {
  const [inspectedFieldId, setInspectedFieldId] = useState<string | null>(
    beat.fields[0]?.id ?? null
  );
  const style = PROP_STYLE_META[beat.propType];
  const isSolved = Boolean(resolvedOption?.isCorrect);
  const inspectedField = beat.fields.find((f) => f.id === inspectedFieldId) ?? null;

  return (
    <section
      data-testid={`story-prop-${beat.id}`}
      className={`rounded-3xl border-2 p-4 space-y-3.5 shadow-xl ${style.frameClass}`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-[#1B2742] border border-slate-400/30 flex items-center justify-center text-xl shrink-0">
            {style.icon}
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black text-amber-300 flex items-center gap-1">
              <Eye size={13} />
              <span>افحص المشهد · {style.tagLabelAr}</span>
            </span>
            <h3 className="text-sm font-black text-[#F8FAFC] truncate">{beat.titleAr}</h3>
          </div>
        </div>
        <span
          dir="ltr"
          className={`px-2.5 py-1 rounded-xl border text-[11px] font-black tracking-wider ${style.headerBg}`}
        >
          {beat.badgeCode}
        </span>
      </div>

      {/* Physical Document / Prop Frame */}
      <div className="rounded-2xl bg-[#0B1120]/90 border border-dashed border-slate-400/35 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-600/30 pb-2">
          <span dir="ltr" className="text-left text-xs font-black text-slate-200">
            {beat.titleTarget}
          </span>
          {beat.propType === 'presentation' && (
            <svg viewBox="0 0 64 20" className="w-14 h-5 shrink-0" aria-hidden="true">
              <rect x="4" y="10" width="10" height="10" rx="2" fill="#38BDF8" />
              <rect x="20" y="6" width="10" height="14" rx="2" fill="#A78BFA" />
              <rect x="36" y="2" width="10" height="18" rx="2" fill="#34D399" />
              <rect x="52" y="0" width="10" height="20" rx="2" fill="#FBBF24" />
            </svg>
          )}
          {beat.propType === 'baggage_tag' && (
            <span dir="ltr" className="font-mono text-[11px] tracking-widest text-slate-400">
              ||| || ||| ||
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {beat.fields.map((field) => {
            const active = inspectedFieldId === field.id;
            return (
              <button
                key={field.id}
                type="button"
                data-testid={`story-prop-field-${field.id}`}
                onClick={() => {
                  setInspectedFieldId(field.id);
                  void speakText(field.value, ttsLang, speechRate);
                }}
                className={`min-h-[54px] rounded-xl border p-2.5 text-start cursor-pointer transition ${
                  active
                    ? 'bg-[#1B2742] border-amber-400/65 shadow-md'
                    : 'bg-[#131C31]/80 border-slate-600/35 hover:border-slate-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-black text-slate-400">
                  <span>{field.labelAr}</span>
                  <span dir="ltr">{field.labelTarget}</span>
                </div>
                <div dir="ltr" className="text-left text-xs sm:text-sm font-black text-[#F8FAFC] mt-0.5">
                  {field.value}
                </div>
              </button>
            );
          })}
        </div>

        {inspectedField && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-xs font-bold text-amber-100 flex items-center justify-between gap-2">
            <span>🔍 {inspectedField.revealHintAr}</span>
            <button
              type="button"
              onClick={() => void speakText(inspectedField.value, ttsLang, speechRate)}
              aria-label="استمع للنص"
              className="min-h-[36px] min-w-[36px] rounded-lg bg-[#0B1120]/70 text-emerald-300 flex items-center justify-center cursor-pointer shrink-0"
            >
              <Volume2 size={15} />
            </button>
          </div>
        )}
      </div>

      <p className="text-xs sm:text-sm font-black text-[#F8FAFC]">{beat.promptAr}</p>

      <div className="space-y-2">
        {beat.options.map((opt) => {
          const isPicked = resolvedOption?.id === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`story-prop-option-${opt.id}`}
              disabled={isSolved}
              onClick={() => onSelectOption(beat, opt)}
              className={`w-full min-h-[52px] rounded-2xl border px-3.5 py-2.5 text-start transition cursor-pointer disabled:cursor-default ${
                isPicked && opt.isCorrect
                  ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                  : isPicked && !opt.isCorrect
                    ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                    : 'bg-[#1B2742] hover:bg-[#233254] border-slate-500/30 text-[#F8FAFC]'
              }`}
            >
              <div dir="ltr" className="text-left text-sm font-black">
                {opt.text}
              </div>
              {showSubtitles && (
                <div className="text-xs font-bold text-slate-300 mt-0.5">{opt.translationAr}</div>
              )}
            </button>
          );
        })}
      </div>

      {resolvedOption && (
        <div
          data-testid={resolvedOption.isCorrect ? `story-prop-success-${beat.id}` : `story-prop-hint-${beat.id}`}
          className={`rounded-2xl border p-3 text-xs font-bold space-y-1.5 ${
            resolvedOption.isCorrect
              ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100'
              : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
          }`}
        >
          <div>
            {resolvedOption.isCorrect
              ? `✅ ${resolvedOption.feedbackAr} (+${beat.xpBonus} نقطة)`
              : `💡 ${resolvedOption.feedbackAr}`}
          </div>
          {resolvedOption.isCorrect && resolvedOption.reactionTarget && (
            <div dir="ltr" className="text-left text-sm font-black text-[#F8FAFC]">
              {resolvedOption.reactionTarget}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 3. EGYPTIAN CULTURAL-TRAP SAVE (`فخ الترجمة الحرفية 🧠`)
// ============================================================================

export interface CulturalTrapCardProps {
  beat: StoryCulturalTrapBeat;
  ttsLang: string;
  speechRate: number;
  resolvedOption: StoryCulturalTrapOption | null;
  alreadyAwarded: boolean;
  onSelectOption: (beat: StoryCulturalTrapBeat, option: StoryCulturalTrapOption) => void;
}

export const CulturalTrapCard: React.FC<CulturalTrapCardProps> = ({
  beat,
  ttsLang,
  speechRate,
  resolvedOption,
  alreadyAwarded,
  onSelectOption,
}) => {
  const isSolved = Boolean(resolvedOption?.isNatural);

  return (
    <section
      data-testid={`story-trap-${beat.id}`}
      className="rounded-3xl bg-gradient-to-br from-amber-500/12 via-[#131C31] to-emerald-500/10 border-2 border-amber-400/45 p-4 space-y-3.5 shadow-xl"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
            <Brain size={20} />
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black text-amber-300 block">
              {beat.badgeLabelAr ?? 'فخ الترجمة الحرفية 🧠'}
            </span>
            <h3 className="text-sm font-black text-[#F8FAFC]">{beat.promptAr}</h3>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0 ${
            isSolved
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
          }`}
        >
          🧠 إنقاذ ثقافي (+{beat.xpReward} نقطة)
        </span>
      </div>

      {/* Egyptian Thought Bubble */}
      <div className="rounded-2xl bg-[#0B1120]/80 border border-amber-400/25 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-amber-100">
        💭 في دماغك بالمصري: <span className="text-[#F8FAFC]">{beat.egyptianThoughtAr}</span>
      </div>

      <div className="space-y-2.5">
        {beat.options.map((opt) => {
          const isPicked = resolvedOption?.id === opt.id;
          return (
            <div key={opt.id} className="flex items-stretch gap-2">
              <button
                type="button"
                data-testid={`story-trap-option-${opt.id}`}
                disabled={isSolved}
                onClick={() => onSelectOption(beat, opt)}
                className={`flex-1 min-h-[54px] rounded-2xl border px-4 py-3 text-start transition cursor-pointer disabled:cursor-default ${
                  isPicked && opt.isNatural
                    ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                    : isPicked && !opt.isNatural
                      ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                      : 'bg-[#1B2742] hover:bg-[#233254] border-slate-500/30 text-[#F8FAFC]'
                }`}
              >
                <div dir="ltr" className="text-left text-sm sm:text-base font-black">
                  {opt.text}
                </div>
              </button>

              <button
                type="button"
                onClick={() => void speakText(opt.text, ttsLang, speechRate)}
                aria-label="استمع للتعبير"
                className="min-h-[54px] min-w-[48px] rounded-2xl bg-[#1B2742] border border-slate-500/30 text-emerald-300 flex items-center justify-center cursor-pointer shrink-0"
              >
                <Volume2 size={18} />
              </button>
            </div>
          );
        })}
      </div>

      {resolvedOption && (
        <div
          data-testid={isSolved ? `story-trap-success-${beat.id}` : `story-trap-hint-${beat.id}`}
          className={`rounded-2xl border p-3.5 space-y-2.5 ${
            isSolved
              ? 'bg-emerald-500/15 border-emerald-400/50'
              : 'bg-amber-500/15 border-amber-400/40'
          }`}
        >
          {isSolved ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-xs font-black text-emerald-200">
              <Sparkles size={14} className="text-amber-300" />
              <span>
                🧠 إنقاذ ثقافي {alreadyAwarded ? '(مكتسب مسبقاً)' : `(+${beat.xpReward} نقطة)`}
              </span>
            </div>
          ) : (
            <div className="text-xs font-black text-amber-300">
              😄 فخ ظريف! ({resolvedOption.literalTrapAr}) — جرّب التاني:
            </div>
          )}

          <p className="text-xs sm:text-sm font-bold text-[#F8FAFC] leading-relaxed">
            {resolvedOption.explanationAr}
          </p>

          {isSolved && (
            <ShadowingControls
              text={resolvedOption.text}
              ttsLang={ttsLang}
              speechRate={speechRate}
            />
          )}
        </div>
      )}
    </section>
  );
};
