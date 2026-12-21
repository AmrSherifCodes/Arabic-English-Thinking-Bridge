// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState, useCallback } from 'react';

export type ThemeId =
  | 'midnight-navy'
  | 'warm-daylight'
  | 'amoled-obsidian'
  | 'alexandria-sea-breeze'
  | 'midnight-gold'
  | 'warm-parchment'
  | 'chemistry-neon-dark'
  | 'olive-academic'
  | 'daylight-cyan'
  | 'midnight-cyan'
  | 'noir-mono'
  | 'royal-emerald';

export const THEME_STORAGE_KEY = 'tb.theme.v10';
export const LAST_DARK_THEME_KEY = 'tb.lastDarkTheme.v14';
export const THEME_UPDATED_EVENT = 'tb:theme-updated';

export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentLip: string;
  accentInk: string;
  accentSoft: string;
  fever: string;
  gold: string;
  goldGlow: string;
  goldInk: string;
  border: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  cost: number;
  freeForPro?: boolean;
  isDark: boolean;
  tokens: ThemeTokens;
}

export const THEME_CATALOG: ThemeDefinition[] = [
  {
    id: 'midnight-navy',
    nameAr: 'حبر دافئ (ليلي)',
    nameEn: 'Warm Ink (Dark)',
    descAr: 'حبر داكن وإسبريسو دافئ مع تيراكوتا وأخضر زيتوني هادئ للعين',
    descEn: 'Warm espresso dark ink with terracotta primary and muted sage-emerald',
    cost: 0,
    isDark: true,
    tokens: {
      bg: '#141210',
      surface: '#1E1B18',
      surface2: '#282420',
      ink: '#F6EFE6',
      inkMuted: '#C5BCB1',
      accent: '#EB8459',
      accentLip: '#B8542C',
      accentInk: '#141210',
      accentSoft: 'rgba(235, 132, 89, 0.15)',
      fever: '#62B88C',
      gold: '#EBB254',
      goldGlow: '#F4C675',
      goldInk: '#141210',
      border: '#3D3630',
    },
  },
  {
    id: 'warm-daylight',
    nameAr: 'ورق مصري دافئ (الافتراضي)',
    nameEn: 'Warm Egyptian Paper (Default)',
    descAr: 'خلفية ورقية كريمية دافئة بحبر داكن وتيراكوتا وزيتوني مريح للعين',
    descEn: 'Warm cream paper with deep ink, terracotta primary & calm olive accent',
    cost: 0,
    isDark: false,
    tokens: {
      bg: '#F7F3EA',
      surface: '#FFFDF8',
      surface2: '#EFE9DC',
      ink: '#1C1917',
      inkMuted: '#4A4641',
      accent: '#A33D16',
      accentLip: '#7D2D0E',
      accentInk: '#FFFDF8',
      accentSoft: 'rgba(163, 61, 22, 0.09)',
      fever: '#235D3F',
      gold: '#9A4407',
      goldGlow: '#B45309',
      goldInk: '#FFFDF8',
      border: '#D9D0BA',
    },
  },
  {
    id: 'amoled-obsidian',
    nameAr: 'أسود أوبسيديان OLED',
    nameEn: 'AMOLED Obsidian',
    descAr: 'أسود عميق فائق الراحة لشاشات OLED والتعلم الليلي',
    descEn: 'Ultra-deep obsidian dark crafted for OLED screens and zero glare',
    cost: 0,
    isDark: true,
    tokens: {
      bg: '#05070B',
      surface: '#0F141E',
      surface2: '#172030',
      ink: '#F8FAFC',
      inkMuted: '#CBD5E1',
      accent: '#10B981',
      accentLip: '#059669',
      accentInk: '#05070B',
      accentSoft: 'rgba(16, 185, 129, 0.16)',
      fever: '#22D3EE',
      gold: '#F59E0B',
      goldGlow: '#FBBF24',
      goldInk: '#05070B',
      border: 'rgba(148, 163, 184, 0.16)',
    },
  },
  {
    id: 'alexandria-sea-breeze',
    nameAr: 'نسيم بحر الإسكندرية',
    nameEn: 'Alexandria Sea Breeze',
    descAr: 'ثيم نهاري مستوحى من متوسط الإسكندرية بدرجات الفيروز الهادئة',
    descEn: 'Bright Mediterranean coastal palette in crisp cyan and amber',
    cost: 120,
    isDark: false,
    tokens: {
      bg: '#F4F9FC',
      surface: '#FFFFFF',
      surface2: '#E6F2F8',
      ink: '#0F172A',
      inkMuted: '#475569',
      accent: '#0E7490',
      accentLip: '#155E75',
      accentInk: '#FFFFFF',
      accentSoft: 'rgba(14, 116, 144, 0.12)',
      fever: '#0284C7',
      gold: '#D97706',
      goldGlow: '#F59E0B',
      goldInk: '#FFFFFF',
      border: 'rgba(14, 116, 144, 0.18)',
    },
  },
  {
    id: 'midnight-gold',
    nameAr: 'ذهب منتصف الليل',
    nameEn: 'Midnight Gold',
    descAr: 'أناقة ليلية ملكية بلمسات ذهبية دافئة وتباين واضح',
    descEn: 'Royal midnight slate accented with warm gold highlights',
    cost: 150,
    isDark: true,
    tokens: {
      bg: '#090C15',
      surface: '#121728',
      surface2: '#1B233D',
      ink: '#F8FAFC',
      inkMuted: '#CBD5E1',
      accent: '#F59E0B',
      accentLip: '#D97706',
      accentInk: '#090C15',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      fever: '#34D399',
      gold: '#FBBF24',
      goldGlow: '#FDE68A',
      goldInk: '#090C15',
      border: 'rgba(245, 158, 11, 0.22)',
    },
  },
  {
    id: 'warm-parchment',
    nameAr: 'رقاع المصحف الدافئة',
    nameEn: 'Warm Parchment',
    descAr: 'ألوان ورقية تراثية مريحة للقراءة الطويلة والحفظ',
    descEn: 'Scholarly cream parchment inspired by classic manuscripts',
    cost: 120,
    isDark: false,
    tokens: {
      bg: '#FBF6EC',
      surface: '#FFFDF8',
      surface2: '#F3EADA',
      ink: '#1C1917',
      inkMuted: '#57534E',
      accent: '#047857',
      accentLip: '#065F46',
      accentInk: '#FFFFFF',
      accentSoft: 'rgba(4, 120, 87, 0.12)',
      fever: '#0F766E',
      gold: '#B45309',
      goldGlow: '#D97706',
      goldInk: '#FFFFFF',
      border: 'rgba(120, 86, 42, 0.18)',
    },
  },
  {
    id: 'chemistry-neon-dark',
    nameAr: 'مختبر الكيمياء الليلي',
    nameEn: 'Chemistry Neon Dark',
    descAr: 'ثيم علمي مستوحى من معامل الكيمياء بدرجات السيان والزمرد',
    descEn: 'Dark scientific lab theme with crisp cyan and emerald',
    cost: 180,
    isDark: true,
    tokens: {
      bg: '#071018',
      surface: '#0E1C28',
      surface2: '#152A3B',
      ink: '#F0FDFA',
      inkMuted: '#94A3B8',
      accent: '#06B6D4',
      accentLip: '#0891B2',
      accentInk: '#04131B',
      accentSoft: 'rgba(6, 182, 212, 0.16)',
      fever: '#10B981',
      gold: '#F59E0B',
      goldGlow: '#FBBF24',
      goldInk: '#071018',
      border: 'rgba(6, 182, 212, 0.22)',
    },
  },
  {
    id: 'olive-academic',
    nameAr: 'الأكاديمي الزيتوني',
    nameEn: 'Olive Academic',
    descAr: 'طابع جامعي هادئ بألوان الزيتون والورق الطبيعي للمذاكرة',
    descEn: 'Calm academic olive and ivory theme built for deep study',
    cost: 140,
    isDark: false,
    tokens: {
      bg: '#F6F8F3',
      surface: '#FFFFFF',
      surface2: '#E9EFE2',
      ink: '#1A2E05',
      inkMuted: '#4D5E3C',
      accent: '#3F6212',
      accentLip: '#365314',
      accentInk: '#FFFFFF',
      accentSoft: 'rgba(63, 98, 18, 0.12)',
      fever: '#0F766E',
      gold: '#B45309',
      goldGlow: '#D97706',
      goldInk: '#FFFFFF',
      border: 'rgba(63, 98, 18, 0.18)',
    },
  },
];

