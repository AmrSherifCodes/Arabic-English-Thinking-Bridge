// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ArrowDown, Check, Lightbulb, RotateCw, User, Volume2, X } from 'lucide-react';
import { haptics } from '../../../utils/haptics';
import { getPhrasePhoneticAr } from '../../../utils/arabicPhonetics';
import type { MentalModelContrastCard, DialogueTurn } from '../engine/types';

export type GrammarRole = 'subject' | 'bridge' | 'action' | 'other';

const SUBJECT_WORDS = new Set([
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that',
]);

const BRIDGE_WORDS = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', "don't", "doesn't", "didn't",
  'have', 'has', 'had', "haven't", "hasn't", "hadn't",
  'will', "won't", 'would', 'can', "can't", 'could', 'should', 'must', 'may', 'might',
  "i'm", "you're", "he's", "she's", "it's", "we're", "they're", "isn't", "aren't", "wasn't", "weren't",
]);

const ACTION_WORDS = new Set([
  'go', 'going', 'went', 'work', 'working', 'worked', 'eat', 'eating', 'ate', 'drink', 'drinking',
  'live', 'living', 'study', 'studying', 'speak', 'speaking', 'want', 'need', 'like', 'love',
  'have', 'make', 'take', 'buy', 'bought', 'see', 'saw', 'play', 'playing', 'read', 'reading',
  'write', 'writing', 'run', 'walk', 'sleep', 'cook', 'help', 'meet', 'send', 'call', 'know', 'think',
]);

