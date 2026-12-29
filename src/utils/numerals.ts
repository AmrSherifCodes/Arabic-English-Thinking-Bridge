// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

const EASTERN_TO_WESTERN: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

/**
 * Normalizes any numeric value to clean Western digits (0–9) so UI counters,
 * badges, streaks, reminder times, and file sizes stay crisp and legible
 * (avoiding Eastern zero `٠` looking like a stray dot).
 */
export function toWesternDigits(value: number | string): string {
  return String(value).replace(/[٠-٩]/g, (d) => EASTERN_TO_WESTERN[d] ?? d);
}

/** Backwards-compatible alias — standardized to clean Western digits (0–9). */
export function toArabicDigits(value: number | string): string {
  return toWesternDigits(value);
}

export function formatLocaleDigits(value: number | string, _isArabic?: boolean): string {
  return toWesternDigits(value);
}

export function formatLocaleRatio(current: number, total: number, _isArabic?: boolean): string {
  return `${toWesternDigits(current)}/${toWesternDigits(total)}`;
}
