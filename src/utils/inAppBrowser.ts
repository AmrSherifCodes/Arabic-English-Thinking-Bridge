// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export const IN_APP_BANNER_DISMISSED_KEY = 'tb.inapp_banner_dismissed';

export interface InAppBrowserInfo {
  isInApp: boolean;
  appName: string | null;
}

const IN_APP_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: 'TikTok', re: /TikTok|BytedanceWebview|musical_ly/i },
  { name: 'Instagram', re: /Instagram/i },
  { name: 'Facebook', re: /FBAN|FBAV/i },
  { name: 'Snapchat', re: /Snapchat/i },
  { name: 'Line', re: /\bLine\//i },
];

/**
 * Detects restricted social in-app WebViews (TikTok, Instagram, Facebook, Snapchat, Line)
 * where PWA installation and Web Speech API voices are degraded or blocked.
 */
export function detectInAppBrowser(
  userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent || '' : ''
): InAppBrowserInfo {
  if (!userAgent) return { isInApp: false, appName: null };
  for (const entry of IN_APP_PATTERNS) {
    if (entry.re.test(userAgent)) {
      return { isInApp: true, appName: entry.name };
    }
  }
  return { isInApp: false, appName: null };
}

/**
 * Builds an Android Chrome Intent URI that escapes in-app WebViews cleanly
 * into full Google Chrome.
 */
export function buildAndroidChromeIntentUrl(
  urlStr: string = typeof window !== 'undefined' ? window.location.href : 'https://tb-eg.vercel.app/'
): string {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.host || 'tb-eg.vercel.app';
    const path = parsed.pathname || '/';
    const search = parsed.search || '';
    return `intent://${host}${path}${search}#Intent;scheme=https;package=com.android.chrome;end`;
  } catch {
    return 'intent://tb-eg.vercel.app/#Intent;scheme=https;package=com.android.chrome;end';
  }
}

export function isInAppBannerDismissed(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(IN_APP_BANNER_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function dismissInAppBanner(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(IN_APP_BANNER_DISMISSED_KEY, 'true');
    }
  } catch {
    // Ignore storage errors in strict privacy mode
  }
}
