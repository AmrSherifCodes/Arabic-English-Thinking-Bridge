// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import {
  QuranAudioBitrate,
  QuranReciterId,
  buildAyahAudioUrls,
  buildEveryAyahUrl,
  getGlobalAyahNumber,
  getJuzAyahRange,
  getSurahMeta,
} from './hifzEngine';

export const QURAN_DOWNLOAD_INDEX_KEY = 'tb.quranDownloads.v1';
const WEB_AUDIO_CACHE_NAME = 'tb-quran-audio-v1';

export interface DownloadedSurahRecord {
  sheikhId: QuranReciterId;
  bitrate: QuranAudioBitrate;
  surahNumber: number;
  ayahNumbers: number[];
  totalBytes: number;
  complete: boolean;
  updatedAt: number;
}

export interface QuranDownloadIndex {
  version: 1;
  records: Record<string, DownloadedSurahRecord>;
}

export interface ActiveDownloadProgress {
  scope: 'surah' | 'juz';
  targetId: number; // surahNumber or juzNumber
  sheikhId: QuranReciterId;
  bitrate: QuranAudioBitrate;
  labelAr: string;
  labelEn: string;
  completed: number;
  total: number;
  bytesDownloaded: number;
  paused: boolean;
  error?: string;
}

export function makeDownloadRecordKey(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number
): string {
  return `${sheikhId}:${bitrate}:${surahNumber}`;
}

export function buildAyahFilePath(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number
): string {
  return `quran/${sheikhId}/${bitrate}/${surahNumber}/${ayahNumber}.mp3`;
}

function buildWebCacheKey(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number
): string {
  return `https://tb-quran-offline.local/${buildAyahFilePath(sheikhId, bitrate, surahNumber, ayahNumber)}`;
}

function getStorage(storageOverride?: Storage | null): Storage | null {
  if (storageOverride !== undefined) return storageOverride;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function createEmptyDownloadIndex(): QuranDownloadIndex {
  return { version: 1, records: {} };
}

export function loadDownloadIndex(storageOverride?: Storage | null): QuranDownloadIndex {
  const storage = getStorage(storageOverride);
  if (!storage) return createEmptyDownloadIndex();
  try {
    const raw = storage.getItem(QURAN_DOWNLOAD_INDEX_KEY);
    if (!raw) return createEmptyDownloadIndex();
    const parsed = JSON.parse(raw) as Partial<QuranDownloadIndex> | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.records || typeof parsed.records !== 'object') {
      return createEmptyDownloadIndex();
    }
    return {
      version: 1,
      records: parsed.records,
    };
  } catch {
    return createEmptyDownloadIndex();
  }
}

export function saveDownloadIndex(
  index: QuranDownloadIndex,
  storageOverride?: Storage | null
): void {
  const storage = getStorage(storageOverride);
  if (!storage) return;
  try {
    storage.setItem(QURAN_DOWNLOAD_INDEX_KEY, JSON.stringify(index));
  } catch {
    // Ignore quota errors
  }
}

export function isSurahFullyDownloaded(
  index: QuranDownloadIndex,
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number
): boolean {
  const rec = index.records[makeDownloadRecordKey(sheikhId, bitrate, surahNumber)];
  if (!rec) return false;
  const meta = getSurahMeta(surahNumber);
  if (!meta) return false;
  return rec.complete || rec.ayahNumbers.length >= meta.ayahCount;
}

export function isSurahDownloadedAnyBitrate(
  index: QuranDownloadIndex,
  sheikhId: QuranReciterId,
  surahNumber: number
): boolean {
  return (
    isSurahFullyDownloaded(index, sheikhId, 64, surahNumber) ||
    isSurahFullyDownloaded(index, sheikhId, 128, surahNumber)
  );
}

export function isJuzFullyDownloaded(
  index: QuranDownloadIndex,
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  juzNumber: number
): boolean {
  const refs = getJuzAyahRange(juzNumber);
  if (refs.length === 0) return false;
  const bySurah = new Map<number, Set<number>>();
  for (const r of refs) {
    let set = bySurah.get(r.surahNumber);
    if (!set) {
      const rec = index.records[makeDownloadRecordKey(sheikhId, bitrate, r.surahNumber)];
      set = new Set(rec?.ayahNumbers ?? []);
      bySurah.set(r.surahNumber, set);
    }
    if (!set.has(r.ayahNumber)) return false;
  }
  return true;
}

