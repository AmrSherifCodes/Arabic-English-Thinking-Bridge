// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Verified Server Voice Pack Downloader & Offline Audio Cache
 *
 * When a device (especially Android WebView / OEM phones without Google TTS voice
 * packs installed) is missing a required voice locally, this module:
 * 1. Downloads the voice audio from our designated server (`API_BASE_URL/api/tts`)
 *    with real streaming progress (`ReadableStream` bytesLoaded / bytesTotal).
 * 2. Verifies the downloaded file (HTTP 200, audio MIME, minimum byte size, and
 *    valid MP3/WAV/OGG/FLAC header magic bytes — rejecting corrupt/HTML responses).
 * 3. Persists the verified audio locally (Capacitor Filesystem `Directory.Data` on
 *    native Android, Cache API `tb-voice-packs-v1` on Web/PWA) for instant offline
 *    replay at both 1.0x and 0.75x speeds.
 * 4. Exposes a lightweight pub-sub prompt bus so any TTS entrypoint can trigger the
 *    bilingual download modal with zero silent failures.
 */

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { API_BASE_URL } from './api';

export const VOICE_PACK_CACHE_NAME = 'tb-voice-packs-v1';
export const VOICE_PACK_INDEX_KEY = 'tb.voicePacks.v1';

export interface VoiceDownloadProgress {
  loadedBytes: number;
  totalBytes: number | null;
  percent: number;
  stage: 'downloading' | 'verifying' | 'saving' | 'ready';
}

