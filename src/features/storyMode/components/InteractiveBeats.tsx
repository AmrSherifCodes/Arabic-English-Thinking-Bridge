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
      className="rounded-3xl border-2 p-4 space-y-3.5 shadow-sm"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            <Puzzle size={20} />
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black block" style={{ color: 'var(--accent)' }}>
              كوّن ردّك بنفسك · لـ {beat.speakerName}
            </span>
            <h3 className="text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
              {beat.promptAr}
            </h3>
          </div>
        </div>
        <span
          className="px-2.5 py-1 rounded-full border text-[11px] font-black shrink-0"
          style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
        >
          +{beat.xpBonus} نقطة
        </span>
      </div>

      {showSubtitles && (
        <div
          className="rounded-2xl border px-3 py-2 text-xs font-bold"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          المعنى المطلوب: <span style={{ color: 'var(--ink)' }}>{beat.translationAr}</span>
        </div>
      )}

      {/* Sentence Tray */}
      <div
        dir="ltr"
        data-testid={`story-forge-tray-${beat.id}`}
        className="min-h-[60px] rounded-2xl border-2 border-dashed p-2.5 flex flex-wrap items-center gap-2 text-left transition"
        style={{
          backgroundColor: isSolved ? 'var(--fever-soft)' : 'var(--bg)',
          borderColor: isSolved ? 'var(--fever)' : 'var(--border)',
        }}
      >
        {isSolved ? (
          <span className="text-base font-black px-1" style={{ color: 'var(--fever)' }}>
            {beat.targetSentence}
          </span>
        ) : placedTiles.length === 0 ? (
          <span dir="rtl" className="w-full text-center text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
            اضغط على الكلمات تحت لتركيب جملتك هنا…
          </span>
        ) : (
          placedTiles.map((tile) => (
            <button
              key={`placed-${tile.id}`}
              type="button"
              onClick={() => handleToggleTile(tile)}
              className={`min-h-[48px] px-3 py-1.5 rounded-xl border text-sm font-black cursor-pointer active:scale-95 transition flex flex-col items-start ${getArticleBadgeStyle(
                tile.articleGender
              )}`}
            >
              <span>{tile.text}</span>
              {tile.grammarBadge && (
                <span dir="rtl" className="text-[9px] font-bold">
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
                      ? 'opacity-40 cursor-default'
                      : `cursor-pointer active:scale-95 ${getArticleBadgeStyle(tile.articleGender)}`
                  }`}
                  style={
                    used
                      ? { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                      : undefined
                  }
                >
                  <span>{tile.text}</span>
                  {tile.grammarBadge && (
                    <span dir="rtl" className="text-[10px] font-bold">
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
              className="flex-1 min-h-[48px] px-4 rounded-2xl font-black text-sm cursor-pointer disabled:cursor-not-allowed transition"
              style={
                placedTiles.length === 0
                  ? { backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }
                  : { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
              }
            >
              تحقق من الرد ✓
            </button>

            <button
              type="button"
              onClick={handleHint}
              className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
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
              className="min-h-[48px] min-w-[48px] px-3 rounded-2xl border flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </>
      )}

      {feedbackAr && !isSolved && (
        <div
          data-testid={`story-forge-hint-${beat.id}`}
          className="rounded-2xl border px-3.5 py-2.5 text-xs font-bold leading-relaxed"
          style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
        >
          💬 {feedbackAr}
        </div>
      )}

      {isSolved && (
        <div
          data-testid={`story-forge-success-${beat.id}`}
          className="rounded-2xl border p-3.5 space-y-2.5"
          style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }}
        >
          <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--fever)' }}>
            <CheckCircle2 size={16} />
            <span>عاش! كوّنت الجملة صح (+{beat.xpBonus} نقطة)</span>
          </div>
          <p dir="ltr" className="text-left text-sm font-black" style={{ color: 'var(--ink)' }}>
            {beat.speakerEmoji} {beat.successReactionTarget}
          </p>
          {showSubtitles && (
            <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>{beat.successReactionAr}</p>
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
  { icon: string; tagLabelAr: string }
> = {
  baggage_tag: { icon: '🏷️', tagLabelAr: 'بطاقة أمتعة رسمية' },
  metro_ticket: { icon: '🚇', tagLabelAr: 'شاشة تذكرة المترو' },
  cafe_pharmacy: { icon: '☕', tagLabelAr: 'قائمة وملصق صيدلي' },
  rental_email: { icon: '📩', tagLabelAr: 'رسالة وإشعار رسمي' },
  presentation: { icon: '📊', tagLabelAr: 'شريحة عرض تنفيذي' },
  contract_agenda: { icon: '📜', tagLabelAr: 'وثيقة وبند عقد رسمي' },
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
      className="rounded-3xl border-2 p-4 space-y-3.5 shadow-sm"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-10 h-10 rounded-2xl border flex items-center justify-center text-xl shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)' }}
          >
            {style.icon}
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black flex items-center gap-1" style={{ color: 'var(--gold)' }}>
              <Eye size={13} />
              <span>افحص المشهد · {style.tagLabelAr}</span>
            </span>
            <h3 className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
              {beat.titleAr}
            </h3>
          </div>
        </div>
        <span
          dir="ltr"
          className="px-2.5 py-1 rounded-xl border text-[11px] font-black tracking-wider"
          style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
        >
          {beat.badgeCode}
        </span>
      </div>

      {/* Physical Document / Prop Frame */}
      <div
        className="rounded-2xl border border-dashed p-3 space-y-2.5"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b pb-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <span dir="ltr" className="text-left text-xs font-black" style={{ color: 'var(--ink)' }}>
            {beat.titleTarget}
          </span>
          {beat.propType === 'baggage_tag' && (
            <span dir="ltr" className="font-mono text-[11px] tracking-widest" style={{ color: 'var(--ink-muted)' }}>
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
                className="min-h-[54px] rounded-xl border p-2.5 text-start cursor-pointer transition"
                style={{
                  backgroundColor: active ? 'var(--gold-soft)' : 'var(--surface)',
                  borderColor: active ? 'var(--gold)' : 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-black" style={{ color: 'var(--ink-muted)' }}>
                  <span>{field.labelAr}</span>
                  <span dir="ltr">{field.labelTarget}</span>
                </div>
                <div dir="ltr" className="text-left text-xs sm:text-sm font-black mt-0.5" style={{ color: 'var(--ink)' }}>
                  {field.value}
                </div>
              </button>
            );
          })}
        </div>

        {inspectedField && (
          <div
            className="rounded-xl border px-3 py-2 text-xs font-bold flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <span>🔍 {inspectedField.revealHintAr}</span>
            <button
              type="button"
              onClick={() => void speakText(inspectedField.value, ttsLang, speechRate)}
              aria-label="استمع للنص"
              className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
            >
              <Volume2 size={16} />
            </button>
          </div>
        )}
      </div>

      <p className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>{beat.promptAr}</p>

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
              className="w-full min-h-[52px] rounded-2xl border px-3.5 py-2.5 text-start transition cursor-pointer disabled:cursor-default"
              style={
                isPicked && opt.isCorrect
                  ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }
                  : isPicked && !opt.isCorrect
                    ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
                    : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              <div dir="ltr" className="text-left text-sm font-black">{opt.text}</div>
              {showSubtitles && (
                <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {opt.translationAr}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {resolvedOption && (
        <div
          data-testid={resolvedOption.isCorrect ? `story-prop-success-${beat.id}` : `story-prop-hint-${beat.id}`}
          className="rounded-2xl border p-3 text-xs font-bold space-y-1.5"
          style={
            resolvedOption.isCorrect
              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }
              : { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
          }
        >
          <div>
            {resolvedOption.isCorrect
              ? `✅ ${resolvedOption.feedbackAr} (+${beat.xpBonus} نقطة)`
              : `💡 ${resolvedOption.feedbackAr}`}
          </div>
          {resolvedOption.isCorrect && resolvedOption.reactionTarget && (
            <div dir="ltr" className="text-left text-sm font-black" style={{ color: 'var(--ink)' }}>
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
      className="rounded-3xl border-2 p-4 space-y-3.5 shadow-sm"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
          >
            <Brain size={20} />
          </span>
          <div className="min-w-0">
            <span className="text-xs font-black block" style={{ color: 'var(--gold)' }}>
              {beat.badgeLabelAr ?? 'فخ الترجمة الحرفية 🧠'}
            </span>
            <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {beat.promptAr}
            </h3>
          </div>
        </div>

        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0"
          style={
            isSolved
              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }
              : { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
          }
        >
          🧠 إنقاذ ثقافي (+{beat.xpReward} نقطة)
        </span>
      </div>

      {/* Egyptian Thought Bubble */}
      <div
        className="rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold"
        style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
      >
        💭 في دماغك بالمصري: <span className="font-black">{beat.egyptianThoughtAr}</span>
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
                className="flex-1 min-h-[54px] rounded-2xl border px-4 py-3 text-start transition cursor-pointer disabled:cursor-default"
                style={
                  isPicked && opt.isNatural
                    ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }
                    : isPicked && !opt.isNatural
                      ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
                      : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
                }
              >
                <div dir="ltr" className="text-left text-sm sm:text-base font-black">
                  {opt.text}
                </div>
              </button>

              <button
                type="button"
                onClick={() => void speakText(opt.text, ttsLang, speechRate)}
                aria-label="استمع للتعبير"
                className="min-h-[54px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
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
          className="rounded-2xl border p-3.5 space-y-2.5"
          style={
            isSolved
              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }
              : { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)' }
          }
        >
          {isSolved ? (
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
            >
              <Sparkles size={14} style={{ color: 'var(--gold)' }} />
              <span>
                🧠 إنقاذ ثقافي {alreadyAwarded ? '(مكتسب مسبقاً)' : `(+${beat.xpReward} نقطة)`}
              </span>
            </div>
          ) : (
            <div className="text-xs font-black" style={{ color: 'var(--gold)' }}>
              😄 فخ ظريف! ({resolvedOption.literalTrapAr}) — جرّب التاني:
            </div>
          )}

          <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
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
