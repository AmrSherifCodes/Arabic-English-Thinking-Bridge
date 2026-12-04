import fs from 'node:fs';
import path from 'node:path';

const quranDir = path.resolve('public/data/quran');
const outFile = path.resolve('src/features/quran/mushafPageMap.ts');

/**
 * Generates exact Madani Mushaf 604-page boundaries from public/data/quran/1..114.json
 */
const pagesMap = new Map();
let totalAyahs = 0;

for (let surahNum = 1; surahNum <= 114; surahNum += 1) {
  const raw = fs.readFileSync(path.join(quranDir, `${surahNum}.json`), 'utf8');
  const surah = JSON.parse(raw);
  for (const ayah of surah.ayahs) {
    totalAyahs += 1;
    const p = Number(ayah.page);
    if (!Number.isFinite(p) || p < 1 || p > 604) {
      throw new Error(`Invalid page ${ayah.page} in surah ${surahNum} ayah ${ayah.numberInSurah}`);
    }
    if (!pagesMap.has(p)) {
      pagesMap.set(p, {
        page: p,
        juz: Number(ayah.juz) || 1,
        segments: [],
      });
    }
    const entry = pagesMap.get(p);
    const segs = entry.segments;
    const lastSeg = segs[segs.length - 1];
    if (lastSeg && lastSeg.surah === surahNum) {
      lastSeg.endAyah = ayah.numberInSurah;
    } else {
      segs.push({
        surah: surahNum,
        startAyah: ayah.numberInSurah,
        endAyah: ayah.numberInSurah,
      });
    }
  }
}

if (pagesMap.size !== 604) {
  throw new Error(`Expected 604 pages, found ${pagesMap.size}`);
}

const entries = [];
for (let p = 1; p <= 604; p += 1) {
  const entry = pagesMap.get(p);
  // Compute approximate Madani Hizb (1..60): 20 pages per Juz -> 10 pages per Hizb (approx, Juz 1 = Hizb 1-2)
  const hizb = Math.min(60, Math.max(1, Math.ceil((p - 1) / 10.06) || 1));
  entries.push({
    page: p,
    juz: entry.juz,
    hizb,
    segments: entry.segments,
  });
}

const tsContent = `// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
// Auto-generated deterministically from public/data/quran/1..114.json (${totalAyahs} ayahs across 604 Madani pages).

export const MUSHAF_TOTAL_PAGES = 604;

export interface MushafPageSegment {
  readonly surah: number;
  readonly startAyah: number;
  readonly endAyah: number;
}

export interface MushafPageEntry {
  readonly page: number;
  readonly juz: number;
  readonly hizb: number;
  readonly segments: readonly MushafPageSegment[];
}

export const MUSHAF_PAGES: readonly MushafPageEntry[] = ${JSON.stringify(entries)};

export function clampMushafPage(page: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.min(MUSHAF_TOTAL_PAGES, Math.floor(page)));
}

export function getMushafPageMeta(page: number): MushafPageEntry {
  const safe = clampMushafPage(page);
  return MUSHAF_PAGES[safe - 1];
}

export function findPageForSurahAyah(surahNumber: number, ayahNumber = 1): number {
  for (const entry of MUSHAF_PAGES) {
    for (const seg of entry.segments) {
      if (seg.surah === surahNumber && ayahNumber >= seg.startAyah && ayahNumber <= seg.endAyah) {
        return entry.page;
      }
    }
  }
  const firstSeg = MUSHAF_PAGES.find((e) => e.segments.some((s) => s.surah === surahNumber));
  return firstSeg ? firstSeg.page : 1;
}
`;

fs.writeFileSync(outFile, tsContent, 'utf8');
console.log(`Generated ${outFile} with ${entries.length} pages and ${totalAyahs} ayahs.`);
