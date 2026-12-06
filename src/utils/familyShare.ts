// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

export type FamilyShareOutcome = 'shared' | 'copied' | 'cancelled';

export interface FamilySharePayload {
  title: string;
  text: string;
  url: string;
  dialogTitle?: string;
}

const APP_BASE_URL = 'https://tb-eg.vercel.app';

/**
 * 1-tap family-friendly share helper:
 * 1. Native Android/iOS -> Capacitor Share sheet (WhatsApp appears at top)
 * 2. Mobile Web -> navigator.share
 * 3. Desktop fallback -> copy clean message + URL to clipboard (or WhatsApp web link)
 */
export async function triggerFamilyShare(payload: FamilySharePayload): Promise<FamilyShareOutcome> {
  const fullMessage = `${payload.text}\n${payload.url}`;

  if (Capacitor.isNativePlatform()) {
    try {
      await Share.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
        dialogTitle: payload.dialogTitle ?? payload.title,
      });
      return 'shared';
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('cancel') || msg.includes('abort')) return 'cancelled';
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(fullMessage);
      return 'copied';
    } catch {
      // Fall through to WhatsApp link fallback
    }
  }

  if (typeof window !== 'undefined') {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
      '_blank',
      'noopener,noreferrer'
    );
    return 'shared';
  }

  return 'cancelled';
}

export function buildQuranSharePayload(params: {
  surahNameAr?: string;
  surahNameEn?: string;
  isArabic: boolean;
}): FamilySharePayload {
  const url = `${APP_BASE_URL}/quran`;
  if (params.isArabic) {
    const surahLabel = params.surahNameAr ? `سورة ${params.surahNameAr}` : 'القرآن الكريم';
    return {
      title: `اقرأ — ${surahLabel}`,
      text: `أقرأ الآن ${surahLabel} على تطبيق «اقرأ — جسر التفكير» 📖\nمصحف المدينة وتحفيظ القرآن مجاني 100% بدون نت وبدون أي إعلانات للعائلة كلها:`,
      url,
      dialogTitle: 'شارك المصحف مع العائلة',
    };
  }

  const surahLabel = params.surahNameEn ? `Surah ${params.surahNameEn}` : 'the Holy Quran';
  return {
    title: `Thinking Bridge — ${surahLabel}`,
    text: `Reading ${surahLabel} on Thinking Bridge 📖\n100% free, ad-free, offline Madani Mushaf & Hifz app for the whole family:`,
    url,
    dialogTitle: 'Share Quran with Family',
  };
}

export function buildLanguageFamilySharePayload(params: {
  streakDays?: number;
  isArabic: boolean;
}): FamilySharePayload {
  const url = `${APP_BASE_URL}/languages`;
  const hasStreak = typeof params.streakDays === 'number' && params.streakDays >= 2;

  if (params.isArabic) {
    const streakLine = hasStreak
      ? `وصلت لـ ${params.streakDays} يوم متواصل على تطبيق «جسر التفكير»! 🔥\n`
      : '';
    return {
      title: 'اقرأ · جسر التفكير — مجاني بدون نت',
      text: `${streakLine}تطبيق عائلي مجاني 100% بدون إعلانات ويعمل بدون إنترنت: مصحف المدينة وتحفيظ القرآن + تعلم الإنجليزي والألماني للكبار والأطفال:`,
      url,
      dialogTitle: 'شارك التطبيق مع العائلة',
    };
  }

  const streakLine = hasStreak
    ? `I just hit a ${params.streakDays}-day streak on Thinking Bridge! 🔥\n`
    : '';
  return {
    title: 'Thinking Bridge — Free Offline Family App',
    text: `${streakLine}100% free, ad-free, offline-first family learning app for Holy Quran + English & German:`,
    url,
    dialogTitle: 'Share Thinking Bridge with Family',
  };
}
