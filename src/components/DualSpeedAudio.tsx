import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { unlockAudio } from '../utils/audio';
import { speakWithEngine } from '../utils/speechEngine';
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
    void speakWithEngine({
      text,
      lang: targetLang || 'en-US',
      rate,
      preferredVoiceName: preferredVoice,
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
              ? 'ring-2 ring-[var(--accent)]'
              : ''
          }`}
          style={
            isNormalSpeaking
              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
              : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
        >
          <Volume2
            size={21}
            className={`shrink-0 ${isNormalSpeaking ? 'animate-pulse' : ''}`}
            style={{ color: 'var(--accent)' }}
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
              ? 'ring-2 ring-[var(--gold)]'
              : ''
          }`}
          style={
            isSlowSpeaking
              ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
              : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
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
        className="px-3 py-2 rounded-2xl border transition-colors flex items-center justify-center gap-1.5 text-xs font-bold active:translate-y-0.5 whitespace-nowrap min-h-[48px] cursor-pointer"
        style={
          isNormalSpeaking
            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
            : { backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }
        }
        aria-label={isArabic ? `اسمع النطق (${normalRate}x)` : `Listen (${normalRate}x)`}
      >
        <Volume2
          size={16}
          className={`shrink-0 ${isNormalSpeaking ? 'animate-pulse scale-110' : ''}`}
          style={{ color: 'var(--accent)' }}
        />
        {showLabels && <span>{isArabic ? `اسمع (${normalRate}x)` : `Listen (${normalRate}x)`}</span>}
      </button>
      <button
        type="button"
        onClick={handleSlow}
        data-speaking={isSlowSpeaking ? 'true' : 'false'}
        aria-pressed={isSlowSpeaking}
        title={isArabic ? `بطيء وواضح (${slowRate}x)` : `Slow (${slowRate}x)`}
        className="px-3 py-2 rounded-2xl border transition-colors flex items-center justify-center gap-1.5 text-xs font-bold active:translate-y-0.5 whitespace-nowrap min-h-[48px] cursor-pointer"
        style={
          isSlowSpeaking
            ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
            : { backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--gold)' }
        }
        aria-label={isArabic ? `بطيء وواضح (${slowRate}x)` : `Slow (${slowRate}x)`}
      >
        <span aria-hidden="true" className={`text-sm leading-none ${isSlowSpeaking ? 'animate-pulse' : ''}`}>🐢</span>
        <span>{showLabels ? (isArabic ? `بطيء (${slowRate}x)` : `Slow (${slowRate}x)`) : `${slowRate}x`}</span>
      </button>
    </div>
  );
}
