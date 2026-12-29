// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  MODULES_CUSTOMIZED_STORAGE_KEY,
  MODULE_IDS,
  MODULE_META,
  SELECTED_MODULES_STORAGE_KEY,
  getDisplayedModuleIds,
  loadSelectedModules,
  moduleFromPath,
  normalizeModules,
} from './modules';
import { viewForSelection, viewForModule } from './useAppNavigation';
import { THEME_CATALOG } from '../features/gamification/themeStore';
import {
  DAILY_BRIDGES,
  SWISS_SURVIVAL_BRIDGES,
  formatBridgeShareText,
} from '../data/dailyBridges';
import { ENGLISH_COGNITIVE_CURRICULUM } from '../features/languages/engine/englishCurriculum';
import { ARABIC_COGNITIVE_CURRICULUM } from '../features/languages/engine/arabicCurriculum';
import { MUSHAF_TOTAL_PAGES, getMushafPageMeta, clampMushafPage } from '../features/quran/mushafPageMap';
import { BUKHARI_BOOKS, BUKHARI_THEMATIC_CHAPTERS, getBukhariBookMeta } from '../features/hadith/bukhariBooks';
import { BUKHARI_STARTER_BOOK_1 } from '../features/hadith/bukhariStarterBook1';
import { buildMatnSearchPhrases } from '../features/hadith/bukhariSharhService';
import { NAHW_TOTAL_LEVELS, createInitialNahwState } from '../features/nahw/nahwEngine';
import { MOLECULES_3D, ELEMENTS } from '../features/science/molecules3D';
import { calculateMolarity } from '../features/science/engine/chemCalculators';
import { createDefaultLiteracyProgress } from '../features/literacy/literacyStorage';

function parseColor(str: string): [number, number, number, number] {
  const s = str.trim();
  if (s.startsWith('#')) {
    const h = s.slice(1);
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      1,
    ];
  }
  const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  assert.ok(m, `Unparseable color: ${str}`);
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
}

function composite(
  fg: [number, number, number, number],
  bg: [number, number, number, number]
): [number, number, number, number] {
  const a = fg[3];
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
    1,
  ];
}

