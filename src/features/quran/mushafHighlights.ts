// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import { recordGoalActivity } from '../gamification/goalsEngine';

export type HifzHighlightColor = 'focus' | 'reviewing' | 'mastered';

export const MUSHAF_HIGHLIGHTS_STORAGE_KEY = 'tb.mushafHighlights.v1';
export const MUSHAF_HIGHLIGHTS_UPDATED_EVENT = 'tb:mushaf-highlights-updated';
const IDB_NAME = 'tb-mushaf-highlights-v1';
const IDB_STORE = 'highlights';

export interface MushafHighlightsState {
  version: 1;
  /** Keyed by `${surah}:${ayah}` */
  byAyah: Record<string, HifzHighlightColor>;
  reviewedPages: number[];
}

export function ayahHighlightKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`;
}

export function createDefaultHighlightsState(): MushafHighlightsState {
  return {
    version: 1,
    byAyah: {},
    reviewedPages: [],
  };
}

function writeIdbBackup(state: MushafHighlightsState): void {
  try {
    if (typeof indexedDB === 'undefined') return;
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(state, 'state');
      } catch {
        // Ignore IDB transaction errors
      }
    };
  } catch {
    // Ignore IDB unavailability
  }
}

export function loadMushafHighlights(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): MushafHighlightsState {
  const defaults = createDefaultHighlightsState();
  try {
    const raw = storage?.getItem(MUSHAF_HIGHLIGHTS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<MushafHighlightsState>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    const byAyah: Record<string, HifzHighlightColor> = {};
    if (parsed.byAyah && typeof parsed.byAyah === 'object') {
      for (const [k, v] of Object.entries(parsed.byAyah)) {
        if (v === 'focus' || v === 'reviewing' || v === 'mastered') {
          byAyah[k] = v;
        }
      }
    }
    const reviewedPages = Array.isArray(parsed.reviewedPages)
      ? Array.from(
          new Set(
            parsed.reviewedPages.filter(
              (p): p is number => typeof p === 'number' && Number.isFinite(p) && p >= 1 && p <= 604
            )
          )
        )
      : [];
    return {
      version: 1,
      byAyah,
      reviewedPages,
    };
  } catch {
    return defaults;
  }
}

export function saveMushafHighlights(
  state: MushafHighlightsState,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): MushafHighlightsState {
  try {
    storage?.setItem(MUSHAF_HIGHLIGHTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  writeIdbBackup(state);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MUSHAF_HIGHLIGHTS_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

export function setAyahHighlight(
  surah: number,
  ayah: number,
  color: HifzHighlightColor | null,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): MushafHighlightsState {
  const prev = loadMushafHighlights(storage);
  const key = ayahHighlightKey(surah, ayah);
  const nextByAyah = { ...prev.byAyah };
  const wasMastered = nextByAyah[key] === 'mastered';

  if (color === null) {
    delete nextByAyah[key];
  } else {
    nextByAyah[key] = color;
  }

  const next: MushafHighlightsState = {
    ...prev,
    byAyah: nextByAyah,
  };
  saveMushafHighlights(next, storage);

  if (color === 'mastered' && !wasMastered && typeof window !== 'undefined' && window.localStorage) {
    recordGoalActivity('general', 1, { pointsPerUnit: 8 });
  }
  return next;
}

export function markMushafPageReviewed(
  pageNumber: number,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage()
): MushafHighlightsState {
  const prev = loadMushafHighlights(storage);
  const already = prev.reviewedPages.includes(pageNumber);
  const next: MushafHighlightsState = {
    ...prev,
    reviewedPages: already ? prev.reviewedPages : [...prev.reviewedPages, pageNumber],
  };
  saveMushafHighlights(next, storage);
  if (!already && typeof window !== 'undefined' && window.localStorage) {
    recordGoalActivity('mushaf', 1);
  }
  return next;
}

export function getMushafMasteryStats(state: MushafHighlightsState): {
  focusCount: number;
  reviewingCount: number;
  masteredCount: number;
  reviewedPagesCount: number;
} {
  let focusCount = 0;
  let reviewingCount = 0;
  let masteredCount = 0;
  for (const val of Object.values(state.byAyah)) {
    if (val === 'focus') focusCount += 1;
    else if (val === 'reviewing') reviewingCount += 1;
    else if (val === 'mastered') masteredCount += 1;
  }
  return {
    focusCount,
    reviewingCount,
    masteredCount,
    reviewedPagesCount: state.reviewedPages.length,
  };
}

export function useMushafHighlights() {
  const [highlights, setHighlights] = useState<MushafHighlightsState>(() => loadMushafHighlights());

  useEffect(() => {
    const refresh = () => setHighlights(loadMushafHighlights());
    window.addEventListener(MUSHAF_HIGHLIGHTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(MUSHAF_HIGHLIGHTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const updateHighlight = useCallback(
    (surah: number, ayah: number, color: HifzHighlightColor | null) => {
      const next = setAyahHighlight(surah, ayah, color);
      setHighlights(next);
      return next;
    },
    []
  );

  const markPageReviewed = useCallback((page: number) => {
    const next = markMushafPageReviewed(page);
    setHighlights(next);
    return next;
  }, []);

  return {
    highlights,
    stats: getMushafMasteryStats(highlights),
    updateHighlight,
    markPageReviewed,
  };
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
