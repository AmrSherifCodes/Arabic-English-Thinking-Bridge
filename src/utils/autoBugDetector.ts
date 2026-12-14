// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import {
  recordLocalError,
  sanitizeDiagnosticText,
  type RecordErrorInput,
  type SanitizedErrorEntry,
  type StorageLike,
} from './errorLogger';
import { isChunkLoadError } from './lazyWithRetry';

function isBenignBrowserNoise(message: string): boolean {
  return /ResizeObserver loop (?:completed with undelivered notifications|limit exceeded)/i.test(message);
}

function isTransientOnlineChunkError(message: string): boolean {
  const isOnline =
    typeof navigator === 'undefined' ||
    typeof navigator.onLine !== 'boolean' ||
    navigator.onLine;
  if (!isOnline) return false;
  return isChunkLoadError(message);
}

export const BUG_HUNTERS_LOCAL_KEY = 'tb.bugHunters.local.v1';
export const BUG_HUNTERS_UPDATED_EVENT = 'tb:bug-hunters-updated';
export const BUG_HUNTER_NAME_KEY = 'tb.bugHunterName.v1';

const DEDUPE_WINDOW_MS = 60_000;
const HEALTH_CHECK_KEYS = [
  'tb.progressionState',
  'tb.economy.v1',
  'tb.commsTimeline.v1',
] as const;

const FATAL_CONSOLE_PATTERNS = [
  /TypeError/i,
  /ReferenceError/i,
  /RangeError/i,
  /SyntaxError/i,
  /ChunkLoadError/i,
  /Minified React error/i,
  /Uncaught/i,
];

export interface LocalBugHunterEntry {
  name: string;
  reportsCount: number;
  lastBugSummary: string;
  lastReportedAt: string;
}

const recentFingerprints = new Map<string, number>();

export function resetAutoBugDedupeCache(): void {
  recentFingerprints.clear();
}

function getStorage(storageOverride?: StorageLike | null): StorageLike | null {
  if (storageOverride !== undefined) return storageOverride;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

export function computeErrorFingerprint(source: string, message: string): string {
  const cleanMsg = sanitizeDiagnosticText(message, 120).toLowerCase();
  return `${source}::${cleanMsg}`;
}

export function detectSystemFailure(
  input: RecordErrorInput,
  options?: {
    storage?: StorageLike | null;
    nowMs?: number;
  }
): SanitizedErrorEntry | null {
  const source = input.source || 'window.onerror';
  const message = input.message || 'Unknown system failure';
  const nowMs = options?.nowMs ?? Date.now();
  const fp = computeErrorFingerprint(source, message);

  const prevTs = recentFingerprints.get(fp);
  if (prevTs !== undefined && nowMs - prevTs < DEDUPE_WINDOW_MS) {
    return null;
  }
  recentFingerprints.set(fp, nowMs);

  // Prune old entries so map stays tiny
  if (recentFingerprints.size > 40) {
    for (const [k, ts] of recentFingerprints.entries()) {
      if (nowMs - ts >= DEDUPE_WINDOW_MS) recentFingerprints.delete(k);
    }
  }

  return recordLocalError({ ...input, source, message }, options?.storage);
}

export function runLocalHealthSelfCheck(
  storageOverride?: StorageLike | null
): SanitizedErrorEntry[] {
  const storage = getStorage(storageOverride);
  if (!storage) return [];

  const detected: SanitizedErrorEntry[] = [];
  for (const key of HEALTH_CHECK_KEYS) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || typeof parsed !== 'object') {
        const entry = detectSystemFailure(
          {
            source: 'storage',
            message: `Corrupt local state in ${key}: expected object`,
          },
          { storage }
        );
        if (entry) detected.push(entry);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const entry = detectSystemFailure(
        {
          source: 'storage',
          message: `JSON parse failure in ${key}: ${msg}`,
        },
        { storage }
      );
      if (entry) detected.push(entry);
    }
  }
  return detected;
}

