// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type {
  GrammaticalCase,
  NahwAcademyState,
  NahwLevelProgress,
  PickableCase,
  SarfDerivative,
  SarfRootPreset,
} from './types';

export const NAHW_STORAGE_KEY = 'tb.nahwAcademyState';
export const NAHW_TOTAL_LEVELS = 10;
export const BOSS_INITIAL_SHIELDS = 3;
export const BOSS_PASS_THRESHOLD = 4; // Need at least 4/5 or survive with shields > 0

export interface CaseStyleMeta {
  id: GrammaticalCase;
  labelAr: string;
  shortAr: string;
  hex: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  ringClass: string;
  dotClass: string;
  quickMeaning: string;
}

export const CASE_STYLE_MAP: Record<GrammaticalCase, CaseStyleMeta> = {
  marfu: {
    id: 'marfu',
    labelAr: 'مَرفُوع',
    shortAr: 'مرفوع',
    hex: '#10B981',
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-400/45',
    ringClass: 'ring-emerald-400/60',
    dotClass: 'bg-emerald-400',
    quickMeaning: 'حالة القوة والأصل (مبتدأ، خبر، فاعل، مضارع لم يسبقه ناصب ولا جازم)',
  },
  mansub: {
    id: 'mansub',
    labelAr: 'مَنصُوب',
    shortAr: 'منصوب',
    hex: '#F59E0B',
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-400/45',
    ringClass: 'ring-amber-400/60',
    dotClass: 'bg-amber-400',
    quickMeaning: 'حالة التأثّر والتفصيل (مفعول به، خبر كان، اسم إنّ، حال، تمييز، مضارع منصوب)',
  },
  majrur: {
    id: 'majrur',
    labelAr: 'مَجرُور',
    shortAr: 'مجرور',
    hex: '#38BDF8',
    textClass: 'text-sky-300',
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-400/45',
    ringClass: 'ring-sky-400/60',
    dotClass: 'bg-sky-400',
    quickMeaning: 'حالة الإضافة والجر (بعد حرف جر، أو مضاف إليه)',
  },
  majzum: {
    id: 'majzum',
    labelAr: 'مَجزُوم',
    shortAr: 'مجزوم',
    hex: '#FB7185',
    textClass: 'text-rose-300',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-400/45',
    ringClass: 'ring-rose-400/60',
    dotClass: 'bg-rose-400',
    quickMeaning: 'خاص بالفعل المضارع فقط بعد أدوات الجزم (لَمْ، لا الناهية، لام الأمر، أدوات الشرط)',
  },
  mabni: {
    id: 'mabni',
    labelAr: 'مَبنِيّ / حَرف',
    shortAr: 'مبني',
    hex: '#94A3B8',
    textClass: 'text-slate-200',
    bgClass: 'bg-slate-400/10',
    borderClass: 'border-slate-400/30',
    ringClass: 'ring-slate-300/50',
    dotClass: 'bg-slate-400',
    quickMeaning: 'حركته ثابتة لا تتغير مهما تغيّر مكانه (الحروف، الماضي، الأمر، الضمائر)',
  },
};

export const PICKABLE_CASES: PickableCase[] = ['marfu', 'mansub', 'majrur', 'majzum'];

export function createEmptyLevelProgress(): NahwLevelProgress {
  return {
    conceptsDone: false,
    pickerDone: false,
    bossCompleted: false,
    bestBossScore: 0,
    bestShieldsLeft: 0,
  };
}

export function createInitialNahwState(): NahwAcademyState {
  return {
    version: 1,
    unlockedLevelId: 1,
    totalNahwXp: 0,
    levels: {},
    lastActiveLevelId: 1,
  };
}

