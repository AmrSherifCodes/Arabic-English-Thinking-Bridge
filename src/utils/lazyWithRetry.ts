// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export const CHUNK_RELOAD_STORAGE_KEY = 'tb.chunk_reload_at';
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;
const SW_CLEANUP_TIMEOUT_MS = 1_500;

/**
 * Purges stale Service Workers and shell/chunk caches (strictly preserving
 * offline Quran audio, Surah JSONs, neural audio, local fonts, and dictionaries)
 * so a post-deploy reload fetches fresh index.html and chunk hashes.
 */
async function purgeStaleSwAndShellCaches(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((reg) => reg.unregister().catch(() => false)));
    }
  } catch {
    // Ignore SW unregister failures
  }

  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('workbox-precache') || key === 'app-chunks-cache')
          .map((key) => caches.delete(key).catch(() => false))
      );
    }
  } catch {
    // Ignore Cache API failures
  }
}

/**
 * Detects stale post-deploy dynamic import / chunk load errors across Chromium,
 * Safari/WebKit, Firefox, and Vite preload handlers.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const err = error as { name?: string; message?: string };
  const name = typeof err.name === 'string' ? err.name : '';
  const message =
    typeof err.message === 'string'
      ? err.message
      : typeof error === 'string'
        ? error
        : '';

  if (name === 'ChunkLoadError') return true;
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError') ||
    message.includes('Loading chunk') ||
    message.includes('Failed to load module script') ||
    message.includes('error loading dynamically imported module') ||
    /Failed to load <(link|script)> resource: .*\/assets\/.*\.(js|css)/i.test(message)
  );
}

export interface ChunkReloadEnv {
  now?: number;
  isOnline?: boolean;
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  updateServiceWorker?: () => Promise<unknown> | void;
  reload?: () => void;
}

/**
 * Attempts a single cooldown-guarded reload when a stale post-deploy chunk error
 * occurs while online. Returns `true` if a reload was triggered, or `false` if
 * suppressed (offline or within the 30-second cooldown window).
 */
export function attemptChunkReload(env: ChunkReloadEnv = {}): boolean {
  const now = env.now ?? Date.now();
  const isOnline =
    env.isOnline ??
    (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true);

  if (!isOnline) {
    return false;
  }

  let storage: Pick<Storage, 'getItem' | 'setItem'> | null = null;
  if (env.storage !== undefined) {
    storage = env.storage;
  } else if (typeof sessionStorage !== 'undefined') {
    storage = sessionStorage;
  }

  try {
    const lastReloadRaw = storage?.getItem(CHUNK_RELOAD_STORAGE_KEY);
    if (lastReloadRaw) {
      const lastReloadAt = Number(lastReloadRaw);
      if (Number.isFinite(lastReloadAt) && now - lastReloadAt < CHUNK_RELOAD_COOLDOWN_MS) {
        return false;
      }
    }
    storage?.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
  } catch {
    // If sessionStorage is unavailable (strict privacy mode), avoid infinite reload loop
    return false;
  }

  // Test hook path: run synchronously when a custom reload callback is supplied
  if (env.reload) {
    try {
      void env.updateServiceWorker?.();
    } catch {
      // Ignore SW update errors before reloading
    }
    env.reload();
    return true;
  }

  const doBrowserReload = () => {
    if (typeof window !== 'undefined' && window.location) {
      window.location.reload();
    }
  };

  const cleanup = env.updateServiceWorker
    ? Promise.resolve(env.updateServiceWorker()).catch(() => undefined)
    : purgeStaleSwAndShellCaches();

  void Promise.race([
    cleanup,
    new Promise<void>((resolve) => {
      setTimeout(resolve, SW_CLEANUP_TIMEOUT_MS);
    }),
  ]).finally(doBrowserReload);

  return true;
}

/**
 * Drop-in replacement for React.lazy that recovers cleanly from stale post-deploy
 * chunk hashes by triggering a single cooldown-guarded service worker update + reload.
 * If the error persists (truly offline or inside cooldown), it rethrows to ErrorBoundary.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  env?: ChunkReloadEnv
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error)) {
        const reloaded = attemptChunkReload(env);
        if (reloaded) {
          // Keep Suspense pending briefly while the browser reloads
          return new Promise<{ default: T }>(() => {});
        }
      }
      throw error;
    }
  });
}
