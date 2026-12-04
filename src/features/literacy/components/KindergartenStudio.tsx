// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  KG_ARABIC_LETTERS,
  KG_ENGLISH_LETTERS,
  type KgLetterCard,
} from '../data/kindergartenCurriculum';
import {
  FingerTracingCanvas,
  type FingerTracingCanvasHandle,
} from './FingerTracingCanvas';
import { Capacitor } from '@capacitor/core';
import { speakUnified } from '../../../utils/offlineTts';
import { unlockAudio } from '../../../utils/audio';
import { soundFX } from '../../../utils/soundFX';

export const KG_PROGRESS_STORAGE_KEY = 'tb.kgProgress.v1';

export interface KgProgressState {
  tracedIds: string[];
  stars: number;
  stickers: string[];
}

export function loadKgProgress(): KgProgressState {
  try {
    const raw = localStorage.getItem(KG_PROGRESS_STORAGE_KEY);
    if (!raw) return { tracedIds: [], stars: 0, stickers: [] };
    const parsed = JSON.parse(raw) as Partial<KgProgressState>;
    return {
      tracedIds: Array.isArray(parsed.tracedIds) ? parsed.tracedIds : [],
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
    };
  } catch {
    return { tracedIds: [], stars: 0, stickers: [] };
  }
}