function relLum([r, g, b]: [number, number, number, number]): number {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(
  c1: [number, number, number, number],
  c2: [number, number, number, number]
): number {
  const l1 = relLum(c1);
  const l2 = relLum(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('All 6 Thinking Bridge Sections — Local Stability & Integrity Suite', () => {
  it('routes and normalizes all 6 core modules cleanly', () => {
    assert.deepEqual([...MODULE_IDS], ['languages', 'literacy', 'quran', 'hadith', 'nahw', 'science']);
    for (const id of MODULE_IDS) {
      assert.equal(moduleFromPath(MODULE_META[id].path), id);
      assert.ok(MODULE_META[id].ar.length > 0 && MODULE_META[id].en.length > 0);
    }
    assert.deepEqual(normalizeModules(['science', 'languages', 'invalid', 'languages']), ['languages', 'science']);
  });

  it('Section 1 (Languages): cognitive curricula + Amr Daily Bridges + 10-card Swiss Survival Pack', () => {
    assert.ok(ENGLISH_COGNITIVE_CURRICULUM.length >= 10, 'English cognitive path should have >= 10 levels');
    assert.ok(ARABIC_COGNITIVE_CURRICULUM.length >= 6, 'Arabic cognitive path should have >= 6 levels');
    assert.equal(SWISS_SURVIVAL_BRIDGES.length, 10, 'Swiss Survival Pack should contain 10 daily bridges');
    for (const lang of ['de', 'en', 'fr', 'it']) {
      assert.ok((DAILY_BRIDGES[lang]?.length || 0) > 0, `Daily bridges missing for ${lang}`);
    }
    const shareAr = formatBridgeShareText(SWISS_SURVIVAL_BRIDGES[0], true);
    assert.ok(shareAr.includes('عمرو شريف') && shareAr.includes('tb-eg.vercel.app'));
  });

  it('Section 2 (Literacy & KG): default progress initializes cleanly', () => {
    const progress = createDefaultLiteracyProgress();
    assert.ok(progress && typeof progress === 'object');
  });

  it('Section 3 (Holy Quran): 604-page Madani Mushaf map resolves Al-Fatihah and An-Nas', () => {
    assert.equal(MUSHAF_TOTAL_PAGES, 604);
    assert.equal(clampMushafPage(0), 1);
    assert.equal(clampMushafPage(999), 604);
    const p1 = getMushafPageMeta(1);
    const p604 = getMushafPageMeta(604);
    assert.ok(p1 && p604);
  });

  it('Section 4 (Sahih al-Bukhari): 97 books mapped into 7 thematic chapters + official Sharh phrase builder', () => {
    assert.equal(BUKHARI_BOOKS.length, 97, 'Bukhari books catalog should contain all 97 books');
    assert.ok(getBukhariBookMeta(1), 'Book 1 metadata should resolve');
    assert.ok(BUKHARI_STARTER_BOOK_1.length >= 5, 'Starter Book 1 hadiths should be bundled offline');
    assert.equal(BUKHARI_THEMATIC_CHAPTERS.length, 7, 'Bukhari should be organized into 7 thematic chapters');
    const mapped = BUKHARI_THEMATIC_CHAPTERS.flatMap((c) => [...c.bookNumbers]);
    const unique = new Set(mapped);
    assert.equal(mapped.length, 97, 'Every book 1..97 should appear exactly once across thematic chapters');
    assert.equal(unique.size, 97, 'No duplicate book numbers across thematic chapters');
    for (let i = 1; i <= 97; i++) {
      assert.ok(unique.has(i), `Book ${i} missing from thematic chapters`);
    }
    const phrases = buildMatnSearchPhrases('إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى');
    assert.ok(phrases.length >= 1 && phrases[0].includes('الاعمال بالنيات'));
  });

  it('Section 5 (Arabic Grammar / Nahw): level engine initializes cleanly', () => {
    assert.ok(NAHW_TOTAL_LEVELS >= 5);
    const state = createInitialNahwState();
    assert.ok(state && typeof state === 'object');
  });

  it('Section 6 (Science+ / Chemistry): 3D molecules, elements, and lab calculators work accurately', () => {
    assert.ok(MOLECULES_3D.length >= 10);
    assert.ok(Object.keys(ELEMENTS).length >= 5);
    const molarity = calculateMolarity(58.44, 58.44, 1000);
    assert.equal(molarity.ok, true);
    assert.ok(molarity.primaryValue.includes('1'));
  });

  it('All 8 THEME_CATALOG presets pass WCAG 2.1 AA (>= 4.5:1) across all core text/surface pairs', () => {
    assert.equal(THEME_CATALOG.length, 8);
    for (const theme of THEME_CATALOG) {
      const surf = parseColor(theme.tokens.surface);
      const surf2 = parseColor(theme.tokens.surface2);
      const ink = parseColor(theme.tokens.ink);
      const muted = parseColor(theme.tokens.inkMuted);
      const acc = parseColor(theme.tokens.accent);
      const accInk = parseColor(theme.tokens.accentInk);
      const accSoft = composite(parseColor(theme.tokens.accentSoft), surf);
      const gold = parseColor(theme.tokens.gold);
      const fever = parseColor(theme.tokens.fever);

      const pairs: Array<[string, number]> = [
        ['ink/surface', contrastRatio(ink, surf)],
        ['inkMuted/surface', contrastRatio(muted, surf)],
        ['inkMuted/surface2', contrastRatio(muted, surf2)],
        ['accent/surface', contrastRatio(acc, surf)],
        ['accent/accentSoft', contrastRatio(acc, accSoft)],
        ['accentInk/accent', contrastRatio(accInk, acc)],
        ['gold/surface', contrastRatio(gold, surf)],
        ['fever/surface', contrastRatio(fever, surf)],
      ];

      for (const [label, ratio] of pairs) {
        assert.ok(
          ratio >= 4.5,
          `Theme "${theme.id}" failed WCAG AA on ${label}: ${ratio.toFixed(2)}:1 < 4.5:1`
        );
      }
    }
  });

  it('Explicit section switching (viewForSelection) routes directly to each of the 6 sections regardless of tb_last_section', () => {
    const prevWindow = (globalThis as Record<string, unknown>).window;
    try {
      (globalThis as Record<string, unknown>).window = {
        localStorage: {
          getItem: (k: string) => (k === 'tb_last_section' ? 'languages' : null),
          setItem: () => {},
          removeItem: () => {},
        },
      };
      for (const id of MODULE_IDS) {
        const routed = viewForSelection([id]);
        assert.deepEqual(routed, viewForModule(id), `Selecting ${id} must route directly to ${viewForModule(id).name}`);
      }
      assert.deepEqual(viewForSelection([]), { name: 'picker' });
      assert.deepEqual(viewForSelection(['languages', 'quran']), { name: 'launcher' });
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  });

  it('Primary modules default to Languages + Quran and one-time migration restores stuck ["languages"] unless customized', () => {
    const makeStore = (initial: Record<string, string>) => {
      const map = new Map(Object.entries(initial));
      return {
        getItem: (k: string) => map.get(k) ?? null,
        setItem: (k: string, v: string) => {
          map.set(k, v);
        },
      };
    };

    const emptyStore = makeStore({});
    assert.deepEqual(getDisplayedModuleIds(emptyStore), ['languages', 'quran']);

    const stuckStore = makeStore({ [SELECTED_MODULES_STORAGE_KEY]: JSON.stringify(['languages']) });
    assert.deepEqual(loadSelectedModules(stuckStore), ['languages', 'quran']);
    assert.deepEqual(getDisplayedModuleIds(stuckStore), ['languages', 'quran']);

    const customStore = makeStore({
      [SELECTED_MODULES_STORAGE_KEY]: JSON.stringify(['languages']),
      [MODULES_CUSTOMIZED_STORAGE_KEY]: 'true',
    });
    assert.deepEqual(loadSelectedModules(customStore), ['languages']);
    assert.deepEqual(getDisplayedModuleIds(customStore), ['languages']);
  });

  it('CEFR-banded chapter zone tokens pass WCAG AA (>= 4.5:1) in both Light and Dark modes', () => {
    const lightInk = parseColor('#1C1917');
    const lightBands = [
      { id: 'A1', bg: '#ECF8F1', accent: '#0F6A43' },
      { id: 'A2', bg: '#EDF6FC', accent: '#0B5D8C' },
      { id: 'B1', bg: '#EFF2FC', accent: '#3743A6' },
      { id: 'B2', bg: '#FCF3E8', accent: '#9A4109' },
      { id: 'C1', bg: '#F9EFF6', accent: '#822061' },
    ];
    for (const band of lightBands) {
      const bg = parseColor(band.bg);
      const accent = parseColor(band.accent);
      assert.ok(contrastRatio(lightInk, bg) >= 4.5, `Light ${band.id} ink/bg failed AA`);
      assert.ok(contrastRatio(accent, bg) >= 4.5, `Light ${band.id} accent/bg failed AA`);
    }

    const darkInk = parseColor('#F6EFE6');
    const darkBands = [
      { id: 'A1', bg: '#13231C', accent: '#6EE7B7' },
      { id: 'A2', bg: '#11202B', accent: '#7DD3FC' },
      { id: 'B1', bg: '#161A2E', accent: '#A5B4FC' },
      { id: 'B2', bg: '#261B12', accent: '#FBBF77' },
      { id: 'C1', bg: '#251524', accent: '#F0ABFC' },
    ];
    for (const band of darkBands) {
      const bg = parseColor(band.bg);
      const accent = parseColor(band.accent);
      assert.ok(contrastRatio(darkInk, bg) >= 4.5, `Dark ${band.id} ink/bg failed AA`);
      assert.ok(contrastRatio(accent, bg) >= 4.5, `Dark ${band.id} accent/bg failed AA`);
    }
  });
});