export interface VoiceDownloadRequest {
  text: string;
  lang: string;
  rate: number;
  isArabic?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

type PromptListener = (req: VoiceDownloadRequest) => void;

const promptListeners = new Set<PromptListener>();
let sharedVoiceAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;

function getBaseLang(lang: string): string {
  return (lang || 'en-US').trim().replace('_', '-').toLowerCase().split('-')[0] || 'en';
}

/** Deterministic FNV-1a 32-bit hash for local voice cache filenames. */
export function hashVoiceKey(lang: string, text: string): string {
  const input = `${lang.trim().toLowerCase()}|${text.trim().toLowerCase()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function buildNativeVoicePath(lang: string, text: string): string {
  return `voices/${getBaseLang(lang)}/${hashVoiceKey(lang, text)}.mp3`;
}

function buildWebVoiceCacheUrl(lang: string, text: string): string {
  return `https://tb-voice-offline.local/voices/${getBaseLang(lang)}/${hashVoiceKey(lang, text)}.mp3`;
}

export interface VoicePackIndex {
  enabledLangs: Record<string, { updatedAt: number; clips: number }>;
  cachedKeys?: Record<string, true>;
}

function loadVoicePackIndex(): VoicePackIndex {
  try {
    if (typeof localStorage === 'undefined') return { enabledLangs: {}, cachedKeys: {} };
    const raw = localStorage.getItem(VOICE_PACK_INDEX_KEY);
    if (!raw) return { enabledLangs: {}, cachedKeys: {} };
    const parsed = JSON.parse(raw) as Partial<VoicePackIndex> | null;
    if (parsed && parsed.enabledLangs && typeof parsed.enabledLangs === 'object') {
      return {
        enabledLangs: parsed.enabledLangs,
        cachedKeys: parsed.cachedKeys && typeof parsed.cachedKeys === 'object' ? parsed.cachedKeys : {},
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { enabledLangs: {}, cachedKeys: {} };
}

function saveVoicePackIndex(index: VoicePackIndex): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(VOICE_PACK_INDEX_KEY, JSON.stringify(index));
  } catch {
    // Ignore quota errors
  }
}

export function isServerVoiceEnabledForLang(lang: string): boolean {
  const base = getBaseLang(lang);
  const idx = loadVoicePackIndex();
  return Boolean(idx.enabledLangs[base]);
}

function buildVoiceClipIndexKey(lang: string, text: string): string {
  return `${getBaseLang(lang)}/${hashVoiceKey(lang, text)}`;
}

export function markServerVoiceEnabledForLang(lang: string, text?: string): void {
  const base = getBaseLang(lang);
  const idx = loadVoicePackIndex();
  const prev = idx.enabledLangs[base];
  idx.enabledLangs[base] = {
    updatedAt: Date.now(),
    clips: (prev?.clips ?? 0) + 1,
  };
  if (text && text.trim()) {
    const cachedKeys = idx.cachedKeys ?? {};
    cachedKeys[buildVoiceClipIndexKey(lang, text)] = true;
    idx.cachedKeys = cachedKeys;
  }
  saveVoicePackIndex(idx);
}

/**
 * Verifies that downloaded bytes are real audio (MP3/ID3/MPEG, WAV, OGG, or FLAC)
 * and not an empty payload or an HTML/JSON error page.
 */
export function verifyAudioBytes(
  bytes: Uint8Array,
  contentType?: string | null
): { valid: boolean; reason?: string } {
  if (!bytes || bytes.byteLength < 256) {
    return { valid: false, reason: 'Downloaded audio file is empty or incomplete.' };
  }

  const ct = (contentType || '').toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/json') || ct.includes('text/plain')) {
    return { valid: false, reason: `Unexpected server response type (${ct}).` };
  }

  // Reject HTML / JSON text payloads even if Content-Type was omitted.
  const b0 = bytes[0];
  const b1 = bytes[1];
  const b2 = bytes[2];
  const b3 = bytes[3];
  if (b0 === 0x3c /* '<' */ || b0 === 0x7b /* '{' */) {
    return { valid: false, reason: 'Server returned text instead of audio.' };
  }

  const isId3Mp3 = b0 === 0x49 && b1 === 0x44 && b2 === 0x33; // "ID3"
  const isMpegFrame = b0 === 0xff && (b1 & 0xe0) === 0xe0; // MPEG sync
  const isWav = b0 === 0x52 && b1 === 0x49 && b2 === 0x46 && b3 === 0x46; // "RIFF"
  const isOgg = b0 === 0x4f && b1 === 0x67 && b2 === 0x67 && b3 === 0x53; // "OggS"
  const isFlac = b0 === 0x66 && b1 === 0x4c && b2 === 0x61 && b3 === 0x43; // "fLaC"

  if (isId3Mp3 || isMpegFrame || isWav || isOgg || isFlac) {
    return { valid: true };
  }

  if (ct.startsWith('audio/')) {
    return { valid: true };
  }

  return { valid: false, reason: 'Audio file failed integrity verification.' };
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function saveVerifiedVoiceClip(lang: string, text: string, bytes: Uint8Array): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    try {
      const relPath = buildNativeVoicePath(lang, text);
      await Filesystem.writeFile({
        path: relPath,
        data: uint8ToBase64(bytes),
        directory: Directory.Data,
        recursive: true,
      });
      const uriRes = await Filesystem.getUri({ path: relPath, directory: Directory.Data });
      markServerVoiceEnabledForLang(lang, text);
      return Capacitor.convertFileSrc(uriRes.uri);
    } catch {
      // Fall through to in-memory Blob URL if filesystem is restricted
    }
  } else if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(VOICE_PACK_CACHE_NAME);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const response = new Response(copy.buffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(bytes.byteLength),
        },
      });
      await cache.put(buildWebVoiceCacheUrl(lang, text), response);
    } catch {
      // Ignore cache quota errors
    }
  }

  markServerVoiceEnabledForLang(lang, text);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return URL.createObjectURL(new Blob([copy.buffer], { type: 'audio/mpeg' }));
}

/**
 * Resolves a previously downloaded & verified local audio URL for `(lang, text)`.
 * Returns `null` if not cached locally.
 */
export async function getCachedServerVoiceUrl(
  text: string,
  lang: string
): Promise<{ url: string; revokeOnEnd: boolean } | null> {
  const clean = (text || '').trim();
  if (!clean) return null;

  if (Capacitor.isNativePlatform()) {
    // Fast-path: avoid noisy Capacitor Filesystem.stat (OS-PLUG-FILE-0008) IPC rejections
    // when no offline server voice clips have been downloaded for this language yet.
    if (!isServerVoiceEnabledForLang(lang)) return null;
    try {
      const relPath = buildNativeVoicePath(lang, clean);
      const stat = await Filesystem.stat({ path: relPath, directory: Directory.Data });
      if (stat && Number(stat.size) >= 256 && stat.uri) {
        return { url: Capacitor.convertFileSrc(stat.uri), revokeOnEnd: false };
      }
    } catch {
      // Not cached natively
    }
    return null;
  }

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(VOICE_PACK_CACHE_NAME);
      const match = await cache.match(buildWebVoiceCacheUrl(lang, clean));
      if (match) {
        const blob = await match.blob();
        if (blob.size >= 256 && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          return { url: URL.createObjectURL(blob), revokeOnEnd: true };
        }
      }
    } catch {
      // Ignore cache errors
    }
  }
  return null;
}

