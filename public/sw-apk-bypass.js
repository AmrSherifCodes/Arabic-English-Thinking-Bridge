// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
//
// Explicitly bypass Service Worker interception for Android APK downloads and
// GitHub Release hosts so Android Chrome streams binaries natively without
// SW buffering or stalling at 100%.
self.addEventListener('fetch', (event) => {
  try {
    const url = new URL(event.request.url);
    const host = url.hostname.toLowerCase();
    const isApkRequest = /\.apk$/i.test(url.pathname);
    const isGitHubReleaseHost =
      host === 'github.com' ||
      host === 'objects.githubusercontent.com' ||
      host === 'release-assets.githubusercontent.com';

    if (isApkRequest || isGitHubReleaseHost) {
      event.stopImmediatePropagation();
    }
  } catch {
    // Never disrupt Service Worker fetch pipeline on malformed URLs
  }
});