export function classifyGrammarRole(rawWord: string, index: number): GrammarRole {
  const clean = rawWord.replace(/[.,!?;:"()]/g, '').toLowerCase();
  if (!clean) return 'other';
  if (BRIDGE_WORDS.has(clean)) return 'bridge';
  if (SUBJECT_WORDS.has(clean) || index === 0) return 'subject';
  if (ACTION_WORDS.has(clean) || clean.endsWith('ing') || clean.endsWith('ed')) return 'action';
  return 'other';
}

export function ColorGrammarText({ sentence }: { sentence: string }) {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const isRtlSentence = /[\u0600-\u06FF]/.test(sentence);
  return (
    <span
      dir={isRtlSentence ? 'rtl' : 'ltr'}
      className="inline-flex flex-wrap items-baseline justify-center"
      style={{ unicodeBidi: 'isolate' }}
    >
      {words.map((tok, i) => {
        const role = classifyGrammarRole(tok, i);
        const cls =
          role === 'bridge'
            ? 'tb-grammar-bridge font-black underline decoration-2 underline-offset-4'
            : role === 'action'
              ? 'tb-grammar-action font-black'
              : 'tb-grammar-subject font-bold';
        return (
          <React.Fragment key={`${tok}-${i}`}>
            <span className={cls}>{tok}</span>
            {i < words.length - 1 ? <span>&nbsp;</span> : null}
          </React.Fragment>
        );
      })}
    </span>
  );
}

/**
 * Stage 1 interactive visual "Thinking Bridge" card:
 * Arabic row -> animated terracotta bridge slot -> English row with color grammar.
 */
export function ThinkingBridgeCard({
  card,
  isArabic,
  onSpeak,
}: {
  card: MentalModelContrastCard;
  isArabic: boolean;
  onSpeak: (text: string, rate?: number) => void;
}) {
  const words = card.nativeTarget.split(/\s+/).filter(Boolean);
  const bridgeWord = words.find((w) => BRIDGE_WORDS.has(w.replace(/[.,!?;:]/g, '').toLowerCase())) || words[1] || words[0] || '';
  const presentRoles = new Set(words.map((w, idx) => classifyGrammarRole(w, idx)));
  const hasSubject = presentRoles.has('subject') || presentRoles.has('other');
  const hasBridge = presentRoles.has('bridge');
  const hasAction = presentRoles.has('action');
  const thoughtIsArabic = /[\u0600-\u06FF]/.test(card.arabicThought);
  const targetIsArabic = /[\u0600-\u06FF]/.test(card.nativeTarget);

  return (
    <div
      data-testid="thinking-bridge-visual-card"
      className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-3 border-2"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
          {isArabic ? 'جسر التفكير البصري' : 'Visual Thinking Bridge'}
        </span>
        <div className="flex items-center gap-2.5 text-[10px] font-black">
          {hasSubject && (
            <span className="inline-flex items-center gap-1 tb-grammar-subject">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: 'var(--ink)' }} aria-hidden="true" />
              <span>{isArabic ? 'الفاعل' : 'Subject'}</span>
            </span>
          )}
          {hasBridge && (
            <span className="inline-flex items-center gap-1 tb-grammar-bridge">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: 'var(--accent)' }} aria-hidden="true" />
              <span>{isArabic ? 'الجسر' : 'Bridge'}</span>
            </span>
          )}
          {hasAction && (
            <span className="inline-flex items-center gap-1 tb-grammar-action">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: 'var(--fever)' }} aria-hidden="true" />
              <span>{isArabic ? 'الفعل' : 'Action'}</span>
            </span>
          )}
        </div>
      </div>

      {/* Thought Row */}
      <div
        dir={thoughtIsArabic ? 'rtl' : 'ltr'}
        className="rounded-2xl px-3.5 py-2.5 border text-center"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <span className="text-[10px] font-black block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
          {thoughtIsArabic
            ? isArabic
              ? 'في عقلك بالعربي'
              : 'Arabic Thought'
            : isArabic
              ? 'الفكرة الأصلية'
              : 'Your Thought'}
        </span>
        <span className="text-sm sm:text-base font-black" style={{ color: 'var(--ink)' }}>
          {card.arabicThought}
        </span>
      </div>

      {/* Animated Terracotta Bridge Slot */}
      <div className="flex items-center justify-center gap-2 py-0.5">
        <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onSpeak(card.nativeTarget, 0.85);
          }}
          className="min-h-[48px] px-4 py-1.5 rounded-full border-2 border-b-4 active:translate-y-[2px] transition-transform duration-150 inline-flex items-center gap-1.5 text-xs font-black cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent-lip)',
            color: 'var(--accent-ink)',
          }}
        >
          <ArrowDown size={13} className="shrink-0" />
          <span dir={targetIsArabic ? 'rtl' : 'ltr'} style={{ unicodeBidi: 'isolate' }}>{bridgeWord}</span>
          <Volume2 size={13} className="shrink-0 opacity-90" />
        </button>
        <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
      </div>

      {/* Target Native Row with Color Grammar */}
      <button
        type="button"
        onClick={() => {
          haptics.tap();
          onSpeak(card.nativeTarget, 0.95);
        }}
        className="w-full min-h-[54px] rounded-2xl px-3.5 py-2.5 border-2 text-center cursor-pointer active:scale-[0.98] transition-transform duration-150"
        style={{
          backgroundColor: 'var(--accent-soft)',
          borderColor: 'var(--accent)',
        }}
      >
        <span className="text-[10px] font-black block mb-0.5" style={{ color: 'var(--accent)' }}>
          {targetIsArabic
            ? isArabic
              ? 'التركيب الطبيعي بالعربي (اضغط للاستماع)'
              : 'Natural Arabic Pattern (Tap to hear)'
            : isArabic
              ? 'التركيب الطبيعي (اضغط للاستماع)'
              : 'Natural Target Pattern (Tap to hear)'}
        </span>
        <div className="text-base sm:text-lg" dir={targetIsArabic ? 'rtl' : 'ltr'}>
          <ColorGrammarText sentence={card.nativeTarget} />
        </div>
      </button>
    </div>
  );
}

/**
 * Stage 1 tap-to-flip "فخ الترجمة الحرفية" card that morphs into the native phrase.
 */
