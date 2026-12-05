// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { IS_PLAY_STORE_BUILD } from '../utils/distribution';
import { isChildProfile } from '../utils/ageProfile';

interface GateQuestion {
  prompt: string;
  answer: number;
  choices: number[];
}

const PARENT_GATE_BANK: readonly GateQuestion[] = [
  { prompt: '6 × 7 = ?', answer: 42, choices: [36, 42, 48] },
  { prompt: '8 × 4 = ?', answer: 32, choices: [28, 32, 36] },
  { prompt: '9 × 3 = ?', answer: 27, choices: [24, 27, 30] },
  { prompt: '7 × 5 = ?', answer: 35, choices: [30, 35, 40] },
  { prompt: '8 × 6 = ?', answer: 48, choices: [42, 48, 54] },
  { prompt: '9 × 4 = ?', answer: 36, choices: [32, 36, 40] },
];

function pickGateQuestion(excludeIndex?: number): { index: number; question: GateQuestion } {
  const candidates = PARENT_GATE_BANK.map((_, i) => i).filter((i) => i !== excludeIndex);
  const index = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
  return { index, question: PARENT_GATE_BANK[index] };
}

export interface ParentGateLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  isArabic?: boolean;
  /** Hide completely in Google Play Store builds (`VITE_PLAY_STORE=true`). Defaults to true. */
  hideInPlayStore?: boolean;
}

/**
 * Policy-safe outbound link:
 * - Hidden completely when `IS_PLAY_STORE_BUILD` is true.
 * - Direct / normal link for youth & adult profiles on Web PWA and Direct APK.
 * - Gated behind a 1-tap parent multiplication check when Child/KG mode is active.
 */
export const ParentGateLink: React.FC<ParentGateLinkProps> = ({
  href,
  target = '_blank',
  rel = 'noopener noreferrer',
  onClick,
  isArabic = true,
  hideInPlayStore = true,
  children,
  ...rest
}) => {
  const [gateOpen, setGateOpen] = useState(false);
  const [gateState, setGateState] = useState(() => pickGateQuestion());
  const [wrongAttempt, setWrongAttempt] = useState(false);

  if (hideInPlayStore && IS_PLAY_STORE_BUILD) {
    return null;
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isChildProfile()) {
      e.preventDefault();
      setWrongAttempt(false);
      setGateState(pickGateQuestion());
      setGateOpen(true);
      return;
    }
    onClick?.(e);
  };

  const handleChoice = (choice: number) => {
    if (choice === gateState.question.answer) {
      setGateOpen(false);
      setWrongAttempt(false);
      if (href && typeof window !== 'undefined') {
        const opened = window.open(href, target, 'noopener,noreferrer');
        try {
          if (opened) opened.opener = null;
        } catch {
          // Ignore cross-origin opener restrictions
        }
      }
      return;
    }
    setWrongAttempt(true);
    setGateState((prev) => pickGateQuestion(prev.index));
  };

  return (
    <>
      <a href={href} target={target} rel={rel} onClick={handleClick} {...rest}>
        {children}
      </a>

      {gateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-gate-title"
          data-testid="parent-gate-modal"
          dir={isArabic ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setGateOpen(false);
          }}
          className="fixed inset-0 z-[260] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-emerald-500/35 bg-[#0F172A] text-[#F8FAFC] p-5 shadow-2xl space-y-4 text-start">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-300 font-black text-sm">
                <ShieldCheck size={20} />
                <h3 id="parent-gate-title">
                  {isArabic ? 'بوابة ولي الأمر' : 'Parent Check'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGateOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-800/80 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isArabic
                ? 'هذا الرابط يفتح موقعاً خارجياً. اسأل ولي الأمر للإجابة أولاً:'
                : 'This link opens an external website. Ask a parent to solve this first:'}
            </p>

            <div
              dir="ltr"
              className="rounded-2xl bg-slate-900/90 border border-slate-700/70 py-3 text-center text-xl font-black tracking-wide text-amber-300"
            >
              {gateState.question.prompt}
            </div>

            {wrongAttempt && (
              <p className="text-xs font-bold text-rose-300 text-center">
                {isArabic ? 'إجابة غير صحيحة — جرّب السؤال الجديد' : 'Not quite — try the new question'}
              </p>
            )}

            <div dir="ltr" className="grid grid-cols-3 gap-2">
              {gateState.question.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleChoice(choice)}
                  className="min-h-[48px] rounded-2xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-white font-black text-base cursor-pointer active:scale-95 transition"
                >
                  {choice}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setGateOpen(false)}
              className="w-full min-h-[48px] rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-200 font-bold text-xs sm:text-sm cursor-pointer"
            >
              {isArabic ? 'إلغاء والبقاء في التطبيق' : 'Cancel & Stay in App'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