export function sanitizeHunterName(raw: unknown): string {
  return String(raw ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>"'`\\]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32);
}

export function loadSavedHunterName(storageOverride?: StorageLike | null): string {
  const storage = getStorage(storageOverride);
  if (!storage) return '';
  try {
    return sanitizeHunterName(storage.getItem(BUG_HUNTER_NAME_KEY) || '');
  } catch {
    return '';
  }
}

export function saveHunterName(
  name: string,
  storageOverride?: StorageLike | null
): string {
  const clean = sanitizeHunterName(name);
  const storage = getStorage(storageOverride);
  if (storage && clean) {
    try {
      storage.setItem(BUG_HUNTER_NAME_KEY, clean);
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

export function loadLocalBugHunters(
  storageOverride?: StorageLike | null
): LocalBugHunterEntry[] {
  const storage = getStorage(storageOverride);
  if (!storage) return [];
  try {
    const raw = storage.getItem(BUG_HUNTERS_LOCAL_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LocalBugHunterEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as LocalBugHunterEntry).name === 'string' &&
          typeof (item as LocalBugHunterEntry).reportsCount === 'number'
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function recordLocalBugHunter(
  name: string,
  bugSummary: string,
  storageOverride?: StorageLike | null
): LocalBugHunterEntry[] {
  const cleanName = sanitizeHunterName(name);
  if (!cleanName) return loadLocalBugHunters(storageOverride);

  const cleanSummary = sanitizeDiagnosticText(bugSummary || 'System report', 120);
  const nowISO = new Date().toISOString();
  const existing = loadLocalBugHunters(storageOverride);
  const idx = existing.findIndex(
    (entry) => entry.name.toLowerCase() === cleanName.toLowerCase()
  );

  let next: LocalBugHunterEntry[];
  if (idx >= 0) {
    next = existing.map((entry, i) =>
      i === idx
        ? {
            name: cleanName,
            reportsCount: entry.reportsCount + 1,
            lastBugSummary: cleanSummary,
            lastReportedAt: nowISO,
          }
        : entry
    );
  } else {
    next = [
      {
        name: cleanName,
        reportsCount: 1,
        lastBugSummary: cleanSummary,
        lastReportedAt: nowISO,
      },
      ...existing,
    ].slice(0, 50);
  }

  const storage = getStorage(storageOverride);
  if (storage) {
    try {
      storage.setItem(BUG_HUNTERS_LOCAL_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(BUG_HUNTERS_UPDATED_EVENT, { detail: next }));
    }
  } catch {
    // Ignore event dispatch errors
  }

  return next;
}

export function installAutoBugDetector(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleWindowError = (event: Event) => {
    if (typeof ErrorEvent !== 'undefined' && event instanceof ErrorEvent) {
      const message =
        event.error instanceof Error
          ? event.error.message
          : event.message || 'Uncaught window error';
      if (isTransientOnlineChunkError(message) || isBenignBrowserNoise(message)) {
        return;
      }
      const stack =
        event.error instanceof Error && event.error.stack
          ? event.error.stack
          : event.filename
            ? `${event.filename}:${event.lineno || 0}:${event.colno || 0}`
            : '';
      detectSystemFailure({
        source: 'window.onerror',
        message,
        stack,
      });
      return;
    }

    // Capture-phase resource loading failure (<script>, <link>, <img>, <audio>)
    const target = event.target as HTMLElement | null;
    if (target && typeof target.tagName === 'string') {
      const tag = target.tagName.toLowerCase();
      if (tag === 'script' || tag === 'link' || tag === 'audio' || tag === 'img') {
        const src =
          target.getAttribute('src') || target.getAttribute('href') || 'unknown-asset';
        const message = `Failed to load <${tag}> resource: ${src}`;
        if ((tag === 'script' || tag === 'link') && isTransientOnlineChunkError(message)) {
          return;
        }
        detectSystemFailure({
          source: 'resource',
          message,
        });
      }
    }
  };

  const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
          ? reason
          : 'Unhandled promise rejection';
    if (isTransientOnlineChunkError(message)) {
      return;
    }
    const stack = reason instanceof Error ? reason.stack : '';
    detectSystemFailure({
      source: 'unhandledrejection',
      message,
      stack,
    });
  };

  const originalConsoleError = console.error.bind(console);
  let insideConsoleHook = false;
  console.error = (...args: unknown[]) => {
    originalConsoleError(...args);
    if (insideConsoleHook) return;
    insideConsoleHook = true;
    try {
      const joined = args
        .map((a) => (a instanceof Error ? `${a.name}: ${a.message}` : String(a ?? '')))
        .join(' ');
      if (FATAL_CONSOLE_PATTERNS.some((re) => re.test(joined)) && !isTransientOnlineChunkError(joined)) {
        const errObj = args.find((a): a is Error => a instanceof Error);
        detectSystemFailure({
          source: 'console.error',
          message: joined,
          stack: errObj?.stack || '',
        });
      }
    } catch {
      // Never throw from error interceptor
    } finally {
      insideConsoleHook = false;
    }
  };

  window.addEventListener('error', handleWindowError, true);
  window.addEventListener('unhandledrejection', handleUnhandledRejection);

  runLocalHealthSelfCheck();

  return () => {
    window.removeEventListener('error', handleWindowError, true);
    window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    console.error = originalConsoleError;
  };
}
