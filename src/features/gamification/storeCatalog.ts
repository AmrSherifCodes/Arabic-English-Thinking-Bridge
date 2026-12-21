// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import { loadEconomyState, saveEconomyState } from './economy';

export const STORE_STORAGE_KEY = 'tb.store.v1';
export const STORE_UPDATED_EVENT = 'tb:store-updated';

export type MushafBorderId =
  | 'classic-gold'
  | 'andalusian-emerald'
  | 'ottoman-royal'
  | 'alexandria-horizon'
  | 'clean-minimal';

export type AcademicTitleId =
  | 'bridge-learner'
  | 'chem-researcher'
  | 'hafiz-master'
  | 'lab-star'
  | 'nahw-knight'
  | 'polyglot-envoy'
  | 'monthly-champion';

export type BonusPackId = 'speed-organic-drill' | 'c1-rhetoric-challenge';

export interface MushafBorderDef {
  id: MushafBorderId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  previewColor: string;
  cost: number;
}

export interface AcademicTitleDef {
  id: AcademicTitleId;
  nameAr: string;
  nameEn: string;
  badge: string;
  cost: number;
}

export interface BonusPackDef {
  id: BonusPackId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  icon: string;
  cost: number;
}

export const MUSHAF_BORDERS: readonly MushafBorderDef[] = [
  {
    id: 'classic-gold',
    nameAr: 'الإطار الذهبي الكلاسيكي',
    nameEn: 'Classic Gold Frame',
    descAr: 'زخرفة المدينة التقليدية بخط مزدوج ووقار هادئ',
    descEn: 'Traditional double-line Madani gold border',
    previewColor: '#F59E0B',
    cost: 0,
  },
  {
    id: 'clean-minimal',
    nameAr: 'بسيط بدون زخرفة',
    nameEn: 'Minimalist Clean',
    descAr: 'إطار رفيع هادئ يركز ١٠٠٪ على الآيات',
    descEn: 'Clean hairline frame for distraction-free focus',
    previewColor: '#94A3B8',
    cost: 0,
  },
  {
    id: 'andalusian-emerald',
    nameAr: 'الزخرفة الأندلسية الزمردية',
    nameEn: 'Andalusian Emerald',
    descAr: 'حدود زمردية مريحة مستوحاة من مصاحف قرطبة',
    descEn: 'Emerald border inspired by Andalusian manuscripts',
    previewColor: '#10B981',
    cost: 90,
  },
  {
    id: 'ottoman-royal',
    nameAr: 'التذهيب العثماني الملكي',
    nameEn: 'Ottoman Royal Gilt',
    descAr: 'تذهيب ثلاثي الطبقات لإطلالة مصحف المتحف',
    descEn: 'Triple-layered museum gilt ornamental border',
    previewColor: '#FBBF24',
    cost: 140,
  },
  {
    id: 'alexandria-horizon',
    nameAr: 'أفق الإسكندرية اللازوردي',
    nameEn: 'Alexandria Azure Horizon',
    descAr: 'حدود لازوردية هادئة مستوحاة من بحر الإسكندرية ومكتبتها',
    descEn: 'Calm Mediterranean azure border inspired by Alexandria',
    previewColor: '#38BDF8',
    cost: 160,
  },
];

export const ACADEMIC_TITLES: readonly AcademicTitleDef[] = [
  { id: 'bridge-learner', nameAr: 'جسر اللغات', nameEn: 'Language Bridger', badge: '🌉', cost: 0 },
  { id: 'chem-researcher', nameAr: 'باحث كيمياء', nameEn: 'Chemistry Researcher', badge: '⚗️', cost: 80 },
  { id: 'hafiz-master', nameAr: 'حافظ متقن', nameEn: 'Master Hafiz', badge: '📖', cost: 100 },
  { id: 'lab-star', nameAr: 'نجم المعمل', nameEn: 'Lab Star', badge: '🔬', cost: 120 },
  { id: 'nahw-knight', nameAr: 'فارس النحو', nameEn: 'Grammar Knight', badge: '✒️', cost: 90 },
  { id: 'polyglot-envoy', nameAr: 'سفير اللغات', nameEn: 'Polyglot Envoy', badge: '🌍', cost: 180 },
  { id: 'monthly-champion', nameAr: 'بطل الشهر', nameEn: 'Monthly Champion', badge: '👑', cost: 250 },
];

export const BONUS_CHALLENGE_PACKS: readonly BonusPackDef[] = [
  {
    id: 'speed-organic-drill',
    nameAr: 'تحدي الكيمياء العضوية السريع',
    nameEn: 'Organic Functional Group Sprint',
    descAr: 'يفتح وسام وتحدي تمييز المجموعات الوظيفية الفوري',
    descEn: 'Unlocks fast organic functional-group mastery badge',
    icon: '🧪',
    cost: 110,
  },
  {
    id: 'c1-rhetoric-challenge',
    nameAr: 'حزمة بلاغة C1 المتقدمة',
    nameEn: 'C1 Rhetoric Precision Pack',
    descAr: 'يفتح وسام البلاغة والتراكيب الأكاديمية في الشهادة',
    descEn: 'Unlocks academic rhetoric honor on your student report',
    icon: '🎓',
    cost: 130,
  },
];

export interface StoreCatalogState {
  version: 1;
  unlockedBorders: MushafBorderId[];
  equippedBorder: MushafBorderId;
  unlockedTitles: AcademicTitleId[];
  equippedTitle: AcademicTitleId;
  unlockedBonusPacks: BonusPackId[];
}

export function createDefaultStoreState(): StoreCatalogState {
  return {
    version: 1,
    unlockedBorders: ['classic-gold', 'clean-minimal'],
    equippedBorder: 'classic-gold',
    unlockedTitles: ['bridge-learner'],
    equippedTitle: 'bridge-learner',
    unlockedBonusPacks: [],
  };
}

