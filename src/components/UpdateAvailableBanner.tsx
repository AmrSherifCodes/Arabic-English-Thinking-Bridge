// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, Sparkles, X } from 'lucide-react';
import {
  applyAppUpdate,
  checkForAppUpdate,
  dismissUpdateVersion,
  type RemoteVersionManifest,
} from '../utils/appUpdater';
import { DISTRIBUTION_CHANNEL } from '../utils/distribution';

export interface UpdateAvailableBannerProps {
  isArabic?: boolean;
  suppressed?: boolean;
  manifestOverride?: RemoteVersionManifest | null;
}

/**
 * Calm, non-intrusive Arabic-first update banner.
 * Checks tb-eg.vercel.app/version.json once every 6 hours silently on launch
 * for native Capacitor direct APK builds only.
 */
export const UpdateAvailableBanner: React.FC<UpdateAvailableBannerProps> = ({
  isArabic = true,
  suppressed = false,
  manifestOverride,
}) => {
  const isNativeDirectApk =
    DISTRIBUTION_CHANNEL === 'direct' &&
    Capacitor.isNativePlatform() &&
    Capacitor.getPlatform() === 'android';

  const [manifest, setManifest] = useState<RemoteVersionManifest | null>(
    manifestOverride ?? null
  );
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isNativeDirectApk) return;

    if (manifestOverride !== undefined) {
      setManifest(manifestOverride);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void checkForAppUpdate().then((res) => {
        if (!cancelled && res.available && res.manifest) {
          setManifest(res.manifest);
        }
      });
    }, 1800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isNativeDirectApk, manifestOverride]);

  if (!isNativeDirectApk || suppressed || !manifest) {
    return null;
  }

  const handleDismiss = () => {
    dismissUpdateVersion(manifest.versionCode);
    setManifest(null);
  };

  const handleUpdateNow = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      await applyAppUpdate(manifest);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="update-available-banner"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed bottom-20 sm:bottom-5 inset-x-3 sm:inset-x-auto sm:end-5 sm:max-w-md z-[215] rounded-2xl border border-emerald-400/35 bg-[#131C31]/95 backdrop-blur-md p-3.5 shadow-2xl text-[#F8FAFC]"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles size={19} />
        </div>

        <div className="min-w-0 flex-1 text-start space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-black text-[#F8FAFC] leading-snug">
              {isArabic
                ? `تحديث جديد متاح — الإصدار ${manifest.version}`
                : `New update available — v${manifest.version}`}
            </p>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={isArabic ? 'لاحقاً' : 'Later'}
              className="w-7 h-7 rounded-lg bg-[#1B2742] text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          {(manifest.notesAr || manifest.notesEn) && (
            <p className="text-xs text-[#CBD5E1] leading-relaxed line-clamp-2">
              {isArabic ? manifest.notesAr || manifest.notesEn : manifest.notesEn || manifest.notesAr}
            </p>
          )}

          <div className="pt-1.5 flex items-center gap-2">
            <button
              type="button"
              data-testid="update-now-btn"
              disabled={updating}
              onClick={() => void handleUpdateNow()}
              className="min-h-[40px] px-4 rounded-xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
            >
              <Download size={15} />
              <span>
                {updating
                  ? isArabic
                    ? 'جاري التحميل...'
                    : 'Updating...'
                  : isArabic
                    ? 'حدّث الآن'
                    : 'Update Now'}
              </span>
            </button>

            <button
              type="button"
              data-testid="update-later-btn"
              onClick={handleDismiss}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#1B2742] hover:bg-[#233254] border border-slate-500/30 text-[#CBD5E1] font-bold text-xs sm:text-sm cursor-pointer active:scale-[0.98] transition"
            >
              {isArabic ? 'لاحقاً' : 'Later'}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
