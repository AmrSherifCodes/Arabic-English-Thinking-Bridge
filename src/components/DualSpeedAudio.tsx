import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { unlockAudio } from '../utils/audio';
import { speakText } from '../utils/offlineTts';
import { useUiMode } from '../utils/uiMode';

interface DualSpeedAudioProps {
  text: string;
  preferredVoice?: string;
  targetLang?: string;
  className?: string;
  btnClassName?: string;
  showLabels?: boolean;
  isArabic?: boolean;
  autoPlayInEasyMode?: boolean;
}

export function DualSpeedAudio({
  text,
  preferredVoice,
  targetLang,
  className = 'grid grid-cols-2 gap-2 w-full max-w-md mx-auto',
  btnClassName = 'px-3 py-2 rounded-2xl bg-[#1B2742] hover:bg-[#233254] text-[#F8FAFC] border border-slate-400/20 transition-colors flex items-center justify-center gap-1.5 text-xs font-bold active:translate-y-0.5 whitespace-nowrap',
  showLabels = true,
  isArabic = true,
  autoPlayInEasyMode = false,
}: DualSpeedAudioProps) {
  const [uiMode] = useUiMode();
  const [activeSpeed, setActiveSpeed] = useState<'normal' | 'slow' | null>(null);
  const mountedRef = useRef(true);
  const isSimple = uiMode === 'simple';
  const normalRate = isSimple ? 0.85 : 1.0;
  const slowRate = isSimple ? 0.65 : 0.75;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const triggerSpeak = (speed: 'normal' | 'slow', rate: number) => {
    setActiveSpeed(speed);
    void speakText(text, targetLang, rate, {
      preferredVoiceName: preferredVoice,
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

  useEffect(() => {
    if (!autoPlayInEasyMode || !isSimple || !text.trim()) return;
    const timer = window.setTimeout(() => {
      triggerSpeak('normal', normalRate);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [autoPlayInEasyMode, isSimple, text, targetLang, normalRate, preferredVoice]);

  const handleNormal = (e: React.MouseEvent) => {
    e.stopPropagation();
    unlockAudio();
    triggerSpeak('normal', normalRate);
  };

  const handleSlow = (e: React.MouseEvent) => {
    e.stopPropagation();
    unlockAudio();
    triggerSpeak('slow', slowRate);
  };

  const isNormalSpeaking = activeSpeed === 'normal';
  const isSlowSpeaking = activeSpeed === 'slow';

  if (isSimple) {
    return (
      <div className="grid grid-cols-2 gap-3 w-full">
        <button
          type="button"
          onClick={handleNormal}
          data-speaking={isNormalSpeaking ? 'true' : 'false'}
          aria-pressed={isNormalSpeaking}
          title={isArabic ? `اسمع النطق (${normalRate}x)` : `Listen (${normalRate}x)`}
          aria-label={isArabic ? 'اسمع الجملة' : 'Listen'}
          className={`min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] ${
            isNormalSpeaking
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
              : 'bg-[#131C31] hover:bg-[#1B2742] border-emerald-400/25 text-[#F8FAFC]'
          }`}
        >
          <Volume2
            size={21}
            className={`text-emerald-400 shrink-0 ${isNormalSpeaking ? 'animate-pulse' : ''}`}
          />
          <span>{isArabic ? 'اسمع الجملة' : 'Listen'}</span>
        </button>

        <button
          type="button"
          onClick={handleSlow}
          data-speaking={isSlowSpeaking ? 'true' : 'false'}
          aria-pressed={isSlowSpeaking}
          title={isArabic ? `بطيء وواضح (${slowRate}x)` : `Slow (${slowRate}x)`}
          aria-label={isArabic ? 'اسمع ببطء' : 'Listen slowly'}
          className={`min-h-[56px] px-4 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] ${
            isSlowSpeaking
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'bg-[#131C31] hover:bg-[#1B2742] border-amber-400/25 text-[#FEF3C7]'
          }`}
        >
          <span aria-hidden="true" className={`text-lg leading-none ${isSlowSpeaking ? 'animate-pulse' : ''}`}>🐢</span>
          <span>{isArabic ? 'ببطء' : 'Slow'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleNormal}
        data-speaking={isNormalSpeaking ? 'true' : 'false'}
        aria-pressed={isNormalSpeaking}
        title={isArabic ? `اسمع النطق (${normalRate}x)` : `Listen (${normalRate}x)`}
        className={`${btnClassName} min-h-[48px] bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#F8FAFC] border border-[#10B981]/50 cursor-pointer ${
          isNormalSpeaking ? 'ring-2 ring-[#10B981] bg-[#10B981]/35' : ''
        }`}
        aria-label={isArabic ? `اسمع النطق (${normalRate}x)` : `Listen (${normalRate}x)`}
      >
        <Volume2
          size={16}
          className={`text-[#10B981] shrink-0 ${isNormalSpeaking ? 'animate-pulse scale-110' : ''}`}
        />
        {showLabels && <span>{isArabic ? `اسمع (${normalRate}x)` : `Listen (${normalRate}x)`}</span>}
      </button>
      <button
        type="button"
        onClick={handleSlow}
        data-speaking={isSlowSpeaking ? 'true' : 'false'}
        aria-pressed={isSlowSpeaking}
        title={isArabic ? `بطيء وواضح (${slowRate}x)` : `Slow (${slowRate}x)`}
        className={`${btnClassName} min-h-[48px] text-[#FBBF24] border-[#F59E0B]/40 bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 cursor-pointer ${
          isSlowSpeaking ? 'ring-2 ring-[#F59E0B] bg-[#F59E0B]/30' : ''
        }`}
        aria-label={isArabic ? `بطيء وواضح (${slowRate}x)` : `Slow (${slowRate}x)`}
      >
        <span aria-hidden="true" className={`text-sm leading-none ${isSlowSpeaking ? 'animate-pulse' : ''}`}>🐢</span>
        <span>{showLabels ? (isArabic ? `بطيء (${slowRate}x)` : `Slow (${slowRate}x)`) : `${slowRate}x`}</span>
      </button>
    </div>
  );
}