export function loadStoreState(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): StoreCatalogState {
  const defaults = createDefaultStoreState();
  try {
    const raw = storage?.getItem(STORE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoreCatalogState>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    const unlockedBorders = Array.isArray(parsed.unlockedBorders)
      ? Array.from(new Set<MushafBorderId>(['classic-gold', 'clean-minimal', ...parsed.unlockedBorders]))
      : defaults.unlockedBorders;
    const equippedBorder: MushafBorderId =
      parsed.equippedBorder && unlockedBorders.includes(parsed.equippedBorder)
        ? parsed.equippedBorder
        : 'classic-gold';

    const unlockedTitles = Array.isArray(parsed.unlockedTitles)
      ? Array.from(new Set<AcademicTitleId>(['bridge-learner', ...parsed.unlockedTitles]))
      : defaults.unlockedTitles;
    const equippedTitle: AcademicTitleId =
      parsed.equippedTitle && unlockedTitles.includes(parsed.equippedTitle)
        ? parsed.equippedTitle
        : 'bridge-learner';

    const unlockedBonusPacks = Array.isArray(parsed.unlockedBonusPacks)
      ? Array.from(new Set<BonusPackId>(parsed.unlockedBonusPacks))
      : [];

    return {
      version: 1,
      unlockedBorders,
      equippedBorder,
      unlockedTitles,
      equippedTitle,
      unlockedBonusPacks,
    };
  } catch {
    return defaults;
  }
}

export function saveStoreState(
  state: StoreCatalogState,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): StoreCatalogState {
  try {
    storage?.setItem(STORE_STORAGE_KEY, JSON.stringify(state));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

function spendBridgeCoins(cost: number, reasonAr: string, reasonEn: string): boolean {
  if (cost <= 0) return true;
  const econ = loadEconomyState();
  if (econ.coins < cost) return false;
  saveEconomyState({
    ...econ,
    coins: econ.coins - cost,
    coinHistory: [
      {
        id: `tx-store-${Date.now()}`,
        delta: -cost,
        reasonAr,
        reasonEn,
        timestampISO: new Date().toISOString(),
      },
      ...econ.coinHistory,
    ].slice(0, 40),
  });
  return true;
}

export function purchaseOrEquipMushafBorder(borderId: MushafBorderId): {
  ok: boolean;
  state: StoreCatalogState;
} {
  const prev = loadStoreState();
  const def = MUSHAF_BORDERS.find((b) => b.id === borderId);
  if (!def) return { ok: false, state: prev };
  if (prev.unlockedBorders.includes(borderId)) {
    const next = saveStoreState({ ...prev, equippedBorder: borderId });
    return { ok: true, state: next };
  }
  if (!spendBridgeCoins(def.cost, `إطار مصحف: ${def.nameAr}`, `Mushaf border: ${def.nameEn}`)) {
    return { ok: false, state: prev };
  }
  const next = saveStoreState({
    ...prev,
    unlockedBorders: [...prev.unlockedBorders, borderId],
    equippedBorder: borderId,
  });
  return { ok: true, state: next };
}

export function purchaseOrEquipAcademicTitle(titleId: AcademicTitleId): {
  ok: boolean;
  state: StoreCatalogState;
} {
  const prev = loadStoreState();
  const def = ACADEMIC_TITLES.find((t) => t.id === titleId);
  if (!def) return { ok: false, state: prev };
  if (prev.unlockedTitles.includes(titleId)) {
    const next = saveStoreState({ ...prev, equippedTitle: titleId });
    return { ok: true, state: next };
  }
  if (!spendBridgeCoins(def.cost, `لقب أكاديمي: ${def.nameAr}`, `Title: ${def.nameEn}`)) {
    return { ok: false, state: prev };
  }
  const next = saveStoreState({
    ...prev,
    unlockedTitles: [...prev.unlockedTitles, titleId],
    equippedTitle: titleId,
  });
  return { ok: true, state: next };
}

export function purchaseBonusPack(packId: BonusPackId): {
  ok: boolean;
  state: StoreCatalogState;
} {
  const prev = loadStoreState();
  const def = BONUS_CHALLENGE_PACKS.find((p) => p.id === packId);
  if (!def || prev.unlockedBonusPacks.includes(packId)) {
    return { ok: Boolean(def), state: prev };
  }
  if (!spendBridgeCoins(def.cost, `تحدي إضافي: ${def.nameAr}`, `Bonus Pack: ${def.nameEn}`)) {
    return { ok: false, state: prev };
  }
  const next = saveStoreState({
    ...prev,
    unlockedBonusPacks: [...prev.unlockedBonusPacks, packId],
  });
  return { ok: true, state: next };
}

export function useStoreCatalog() {
  const [store, setStore] = useState<StoreCatalogState>(() => loadStoreState());

  useEffect(() => {
    const refresh = () => setStore(loadStoreState());
    window.addEventListener(STORE_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(STORE_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const selectBorder = useCallback((id: MushafBorderId) => {
    const res = purchaseOrEquipMushafBorder(id);
    setStore(res.state);
    return res;
  }, []);

  const selectTitle = useCallback((id: AcademicTitleId) => {
    const res = purchaseOrEquipAcademicTitle(id);
    setStore(res.state);
    return res;
  }, []);

  const buyBonusPack = useCallback((id: BonusPackId) => {
    const res = purchaseBonusPack(id);
    setStore(res.state);
    return res;
  }, []);

  return {
    store,
    equippedTitleDef:
      ACADEMIC_TITLES.find((t) => t.id === store.equippedTitle) || ACADEMIC_TITLES[0],
    selectBorder,
    selectTitle,
    buyBonusPack,
  };
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
