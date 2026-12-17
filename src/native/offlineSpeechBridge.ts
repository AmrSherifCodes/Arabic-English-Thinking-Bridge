// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export type DictationLocale = 'en-US' | 'ar-EG' | 'ar-SA';
export type SpeechErrorCode = 'PERMISSION_DENIED' | 'OFFLINE_PACK_MISSING' | 'UNAVAILABLE';

export interface OfflineSpeechSupport {
  locale: string;
  onDeviceSupported: boolean;
  supported: boolean;
  canDownloadPack: boolean;
}

export interface OfflineSpeechPluginApi {
  checkOfflineSupport(options: { locale: string }): Promise<OfflineSpeechSupport>;
  downloadOfflinePack(options: { locale: string }): Promise<{ triggered: boolean; locale: string; reason?: string }>;
  startListening(options: { locale: string }): Promise<{ status: string; onDevice?: boolean; locale: string }>;
  stopListening(): Promise<{ status: string }>;
  addListener(eventName: 'onPartialResult', listener: (res: { text: string }) => void): Promise<PluginListenerHandle>;
  addListener(eventName: 'onFinalResult', listener: (res: { text: string }) => void): Promise<PluginListenerHandle>;
  addListener(eventName: 'onStateChange', listener: (res: { state: 'listening' | 'idle' }) => void): Promise<PluginListenerHandle>;
  addListener(eventName: 'onError', listener: (res: { code: string | number; message: string }) => void): Promise<PluginListenerHandle>;
}

const OfflineSpeech = registerPlugin<OfflineSpeechPluginApi>('OfflineSpeech');

function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

interface WebSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface WebSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: WebSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getWebSpeechCtor(): (new () => WebSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => WebSpeechRecognition;
    webkitSpeechRecognition?: new () => WebSpeechRecognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function resolveDictationLocale(targetLang: string): DictationLocale {
  if (targetLang === 'ar' || targetLang === 'arz') return 'ar-EG';
  return 'en-US';
}

export async function checkOfflineSpeechSupport(locale: DictationLocale): Promise<OfflineSpeechSupport> {
  if (isNativeAndroid()) {
    try {
      return await OfflineSpeech.checkOfflineSupport({ locale });
    } catch {
      return { locale, onDeviceSupported: false, supported: false, canDownloadPack: false };
    }
  }
  const webSupported = getWebSpeechCtor() !== null;
  return { locale, onDeviceSupported: false, supported: webSupported, canDownloadPack: false };
}

export async function downloadOfflineSpeechPack(locale: DictationLocale): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await OfflineSpeech.downloadOfflinePack({ locale });
    return Boolean(res?.triggered);
  } catch {
    return false;
  }
}

export interface UseSpeechDictationOptions {
  locale: DictationLocale;
  onTranscript: (text: string, isFinal: boolean) => void;
}

export function useSpeechDictation({ locale, onTranscript }: UseSpeechDictationOptions) {
  const [supported, setSupported] = useState<boolean>(() =>
    isNativeAndroid() || getWebSpeechCtor() !== null
  );
  const [canDownloadPack, setCanDownloadPack] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const webRecRef = useRef<WebSpeechRecognition | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    let active = true;
    void checkOfflineSpeechSupport(locale).then((res) => {
      if (active) {
        setSupported(res.supported);
        setCanDownloadPack(res.canDownloadPack);
      }
    });
    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    const handles: PluginListenerHandle[] = [];
    let cancelled = false;

    const attach = async () => {
      try {
        const h1 = await OfflineSpeech.addListener('onPartialResult', (res) => {
          if (res?.text) onTranscriptRef.current(res.text, false);
        });
        const h2 = await OfflineSpeech.addListener('onFinalResult', (res) => {
          if (res?.text) onTranscriptRef.current(res.text, true);
          setIsListening(false);
        });
        const h3 = await OfflineSpeech.addListener('onStateChange', (res) => {
          setIsListening(res?.state === 'listening');
        });
        const h4 = await OfflineSpeech.addListener('onError', (res) => {
          const rawCode = String(res?.code || '');
          const mapped: SpeechErrorCode =
            rawCode === 'PERMISSION_DENIED'
              ? 'PERMISSION_DENIED'
              : rawCode === 'OFFLINE_PACK_MISSING'
                ? 'OFFLINE_PACK_MISSING'
                : 'UNAVAILABLE';
          setErrorCode(mapped);
          setError(res?.message || 'Speech error');
          setIsListening(false);
        });
        if (cancelled) {
          void h1.remove();
          void h2.remove();
          void h3.remove();
          void h4.remove();
        } else {
          handles.push(h1, h2, h3, h4);
        }
      } catch {
        // Ignore if plugin unavailable
      }
    };

    void attach();
    return () => {
      cancelled = true;
      handles.forEach((h) => void h.remove());
    };
  }, []);

  const stop = useCallback(async () => {
    setIsListening(false);
    if (isNativeAndroid()) {
      try {
        await OfflineSpeech.stopListening();
      } catch {
        // Ignore stop errors
      }
      return;
    }
    if (webRecRef.current) {
      try {
        webRecRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      webRecRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setErrorCode(null);
    if (isNativeAndroid()) {
      try {
        setIsListening(true);
        await OfflineSpeech.startListening({ locale });
      } catch (err) {
        setIsListening(false);
        const msg = err instanceof Error ? err.message : 'Unable to start speech';
        if (msg.includes('PERMISSION_DENIED') || msg.toLowerCase().includes('permission')) {
          setErrorCode('PERMISSION_DENIED');
        } else if (msg.includes('OFFLINE_PACK_MISSING')) {
          setErrorCode('OFFLINE_PACK_MISSING');
        } else {
          setErrorCode('UNAVAILABLE');
        }
        setError(msg);
      }
      return;
    }

    const Ctor = getWebSpeechCtor();
    if (!Ctor) {
      setSupported(false);
      return;
    }

    try {
      if (webRecRef.current) {
        try {
          webRecRef.current.abort();
        } catch {
          // Ignore
        }
      }
      const rec = new Ctor();
      rec.lang = locale;
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interim = '';
        let finalStr = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalStr += chunk;
          } else {
            interim += chunk;
          }
        }
        const combined = (finalStr || interim).trim();
        if (combined) {
          onTranscriptRef.current(combined, Boolean(finalStr));
        }
      };
      rec.onerror = (ev) => {
        const code = ev?.error || '';
        setErrorCode(code === 'not-allowed' ? 'PERMISSION_DENIED' : 'UNAVAILABLE');
        setError(code || 'speech_error');
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
        webRecRef.current = null;
      };
      webRecRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [locale]);

  useEffect(() => {
    return () => {
      void stop();
    };
  }, [stop]);

  const triggerDownloadPack = useCallback(async () => {
    const ok = await downloadOfflineSpeechPack(locale);
    if (ok) {
      setErrorCode(null);
      setError(null);
    }
    return ok;
  }, [locale]);

  return {
    supported,
    canDownloadPack,
    isListening,
    error,
    errorCode,
    start,
    stop,
    triggerDownloadPack,
  };
}
