// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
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
import { speakWithEngine } from '../../../utils/speechEngine';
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
  const [cardLang, setCardLang] = useState<'ar' | 'en'>('ar');
  const [progress, setProgress] = useState<KgProgressState>(() => loadKgProgress());
  const [selectedArIdx, setSelectedArIdx] = useState(0);
  const [selectedEnIdx, setSelectedEnIdx] = useState(0);
  const [matchRound, setMatchRound] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const canvasRef = useRef<FingerTracingCanvasHandle | null>(null);

  const speakKg = (text: string, lang: 'ar' | 'en') => {
    unlockAudio();
    const cleanText = text.replace(/[\u064B-\u0652]/g, '').trim() || text;
    if (Capacitor.isNativePlatform()) {
      void speakUnified({
        text: cleanText,
        lang: lang === 'ar' ? 'ar-EG' : 'en-US',
        rate: 0.86,
        onError: () => {
          if (lang === 'ar') {
            void speakUnified({ text: cleanText, lang: 'ar-SA', rate: 0.86, onError: () => soundFX.playChipSelect() });
          } else {
            soundFX.playChipSelect();
          }
        },
      });
      return;
    }

    void speakWithEngine({
      text: cleanText,
      lang: lang === 'ar' ? 'ar-EG' : 'en-US',
      rate: 0.86,
      onError: () => {
        if (lang === 'ar') {
          void speakWithEngine({
            text: cleanText,
            lang: 'ar-SA',
            rate: 0.86,
            onError: () => soundFX.playChipSelect(),
          });
        } else {
          soundFX.playChipSelect();
        }
      },
    });
  };

  const activeLetter: KgLetterCard =
    kgTab === 'english'
      ? KG_ENGLISH_LETTERS[selectedEnIdx]
      : KG_ARABIC_LETTERS[selectedArIdx];

  const handleTabSwitch = (nextTab: 'arabic' | 'english' | 'cards' | 'match') => {
    setKgTab(nextTab);
    if (nextTab === 'arabic') speakKg('حروف العربي الجميلة', 'ar');
    if (nextTab === 'english') speakKg('حروف الإنجليزي', 'ar');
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
    <div data-testid="kindergarten-studio" className="w-full max-w-2xl mx-auto space-y-5 pb-12">
      {/* Calm, De-densified Star & Sticker Reward Bar */}
      <div
        className="tb-card-elevated rounded-3xl px-4 py-3.5 flex items-center justify-between gap-3"
        style={{ background: 'linear-gradient(135deg, var(--gold-soft), var(--accent-soft))' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
            style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }}
          >
            ⭐
          </div>
          <h2 className="text-base sm:text-lg font-black truncate" style={{ color: 'var(--ink)' }}>
            ركن كي جي الهادئ
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="min-h-[44px] px-3.5 rounded-2xl border text-sm font-black flex items-center gap-1.5 tabular-nums"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
          >
            <Star size={16} fill="currentColor" />
            <span dir="ltr" className="inline-block [unicode-bidi:isolate]">{progress.stars}</span>
          </span>
          {progress.stickers.length > 0 && (
            <span
              className="hidden sm:inline-flex min-h-[44px] items-center px-3 rounded-2xl border text-base"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              {progress.stickers.slice(-3).join(' ')}
            </span>
          )}
        </div>
      </div>

      {/* Zero-Reading Voice-Guided Navigation Tabs (>=64px touch targets) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {(
          [
            { id: 'arabic', icon: 'أ', label: 'حروف العربي' },
            { id: 'english', icon: 'A', label: 'حروف الإنجليزي' },
            { id: 'cards', icon: '🦁', label: 'الأصوات' },
            { id: 'match', icon: '🎯', label: 'التوصيل' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`kg-tab-${t.id}`}
            onClick={() => handleTabSwitch(t.id)}
            className="min-h-[64px] px-3.5 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 cursor-pointer tb-pressable"
            style={
              kgTab === t.id
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
            }
          >
            <span className="text-xl">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 & 2: ARABIC OR ENGLISH GUIDED TRACING + VOICE */}
      {(kgTab === 'arabic' || kgTab === 'english') && (() => {
        const letters = kgTab === 'arabic' ? KG_ARABIC_LETTERS : KG_ENGLISH_LETTERS;
        const currentIdx = kgTab === 'arabic' ? selectedArIdx : selectedEnIdx;
        const isEnglishTab = kgTab === 'english';
        const selectLetter = (nextIdx: number) => {
          const safeIdx = (nextIdx + letters.length) % letters.length;
          if (kgTab === 'arabic') setSelectedArIdx(safeIdx);
          else setSelectedEnIdx(safeIdx);
          canvasRef.current?.clear();
          const item = letters[safeIdx];
          if (item) speakKg(item.spokenName, item.lang);
        };

        return (
        <div className="space-y-5">
          {/* Clean Swipeable Letter Strip with Kid-Friendly >=68px Touch Tiles & Outward Chevrons */}
          <div dir={isEnglishTab ? 'ltr' : 'rtl'} className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="kg-prev-letter"
              onClick={() => selectLetter(currentIdx - 1)}
              aria-label={isEnglishTab ? 'Previous letter' : 'الحرف السابق'}
              className="min-h-[64px] min-w-[56px] rounded-2xl border-2 flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isEnglishTab ? <ChevronLeft size={26} /> : <ChevronRight size={26} />}
            </button>

            <div
              data-testid="kg-letter-strip"
              className="flex-1 min-w-0 flex items-center gap-3 overflow-x-auto px-3 py-1 scrollbar-hide snap-x snap-mandatory"
              style={{
                scrollbarWidth: 'none',
                scrollSnapType: 'x mandatory',
                scrollPaddingInline: '0.75rem',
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
                    className="snap-start shrink-0 min-h-[68px] min-w-[68px] px-3 rounded-2xl border-2 font-black text-3xl flex items-center justify-center relative cursor-pointer tb-pressable"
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
              aria-label={isEnglishTab ? 'Next letter' : 'الحرف التالي'}
              className="min-h-[64px] min-w-[56px] rounded-2xl border-2 flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isEnglishTab ? <ChevronRight size={26} /> : <ChevronLeft size={26} />}
            </button>
          </div>

          <div className="tb-card-elevated rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3.5">
                <span className="text-5xl">{activeLetter.emoji}</span>
                <div>
                  <div className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--ink)' }}>
                    {activeLetter.letter} · {activeLetter.anchorWord}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakKg(activeLetter.spokenName, activeLetter.lang)}
                className="min-h-[60px] px-6 rounded-2xl font-black text-base flex items-center gap-2.5 cursor-pointer tb-btn-3d tb-btn-gold"
              >
                <Volume2 size={22} />
                <span>اسمع الصوت</span>
              </button>
            </div>

            <FingerTracingCanvas
              ref={canvasRef}
              guideText={activeLetter.letter}
              direction={activeLetter.lang === 'ar' ? 'rtl' : 'ltr'}
              showStartDot
              height={240}
              strokeWidth={15}
              title="ابدأ من نقطة ١ وامشي بإيدك"
              completeLabel="احفظ النجمة ⭐"
              onPracticeComplete={() => handleTraceSuccess(activeLetter)}
            />
          </div>
        </div>
        );
      })()}

      {/* TAB 3: LETTER-SOUND ASSOCIATION CARDS (De-densified: 1 language at a time, large 2-col tiles) */}
      {kgTab === 'cards' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCardLang('ar');
                speakKg('حروف العربي', 'ar');
              }}
              className="min-h-[56px] rounded-2xl border-2 text-base font-black cursor-pointer tb-pressable"
              style={
                cardLang === 'ar'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                  : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
              }
            >
              أ ب ت · عربي
            </button>
            <button
              type="button"
              onClick={() => {
                setCardLang('en');
                speakKg('English ABC', 'en');
              }}
              className="min-h-[56px] rounded-2xl border-2 text-base font-black cursor-pointer tb-pressable"
              style={
                cardLang === 'en'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                  : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
              }
            >
              A B C · English
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {(cardLang === 'ar' ? KG_ARABIC_LETTERS.slice(0, 8) : KG_ENGLISH_LETTERS.slice(0, 8)).map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => speakKg(card.spokenName, card.lang)}
                className="min-h-[144px] p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 text-center cursor-pointer tb-card-elevated tb-pressable"
              >
                <span className="text-5xl">{card.emoji}</span>
                <span className="text-3xl font-black" style={{ color: 'var(--accent)' }}>
                  {card.letter}
                </span>
                <span className="text-base font-black" style={{ color: 'var(--ink)' }}>
                  {card.anchorWord}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: VOICE-PROMPTED PHONICS MATCHING GAME (De-densified, large touch targets) */}
      {kgTab === 'match' && (
        <div className="tb-card-elevated rounded-3xl p-6 space-y-6 text-center">
          <div>
            <button
              type="button"
              onClick={() => speakKg(targetMatchCard.spokenName, targetMatchCard.lang)}
              className="min-h-[68px] px-8 rounded-full font-black text-xl inline-flex items-center gap-3 cursor-pointer tb-btn-3d tb-btn-gold"
            >
              <Volume2 size={26} />
              <span>اسمع الصوت</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3.5">
            {matchOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleMatchPick(opt)}
                className="min-h-[148px] p-4 rounded-3xl border-2 flex flex-col items-center justify-center gap-2.5 cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span className="text-5xl">{opt.emoji}</span>
                <span className="text-3xl font-black" style={{ color: 'var(--accent)' }}>{opt.letter}</span>
                <span className="text-sm font-black">{opt.anchorWord}</span>
              </button>
            ))}
          </div>

          {matchFeedback === 'correct' && (
            <p className="text-lg font-black" style={{ color: 'var(--accent)' }}>
              🎉 برافو يا بطل! ⭐
            </p>
          )}
          {matchFeedback === 'retry' && (
            <p className="text-base font-black" style={{ color: 'var(--gold)' }}>
              اسمع الصوت وجرّب تاني!
            </p>
          )}
        </div>
      )}
    </div>
  );
};
