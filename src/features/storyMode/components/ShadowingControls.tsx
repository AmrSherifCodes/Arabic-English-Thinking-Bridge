// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '../../../utils/offlineTts';

export interface ShadowingControlsProps {
  text: string;
  ttsLang: string;
  speechRate: number;
  compact?: boolean;
}

export const ShadowingControls: React.FC<ShadowingControlsProps> = ({
  text,
  ttsLang,
  speechRate,
  compact = false,
}) => {
  const [phase, setPhase] = useState<'idle' | 'listening' | 'countdown' | 'done'>('idle');
  const [secondsLeft, setSecondsLeft] = useState<number>(3);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const startCountdown = () => {
    clearTimers();
    setPhase('countdown');
    setSecondsLeft(3);

    const t1 = window.setTimeout(() => setSecondsLeft(2), 1000);
    const t2 = window.setTimeout(() => setSecondsLeft(1), 2000);
    const t3 = window.setTimeout(() => setPhase('done'), 3000);
    timersRef.current.push(t1, t2, t3);
  };

  const handleShadowStart = () => {
    clearTimers();
    setPhase('listening');

    let countdownTriggered = false;
    const triggerOnce = () => {
      if (countdownTriggered) return;
      countdownTriggered = true;
      startCountdown();
    };

    const fallbackDelayMs = Math.min(4500, Math.max(1500, text.length * 60));
    const fallbackTimer = window.setTimeout(triggerOnce, fallbackDelayMs);
    timersRef.current.push(fallbackTimer);

    void speakText(text, ttsLang, speechRate, {
      onEnd: triggerOnce,
      onError: triggerOnce,
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void speakText(text, ttsLang, speechRate)}
          aria-label="استمع للجملة"
          className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--fever)',
          }}
        >
          <Volume2 size={17} />
          {!compact && <span>استمع</span>}
        </button>

        <button
          type="button"
          data-testid="story-shadow-btn"
          onClick={handleShadowStart}
          className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
          style={
            phase === 'countdown' || phase === 'listening'
              ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
        >
          <Mic size={16} />
          <span>ردّد ورايا 🎙️</span>
        </button>
      </div>

      {phase === 'listening' && (
        <div
          data-testid="story-shadow-status"
          className="rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
        >
          <span>اسمع النطق بتركيز الأول…</span>
          <div className="flex items-end gap-1 h-4" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="w-1 h-4 rounded-full tb-story-wave-bar"
                style={{ backgroundColor: 'var(--accent)', animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {phase === 'countdown' && (
        <div
          data-testid="story-shadow-status"
          className="rounded-2xl border px-3 py-2.5 flex items-center justify-between gap-3 text-xs font-black"
          style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
        >
          <span>دورك الآن! قولها بصوت عالي ({secondsLeft} ثوانٍ)</span>
          <div className="flex items-end gap-1 h-5 shrink-0" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-1.5 h-5 rounded-full tb-story-wave-bar"
                style={{ backgroundColor: 'var(--gold)', animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div
          data-testid="story-shadow-done"
          className="rounded-2xl border px-3 py-2 text-xs font-black flex items-center gap-1.5"
          style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
        >
          <Sparkles size={15} className="shrink-0" />
          <span>عاش! نطقك بيتحسّن مع كل مشهد</span>
        </div>
      )}
    </div>
  );
};