/**
 * Silent, zero-error preload lookup for already-downloaded offline voice clips.
 * Never triggers network requests and never calls Capacitor Filesystem.stat unless
 * the clip's exact hash was recorded in the local VoicePackIndex.
 */
export async function peekCachedServerVoiceUrl(
  text: string,
  lang: string
): Promise<{ url: string; revokeOnEnd: boolean } | null> {
  const clean = (text || '').trim();
  if (!clean) return null;
  if (!isServerVoiceEnabledForLang(lang)) return null;

  if (Capacitor.isNativePlatform()) {
    const idx = loadVoicePackIndex();
    if (!idx.cachedKeys?.[buildVoiceClipIndexKey(lang, clean)]) {
      return null;
    }
    try {
      const relPath = buildNativeVoicePath(lang, clean);
      const uriRes = await Filesystem.getUri({ path: relPath, directory: Directory.Data });
      if (uriRes?.uri) {
        return { url: Capacitor.convertFileSrc(uriRes.uri), revokeOnEnd: false };
      }
    } catch {
      // Ignore native uri errors during silent preload
    }
    return null;
  }

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(VOICE_PACK_CACHE_NAME);
      const match = await cache.match(buildWebVoiceCacheUrl(lang, clean));
      if (match) {
        const blob = await match.blob();
        if (blob.size >= 256 && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          return { url: URL.createObjectURL(blob), revokeOnEnd: true };
        }
      }
    } catch {
      // Ignore cache lookup errors during silent preload
    }
  }
  return null;
}

/**
 * Downloads voice audio from our designated server (`API_BASE_URL/api/tts`) with
 * streaming progress, verifies audio integrity, and persists it locally.
 */
