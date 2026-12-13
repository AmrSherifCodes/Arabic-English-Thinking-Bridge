/**
 * Unified Offline-First Text-to-Speech (TTS) Engine
 *
 * - Native Capacitor (Android/iOS): uses @capacitor-community/text-to-speech
 *   with strict BCP-47 locale mapping, language availability verification,
 *   automatic base-language fallback (e.g. de-DE -> de), and a non-intrusive
 *   bilingual Arabic/English guidance toast if the offline voice pack is missing.
 * - Web / PWA browsers: uses window.speechSynthesis with proper voice loading
 *   (onvoiceschanged + timeout fallback), a 50ms delay after cancel() before
 *   speak() to prevent the Chromium silent-cancel race condition, active
 *   utterance retention to prevent Chrome GC bugs, and zero silent failures.
 */
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import {
  requestVoiceDownloadPrompt,
  stopVerifiedVoiceAudio,
  tryPlayCachedOrEnabledServerVoice,
} from './voicePackDownloader';

export interface UnifiedSpeakOptions {
  text: string;
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  preferredVoiceName?: string;
  isArabic?: boolean;
  onStart?: () => void;
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
  onError?: (reason: TtsFailureReason) => void;
}

export type TtsFailureReason = 'unsupported' | 'no-voice' | 'failed';

/**
 * Delay (ms) between speechSynthesis.cancel() and speechSynthesis.speak()
 * to prevent Chromium/Chrome from silently cancelling the newly queued utterance.
 */
export const TTS_CANCEL_DELAY_MS = 50;

const STRICT_LANG_MAP: Record<string, string> = {
  de: 'de-DE',
  en: 'en-US',
  ar: 'ar-EG',
  arz: 'ar-EG',
  apc: 'ar-EG',
  afb: 'ar-EG',
  ary: 'ar-EG',
  tr: 'tr-TR',
  es: 'es-ES',
  fr: 'fr-FR',
  it: 'it-IT',
  pt: 'pt-BR',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ru: 'ru-RU',
  ko: 'ko-KR',
  hi: 'hi-IN',
  el: 'el-GR',
  he: 'he-IL',
  nl: 'nl-NL',
};

const LANGUAGE_NAME_AR: Record<string, string> = {
  de: 'الألماني',
  en: 'الإنجليزي',
  ar: 'العربي',
  tr: 'التركي',
  es: 'الإسباني',
  fr: 'الفرنسي',
  it: 'الإيطالي',
  pt: 'البرتغالي',
  ja: 'الياباني',
  zh: 'الصيني',
  ru: 'الروسي',
  ko: 'الكوري',
  hi: 'الهندي',
  el: 'اليوناني',
  he: 'العبري',
  nl: 'الهولندي',
};

const LANGUAGE_NAME_EN: Record<string, string> = {
  de: 'German',
  en: 'English',
  ar: 'Arabic',
  tr: 'Turkish',
  es: 'Spanish',
  fr: 'French',
  it: 'Italian',
  pt: 'Portuguese',
  ja: 'Japanese',
  zh: 'Chinese',
  ru: 'Russian',
  ko: 'Korean',
  hi: 'Hindi',
  el: 'Greek',
  he: 'Hebrew',
  nl: 'Dutch',
};

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesReadyPromise: Promise<SpeechSynthesisVoice[]> | null = null;
let lastToastAt = 0;
let webTtsNoticeShown = false;
let speakSequenceId = 0;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
const activeUtterances = new Set<SpeechSynthesisUtterance>();

/**
 * Strictly maps short language codes to explicit BCP-47 locales:
 * en -> en-US, ar -> ar-EG, de -> de-DE, es -> es-ES, it -> it-IT, fr -> fr-FR, etc.
 */
