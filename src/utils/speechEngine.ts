// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Studio-Grade 3-Tier Neural Speech Engine (Zero Dependencies)
 *
 * Tier 1: Pre-baked Neural & Custom Human Clips (`public/audio/manifest.json`)
 *         - Always checks `custom` overrides first (e.g. Amr's real-voice KG letters & hype lines)
 *         - Falls back to language-scoped neural clips (`ar`, `en`, etc.)
 *         - Plays via HTML5 <Audio> with preservesPitch=true & playbackRate=rate
 * Tier 2: Upgraded Web Speech API Fallback
 *         - Handles Android async `speechSynthesis.onvoiceschanged`
 *         - Scores voices to prefer Neural / Natural / Google voices
 *         - Cancels overlapping speech cleanly and surfaces errors via onError (never silent)
 * Tier 3: Extensible Provider Hook (`registerSpeechProvider`)
 *         - Lets an opt-in offline WASM neural TTS pack plug in without touching UI
 */

import { API_BASE_URL } from './api';
import { isNativeTtsPlatform, showMissingVoiceToast, speakUnified, stopUnifiedTts } from './offlineTts';
import {
  getCachedServerVoiceUrl,
  peekCachedServerVoiceUrl,
  playVerifiedAudioUrl,
  stopVerifiedVoiceAudio,
} from './voicePackDownloader';

export type ArabicVoiceId = 'female' | 'male';

export const ARABIC_VOICE_STORAGE_KEY = 'tb.arabicVoice.v1';
export const ARABIC_VOICE_PREVIEW_TEXT =
  'أهلاً بيك في فكّر إنجليزي! الصوت شغال بوضوح وبدون إنترنت';

export interface SpeechRequest {
  text: string;
  lang?: string;
  rate?: number;
  pitch?: number;
  preferredVoiceName?: string;
  clipKey?: string;
  arabicVoice?: ArabicVoiceId;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface SpeechProvider {
  id: string;
  priority?: number;
  canHandle?: (req: SpeechRequest) => boolean;
  speak: (req: SpeechRequest) => Promise<boolean>;
  stop?: () => void;
}

export interface ArabicVoiceBuckets {
  female: Record<string, string>;
  male: Record<string, string>;
}

export interface AudioManifest {
  version: number;
  custom: Record<string, string>;
  ar: ArabicVoiceBuckets | Record<string, string>;
  en: Record<string, string>;
  [lang: string]: unknown;
}

export interface SpeechEngineEnv {
  fetchImpl?: typeof fetch;
  createAudio?: (url: string) => HTMLAudioElement;
  getSpeechSynthesis?: () => SpeechSynthesis | null;
}

const EMPTY_MANIFEST: AudioManifest = {
  version: 2,
  custom: {},
  ar: { female: {}, male: {} },
  en: {},
};

const customProviders: SpeechProvider[] = [];
let cachedManifest: AudioManifest | null = null;
let manifestPromise: Promise<AudioManifest> | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let sharedReusableAudio: HTMLAudioElement | null = null;

interface PreloadedAudioEntry {
  audio: HTMLAudioElement;
  url: string;
  revokeOnEnd: boolean;
}

const MAX_PRELOADED_CLIPS = 10;
const preloadedAudioByKey = new Map<string, PreloadedAudioEntry>();
const preloadedAudioByUrl = new Map<string, HTMLAudioElement>();

function clearPreloadedAudioCache(): void {
  for (const entry of preloadedAudioByKey.values()) {
    if (entry.revokeOnEnd && entry.url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(entry.url);
      } catch {}
    }
  }
  preloadedAudioByKey.clear();
  preloadedAudioByUrl.clear();
}

function storePreloadedAudio(cacheKey: string, url: string, revokeOnEnd: boolean): void {
  if (typeof Audio === 'undefined') return;
  if (preloadedAudioByKey.has(cacheKey)) return;

  if (preloadedAudioByKey.size >= MAX_PRELOADED_CLIPS) {
    const oldestKey = preloadedAudioByKey.keys().next().value;
    if (oldestKey !== undefined) {
      const oldest = preloadedAudioByKey.get(oldestKey);
      preloadedAudioByKey.delete(oldestKey);
      if (oldest) {
        preloadedAudioByUrl.delete(oldest.url);
        if (oldest.revokeOnEnd && oldest.url.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(oldest.url);
          } catch {}
        }
      }
    }
  }

  try {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute?.('playsinline', '');
    audio.onerror = () => {
      preloadedAudioByKey.delete(cacheKey);
      preloadedAudioByUrl.delete(url);
      if (revokeOnEnd && url.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(url);
        } catch {}
      }
    };
    audio.src = url;
    audio.load?.();
    preloadedAudioByKey.set(cacheKey, { audio, url, revokeOnEnd });
    preloadedAudioByUrl.set(url, audio);
  } catch {
    // Preload must never throw
  }
}

