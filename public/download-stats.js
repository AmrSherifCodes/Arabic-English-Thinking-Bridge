// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
// Privacy-respecting GitHub Releases APK download counter (zero tracking, zero inline scripts).

(function () {
  var badge = document.getElementById('apk-downloads-badge');
  var label = document.getElementById('apk-downloads-text');
  if (!badge || !label) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (typeof fetch !== 'function') return;

  fetch('/api/stats', { method: 'GET', credentials: 'omit' })
    .then(function (res) {
      if (!res.ok) return null;
      return res.json();
    })
    .then(function (data) {
      if (!data || typeof data.totalDownloads !== 'number') return;
      if (!Number.isFinite(data.totalDownloads) || data.totalDownloads <= 0) return;

      var count = Math.floor(data.totalDownloads);
      var arCount = count.toLocaleString('ar-EG');
      var enCount = count.toLocaleString('en-US');

      label.textContent = arCount + ' تحميل للتطبيق · ' + enCount + ' Downloads';
      badge.removeAttribute('hidden');
    })
    .catch(function () {
      // Offline or unavailable: keep badge hidden cleanly.
    });
})();
