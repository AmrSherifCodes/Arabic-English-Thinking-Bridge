// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/**
 * Tactile Android/iOS Capacitor + Web Haptics Engine.
 * Uses native `@capacitor/haptics` on Capacitor platforms (never double-firing
 * `navigator.vibrate`) and safely falls back to `navigator.vibrate?.()` on web.
 * Respects both user preference toggle (default ON) and `prefers-reduced-motion: reduce`.
 */

export const HAPTICS_STORAGE_KEY = 'tb.haptics.enabled';
const PREFS_STORAGE_KEY = 'tb.preferences.v1';

export const HAPTIC_PATTERNS = {
  select: 6,
  tap: 10,
  snap: 14,
  combo: [14, 24, 18] as number[],
  warning: [22, 30, 18] as number[],
  success: [15, 35, 25] as number[],
  gentleNudge: [25, 25, 25] as number[],
  celebrate: [20, 40, 20, 40, 40] as number[],
} as const;

type HapticKind =
  | 'select'
  | 'tap'
  | 'snap'
  | 'combo'
  | 'warning'
  | 'success'
  | 'gentleNudge'
  | 'celebrate';

export function prefersReducedMotion(): boolean {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  } catch {
    // Ignore matchMedia errors
  }
  return false;
}

export function isHapticsEnabled(): boolean {
  try {
    if (prefersReducedMotion()) {
      return false;
    }
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return true;
    }
    const direct = localStorage.getItem(HAPTICS_STORAGE_KEY);
    if (direct === 'false') return false;
    if (direct === 'true') return true;

    const rawPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as { hapticsEnabled?: unknown };
      if (typeof parsed.hapticsEnabled === 'boolean') {
        return parsed.hapticsEnabled;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export function setHapticsEnabled(enabled: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? 'true' : 'false');
    }
  } catch {
    // Ignore storage access errors
  }
}

function fireNativeHaptic(kind: HapticKind): boolean {
  try {
    if (typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform()) {
      if (kind === 'select') {
        void Haptics.selectionChanged().catch(() => {});
      } else if (kind === 'tap') {
        void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      } else if (kind === 'snap' || kind === 'combo' || kind === 'gentleNudge') {
        void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
      } else if (kind === 'warning') {
        void Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
      } else if (kind === 'success') {
        void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
      } else {
        // Staggered 3-beat celebratory cadence: 0ms Light -> 70ms Medium -> 150ms Success
        void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
        globalThis.setTimeout(() => {
          void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
        }, 70);
        globalThis.setTimeout(() => {
          void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
        }, 150);
      }
      return true;
    }
  } catch {
    // Fall back to web vibrate below
  }
  return false;
}

function firePattern(pattern: number | number[], kind: HapticKind): boolean {
  if (!isHapticsEnabled()) return false;
  // Prevent Android double-fire bug: if native Capacitor haptics handled it, return immediately.
  if (fireNativeHaptic(kind)) {
    return true;
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return Boolean(navigator.vibrate(pattern));
    }
  } catch {
    // Ignore unsupported or blocked vibration calls
  }
  return false;
}

export const haptics = {
  /** Micro selection tick for flashcard flips, word saves, and toggle switches. */
  select(): boolean {
    return firePattern(HAPTIC_PATTERNS.select, 'select');
  },

  /** Subtle light impact for buttons and nav tabs. */
  tap(): boolean {
    return firePattern(HAPTIC_PATTERNS.tap, 'tap');
  },

  /** Medium tactile snap when a word tile clicks into a sentence slot. */
  snap(): boolean {
    return firePattern(HAPTIC_PATTERNS.snap, 'snap');
  },

  /** Medium tactile pulse on combo streaks (x2 / x3 / x5). */
  combo(multiplier = 2): boolean {
    const pattern =
      multiplier >= 5
        ? [18, 22, 24, 22, 28]
        : multiplier >= 3
          ? [16, 22, 22]
          : HAPTIC_PATTERNS.combo;
    return firePattern(pattern, 'combo');
  },

  /** Gentle warning tap on mistake. */
  warning(): boolean {
    return firePattern(HAPTIC_PATTERNS.warning, 'warning');
  },

  /** Encouraging double-pulse for correct answers, forged name, and saved stars. */
  success(): boolean {
    return firePattern(HAPTIC_PATTERNS.success, 'success');
  },

  /** Soft rhythmic nudge for cognitive coach hints and retry moments. */
  gentleNudge(): boolean {
    return firePattern(HAPTIC_PATTERNS.gentleNudge, 'gentleNudge');
  },

  /** Celebratory staggered 3-beat cadence for streak ignition, onboarding win, and level-up. */
  celebrate(): boolean {
    return firePattern(HAPTIC_PATTERNS.celebrate, 'celebrate');
  },

  isEnabled: isHapticsEnabled,
  setEnabled: setHapticsEnabled,
};
