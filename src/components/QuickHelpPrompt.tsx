// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { haptics } from '../utils/haptics';

export const HELP_PROMPT_DISMISSED_KEY = 'tb.helpPromptDismissed.v1';
export const HELP_PROMPT_COOLDOWN_KEY = 'tb.helpPromptCooldownUntil.v1';
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

export interface QuickHelpPromptProps {
  enabled: boolean;
  isArabic?: boolean;
  onAccept: () => void;
}

function canShowPromptNow(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(HELP_PROMPT_DISMISSED_KEY) === 'true') {
      return false;
    }
    const cooldownRaw = window.localStorage.getItem(HELP_PROMPT_COOLDOWN_KEY);
    if (cooldownRaw) {
      const until = Number(cooldownRaw);
      if (Number.isFinite(until) && Date.now() < until) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Single, quiet, one-time help prompt.
 * - "أيوه" -> opens the Arabic User Manual ("دليل الاستخدام") and permanently dismisses.
 * - "لا، شكراً" -> persists permanent dismissal in localStorage (never shows again).
 * - Close (X) -> defers with a 10-minute cooldown.
 * Never re-triggers on route changes.
 */
export const QuickHelpPrompt: React.FC<QuickHelpPromptProps> = ({
  enabled,
  isArabic = true,
  onAccept,
}) => {
  const [visible, setVisible] = useState(false);
  const [firedThisSession, setFiredThisSession] = useState(false);

  useEffect(() => {
    if (!enabled || firedThisSession) return;
    if (!canShowPromptNow()) {
      setFiredThisSession(true);
      return;
    }
    const timer = window.setTimeout(() => {
      if (canShowPromptNow()) {
        setVisible(true);
      }
      setFiredThisSession(true);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [enabled, firedThisSession]);

  if (!visible) return null;

  const handleDismissForever = () => {
    haptics.tap();
    try {
      window.localStorage.setItem(HELP_PROMPT_DISMISSED_KEY, 'true');
      window.localStorage.removeItem(HELP_PROMPT_COOLDOWN_KEY);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  const handleDefer = () => {
    haptics.tap();
    try {
      window.localStorage.setItem(HELP_PROMPT_COOLDOWN_KEY, String(Date.now() + COOLDOWN_MS));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  const handleAccept = () => {
    haptics.tap();
    try {
      window.localStorage.setItem(HELP_PROMPT_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
    onAccept();
  };

  return (
    <aside
      data-testid="quick-help-prompt"
      role="status"
      aria-live="polite"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-auto sm:end-5 z-[55] max-w-xs mx-auto sm:mx-0"
    >
      <div
        className="rounded-2xl border p-3.5 shadow-lg space-y-2.5"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
            <p className="text-xs sm:text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'محتاج مساعدة سريعة؟' : 'Need a quick guide?'}
            </p>
          </div>
          <button
            type="button"
            data-testid="quick-help-defer"
            onClick={handleDefer}
            aria-label={isArabic ? 'تأجيل ١٠ دقائق' : 'Remind me later'}
            className="min-h-[32px] min-w-[32px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="quick-help-yes"
            onClick={handleAccept}
            className="flex-1 min-h-[40px] px-3 rounded-xl text-xs font-black cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {isArabic ? 'أيوه' : 'Yes'}
          </button>
          <button
            type="button"
            data-testid="quick-help-no"
            onClick={handleDismissForever}
            className="flex-1 min-h-[40px] px-3 rounded-xl text-xs font-bold border cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? 'لا، شكراً' : 'No, thanks'}
          </button>
        </div>
      </div>
    </aside>
  );
};