function saveKgProgress(state: KgProgressState): void {
  try {
    localStorage.setItem(KG_PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

const STICKER_POOL = ['🦁', '🌟', '🦋', '🚀', '🌈', '🐝', '🐢', '🎨'];

export interface KindergartenStudioProps {
  onXpEarned?: (xp: number) => void;
  onToast?: (ar: string, en: string) => void;
}

export const KindergartenStudio: React.FC<KindergartenStudioProps> = ({
  onXpEarned,
  onToast,
}) => {
  const [kgTab, setKgTab] = useState<'arabic' | 'english' | 'cards' | 'match'>('arabic');
  const [progress, setProgress] = useState<KgProgressState>(() => loadKgProgress());
  const [selectedArIdx, setSelectedArIdx] = useState(0);
  const [selectedEnIdx, setSelectedEnIdx] = useState(0);
  const [matchRound, setMatchRound] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const canvasRef = useRef<FingerTracingCanvasHandle | null>(null);

  const speakKg = (text: string, lang: 'ar' | 'en') => {
    unlockAudio();
    if (Capacitor.isNativePlatform()) {
      void speakUnified({
        text,
        lang: lang === 'ar' ? 'ar-EG' : 'en-US',
        rate: 0.86,
        onError: () => {
          soundFX.playChipSelect();
        },
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        const synth = window.speechSynthesis;
        const voices = synth.getVoices();
        const targetLocale = lang === 'ar' ? 'ar-EG' : 'en-US';
        const matchedVoice =
          voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(lang));
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = matchedVoice?.lang || lang;
        utterance.rate = 0.86;
        if (matchedVoice) utterance.voice = matchedVoice;
        utterance.onerror = () => {
          soundFX.playChipSelect();
        };
        synth.cancel();
        window.setTimeout(() => {
          try {
            synth.speak(utterance);
          } catch {
            soundFX.playChipSelect();
          }
        }, 40);
        return;
      } catch {
        soundFX.playChipSelect();
        return;
      }
    }

    soundFX.playChipSelect();
  };

  const activeLetter: KgLetterCard =
    kgTab === 'english'
      ? KG_ENGLISH_LETTERS[selectedEnIdx]
      : KG_ARABIC_LETTERS[selectedArIdx];

  const handleTabSwitch = (nextTab: 'arabic' | 'english' | 'cards' | 'match') => {
    setKgTab(nextTab);
    if (nextTab === 'arabic') speakKg('حروف العربي الجميلة', 'ar');
    if (nextTab === 'english') speakKg('English ABC letters', 'en');
    if (nextTab === 'cards') speakKg('بطاقات الأصوات والصور', 'ar');
    if (nextTab === 'match') speakKg('لعبة التوصيل، اسمع الصوت واختار الصورة', 'ar');
  };

  const handleTraceSuccess = (card: KgLetterCard) => {
    soundFX.playCorrect();
    speakKg(card.spokenName, card.lang);
    const already = progress.tracedIds.includes(card.id);
    const nextSticker = STICKER_POOL[(progress.stars) % STICKER_POOL.length];
    const next: KgProgressState = {
      tracedIds: already ? progress.tracedIds : [...progress.tracedIds, card.id],
      stars: progress.stars + 1,
      stickers: progress.stickers.includes(nextSticker)
        ? progress.stickers
        : [...progress.stickers, nextSticker],
    };
    setProgress(next);
    saveKgProgress(next);
    onXpEarned?.(10);
    onToast?.(`⭐ شاطر! خدت نجمة وملصق ${nextSticker}`, `⭐ Great job! Earned a star & ${nextSticker}`);
  };

  // Voice-guided Phonics Match Round (bilingual pool)
  const matchPool = useMemo(() => [...KG_ARABIC_LETTERS.slice(0, 12), ...KG_ENGLISH_LETTERS.slice(0, 12)], []);
  const targetMatchCard = matchPool[matchRound % matchPool.length];
  const matchOptions = useMemo(() => {
    const idx1 = matchRound % matchPool.length;
    const idx2 = (matchRound + 5) % matchPool.length;
    const idx3 = (matchRound + 11) % matchPool.length;
    const trio = [matchPool[idx1], matchPool[idx2], matchPool[idx3]];
    const shift = matchRound % 3;
    return [trio[shift], trio[(shift + 1) % 3], trio[(shift + 2) % 3]];
  }, [matchPool, matchRound]);

  const handleMatchPick = (picked: KgLetterCard) => {
    if (picked.id === targetMatchCard.id) {
      soundFX.playCorrect();
      setMatchFeedback('correct');
      speakKg(picked.lang === 'ar' ? `برافو! ${picked.anchorWord}` : `Awesome! ${picked.anchorWord}`, picked.lang);
      const next: KgProgressState = {
        ...progress,
        stars: progress.stars + 1,
        stickers: progress.stickers.includes(picked.emoji)
          ? progress.stickers
          : [...progress.stickers, picked.emoji].slice(-12),
      };
      setProgress(next);
      saveKgProgress(next);
      onXpEarned?.(15);
      setTimeout(() => {
        setMatchFeedback('idle');
        setMatchRound((r) => r + 1);
      }, 950);
    } else {
      soundFX.playError();
      setMatchFeedback('retry');
      speakKg(targetMatchCard.lang === 'ar' ? 'جرب تاني، اسمع الحرف' : 'Try again, listen closely', targetMatchCard.lang);
    }
  };

  return (
    <div data-testid="kindergarten-studio" className="w-full max-w-2xl mx-auto space-y-4 pb-10">
      {/* Gentle Star & Sticker Reward Bar */}
      <div
        className="tb-card-elevated rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3"
        style={{ background: 'linear-gradient(135deg, var(--gold-soft), var(--accent-soft))' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }}
          >
            ⭐
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
              ركن كي جي الهادئ (٤–٦ سنوات)
            </h2>
            <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              اضغط على أي زرار ليقرأ لك بصوت واضح
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="px-3 py-1.5 rounded-2xl border text-xs font-black flex items-center gap-1 tabular-nums"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
          >
            <Star size={14} fill="currentColor" />
            <span>{progress.stars}</span>
          </span>
          {progress.stickers.length > 0 && (
            <span
              className="px-3 py-1.5 rounded-2xl border text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              {progress.stickers.slice(-4).join(' ')}
            </span>
          )}
        </div>
      </div>

      {/* Zero-Reading Voice-Guided Navigation Tabs (>=56px touch targets) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            { id: 'arabic', icon: 'أ', label: 'حروف العربي' },
            { id: 'english', icon: 'A', label: 'English ABC' },
            { id: 'cards', icon: '🦁', label: 'بطاقات الأصوات' },
            { id: 'match', icon: '🎯', label: 'لعبة التوصيل' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`kg-tab-${t.id}`}
            onClick={() => handleTabSwitch(t.id)}
            className="min-h-[58px] px-3 rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-pressable"
            style={
              kgTab === t.id
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
            }
          >
            <span className="text-lg">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 & 2: ARABIC OR ENGLISH GUIDED TRACING + VOICE */}
      {(kgTab === 'arabic' || kgTab === 'english') && (() => {
        const letters = kgTab === 'arabic' ? KG_ARABIC_LETTERS : KG_ENGLISH_LETTERS;
        const currentIdx = kgTab === 'arabic' ? selectedArIdx : selectedEnIdx;
        const selectLetter = (nextIdx: number) => {
          const safeIdx = (nextIdx + letters.length) % letters.length;
          if (kgTab === 'arabic') setSelectedArIdx(safeIdx);
          else setSelectedEnIdx(safeIdx);
          canvasRef.current?.clear();
          const item = letters[safeIdx];
          if (item) speakKg(item.spokenName, item.lang);
        };

        return (
        <div className="space-y-4">
          {/* Clean Swipeable Letter Strip with Kid-Friendly >=60px Touch Tiles */}
          <div dir="rtl" className="flex items-center gap-2">
            <button
              type="button"
              data-testid="kg-prev-letter"
              onClick={() => selectLetter(currentIdx - 1)}
              aria-label={kgTab === 'arabic' ? 'الحرف السابق' : 'Previous letter'}
              className="min-h-[56px] min-w-[48px] rounded-2xl border-2 flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <ChevronRight size={22} />
            </button>

            <div
              data-testid="kg-letter-strip"
              className="flex-1 min-w-0 flex items-center gap-2.5 overflow-x-auto px-2 py-1 scrollbar-hide snap-x snap-mandatory"
              style={{
                scrollbarWidth: 'none',
                scrollSnapType: 'x mandatory',
                scrollPaddingInline: '0.5rem',
              }}
            >
              {letters.map((item, idx) => {
                const isSelected = currentIdx === idx;
                const traced = progress.tracedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectLetter(idx)}
                    aria-label={`${item.letter} ${item.anchorWord}`}
                    className="snap-center shrink-0 min-h-[60px] min-w-[60px] px-3 rounded-2xl border-2 font-black text-2xl flex items-center justify-center relative cursor-pointer tb-pressable"
                    style={
                      isSelected
                        ? { backgroundColor: '#047857', color: '#FFFFFF', borderColor: '#047857' }
                        : traced
                          ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                    }
                  >
                    <span>{item.letter}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="kg-next-letter"
              onClick={() => selectLetter(currentIdx + 1)}
              aria-label={kgTab === 'arabic' ? 'الحرف التالي' : 'Next letter'}
              className="min-h-[56px] min-w-[48px] rounded-2xl border-2 flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <ChevronLeft size={22} />
            </button>
          </div>

          <div className="tb-card-elevated rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeLetter.emoji}</span>
                <div>
                  <div className="text-2xl font-black" style={{ color: 'var(--ink)' }}>
                    {activeLetter.letter} · {activeLetter.anchorWord}
                  </div>
                  <div className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                    {activeLetter.phonicsHint} · {activeLetter.anchorMeaning}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakKg(activeLetter.spokenName, activeLetter.lang)}
                className="min-h-[56px] px-5 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer tb-btn-3d tb-btn-gold"
              >
                <Volume2 size={20} />
                <span>{kgTab === 'arabic' ? 'اسمع الحرف' : 'Listen'}</span>
              </button>
            </div>

            <FingerTracingCanvas
              ref={canvasRef}
              guideText={activeLetter.letter}
              direction={activeLetter.lang === 'ar' ? 'rtl' : 'ltr'}
              showStartDot
              height={230}
              strokeWidth={14}
              title={kgTab === 'arabic' ? 'تتبّع النقطة البرتقالية ١ بإصبعك' : 'Start at dot 1 and trace'}
              completeLabel={kgTab === 'arabic' ? 'شاطر! احفظ النجمة ⭐' : 'Save Star ⭐'}
              onPracticeComplete={() => handleTraceSuccess(activeLetter)}
            />
          </div>
        </div>
        );
      })()}

      {/* TAB 3: LETTER-SOUND ASSOCIATION CARDS */}
      {kgTab === 'cards' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[...KG_ARABIC_LETTERS.slice(0, 9), ...KG_ENGLISH_LETTERS.slice(0, 9)].map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => speakKg(card.spokenName, card.lang)}
              className="min-h-[120px] p-4 rounded-3xl border-2 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer tb-card-elevated tb-pressable"
            >
              <span className="text-4xl">{card.emoji}</span>
              <span className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
                {card.letter}
              </span>
              <span className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                {card.anchorWord}
              </span>
              <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                {card.anchorMeaning}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* TAB 4: VOICE-PROMPTED PHONICS MATCHING GAME */}
      {kgTab === 'match' && (
        <div className="tb-card-elevated rounded-3xl p-5 space-y-5 text-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <Sparkles size={14} />
              <span>اضغط لتسمع واختر الحرف والصورة الصحيحة</span>
            </span>

            <div>
              <button
                type="button"
                onClick={() => speakKg(targetMatchCard.spokenName, targetMatchCard.lang)}
                className="min-h-[60px] px-7 rounded-full font-black text-lg inline-flex items-center gap-2.5 cursor-pointer tb-btn-3d tb-btn-gold"
              >
                <Volume2 size={22} />
                <span>اسمع الصوت</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {matchOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleMatchPick(opt)}
                className="min-h-[128px] p-3 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span className="text-4xl">{opt.emoji}</span>
                <span className="text-2xl font-black" style={{ color: 'var(--accent)' }}>{opt.letter}</span>
                <span className="text-xs font-bold">{opt.anchorWord}</span>
              </button>
            ))}
          </div>

          {matchFeedback === 'correct' && (
            <p className="text-base font-black" style={{ color: 'var(--accent)' }}>
              🎉 برافو يا بطل! إجابة ممتازة ⭐
            </p>
          )}
          {matchFeedback === 'retry' && (
            <p className="text-sm font-black" style={{ color: 'var(--gold)' }}>
              اسمع الصوت مرة تانية وجرّب!
            </p>
          )}
        </div>
      )}
    </div>
  );
};
