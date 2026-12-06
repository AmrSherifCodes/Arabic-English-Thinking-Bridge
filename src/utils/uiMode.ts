/**
 * App-wide UI Complexity Mode utility:
 * - 'simple' (بسيط / Easy & Elder): 56px+ oversized buttons, 1.25x typography, auto-read audio, max 2 primary actions
 * - 'standard' (عادي / Standard): Balanced modern mobile UI (default)
 * - 'pro' (متقدم / Technical Pro): Compact density, grammar transfer notes, Anki review intervals
 */

import { useState, useEffect } from 'react';
import { updateUserPreferences } from './userPreferences';

export type UiMode = 'simple' | 'standard' | 'pro';

export const UI_MODE_STORAGE_KEY = 'tb.ui_mode';
export const UI_MODE_CHANGE_EVENT = 'tb:ui-mode-changed';

let _inMemoryMode: UiMode = 'standard';

export function isValidUiMode(val: unknown): val is UiMode {
  return val === 'simple' || val === 'standard' || val === 'pro';
}

export function getUiMode(): UiMode {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(UI_MODE_STORAGE_KEY);
      if (isValidUiMode(val)) return val;
    }
  } catch {}
  return _inMemoryMode;
}

export function setUiMode(mode: UiMode): void {
  const safeMode: UiMode = isValidUiMode(mode) ? mode : 'standard';
  _inMemoryMode = safeMode;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(UI_MODE_STORAGE_KEY, safeMode);
      window.localStorage.setItem('tb.uiMode', safeMode === 'simple' ? 'easy' : safeMode);
      updateUserPreferences({ simpleMode: safeMode === 'simple' }, window.localStorage);
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.classList.toggle('tb-simple-mode', safeMode === 'simple');
      document.documentElement.setAttribute('data-ui-mode', safeMode === 'simple' ? 'easy' : safeMode);
    }
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(
        new CustomEvent(UI_MODE_CHANGE_EVENT, { detail: safeMode })
      );
    }
  } catch (err) {
    console.warn('Unable to persist UI mode state.', err);
  }
}

export function syncUiModeClass(): UiMode {
  try {
    const mode = getUiMode();
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.classList.toggle('tb-simple-mode', mode === 'simple');
      document.documentElement.setAttribute('data-ui-mode', mode === 'simple' ? 'easy' : mode);
    }
    return mode;
  } catch {
    return 'standard';
  }
}

export function useUiMode(): [UiMode, (mode: UiMode) => void] {
  const [mode, setModeState] = useState<UiMode>(() => getUiMode());

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (isValidUiMode(detail)) {
        setModeState(detail);
      }
    };
    const storageHandler = (e: StorageEvent) => {
      if (e.key === UI_MODE_STORAGE_KEY && isValidUiMode(e.newValue)) {
        setModeState(e.newValue);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(UI_MODE_CHANGE_EVENT, handler);
      window.addEventListener('storage', storageHandler);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener(UI_MODE_CHANGE_EVENT, handler);
        window.removeEventListener('storage', storageHandler);
      }
    };
  }, []);

  const changeMode = (newMode: UiMode) => {
    setUiMode(newMode);
    setModeState(newMode);
  };

  return [mode, changeMode];
}

export type UiPreset = 'beginner_big' | 'standard' | 'pro_compact';

export const UI_PRESET_STORAGE_KEY = 'tb.ui_preset';
export const UI_PRESET_CHANGE_EVENT = 'tb:ui-preset-changed';

let _inMemoryPreset: UiPreset = 'standard';

export function isValidUiPreset(val: unknown): val is UiPreset {
  return val === 'beginner_big' || val === 'standard' || val === 'pro_compact';
}

export function getUiPreset(): UiPreset {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(UI_PRESET_STORAGE_KEY);
      if (isValidUiPreset(val)) return val;
    }
  } catch {}
  return _inMemoryPreset;
}

export function syncUiPresetClass(): UiPreset {
  try {
    const preset = getUiPreset();
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.uiPreset = preset;
    }
    return preset;
  } catch {
    return 'standard';
  }
}

export function setUiPreset(preset: UiPreset): void {
  const safePreset: UiPreset = isValidUiPreset(preset) ? preset : 'standard';
  _inMemoryPreset = safePreset;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(UI_PRESET_STORAGE_KEY, safePreset);
      const rawProfile = window.localStorage.getItem('tb.userProfile');
      if (rawProfile) {
        try {
          const parsed = JSON.parse(rawProfile) as Record<string, unknown> | null;
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            window.localStorage.setItem(
              'tb.userProfile',
              JSON.stringify({ ...parsed, uiPreset: safePreset })
            );
          }
        } catch {}
      }
      updateUserPreferences({ simpleMode: safePreset === 'beginner_big' }, window.localStorage);
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.uiPreset = safePreset;
    }
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(
        new CustomEvent(UI_PRESET_CHANGE_EVENT, { detail: safePreset })
      );
    }
  } catch (err) {
    console.warn('Unable to persist UI preset state.', err);
  }
}

export function useUiPreset(): [UiPreset, (preset: UiPreset) => void] {
  const [preset, setPresetState] = useState<UiPreset>(() => getUiPreset());

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (isValidUiPreset(detail)) {
        setPresetState(detail);
      }
    };
    const storageHandler = (e: StorageEvent) => {
      if (e.key === UI_PRESET_STORAGE_KEY && isValidUiPreset(e.newValue)) {
        setPresetState(e.newValue);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(UI_PRESET_CHANGE_EVENT, handler);
      window.addEventListener('storage', storageHandler);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener(UI_PRESET_CHANGE_EVENT, handler);
        window.removeEventListener('storage', storageHandler);
      }
    };
  }, []);

  const changePreset = (next: UiPreset) => {
    setUiPreset(next);
    setPresetState(next);
  };

  return [preset, changePreset];
}