export function normalizeTtsLang(lang?: string, text?: string): string {
  const raw = (lang || '').trim().replace('_', '-');
  if (raw) {
    const lower = raw.toLowerCase();
    if (STRICT_LANG_MAP[lower]) {
      return STRICT_LANG_MAP[lower];
    }
    const base = lower.split('-')[0];
    if (raw.includes('-')) {
      const parts = raw.split('-');
      return `${parts[0].toLowerCase()}-${parts[1].toUpperCase()}`;
    }
    if (STRICT_LANG_MAP[base]) {
      return STRICT_LANG_MAP[base];
    }
    return raw;
  }

  const sample = (text || '').trim();
  if (sample) {
    if (/[\u0600-\u06FF]/.test(sample)) return 'ar-EG';
    if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(sample)) return 'ja-JP';
    if (
      /[äöüßÄÖÜ]/.test(sample) ||
      /\b(ich|sie|wir|das|der|die|heute|jetzt|morgen|deutsch|danke|bitte|hallo|guten|freund|wasser|kaffee|restaurant|essen)\b/i.test(sample)
    ) {
      return 'de-DE';
    }
    if (/[çğışöüÇĞİŞÖÜ]/.test(sample)) return 'tr-TR';
    if (/[áéíóúñ¿¡]/i.test(sample)) return 'es-ES';
    if (/[éèêëàâùûçîï]/i.test(sample)) return 'fr-FR';
  }

  return 'en-US';
}

export function buildMissingVoiceMessage(
  lang: string,
  reason: TtsFailureReason = 'no-voice',
  isArabic?: boolean
): string {
  const base = lang.split('-')[0].toLowerCase();
  const langAr = LANGUAGE_NAME_AR[base] || lang;
  const langEn = LANGUAGE_NAME_EN[base] || lang;

  let arMsg: string;
  let enMsg: string;

  if (reason === 'unsupported') {
    arMsg = 'النطق الصوتي غير متاح في هذا المتصفح حالياً — يمكنك متابعة الدرس بدليل النطق المكتوب.';
    enMsg = 'Speech audio engine is unavailable on this browser right now — you can continue with the visual guide.';
  } else if (!isNativeTtsPlatform()) {
    arMsg = `صوت ${langAr} (${lang}) غير متاح حالياً في المتصفح — تقدر تكمل التعلم بشكل طبيعي.`;
    enMsg = `${langEn} (${lang}) voice is unavailable on this browser right now — you can keep learning visually.`;
  } else if (reason === 'failed') {
    arMsg = `صوت ${langAr} (${lang}) غير متاح حالياً على هذا الجهاز — يمكنك متابعة التمرين بدليل النطق المكتوب.`;
    enMsg = `${langEn} (${lang}) voice is unavailable right now — you can continue using the visual guide.`;
  } else {
    arMsg = `صوت ${langAr} (${lang}) غير مثبّت أوفلاين على جهازك — لتنزيله في أندرويد: الإعدادات ← النظام أو الإدارة العامة ← تحويل النص إلى كلام (TTS) ← تثبيت بيانات الصوت.`;
    enMsg = `${langEn} (${lang}) voice is not installed offline yet — on Android go to Settings → Text-to-speech output → Install voice data.`;
  }

  if (isArabic === true) return arMsg;
  if (isArabic === false) return enMsg;
  return `${arMsg}\n${enMsg}`;
}

export function showMissingVoiceToast(
  lang: string,
  reason: TtsFailureReason = 'no-voice',
  isArabic?: boolean
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return;
  if (!isNativeTtsPlatform()) {
    if (webTtsNoticeShown) return;
    webTtsNoticeShown = true;
  }
  const now = Date.now();
  if (now - lastToastAt < 2000) return;
  lastToastAt = now;
  renderTtsToast(buildMissingVoiceMessage(lang, reason, isArabic), isArabic === false ? 'ltr' : 'rtl', 5000);
}

