// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function triggerHapticImpact(style: ImpactStyle): void {
  try {
    if (Capacitor.isNativePlatform()) {
      void Haptics.impact({ style }).catch(() => {});
    }
  } catch {
    // Ignore on unsupported web/test environments
  }
}

function triggerHapticNotification(type: NotificationType): void {
  try {
    if (Capacitor.isNativePlatform()) {
      void Haptics.notification({ type }).catch(() => {});
    }
  } catch {
    // Ignore on unsupported web/test environments
  }
}

export function playTensionTick(urgent: boolean, enabled: boolean): void {
  if (urgent) {
    triggerHapticImpact(ImpactStyle.Light);
  }
  if (!enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = urgent ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(urgent ? 880 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 440 : 380, now + 0.045);

    gain.gain.setValueAtTime(urgent ? 0.08 : 0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore Web Audio failures
  }
}

export function playStampThud(
  variant: 'approve' | 'deny' | 'forge',
  enabled: boolean
): void {
  triggerHapticImpact(variant === 'deny' ? ImpactStyle.Heavy : ImpactStyle.Medium);
  if (!enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const startFreq = variant === 'approve' ? 165 : variant === 'forge' ? 210 : 120;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch {
    // Ignore Web Audio failures
  }
}

export function playMemoryChime(enabled: boolean): void {
  triggerHapticImpact(ImpactStyle.Light);
  if (!enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc2.type = 'triangle';

    osc.frequency.setValueAtTime(293.66, now); // D4
    osc2.frequency.setValueAtTime(440.0, now + 0.06); // A4

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now + 0.06);
    osc.stop(now + 0.56);
    osc2.stop(now + 0.56);
  } catch {
    // Ignore Web Audio failures
  }
}

export function playTimeoutHeartbeat(enabled: boolean): void {
  triggerHapticNotification(NotificationType.Warning);
  if (!enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, now + offset);
      osc.frequency.exponentialRampToValueAtTime(46, now + offset + 0.12);

      gain.gain.setValueAtTime(0.2, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  } catch {
    // Ignore Web Audio failures
  }
}

export function playSirenCue(enabled: boolean): void {
  triggerHapticImpact(ImpactStyle.Medium);
  if (!enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(490, now + 0.25);
    osc.frequency.linearRampToValueAtTime(280, now + 0.55);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  } catch {
    // Ignore Web Audio failures
  }
}