/**
 * Silently warms the offline/cached audio asset for a future card/drill (`i + 1`)
 * so playback starts with zero buffering lag. Strictly local-only: never hits
 * `/api/tts` and never calls `Filesystem.stat` when offline packs aren't downloaded.
 */
export async function preloadSpeechClip(text: string, lang?: string): Promise<void> {
  const cleanText = (text || '').trim();
  if (!cleanText || typeof Audio === 'undefined') return;

  try {
    const locale = normalizeSpeechLang(lang);
    const cacheKey = `${locale}::${normalizeSpeechKey(cleanText)}`;
    if (preloadedAudioByKey.has(cacheKey)) return;

    const manifest = await loadAudioManifest();
    const clipUrl = resolveManifestClipUrl(manifest, cleanText, locale);
    if (clipUrl) {
      storePreloadedAudio(cacheKey, clipUrl, false);
      return;
    }

    const cachedVoice = await peekCachedServerVoiceUrl(cleanText, locale);
    if (cachedVoice) {
      storePreloadedAudio(cacheKey, cachedVoice.url, cachedVoice.revokeOnEnd);
    }
  } catch {
    // Silent best-effort preload
  }
}

export function normalizeArabicVoiceId(raw: unknown): ArabicVoiceId {
  if (typeof raw !== 'string') return 'female';
  const lowered = raw.trim().toLowerCase();
  if (lowered === 'male' || lowered.includes('shakir')) return 'male';
  return 'female';
}

