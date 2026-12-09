/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import { useState, useCallback, useEffect } from 'react';
import { TargetLang } from '../types';
import { isNativeTtsPlatform, speakUnified, stopUnifiedTts } from '../../../utils/offlineTts';

const EXAM_LOCALES: Partial<Record<TargetLang, string>> = { en: 'en-US', de: 'de-DE', he: 'he-IL' };

export function useSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (isNativeTtsPlatform()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
    }
  }, []);

  const speak = useCallback((text: string, lang: TargetLang) => {
    if (isNativeTtsPlatform()) {
      void speakUnified({
        text,
        lang: EXAM_LOCALES[lang],
        rate: 0.9,
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
      });
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      if (lang === 'en') utterance.lang = 'en-US';
      else if (lang === 'de') utterance.lang = 'de-DE';
      else if (lang === 'he') utterance.lang = 'he-IL';

      utterance.rate = 0.9; // Learner pace

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
      setIsPlaying(false);
    }
  }, []);

  const cancel = useCallback(() => {
    if (isNativeTtsPlatform()) {
      void stopUnifiedTts();
      setIsPlaying(false);
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  }, []);

  return { speak, cancel, isPlaying, isSupported };
}
