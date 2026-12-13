// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/**
 * Tactile Android/iOS Capacitor + Web Haptics Engine.
 * Uses native `@capacitor/haptics` on Capacitor platforms and safely falls back
 * to `navigator.vibrate?.()` on web browsers.
 * Respects both user preference toggle (default ON) and `prefers-reduced-motion: reduce`.
 */

export const HAPTICS_STORAGE_KEY = 'tb.haptics.enabled';
const PREFS_STORAGE_KEY = 'tb.preferences.v1';

export const HAPTIC_PATTERNS = {
  tap: 10,
  combo: [14, 24, 18] as number[],
  warning: [22, 30, 18] as number[],
  success: [15, 35, 25] as number[],
  gentleNudge: [25, 25, 25] as number[],
  celebrate: [20, 40, 20, 40, 40] as number[],
} as const;

type HapticKind = 'tap' | 'combo' | 'warning' | 'success' | 'gentleNudge' | 'celebrate';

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
      if (kind === 'tap') {
        void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      } else if (kind === 'combo' || kind === 'gentleNudge') {
        void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
      } else if (kind === 'warning') {
        void Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
      } else if (kind === 'success') {
        void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
      } else {
        void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
        void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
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
  const nativeFired = fireNativeHaptic(kind);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return navigator.vibrate(pattern) || nativeFired;
    }
  } catch {
    // Ignore unsupported or blocked vibration calls
  }
  return nativeFired;
}

export const haptics = {
  /** Subtle light impact for word-tile / letter-tile tap, card flips, and nav tabs. */
  tap(): boolean {
    return firePattern(HAPTIC_PATTERNS.tap, 'tap');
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

  /** Celebratory cascade for streak ignition, level-up, and Name Forge completion. */
  celebrate(): boolean {
    return firePattern(HAPTIC_PATTERNS.celebrate, 'celebrate');
  },

  isEnabled: isHapticsEnabled,
  setEnabled: setHapticsEnabled,
};