export function getSelectedArabicVoice(): ArabicVoiceId {
  try {
    if (typeof localStorage !== 'undefined') {
      const direct = localStorage.getItem(ARABIC_VOICE_STORAGE_KEY);
      if (direct) return normalizeArabicVoiceId(direct);

      const prefsRaw = localStorage.getItem('tb.preferences.v1');
      if (prefsRaw) {
        const parsed = JSON.parse(prefsRaw) as Record<string, unknown>;
        if (parsed.arabicVoice) return normalizeArabicVoiceId(parsed.arabicVoice);
        if (parsed.voiceModel) return normalizeArabicVoiceId(parsed.voiceModel);
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 'female';
}

export function setSelectedArabicVoice(voice: ArabicVoiceId): void {
  const normalized = normalizeArabicVoiceId(voice);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ARABIC_VOICE_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore storage quota/access errors
  }
}

/**
 * Normalizes text into a deterministic lookup key for manifest matching.
 */
export function normalizeSpeechKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip Arabic diacritics for resilient matching
    .replace(/[.,!?;:،؛؟"'()\[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSpeechLang(lang?: string): string {
  const raw = (lang || 'en-US').trim().toLowerCase();
  if (raw === 'ar' || raw === 'arz' || raw === 'ar-eg') return 'ar-EG';
  if (raw.startsWith('ar-')) return lang!.trim();
  if (raw === 'en' || raw === 'en-us') return 'en-US';
  if (raw === 'de') return 'de-DE';
  if (raw === 'fr') return 'fr-FR';
  if (raw === 'es') return 'es-ES';
  if (raw === 'tr') return 'tr-TR';
  if (raw === 'it') return 'it-IT';
  return lang?.trim() || 'en-US';
}

function getBaseLang(lang: string): string {
  return lang.toLowerCase().split('-')[0] || 'en';
}

/**
 * Registers an extensible Tier 3 speech provider (e.g. offline WASM neural TTS).
 */
export function registerSpeechProvider(provider: SpeechProvider): () => void {
  const existingIdx = customProviders.findIndex((p) => p.id === provider.id);
  if (existingIdx >= 0) {
    customProviders.splice(existingIdx, 1);
  }
  customProviders.push(provider);
  customProviders.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return () => {
    const idx = customProviders.findIndex((p) => p.id === provider.id);
    if (idx >= 0) customProviders.splice(idx, 1);
  };
}

export function setAudioManifestForTests(manifest: AudioManifest | null): void {
  cachedManifest = manifest;
  manifestPromise = null;
}

export function resetSpeechEngineForTests(): void {
  stopSpeech();
  clearPreloadedAudioCache();
  cachedManifest = null;
  manifestPromise = null;
  customProviders.length = 0;
}

/**
 * Loads `public/audio/manifest.json` once with graceful fallback if missing/empty/offline.
 */
export async function loadAudioManifest(fetchImpl?: typeof fetch): Promise<AudioManifest> {
  if (cachedManifest) return cachedManifest;
  if (manifestPromise) return manifestPromise;

  const fetcher = fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetcher) {
    cachedManifest = EMPTY_MANIFEST;
    return cachedManifest;
  }

  manifestPromise = (async () => {
    try {
      const res = await fetcher('/audio/manifest.json', { cache: 'no-cache' });
      if (!res.ok) {
        cachedManifest = EMPTY_MANIFEST;
        return cachedManifest;
      }
      const data = (await res.json()) as Partial<AudioManifest> | null;
      if (!data || typeof data !== 'object') {
        cachedManifest = EMPTY_MANIFEST;
        return cachedManifest;
      }
      cachedManifest = {
        ...EMPTY_MANIFEST,
        ...data,
        version: typeof data.version === 'number' ? data.version : 1,
        custom: data.custom && typeof data.custom === 'object' ? data.custom : {},
        ar: data.ar && typeof data.ar === 'object' ? data.ar : {},
        en: data.en && typeof data.en === 'object' ? data.en : {},
      };
      return cachedManifest;
    } catch {
      cachedManifest = EMPTY_MANIFEST;
      return cachedManifest;
    } finally {
      manifestPromise = null;
    }
  })();

  return manifestPromise;
}

/**
 * Resolves the best audio clip URL from the manifest:
 * 1. `manifest.custom[key]` (human recordings always override neural clips)
 * 2. For Arabic (`ar`): `manifest.ar[selectedVoice][key]` -> `manifest.ar.female[key]` (or legacy flat `manifest.ar[key]`)
 * 3. For other languages: `manifest[baseLang][key]`
 */
export function resolveManifestClipUrl(
  manifest: AudioManifest,
  text: string,
  lang: string,
  clipKey?: string,
  arabicVoice?: ArabicVoiceId
): string | null {
  const candidates = [
    clipKey?.trim(),
    text.trim(),
    normalizeSpeechKey(text),
  ].filter((k): k is string => Boolean(k));

  // Priority 1: custom/ human recordings always override AI clips
  for (const key of candidates) {
    const customHit = manifest.custom?.[key];
    if (typeof customHit === 'string' && customHit.trim()) {
      return customHit.trim();
    }
  }

  // Priority 2: language-specific pre-baked neural clips
  const baseLang = getBaseLang(lang);
  if (baseLang === 'ar') {
    const arBucket = manifest.ar;
    if (arBucket && typeof arBucket === 'object') {
      const maybeDual = arBucket as Partial<ArabicVoiceBuckets>;
      const hasDualBuckets =
        (maybeDual.female && typeof maybeDual.female === 'object') ||
        (maybeDual.male && typeof maybeDual.male === 'object');

      if (hasDualBuckets) {
        const selected = arabicVoice ? normalizeArabicVoiceId(arabicVoice) : getSelectedArabicVoice();
        const primaryBucket = maybeDual[selected];
        if (primaryBucket && typeof primaryBucket === 'object') {
          for (const key of candidates) {
            const hit = primaryBucket[key];
            if (typeof hit === 'string' && hit.trim()) {
              return hit.trim();
            }
          }
        }
        // Fallback to female (default) bucket if selected voice clip is absent
        if (selected !== 'female' && maybeDual.female && typeof maybeDual.female === 'object') {
          for (const key of candidates) {
            const hit = maybeDual.female[key];
            if (typeof hit === 'string' && hit.trim()) {
              return hit.trim();
            }
          }
        }
        return null;
      }

      // Legacy flat `manifest.ar` support
      const flatAr = arBucket as Record<string, string>;
      for (const key of candidates) {
        const hit = flatAr[key];
        if (typeof hit === 'string' && hit.trim()) {
          return hit.trim();
        }
      }
    }
    return null;
  }

  const langBucket = manifest[baseLang];
  if (langBucket && typeof langBucket === 'object') {
    const record = langBucket as Record<string, string>;
    for (const key of candidates) {
      const hit = record[key];
      if (typeof hit === 'string' && hit.trim()) {
        return hit.trim();
      }
    }
  }

  return null;
}

/**
 * Scores a Web Speech API voice so Neural / Natural / Google voices are preferred
 * over robotic system defaults for both Arabic and English.
 */
export function scoreSpeechVoice(
  voice: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>,
  targetLocale: string,
  preferredVoiceName?: string
): number {
  const vName = (voice.name || '').toLowerCase();
  const vLang = (voice.lang || '').toLowerCase();
  const targetLower = targetLocale.toLowerCase();
  const baseLang = getBaseLang(targetLocale);

  if (preferredVoiceName && vName === preferredVoiceName.toLowerCase()) {
    return 1000;
  }

  let score = 0;
  if (vLang === targetLower) {
    score += 50;
  } else if (vLang.startsWith(`${baseLang}-`) || vLang === baseLang) {
    score += 30;
  } else {
    return -100;
  }

  if (vName.includes('neural') || vName.includes('natural') || vName.includes('online')) {
    score += 40;
  }
  if (vName.includes('google')) {
    score += 30;
  }
  if (vName.includes('shakir') || vName.includes('salma') || vName.includes('andrew') || vName.includes('aria') || vName.includes('samantha')) {
    score += 20;
  }
  if (baseLang === 'ar' && (vLang === 'ar-eg' || vName.includes('egypt'))) {
    score += 15;
  }
  if (voice.localService) {
    score += 5;
  }

  return score;
}

async function waitForVoices(synth: SpeechSynthesis, timeoutMs = 600): Promise<SpeechSynthesisVoice[]> {
  const existing = synth.getVoices?.() || [];
  if (existing.length > 0) return existing;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      try {
        synth.removeEventListener?.('voiceschanged', onVoicesChanged);
      } catch {}
      resolve(synth.getVoices?.() || []);
    };
    const onVoicesChanged = () => finish();

    try {
      synth.addEventListener?.('voiceschanged', onVoicesChanged);
    } catch {}
    globalThis.setTimeout(finish, timeoutMs);
  });
}

