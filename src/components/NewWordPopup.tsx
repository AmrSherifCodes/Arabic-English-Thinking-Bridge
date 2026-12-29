// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Sparkles, Check } from 'lucide-react';
import { AmrGuide } from './AmrGuide';
import { playComboChime } from '../utils/wordBank';
import { useUiMode } from '../utils/uiMode';
import { unlockAudio } from '../utils/audio';
import { speakText } from '../utils/offlineTts';

export interface NewWordPopupProps {
  word: string;
  translationAr: string;
  egyptianHook?: string;
  targetLang?: string;
  isArabic?: boolean;
  onCollect: () => void;
  compact?: boolean;
}

/**
 * Warm Amber-Gold (#F59E0B / #FBBF24) New-Word Loot Drop Pop-Up.
 * Uses dark #0B1120 text inside gold pills for maximum contrast.
 */
export const NewWordPopup: React.FC<NewWordPopupProps> = ({
  word,
  translationAr,
  egyptianHook,
  targetLang = 'en',
  isArabic = true,
  onCollect,
  compact = false,
}) => {
  const [collected, setCollected] = useState(false);
  const [activeSpeed, setActiveSpeed] = useState<'normal' | 'slow' | null>(null);
  const [uiMode] = useUiMode();
  const isSimple = uiMode === 'simple';
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handlePlayWord = (speed: 'normal' | 'slow') => {
    const rate =
      speed === 'normal'
        ? isSimple
          ? 0.85
          : 1.0
        : isSimple
          ? 0.65
          : 0.75;

    unlockAudio();
    setActiveSpeed(speed);
    void speakText(word, targetLang, rate, {
      isArabic,
      onStart: () => {
        if (mountedRef.current) setActiveSpeed(speed);
      },
      onEnd: () => {
        if (mountedRef.current) setActiveSpeed((prev) => (prev === speed ? null : prev));
      },
      onError: () => {
        if (mountedRef.current) setActiveSpeed(null);
      },
    });
  };

  const handleCollect = () => {
    playComboChime(3);
    setCollected(true);
    window.setTimeout(() => {
      onCollect();
    }, 280);
  };

  const isNormalSpeaking = activeSpeed === 'normal';
  const isSlowSpeaking = activeSpeed === 'slow';

  if (isSimple) {
    return (
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className="relative rounded-3xl border p-5 space-y-5 w-full max-w-md mx-auto shadow-lg"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        <div className="flex items-center gap-3.5">
          <AmrGuide mood="excited" isArabic={isArabic} size={64} />
          <div className="flex-1 min-w-0 text-start space-y-1">
            <span className="text-[15px] font-bold block" style={{ color: 'var(--accent)' }}>
              {isArabic ? 'كلمة جديدة' : 'New Word'}
            </span>
            <div dir="ltr" className="text-[28px] font-black tracking-tight leading-snug" style={{ color: 'var(--ink)' }}>
              {word}
            </div>
            <p className="text-[20px] font-bold leading-relaxed" style={{ color: 'var(--accent)' }}>{translationAr}</p>
          </div>
        </div>

        {egyptianHook && (
          <p
            className="text-[17px] leading-relaxed text-start rounded-2xl p-3.5 border"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            {egyptianHook}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-testid="play-word-normal"
            data-speaking={isNormalSpeaking ? 'true' : 'false'}
            aria-pressed={isNormalSpeaking}
            aria-label={isArabic ? 'شغّل نطق الكلمة (عادي)' : 'Play Word (Normal)'}
            onClick={() => handlePlayWord('normal')}
            className="min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
            style={
              isNormalSpeaking
                ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
            }
          >
            <Volume2 size={20} style={{ color: 'var(--accent)' }} className="shrink-0" />
            <span>{isArabic ? 'اسمع' : 'Listen'}</span>
          </button>
          <button
            type="button"
            data-testid="play-word-slow"
            data-speaking={isSlowSpeaking ? 'true' : 'false'}
            aria-pressed={isSlowSpeaking}
            aria-label={isArabic ? 'شغّل نطق الكلمة (بطيء)' : 'Play Word (Slow)'}
            onClick={() => handlePlayWord('slow')}
            className="min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
            style={
              isSlowSpeaking
                ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
            }
          >
            <span aria-hidden="true">🐢</span>
            <span>{isArabic ? 'ببطء' : 'Slow'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCollect}
          className="w-full min-h-[56px] px-6 rounded-full font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
          }}
        >
          {collected ? (
            <>
              <Check size={20} />
              <span>{isArabic ? 'تم الحفظ في بنك الكلمات' : 'Saved to Word Bank'}</span>
            </>
          ) : (
            <span>{isArabic ? 'احفظ الكلمة وتابع' : 'Save Word & Continue'}</span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`relative rounded-3xl border-2 p-4 sm:p-5 space-y-3.5 tb-pop-bounce ${compact ? 'max-w-sm' : 'w-full max-w-md mx-auto'}`}
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--gold)',
        color: 'var(--ink)',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.14)',
      }}
    >
      {/* Top Badge & Mascot */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black"
          style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }}
        >
          <Sparkles size={14} />
          <span>{isArabic ? '✨ كلمة جديدة' : '✨ NEW WORD'}</span>
        </span>
        <span
          className="text-xs font-black px-2.5 py-1 rounded-full border"
          style={{
            backgroundColor: 'var(--gold-soft)',
            borderColor: 'var(--gold)',
            color: 'var(--ink)',
          }}
        >
          +10 XP
        </span>
      </div>

      <div className="flex items-center gap-3">
        <AmrGuide mood="excited" isArabic={isArabic} size={compact ? 68 : 80} />
        <div className="flex-1 min-w-0 text-start space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              dir="ltr"
              className="text-2xl sm:text-3xl font-black tracking-tight"
              style={{ color: 'var(--ink)' }}
            >
              {word}
            </span>
          </div>
          <p className="text-base font-bold" style={{ color: 'var(--accent)' }}>
            {translationAr}
          </p>
          {egyptianHook && (
            <p className="text-xs font-semibold leading-snug" style={{ color: 'var(--ink-muted)' }}>
              💡 {egyptianHook}
            </p>
          )}
        </div>
      </div>

      {/* Dual-Speed Audio Row (1.0x / 0.75x turtle) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="play-word-normal"
          data-speaking={isNormalSpeaking ? 'true' : 'false'}
          aria-pressed={isNormalSpeaking}
          aria-label={isArabic ? 'شغّل نطق الكلمة (عادي)' : 'Play Word (Normal)'}
          onClick={() => handlePlayWord('normal')}
          className={`${isSimple ? 'min-h-[56px] text-sm' : 'min-h-[48px] text-xs'} px-3 py-2 rounded-2xl border font-black flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95`}
          style={
            isNormalSpeaking
              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
        >
          <Volume2
            size={isSimple ? 18 : 15}
            style={{ color: 'var(--accent)' }}
            className={`shrink-0 ${isNormalSpeaking ? 'animate-pulse scale-110' : ''}`}
          />
          <span>{isArabic ? 'نطق عادي' : 'Play Word'}</span>
        </button>
        <button
          type="button"
          data-testid="play-word-slow"
          data-speaking={isSlowSpeaking ? 'true' : 'false'}
          aria-pressed={isSlowSpeaking}
          aria-label={isArabic ? 'شغّل نطق الكلمة (بطيء)' : 'Play Word (Slow)'}
          onClick={() => handlePlayWord('slow')}
          className={`${isSimple ? 'min-h-[56px] text-sm' : 'min-h-[48px] text-xs'} px-3 py-2 rounded-2xl border font-black flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95`}
          style={
            isSlowSpeaking
              ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
        >
          <span aria-hidden="true" className={isSlowSpeaking ? 'animate-pulse' : ''}>🐢</span>
          <span>{isArabic ? 'نطق بطيء' : 'Slow'}</span>
        </button>
      </div>

      {/* Chunky 3D Thumb-Zone Collect Button */}
      <button
        type="button"
        onClick={handleCollect}
        className="w-full min-h-[60px] px-4 py-3 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
      >
        {collected ? (
          <>
            <Check size={18} />
            <span>{isArabic ? '+1 في بنك الكلمات!' : '+1 Added to Word Bank!'}</span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5 flex-wrap justify-center">
            <span>{isArabic ? 'احفظها في بنك الكلمات' : 'Collect to Word Bank'}</span>
            <span dir="ltr">(+10 XP)</span>
          </span>
        )}
      </button>
    </div>
  );
};
