// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSpeechKey,
  registerSpeechProvider,
  resetSpeechEngineForTests,
  resolveManifestClipUrl,
  scoreSpeechVoice,
  setAudioManifestForTests,
  speakWithEngine,
  type AudioManifest,
} from './speechEngine';

afterEach(() => {
  resetSpeechEngineForTests();
});

describe('speechEngine 3-tier neural speech architecture', () => {
  test('prioritizes custom/ human clips over pre-baked neural clips', () => {
    const manifest: AudioManifest = {
      version: 1,
      custom: {
        [normalizeSpeechKey('ألف أرنب')]: '/audio/custom/alef.mp3',
      },
      ar: {
        [normalizeSpeechKey('ألف أرنب')]: '/audio/ar/alef-neural.mp3',
        [normalizeSpeechKey('باء بطة')]: '/audio/ar/baa-neural.mp3',
      },
      en: {
        [normalizeSpeechKey('Good morning!')]: '/audio/en/good-morning.mp3',
      },
    };

    assert.equal(
      resolveManifestClipUrl(manifest, 'ألف أرنب', 'ar-EG'),
      '/audio/custom/alef.mp3'
    );
    assert.equal(
      resolveManifestClipUrl(manifest, 'باء بطة', 'ar-EG'),
      '/audio/ar/baa-neural.mp3'
    );
    assert.equal(
      resolveManifestClipUrl(manifest, 'Good morning!', 'en-US'),
      '/audio/en/good-morning.mp3'
    );
  });

  test('plays Tier 1 clip with preservesPitch=true and requested playbackRate', async () => {
    setAudioManifestForTests({
      version: 1,
      custom: {},
      ar: {},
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
    setAudioManifestForTests({ version: 1, custom: {}, ar: {}, en: {} });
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
});
