// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { clampMushafPage } from './mushafPageMap';
import { getSurahMeta } from './hifzEngine';

/**
 * Compact tuple for a contiguous slice of an Ayah on a specific Madinah Mushaf line.
 * [surah, ayah, textUthmani, hasEndMarker, startWordIdx, totalAyahWords]
 */
export type MushafLineSegment = readonly [
  surah: number,
  ayah: number,
  text: string,
  hasEndMarker: 0 | 1,
  startWordIdx: number,
  totalAyahWords: number,
];

/**
 * A single physical line slot (1..15, or 1..8 on pages 1-2) of the King Fahd Complex
 * 15-line Madinah Mushaf (Hafs).
 * - kind 0: Ornamental Surah header banner
 * - kind 1: Basmalah line
 * - kind 2: Ayah word segments
 */
export type MushafLineEntry =
  | readonly [lineNumber: number, kind: 0, surahNumber: number]
  | readonly [lineNumber: number, kind: 1, surahNumber: number]
  | readonly [lineNumber: number, kind: 2, segments: readonly MushafLineSegment[]];

export type MushafPageLines = readonly MushafLineEntry[];

export type MushafShardId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

type MushafShardData = Record<string, MushafPageLines>;

const shardCache = new Map<MushafShardId, MushafShardData>();
const inflightShards = new Map<MushafShardId, Promise<MushafShardData | null>>();

export function getShardIdForPage(page: number): MushafShardId {
  const safe = clampMushafPage(page);
  return Math.min(8, Math.floor((safe - 1) / 76) + 1) as MushafShardId;
}

async function importShard(shardId: MushafShardId): Promise<MushafShardData | null> {
  let mod: { default?: unknown } | undefined;
  switch (shardId) {
    case 1:
      mod = (await import('./shards/mushaf-lines-1.json')) as { default?: unknown } | undefined;
      break;
    case 2:
      mod = (await import('./shards/mushaf-lines-2.json')) as { default?: unknown } | undefined;
      break;
    case 3:
      mod = (await import('./shards/mushaf-lines-3.json')) as { default?: unknown } | undefined;
      break;
    case 4:
      mod = (await import('./shards/mushaf-lines-4.json')) as { default?: unknown } | undefined;
      break;
    case 5:
      mod = (await import('./shards/mushaf-lines-5.json')) as { default?: unknown } | undefined;
      break;
    case 6:
      mod = (await import('./shards/mushaf-lines-6.json')) as { default?: unknown } | undefined;
      break;
    case 7:
      mod = (await import('./shards/mushaf-lines-7.json')) as { default?: unknown } | undefined;
      break;
    case 8:
      mod = (await import('./shards/mushaf-lines-8.json')) as { default?: unknown } | undefined;
      break;
  }
  const data = mod?.default;
  return data && typeof data === 'object' ? (data as MushafShardData) : null;
}

export function getMushafPageLinesSync(page: number): MushafPageLines | null {
  const safe = clampMushafPage(page);
  const shard = shardCache.get(getShardIdForPage(safe));
  return shard?.[String(safe)] ?? null;
}

export async function loadMushafShard(shardId: MushafShardId): Promise<MushafShardData | null> {
  const cached = shardCache.get(shardId);
  if (cached) return cached;

  const inflight = inflightShards.get(shardId);
  if (inflight) return inflight;

  const promise = (async (): Promise<MushafShardData | null> => {
    try {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const data = await importShard(shardId);
          if (data) {
            shardCache.set(shardId, data);
            return data;
          }
        } catch (err) {
          if (attempt === 2) {
            console.error(`[mushafLineMap] Failed to load shard ${shardId}:`, err);
          }
        }
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 150 * (attempt + 1)));
        }
      }
      return null;
    } finally {
      inflightShards.delete(shardId);
    }
  })();

  inflightShards.set(shardId, promise);
  return promise;
}

export async function loadMushafPageLines(page: number): Promise<MushafPageLines | null> {
  const safe = clampMushafPage(page);
  const sync = getMushafPageLinesSync(safe);
  if (sync) return sync;
  const shard = await loadMushafShard(getShardIdForPage(safe));
  return shard?.[String(safe)] ?? null;
}

export function prefetchAdjacentMushafShards(page: number): void {
  const safe = clampMushafPage(page);
  const currentShard = getShardIdForPage(safe);
  const nextShard = getShardIdForPage(Math.min(604, safe + 3));
  const prevShard = getShardIdForPage(Math.max(1, safe - 3));
  if (nextShard !== currentShard) void loadMushafShard(nextShard);
  if (prevShard !== currentShard) void loadMushafShard(prevShard);
}

/**
 * In the printed King Fahd Complex 15-line Madinah Mushaf:
 * - Pages 1 & 2 (Al-Fatihah & Al-Baqarah 1-5) are centered inside the ornamental opening frame.
 * - On Pages 3-604, full lines are edge-to-edge RTL justified, while short final lines of a
 *   Surah (or sparse lines with <= 3 words) are centered so words never stretch awkwardly.
 */
export function isCenteredMushafLine(page: number, entry: MushafLineEntry): boolean {
  if (page <= 2) return true;
  if (entry[1] !== 2) return true;

  const segments = entry[2];
  if (segments.length === 0) return true;

  let wordCount = 0;
  for (const seg of segments) {
    if (seg[2].trim().length > 0) {
      wordCount += seg[2].trim().split(/\s+/).length;
    }
  }
  if (wordCount <= 3) return true;

  const lastSeg = segments[segments.length - 1];
  const lastSurahMeta = getSurahMeta(lastSeg[0]);
  const endsSurah =
    lastSeg[3] === 1 &&
    lastSurahMeta !== undefined &&
    lastSeg[1] === lastSurahMeta.ayahCount;

  return endsSurah && wordCount <= 5;
}

/**
 * Returns the exact number of fixed visual line slots for a Madinah Mushaf page:
 * - Pages 1 & 2: 8 lines (opening ornamental pages)
 * - Pages 3..604: strictly 15 lines
 */
export function getExpectedLineSlotCount(page: number): number {
  return clampMushafPage(page) <= 2 ? 8 : 15;
}