export function LiteralTrapFlipCard({
  card,
  isArabic,
  lang,
  onSpeak,
}: {
  card: MentalModelContrastCard;
  isArabic: boolean;
  lang: string;
  onSpeak: (text: string, rate?: number) => void;
}) {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => {
    haptics.tap();
    const next = !flipped;
    setFlipped(next);
    if (next) {
      onSpeak(card.nativeTarget, 0.92);
    }
  };

  return (
    <div className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-xs font-black px-2.5 py-1 rounded-full"
          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
        >
          {isArabic ? 'الفكرة بالعربي:' : 'Arabic Thought:'} {card.arabicThought}
        </span>
        <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
          {flipped
            ? (isArabic ? 'اضغط للعودة للفخ' : 'Tap to view trap')
            : (isArabic ? 'اضغط لقلب الفخ وتصحيحه' : 'Tap to flip & fix')}
        </span>
      </div>

      <button
        type="button"
        data-testid={`trap-flip-card-${card.id}`}
        onClick={handleFlip}
        className="w-full text-start rounded-2xl p-4 border-2 border-b-4 active:translate-y-[2px] transition-all duration-200 cursor-pointer space-y-2"
        style={
          flipped
            ? {
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                borderBottomColor: 'var(--accent-lip)',
              }
            : {
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                borderBottomColor: 'var(--danger)',
              }
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-xs font-black inline-flex items-center gap-1.5"
            style={{ color: flipped ? 'var(--accent)' : 'var(--danger)' }}
          >
            {flipped ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}
            <span>
              {flipped
                ? (isArabic ? 'التفكير الطبيعي الصحيح' : 'Correct Native Pattern')
                : (isArabic ? 'فخ الترجمة الحرفية (اضغط للتصحيح)' : 'Literal Trap (Tap to flip)')}
            </span>
          </span>
          <RotateCw
            size={15}
            style={{ color: flipped ? 'var(--accent)' : 'var(--danger)' }}
            className={`transition-transform duration-200 ${flipped ? 'rotate-180' : ''}`}
          />
        </div>

        {!flipped ? (
          <p dir="ltr" className="text-base font-bold line-through" style={{ color: 'var(--ink)' }}>
            {card.literalTrap}
          </p>
        ) : (
          <div className="space-y-1">
            <div className="text-base sm:text-lg">
              <ColorGrammarText sentence={card.nativeTarget} />
            </div>
            {isArabic && lang === 'en' && (
              <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                ({getPhrasePhoneticAr(card.nativeTarget)})
              </p>
            )}
          </div>
        )}
      </button>

      {card.noteAr && (
        <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? card.noteAr : card.noteEn}
        </p>
      )}
    </div>
  );
}

/**
 * Phonetic comparison chip with animated air-puff / vibration cue on audio play.
 */
export function PhoneticChipWithCue({
  word,
  phoneticAr,
  onPlay,
}: {
  word: string;
  phoneticAr: string;
  onPlay: () => void;
}) {
  const [puffKey, setPuffKey] = useState(0);

  return (
    <button
      type="button"
      onClick={() => {
        haptics.tap();
        setPuffKey((k) => k + 1);
        onPlay();
      }}
      className="relative min-h-[48px] px-3 py-1.5 rounded-2xl border border-b-[3px] active:translate-y-[2px] transition-transform duration-150 flex items-center gap-2 cursor-pointer overflow-visible"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
    >
      {puffKey > 0 && (
        <span
          key={puffKey}
          aria-hidden="true"
          className="tb-air-puff pointer-events-none absolute -inset-1 rounded-2xl border-2"
          style={{ borderColor: 'var(--accent)' }}
        />
      )}
      <Volume2 size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
      <span dir="ltr" className="text-sm font-black" style={{ unicodeBidi: 'isolate' }}>
        {word}
      </span>
      <span className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
        ({phoneticAr})
      </span>
    </button>
  );
}

/**
 * Stage 3 clean 2-bubble chat/dialogue card with live fill-in-the-blank reply bubble
 * and 0.75x / 1.0x audio replay.
 */
