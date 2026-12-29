// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { haptics, prefersReducedMotion } from './haptics';

const PREFS_STORAGE_KEY = 'tb.preferences.v1';
const LEGACY_UI_SOUND_KEY = 'tb.uiSoundEnabled.v1';
const LEGACY_SOUND_MUTED_KEY = 'tb.soundMuted.v10';

const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5] as const; // C5, D5, E5, G5, A5, C6

export function isSfxEnabled(): boolean {
  try {
    if (prefersReducedMotion()) return false;
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return true;

    const rawPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as { sfxEnabled?: unknown };
      if (typeof parsed.sfxEnabled === 'boolean') {
        return parsed.sfxEnabled;
      }
    }

    if (localStorage.getItem(LEGACY_SOUND_MUTED_KEY) === 'true') return false;
    const legacyUi = localStorage.getItem(LEGACY_UI_SOUND_KEY);
    if (legacyUi === 'false' || legacyUi === '0') return false;
  } catch {
    // Ignore storage read errors
  }
  return true;
}

export function setSfxEnabled(enabled: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LEGACY_UI_SOUND_KEY, enabled ? 'true' : 'false');
    localStorage.setItem(LEGACY_SOUND_MUTED_KEY, enabled ? 'false' : 'true');
    const rawPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
    const parsed = rawPrefs ? (JSON.parse(rawPrefs) as Record<string, unknown>) : {};
    parsed.sfxEnabled = enabled;
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Warm Organic Acoustic Micro-SFX Engine (100% Offline Web Audio API).
 * All oscillators & filtered noise route through a warm master lowpass filter
 * (2100Hz, Q: 0.7) with a 5ms linear attack ramp to eliminate speaker pops.
 */
class SoundFX {
  private ctx: AudioContext | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private getAudioGraph(): { ctx: AudioContext; out: AudioNode } | null {
    if (!isSfxEnabled()) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.masterFilter) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2100;
      filter.Q.value = 0.7;
      filter.connect(this.ctx.destination);
      this.masterFilter = filter;
    }

    return { ctx: this.ctx, out: this.masterFilter };
  }

  private getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /** Helper: plays a click-free damped oscillator with mandatory 5ms attack ramp. */
  private triggerTone(
    ctx: AudioContext,
    out: AudioNode,
    opts: {
      type: OscillatorType;
      startFreq: number;
      endFreq?: number;
      startTime: number;
      duration: number;
      peakGain: number;
    }
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const { type, startFreq, endFreq, startTime, duration, peakGain } = opts;

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== undefined && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    // Mandatory 5ms linear attack ramp (0.0001 -> peak) to eliminate speaker pops
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  /** Soft wooden/keycap tap: bandpass percussive transient + damped sine 420Hz -> 560Hz (40ms, gain 0.07). */
  playChipSelect(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      // Short percussive wood transient
      const noise = ctx.createBufferSource();
      noise.buffer = this.getWhiteNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.Q.setValueAtTime(2.0, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.035, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.03);

      // Soft damped sine body
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 420,
        endFreq: 560,
        startTime: now,
        duration: 0.04,
        peakGain: 0.07,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Warm tactile woody thock for tile snapping into sentence slots (280Hz -> 190Hz triangle, 55ms, gain 0.09). */
  playTileSnap(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      this.triggerTone(ctx, out, {
        type: 'triangle',
        startFreq: 280,
        endFreq: 190,
        startTime: now,
        duration: 0.055,
        peakGain: 0.09,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Soft paper-turn whoosh (bandpass-filtered white noise 1200Hz -> 800Hz, 85ms, gain 0.05). */
  playCardFlip(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = this.getWhiteNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1200, now);
      bp.frequency.exponentialRampToValueAtTime(800, now + 0.085);
      bp.Q.setValueAtTime(1.4, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      noise.connect(bp);
      bp.connect(gain);
      gain.connect(out);
      noise.start(now);
      noise.stop(now + 0.095);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Backwards-compatible alias for playCardFlip(). */
  playFlipCoin(): void {
    this.playCardFlip();
  }

  /** Warm marimba major-third pluck (C5 -> E5 damped sine + soft 2nd harmonic, 220ms). */
  playCorrect(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      // C5 (523.25Hz) + soft 2nd harmonic
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 523.25,
        startTime: now,
        duration: 0.14,
        peakGain: 0.11,
      });
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 1046.5,
        startTime: now,
        duration: 0.09,
        peakGain: 0.025,
      });
      // E5 (659.25Hz) major-third step
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 659.25,
        startTime: now + 0.06,
        duration: 0.16,
        peakGain: 0.12,
      });
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 1318.51,
        startTime: now + 0.06,
        duration: 0.11,
        peakGain: 0.025,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** True pentatonic rising marimba (C5, D5, E5, G5, A5, C6) synced with haptics.combo(streak). */
  playComboChord(streak = 1): void {
    haptics.combo(Math.max(2, streak));
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      const idx = Math.max(0, Math.min(PENTATONIC_SCALE.length - 1, Math.floor(streak) - 1));
      const rootFreq = PENTATONIC_SCALE[idx];
      const nextFreq = PENTATONIC_SCALE[Math.min(PENTATONIC_SCALE.length - 1, idx + 1)];

      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: rootFreq,
        startTime: now,
        duration: 0.15,
        peakGain: 0.1,
      });
      this.triggerTone(ctx, out, {
        type: 'triangle',
        startFreq: nextFreq,
        startTime: now + 0.055,
        duration: 0.16,
        peakGain: 0.08,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Gentle muted low wooden knock (filtered triangle 210Hz -> 160Hz, 140ms, gain 0.07) — zero harsh sawtooth. */
  playError(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      this.triggerTone(ctx, out, {
        type: 'triangle',
        startFreq: 210,
        endFreq: 160,
        startTime: now,
        duration: 0.14,
        peakGain: 0.07,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Warm 4-note acoustic harp/marimba arpeggio (C5, E5, G5, C6) synced with haptics.celebrate(). */
  playFanfare(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5] as const;
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.075;
        this.triggerTone(ctx, out, {
          type: 'sine',
          startFreq: freq,
          startTime: start,
          duration: 0.34,
          peakGain: 0.11,
        });
        this.triggerTone(ctx, out, {
          type: 'triangle',
          startFreq: freq * 2,
          startTime: start,
          duration: 0.16,
          peakGain: 0.022,
        });
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Dignified warm low chime for Battle of Mu'tah Easter Egg. */
  playMutahChime(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      this.triggerTone(ctx, out, {
        type: 'sine',
        startFreq: 146.83, // D3
        startTime: now,
        duration: 1.8,
        peakGain: 0.16,
      });
      this.triggerTone(ctx, out, {
        type: 'triangle',
        startFreq: 73.42, // D2
        startTime: now,
        duration: 1.8,
        peakGain: 0.1,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /** Soft low percussive thump (replaces legacy harsh sawtooth explosion). */
  playExplosion(): void {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    try {
      const now = ctx.currentTime;
      this.triggerTone(ctx, out, {
        type: 'triangle',
        startFreq: 190,
        endFreq: 75,
        startTime: now,
        duration: 0.16,
        peakGain: 0.1,
      });
    } catch {
      // Ignore Web Audio errors
    }
  }
}

export const soundFX = new SoundFX();
