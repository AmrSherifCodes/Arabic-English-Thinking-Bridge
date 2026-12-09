// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, Volume2, X } from 'lucide-react';
import { MASCOT_ASSETS, MascotMood } from '../constants/mascotMap';
import { speakUnified } from '../utils/offlineTts';
import { unlockAudio } from '../utils/audio';
import { haptics } from '../utils/haptics';

export interface AmrGuideProps {
  mood: MascotMood;
  isArabic?: boolean;
  size?: number;
  className?: string;
}

/**
 * Reusable 2D Guide Avatar component displaying the transparent 512x512 WebP mascot poses
 * with zero layout shift and smooth CSS spring transitions.
 */
export const AmrGuide: React.FC<AmrGuideProps> = ({
  mood,
  isArabic = true,
  size = 88,
  className = '',
}) => {
  const asset = MASCOT_ASSETS[mood] || MASCOT_ASSETS.welcome;

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        key={mood}
        src={asset.src}
        alt={isArabic ? asset.altAr : asset.altEn}
        width={size}
        height={size}
        loading="eager"
        decoding="async"
        className="w-full h-full object-contain tb-mascot-spring pointer-events-none"
      />
    </div>
  );
};

export interface AmrGuideDockProps {
  visible: boolean;
  mood?: MascotMood;
  messageAr: string;
  messageEn: string;
  isArabic?: boolean;
  pointToSettings?: boolean;
  onDismiss: () => void;
  onAction?: () => void;
}

/**
 * Subtle, non-blocking corner guide dock. Dismisses in 1 tap.
 */
export const AmrGuideDock: React.FC<AmrGuideDockProps> = ({
  visible,
  mood = 'pointSettings',
  messageAr,
  messageEn,
  isArabic = true,
  pointToSettings = false,
  onDismiss,
  onAction,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed bottom-[calc(4.9rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-auto sm:end-5 z-[55] max-w-sm mx-auto sm:mx-0 tb-pop-bounce"
    >
      <div
        onClick={onDismiss}
        className="relative flex items-center gap-3 p-3 rounded-2xl border shadow-lg cursor-pointer"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--accent)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <AmrGuide mood={mood} isArabic={isArabic} size={64} />
        <div className="flex-1 min-w-0 space-y-1 text-start">
          <p className="text-xs sm:text-sm font-bold leading-snug" style={{ color: 'var(--ink)' }}>
            {isArabic ? messageAr : messageEn}
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            {pointToSettings && onAction && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                  onAction();
                }}
                className="px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer transition active:scale-95"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                {isArabic ? 'افتح الإعدادات ↗' : 'Open Settings ↗'}
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isArabic ? 'تمام ✓' : 'Got it ✓'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface AmrHintPeekProps {
  /** Whether the active exercise can currently show an idle hint */
  active: boolean;
  /** Unique key per exercise/stage to reset inactivity timer cleanly */
  resetKey: string;
  isArabic: boolean;
  hintAr: string;
  hintEn: string;
  /** Inactivity threshold before Amr peeks out from screen edge (default 5000ms) */
  inactivityMs?: number;
  /** Optional mood override: defaults to thinking / encourage */
  mood?: 'thinking' | 'encourage';
  /** Optional callback when learner taps "Apply / Show Hint" */
  onApplyHint?: () => void;
}

/**
 * 5-Second Inactivity Peek-Out inside active lessons/exercises:
 * After 5000ms of inactivity, Amr's avatar slides smoothly out from the screen edge
 * handing over a contextual hint card (tap to view/hear hint or dismiss).
 * Resets timer on any pointer/keyboard/touch interaction.
 */
export const AmrHintPeek: React.FC<AmrHintPeekProps> = ({
  active,
  resetKey,
  isArabic,
  hintAr,
  hintEn,
  inactivityMs = 5000,
  mood = 'thinking',
  onApplyHint,
}) => {
  const [peeking, setPeeking] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const timerRef = useRef<number | null>(null);
  const dismissedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setPeeking(false);
    setExpanded(false);
    dismissedKeyRef.current = null;
  }, [resetKey]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') {
      setPeeking(false);
      return;
    }

    const schedulePeek = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (dismissedKeyRef.current === resetKey) return;
      timerRef.current = window.setTimeout(() => {
        setPeeking(true);
      }, inactivityMs);
    };

    const onUserActivity = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-testid="amr-hint-peek"]')) return;
      setPeeking(false);
      setExpanded(false);
      schedulePeek();
    };

    schedulePeek();

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'input'];
    events.forEach((ev) => window.addEventListener(ev, onUserActivity, { passive: true }));

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      events.forEach((ev) => window.removeEventListener(ev, onUserActivity));
    };
  }, [active, resetKey, inactivityMs]);

  if (!active || !peeking) return null;

  const hintText = isArabic ? hintAr : hintEn;

  const handleHearHint = () => {
    haptics.tap();
    setExpanded(true);
    try {
      unlockAudio();
      setSpeaking(true);
      void speakUnified({
        text: hintText,
        lang: isArabic ? 'ar-EG' : 'en-US',
        rate: 0.92,
        isArabic,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    } catch {
      setSpeaking(false);
    }
  };

  const handleDismiss = () => {
    haptics.tap();
    dismissedKeyRef.current = resetKey;
    setPeeking(false);
    setExpanded(false);
  };

  return (
    <aside
      data-testid="amr-hint-peek"
      role="status"
      aria-live="polite"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom,0px))] end-2 sm:end-4 z-[145] max-w-[min(21rem,calc(100vw-1rem))] tb-amr-peek-in"
    >
      <div
        className="rounded-3xl border-2 p-3 shadow-xl flex items-end gap-2.5"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--accent)',
          color: 'var(--ink)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <AmrGuide mood={expanded ? 'encourage' : mood} isArabic={isArabic} size={64} className="shrink-0" />

        <div className="flex-1 min-w-0 text-start space-y-2">
          <div className="flex items-start justify-between gap-1.5">
            <span
              className="inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
            >
              <Lightbulb size={12} />
              <span>{isArabic ? 'عمرو جايبلك تلميح مجاني!' : 'Amr brought a free hint!'}</span>
            </span>
            <button
              type="button"
              data-testid="amr-hint-peek-dismiss"
              onClick={handleDismiss}
              aria-label={isArabic ? 'إغلاق التلميح' : 'Dismiss hint'}
              className="min-h-[32px] min-w-[32px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={15} />
            </button>
          </div>

          {expanded ? (
            <p
              data-testid="amr-hint-peek-text"
              className="text-xs sm:text-sm font-bold leading-relaxed break-words"
              style={{ color: 'var(--ink)' }}
            >
              💡 {hintText}
            </p>
          ) : (
            <p className="text-xs font-bold leading-snug" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'محتاج مساعدة سريعة؟ التلميحات مفتوحة بدون حدود.'
                : 'Need a quick nudge? Hints are 100% unlimited.'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="amr-hint-peek-reveal"
              onClick={handleHearHint}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Volume2 size={14} className={speaking ? 'animate-pulse' : ''} />
              <span>{expanded ? (isArabic ? 'اسمع تاني' : 'Hear again') : (isArabic ? 'شوف واسمع التلميح' : 'View & Hear Hint')}</span>
            </button>

            {onApplyHint && (
              <button
                type="button"
                data-testid="amr-hint-peek-apply"
                onClick={() => {
                  haptics.tap();
                  onApplyHint();
                  setPeeking(false);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
              >
                {isArabic ? '✨ ساعدني بكلمة' : '✨ Place Next Word'}
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
