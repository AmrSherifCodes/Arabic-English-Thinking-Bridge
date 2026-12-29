// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, BookmarkCheck, ArrowRight, ArrowLeft, Trash2 } from 'lucide-react';
import { useWordBank } from '../utils/wordBank';
import { getPhrasePhoneticAr } from '../utils/arabicPhonetics';
import { useUiMode } from '../utils/uiMode';
import { AmrGuide } from './AmrGuide';
import { loadAdaptiveProfile, optimizeSessionItems } from '../engine/orAdaptiveEngine';
import { unlockAudio } from '../utils/audio';
import { speakText } from '../utils/offlineTts';

export interface WordBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  isArabic?: boolean;
}

export const WordBankModal: React.FC<WordBankModalProps> = ({
  isOpen,
  onClose,
  isArabic = true,
}) => {
  const { words, removeWord } = useWordBank();
  const [uiMode] = useUiMode();
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const isSimple = uiMode === 'simple';
  const defaultRate = isSimple ? 0.85 : 1.0;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose]);

  const handleSpeakWord = (id: string, word: string, targetLang: string, rate: number, speedTag: 'normal' | 'slow') => {
    const key = `${id}:${speedTag}`;
    unlockAudio();
    setSpeakingKey(key);
    void speakText(word, targetLang || 'en', rate, {
      isArabic,
      onStart: () => {
        if (mountedRef.current) setSpeakingKey(key);
      },
      onEnd: () => {
        if (mountedRef.current) setSpeakingKey((prev) => (prev === key ? null : prev));
      },
      onError: () => {
        if (mountedRef.current) setSpeakingKey(null);
      },
    });
  };

  const prioritizedIds = useMemo(() => {
    if (words.length === 0) return new Set<string>();
    const adaptive = loadAdaptiveProfile();
    const now = Date.now();
    const candidates = words.map((w) => ({
      id: w.id,
      word: w.word,
      skill: 'vocab' as const,
      isNew: w.masteredCount <= 1,
      stabilityDays: Math.max(1, adaptive.itemStabilities[w.id] ?? w.masteredCount * 2),
      elapsedDays: Math.max(0.2, (now - (typeof w.unlockedAt === 'number' ? w.unlockedAt : Date.parse(String(w.unlockedAt || '')) || now)) / 86400000),
      frequency: 0.85,
      estTimeSec: 10,
    }));
    const plan = optimizeSessionItems(candidates, { uiMode, skills: adaptive.skills });
    return new Set(plan.orderedItems.map((i) => i.id));
  }, [words, uiMode]);

  if (!isOpen) return null;

  const modalNode = (
    <div
      data-testid="word-bank-modal"
      className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      dir={isArabic ? 'rtl' : 'ltr'}
      style={{ isolation: 'isolate' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl border flex flex-col overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Anchor 1: Large High-Contrast Back Button */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            data-testid="word-bank-back-btn"
            onClick={onClose}
            aria-label={isArabic ? 'رجوع' : 'Back'}
            className="min-h-[52px] px-4 rounded-2xl border-2 font-black text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            <span>{isArabic ? 'رجوع' : 'Back'}</span>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <BookmarkCheck size={20} style={{ color: 'var(--gold)' }} className="shrink-0" />
            <div className="min-w-0 text-start">
              <h2 className="text-base font-black truncate" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'بنك الكلمات' : 'Word Bank'}
              </h2>
              <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? `${words.length} كلمة محفوظة · اضغط للاستماع`
                  : `${words.length} collected words · tap to hear`}
              </p>
            </div>
          </div>
        </div>

        {/* Fixed Anchor 2: Center Stage */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain tb-touch-scroll p-4 pb-safe space-y-2.5">
          {words.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-3">
              <AmrGuide mood="study" isArabic={isArabic} size={96} />
              <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'بنك الكلمات لسه فاضي!' : 'Your Word Bank is empty!'}
              </p>
              <p className="text-xs max-w-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'ابدأ أول درس وكل كلمة جديدة هتتضاف هنا تلقائياً بصوتها العادي والبطيء.'
                  : 'Start your first lesson and every new word you unlock will appear here automatically.'}
              </p>
            </div>
          ) : (
            words.map((item) => {
              const isPriority = prioritizedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border flex flex-col min-[480px]:flex-row min-[480px]:items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: isPriority ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <div className="min-w-0 text-start">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        dir="ltr"
                        className="text-base font-black"
                        style={{ color: 'var(--ink)', unicodeBidi: 'isolate' }}
                      >
                        {item.word}
                      </span>
                      <span
                        className="text-[10px] font-black px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        ×{item.masteredCount}
                      </span>
                      {isPriority && !isSimple && (
                        <span
                          className="text-[10px] font-black px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--fever-soft)', color: 'var(--fever)' }}
                        >
                          {isArabic ? 'أولوية مراجعة' : 'Priority'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>{item.translationAr}</p>
                    {isArabic && (item.targetLang || 'en') === 'en' && (
                      <p className="text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                        ({getPhrasePhoneticAr(item.word)})
                      </p>
                    )}
                    {item.egyptianHook && !isSimple && (!isArabic || /[\u0600-\u06FF]/.test(item.egyptianHook)) && (
                      <p
                        dir="auto"
                        className="text-[11px] break-words"
                        style={{ color: 'var(--ink-muted)', unicodeBidi: 'isolate' }}
                      >
                        {item.egyptianHook}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 w-full min-[480px]:w-auto shrink-0 pt-2 min-[480px]:pt-0 border-t min-[480px]:border-t-0" style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => handleSpeakWord(item.id, item.word, item.targetLang, defaultRate, 'normal')}
                      aria-label={isArabic ? 'اسمع عادي' : 'Listen normal'}
                      aria-pressed={speakingKey === `${item.id}:normal`}
                      className={`flex-1 min-[480px]:flex-none ${isSimple ? 'min-h-[56px] min-w-[56px] px-4' : 'min-h-[48px] px-3'} rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                        speakingKey === `${item.id}:normal` ? 'ring-2 ring-[var(--accent)]' : ''
                      }`}
                      style={
                        speakingKey === `${item.id}:normal`
                          ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                          : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                      }
                    >
                      <Volume2
                        size={isSimple ? 22 : 15}
                        style={{ color: 'var(--accent)' }}
                        className={speakingKey === `${item.id}:normal` ? 'animate-pulse scale-110' : ''}
                      />
                      <span>{isArabic ? 'عادي' : 'Normal'}</span>
                    </button>
                    {!isSimple && (
                      <button
                        type="button"
                        onClick={() => handleSpeakWord(item.id, item.word, item.targetLang, 0.75, 'slow')}
                        aria-label={isArabic ? 'اسمع بطيء' : 'Listen slow'}
                        aria-pressed={speakingKey === `${item.id}:slow`}
                        className={`flex-1 min-[480px]:flex-none min-h-[48px] px-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                          speakingKey === `${item.id}:slow` ? 'ring-2 ring-[var(--gold)]' : ''
                        }`}
                        style={
                          speakingKey === `${item.id}:slow`
                            ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                            : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
                        }
                      >
                        <span>🐢 {isArabic ? 'بطيء' : 'Slow'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid={`word-bank-delete-${item.id}`}
                      onClick={() => removeWord(item.id)}
                      aria-label={isArabic ? `حذف ${item.word}` : `Delete ${item.word}`}
                      title={isArabic ? 'حذف' : 'Delete'}
                      className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer active:scale-95 hover:border-rose-500/60"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: '#F43F5E' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Fixed Anchor 3: Bottom Thumb-Zone Primary CTA */}
        <div
          className="p-4 border-t pb-safe"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            data-testid="word-bank-done-btn"
            onClick={onClose}
            className="w-full min-h-[60px] rounded-2xl font-black text-base tb-btn-3d tb-btn-emerald cursor-pointer"
          >
            {isArabic ? 'تمام ✓' : 'Done ✓'}
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalNode, document.body);
  }
  return modalNode;
};
