// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { haptics } from './haptics';

export type AchievementCardKind = 'name-forge' | 'level-up' | 'daily-wisdom' | 'bridge-builder';

export interface AchievementCardPayload {
  kind: AchievementCardKind;
  titleAr: string;
  titleEn: string;
  headline: string;
  subtitle?: string;
  badgeText?: string;
  footerNote?: string;
  isArabic?: boolean;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const ACCENT_BY_KIND: Record<AchievementCardKind, { primary: string; pillBg: string; labelAr: string; labelEn: string }> = {
  'name-forge': {
    primary: '#B45309',
    pillBg: '#FEF3C7',
    labelAr: 'مصنع الاسم · جسر التفكير',
    labelEn: 'Name Forge · Thinking Bridge',
  },
  'level-up': {
    primary: '#0F766E',
    pillBg: '#CCFBF1',
    labelAr: 'إنجاز مستوى جديد · جسر التفكير',
    labelEn: 'Level Milestone · Thinking Bridge',
  },
  'daily-wisdom': {
    primary: '#166534',
    pillBg: '#DCFCE7',
    labelAr: 'آية وحكمة اليوم · اقرأ — جسر التفكير',
    labelEn: 'Daily Wisdom · Thinking Bridge',
  },
  'bridge-builder': {
    primary: '#1D4ED8',
    pillBg: '#DBEAFE',
    labelAr: 'جسر الجملة · جسر التفكير',
    labelEn: 'Bridge Builder · Thinking Bridge',
  },
};

/**
 * Generates a crisp 1080x1080 warm-parchment SVG achievement card.
 */
export function buildAchievementCardSvg(payload: AchievementCardPayload): string {
  const palette = ACCENT_BY_KIND[payload.kind];
  const isArabic = payload.isArabic ?? true;
  const headerLabel = escapeXml(isArabic ? palette.labelAr : palette.labelEn);
  const title = escapeXml(isArabic ? payload.titleAr : payload.titleEn);
  const headline = escapeXml(payload.headline.slice(0, 64));
  const subtitle = escapeXml((payload.subtitle ?? '').slice(0, 110));
  const badge = escapeXml((payload.badgeText ?? (isArabic ? '100% مجاني وأوفلاين' : '100% Free & Offline')).slice(0, 44));
  const footer = escapeXml(payload.footerNote ?? 'tb-eg.vercel.app · اقرأ — جسر التفكير');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="parchment" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDF8EE"/>
      <stop offset="100%" stop-color="#F3E7CE"/>
    </linearGradient>
    <linearGradient id="borderGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.primary}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#C89B3C" stop-opacity="0.7"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1080" fill="url(#parchment)"/>
  <rect x="44" y="44" width="992" height="992" rx="44" fill="none" stroke="url(#borderGrad)" stroke-width="6"/>
  <rect x="64" y="64" width="952" height="952" rx="34" fill="none" stroke="#C89B3C" stroke-opacity="0.28" stroke-width="2"/>

  <rect x="240" y="128" width="600" height="68" rx="34" fill="${palette.pillBg}" stroke="${palette.primary}" stroke-opacity="0.35" stroke-width="2"/>
  <text x="540" y="172" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="30" font-weight="700" fill="${palette.primary}">${headerLabel}</text>

  <text x="540" y="320" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="44" font-weight="700" fill="#475569">${title}</text>

  <rect x="110" y="388" width="860" height="280" rx="36" fill="#FFFFFF" fill-opacity="0.88" stroke="#E2D3B3" stroke-width="3"/>
  <text x="540" y="520" text-anchor="middle" font-family="Amiri, IBM Plex Sans Arabic, Georgia, serif" font-size="68" font-weight="700" fill="#0F172A">${headline}</text>
  <text x="540" y="608" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="32" font-weight="600" fill="#475569">${subtitle}</text>

  <rect x="270" y="730" width="540" height="74" rx="37" fill="${palette.primary}"/>
  <text x="540" y="778" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${badge}</text>

  <line x1="220" y1="888" x2="860" y2="888" stroke="#D6C39A" stroke-width="2"/>
  <text x="540" y="948" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="28" font-weight="600" fill="#64748B">${footer}</text>
</svg>`;
}

async function svgToPngBase64(svgMarkup: string): Promise<string | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  try {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#FDF8EE';
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.drawImage(img, 0, 0, 1080, 1080);
      const dataUrl = canvas.toDataURL('image/png');
      return dataUrl.split(',')[1] ?? null;
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

export async function shareAchievementCard(
  payload: AchievementCardPayload
): Promise<'shared' | 'downloaded' | 'copied' | 'failed'> {
  haptics.tap();
  const isArabic = payload.isArabic ?? true;
  const shareText = isArabic
    ? `${payload.titleAr}: ${payload.headline}${payload.subtitle ? ` — ${payload.subtitle}` : ''}\nاقرأ — جسر التفكير (مجاني وأوفلاين): https://tb-eg.vercel.app`
    : `${payload.titleEn}: ${payload.headline}${payload.subtitle ? ` — ${payload.subtitle}` : ''}\nThinking Bridge (Free & Offline): https://tb-eg.vercel.app`;

  const svgMarkup = buildAchievementCardSvg(payload);
  const pngBase64 = await svgToPngBase64(svgMarkup);
  const fileName = `thinking-bridge-${payload.kind}-${Date.now()}.png`;

  // 1. Native Android / iOS Capacitor Share Sheet (with cached PNG image file when available)
  if (Capacitor.isNativePlatform()) {
    try {
      let fileUri: string | undefined;
      if (pngBase64) {
        const written = await Filesystem.writeFile({
          path: fileName,
          data: pngBase64,
          directory: Directory.Cache,
        });
        fileUri = written.uri;
      }
      await Share.share({
        title: isArabic ? payload.titleAr : payload.titleEn,
        text: shareText,
        url: 'https://tb-eg.vercel.app',
        files: fileUri ? [fileUri] : undefined,
        dialogTitle: isArabic ? 'مشاركة إنجازك' : 'Share Your Achievement',
      });
      haptics.success();
      return 'shared';
    } catch {
      // User cancelled or share sheet unavailable
      return 'failed';
    }
  }

  // 2. Web Share API (with PNG file if supported, else text)
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (pngBase64 && typeof navigator.canShare === 'function') {
        const bytes = Uint8Array.from(atob(pngBase64), (c) => c.charCodeAt(0));
        const file = new File([bytes], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: isArabic ? payload.titleAr : payload.titleEn,
            text: shareText,
            files: [file],
          });
          haptics.success();
          return 'shared';
        }
      }
      await navigator.share({
        title: isArabic ? payload.titleAr : payload.titleEn,
        text: shareText,
        url: 'https://tb-eg.vercel.app',
      });
      haptics.success();
      return 'shared';
    } catch {
      // Fall through to PNG download
    }
  }

  // 3. Desktop/Web fallback: download crisp PNG parchment card
  if (pngBase64 && typeof document !== 'undefined') {
    try {
      const a = document.createElement('a');
      a.href = `data:image/png;base64,${pngBase64}`;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      haptics.success();
      return 'downloaded';
    } catch {
      // Fall through to clipboard
    }
  }

  // 4. Last-resort clipboard copy
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText);
      haptics.success();
      return 'copied';
    }
  } catch {
    // Ignore clipboard error
  }
  return 'failed';
}
