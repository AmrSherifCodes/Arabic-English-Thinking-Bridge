// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState } from 'react';
import { usePwaInstall } from '../hooks/usePWAInstall';
import { Download, Share, X, PlusSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { haptics } from '../utils/haptics';

const PWA_BANNER_DISMISS_KEY = 'tb.pwaBannerDismissedAt.v1';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

function isDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(PWA_BANNER_DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export interface PwaInstallBannerProps {
  inline?: boolean;
  isArabic?: boolean;
  onInstalled?: () => void;
}

export function PwaInstallBanner({
  inline = true,
  isArabic: propIsArabic,
  onInstalled,
}: PwaInstallBannerProps) {
  const { isInstallable, triggerInstall, showIosHint, isStandalone, dismissInstallPill } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => isDismissedRecently());
  const { t, i18n } = useTranslation();
  const isArabic = propIsArabic ?? (i18n.language?.startsWith('ar') ?? true);

  if (isStandalone || dismissed || (!isInstallable && !showIosHint)) {
    return null;
  }

  const handleDismiss = () => {
    haptics.tap();
    setDismissed(true);
    dismissInstallPill();
    try {
      localStorage.setItem(PWA_BANNER_DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleInstall = async () => {
    haptics.tap();
    const accepted = await triggerInstall();
    if (accepted) {
      haptics.success();
      onInstalled?.();
    }
  };

  return (
    <section
      data-testid="settings-pwa-install-banner"
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={isArabic ? 'تثبيت التطبيق على جهازك' : 'Install App'}
      className={
        inline
          ? 'w-full p-4 rounded-2xl border space-y-3'
          : 'fixed left-4 right-4 z-50 max-w-md mx-auto p-4 rounded-2xl border shadow-2xl backdrop-blur-md space-y-3'
      }
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--accent)',
        color: 'var(--ink)',
        ...(inline ? {} : { bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))' }),
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Download size={18} />
        </div>
        <div className="min-w-0 flex-1 space-y-0.5 text-start">
          <h4 className="text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'ثبّت التطبيق على جهازك' : t('pwa.install', 'Install App')}
          </h4>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {showIosHint
              ? isArabic
                ? 'أضف التطبيق للشاشة الرئيسية ليعمل بدون إنترنت ويحفظ تقدمك ومصحفك بأمان.'
                : 'Add to Home Screen so the app works offline and keeps your progress safe.'
              : isArabic
                ? 'يعمل بدون إنترنت مع وصول فوري من الشاشة الرئيسية.'
                : t('pwa.hint', 'Works offline with instant access from your Home Screen.')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition active:scale-95"
          style={{ color: 'var(--ink-muted)', backgroundColor: 'var(--surface-2)' }}
          aria-label={isArabic ? 'إخفاء' : t('nav.close', 'Close')}
        >
          <X size={16} />
        </button>
      </div>

      {!showIosHint && isInstallable && (
        <div className="pt-2 border-t flex justify-end" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => void handleInstall()}
            className="min-h-[48px] px-4 py-2 rounded-xl font-black text-xs inline-flex items-center gap-1.5 cursor-pointer border-b-[3px] active:translate-y-[2px] active:border-b-0 transition-transform duration-75"
            style={{
              backgroundColor: 'var(--accent)',
              borderBottomColor: 'var(--accent-lip)',
              color: 'var(--accent-ink)',
            }}
          >
            <Download size={14} />
            <span>{isArabic ? 'تثبيت الآن' : t('pwa.installNow', 'Install Now')}</span>
          </button>
        </div>
      )}

      {showIosHint && (
        <div
          className="pt-2 border-t flex items-center gap-2 text-xs font-bold"
          style={{ borderColor: 'var(--border)', color: 'var(--accent)' }}
        >
          <Share size={14} />
          <span>{t('pwa.shareTitle')} ➔ </span>
          <PlusSquare size={14} />
          <span>{t('pwa.addToHome')}</span>
        </div>
      )}
    </section>
  );
}