function renderTtsToast(message: string, dir: 'rtl' | 'ltr', durationMs: number): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return;
  const existing = document.getElementById('tb-offline-voice-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'tb-offline-voice-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.setAttribute('dir', dir);
  toast.className =
    'fixed bottom-24 inset-x-4 mx-auto w-fit z-[120] max-w-[calc(100vw-2rem)] sm:max-w-md px-4 py-3 rounded-2xl border shadow-xl text-xs font-semibold flex items-center gap-3 leading-relaxed whitespace-pre-line break-words';
  toast.style.backgroundColor = 'var(--surface, #FFFDF8)';
  toast.style.borderColor = 'var(--border, #E2DACB)';
  toast.style.color = 'var(--ink, #1C1917)';

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;
  toast.appendChild(msgSpan);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', dir === 'rtl' ? 'إغلاق' : 'Close');
  closeBtn.className = 'shrink-0 w-7 h-7 rounded-lg font-black text-base cursor-pointer';
  closeBtn.style.backgroundColor = 'var(--surface-2, #F3EEE3)';
  closeBtn.style.color = 'var(--ink, #1C1917)';
  closeBtn.onclick = () => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  };
  toast.appendChild(closeBtn);

  document.body.appendChild(toast);
  window.setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, durationMs);
}

/**
 * Reset internal toast throttle (useful in unit tests).
 */
export function resetTtsToastThrottle(): void {
  lastToastAt = 0;
  webTtsNoticeShown = false;
}

function loadWebVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }

  try {
    const immediate = window.speechSynthesis.getVoices();
    if (immediate && immediate.length > 0) {
      cachedVoices = immediate;
      return Promise.resolve(immediate);
    }
  } catch {
    return Promise.resolve([]);
  }

  if (voicesReadyPromise) {
    return voicesReadyPromise;
  }

  voicesReadyPromise = new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let settled = false;
    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      cachedVoices = voices;
      voicesReadyPromise = null;
      resolve(voices);
    };

    const timer = window.setTimeout(() => {
      try {
        finish(window.speechSynthesis.getVoices() || cachedVoices);
      } catch {
        finish(cachedVoices);
      }
    }, 600);

    const onVoicesChanged = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          window.clearTimeout(timer);
          window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
          finish(list);
        }
      } catch {
        window.clearTimeout(timer);
        finish(cachedVoices);
      }
    };

    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
      } else {
        window.speechSynthesis.onvoiceschanged = onVoicesChanged;
      }
    } catch {
      window.clearTimeout(timer);
      finish(cachedVoices);
    }
  });

  return voicesReadyPromise;
}

export function pickWebVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string,
  preferredVoiceName?: string
): SpeechSynthesisVoice | undefined {
  if (!voices || voices.length === 0) return undefined;

  const normTarget = targetLang.toLowerCase().replace('_', '-');
  const prefix = normTarget.split('-')[0];

  if (preferredVoiceName && preferredVoiceName !== 'cloud-ai') {
    const preferred = voices.find(
      (v) =>
        v.name === preferredVoiceName &&
        (v.lang || '').toLowerCase().replace('_', '-').startsWith(prefix)
    );
    if (preferred) return preferred;
  }

  const matching = voices.filter((v) => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    return vLang.startsWith(prefix);
  });

  if (matching.length === 0) return undefined;

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  const score = (v: SpeechSynthesisVoice): number => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    let s = 0;
    if (vLang === normTarget) s += 40;
    if (isOffline) {
      s += v.localService ? 100 : -100;
    } else {
      if (/google|natural|neural|anna|petra|markus|helena|katja|conrad|aria|ava|salma/i.test(v.name)) s += 30;
      if (v.localService) s += 10;
    }
    return s;
  };

  return [...matching].sort((a, b) => score(b) - score(a))[0];
}

