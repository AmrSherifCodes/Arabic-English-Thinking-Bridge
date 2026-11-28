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
        className="relative rounded-3xl border border-amber-400/25 p-5 space-y-5 w-full max-w-md mx-auto bg-[#131C31]"
        style={{ boxShadow: '0 12px 32px rgba(2, 6, 23, 0.45)' }}
      >
        <div className="flex items-center gap-3.5">
          <AmrGuide mood="excited" isArabic={isArabic} size={64} />
          <div className="flex-1 min-w-0 text-start space-y-1">
            <span className="text-[15px] font-bold text-amber-300/90 block">
              {isArabic ? 'كلمة جديدة' : 'New Word'}
            </span>
            <div dir="ltr" className="text-[28px] font-bold text-[#F8FAFC] tracking-tight leading-snug">
              {word}
            </div>
            <p className="text-[20px] font-bold text-amber-300 leading-relaxed">{translationAr}</p>
          </div>
        </div>

        {egyptianHook && (
          <p className="text-[18px] text-[#CBD5E1] leading-relaxed text-start bg-[#0B1120]/50 rounded-2xl p-3.5 border border-slate-400/15">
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
            className={`min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] ${
              isNormalSpeaking
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                : 'bg-[#1B2742] border-slate-400/20 text-[#F8FAFC]'
            }`}
          >
            <Volume2 size={20} className="text-emerald-400 shrink-0" />
            <span>{isArabic ? 'اسمع' : 'Listen'}</span>
          </button>
          <button
            type="button"
            data-testid="play-word-slow"
            data-speaking={isSlowSpeaking ? 'true' : 'false'}
            aria-pressed={isSlowSpeaking}
            aria-label={isArabic ? 'شغّل نطق الكلمة (بطيء)' : 'Play Word (Slow)'}
            onClick={() => handlePlayWord('slow')}
            className={`min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] ${
              isSlowSpeaking
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                : 'bg-[#1B2742] border-slate-400/20 text-[#FEF3C7]'
            }`}
          >
            <span aria-hidden="true">🐢</span>
            <span>{isArabic ? 'ببطء' : 'Slow'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCollect}
          className="w-full min-h-[56px] px-6 rounded-full bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          style={{ boxShadow: '0 8px 20px rgba(16, 185, 129, 0.24)' }}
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
        borderColor: '#F59E0B',
        boxShadow: '0 0 32px rgba(251, 191, 36, 0.22)',
      }}
    >
      {/* Top Badge & Mascot */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#F59E0B] text-[#0B1120]">
          <Sparkles size={14} />
          <span>{isArabic ? '✨ كلمة جديدة' : '✨ NEW WORD'}</span>
        </span>
        <span className="text-xs font-black text-[#FBBF24] bg-[#F59E0B]/15 px-2.5 py-1 rounded-full border border-[#F59E0B]/40">
          +10 XP
        </span>
      </div>

      <div className="flex items-center gap-3">
        <AmrGuide mood="excited" isArabic={isArabic} size={compact ? 68 : 80} />
        <div className="flex-1 min-w-0 text-start space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span dir="ltr" className="text-2xl sm:text-3xl font-black text-[#F8FAFC] tracking-tight">
              {word}
            </span>
          </div>
          <p className="text-base font-bold text-[#FBBF24]">{translationAr}</p>
          {egyptianHook && (
            <p className="text-xs font-medium text-[#CBD5E1] leading-snug">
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
          className={`${isSimple ? 'min-h-[56px] text-sm' : 'min-h-[48px] text-xs'} px-3 py-2 rounded-2xl border font-black text-[#F8FAFC] flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 ${
            isNormalSpeaking ? 'ring-2 ring-[#22D3EE] bg-[#22D3EE]/20 border-[#22D3EE]' : ''
          }`}
          style={
            isNormalSpeaking
              ? undefined
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }
          }
        >
          <Volume2
            size={isSimple ? 18 : 15}
            className={`text-[#22D3EE] shrink-0 ${isNormalSpeaking ? 'animate-pulse scale-110' : ''}`}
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
          className={`${isSimple ? 'min-h-[56px] text-sm' : 'min-h-[48px] text-xs'} px-3 py-2 rounded-2xl border font-black text-[#F8FAFC] flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 ${
            isSlowSpeaking ? 'ring-2 ring-[#F59E0B] bg-[#F59E0B]/20 border-[#F59E0B]' : ''
          }`}
          style={
            isSlowSpeaking
              ? undefined
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }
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
