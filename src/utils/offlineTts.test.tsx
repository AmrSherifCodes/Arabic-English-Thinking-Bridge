// @ts-expect-error - untyped dev-only testing dependency
import { JSDOM } from 'jsdom';
import { describe, test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';

const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', { url: 'http://localhost' });
(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
try {
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    writable: true,
    configurable: true,
  });
} catch {}
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

class MockSpeechSynthesisUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: any = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((ev: any) => void) | null = null;
  onboundary: ((ev: any) => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

(globalThis as any).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;
(dom.window as any).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

const { render, fireEvent, cleanup, waitFor } = await import('@testing-library/react');
const {
  normalizeTtsLang,
  speakText,
  TTS_CANCEL_DELAY_MS,
  resetTtsToastThrottle,
  stopUnifiedTts,
  buildMissingVoiceMessage,
} = await import('./offlineTts');
const { NewWordPopup } = await import('../components/NewWordPopup');
const { buildCourseStructure } = await import('../progression/courseData');
const { tokenizeTargetSentence } = await import('./sentenceBuilderHelper');

interface RecordedSpeakCall {
  utterance: MockSpeechSynthesisUtterance;
  timestamp: number;
}

function installMockSpeechSynthesis(options: {
  voices?: Array<{ name: string; lang: string; localService: boolean }>;
  delayVoicesMs?: number;
  autoEndMs?: number;
  errorCode?: string;
} = {}) {
  let voicesReady = !(options.delayVoicesMs && options.delayVoicesMs > 0);
  const voices = options.voices ?? [
    { name: 'Google US English', lang: 'en-US', localService: true },
    { name: 'Google Arabic Egypt', lang: 'ar-EG', localService: true },
    { name: 'Google Deutsch', lang: 'de-DE', localService: true },
    { name: 'Google Español', lang: 'es-ES', localService: true },
    { name: 'Google Italiano', lang: 'it-IT', localService: true },
    { name: 'Google Français', lang: 'fr-FR', localService: true },
  ];
  const listeners = new Set<() => void>();
  const cancelTimestamps: number[] = [];
  const speakCalls: RecordedSpeakCall[] = [];

  if (!voicesReady && options.delayVoicesMs) {
    setTimeout(() => {
      voicesReady = true;
      for (const cb of listeners) cb();
    }, options.delayVoicesMs);
  }

  const synth = {
    getVoices: () => (voicesReady ? voices : []),
    cancel: () => {
      cancelTimestamps.push(Date.now());
    },
    resume: () => {},
    addEventListener: (ev: string, cb: () => void) => {
      if (ev === 'voiceschanged') listeners.add(cb);
    },
    removeEventListener: (ev: string, cb: () => void) => {
      if (ev === 'voiceschanged') listeners.delete(cb);
    },
    speak: (u: MockSpeechSynthesisUtterance) => {
      speakCalls.push({ utterance: u, timestamp: Date.now() });
      u.onstart?.();
      if (options.errorCode) {
        setTimeout(() => u.onerror?.({ error: options.errorCode }), 5);
      } else if (options.autoEndMs !== undefined) {
        setTimeout(() => u.onend?.(), options.autoEndMs);
      }
    },
  };

  (dom.window as any).speechSynthesis = synth;
  (globalThis as any).speechSynthesis = synth;

  return { cancelTimestamps, speakCalls, synth };
}

describe('Unified speakText TTS Service & New Word Play Word Audio', () => {
  beforeEach(() => {
    resetTtsToastThrottle();
    const oldToast = document.getElementById('tb-offline-voice-toast');
    if (oldToast) oldToast.remove();
  });

  afterEach(async () => {
    await stopUnifiedTts();
    cleanup();
  });

  test('1. normalizeTtsLang maps all required target languages to explicit BCP-47 locales', () => {
    assert.equal(normalizeTtsLang('en'), 'en-US');
    assert.equal(normalizeTtsLang('ar'), 'ar-EG');
    assert.equal(normalizeTtsLang('de'), 'de-DE');
    assert.equal(normalizeTtsLang('es'), 'es-ES');
    assert.equal(normalizeTtsLang('it'), 'it-IT');
    assert.equal(normalizeTtsLang('fr'), 'fr-FR');
  });

  test('2. Web speakText waits for voiceschanged and enforces >=50ms delay after cancel() before speak()', async () => {
    const mock = installMockSpeechSynthesis({
      delayVoicesMs: 25,
      autoEndMs: 10,
    });

    let started = false;
    let ended = false;
    const ok = await speakText('Hello', 'en', 1.0, {
      onStart: () => { started = true; },
      onEnd: () => { ended = true; },
    });

    assert.equal(ok, true);
    assert.equal(started, true);
    assert.equal(ended, true);
    assert.equal(mock.cancelTimestamps.length, 1);
    assert.equal(mock.speakCalls.length, 1);

    const deltaMs = mock.speakCalls[0].timestamp - mock.cancelTimestamps[0];
    assert.ok(
      deltaMs >= TTS_CANCEL_DELAY_MS - 10,
      `Expected >=${TTS_CANCEL_DELAY_MS}ms delay between cancel() and speak(), got ${deltaMs}ms`
    );
    assert.equal(mock.speakCalls[0].utterance.text, 'Hello');
    assert.equal(mock.speakCalls[0].utterance.lang, 'en-US');
    assert.equal(mock.speakCalls[0].utterance.voice?.lang, 'en-US');
  });

  test('3. Zero silent failures: missing speechSynthesis shows friendly Arabic/English toast', async () => {
    delete (dom.window as any).speechSynthesis;
    delete (globalThis as any).speechSynthesis;

    let errorReason: string | null = null;
    let ended = false;

    const okAr = await speakText('actually', 'en', 1.0, {
      isArabic: true,
      onError: (r) => { errorReason = r; },
      onEnd: () => { ended = true; },
    });

    assert.equal(okAr, false);
    assert.equal(errorReason, 'unsupported');
    assert.equal(ended, true);

    const toastAr = document.getElementById('tb-offline-voice-toast');
    assert.ok(toastAr, 'Expected friendly toast in DOM when speechSynthesis is unavailable');
    assert.ok(toastAr!.textContent && /النطق/.test(toastAr!.textContent), 'Arabic toast should explain TTS unavailability');

    resetTtsToastThrottle();
    const okEn = await speakText('actually', 'en', 1.0, { isArabic: false });
    assert.equal(okEn, false);
    const toastEn = document.getElementById('tb-offline-voice-toast');
    assert.ok(toastEn?.textContent && /Speech audio engine is unavailable/i.test(toastEn.textContent));

    const bilingual = buildMissingVoiceMessage('de-DE', 'no-voice');
    assert.ok(/الألماني/.test(bilingual) && /German/.test(bilingual), 'Default message must be bilingual AR/EN');
  });

  test('4. Zero silent failures: utterance onerror (voice-unavailable) triggers toast and resets state', async () => {
    installMockSpeechSynthesis({ errorCode: 'voice-unavailable' });

    let errorReason: string | null = null;
    const ok = await speakText('danke', 'de', 1.0, {
      isArabic: true,
      onError: (r) => { errorReason = r; },
    });

    assert.equal(ok, false);
    assert.equal(errorReason, 'no-voice');
    const toast = document.getElementById('tb-offline-voice-toast');
    assert.ok(toast, 'Expected toast on voice-unavailable error');
    assert.ok(toast!.textContent?.includes('de-DE'));
  });

  test('5. NewWordPopup Play Word activates pulsing speaker state and speaks across Levels 1-10 for all 6 target languages', async () => {
    const langPairs = [
      { target: 'en', source: 'ar', expectedBcp47: 'en-US' },
      { target: 'ar', source: 'en', expectedBcp47: 'ar-EG' },
      { target: 'de', source: 'ar', expectedBcp47: 'de-DE' },
      { target: 'es', source: 'ar', expectedBcp47: 'es-ES' },
      { target: 'it', source: 'ar', expectedBcp47: 'it-IT' },
      { target: 'fr', source: 'ar', expectedBcp47: 'fr-FR' },
    ] as const;

    for (const { target, source, expectedBcp47 } of langPairs) {
      const stages = buildCourseStructure(target, source);
      const allLessons = stages.flatMap((s) => s.units.flatMap((u) => u.lessons));
      const firstTenLevels = allLessons.slice(0, 10);
      assert.ok(firstTenLevels.length >= 1, `Expected lessons for target=${target}`);

      const mock = installMockSpeechSynthesis({ autoEndMs: 20 });

      for (const lesson of firstTenLevels) {
        const firstEx = lesson.exercises[0];
        if (!firstEx) continue;
        const tokens = tokenizeTargetSentence(firstEx.targetSentence || '');
        const candidateWord = tokens.find((t) => t.trim().length >= 3) || tokens[0] || firstEx.targetSentence;

        const { getByTestId, unmount } = render(
          React.createElement(NewWordPopup, {
            word: candidateWord,
            translationAr: firstEx.promptAr || 'معنى',
            targetLang: target,
            isArabic: true,
            onCollect: () => {},
          })
        );

        const playNormalBtn = getByTestId('play-word-normal');
        assert.equal(playNormalBtn.getAttribute('data-speaking'), 'false');

        const prevCallCount = mock.speakCalls.length;
        fireEvent.click(playNormalBtn);

        // Immediately enters active pulsing speaking state
        assert.equal(playNormalBtn.getAttribute('data-speaking'), 'true');
        assert.equal(playNormalBtn.getAttribute('aria-pressed'), 'true');

        await waitFor(() => {
          assert.equal(mock.speakCalls.length, prevCallCount + 1);
        }, { timeout: 500 });

        const lastCall = mock.speakCalls[mock.speakCalls.length - 1];
        assert.equal(lastCall.utterance.text, candidateWord.trim());
        assert.equal(lastCall.utterance.lang, expectedBcp47);

        // Returns to idle state after speech ends
        await waitFor(() => {
          assert.equal(playNormalBtn.getAttribute('data-speaking'), 'false');
        }, { timeout: 500 });

        unmount();
      }
    }
  });

  test('6. AndroidManifest.xml declares TTS_SERVICE intent inside <queries> for Android 11+ compatibility', () => {
    const manifestPath = path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml');
    const manifestXml = fs.readFileSync(manifestPath, 'utf8');
    assert.ok(
      manifestXml.includes('android.intent.action.TTS_SERVICE'),
      'AndroidManifest.xml must declare android.intent.action.TTS_SERVICE inside <queries>'
    );
  });
});
