// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor, registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

export const APP_VERSION_CODE = 14000;
export const APP_VERSION_NAME = '14.0.0';
export const VERSION_MANIFEST_URL = 'https://tb-eg.vercel.app/version.json';
export const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export const UPDATER_LAST_CHECK_KEY = 'tb.updater.lastCheckAt.v1';
export const UPDATER_DISMISSED_CODE_KEY = 'tb.updater.dismissedVersionCode.v1';

export interface RemoteVersionManifest {
  version: string;
  versionCode: number;
  releaseDate?: string;
  apkUrl?: string;
  apkSizeBytes?: number;
  apkSizeMb?: string;
  apkSha256?: string;
  notesAr?: string;
  notesEn?: string;
}

export interface UpdateCheckResult {
  available: boolean;
  currentVersionCode: number;
  remoteVersionCode: number;
  remoteVersion: string;
  manifest: RemoteVersionManifest | null;
  dismissed: boolean;
  reason: 'update_available' | 'up_to_date' | 'throttled' | 'offline' | 'dismissed' | 'error';
}

export interface ApplyUpdateResult {
  status: 'installing' | 'opened_browser' | 'reloading' | 'error';
  message?: string;
}

interface NativeAppUpdaterPlugin {
  downloadAndInstall(options: {
    apkUrl: string;
    version: string;
    expectedSha256?: string;
  }): Promise<{ status: string; needsInstallPermission?: boolean; message?: string }>;
  isOnWifi(): Promise<{ isWifi: boolean }>;
}

export const NativeAppUpdater = registerPlugin<NativeAppUpdaterPlugin>('AppUpdater');

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

export function isNewerVersion(currentVersionCode: number, remoteVersionCode: number): boolean {
  return (
    Number.isFinite(currentVersionCode) &&
    Number.isFinite(remoteVersionCode) &&
    remoteVersionCode > currentVersionCode
  );
}

