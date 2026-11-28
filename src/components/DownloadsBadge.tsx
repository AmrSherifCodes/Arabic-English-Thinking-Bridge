// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

const PRODUCTION_STATS_URL = 'https://tb-eg.vercel.app/api/stats';

let cachedTotalDownloads: number | null | undefined = undefined;
let inFlightRequest: Promise<number | null> | null = null;

function getStatsEndpoint(): string {
  if (Capacitor.isNativePlatform()) {
    return PRODUCTION_STATS_URL;
  }
  return '/api/stats';
}

export async function fetchTotalDownloads(): Promise<number | null> {
  if (cachedTotalDownloads !== undefined) {
    return cachedTotalDownloads;
  }
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return null;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }
  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = fetch(getStatsEndpoint(), {
    method: 'GET',
    credentials: 'omit',
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json().catch(() => null)) as { totalDownloads?: unknown } | null;
      const count = typeof data?.totalDownloads === 'number' ? data.totalDownloads : null;
      if (count !== null && Number.isFinite(count) && count > 0) {
        const normalized = Math.floor(count);
        cachedTotalDownloads = normalized;
        return normalized;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inFlightRequest = null;
    });

  return inFlightRequest;
}

export function useTotalDownloads(): number | null {
  const [totalDownloads, setTotalDownloads] = useState<number | null>(() =>
    typeof cachedTotalDownloads === 'number' && cachedTotalDownloads > 0
      ? cachedTotalDownloads
      : null
  );

  useEffect(() => {
    let active = true;
    void fetchTotalDownloads().then((count) => {
      if (active && typeof count === 'number' && count > 0) {
        setTotalDownloads(count);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return totalDownloads;
}

export interface DownloadsBadgeProps {
  isArabic: boolean;
  variant?: 'pill' | 'subtle';
  className?: string;
}

export const DownloadsBadge: React.FC<DownloadsBadgeProps> = ({
  isArabic,
  variant = 'pill',
  className = '',
}) => {
  const totalDownloads = useTotalDownloads();

  if (totalDownloads === null || totalDownloads <= 0) {
    return null;
  }

  const label = isArabic
    ? `⬇️ ${totalDownloads.toLocaleString('ar-EG')} تحميل للتطبيق`
    : `⬇️ ${totalDownloads.toLocaleString('en-US')} Downloads`;

  if (variant === 'subtle') {
    return (
      <span
        data-testid="downloads-badge"
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/70 border border-cyan-400/30 text-cyan-200/90 text-[11px] font-bold tracking-tight ${className}`.trim()}
      >
        {label}
      </span>
    );
  }

  return (
    <div
      data-testid="downloads-badge"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#22D3EE]/12 border border-[#22D3EE]/35 text-[#67E8F9] text-xs font-black ${className}`.trim()}
    >
      <span>{label}</span>
    </div>
  );
};
