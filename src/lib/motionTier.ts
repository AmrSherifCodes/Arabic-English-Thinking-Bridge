// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type MotionTier = 'rich' | 'lite';
export type MotionPreference = 'auto' | 'rich' | 'lite';

export const MOTION_PREF_STORAGE_KEY = 'tb.motionTier.v1';
export const MOTION_CHANGE_EVENT = 'tb:motion-tier-changed';

const SAMPLE_FRAMES = 30;
const LITE_FRAME_MS_THRESHOLD = 24;

let activeTier: MotionTier = 'rich';

export function getMotionPreference(): MotionPreference {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(MOTION_PREF_STORAGE_KEY);
      if (saved === 'auto' || saved === 'rich' || saved === 'lite') {
        return saved;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

export function getCurrentMotionTier(): MotionTier {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.motion;
    if (attr === 'rich' || attr === 'lite') return attr;
  }
  return activeTier;
}

export function applyMotionTier(tier: MotionTier): void {
  activeTier = tier;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.motion = tier;
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MOTION_CHANGE_EVENT, { detail: { tier } }));
  }
}

function shouldForceLiteHeuristics(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : undefined;
    if (typeof cores === 'number' && cores > 0 && cores <= 2) {
      return true;
    }
  } catch {
    // Ignore media query errors
  }
  return false;
}

function sampleFrameBudget(onComplete: (avgFrameMs: number) => void): () => void {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    return () => {};
  }
  let rafId = 0;
  let count = 0;
  let prevTime = 0;
  let totalDelta = 0;
  let cancelled = false;

  const tick = (now: number) => {
    if (cancelled) return;
    if (prevTime > 0) {
      const delta = now - prevTime;
      // Ignore background-tab spikes (> 250ms) so a tab switch doesn't skew results
      if (delta > 0 && delta < 250) {
        totalDelta += delta;
        count += 1;
      }
    }
    prevTime = now;

    if (count >= SAMPLE_FRAMES) {
      onComplete(totalDelta / count);
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}

let cancelActiveSample: (() => void) | null = null;

export function setMotionPreference(pref: MotionPreference): MotionTier {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MOTION_PREF_STORAGE_KEY, pref);
    }
  } catch {
    // Ignore storage errors
  }

  if (cancelActiveSample) {
    cancelActiveSample();
    cancelActiveSample = null;
  }

  if (pref === 'rich' || pref === 'lite') {
    applyMotionTier(pref);
    return pref;
  }

  return initMotionTier();
}

/**
 * Bootstraps `document.documentElement.dataset.motion = "rich" | "lite"`.
 * Samples 30 rAF frames in Auto mode and downgrades to "lite" if avg frame time > 24ms.
 */
export function initMotionTier(): MotionTier {
  const pref = getMotionPreference();
  if (pref === 'rich' || pref === 'lite') {
    applyMotionTier(pref);
    return pref;
  }

  if (shouldForceLiteHeuristics()) {
    applyMotionTier('lite');
    return 'lite';
  }

  applyMotionTier('rich');

  if (cancelActiveSample) {
    cancelActiveSample();
    cancelActiveSample = null;
  }

  cancelActiveSample = sampleFrameBudget((avgFrameMs) => {
    cancelActiveSample = null;
    if (getMotionPreference() !== 'auto') return;
    if (avgFrameMs > LITE_FRAME_MS_THRESHOLD) {
      applyMotionTier('lite');
    } else {
      applyMotionTier('rich');
    }
  });

  return 'rich';
}