export async function speakWithWebSpeech(options: UnifiedSpeakOptions): Promise<boolean> {
  const clean = (options.text || '').trim();
  const resolvedLang = normalizeTtsLang(options.lang, clean);

  if (!clean) {
    options.onEnd?.();
    return false;
  }

  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    showMissingVoiceToast(resolvedLang, 'unsupported', options.isArabic);
    options.onError?.('unsupported');
    options.onEnd?.();
    return false;
  }

  const clampedRate = Math.max(0.5, Math.min(1.5, options.rate ?? 1.0));
  const seqId = ++speakSequenceId;

  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  try {
    const voices = await loadWebVoices();
    if (seqId !== speakSequenceId) {
      options.onEnd?.();
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume?.();
    } catch {
      /* ignore */
    }

    const chosenVoice = pickWebVoice(voices, resolvedLang, options.preferredVoiceName);
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

    if (!chosenVoice && voices.length > 0 && isOffline) {
      showMissingVoiceToast(resolvedLang, 'no-voice', options.isArabic);
    }

    // 50ms delay after cancel() prevents the Chromium/Chrome silent-cancel race condition
    return await new Promise<boolean>((resolve) => {
      pendingSpeakTimer = setTimeout(() => {
        pendingSpeakTimer = null;
        if (seqId !== speakSequenceId) {
          options.onEnd?.();
          resolve(false);
          return;
        }

        let finished = false;
        let safetyTimer: ReturnType<typeof setTimeout> | null = null;
        const finish = (ok: boolean, reason?: TtsFailureReason) => {
          if (finished) return;
          finished = true;
          if (safetyTimer !== null) {
            clearTimeout(safetyTimer);
            safetyTimer = null;
          }
          activeUtterances.delete(utterance);
          if (reason) {
            showMissingVoiceToast(resolvedLang, reason, options.isArabic);
            options.onError?.(reason);
          }
          options.onEnd?.();
          resolve(ok);
        };

        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = chosenVoice?.lang || resolvedLang;
        utterance.rate = clampedRate;
        utterance.pitch = options.pitch ?? 1.0;
        utterance.volume = options.volume ?? 1.0;
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        activeUtterances.add(utterance);

        utterance.onstart = () => {
          options.onStart?.();
        };

        if (options.onBoundary) {
          utterance.onboundary = (e: SpeechSynthesisEvent) => {
            options.onBoundary?.(e.charIndex);
          };
        }

        utterance.onend = () => {
          finish(true);
        };

        utterance.onerror = (ev: SpeechSynthesisErrorEvent) => {
          const errCode = ev?.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            finish(false);
            return;
          }
          const reason: TtsFailureReason =
            errCode === 'language-unavailable' || errCode === 'voice-unavailable'
              ? 'no-voice'
              : 'failed';
          finish(false, reason);
        };

        // Safety timeout in case a mobile browser swallows onend without firing it
        const estimatedMs = Math.max(4000, Math.min(20000, Math.ceil((clean.length * 140) / clampedRate) + 2500));
        safetyTimer = setTimeout(() => {
          finish(true);
        }, estimatedMs);

        try {
          options.onStart?.();
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn('[offlineTts] Web Speech speak error:', err);
          finish(false, 'failed');
        }
      }, TTS_CANCEL_DELAY_MS);
    });
  } catch (err) {
    console.warn('[offlineTts] Web Speech error:', err);
    showMissingVoiceToast(resolvedLang, 'failed', options.isArabic);
    options.onError?.('failed');
    options.onEnd?.();
    return false;
  }
}

/** Normal and slow learner speeds shared by every speech surface. */
export const TTS_RATE_NORMAL = 1.0;
export const TTS_RATE_SLOW = 0.75;

/**
 * Ordered native locale fallbacks. The first entry the device engine reports
 * as installed wins; e.g. Egyptian Arabic -> Saudi Arabic -> any Arabic.
 */
const NATIVE_LANG_FALLBACKS: Record<string, string[]> = {
  ar: ['ar-EG', 'ar-SA', 'ar'],
  en: ['en-US', 'en-GB', 'en'],
  de: ['de-DE', 'de'],
  tr: ['tr-TR', 'tr'],
};

let nativeLangsPromise: Promise<string[]> | null = null;
let nativeSetupHintShown = false;

/** True only inside the Capacitor Android/iOS shell (never in the web PWA). */
export function isNativeTtsPlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

const normLocale = (l: string) => (l || '').trim().replace(/_/g, '-').toLowerCase();

