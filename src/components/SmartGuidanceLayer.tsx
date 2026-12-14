// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { AmrGuide } from './AmrGuide';
import {
  AUDIO_GUIDE_UPDATED_EVENT,
  DEFAULT_IDLE_NUDGE_MS,
  getScreenGuidanceCopy,
  isAudioGuideAutoEnabled,
  setAudioGuideAutoEnabled,
} from '../utils/smartGuidance';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';
import { haptics } from '../utils/haptics';

export interface SmartGuidanceLayerProps {
  screenKey: string;
  isArabic: boolean;
  idleDelayMs?: number;
  disabled?: boolean;
}

const PULSE_CLASS = 'tb-guidance-pulse-ring';
const GUIDANCE_NUDGE_DISMISSED_KEY = 'tb.guidanceNudgeDismissed.v1';

function isNudgeDismissed(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(GUIDANCE_NUDGE_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

function findPrimaryElement(selectors: readonly string[]): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  for (const sel of selectors) {
    try {
      const el = document.querySelector<HTMLElement>(sel);
      if (el && el.offsetParent !== null && !el.hasAttribute('disabled')) {
        return el;
      }
    } catch {
      // Ignore invalid selector
    }
  }
  return null;
}

/**
 * App-wide "Never Static, Never Stuck" Living Guidance Layer:
 * - Tracks user inactivity per screen and triggers a gentle Smart Nudge + pulsing highlight ring.
 * - Exposes a persistent, unmistakable "🔊 اشرح لي" floating button on every screen.
 * - Speaks plain Egyptian Arabic guidance automatically when Audio-Guide mode is active.
 */
export const SmartGuidanceLayer: React.FC<SmartGuidanceLayerProps> = ({
  screenKey,
  isArabic,
  idleDelayMs = DEFAULT_IDLE_NUDGE_MS,
  disabled = false,
}) => {
  const [nudgeVisible, setNudgeVisible] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState<boolean>(isNudgeDismissed);
  const [speaking, setSpeaking] = useState(false);
  const [autoAudio, setAutoAudio] = useState<boolean>(() => isAudioGuideAutoEnabled());
  const highlightedElRef = useRef<HTMLElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const isSuppressedScreen = screenKey === 'science';

  const guidance = getScreenGuidanceCopy(screenKey);

  const clearHighlight = useCallback(() => {
    if (highlightedElRef.current) {
      highlightedElRef.current.classList.remove(PULSE_CLASS);
      highlightedElRef.current = null;
    }
  }, []);

  const applyPrimaryHighlight = useCallback(() => {
    clearHighlight();
    const target = findPrimaryElement(guidance.primarySelectors);
    if (target) {
      target.classList.add(PULSE_CLASS);
      highlightedElRef.current = target;
    }
  }, [clearHighlight, guidance.primarySelectors]);

  const speakGuidance = useCallback(
    (fullExplain: boolean) => {
      try {
        unlockAudio();
        setSpeaking(true);
        const text = fullExplain
          ? isArabic
            ? guidance.spokenAr
            : guidance.spokenEn
          : isArabic
            ? guidance.nudgeAr
            : guidance.nudgeEn;
        void speakUnified({
          text,
          lang: isArabic ? 'ar-EG' : 'en-US',
          rate: 0.92,
          isArabic,
          onEnd: () => setSpeaking(false),
          onError: () => setSpeaking(false),
        });
      } catch {
        setSpeaking(false);
      }
    },
    [guidance, isArabic]
  );

  // Sync auto-audio preference across components
  useEffect(() => {
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      setAutoAudio(typeof detail === 'boolean' ? detail : isAudioGuideAutoEnabled());
    };
    window.addEventListener(AUDIO_GUIDE_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(AUDIO_GUIDE_UPDATED_EVENT, onUpdate);
  }, []);

  // Reset visible nudge on screen transitions while keeping permanent dismissal intact
  useEffect(() => {
    setNudgeVisible(false);
    clearHighlight();
  }, [screenKey, clearHighlight]);

  // Idle timer tracker ("If it's static, you get hints")
  useEffect(() => {
    if (disabled || nudgeDismissed || isSuppressedScreen || typeof window === 'undefined') return;

    const scheduleIdle = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        setNudgeVisible(true);
        applyPrimaryHighlight();
        if (isAudioGuideAutoEnabled()) {
          speakGuidance(false);
        }
      }, idleDelayMs);
    };

    const handleActivity = () => {
      setNudgeVisible(false);
      clearHighlight();
      scheduleIdle();
    };

    scheduleIdle();

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      clearHighlight();
    };
  }, [screenKey, idleDelayMs, disabled, nudgeDismissed, isSuppressedScreen, applyPrimaryHighlight, clearHighlight, speakGuidance]);

  if (disabled || nudgeDismissed || isSuppressedScreen || !nudgeVisible) return null;

  const handleDismiss = () => {
    setNudgeDismissed(true);
    try {
      window.localStorage.setItem(GUIDANCE_NUDGE_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setNudgeVisible(false);
    clearHighlight();
  };

  const handleToggleAutoAudio = () => {
    haptics.tap();
    const next = !autoAudio;
    setAudioGuideAutoEnabled(next);
    setAutoAudio(next);
    if (next) {
      speakGuidance(false);
    }
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] end-3 sm:end-5 z-[90] flex flex-col items-end gap-2 pointer-events-none max-w-[calc(100vw-1.5rem)]"
    >
      <div
        role="status"
        aria-live="polite"
        data-testid="smart-idle-nudge"
        className="pointer-events-auto w-[min(20.5rem,calc(100vw-1.5rem))] rounded-3xl border-2 p-3.5 shadow-xl space-y-2.5 text-start tb-amr-peek-in"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--accent)',
          color: 'var(--ink)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <AmrGuide mood="encourage" isArabic={isArabic} size={52} className="shrink-0" />
            <p className="text-xs sm:text-sm font-black leading-snug break-words pt-1" style={{ color: 'var(--ink)' }}>
              {isArabic ? guidance.nudgeAr : guidance.nudgeEn}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={isArabic ? 'إغلاق التلميح' : 'Dismiss hint'}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => speakGuidance(true)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Volume2 size={14} className={speaking ? 'animate-pulse' : ''} />
            <span>{isArabic ? 'اسمع الشرح' : 'Hear Guide'}</span>
          </button>

          <button
            type="button"
            data-testid="smart-auto-audio-toggle"
            onClick={handleToggleAutoAudio}
            aria-pressed={autoAudio}
            className="min-h-[40px] px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer"
            style={{
              backgroundColor: autoAudio ? 'var(--gold-soft)' : 'var(--bg)',
              borderColor: autoAudio ? 'var(--gold)' : 'var(--border)',
              color: autoAudio ? 'var(--gold)' : 'var(--ink-muted)',
            }}
          >
            {isArabic
              ? autoAudio
                ? '🔊 صوت تلقائي: شغّال'
                : '🔇 صوت تلقائي: مقفول'
              : autoAudio
                ? '🔊 Auto-Speak: ON'
                : '🔇 Auto-Speak: OFF'}
          </button>
        </div>
      </div>
    </div>
  );
};
