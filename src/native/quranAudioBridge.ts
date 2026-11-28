// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';

export interface NativeQuranPlaybackSnapshot {
  isPlaying: boolean;
  isPaused: boolean;
  isLoading: boolean;
  isOfflineFile: boolean;
  surahNumber: number;
  ayahNumber: number;
  reciterId: string;
  reciterName?: string;
  bitrate: number;
  repeatCount: number; // 1, 3, 5, or -1 (infinite)
  currentRepeat: number;
  playbackSpeed: number;
  sleepTimerMode: 'off' | 'duration' | 'end_of_surah';
  sleepTimerEndMs: number;
  error?: string;
}

export interface NativeQuranPlayOptions {
  surahNumber: number;
  ayahNumber: number;
  reciterId: string;
  reciterName: string;
  bitrate: 64 | 128;
  repeatCount: number; // 1, 3, 5, or -1 (infinite)
  playbackSpeed: number;
  sleepTimerMode: 'off' | 'duration' | 'end_of_surah';
  sleepTimerEndMs: number;
  continueSurahs: boolean;
}

export interface NativeQuranUpdateOptions {
  repeatCount?: number;
  playbackSpeed?: number;
  sleepTimerMode?: 'off' | 'duration' | 'end_of_surah';
  sleepTimerEndMs?: number;
  bitrate?: 64 | 128;
}

interface NativeQuranAudioPlugin {
  requestNotificationPermission(): Promise<{ granted: boolean }>;
  play(options: NativeQuranPlayOptions): Promise<{ started: boolean }>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  stop(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  setOptions(options: NativeQuranUpdateOptions): Promise<void>;
  getState(): Promise<NativeQuranPlaybackSnapshot>;
  addListener(
    eventName: 'stateChange',
    listenerFunc: (snapshot: NativeQuranPlaybackSnapshot) => void
  ): Promise<PluginListenerHandle>;
}

const NativeQuranAudio = registerPlugin<NativeQuranAudioPlugin>('QuranAudio');

export function isNativeQuranAudioAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function requestQuranNotificationPermission(): Promise<boolean> {
  if (!isNativeQuranAudioAvailable()) return false;
  try {
    const res = await NativeQuranAudio.requestNotificationPermission();
    return Boolean(res?.granted);
  } catch {
    return false;
  }
}

export async function nativeQuranPlay(options: NativeQuranPlayOptions): Promise<boolean> {
  if (!isNativeQuranAudioAvailable()) return false;
  try {
    const res = await NativeQuranAudio.play(options);
    return Boolean(res?.started);
  } catch {
    return false;
  }
}

export async function nativeQuranPause(): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.pause();
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranResume(): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.resume();
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranStop(): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.stop();
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranNext(): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.next();
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranPrevious(): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.previous();
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranSetOptions(options: NativeQuranUpdateOptions): Promise<void> {
  if (!isNativeQuranAudioAvailable()) return;
  try {
    await NativeQuranAudio.setOptions(options);
  } catch {
    // Ignore native bridge error
  }
}

export async function nativeQuranGetState(): Promise<NativeQuranPlaybackSnapshot | null> {
  if (!isNativeQuranAudioAvailable()) return null;
  try {
    return await NativeQuranAudio.getState();
  } catch {
    return null;
  }
}

export async function addNativeQuranStateListener(
  cb: (snapshot: NativeQuranPlaybackSnapshot) => void
): Promise<PluginListenerHandle | null> {
  if (!isNativeQuranAudioAvailable()) return null;
  try {
    return await NativeQuranAudio.addListener('stateChange', cb);
  } catch {
    return null;
  }
}