export function getDismissedVersionCode(storage?: Storage | null): number | null {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return null;
  try {
    const raw = store.getItem(UPDATER_DISMISSED_CODE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function dismissUpdateVersion(versionCode: number, storage?: Storage | null): void {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store || !Number.isFinite(versionCode) || versionCode <= 0) return;
  try {
    store.setItem(UPDATER_DISMISSED_CODE_KEY, String(Math.floor(versionCode)));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearDismissedUpdateVersion(storage?: Storage | null): void {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return;
  try {
    store.removeItem(UPDATER_DISMISSED_CODE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getLastUpdateCheckTimestamp(storage?: Storage | null): number | null {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return null;
  try {
    const raw = store.getItem(UPDATER_LAST_CHECK_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function recordUpdateCheckTimestamp(nowMs = Date.now(), storage?: Storage | null): void {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return;
  try {
    store.setItem(UPDATER_LAST_CHECK_KEY, String(Math.floor(nowMs)));
  } catch {
    // Ignore storage errors
  }
}

export function shouldCheckForUpdate(
  nowMs = Date.now(),
  force = false,
  storage?: Storage | null
): boolean {
  if (force) return true;
  const lastCheck = getLastUpdateCheckTimestamp(storage);
  if (lastCheck === null) return true;
  return nowMs - lastCheck >= UPDATE_CHECK_INTERVAL_MS;
}

export async function getInstalledVersionCode(): Promise<number> {
  try {
    if (Capacitor.isNativePlatform()) {
      const info = await CapApp.getInfo();
      const parsed = Number(info?.build);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to bundled constant
  }
  return APP_VERSION_CODE;
}

function parseRemoteManifest(raw: unknown): RemoteVersionManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const version = typeof obj.version === 'string' ? obj.version.trim() : '';
  const versionCode = Number(obj.versionCode);
  if (!version || !Number.isFinite(versionCode) || versionCode <= 0) {
    return null;
  }
  return {
    version,
    versionCode: Math.floor(versionCode),
    releaseDate: typeof obj.releaseDate === 'string' ? obj.releaseDate : undefined,
    apkUrl: typeof obj.apkUrl === 'string' ? obj.apkUrl.trim() : undefined,
    apkSizeBytes: typeof obj.apkSizeBytes === 'number' ? obj.apkSizeBytes : undefined,
    apkSizeMb: typeof obj.apkSizeMb === 'string' ? obj.apkSizeMb : undefined,
    apkSha256: typeof obj.apkSha256 === 'string' ? obj.apkSha256.trim() : undefined,
    notesAr: typeof obj.notesAr === 'string' ? obj.notesAr : undefined,
    notesEn: typeof obj.notesEn === 'string' ? obj.notesEn : undefined,
  };
}

export interface CheckForUpdateOptions {
  force?: boolean;
  nowMs?: number;
  currentVersionCode?: number;
  fetchFn?: typeof fetch;
  isOnline?: boolean;
  storage?: Storage | null;
  manifestUrl?: string;
}

const isPlayChannel = (): boolean => {
  try {
    return (import.meta as { env?: Record<string, unknown> })?.env?.VITE_DIST_CHANNEL === 'play';
  } catch {
    return false;
  }
};

/**
 * Checks for a newer app release from tb-eg.vercel.app/version.json.
 * Throttled to once every 6 hours by default and completely silent when offline.
 * Disabled on the Google Play Store distribution flavor (VITE_DIST_CHANNEL=play).
 */
export async function checkForAppUpdate(
  options: CheckForUpdateOptions = {}
): Promise<UpdateCheckResult> {
  const nowMs = options.nowMs ?? Date.now();
  const storage = options.storage === undefined ? getDefaultStorage() : options.storage;
  const currentVersionCode =
    options.currentVersionCode ?? (await getInstalledVersionCode());

  if (isPlayChannel()) {
    return {
      available: false,
      currentVersionCode,
      remoteVersionCode: currentVersionCode,
      remoteVersion: APP_VERSION_NAME,
      manifest: null,
      dismissed: false,
      reason: 'up_to_date',
    };
  }

  const online =
    options.isOnline !== undefined
      ? options.isOnline
      : typeof navigator === 'undefined' || navigator.onLine !== false;

  if (!online) {
    return {
      available: false,
      currentVersionCode,
      remoteVersionCode: currentVersionCode,
      remoteVersion: APP_VERSION_NAME,
      manifest: null,
      dismissed: false,
      reason: 'offline',
    };
  }

  if (!shouldCheckForUpdate(nowMs, Boolean(options.force), storage)) {
    return {
      available: false,
      currentVersionCode,
      remoteVersionCode: currentVersionCode,
      remoteVersion: APP_VERSION_NAME,
      manifest: null,
      dismissed: false,
      reason: 'throttled',
    };
  }

  const fetchImpl = options.fetchFn ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) {
    return {
      available: false,
      currentVersionCode,
      remoteVersionCode: currentVersionCode,
      remoteVersion: APP_VERSION_NAME,
      manifest: null,
      dismissed: false,
      reason: 'error',
    };
  }

  const baseUrl = options.manifestUrl || VERSION_MANIFEST_URL;
  const sep = baseUrl.includes('?') ? '&' : '?';
  const url = `${baseUrl}${sep}t=${Math.floor(nowMs)}`;

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {
        available: false,
        currentVersionCode,
        remoteVersionCode: currentVersionCode,
        remoteVersion: APP_VERSION_NAME,
        manifest: null,
        dismissed: false,
        reason: 'error',
      };
    }

    const json = await response.json();
    const manifest = parseRemoteManifest(json);
    recordUpdateCheckTimestamp(nowMs, storage);

    if (!manifest) {
      return {
        available: false,
        currentVersionCode,
        remoteVersionCode: currentVersionCode,
        remoteVersion: APP_VERSION_NAME,
        manifest: null,
        dismissed: false,
        reason: 'error',
      };
    }

    if (!isNewerVersion(currentVersionCode, manifest.versionCode)) {
      return {
        available: false,
        currentVersionCode,
        remoteVersionCode: manifest.versionCode,
        remoteVersion: manifest.version,
        manifest,
        dismissed: false,
        reason: 'up_to_date',
      };
    }

    const dismissedCode = getDismissedVersionCode(storage);
    if (dismissedCode !== null && dismissedCode >= manifest.versionCode) {
      return {
        available: false,
        currentVersionCode,
        remoteVersionCode: manifest.versionCode,
        remoteVersion: manifest.version,
        manifest,
        dismissed: true,
        reason: 'dismissed',
      };
    }

    return {
      available: true,
      currentVersionCode,
      remoteVersionCode: manifest.versionCode,
      remoteVersion: manifest.version,
      manifest,
      dismissed: false,
      reason: 'update_available',
    };
  } catch {
    return {
      available: false,
      currentVersionCode,
      remoteVersionCode: currentVersionCode,
      remoteVersion: APP_VERSION_NAME,
      manifest: null,
      dismissed: false,
      reason: 'error',
    };
  }
}

function isSafeHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Applies an available update:
 * - Android native APK: uses native AppUpdaterPlugin (DownloadManager + SHA-256 + FileProvider),
 *   falling back cleanly to system browser if install permission is not granted yet.
 * - Web/PWA: triggers Service Worker registration.update() and cleanly reloads.
 */
export async function applyAppUpdate(manifest: RemoteVersionManifest): Promise<ApplyUpdateResult> {
  if (isPlayChannel()) {
    return { status: 'error', message: 'Updates are managed by Google Play.' };
  }

  const isAndroidNative =
    Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

  if (isAndroidNative && isSafeHttpsUrl(manifest.apkUrl)) {
    try {
      const res = await NativeAppUpdater.downloadAndInstall({
        apkUrl: manifest.apkUrl,
        version: manifest.version,
        expectedSha256: manifest.apkSha256,
      });
      if (res?.status === 'opened_browser') {
        return { status: 'opened_browser', message: res.message };
      }
      return { status: 'installing', message: res?.message };
    } catch {
      // Clean fallback: open direct HTTPS APK URL in system browser
      try {
        if (typeof window !== 'undefined') {
          window.open(manifest.apkUrl, '_blank', 'noopener,noreferrer');
          return { status: 'opened_browser' };
        }
      } catch {
        return { status: 'error' };
      }
    }
  }

  // Web / PWA update flow: trigger SW update + clean reload
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map((reg) =>
          reg.update().catch(() => {
            // Ignore individual SW update errors
          })
        )
      );
    }
    if (typeof window !== 'undefined' && window.location) {
      window.location.reload();
      return { status: 'reloading' };
    }
  } catch {
    // Fallback reload
    try {
      if (typeof window !== 'undefined' && window.location) {
        window.location.reload();
        return { status: 'reloading' };
      }
    } catch {
      return { status: 'error' };
    }
  }

  return { status: 'error' };
}
