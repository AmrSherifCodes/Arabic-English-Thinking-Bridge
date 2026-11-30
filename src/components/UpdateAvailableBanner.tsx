// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { Download, CheckCircle, X } from 'lucide-react';
import {
  applyAppUpdate,
  checkForAppUpdate,
  dismissUpdateVersion,
  NativeAppUpdater,
  type RemoteVersionManifest,
} from '../utils/appUpdater';
import { Capacitor } from '@capacitor/core';

export interface UpdateAvailableBannerProps {
  isArabic?: boolean;
}

/**
 * Calm, non-intrusive update banner & toast.
 * Replaces blocking popups with silent, once-per-open Wi-Fi-only checks.
 */
export const UpdateAvailableBanner: React.FC<UpdateAvailableBannerProps> = ({
  isArabic = true,
}) => {
  const [manifest, setManifest] = useState<RemoteVersionManifest | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showUpToDateToast, setShowUpToDateToast] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const runSilentCheck = async () => {
      if (typeof window === 'undefined') return;

      // 1. Run only once per open session
      if (window.sessionStorage.getItem('tb_update_checked')) {
        return;
      }
      window.sessionStorage.setItem('tb_update_checked', '1');

      // 2. Wi-Fi Check
      let isWifi = false;
      const navConn = (navigator as any).connection;
      if (navConn && navConn.type === 'wifi') {
        isWifi = true;
      } else if (Capacitor.isNativePlatform()) {
        try {
          const res = await NativeAppUpdater.isOnWifi();
          isWifi = res.isWifi;
        } catch {
          // fallback
        }
      } else {
        // Assume non-native web is fine to check
        isWifi = true;
      }

      if (!isWifi) return;

      // 3. Do check
      const res = await checkForAppUpdate({ force: true });
      if (cancelled) return;

      if (res.available && res.manifest) {
        setManifest(res.manifest);
      } else if (res.reason === 'up_to_date') {
        // Show up-to-date toast only once per day
        const todayISO = new Date().toISOString().split('T')[0];
        const lastToast = window.localStorage.getItem('tb_uptodate_toast_date');
        if (lastToast !== todayISO) {
          window.localStorage.setItem('tb_uptodate_toast_date', todayISO);
          setShowUpToDateToast(true);
          window.setTimeout(() => {
            if (!cancelled) setShowUpToDateToast(false);
          }, 2000);
        }
      }
    };

    const timer = window.setTimeout(() => {
      void runSilentCheck();
    }, 1800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const handleDismiss = () => {
    if (manifest) {
      dismissUpdateVersion(manifest.versionCode);
    }
    setManifest(null);
  };

  const handleUpdateNow = async () => {
    if (updating || !manifest) return;
    setUpdating(true);
    try {
      await applyAppUpdate(manifest);
    } finally {
      setUpdating(false);
    }
  };

  // Render tiny up-to-date toast
  if (showUpToDateToast && !manifest) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[250] px-4 py-2 bg-[#131C31]/95 backdrop-blur-md border border-emerald-500/30 text-emerald-300 rounded-full shadow-2xl flex items-center justify-center gap-2 text-xs font-bold pointer-events-none transition-all duration-300 ease-out"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <CheckCircle size={14} />
        <span>{isArabic ? 'محدث لآخر إصدار' : 'Up to date'}</span>
      </div>
    );
  }

  // Render small dismissible bottom pill if update available
  if (manifest) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 w-max max-w-[90vw] z-[250] px-3 py-1.5 bg-[#131C31]/95 backdrop-blur-md border border-emerald-500/40 rounded-full shadow-2xl flex items-center justify-between gap-4 text-sm transition-all duration-300"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <span className="text-emerald-50 font-bold whitespace-nowrap leading-none pt-0.5">
          {isArabic ? 'تحديث جديد متاح' : 'Update available'}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={updating}
            onClick={() => void handleUpdateNow()}
            className="h-8 px-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition disabled:opacity-60"
          >
            <Download size={12} />
            <span>{updating ? (isArabic ? 'جاري...' : '...') : (isArabic ? 'تحديث' : 'Update')}</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={isArabic ? 'إغلاق' : 'Dismiss'}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 active:scale-95 transition"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