export const THEME_MAP: Record<ThemeId, ThemeDefinition> = {
  'midnight-navy': THEME_CATALOG[0],
  'warm-daylight': THEME_CATALOG[1],
  'amoled-obsidian': THEME_CATALOG[2],
  'alexandria-sea-breeze': THEME_CATALOG[3],
  'midnight-gold': THEME_CATALOG[4],
  'warm-parchment': THEME_CATALOG[5],
  'chemistry-neon-dark': THEME_CATALOG[6],
  'olive-academic': THEME_CATALOG[7],
  // Legacy aliases preserved seamlessly
  'daylight-cyan': THEME_CATALOG[1],
  'midnight-cyan': THEME_CATALOG[0],
  'noir-mono': THEME_CATALOG[2],
  'royal-emerald': THEME_CATALOG[0],
};

const VALID_THEME_IDS = new Set<string>(Object.keys(THEME_MAP));

export function isValidThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value);
}

export function getSavedThemeId(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(raw)) {
      if (raw === 'daylight-cyan') return 'warm-daylight';
      if (raw === 'midnight-cyan' || raw === 'royal-emerald') return 'midnight-navy';
      if (raw === 'noir-mono') return 'amoled-obsidian';
      return raw;
    }
    const legacy = localStorage.getItem('tb.theme.v1');
    if (legacy === 'noir-mono') return 'amoled-obsidian';
  } catch {
    // Ignore storage errors
  }
  return 'warm-daylight';
}

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  const def = THEME_MAP[themeId] || THEME_MAP['warm-daylight'];
  const root = document.documentElement;

  root.setAttribute('data-theme', def.id);
  if (def.isDark) {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }

  root.style.setProperty('--bg', def.tokens.bg);
  root.style.setProperty('--fg', def.tokens.ink);
  root.style.setProperty('--surface', def.tokens.surface);
  root.style.setProperty('--surface-2', def.tokens.surface2);
  root.style.setProperty('--ink', def.tokens.ink);
  root.style.setProperty('--ink-muted', def.tokens.inkMuted);
  root.style.setProperty('--accent', def.tokens.accent);
  root.style.setProperty('--accent-lip', def.tokens.accentLip);
  root.style.setProperty('--accent-ink', def.tokens.accentInk);
  root.style.setProperty('--accent-soft', def.tokens.accentSoft);
  root.style.setProperty('--fever', def.tokens.fever);
  root.style.setProperty('--fever-lip', def.isDark ? '#3B825E' : '#17412B');
  root.style.setProperty('--fever-soft', def.isDark ? 'rgba(98, 184, 140, 0.15)' : 'rgba(35, 93, 63, 0.10)');
  root.style.setProperty('--gold', def.tokens.gold);
  root.style.setProperty('--gold-glow', def.tokens.goldGlow);
  root.style.setProperty('--gold-ink', def.tokens.goldInk);
  root.style.setProperty('--gold-soft', def.isDark ? 'rgba(235, 178, 84, 0.15)' : 'rgba(154, 68, 7, 0.10)');
  root.style.setProperty('--danger', def.isDark ? '#F87171' : '#B91C1C');
  root.style.setProperty('--danger-soft', def.isDark ? 'rgba(248, 113, 113, 0.15)' : 'rgba(185, 28, 28, 0.10)');
  root.style.setProperty('--color-danger', def.isDark ? '#F87171' : '#B91C1C');
  root.style.setProperty('--color-success', def.tokens.fever);
  root.style.setProperty('--border', def.tokens.border);
  root.style.setProperty('--text', def.tokens.ink);
  root.style.setProperty('--muted', def.tokens.inkMuted);
  root.style.setProperty('--color-bg', def.tokens.bg);
  root.style.setProperty('--color-surface', def.tokens.surface);
  root.style.setProperty('--color-surface-2', def.tokens.surface2);
  root.style.setProperty('--color-border', def.tokens.border);
  root.style.setProperty('--color-text', def.tokens.ink);
  root.style.setProperty('--color-text-soft', def.tokens.inkMuted);
  root.style.setProperty('--color-muted', def.tokens.inkMuted);
  root.style.setProperty('--color-primary', def.tokens.accent);
  root.style.setProperty('--color-on-primary', def.tokens.accentInk);

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', def.tokens.bg);
  }
}