export function LivingContextBubble({
  turn,
  isCurrentLearnerTurn,
  isResolved,
  isArabic,
  lang,
  options,
  correctIndex,
  selectedOption,
  showHint,
  feedback,
  onToggleHint,
  onSelectOption,
  onSpeak,
}: {
  turn: DialogueTurn;
  isCurrentLearnerTurn: boolean;
  isResolved: boolean;
  isArabic: boolean;
  lang: string;
  options: readonly string[];
  correctIndex: number;
  selectedOption: number | null;
  showHint: boolean;
  feedback: string | null;
  onToggleHint: () => void;
  onSelectOption: (idx: number) => void;
  onSpeak: (text: string, rate: number) => void;
}) {
  const isLearner = turn.speaker === 'learner';
  const targetIsRtl = /[\u0600-\u06FF]/.test(turn.targetText);
  const speakerName = isArabic ? turn.speakerNameAr : turn.speakerNameEn;
  const speakerInitial = (speakerName || 'A').trim().charAt(0).toUpperCase();

  return (
    <div
      data-testid={`dialogue-bubble-${turn.id}`}
      className={`flex flex-col ${isLearner ? 'items-end' : 'items-start'}`}
    >
      <div
        className={`w-[94%] sm:w-[88%] rounded-3xl p-4 border-2 space-y-2.5 ${
          isLearner ? 'rounded-ee-md' : 'rounded-es-md'
        }`}
        style={{
          backgroundColor: isLearner ? 'var(--accent-soft)' : 'var(--surface)',
          borderColor: isLearner ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full border flex items-center justify-center text-[11px] font-black shrink-0"
              style={
                isLearner
                  ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent-lip)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              {isLearner ? <User size={13} /> : speakerInitial}
            </span>
            <span
              className="text-[11px] font-black px-2.5 py-0.5 rounded-full truncate"
              style={{
                backgroundColor: isLearner ? 'var(--accent)' : 'var(--surface-2)',
                color: isLearner ? 'var(--accent-ink)' : 'var(--ink-muted)',
              }}
            >
              {speakerName}
            </span>
          </div>

          {(!isCurrentLearnerTurn || isResolved) && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  onSpeak(turn.targetText, 0.75);
                }}
                aria-label={isArabic ? 'استمع ببطء 0.75x' : 'Listen slowly 0.75x'}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                <span>0.75x</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  onSpeak(turn.targetText, 1.0);
                }}
                aria-label={isArabic ? 'استمع 1.0x' : 'Listen 1.0x'}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                <Volume2 size={14} />
                <span>1.0x</span>
              </button>
            </div>
          )}
        </div>

        {!isCurrentLearnerTurn || isResolved ? (
          <div className="space-y-1">
            <div
              dir={targetIsRtl ? 'rtl' : 'ltr'}
              className={`text-base ${targetIsRtl ? 'text-right' : 'text-left'}`}
              style={{ unicodeBidi: 'isolate' }}
            >
              <ColorGrammarText sentence={turn.targetText} />
            </div>
            {isArabic && lang === 'en' && (
              <p className="text-xs font-bold text-start" style={{ color: 'var(--gold)' }}>
                ({getPhrasePhoneticAr(turn.targetText)})
              </p>
            )}
            <p dir="auto" className="text-xs font-medium text-start" style={{ color: 'var(--ink-muted)', unicodeBidi: 'plaintext' }}>
              {turn.arabicMeaning}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Live Fill-in-the-Blank Reply Slot */}
            <div
              className="rounded-2xl px-3.5 py-2.5 border-2 border-dashed flex items-center justify-between gap-2"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)' }}
            >
              <div className="min-w-0">
                <span className="text-[10px] font-black block" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'ردك المطلوب:' : 'Your Reply:'}
                </span>
                <span className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                  {selectedOption !== null && options[selectedOption]
                    ? options[selectedOption]
                    : `«${turn.arabicMeaning}»`}
                </span>
              </div>
              <button
                type="button"
                data-testid="dialogue-inline-hint-btn"
                onClick={() => {
                  haptics.tap();
                  onToggleHint();
                }}
                className="min-h-[48px] px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
              >
                <Lightbulb size={14} />
                <span>{isArabic ? 'تلميح' : 'Hint'}</span>
              </button>
            </div>

            {showHint && (
              <p className="text-xs font-bold px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--ink)' }}>
                {isArabic
                  ? (turn.coachNoteAr || `فكّر في المعنى الطبيعي لـ «${turn.arabicMeaning}»`)
                  : `Pick the natural reply for "${turn.arabicMeaning}"`}
              </p>
            )}

            <div className="space-y-2">
              {options.map((opt, optIdx) => {
                const picked = selectedOption === optIdx;
                const isRight = optIdx === correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    dir="ltr"
                    onClick={() => onSelectOption(optIdx)}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-b-[3px] active:translate-y-[2px] transition-transform duration-150 text-left text-sm font-bold cursor-pointer"
                    style={
                      picked
                        ? isRight
                          ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }
                          : { backgroundColor: 'rgba(220, 38, 38, 0.12)', borderColor: '#DC2626', color: 'var(--ink)' }
                        : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }
                    }
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                {feedback}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
