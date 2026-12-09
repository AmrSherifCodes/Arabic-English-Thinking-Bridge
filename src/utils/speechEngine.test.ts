// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  ARABIC_VOICE_STORAGE_KEY,
  getSelectedArabicVoice,
  normalizeSpeechKey,
  registerSpeechProvider,
  resetSpeechEngineForTests,
  resolveManifestClipUrl,
  scoreSpeechVoice,
  setAudioManifestForTests,
  setSelectedArabicVoice,
  speakWithEngine,
  type AudioManifest,
} from './speechEngine';

afterEach(() => {
  resetSpeechEngineForTests();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ARABIC_VOICE_STORAGE_KEY);
    }
  } catch {}
});

describe('speechEngine 3-tier neural speech architecture', () => {
  test('prioritizes custom/ human clips over female/male neural clips', () => {
    const manifest: AudioManifest = {
      version: 2,
      custom: {
        [normalizeSpeechKey('ألف أرنب')]: '/audio/custom/alef.mp3',
      },
      ar: {
        female: {
          [normalizeSpeechKey('ألف أرنب')]: '/audio/ar/female/alef.mp3',
          [normalizeSpeechKey('باء بطة')]: '/audio/ar/female/baa.mp3',
          [normalizeSpeechKey('تاء تفاح')]: '/audio/ar/female/taa.mp3',
        },
        male: {
          [normalizeSpeechKey('ألف أرنب')]: '/audio/ar/male/alef.mp3',
          [normalizeSpeechKey('باء بطة')]: '/audio/ar/male/baa.mp3',
        },
      },
      en: {
        [normalizeSpeechKey('Good morning!')]: '/audio/en/good-morning.mp3',
      },
    };

    // Custom override wins for both female and male
    assert.equal(
      resolveManifestClipUrl(manifest, 'ألف أرنب', 'ar-EG', undefined, 'female'),
      '/audio/custom/alef.mp3'
    );
    assert.equal(
      resolveManifestClipUrl(manifest, 'ألف أرنب', 'ar-EG', undefined, 'male'),
      '/audio/custom/alef.mp3'
    );

    // Dual-voice selection: female (default) vs male
    assert.equal(
      resolveManifestClipUrl(manifest, 'باء بطة', 'ar-EG', undefined, 'female'),
      '/audio/ar/female/baa.mp3'
    );
    assert.equal(
      resolveManifestClipUrl(manifest, 'باء بطة', 'ar-EG', undefined, 'male'),
      '/audio/ar/male/baa.mp3'
    );

    // Fallback from male -> female when male bucket lacks the clip
    assert.equal(
      resolveManifestClipUrl(manifest, 'تاء تفاح', 'ar-EG', undefined, 'male'),
      '/audio/ar/female/taa.mp3'
    );

    // English clips resolve normally
    assert.equal(
      resolveManifestClipUrl(manifest, 'Good morning!', 'en-US'),
      '/audio/en/good-morning.mp3'
    );
  });

  test('defaults to female voice and switches cleanly between female and male via speakWithEngine', async () => {
    setAudioManifestForTests({
      version: 2,
      custom: {},
      ar: {
        female: { [normalizeSpeechKey('أَسَد')]: '/audio/ar/female/asad.mp3' },
        male: { [normalizeSpeechKey('أَسَد')]: '/audio/ar/male/asad.mp3' },
      },
      en: {},
    });

    const playedUrls: string[] = [];
    const mockCreateAudio = (url: string) => {
      playedUrls.push(url);
      const mockAudio: any = {
        playbackRate: 1,
        preservesPitch: false,
        onplay: null,
        onended: null,
        onerror: null,
        pause: () => {},
        play: () => {
          mockAudio.onplay?.();
          mockAudio.onended?.();
          return Promise.resolve();
        },
      };
      return mockAudio;
    };

    assert.equal(getSelectedArabicVoice(), 'female');

    // Default (female)
    const okFemale = await speakWithEngine(
      { text: 'أسد', lang: 'ar-EG', rate: 0.75 },
      { createAudio: mockCreateAudio }
    );
    assert.equal(okFemale, true);

    // Explicit male voice
    const okMale = await speakWithEngine(
      { text: 'أسد', lang: 'ar-EG', rate: 0.75, arabicVoice: 'male' },
      { createAudio: mockCreateAudio }
    );
    assert.equal(okMale, true);

    assert.deepEqual(playedUrls, [
      '/audio/ar/female/asad.mp3',
      '/audio/ar/male/asad.mp3',
    ]);
  });

  test('persists female/male selection when localStorage is available', () => {
    const store = new Map<string, string>();
    const prevLocalStorage = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };

    try {
      assert.equal(getSelectedArabicVoice(), 'female');
      setSelectedArabicVoice('male');
      assert.equal(getSelectedArabicVoice(), 'male');
      setSelectedArabicVoice('female');
      assert.equal(getSelectedArabicVoice(), 'female');
    } finally {
      (globalThis as any).localStorage = prevLocalStorage;
    }
  });

  test('plays Tier 1 clip with preservesPitch=true and requested playbackRate', async () => {
    setAudioManifestForTests({
      version: 2,
      custom: {},
      ar: { female: {}, male: {} },
      en: { 'hello world': '/audio/en/hello-world.mp3' },
    });

    const playedUrls: string[] = [];
    let capturedRate = 0;
    let capturedPreservesPitch = false;

    const ok = await speakWithEngine(
      { text: 'Hello World!', lang: 'en-US', rate: 0.75 },
      {
        createAudio: (url) => {
          playedUrls.push(url);
          const mockAudio: any = {
            playbackRate: 1,
            preservesPitch: false,
            onplay: null,
            onended: null,
            onerror: null,
            pause: () => {},
            play: () => {
              capturedRate = mockAudio.playbackRate;
              capturedPreservesPitch = mockAudio.preservesPitch;
              mockAudio.onplay?.();
              mockAudio.onended?.();
              return Promise.resolve();
            },
          };
          return mockAudio;
        },
      }
    );

    assert.equal(ok, true);
    assert.deepEqual(playedUrls, ['/audio/en/hello-world.mp3']);
    assert.equal(capturedRate, 0.75);
    assert.equal(capturedPreservesPitch, true);
  });

  test('falls back to Tier 3 provider when manifest has no matching clip', async () => {
    setAudioManifestForTests({
      version: 2,
      custom: {},
      ar: { female: {}, male: {} },
      en: {},
    });
    const handledTexts: string[] = [];

    const unregister = registerSpeechProvider({
      id: 'wasm-test-provider',
      priority: 10,
      speak: async (req) => {
        handledTexts.push(req.text);
        req.onEnd?.();
        return true;
      },
    });

    const ok = await speakWithEngine({ text: 'Offline WASM test', lang: 'en' });
    unregister();

    assert.equal(ok, true);
    assert.deepEqual(handledTexts, ['Offline WASM test']);
  });

  test('scores Neural/Natural/Google voices above generic system voices', () => {
    const generic = { name: 'System Arabic', lang: 'ar-SA', localService: true };
    const neural = { name: 'Microsoft Shakir Online (Natural) - Arabic (Egypt)', lang: 'ar-EG', localService: false };
    assert.ok(scoreSpeechVoice(neural, 'ar-EG') > scoreSpeechVoice(generic, 'ar-EG'));
  });

  test('falls back to /api/tts when online and no matching Web Speech voice is installed for fr/es/tr', async () => {
    setAudioManifestForTests({ version: 2, custom: {}, ar: { female: {}, male: {} }, en: {} });
    let fetchedUrl = '';
    let fetchedBody = '';
    const mockFetch = (async (url: string, init?: RequestInit) => {
      fetchedUrl = String(url);
      fetchedBody = String(init?.body ?? '');
      return {
        ok: true,
        blob: async () => new Blob(['fake-mp3'], { type: 'audio/mpeg' }),
      };
    }) as unknown as typeof fetch;

    const mockSynth = {
      cancel: () => {},
      getVoices: () => [],
      speak: () => {},
    } as unknown as SpeechSynthesis;

    const mockCreateAudio = () => {
      const a: any = {
        onplay: null,
        onended: null,
        onerror: null,
        pause: () => {},
        play: () => {
          a.onplay?.();
          a.onended?.();
          return Promise.resolve();
        },
      };
      return a;
    };

    const ok = await speakWithEngine(
      { text: 'Merhaba', lang: 'tr', rate: 1.0 },
      {
        fetchImpl: mockFetch,
        createAudio: mockCreateAudio,
        getSpeechSynthesis: () => mockSynth,
      }
    );
    assert.equal(ok, true);
    assert.ok(fetchedUrl.endsWith('/api/tts'));
    assert.ok(fetchedBody.includes('"lang":"tr-TR"'));
  });
});
