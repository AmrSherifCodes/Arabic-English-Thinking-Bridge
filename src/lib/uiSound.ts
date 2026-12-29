// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { isSfxEnabled, setSfxEnabled, soundFX } from '../utils/soundFX';

export function isUiSoundEnabled(): boolean {
  return isSfxEnabled();
}

export function setUiSoundEnabled(enabled: boolean): void {
  setSfxEnabled(enabled);
}

/** Soft muted wood-click for tactile tile taps (delegates to organic soundFX). */
export function playWoodClick(): void {
  soundFX.playChipSelect();
}

/** Warm short two-note marimba pluck for correct answers. */
export function playCorrectChime(): void {
  soundFX.playCorrect();
}

/** Gentle muted wooden knock for wrong answers. */
export function playWrongThud(): void {
  soundFX.playError();
}
