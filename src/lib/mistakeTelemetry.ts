// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Offline-first, strictly zero-PII aggregate mistake telemetry.
 *
 * - Never collects user IDs, device IDs, IP metadata, or free-form user input.
 * - Only sends anonymous curriculum item counters: { lang, lessonId, itemKey, promptEn, attempts, misses }.
 * - Completely inert (silent no-op) unless BOTH `navigator.onLine === true` AND
 *   `VITE_MISTAKE_TELEMETRY_URL` is configured at build/runtime.
 */

export const MISTAKE_TELEMETRY_QUEUE_KEY = 'tb_mistake_telemetry_queue.v1';
const MAX_QUEUED_ITEMS = 100;
const AUTO_FLUSH_BATCH_SIZE = 10;

export interface MistakeTelemetryDelta {
  lang: string;
  lessonId: string;
  itemKey: string;
  promptEn: string;
  attempts: number;
  misses: number;
}

export interface FlushTelemetryResult {
  sent: number;
  skipped: boolean;
  reason?: 'unconfigured' | 'offline' | 'empty' | 'network_error';
}

export interface FlushTelemetryOptions {
  endpointUrl?: string;
  online?: boolean;
  fetchImpl?: typeof fetch;
}

function getConfiguredEndpoint(override?: string): string {
  if (typeof override === 'string') return override.trim();
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    const raw = env?.VITE_MISTAKE_TELEMETRY_URL;
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

function isOnline(override?: boolean): boolean {
  if (typeof override === 'boolean') return override;
  try {
    if (typeof navigator === 'undefined') return false;
    return navigator.onLine === true;
  } catch {
    return false;
  }
}

function queueRowKey(item: Pick<MistakeTelemetryDelta, 'lang' | 'lessonId' | 'itemKey'>): string {
  return `${item.lang.toLowerCase()}::${item.lessonId}::${item.itemKey}`;
}

export function loadTelemetryQueue(): MistakeTelemetryDelta[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MISTAKE_TELEMETRY_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (row): row is MistakeTelemetryDelta =>
        Boolean(
          row &&
            typeof row.lang === 'string' &&
            typeof row.lessonId === 'string' &&
            typeof row.itemKey === 'string' &&
            typeof row.attempts === 'number' &&
            typeof row.misses === 'number'
        )
    );
  } catch {
    return [];
  }
}

function saveTelemetryQueue(items: MistakeTelemetryDelta[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (items.length === 0) {
      window.localStorage.removeItem(MISTAKE_TELEMETRY_QUEUE_KEY);
    } else {
      window.localStorage.setItem(
        MISTAKE_TELEMETRY_QUEUE_KEY,
        JSON.stringify(items.slice(-MAX_QUEUED_ITEMS))
      );
    }
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Queue an anonymous curriculum attempt/miss delta locally.
 * Triggers a best-effort background flush only when configured and online.
 */
export function enqueueMistakeTelemetry(
  delta: Omit<MistakeTelemetryDelta, 'attempts' | 'misses'> & { attempts?: number; misses?: number },
  options?: FlushTelemetryOptions
): MistakeTelemetryDelta[] {
  const attempts = Math.max(0, Math.floor(delta.attempts ?? 1));
  const misses = Math.max(0, Math.floor(delta.misses ?? 0));
  if (attempts === 0 && misses === 0) return loadTelemetryQueue();

  const existing = loadTelemetryQueue();
  const key = queueRowKey(delta);
  let merged = false;
  const next = existing.map((row) => {
    if (queueRowKey(row) !== key) return row;
    merged = true;
    return {
      ...row,
      promptEn: delta.promptEn || row.promptEn,
      attempts: row.attempts + attempts,
      misses: row.misses + misses,
    };
  });

  if (!merged) {
    next.push({
      lang: delta.lang,
      lessonId: delta.lessonId || 'unknown',
      itemKey: delta.itemKey,
      promptEn: delta.promptEn,
      attempts,
      misses,
    });
  }

  saveTelemetryQueue(next);

  const totalEvents = next.reduce((acc, item) => acc + item.attempts, 0);
  if (totalEvents >= AUTO_FLUSH_BATCH_SIZE && getConfiguredEndpoint(options?.endpointUrl) && isOnline(options?.online)) {
    void flushMistakeTelemetry(options);
  }

  return next;
}

/**
 * Flush queued anonymous aggregate counters to the configured telemetry endpoint.
 * Strictly a silent no-op when offline or when `VITE_MISTAKE_TELEMETRY_URL` is unset.
 */
export async function flushMistakeTelemetry(
  options?: FlushTelemetryOptions
): Promise<FlushTelemetryResult> {
  const endpoint = getConfiguredEndpoint(options?.endpointUrl);
  if (!endpoint) {
    return { sent: 0, skipped: true, reason: 'unconfigured' };
  }
  if (!isOnline(options?.online)) {
    return { sent: 0, skipped: true, reason: 'offline' };
  }

  const queue = loadTelemetryQueue();
  if (queue.length === 0) {
    return { sent: 0, skipped: true, reason: 'empty' };
  }

  const fetcher = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) {
    return { sent: 0, skipped: true, reason: 'network_error' };
  }

  try {
    const response = await fetcher(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schemaVersion: 1,
        items: queue.map((item) => ({
          lang: item.lang,
          lessonId: item.lessonId,
          itemKey: item.itemKey,
          promptEn: item.promptEn,
          attempts: item.attempts,
          misses: item.misses,
        })),
      }),
      keepalive: true,
    });

    if (!response.ok) {
      return { sent: 0, skipped: false, reason: 'network_error' };
    }

    saveTelemetryQueue([]);
    return { sent: queue.length, skipped: false };
  } catch {
    return { sent: 0, skipped: false, reason: 'network_error' };
  }
}
