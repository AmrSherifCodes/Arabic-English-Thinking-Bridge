// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { AlertTriangle, BookmarkCheck, Heart, Package } from 'lucide-react';
import type { StoryToastItem } from '../types';

export interface AtmosphericToastsProps {
  toasts: StoryToastItem[];
  isArabic: boolean;
}

const VARIANT_STYLES: Record<StoryToastItem['variant'], string> = {
  memory: 'bg-[#101722]/95 border-amber-400/55 text-amber-100 shadow-amber-950/50',
  danger: 'bg-[#1F0D13]/95 border-rose-500/60 text-rose-100 shadow-rose-950/60',
  alert: 'bg-[#111927]/95 border-emerald-400/45 text-emerald-100 shadow-emerald-950/50',
  supply: 'bg-[#131A26]/95 border-sky-400/45 text-sky-100 shadow-sky-950/50',
  trust: 'bg-[#111C24]/95 border-emerald-400/50 text-emerald-100 shadow-emerald-950/50',
};

export const AtmosphericToasts: React.FC<AtmosphericToastsProps> = ({
  toasts,
  isArabic,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      data-testid="zombie-toast-stack"
      aria-live="polite"
      className="fixed top-[calc(8.35rem+env(safe-area-inset-top,0px))] left-3 z-50 flex flex-col gap-1.5 max-w-[min(82vw,300px)] pointer-events-none"
    >
      {toasts.slice(0, 2).map((toast) => {
        const Icon =
          toast.variant === 'memory'
            ? BookmarkCheck
            : toast.variant === 'danger' || toast.variant === 'alert'
              ? AlertTriangle
              : toast.variant === 'trust'
                ? Heart
                : Package;

        return (
          <div
            key={toast.id}
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`px-3 py-2 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2 text-[11px] font-black leading-snug ${VARIANT_STYLES[toast.variant]}`}
          >
            <Icon size={15} className="shrink-0 opacity-90" />
            <div className="min-w-0">
              <span className="block">{isArabic ? toast.textAr : toast.textEn}</span>
              {isArabic && toast.variant === 'memory' && (
                <span dir="ltr" className="block text-[10px] font-bold text-amber-300/80 mt-0.5">
                  {toast.textEn}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