export function loadNahwState(storage?: Storage): NahwAcademyState {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return createInitialNahwState();
    const raw = store.getItem(NAHW_STORAGE_KEY);
    if (!raw) return createInitialNahwState();
    const parsed = JSON.parse(raw) as Partial<NahwAcademyState>;
    if (!parsed || typeof parsed !== 'object') return createInitialNahwState();
    const unlocked =
      typeof parsed.unlockedLevelId === 'number' && parsed.unlockedLevelId >= 1 && parsed.unlockedLevelId <= NAHW_TOTAL_LEVELS
        ? Math.floor(parsed.unlockedLevelId)
        : 1;
    const totalXp = typeof parsed.totalNahwXp === 'number' && parsed.totalNahwXp >= 0 ? Math.floor(parsed.totalNahwXp) : 0;
    const lastActive =
      typeof parsed.lastActiveLevelId === 'number' && parsed.lastActiveLevelId >= 1 && parsed.lastActiveLevelId <= NAHW_TOTAL_LEVELS
        ? Math.floor(parsed.lastActiveLevelId)
        : unlocked;
    const levels: Record<number, NahwLevelProgress> = {};
    if (parsed.levels && typeof parsed.levels === 'object') {
      for (const [k, v] of Object.entries(parsed.levels)) {
        const num = Number(k);
        if (Number.isInteger(num) && num >= 1 && num <= NAHW_TOTAL_LEVELS && v && typeof v === 'object') {
          levels[num] = {
            conceptsDone: Boolean(v.conceptsDone),
            pickerDone: Boolean(v.pickerDone),
            bossCompleted: Boolean(v.bossCompleted),
            bestBossScore: typeof v.bestBossScore === 'number' ? Math.max(0, Math.min(5, v.bestBossScore)) : 0,
            bestShieldsLeft: typeof v.bestShieldsLeft === 'number' ? Math.max(0, Math.min(BOSS_INITIAL_SHIELDS, v.bestShieldsLeft)) : 0,
            completedAtISO: typeof v.completedAtISO === 'string' ? v.completedAtISO : undefined,
          };
        }
      }
    }
    return {
      version: 1,
      unlockedLevelId: unlocked,
      totalNahwXp: totalXp,
      levels,
      lastActiveLevelId: lastActive,
    };
  } catch {
    return createInitialNahwState();
  }
}

