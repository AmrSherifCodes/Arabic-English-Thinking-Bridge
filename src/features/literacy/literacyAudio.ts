// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { stopUnifiedTts } from '../../utils/offlineTts';
import { speakWithEngine, stopSpeech } from '../../utils/speechEngine';
import { unlockAudio } from '../../utils/audio';
import type { LiteracyAudioItem } from './types';

let activeHtmlAudio: HTMLAudioElement | null = null;

export function stopLiteracyAudio(): void {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // Ignore media cleanup errors
    }
    activeHtmlAudio = null;
  }
  stopSpeech();
  void stopUnifiedTts();
}

/**
 * Plays an optional human-recorded `audioUrl` if supplied, falling back cleanly
 * to the unified offline `speakText()` engine (`ar-SA` @ 0.85 for crisp tashkeel,
 * `ar-EG` @ 0.90 for warm Egyptian coaching).
 */
export async function playLiteracyAudio(
  item: LiteracyAudioItem,
  mode: 'tashkeel' | 'coach' = 'tashkeel',
  onEnd?: () => void
): Promise<boolean> {
  const cleanText = (item.text || '').trim();
  stopLiteracyAudio();

  try {
    unlockAudio();
  } catch {
    // Ignore audio context unlock errors in headless/restricted contexts
  }

  if (item.audioUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(item.audioUrl);
      activeHtmlAudio = audio;
      const played = await new Promise<boolean>((resolve) => {
        audio.onended = () => {
          if (activeHtmlAudio === audio) activeHtmlAudio = null;
          onEnd?.();
          resolve(true);
        };
        audio.onerror = () => {
          if (activeHtmlAudio === audio) activeHtmlAudio = null;
          resolve(false);
        };
        audio.play().catch(() => {
          if (activeHtmlAudio === audio) activeHtmlAudio = null;
          resolve(false);
        });
      });
      if (played) return true;
    } catch {
      // Fall through to offline TTS
    }
  }

  if (!cleanText) {
    onEnd?.();
    return false;
  }

  const lang = mode === 'coach' ? 'ar-EG' : 'ar-EG';
  const rate = mode === 'coach' ? 0.95 : 0.9;

  return speakWithEngine({
    text: cleanText,
    lang,
    rate,
    onEnd,
  });
}

export function speakCoach(text: string, audioUrl?: string, onEnd?: () => void): Promise<boolean> {
  return playLiteracyAudio({ text, audioUrl }, 'coach', onEnd);
}

export function speakTashkeel(text: string, audioUrl?: string, onEnd?: () => void): Promise<boolean> {
  return playLiteracyAudio({ text, audioUrl }, 'tashkeel', onEnd);
}