export async function downloadAndVerifyServerVoice(
  text: string,
  lang: string,
  options: {
    onProgress?: (progress: VoiceDownloadProgress) => void;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<{ url: string; revokeOnEnd: boolean; bytes: number }> {
  const clean = (text || '').trim();
  if (!clean) {
    throw new Error('Empty text cannot be synthesized.');
  }

  const fetcher = options.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetcher) {
    throw new Error('Network fetch is unavailable on this device.');
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('No internet connection. Connect once to download the voice from our server.');
  }

  options.onProgress?.({ loadedBytes: 0, totalBytes: null, percent: 5, stage: 'downloading' });

  const endpoint = `${API_BASE_URL}/api/tts`;
  const response = await fetcher(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean, lang, rate: 1.0 }),
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Voice server returned HTTP ${response.status}.`);
  }

  const contentType = response.headers.get('content-type');
  const contentLengthHeader = response.headers.get('content-length');
  const totalBytes = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : null;
  const validTotal = totalBytes && Number.isFinite(totalBytes) && totalBytes > 0 ? totalBytes : null;

  let bytes: Uint8Array;
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loadedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        chunks.push(value);
        loadedBytes += value.byteLength;
        const percent = validTotal
          ? Math.min(85, Math.max(10, Math.round((loadedBytes / validTotal) * 85)))
          : Math.min(80, 15 + Math.round(loadedBytes / 1024));
        options.onProgress?.({
          loadedBytes,
          totalBytes: validTotal,
          percent,
          stage: 'downloading',
        });
      }
    }

    bytes = new Uint8Array(loadedBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    const buf = await response.arrayBuffer();
    bytes = new Uint8Array(buf);
    options.onProgress?.({
      loadedBytes: bytes.byteLength,
      totalBytes: bytes.byteLength,
      percent: 85,
      stage: 'downloading',
    });
  }

  options.onProgress?.({
    loadedBytes: bytes.byteLength,
    totalBytes: bytes.byteLength,
    percent: 90,
    stage: 'verifying',
  });

  const verification = verifyAudioBytes(bytes, contentType);
  if (!verification.valid) {
    throw new Error(verification.reason || 'Voice file verification failed.');
  }

  options.onProgress?.({
    loadedBytes: bytes.byteLength,
    totalBytes: bytes.byteLength,
    percent: 95,
    stage: 'saving',
  });

  const savedUrl = await saveVerifiedVoiceClip(lang, clean, bytes);
  const revokeOnEnd = savedUrl.startsWith('blob:');

  options.onProgress?.({
    loadedBytes: bytes.byteLength,
    totalBytes: bytes.byteLength,
    percent: 100,
    stage: 'ready',
  });

  return { url: savedUrl, revokeOnEnd, bytes: bytes.byteLength };
}

/**
 * Plays a local/blob audio URL via a reused `<audio playsinline>` element with
 * reliable playbackRate enforcement (1.0x and 0.75x) on Android WebView & iOS Safari.
 */
export function playVerifiedAudioUrl(
  url: string,
  options: {
    rate?: number;
    revokeOnEnd?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  } = {}
): Promise<boolean> {
  if (typeof Audio === 'undefined') return Promise.resolve(false);

  const clampedRate = Math.min(2.0, Math.max(0.5, options.rate ?? 1.0));

  return new Promise<boolean>((resolve) => {
    try {
      if (!sharedVoiceAudio) {
        sharedVoiceAudio = new Audio();
        sharedVoiceAudio.setAttribute('playsinline', '');
      }
      const audio = sharedVoiceAudio;
      try {
        audio.pause();
      } catch {
        // ignore
      }
      if (activeObjectUrl && activeObjectUrl !== url) {
        try {
          URL.revokeObjectURL(activeObjectUrl);
        } catch {
          // ignore
        }
        activeObjectUrl = null;
      }
      if (options.revokeOnEnd && url.startsWith('blob:')) {
        activeObjectUrl = url;
      }

      const applyRate = () => {
        try {
          audio.playbackRate = clampedRate;
          if ('preservesPitch' in audio) {
            audio.preservesPitch = true;
          }
          if ('webkitPreservesPitch' in audio) {
            (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
          }
        } catch {
          // ignore
        }
      };

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        audio.onloadedmetadata = null;
        audio.onplay = null;
        audio.onended = null;
        audio.onerror = null;
        if (options.revokeOnEnd && url.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore
          }
          if (activeObjectUrl === url) activeObjectUrl = null;
        }
        if (ok) options.onEnd?.();
        resolve(ok);
      };

      audio.src = url;
      applyRate();

      audio.onloadedmetadata = () => {
        applyRate();
      };
      audio.onplay = () => {
        applyRate();
        options.onStart?.();
      };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch(() => finish(false));
      }
    } catch {
      resolve(false);
    }
  });
}

export function stopVerifiedVoiceAudio(): void {
  if (!sharedVoiceAudio) return;
  try {
    sharedVoiceAudio.pause();
    sharedVoiceAudio.currentTime = 0;
  } catch {
    // ignore
  }
}

/**
 * Tries to play from local server-voice cache; if the user already enabled server
 * voices for this language and is online, fetches, verifies, caches, and plays it.
 */
export async function tryPlayCachedOrEnabledServerVoice(
  req: VoiceDownloadRequest
): Promise<boolean> {
  const cached = await getCachedServerVoiceUrl(req.text, req.lang);
  if (cached) {
    const ok = await playVerifiedAudioUrl(cached.url, {
      rate: req.rate,
      revokeOnEnd: cached.revokeOnEnd,
      onStart: req.onStart,
      onEnd: req.onEnd,
    });
    if (ok) return true;
  }

  if (isServerVoiceEnabledForLang(req.lang) && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
    try {
      const downloaded = await downloadAndVerifyServerVoice(req.text, req.lang);
      const ok = await playVerifiedAudioUrl(downloaded.url, {
        rate: req.rate,
        revokeOnEnd: downloaded.revokeOnEnd,
        onStart: req.onStart,
        onEnd: req.onEnd,
      });
      if (ok) return true;
    } catch {
      // Fall through so caller can prompt or retry
    }
  }

  return false;
}

export function subscribeVoiceDownloadPrompt(listener: PromptListener): () => void {
  promptListeners.add(listener);
  return () => {
    promptListeners.delete(listener);
  };
}

export function hasVoiceDownloadPromptListener(): boolean {
  return promptListeners.size > 0;
}

/**
 * Opens the interactive Voice Download Prompt UI when a required voice is missing
 * locally. Returns `true` if a prompt listener is mounted and received the request.
 */
export function requestVoiceDownloadPrompt(req: VoiceDownloadRequest): boolean {
  if (promptListeners.size === 0) return false;
  for (const listener of promptListeners) {
    try {
      listener(req);
    } catch {
      // ignore listener errors
    }
  }
  return true;
}
