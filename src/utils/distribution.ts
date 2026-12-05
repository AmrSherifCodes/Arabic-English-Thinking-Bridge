// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Build-time distribution channel flags.
 *
 * - `VITE_PLAY_STORE=true` (used by `npm run build:play`) enables strict
 *   Google Play Store & Families Policy guards (no self-updater, no sideload
 *   APK banners, no outbound social/GitHub/WhatsApp/YouTube links).
 * - `npm run build` (Web PWA) and `npm run build:direct` (Direct APK) keep
 *   `IS_PLAY_STORE_BUILD = false` with full unrestricted features.
 */
const viteEnv = (import.meta as { env?: Record<string, unknown> })?.env;

export const IS_PLAY_STORE_BUILD: boolean =
  viteEnv?.VITE_PLAY_STORE === 'true' || viteEnv?.VITE_DIST_CHANNEL === 'play';

export const DISTRIBUTION_CHANNEL: 'play' | 'direct' | 'web' = IS_PLAY_STORE_BUILD
  ? 'play'
  : viteEnv?.VITE_DIST_CHANNEL === 'direct'
    ? 'direct'
    : 'web';
