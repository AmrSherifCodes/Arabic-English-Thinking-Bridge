// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';

export interface StreakReminderSettings {
  enabled: boolean;
  hour: number;   // 0..23
  minute: number; // 0..59
}

export const STREAK_REMINDER_STORAGE_KEY = 'tb.streakReminder.v1';
const REMINDER_NOTIFICATION_ID = 18001;

const DEFAULT_SETTINGS: StreakReminderSettings = {
  enabled: false, // Strictly off by default
  hour: 20,       // 8:00 PM
  minute: 0,
};

export function loadStreakReminderSettings(): StreakReminderSettings {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS };
    const raw = localStorage.getItem(STREAK_REMINDER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<StreakReminderSettings>;
    const hour = typeof parsed.hour === 'number' && parsed.hour >= 0 && parsed.hour <= 23 ? Math.floor(parsed.hour) : 20;
    const minute = typeof parsed.minute === 'number' && parsed.minute >= 0 && parsed.minute <= 59 ? Math.floor(parsed.minute) : 0;
    return {
      enabled: parsed.enabled === true,
      hour,
      minute,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveStreakReminderSettings(settings: StreakReminderSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STREAK_REMINDER_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // Ignore storage errors
  }
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArabicDigits(input: string): string {
  return input.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export function formatReminderTime(hour: number, minute: number, isArabic: boolean): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mm = String(minute).padStart(2, '0');
  const isPm = hour >= 12;
  if (isArabic) {
    return `${toArabicDigits(`${h12}:${mm}`)} ${isPm ? 'مساءً' : 'صباحاً'}`;
  }
  return `${h12}:${mm} ${isPm ? 'PM' : 'AM'}`;
}

/**
 * Schedules or cancels a 100% local daily practice reminder via `@capacitor/local-notifications`.
 * Silently persists settings on web so `tb-eg.vercel.app` never throws.
 */
export async function applyStreakReminder(
  settings: StreakReminderSettings,
  isArabic: boolean
): Promise<{ ok: boolean; permissionDenied?: boolean }> {
  saveStreakReminderSettings(settings);

  if (!Capacitor.isNativePlatform()) {
    return { ok: true };
  }

  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');

    // Always cancel previous reminder first
    await LocalNotifications.cancel({
      notifications: [{ id: REMINDER_NOTIFICATION_ID }],
    }).catch(() => {});

    if (!settings.enabled) {
      return { ok: true };
    }

    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') {
      saveStreakReminderSettings({ ...settings, enabled: false });
      return { ok: false, permissionDenied: true };
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_NOTIFICATION_ID,
          title: isArabic ? 'وقت جسر التفكير 🌿' : 'Time for Thinking Bridge 🌿',
          body: isArabic
            ? '5 دقايق بس النهارده تحافظ بيها على حماسك وتبني جملة جديدة.'
            : 'Just 5 calm minutes today keeps your learning rhythm alive.',
          schedule: {
            on: { hour: settings.hour, minute: settings.minute },
            repeats: true,
            allowWhileIdle: true,
          },
          extra: { route: '/languages' },
        },
      ],
    });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