export function saveNahwState(state: NahwAcademyState, storage?: Storage): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(NAHW_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function getLevelProgress(state: NahwAcademyState, levelId: number): NahwLevelProgress {
  return state.levels[levelId] ?? createEmptyLevelProgress();
}

export function isLevelUnlocked(state: NahwAcademyState, levelId: number): boolean {
  return levelId <= state.unlockedLevelId;
}

export function markStageCompleted(
  state: NahwAcademyState,
  levelId: number,
  stage: 'concepts' | 'picker'
): { nextState: NahwAcademyState; xpAwarded: number } {
  const prev = getLevelProgress(state, levelId);
  const alreadyDone = stage === 'concepts' ? prev.conceptsDone : prev.pickerDone;
  const xpAwarded = alreadyDone ? 0 : stage === 'concepts' ? 15 : 25;

  const updatedLevel: NahwLevelProgress = {
    ...prev,
    conceptsDone: stage === 'concepts' ? true : prev.conceptsDone,
    pickerDone: stage === 'picker' ? true : prev.pickerDone,
  };

  const nextState: NahwAcademyState = {
    ...state,
    totalNahwXp: state.totalNahwXp + xpAwarded,
    lastActiveLevelId: levelId,
    levels: {
      ...state.levels,
      [levelId]: updatedLevel,
    },
  };

  return { nextState, xpAwarded };
}

export interface BossCompletionResult {
  passed: boolean;
  xpAwarded: number;
  unlockedNextLevel: boolean;
  nextState: NahwAcademyState;
}

export function recordBossResult(
  state: NahwAcademyState,
  levelId: number,
  correctCount: number,
  shieldsLeft: number,
  levelXpReward: number,
  nowISO: string = new Date().toISOString()
): BossCompletionResult {
  const prev = getLevelProgress(state, levelId);
  const passed = shieldsLeft > 0 && correctCount >= 3;
  const firstClear = passed && !prev.bossCompleted;
  const xpAwarded = firstClear ? levelXpReward : passed ? Math.round(levelXpReward * 0.25) : 0;

  const nextUnlocked =
    passed && levelId >= state.unlockedLevelId && levelId < NAHW_TOTAL_LEVELS
      ? levelId + 1
      : state.unlockedLevelId;

  const updatedLevel: NahwLevelProgress = {
    ...prev,
    bossCompleted: prev.bossCompleted || passed,
    bestBossScore: Math.max(prev.bestBossScore, correctCount),
    bestShieldsLeft: Math.max(prev.bestShieldsLeft, passed ? shieldsLeft : 0),
    completedAtISO: prev.completedAtISO ?? (passed ? nowISO : undefined),
  };

  const nextState: NahwAcademyState = {
    ...state,
    unlockedLevelId: nextUnlocked,
    totalNahwXp: state.totalNahwXp + xpAwarded,
    lastActiveLevelId: levelId,
    levels: {
      ...state.levels,
      [levelId]: updatedLevel,
    },
  };

  return {
    passed,
    xpAwarded,
    unlockedNextLevel: nextUnlocked > state.unlockedLevelId,
    nextState,
  };
}

export function getMasteryStats(state: NahwAcademyState): {
  completedLevels: number;
  totalLevels: number;
  percent: number;
} {
  let completedLevels = 0;
  for (let i = 1; i <= NAHW_TOTAL_LEVELS; i++) {
    if (state.levels[i]?.bossCompleted) completedLevels++;
  }
  return {
    completedLevels,
    totalLevels: NAHW_TOTAL_LEVELS,
    percent: Math.round((completedLevels / NAHW_TOTAL_LEVELS) * 100),
  };
}

/**
 * Dynamically generates 6 core Arabic morphological derivatives (الميزان الصرفي)
 * from any valid triliteral root [ف, ع, ل].
 */
export function generateSarfForms(
  letters: [string, string, string],
  options?: Partial<Pick<SarfRootPreset, 'presentMiddleVowel' | 'makanMiddleVowel' | 'famousNoun' | 'famousNounPattern' | 'famousNounMeaning'>>
): SarfDerivative[] {
  const [f, a, l] = letters;
  const FATHA = '\u064E';
  const DAMMA = '\u064F';
  const KASRA = '\u0650';
  const SUKUN = '\u0652';

  const presentVowel = options?.presentMiddleVowel ?? DAMMA;
  const makanVowel = options?.makanMiddleVowel ?? FATHA;

  const past = `${f}${FATHA}${a}${FATHA}${l}${FATHA}`;
  const present = `ي${FATHA}${f}${SUKUN}${a}${presentVowel}${l}${DAMMA}`;
  const ismFail = `${f}${FATHA}ا${a}${KASRA}${l}`;
  const ismMaful = `م${FATHA}${f}${SUKUN}${a}${DAMMA}و${l}`;
  const ismMakan = `م${FATHA}${f}${SUKUN}${a}${makanVowel}${l}`;
  const famousWord = options?.famousNoun ?? `${f}${KASRA}${a}${FATHA}ا${l}`;
  const famousPattern = options?.famousNounPattern ?? 'فِعَال';
  const famousHint = options?.famousNounMeaning ?? 'اسم مشتق أو مصدر شائع من نفس الجذر';

  return [
    {
      id: 'past',
      label: 'الفعل الماضي',
      pattern: 'فَعَلَ',
      word: past,
      egyptianHint: 'الحدث اللي خلص بالفعل في الماضي — أساس الميزان الصرفي.',
      rootLetters: letters,
    },
    {
      id: 'present',
      label: 'الفعل المضارع',
      pattern: presentVowel === DAMMA ? 'يَفْعُلُ' : presentVowel === KASRA ? 'يَفْعِلُ' : 'يَفْعَلُ',
      word: present,
      egyptianHint: 'الحاجة اللي بتحصل دلوقتي أو لسه هتحصل — زودنا ياء المضارعة في الأول.',
      rootLetters: letters,
    },
    {
      id: 'ism-fail',
      label: 'اسم الفاعل',
      pattern: 'فَاعِل',
      word: ismFail,
      egyptianHint: 'الشخص اللي بيعمل الفعل! بتزود «ألف» بعد الحرف الأول وتكسر الحرف التاني.',
      rootLetters: letters,
    },
    {
      id: 'ism-maful',
      label: 'اسم المفعول',
      pattern: 'مَفْعُول',
      word: ismMaful,
      egyptianHint: 'الحاجة اللي اتعمل عليها الفعل! بتحط «مـ» في الأول و«و» قبل الحرف الأخير.',
      rootLetters: letters,
    },
    {
      id: 'ism-makan',
      label: 'اسم المكان / الزمان',
      pattern: makanVowel === KASRA ? 'مَفْعِل' : 'مَفْعَل',
      word: ismMakan,
      egyptianHint: 'المكان أو الوقت اللي بيحصل فيه الفعل — زي مَكْتَب (مكان الكتابة) ومَلْعَب.',
      rootLetters: letters,
    },
    {
      id: 'famous',
      label: 'المصدر / الاسم المشهور',
      pattern: famousPattern,
      word: famousWord,
      egyptianHint: famousHint,
      rootLetters: letters,
    },
  ];
}

/**
 * Strips Arabic diacritics and spaces to extract 3 Arabic letters for custom root testing.
 */
export function parseCustomArabicRoot(input: string): [string, string, string] | null {
  const cleaned = input
    .replace(/[\u064B-\u065F\u0670\s\-–—_.,،]/g, '')
    .trim();
  const arabicLetters = Array.from(cleaned).filter((ch) => /[\u0621-\u064A]/.test(ch));
  if (arabicLetters.length !== 3) return null;
  return [arabicLetters[0], arabicLetters[1], arabicLetters[2]];
}