export function getTotalDownloadedBytes(index: QuranDownloadIndex): number {
  let total = 0;
  for (const rec of Object.values(index.records)) {
    total += Number(rec.totalBytes) || 0;
  }
  return total;
}

export function listDownloadedSurahs(
  index: QuranDownloadIndex,
  sheikhId?: QuranReciterId
): DownloadedSurahRecord[] {
  return Object.values(index.records)
    .filter((rec) => rec.ayahNumbers.length > 0 && (!sheikhId || rec.sheikhId === sheikhId))
    .sort((a, b) => a.surahNumber - b.surahNumber || a.bitrate - b.bitrate);
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function persistAyahAudioBytes(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number,
  buffer: ArrayBuffer
): Promise<void> {
  const path = buildAyahFilePath(sheikhId, bitrate, surahNumber, ayahNumber);
  if (Capacitor.isNativePlatform()) {
    const base64 = arrayBufferToBase64(buffer);
    await Filesystem.writeFile({
      path,
      data: base64,
      directory: Directory.Data,
      recursive: true,
    });
    return;
  }

  if (typeof caches !== 'undefined') {
    const cache = await caches.open(WEB_AUDIO_CACHE_NAME);
    const key = buildWebCacheKey(sheikhId, bitrate, surahNumber, ayahNumber);
    const response = new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(buffer.byteLength),
      },
    });
    await cache.put(key, response);
  }
}

async function deleteAyahAudioFile(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number
): Promise<void> {
  const path = buildAyahFilePath(sheikhId, bitrate, surahNumber, ayahNumber);
  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.deleteFile({ path, directory: Directory.Data });
    } catch {
      // Ignore missing file
    }
    return;
  }

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(WEB_AUDIO_CACHE_NAME);
      await cache.delete(buildWebCacheKey(sheikhId, bitrate, surahNumber, ayahNumber));
    } catch {
      // Ignore
    }
  }
}

/**
 * Checks local persistent storage (Directory.Data on native, Cache API on Web/PWA)
 * and returns a playable URL (0 network data) if this Ayah is downloaded.
 */
export async function resolveLocalAyahAudioUrl(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number
): Promise<{ url: string; revoke?: () => void } | null> {
  const ratesToTry: QuranAudioBitrate[] = bitrate === 64 ? [64, 128] : [128, 64];

  for (const rate of ratesToTry) {
    const path = buildAyahFilePath(sheikhId, rate, surahNumber, ayahNumber);
    if (Capacitor.isNativePlatform()) {
      try {
        const stat = await Filesystem.stat({ path, directory: Directory.Data });
        if (stat && stat.size > 256 && stat.uri) {
          return { url: Capacitor.convertFileSrc(stat.uri) };
        }
      } catch {
        // Not downloaded at this bitrate
      }
    } else if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(WEB_AUDIO_CACHE_NAME);
        const match = await cache.match(buildWebCacheKey(sheikhId, rate, surahNumber, ayahNumber));
        if (match) {
          const blob = await match.blob();
          if (blob.size > 256) {
            const objUrl = URL.createObjectURL(blob);
            return {
              url: objUrl,
              revoke: () => URL.revokeObjectURL(objUrl),
            };
          }
        }
      } catch {
        // Not in web cache
      }
    }
  }

  return null;
}