export function setActiveTheme(themeId: ThemeId): ThemeId {
  const def = THEME_MAP[themeId] || THEME_MAP['warm-daylight'];
  const safeId: ThemeId = def.id;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, safeId);
    if (def.isDark) {
      localStorage.setItem(LAST_DARK_THEME_KEY, safeId);
    }
  } catch {
    // Ignore storage errors
  }
  applyThemeToDocument(safeId);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_UPDATED_EVENT, { detail: safeId }));
  }
  return safeId;
}

export function toggleLightDarkTheme(): ThemeId {
  const current = getSavedThemeId();
  const def = THEME_MAP[current] || THEME_MAP['midnight-navy'];
  if (def.isDark) {
    return setActiveTheme('warm-daylight');
  }
  let lastDark: ThemeId = 'midnight-navy';
  try {
    const savedDark = localStorage.getItem(LAST_DARK_THEME_KEY);
    if (isValidThemeId(savedDark) && THEME_MAP[savedDark].isDark) {
      lastDark = savedDark;
    }
  } catch {
    // Ignore storage errors
  }
  return setActiveTheme(lastDark);
}

export function initTheme(): ThemeId {
  const saved = getSavedThemeId();
  applyThemeToDocument(saved);
  return saved;
}

export function useThemeStore() {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => getSavedThemeId());

  useEffect(() => {
    applyThemeToDocument(themeId);
  }, [themeId]);

  useEffect(() => {
    const handleCustom = (event: Event) => {
      const detail = (event as CustomEvent<ThemeId>).detail;
      if (isValidThemeId(detail)) {
        setThemeIdState(THEME_MAP[detail].id);
      } else {
        setThemeIdState(getSavedThemeId());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) {
        setThemeIdState(getSavedThemeId());
      }
    };
    window.addEventListener(THEME_UPDATED_EVENT, handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(THEME_UPDATED_EVENT, handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const selectTheme = useCallback((nextId: ThemeId) => {
    const applied = setActiveTheme(nextId);
    setThemeIdState(applied);
  }, []);

  const toggleLightDark = useCallback(() => {
    const applied = toggleLightDarkTheme();
    setThemeIdState(applied);
    return applied;
  }, []);

  const activeDef = THEME_MAP[themeId] || THEME_MAP['warm-daylight'];

  return {
    themeId: activeDef.id,
    isDark: activeDef.isDark,
    theme: activeDef,
    themes: THEME_CATALOG,
    selectTheme,
    toggleLightDark,
  };
}
