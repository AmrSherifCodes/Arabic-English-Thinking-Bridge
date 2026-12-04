// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAndroidChromeIntentUrl, detectInAppBrowser } from './inAppBrowser';

describe('inAppBrowser detection & Chrome intent builder', () => {
  test('detects TikTok, Instagram, Facebook, Snapchat, and Line WebViews', () => {
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 BytedanceWebview/d8a21c6'),
      { isInApp: true, appName: 'TikTok' }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 12) TikTok 31.4.0'),
      { isInApp: true, appName: 'TikTok' }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Instagram 302.0'),
      { isInApp: true, appName: 'Instagram' }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 13) [FBAN/FBIOS;FBAV/420.0]'),
      { isInApp: true, appName: 'Facebook' }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 13) Snapchat/12.50'),
      { isInApp: true, appName: 'Snapchat' }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 13) Line/13.9.0'),
      { isInApp: true, appName: 'Line' }
    );
  });

  test('returns false for standard Chrome and Safari mobile browsers', () => {
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (Linux; Android 14; Redmi Note 12) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36'),
      { isInApp: false, appName: null }
    );
    assert.deepEqual(
      detectInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Version/17.5 Mobile/15E148 Safari/604.1'),
      { isInApp: false, appName: null }
    );
  });

  test('builds valid Android Chrome Intent URI preserving path and query', () => {
    const intent = buildAndroidChromeIntentUrl('https://tb-eg.vercel.app/quran?page=604');
    assert.equal(
      intent,
      'intent://tb-eg.vercel.app/quran?page=604#Intent;scheme=https;package=com.android.chrome;end'
    );
  });
});
