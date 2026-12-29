// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { haptics } from './haptics';
import { ACADEMIC_TITLES, loadStoreState } from '../features/gamification/storeCatalog';

function getEquippedTitleBadgeText(isArabic: boolean): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const store = loadStoreState();
    const titleDef = ACADEMIC_TITLES.find((t) => t.id === store.equippedTitle);
    if (!titleDef) return null;
    return `${titleDef.badge} ${isArabic ? titleDef.nameAr : titleDef.nameEn}`;
  } catch {
    return null;
  }
}

export type AchievementCardKind =
  | 'name-forge'
  | 'level-up'
  | 'band-mastery'
  | 'streak-milestone'
  | 'daily-wisdom'
  | 'bridge-builder';

export interface AchievementStatPill {
  label: string;
  value: string;
}

export interface AchievementCardPayload {
  kind: AchievementCardKind;
  titleAr: string;
  titleEn: string;
  headline: string;
  subtitle?: string;
  badgeText?: string;
  footerNote?: string;
  isArabic?: boolean;
  /** Optional 0..3 star arc rendered on level-up / band-mastery cards */
  stars?: number;
  /** Optional up to 3 compact stat tiles (e.g. Level, Band, Streak) */
  stats?: readonly AchievementStatPill[];
  /** Optional custom accent override (e.g. CEFR band hex color) */
  accentHex?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const ACCENT_BY_KIND: Record<
  AchievementCardKind,
  { primary: string; secondary: string; pillBg: string; labelAr: string; labelEn: string }
> = {
  'name-forge': {
    primary: '#A33D16',
    secondary: '#9A4407',
    pillBg: '#FEF3C7',
    labelAr: 'مصنع الاسم · جسر التفكير',
    labelEn: 'Name Forge · Thinking Bridge',
  },
  'level-up': {
    primary: '#0F6A43',
    secondary: '#9A4407',
    pillBg: '#ECF8F1',
    labelAr: 'إنجاز مستوى جديد · اقرأ — جسر التفكير',
    labelEn: 'Level Milestone · Thinking Bridge',
  },
  'band-mastery': {
    primary: '#3743A6',
    secondary: '#9A4407',
    pillBg: '#EFF2FC',
    labelAr: 'تقدّم المسار اللغوي · اقرأ — جسر التفكير',
    labelEn: 'Language Journey · Thinking Bridge',
  },
  'streak-milestone': {
    primary: '#9A4407',
    secondary: '#A33D16',
    pillBg: '#FCF3E8',
    labelAr: 'سلسلة التعلّم اليومي · جسر التفكير',
    labelEn: 'Daily Streak · Thinking Bridge',
  },
  'daily-wisdom': {
    primary: '#235D3F',
    secondary: '#9A4407',
    pillBg: '#ECF8F1',
    labelAr: 'آية وحكمة اليوم · اقرأ — جسر التفكير',
    labelEn: 'Daily Wisdom · Thinking Bridge',
  },
  'bridge-builder': {
    primary: '#0B5D8C',
    secondary: '#235D3F',
    pillBg: '#EDF6FC',
    labelAr: 'جسر الجملة · جسر التفكير',
    labelEn: 'Bridge Builder · Thinking Bridge',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Pure native HTML5 Canvas 2D renderer (1080×1080) — 100% offline, zero external
 * network/SVG-taint dependencies so it exports reliably on Android WebView & Web.
 */
export function renderAchievementCardCanvas(
  payload: AchievementCardPayload
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const palette = ACCENT_BY_KIND[payload.kind];
  const primary = payload.accentHex || palette.primary;
  const isArabic = payload.isArabic ?? true;
  const fontStack = "'IBM Plex Sans Arabic', 'Segoe UI', 'Tahoma', 'Arial', sans-serif";

  // 1. Warm Egyptian Parchment Background
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
  bgGrad.addColorStop(0, '#FDF9F0');
  bgGrad.addColorStop(0.55, '#F7F1E3');
  bgGrad.addColorStop(1, '#EFE4CD');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Subtle geometric corner accents
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(980, 100, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.secondary;
  ctx.beginPath();
  ctx.arc(100, 980, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Double framed parchment border
  drawRoundedRect(ctx, 42, 42, 996, 996, 44);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 6;
  ctx.stroke();

  drawRoundedRect(ctx, 62, 62, 956, 956, 34);
  ctx.strokeStyle = 'rgba(154, 68, 7, 0.30)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = isArabic ? 'rtl' : 'ltr';

  // 2. Top Brand Pill
  const headerLabel = isArabic ? palette.labelAr : palette.labelEn;
  drawRoundedRect(ctx, 190, 108, 700, 68, 34);
  ctx.fillStyle = palette.pillBg;
  ctx.fill();
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = primary;
  ctx.font = `800 28px ${fontStack}`;
  ctx.fillText(headerLabel, 540, 143, 660);

  // 3. Title
  const title = isArabic ? payload.titleAr : payload.titleEn;
  ctx.fillStyle = '#4A4641';
  ctx.font = `800 38px ${fontStack}`;
  ctx.fillText(title, 540, 240, 880);

  // 4. Optional Star Arc (for level-up / band mastery)
  let cardTopY = 292;
  if (typeof payload.stars === 'number' && payload.stars > 0) {
    const totalStars = 3;
    const starText = Array.from({ length: totalStars }, (_, i) =>
      i < payload.stars! ? '★' : '☆'
    ).join(' ');
    ctx.fillStyle = '#B45309';
    ctx.font = `900 54px ${fontStack}`;
    ctx.fillText(starText, 540, 306);
    cardTopY = 352;
  }

  // 5. Elevated Center Headline Card
  const hasStats = Boolean(payload.stats && payload.stats.length > 0);
  const cardHeight = hasStats ? 248 : 292;
  drawRoundedRect(ctx, 100, cardTopY, 880, cardHeight, 36);
  ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#D9D0BA';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.font = `900 56px ${fontStack}`;
  const headlineLines = wrapCanvasText(ctx, payload.headline, 790, 2);
  const headlineBaseY =
    cardTopY + (headlineLines.length > 1 ? 82 : 104);
  headlineLines.forEach((line, i) => {
    ctx.fillText(line, 540, headlineBaseY + i * 68, 800);
  });

  if (payload.subtitle) {
    ctx.fillStyle = '#4A4641';
    ctx.font = `700 30px ${fontStack}`;
    const subLines = wrapCanvasText(ctx, payload.subtitle, 780, 2);
    const subStartY = headlineBaseY + headlineLines.length * 64 + 16;
    subLines.forEach((line, i) => {
      ctx.fillText(line, 540, subStartY + i * 40, 800);
    });
  }

  // 6. Optional Stats Row (up to 3 crisp tiles)
  let badgeY = cardTopY + cardHeight + 48;
  if (hasStats && payload.stats) {
    const items = payload.stats.slice(0, 3);
    const gap = 22;
    const totalW = 880;
    const tileW = (totalW - gap * (items.length - 1)) / items.length;
    const tileY = cardTopY + cardHeight + 28;
    const tileH = 114;

    items.forEach((stat, idx) => {
      const x = 100 + idx * (tileW + gap);
      drawRoundedRect(ctx, x, tileY, tileW, tileH, 24);
      ctx.fillStyle = '#FFFDF8';
      ctx.fill();
      ctx.strokeStyle = '#D9D0BA';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.font = `900 38px ${fontStack}`;
      ctx.fillText(stat.value, x + tileW / 2, tileY + 42, tileW - 24);

      ctx.fillStyle = '#4A4641';
      ctx.font = `700 22px ${fontStack}`;
      ctx.fillText(stat.label, x + tileW / 2, tileY + 84, tileW - 24);
    });
    badgeY = tileY + tileH + 34;
  }

  // 7. Badge Pill
  const equippedTitlePill = getEquippedTitleBadgeText(isArabic);
  const badgeText =
    payload.badgeText ??
    equippedTitlePill ??
    (isArabic ? '١٠٠٪ مجاني · بدون إعلانات · يعمل أوفلاين' : '100% Free · Zero Ads · Works Offline');
  const clampedBadgeY = Math.min(badgeY, 808);
  drawRoundedRect(ctx, 210, clampedBadgeY, 660, 72, 36);
  ctx.fillStyle = primary;
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.font = `800 28px ${fontStack}`;
  ctx.fillText(badgeText, 540, clampedBadgeY + 37, 620);

  // 8. Footer Divider + URL
  ctx.beginPath();
  ctx.moveTo(200, 916);
  ctx.lineTo(880, 916);
  ctx.strokeStyle = '#D9D0BA';
  ctx.lineWidth = 2;
  ctx.stroke();

  const footer = payload.footerNote ?? 'tb-eg.vercel.app · اقرأ — جسر التفكير';
  ctx.fillStyle = '#4A4641';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(footer, 540, 964, 820);

  return canvas;
}

/**
 * Generates a crisp 1080x1080 warm-parchment SVG achievement card (Node/SSR safe).
 */
export function buildAchievementCardSvg(payload: AchievementCardPayload): string {
  const palette = ACCENT_BY_KIND[payload.kind];
  const primary = payload.accentHex || palette.primary;
  const isArabic = payload.isArabic ?? true;
  const headerLabel = escapeXml(isArabic ? palette.labelAr : palette.labelEn);
  const title = escapeXml(isArabic ? payload.titleAr : payload.titleEn);
  const headline = escapeXml(payload.headline.slice(0, 64));
  const subtitle = escapeXml((payload.subtitle ?? '').slice(0, 110));
  const badge = escapeXml(
    (payload.badgeText ?? (isArabic ? '100% مجاني وأوفلاين' : '100% Free & Offline')).slice(0, 48)
  );
  const footer = escapeXml(payload.footerNote ?? 'tb-eg.vercel.app · اقرأ — جسر التفكير');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="parchment" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDF9F0"/>
      <stop offset="100%" stop-color="#EFE4CD"/>
    </linearGradient>
    <linearGradient id="borderGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${primary}" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#9A4407" stop-opacity="0.7"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1080" fill="url(#parchment)"/>
  <rect x="44" y="44" width="992" height="992" rx="44" fill="none" stroke="url(#borderGrad)" stroke-width="6"/>
  <rect x="64" y="64" width="952" height="952" rx="34" fill="none" stroke="#9A4407" stroke-opacity="0.28" stroke-width="2"/>

  <rect x="200" y="112" width="680" height="68" rx="34" fill="${palette.pillBg}" stroke="${primary}" stroke-opacity="0.4" stroke-width="2"/>
  <text x="540" y="156" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="28" font-weight="700" fill="${primary}">${headerLabel}</text>

  <text x="540" y="290" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="40" font-weight="700" fill="#4A4641">${title}</text>

  <rect x="110" y="360" width="860" height="290" rx="36" fill="#FFFDF8" fill-opacity="0.92" stroke="#D9D0BA" stroke-width="3"/>
  <text x="540" y="492" text-anchor="middle" font-family="IBM Plex Sans Arabic, Georgia, serif" font-size="60" font-weight="700" fill="#1C1917">${headline}</text>
  <text x="540" y="582" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="30" font-weight="600" fill="#4A4641">${subtitle}</text>

  <rect x="220" y="726" width="640" height="74" rx="37" fill="${primary}"/>
  <text x="540" y="774" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="28" font-weight="700" fill="#FFFDF8">${badge}</text>

  <line x1="200" y1="896" x2="880" y2="896" stroke="#D9D0BA" stroke-width="2"/>
  <text x="540" y="952" text-anchor="middle" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif" font-size="26" font-weight="600" fill="#4A4641">${footer}</text>
</svg>`;
}

function canvasToPngBase64(payload: AchievementCardPayload): string | null {
  try {
    const canvas = renderAchievementCardCanvas(payload);
    if (!canvas) return null;
    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl.split(',')[1] ?? null;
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
    ? `${payload.titleAr}: ${payload.headline}${payload.subtitle ? ` — ${payload.subtitle}` : ''}\nاقرأ — جسر التفكير (مجاني ١٠٠٪ وأوفلاين): https://tb-eg.vercel.app`
    : `${payload.titleEn}: ${payload.headline}${payload.subtitle ? ` — ${payload.subtitle}` : ''}\nThinking Bridge (100% Free & Offline): https://tb-eg.vercel.app`;

  const pngBase64 = canvasToPngBase64(payload);
  const fileName = `thinking-bridge-${payload.kind}-${Date.now()}.png`;

  // 1. Native Android / iOS Capacitor Share Sheet (with cached PNG image file)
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
        dialogTitle: isArabic ? 'مشاركة بطاقة إنجازك' : 'Share Your Achievement Card',
      });
      haptics.success();
      return 'shared';
    } catch {
      return 'failed';
    }
  }

  // 2. Web Share API (with PNG image file when supported)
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

  // 3. Desktop/Web fallback: download crisp 1080×1080 PNG card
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