async function fetchAyahAudioWithFallback(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  ayahNumber: number,
  globalAyahNumber: number,
  signal: AbortSignal
): Promise<ArrayBuffer> {
  const built = buildAyahAudioUrls(globalAyahNumber, sheikhId, bitrate);
  const candidates = [
    built.primary,
    buildEveryAyahUrl(surahNumber, ayahNumber, sheikhId, bitrate),
    built.fallback,
    bitrate === 64 ? buildEveryAyahUrl(surahNumber, ayahNumber, sheikhId, 128) : null,
  ].filter((u): u is string => typeof u === 'string' && u.startsWith('https://'));

  let lastErr: unknown = null;
  for (const url of candidates) {
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    try {
      const res = await fetch(url, { signal });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        if (buf.byteLength > 256) {
          return buf;
        }
      }
    } catch (err) {
      if (signal.aborted) throw err;
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('AUDIO_FETCH_FAILED');
}

export class QuranDownloadController {
  private abortController: AbortController | null = null;
  private paused = false;
  private pauseWaiters: Array<() => void> = [];
  private active = false;

  public isActive(): boolean {
    return this.active;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
    const waiters = this.pauseWaiters.splice(0);
    for (const w of waiters) w();
  }

  public cancel(): void {
    this.paused = false;
    const waiters = this.pauseWaiters.splice(0);
    for (const w of waiters) w();
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.active = false;
  }

  private async waitWhilePaused(signal: AbortSignal): Promise<void> {
    while (this.paused && !signal.aborted) {
      await new Promise<void>((resolve) => {
        this.pauseWaiters.push(resolve);
      });
    }
  }

  public async downloadItems(params: {
    scope: 'surah' | 'juz';
    targetId: number;
    sheikhId: QuranReciterId;
    bitrate: QuranAudioBitrate;
    labelAr: string;
    labelEn: string;
    items: Array<{ surahNumber: number; ayahNumber: number; globalAyahNumber: number }>;
    onProgress: (progress: ActiveDownloadProgress | null) => void;
    onIndexUpdated: (index: QuranDownloadIndex) => void;
  }): Promise<{ completed: boolean; cancelled: boolean }> {
    this.cancel();
    const controller = new AbortController();
    this.abortController = controller;
    this.active = true;
    this.paused = false;

    const index = loadDownloadIndex();
    const total = params.items.length;
    let completed = 0;
    let bytesDownloaded = 0;

    const emit = (error?: string) => {
      params.onProgress({
        scope: params.scope,
        targetId: params.targetId,
        sheikhId: params.sheikhId,
        bitrate: params.bitrate,
        labelAr: params.labelAr,
        labelEn: params.labelEn,
        completed,
        total,
        bytesDownloaded,
        paused: this.paused,
        error,
      });
    };

    emit();

    try {
      for (const item of params.items) {
        if (controller.signal.aborted) {
          this.active = false;
          params.onProgress(null);
          return { completed: false, cancelled: true };
        }

        if (this.paused) {
          emit();
          await this.waitWhilePaused(controller.signal);
          if (controller.signal.aborted) {
            this.active = false;
            params.onProgress(null);
            return { completed: false, cancelled: true };
          }
          emit();
        }

        const key = makeDownloadRecordKey(params.sheikhId, params.bitrate, item.surahNumber);
        const existingRec = index.records[key];
        const alreadyHave = Boolean(existingRec?.ayahNumbers.includes(item.ayahNumber));

        if (!alreadyHave) {
          const buf = await fetchAyahAudioWithFallback(
            params.sheikhId,
            params.bitrate,
            item.surahNumber,
            item.ayahNumber,
            item.globalAyahNumber,
            controller.signal
          );
          await persistAyahAudioBytes(
            params.sheikhId,
            params.bitrate,
            item.surahNumber,
            item.ayahNumber,
            buf
          );
          bytesDownloaded += buf.byteLength;

          const meta = getSurahMeta(item.surahNumber);
          const nextAyahs = existingRec
            ? Array.from(new Set([...existingRec.ayahNumbers, item.ayahNumber])).sort((a, b) => a - b)
            : [item.ayahNumber];
          const nextBytes = (existingRec?.totalBytes ?? 0) + buf.byteLength;
          index.records[key] = {
            sheikhId: params.sheikhId,
            bitrate: params.bitrate,
            surahNumber: item.surahNumber,
            ayahNumbers: nextAyahs,
            totalBytes: nextBytes,
            complete: Boolean(meta && nextAyahs.length >= meta.ayahCount),
            updatedAt: Date.now(),
          };
          saveDownloadIndex(index);
          params.onIndexUpdated({ version: 1, records: { ...index.records } });
        }

        completed += 1;
        emit();
      }

      this.active = false;
      this.abortController = null;
      params.onProgress(null);
      return { completed: true, cancelled: false };
    } catch (err) {
      this.active = false;
      this.abortController = null;
      if (controller.signal.aborted) {
        params.onProgress(null);
        return { completed: false, cancelled: true };
      }
      const message = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
      emit(message);
      return { completed: false, cancelled: false };
    }
  }
}

export async function downloadSurahAudio(
  controller: QuranDownloadController,
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number,
  onProgress: (p: ActiveDownloadProgress | null) => void,
  onIndexUpdated: (idx: QuranDownloadIndex) => void
): Promise<{ completed: boolean; cancelled: boolean }> {
  const meta = getSurahMeta(surahNumber);
  if (!meta) return { completed: false, cancelled: true };
  const items: Array<{ surahNumber: number; ayahNumber: number; globalAyahNumber: number }> = [];
  for (let a = 1; a <= meta.ayahCount; a += 1) {
    const globalNum = getGlobalAyahNumber(surahNumber, a);
    if (globalNum !== null) {
      items.push({ surahNumber, ayahNumber: a, globalAyahNumber: globalNum });
    }
  }
  return controller.downloadItems({
    scope: 'surah',
    targetId: surahNumber,
    sheikhId,
    bitrate,
    labelAr: `سورة ${meta.nameAr}`,
    labelEn: `Surah ${meta.nameEn}`,
    items,
    onProgress,
    onIndexUpdated,
  });
}

export async function downloadJuzAudio(
  controller: QuranDownloadController,
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  juzNumber: number,
  onProgress: (p: ActiveDownloadProgress | null) => void,
  onIndexUpdated: (idx: QuranDownloadIndex) => void
): Promise<{ completed: boolean; cancelled: boolean }> {
  const items = getJuzAyahRange(juzNumber);
  if (items.length === 0) return { completed: false, cancelled: true };
  return controller.downloadItems({
    scope: 'juz',
    targetId: juzNumber,
    sheikhId,
    bitrate,
    labelAr: `الجزء ${juzNumber}`,
    labelEn: `Juz ${juzNumber}`,
    items,
    onProgress,
    onIndexUpdated,
  });
}

export async function deleteSurahAudio(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  surahNumber: number
): Promise<QuranDownloadIndex> {
  const index = loadDownloadIndex();
  const key = makeDownloadRecordKey(sheikhId, bitrate, surahNumber);
  const rec = index.records[key];
  const meta = getSurahMeta(surahNumber);
  const ayahList = rec?.ayahNumbers?.length
    ? rec.ayahNumbers
    : Array.from({ length: meta?.ayahCount ?? 0 }, (_, i) => i + 1);

  for (const ayahNum of ayahList) {
    await deleteAyahAudioFile(sheikhId, bitrate, surahNumber, ayahNum);
  }

  delete index.records[key];
  saveDownloadIndex(index);
  return { version: 1, records: { ...index.records } };
}

export async function deleteJuzAudio(
  sheikhId: QuranReciterId,
  bitrate: QuranAudioBitrate,
  juzNumber: number
): Promise<QuranDownloadIndex> {
  const index = loadDownloadIndex();
  const refs = getJuzAyahRange(juzNumber);
  const grouped = new Map<number, Set<number>>();
  for (const r of refs) {
    let set = grouped.get(r.surahNumber);
    if (!set) {
      set = new Set<number>();
      grouped.set(r.surahNumber, set);
    }
    set.add(r.ayahNumber);
  }

  for (const [surahNum, ayahsToRemove] of grouped.entries()) {
    for (const ayahNum of ayahsToRemove) {
      await deleteAyahAudioFile(sheikhId, bitrate, surahNum, ayahNum);
    }
    const key = makeDownloadRecordKey(sheikhId, bitrate, surahNum);
    const existing = index.records[key];
    if (existing) {
      const remaining = existing.ayahNumbers.filter((a) => !ayahsToRemove.has(a));
      if (remaining.length === 0) {
        delete index.records[key];
      } else {
        const ratio = remaining.length / Math.max(1, existing.ayahNumbers.length);
        index.records[key] = {
          ...existing,
          ayahNumbers: remaining,
          totalBytes: Math.round(existing.totalBytes * ratio),
          complete: false,
          updatedAt: Date.now(),
        };
      }
    }
  }

  saveDownloadIndex(index);
  return { version: 1, records: { ...index.records } };
}