/**
 * Reads the device TTS engine language list once and caches it for the session.
 * An empty/failed read is not cached so a later call can retry (engine may still be binding).
 */
export function getNativeSupportedLanguages(): Promise<string[]> {
  if (!isNativeTtsPlatform()) return Promise.resolve([]);
  if (nativeLangsPromise) return nativeLangsPromise;
  const pending: Promise<string[]> = TextToSpeech.getSupportedLanguages()
    .then((res) => {
      const list = Array.isArray(res?.languages) ? res.languages.filter(Boolean) : [];
      if (list.length === 0) nativeLangsPromise = null;
      return list;
    })
    .catch(() => {
      nativeLangsPromise = null;
      return [] as string[];
    });
  nativeLangsPromise = pending;
  return pending;
}

function nativeCandidates(requestedLang: string): string[] {
  const base = normLocale(requestedLang).split('-')[0];
  const chain = [requestedLang, ...(NATIVE_LANG_FALLBACKS[base] || []), base];
  const seen = new Set<string>();
  return chain.filter((l) => {
    const k = normLocale(l);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function resolveNativeSupportedLang(requestedLang: string): Promise<string | null> {
  const candidates = nativeCandidates(requestedLang);
  const base = normLocale(requestedLang).split('-')[0];
  const languages = await getNativeSupportedLanguages();

  if (languages.length > 0) {
    for (const cand of candidates) {
      const hit = languages.find((l) => normLocale(l) === normLocale(cand));
      if (hit) return cand;
    }
    const prefixHit = languages.find((l) => normLocale(l).split('-')[0] === base);
    return prefixHit ? prefixHit.replace(/_/g, '-') : null;
  }

  // Some OEM engines return an empty list: probe candidates one by one.
  for (const cand of candidates) {
    try {
      const res = await TextToSpeech.isLanguageSupported({ lang: cand });
      if (res?.supported) return cand;
    } catch {
      /* try next */
    }
  }
  // Unknown engine state: attempt the requested locale optimistically;
  // speak() errors are caught and surfaced gently by the caller.
  return requestedLang;
}

/**
 * One-time (per app launch) Arabic hint explaining how to enable the
 * on-device Google speech engine when native TTS is missing or broken.
 */
export function showNativeTtsSetupHint(lang: string, isArabic?: boolean): void {
  if (nativeSetupHintShown) return;
  nativeSetupHintShown = true;
  const base = normLocale(lang).split('-')[0];
  const langAr = LANGUAGE_NAME_AR[base] || lang;
  const langEn = LANGUAGE_NAME_EN[base] || lang;
  const ar = `🔊 علشان تسمع النطق: افتح إعدادات الموبايل ← اللغة والإدخال ← تحويل النص إلى كلام، واختار «خدمات Google للكلام» ونزّل الصوت ${langAr}.`;
  const en = `🔊 To hear speech: open phone Settings → Language & input → Text-to-speech, choose “Speech Services by Google” and download the ${langEn} voice.`;
  renderTtsToast(isArabic === false ? en : isArabic === true ? ar : `${ar}\n${en}`, isArabic === false ? 'ltr' : 'rtl', 8000);
}

/** Test helper: reset native caches and the one-time hint flag. */
export function resetNativeTtsState(): void {
  nativeLangsPromise = null;
  nativeSetupHintShown = false;
}

/**
 * Opens Android's system Text-to-Speech voice data installer (no-op on Web/iOS).
 */
export async function openNativeTtsInstaller(): Promise<boolean> {
  if (!isNativeTtsPlatform()) return false;
  try {
    await TextToSpeech.openInstall();
    nativeLangsPromise = null;
    return true;
  } catch {
    return false;
  }
}

export async function stopUnifiedTts(): Promise<void> {
  speakSequenceId++;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterances.clear();
  stopVerifiedVoiceAudio();

  if (isNativeTtsPlatform()) {
    await TextToSpeech.stop().catch(() => {});
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

/**
 * Primary unified TTS entrypoint for Web, PWA, Android, and iOS.
 */
export async function speakUnified(options: UnifiedSpeakOptions): Promise<boolean> {
  const clean = (options.text || '').trim();
  if (!clean) {
    options.onEnd?.();
    return false;
  }

  const resolvedLang = normalizeTtsLang(options.lang, clean);
  const clampedRate = Math.max(0.5, Math.min(1.5, options.rate ?? 1.0));

  if (isNativeTtsPlatform()) {
    // Android WebView silently drops window.speechSynthesis, so native builds
    // ALWAYS use the device TextToSpeech engine and never fall back to Web Speech.
    const seqId = ++speakSequenceId;
    if (pendingSpeakTimer !== null) {
      clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    try {
      // Flush any in-flight utterance so rapid taps never jam the engine.
      await TextToSpeech.stop().catch(() => {});

      const supportedLang = await resolveNativeSupportedLang(resolvedLang);
      if (seqId !== speakSequenceId) {
        options.onEnd?.();
        return false;
      }
      if (!supportedLang) {
        const serverPlayed = await tryPlayCachedOrEnabledServerVoice({
          text: clean,
          lang: resolvedLang,
          rate: clampedRate,
          isArabic: options.isArabic,
          onStart: options.onStart,
          onEnd: options.onEnd,
        });
        if (serverPlayed) return true;

        const prompted = requestVoiceDownloadPrompt({
          text: clean,
          lang: resolvedLang,
          rate: clampedRate,
          isArabic: options.isArabic,
          onStart: options.onStart,
          onEnd: options.onEnd,
        });
        if (!prompted) {
          showNativeTtsSetupHint(resolvedLang, options.isArabic);
        }
        options.onError?.('no-voice');
        options.onEnd?.();
        return false;
      }

      options.onStart?.();
      await TextToSpeech.speak({
        text: clean,
        lang: supportedLang,
        rate: clampedRate,
        pitch: options.pitch ?? 1.0,
        volume: options.volume ?? 1.0,
        category: 'ambient',
      });
      options.onEnd?.();
      return true;
    } catch (err) {
      // A newer tap interrupted this utterance: not an error.
      if (seqId !== speakSequenceId) {
        options.onEnd?.();
        return false;
      }
      console.warn('[offlineTts] Native TTS error:', err);
      const serverPlayed = await tryPlayCachedOrEnabledServerVoice({
        text: clean,
        lang: resolvedLang,
        rate: clampedRate,
        isArabic: options.isArabic,
        onStart: options.onStart,
        onEnd: options.onEnd,
      });
      if (serverPlayed) return true;

      const prompted = requestVoiceDownloadPrompt({
        text: clean,
        lang: resolvedLang,
        rate: clampedRate,
        isArabic: options.isArabic,
        onStart: options.onStart,
        onEnd: options.onEnd,
      });
      if (!prompted) {
        showNativeTtsSetupHint(resolvedLang, options.isArabic);
      }
      options.onError?.('failed');
      options.onEnd?.();
      return false;
    }
  }

  return speakWithWebSpeech({ ...options, lang: resolvedLang, rate: clampedRate });
}

/**
 * Unified `speakText(text, lang, rate)` service:
 * - On Android/Capacitor native: uses `@capacitor-community/text-to-speech` as primary.
 * - On Web/PWA: uses `window.speechSynthesis` with voice loading + 50ms cancel() delay + explicit lang codes.
 * - Zero silent failures: shows a friendly Arabic/English toast if no voice/engine is available.
 */
export function speakText(
  text: string,
  lang: string = 'en-US',
  rate: number = 1.0,
  extraOptions?: Omit<UnifiedSpeakOptions, 'text' | 'lang' | 'rate'>
): Promise<boolean> {
  return speakUnified({
    ...extraOptions,
    text,
    lang,
    rate,
  });
}

// Pre-warm: cache the native engine language list once at startup (Android/iOS),
// or load Web Speech voices in browsers.
if (isNativeTtsPlatform()) {
  void getNativeSupportedLanguages();
} else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  void loadWebVoices();
}