async function playTier1Clip(
  url: string,
  req: SpeechRequest,
  env: SpeechEngineEnv
): Promise<boolean> {
  const createAudio =
    env.createAudio ??
    (typeof Audio !== 'undefined' ? (u: string) => new Audio(u) : null);
  if (!createAudio) return false;

  return new Promise<boolean>((resolve) => {
    try {
      const preloaded = !env.createAudio ? preloadedAudioByUrl.get(url) : undefined;
      const audio = preloaded ?? createAudio(url);
      if (preloaded) {
        try {
          audio.currentTime = 0;
        } catch {}
      }
      activeHtmlAudio = audio;
      const clampedRate = Math.min(2.0, Math.max(0.5, req.rate ?? 1.0));
      try {
        audio.setAttribute?.('playsinline', '');
      } catch {
        // ignore in mock Audio objects
      }
      const applyRate = () => {
        audio.playbackRate = clampedRate;
        if ('preservesPitch' in audio) {
          audio.preservesPitch = true;
        }
        if ('webkitPreservesPitch' in audio) {
          (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
        }
      };
      applyRate();

      audio.onloadedmetadata = () => {
        applyRate();
      };
      audio.onplay = () => {
        applyRate();
        req.onStart?.();
      };
      audio.onended = () => {
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        req.onEnd?.();
        resolve(true);
      };
      audio.onerror = () => {
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        resolve(false);
      };

      const playResult = audio.play();
      if (playResult && typeof playResult.then === 'function') {
        playResult.catch(() => {
          if (activeHtmlAudio === audio) activeHtmlAudio = null;
          resolve(false);
        });
      }
    } catch {
      resolve(false);
    }
  });
}

async function playOnlineApiTtsFallback(
  req: SpeechRequest,
  locale: string,
  env: SpeechEngineEnv
): Promise<boolean> {
  const fetcher = env.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  const canCreateAudio = Boolean(env.createAudio || typeof Audio !== 'undefined');
  if (!fetcher || !canCreateAudio) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  try {
    const res = await fetcher(`${API_BASE_URL}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: req.text,
        lang: locale,
        rate: Math.min(2.0, Math.max(0.5, req.rate ?? 1.0)),
      }),
    });
    if (!res || !res.ok) return false;
    const blob = await res.blob();
    if (!blob || blob.size === 0 || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return false;
    }
    const blobUrl = URL.createObjectURL(blob);
    return await new Promise<boolean>((resolve) => {
      try {
        let audio: HTMLAudioElement;
        if (env.createAudio) {
          audio = env.createAudio(blobUrl);
        } else {
          if (!sharedReusableAudio) {
            sharedReusableAudio = new Audio();
            sharedReusableAudio.setAttribute('playsinline', '');
          }
          audio = sharedReusableAudio;
          audio.src = blobUrl;
        }
        activeHtmlAudio = audio;
        const cleanup = () => {
          if (activeHtmlAudio === audio) activeHtmlAudio = null;
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {}
        };
        audio.onplay = () => req.onStart?.();
        audio.onended = () => {
          cleanup();
          req.onEnd?.();
          resolve(true);
        };
        audio.onerror = () => {
          cleanup();
          resolve(false);
        };
        const playResult = audio.play();
        if (playResult && typeof playResult.then === 'function') {
          playResult.catch(() => {
            cleanup();
            resolve(false);
          });
        }
      } catch {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
        resolve(false);
      }
    });
  } catch {
    return false;
  }
}

async function playTier2WebSpeech(
  req: SpeechRequest,
  locale: string,
  env: SpeechEngineEnv
): Promise<boolean> {
  // Android/iOS shell: route Tier 2 through the native device TTS engine
  // (WebView drops speechSynthesis silently). Tests inject getSpeechSynthesis.
  if (!env.getSpeechSynthesis && isNativeTtsPlatform()) {
    let failed = false;
    const ok = await speakUnified({
      text: req.text,
      lang: locale,
      rate: req.rate,
      pitch: req.pitch,
      onStart: req.onStart,
      onError: () => {
        failed = true;
        req.onError?.('تعذر تشغيل الصوت على هذا الجهاز');
      },
    });
    if (ok && !failed) req.onEnd?.();
    return ok;
  }

  const synth =
    env.getSpeechSynthesis?.() ??
    (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    if (!isOffline) {
      const apiOk = await playOnlineApiTtsFallback(req, locale, env);
      if (apiOk) return true;
    }
    showMissingVoiceToast(locale, isOffline ? 'no-voice' : 'unsupported', true);
    req.onError?.('الصوت غير مدعوم في هذا المتصفح');
    return false;
  }

  try {
    synth.cancel();
  } catch {
    // Ignore cancel errors
  }

  const voices = await waitForVoices(synth);
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    if (isOffline && voice.localService === false) continue;
    const score = scoreSpeechVoice(voice, locale, req.preferredVoiceName);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  // If no matching local/device voice is installed for this language:
  // 1) Fall back to /api/tts when online.
  // 2) If offline (or /api/tts fails), surface a clear Arabic Android TTS install toast (no silent failure).
  if (!bestVoice) {
    if (!isOffline) {
      const apiOk = await playOnlineApiTtsFallback(req, locale, env);
      if (apiOk) return true;
    }
    if (isOffline) {
      showMissingVoiceToast(locale, 'no-voice', true);
      req.onError?.('الصوت غير مثبّت أوفلاين لهذه اللغة — حمّل حزمة الصوت من إعدادات تحويل النص إلى كلام في أندرويد');
      return false;
    }
  }

  const selectedVoice: SpeechSynthesisVoice | null = bestVoice;

  return new Promise<boolean>((resolve) => {
    try {
      const utterance = new SpeechSynthesisUtterance(req.text);
      utterance.lang = selectedVoice?.lang || locale;
      utterance.rate = Math.min(2.0, Math.max(0.5, req.rate ?? 1.0));
      if (typeof req.pitch === 'number') {
        utterance.pitch = req.pitch;
      }
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      let settled = false;
      const done = (ok: boolean, errMsg?: string) => {
        if (settled) return;
        settled = true;
        if (ok) {
          req.onEnd?.();
        } else if (errMsg) {
          req.onError?.(errMsg);
        }
        resolve(ok);
      };

      utterance.onstart = () => {
        req.onStart?.();
      };
      utterance.onend = () => done(true);
      utterance.onerror = (ev) => {
        const code = (ev as { error?: string } | null)?.error || 'speech_error';
        if (code === 'canceled' || code === 'interrupted') {
          done(false);
          return;
        }
        done(false, 'تعذر تشغيل الصوت — تأكد من عدم كتم الجهاز أو افتح في Chrome');
      };

      synth.speak(utterance);
    } catch {
      req.onError?.('تعذر تشغيل الصوت على هذا الجهاز');
      resolve(false);
    }
  });
}

/**
 * Stops any currently playing audio clip, Web Speech utterance, or Tier 3 provider.
 */
export function stopSpeech(): void {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {}
    activeHtmlAudio = null;
  }
  stopVerifiedVoiceAudio();
  if (isNativeTtsPlatform()) {
    void stopUnifiedTts();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
  for (const provider of customProviders) {
    try {
      provider.stop?.();
    } catch {}
  }
}

/**
 * Primary entry point for speaking text through the 3-tier SpeechEngine.
 */
export async function speakWithEngine(
  req: SpeechRequest,
  env: SpeechEngineEnv = {}
): Promise<boolean> {
  const cleanText = (req.text || '').trim();
  if (!cleanText) {
    req.onEnd?.();
    return false;
  }

  stopSpeech();

  const locale = normalizeSpeechLang(req.lang);
  const normalizedReq: SpeechRequest = { ...req, text: cleanText, lang: locale };

  // Tier 1: Pre-baked Neural & Custom Human Clips
  const manifest = await loadAudioManifest(env.fetchImpl);
  const clipUrl = resolveManifestClipUrl(
    manifest,
    cleanText,
    locale,
    req.clipKey,
    req.arabicVoice
  );
  if (clipUrl) {
    const played = await playTier1Clip(clipUrl, normalizedReq, env);
    if (played) return true;
  }

  // Tier 1.5: Verified offline audio previously downloaded from our designated server
  if (!env.createAudio && !env.getSpeechSynthesis) {
    const cachedVoice = await getCachedServerVoiceUrl(cleanText, locale);
    if (cachedVoice) {
      const playedCached = await playVerifiedAudioUrl(cachedVoice.url, {
        rate: normalizedReq.rate,
        revokeOnEnd: cachedVoice.revokeOnEnd,
        onStart: normalizedReq.onStart,
        onEnd: normalizedReq.onEnd,
      });
      if (playedCached) return true;
    }
  }

  // Tier 3 (Extensible Provider Hook, e.g. offline WASM neural TTS pack)
  for (const provider of customProviders) {
    if (provider.canHandle && !provider.canHandle(normalizedReq)) continue;
    try {
      const handled = await provider.speak(normalizedReq);
      if (handled) return true;
    } catch {
      // Fall through to next provider / Tier 2
    }
  }

  // Tier 2: Upgraded Web Speech API Fallback
  return playTier2WebSpeech(normalizedReq, locale, env);
}
