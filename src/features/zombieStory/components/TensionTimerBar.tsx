// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { playTensionTick } from '../audioCues';

export interface TensionTimerBarProps {
  durationSeconds: number;
  active: boolean;
  timerKey: string;
  sfxEnabled: boolean;
  isArabic: boolean;
  onExpire: () => void;
}

export const TensionTimerBar: React.FC<TensionTimerBarProps> = ({
  durationSeconds,
  active,
  timerKey,
  sfxEnabled,
  isArabic,
  onExpire,
}) => {
  const [remainingMs, setRemainingMs] = useState<number>(durationSeconds * 1000);
  const onExpireRef = useRef(onExpire);
  const sfxRef = useRef(sfxEnabled);
  const expiredRef = useRef(false);
  const lastUrgentTickSecRef = useRef<number | null>(null);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    sfxRef.current = sfxEnabled;
  }, [sfxEnabled]);

  useEffect(() => {
    const totalMs = Math.max(1000, durationSeconds * 1000);
    setRemainingMs(totalMs);
    expiredRef.current = false;
    lastUrgentTickSecRef.current = null;

    if (!active) return;

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const left = Math.max(0, totalMs - elapsed);
      setRemainingMs(left);

      const ratio = left / totalMs;
      const secLeft = Math.ceil(left / 1000);
      if (ratio <= 0.3 && left > 0 && lastUrgentTickSecRef.current !== secLeft) {
        lastUrgentTickSecRef.current = secLeft;
        playTensionTick(true, sfxRef.current);
      }

      if (left <= 0) {
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpireRef.current();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [durationSeconds, active, timerKey]);

  const totalMs = Math.max(1000, durationSeconds * 1000);
  const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const isUrgent = pct <= 30;
  const secondsDisplay = Math.max(0, Math.ceil(remainingMs / 1000));

  return (
    <div
      data-testid="zombie-tension-timer"
      className="rounded-2xl bg-[#0D131D]/90 border border-slate-700/60 px-3.5 py-2.5 space-y-1.5 shadow-inner"
    >
      <div className="flex items-center justify-between gap-2 text-xs font-black">
        <span
          className={`inline-flex items-center gap-1.5 ${
            isUrgent && active ? 'text-rose-400 animate-pulse' : 'text-amber-300'
          }`}
        >
          <Clock size={14} />
          <span>
            {active
              ? isArabic
                ? 'الصمت قرار حقيقي — الوقت ينفد'
                : 'Silence is a real choice — Time running out'
              : isArabic
                ? 'تم حسم القرار'
                : 'Decision locked'}
          </span>
        </span>
        <span
          className={`tabular-nums px-2 py-0.5 rounded-full text-[11px] font-black border ${
            isUrgent && active
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse'
              : 'bg-amber-500/15 text-amber-300 border-amber-400/35'
          }`}
        >
          {secondsDisplay}s
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={durationSeconds}
        aria-valuenow={secondsDisplay}
        className="w-full h-2.5 rounded-full bg-slate-900/95 overflow-hidden border border-slate-700/50"
      >
        <div
          className={`h-full rounded-full transition-colors duration-200 ${
            isUrgent
              ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 animate-pulse'
              : 'bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
