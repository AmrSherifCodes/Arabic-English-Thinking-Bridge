// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, RotateCcw, Volume2, X } from 'lucide-react';
import { getDueMistakeTraps, resolveMistake, type MistakeItem } from '../../../lib/mistakeBank';
import { playCorrectChime, playWrongThud } from '../../../lib/uiSound';
import { normalizeRecallText } from '../engine/cognitiveEngine';
import { haptics } from '../../../utils/haptics';
import { speakWithEngine } from '../../../utils/speechEngine';
import { unlockAudio } from '../../../utils/audio';

export interface MistakeBankDrillModalProps {
  items: MistakeItem[];
  isArabic: boolean;
  onClose: () => void;
  onResolved: (remaining: MistakeItem[]) => void;
}

export function MistakeBankDrillModal({
  items,
  isArabic,
  onClose,
  onResolved,
}: MistakeBankDrillModalProps) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const current = items[0];

  if (!current) {
    return null;
  }

  const handleHear = () => {
    haptics.tap();
    try {
      unlockAudio();
      void speakWithEngine({ text: current.targetAnswer, lang: current.lang, rate: 0.9 });
    } catch {
      // Ignore audio errors
    }
  };

  const handleCheck = () => {
    const cleanUser = normalizeRecallText(input);
    const cleanTarget = normalizeRecallText(current.targetAnswer);
    if (!cleanUser) return;

    if (cleanUser === cleanTarget) {
      haptics.success();
      playCorrectChime();
      setStatus('correct');
      window.setTimeout(() => {
        resolveMistake(current.id);
        const remaining = getDueMistakeTraps(current.lang);
        onResolved(remaining);
        setInput('');
        setStatus('idle');
        if (remaining.length === 0) {
          onClose();
        }
      }, 650);
    } else {
      haptics.gentleNudge();
      playWrongThud();
      setStatus('wrong');
    }
  };

  const modalContent = (
    <div
      data-testid="mistake-bank-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[230] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(20, 18, 16, 0.72)', isolation: 'isolate' }}
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'مراجعة أخطائك' : 'Review Mistakes'}
    >
      <div
        className="w-full max-w-md rounded-3xl border-2 p-5 space-y-4 shadow-xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <RotateCcw size={17} style={{ color: 'var(--accent)' }} className="shrink-0" />
            <h2 className="text-base font-black truncate">
              {isArabic ? `مراجعة أخطائك (${items.length})` : `Review Mistakes (${items.length})`}
            </h2>
          </div>
          <button
            type="button"
            data-testid="mistake-modal-close"
            onClick={() => {
              haptics.tap();
              onClose();
            }}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="rounded-2xl border p-3.5 space-y-2" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-black leading-snug flex-1">
              {isArabic ? current.promptAr : current.promptEn}
            </p>
            <button
              type="button"
              onClick={handleHear}
              aria-label={isArabic ? 'اسمع الإجابة' : 'Hear answer'}
              className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Volume2 size={16} />
            </button>
          </div>
          {(current.hintAr || current.hintEn) && (
            <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? current.hintAr : current.hintEn}
            </p>
          )}
        </div>

        <input
          type="text"
          dir="ltr"
          data-testid="mistake-drill-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCheck();
            }
          }}
          placeholder={isArabic ? 'اكتب الجملة الصحيحة هنا...' : 'Type the correct sentence...'}
          className="w-full min-h-[52px] px-4 rounded-2xl border-2 text-base font-bold outline-none"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor:
              status === 'correct' ? 'var(--fever)' : status === 'wrong' ? 'var(--danger)' : 'var(--border)',
            color: 'var(--ink)',
          }}
        />

        {status === 'wrong' && (
          <div
            className="rounded-2xl border p-3 text-xs font-bold space-y-1"
            style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)' }}
          >
            <span className="block font-black" style={{ color: 'var(--danger)' }}>
              {isArabic ? 'الإجابة الصحيحة:' : 'Correct answer:'}
            </span>
            <span dir="ltr" className="block text-sm font-black" style={{ color: 'var(--ink)' }}>
              {current.targetAnswer}
            </span>
          </div>
        )}

        {status === 'correct' && (
          <div
            className="rounded-2xl border p-3 text-xs font-black flex items-center gap-2"
            style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
          >
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{isArabic ? 'عاش! تم مسح الخطأ من البنك.' : 'Nailed it! Cleared from mistakes.'}</span>
          </div>
        )}

        <button
          type="button"
          data-testid="mistake-drill-check-btn"
          disabled={!input.trim() || status === 'correct'}
          onClick={handleCheck}
          className="w-full min-h-[52px] rounded-2xl border-b-4 active:translate-y-[3px] transition-transform duration-150 font-black text-sm cursor-pointer disabled:opacity-45"
          style={{
            backgroundColor: 'var(--accent)',
            borderBottomColor: 'var(--accent-lip)',
            color: 'var(--accent-ink)',
          }}
        >
          {isArabic ? 'تحقق' : 'Check'}
        </button>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
