// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export const APP_VERSION = '20.0.8';
export const APP_VERSION_LABEL = `v${APP_VERSION}`;

export const RELEASE_FLAGS = {
  SHOW_WIP_LANGUAGES: false,
  SHOW_AD_CUSTOMIZE_TAB: false,
} as const;

export const ANDROID_APK_RELEASE = {
  version: APP_VERSION_LABEL,
  fileName: `ThinkingBridge-${APP_VERSION_LABEL}.apk`,
  sizeMb: '49.1 MB',
  downloadUrl:
    `https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/releases/latest/download/ThinkingBridge-${APP_VERSION_LABEL}.apk`,
} as const;
