// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { TargetLanguage } from '../../types';

export type StoryCefrKey = 'Pre-A0' | 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface StoryWorldChapter {
  levelKey: StoryCefrKey;
  chapterNumber: number;
  emoji: string;
  cityAr: string;
  cityEn: string;
  missionAr: string;
  missionEn: string;
  npcEmoji: string;
  npcRoleAr: string;
  npcRoleEn: string;
  tierBadgeAr: string;
  tierBadgeEn: string;
  /** Target response time (ms) for a Speed Critical Strike — tightens with CEFR level */
  speedTargetMs: number;
  /** Auto-advance delay (ms) after a correct answer in Standard/Pro Turbo Flow */
  autoAdvanceDelayMs: number;
  /** Bonus XP awarded for beating the speedTargetMs reflex bar */
  speedBonusXp: number;
  accentGradient: string;
}

const GERMAN_CHAPTERS: Record<StoryCefrKey, StoryWorldChapter> = {
  'Pre-A0': {
    levelKey: 'Pre-A0',
    chapterNumber: 1,
    emoji: '✈️',
    cityAr: 'بوابة مطار برلين (BER)',
    cityEn: 'Berlin Airport Gate (BER)',
    missionAr: 'اهبط بسلام، سلّم على أول ألماني، وعرّف بنفسك بثقة.',
    missionEn: 'Land safely, greet your first local, and introduce yourself.',
    npcEmoji: '🛂',
    npcRoleAr: 'ضابط الجوازات',
    npcRoleEn: 'Border Officer',
    tierBadgeAr: 'إحماء سريع · x2',
    tierBadgeEn: 'Fast Warmup · x2',
    speedTargetMs: 9000,
    autoAdvanceDelayMs: 900,
    speedBonusXp: 5,
    accentGradient: 'from-emerald-500/20 via-cyan-500/12 to-slate-900',
  },
  A0: {
    levelKey: 'A0',
    chapterNumber: 1,
    emoji: '✈️',
    cityAr: 'مطار برلين — أول خطوة',
    cityEn: 'Berlin Airport — First Contact',
    missionAr: 'عدّي الجوازات، احجز التاكسي، وابدأ أول حوار حقيقي بالألماني.',
    missionEn: 'Clear customs, grab a taxi, and nail your first German dialogue.',
    npcEmoji: '🛂',
    npcRoleAr: 'ضابط الجوازات',
    npcRoleEn: 'Airport Officer',
    tierBadgeAr: 'إحماء الأكشن · x2',
    tierBadgeEn: 'Action Warmup · x2',
    speedTargetMs: 8500,
    autoAdvanceDelayMs: 850,
    speedBonusXp: 5,
    accentGradient: 'from-emerald-500/20 via-cyan-500/12 to-slate-900',
  },
  A1: {
    levelKey: 'A1',
    chapterNumber: 2,
    emoji: '☕',
    cityAr: 'حي كرويتسبرج — برلين',
    cityEn: 'Kreuzberg District — Berlin',
    missionAr: 'اطلب قهوتك، اسأل عن المترو، وتصرّف في شوارع برلين لوحدك.',
    missionEn: 'Order coffee, navigate the U-Bahn, and handle Berlin street life.',
    npcEmoji: '☕',
    npcRoleAr: 'الباريستا الألماني',
    npcRoleEn: 'Berlin Barista',
    tierBadgeAr: 'وضع الكومبو · x3',
    tierBadgeEn: 'Combo Mode · x3',
    speedTargetMs: 7500,
    autoAdvanceDelayMs: 800,
    speedBonusXp: 8,
    accentGradient: 'from-amber-500/20 via-emerald-500/12 to-slate-900',
  },
  A2: {
    levelKey: 'A2',
    chapterNumber: 3,
    emoji: '🚆',
    cityAr: 'قطار ميونخ السريع (ICE)',
    cityEn: 'Munich Express (ICE Train)',
    missionAr: 'تجاوز مواقف السفر، المطاعم، وحجز الشقة بدون ارتباك.',
    missionEn: 'Handle travel hiccups, dining, and apartment hunting smoothly.',
    npcEmoji: '🚆',
    npcRoleAr: 'مُحصّل القطار',
    npcRoleEn: 'Train Conductor',
    tierBadgeAr: 'تحدي السرعة · x4',
    tierBadgeEn: 'Reflex Challenge · x4',
    speedTargetMs: 6500,
    autoAdvanceDelayMs: 750,
    speedBonusXp: 10,
    accentGradient: 'from-cyan-500/20 via-indigo-500/15 to-slate-900',
  },
  B1: {
    levelKey: 'B1',
    chapterNumber: 4,
    emoji: '🏢',
    cityAr: 'حي الأعمال — فرانكفورت',
    cityEn: 'Frankfurt Business Hub',
    missionAr: 'انجح في مقابلة العمل، ناقش فريقك، وعبّر عن رأيك بطلاقة.',
    missionEn: 'Ace your job interview, collaborate, and argue your point clearly.',
    npcEmoji: '💼',
    npcRoleAr: 'مدير التوظيف',
    npcRoleEn: 'Hiring Manager',
    tierBadgeAr: 'وضع الحافة ⚡ · x5',
    tierBadgeEn: 'Edge Mode ⚡ · x5',
    speedTargetMs: 5500,
    autoAdvanceDelayMs: 700,
    speedBonusXp: 12,
    accentGradient: 'from-indigo-500/22 via-violet-500/15 to-slate-900',
  },
  B2: {
    levelKey: 'B2',
    chapterNumber: 5,
    emoji: '🏛️',
    cityAr: 'جامعة ميونخ التقنية (TUM)',
    cityEn: 'TU Munich — Innovation Hall',
    missionAr: 'قدّم عرضك الاحترافي، تفاوض بذكاء، وافهم الكلام السريع.',
    missionEn: 'Deliver sharp presentations, negotiate, and catch native speed.',
    npcEmoji: '🎓',
    npcRoleAr: 'البروفيسور الألماني',
    npcRoleEn: 'Lead Professor',
    tierBadgeAr: 'الضغط العالي 🔥 · x5',
    tierBadgeEn: 'High Stakes 🔥 · x5',
    speedTargetMs: 5000,
    autoAdvanceDelayMs: 650,
    speedBonusXp: 15,
    accentGradient: 'from-violet-500/22 via-rose-500/12 to-slate-900',
  },
  C1: {
    levelKey: 'C1',
    chapterNumber: 6,
    emoji: '👑',
    cityAr: 'قمة برلين — الإتقان الكامل',
    cityEn: 'Berlin Summit — Native Mastery',
    missionAr: 'قُد الاجتماعات الكبرى وناظر بطلاقة كأهل اللغة تماماً.',
    missionEn: 'Lead executive summits and debate with native-level nuance.',
    npcEmoji: '👑',
    npcRoleAr: 'رئيس القمة',
    npcRoleEn: 'Summit Chair',
    tierBadgeAr: 'أسطورة الإتقان 👑',
    tierBadgeEn: 'Legend Tier 👑',
    speedTargetMs: 4500,
    autoAdvanceDelayMs: 650,
    speedBonusXp: 20,
    accentGradient: 'from-amber-500/25 via-rose-500/15 to-slate-900',
  },
};

const ENGLISH_CHAPTERS: Record<StoryCefrKey, StoryWorldChapter> = {
  'Pre-A0': {
    ...GERMAN_CHAPTERS['Pre-A0'],
    cityAr: 'بوابة مطار هيثرو — لندن',
    cityEn: 'London Heathrow Gate',
    missionAr: 'أول خطوة في لندن: سلّم بثقة وعرّف بنفسك بدون ترجمة حرفية.',
    missionEn: 'First step in London: greet confidently and introduce yourself.',
  },
  A0: {
    ...GERMAN_CHAPTERS.A0,
    cityAr: 'مطار هيثرو — أول حوار',
    cityEn: 'Heathrow Arrival — First Contact',
    missionAr: 'عدّي الجوازات، اطلب التاكسي، وابدأ التفكير بالإنجليزي مباشرة.',
    missionEn: 'Clear passport control, grab a cab, and think directly in English.',
  },
  A1: {
    ...GERMAN_CHAPTERS.A1,
    cityAr: 'وسط لندن — حي سوهو',
    cityEn: 'Central London — Soho',
    missionAr: 'اطلب قهوتك، اركب المترو، وتسوّق بثقة كاملة بالإنجليزي.',
    missionEn: 'Order coffee, ride the Tube, and navigate London like a local.',
    npcRoleAr: 'الباريستا اللندني',
    npcRoleEn: 'London Barista',
  },
  A2: {
    ...GERMAN_CHAPTERS.A2,
    cityAr: 'محطة كينجز كروس — السفر',
    cityEn: "King's Cross — City Explorer",
    missionAr: 'احجز تذاكرك، حل المشاكل اليومية، وكوّن صداقات حقيقية.',
    missionEn: 'Book tickets, solve daily surprises, and build real friendships.',
  },
  B1: {
    ...GERMAN_CHAPTERS.B1,
    cityAr: 'كناري وارف — حي المال',
    cityEn: 'Canary Wharf — Career Arena',
    missionAr: 'انجح في مقابلة العمل، ادخل الاجتماعات، وعبّر عن أفكارك بقوة.',
    missionEn: 'Win the job interview, speak up in meetings, and lead discussions.',
  },
  B2: {
    ...GERMAN_CHAPTERS.B2,
    cityAr: 'أكسفورد ومانهاتن — الإقناع',
    cityEn: 'Oxford & Manhattan — Persuasion',
    missionAr: 'تفاوض بذكاء، أتقن التعبيرات الطبيعية، وواجه المواقف الصعبة.',
    missionEn: 'Negotiate sharply, master natural idioms, and handle pressure.',
    npcRoleAr: 'المدير التنفيذي',
    npcRoleEn: 'Executive Director',
  },
  C1: {
    ...GERMAN_CHAPTERS.C1,
    cityAr: 'قمة القيادة العالمية',
    cityEn: 'Global Leadership Summit',
    missionAr: 'الطلاقة الكاملة في المناظرات والخطابة والإدارة الاحترافية.',
    missionEn: 'Command debates, keynotes, and executive strategy effortlessly.',
  },
};

export function normalizeStoryLevelKey(stageOrLevel?: string): StoryCefrKey {
  if (!stageOrLevel) return 'A1';
  const clean = stageOrLevel.trim();
  if (clean === 'Pre-A0') return 'Pre-A0';
  if (clean === 'A0') return 'A0';
  if (clean.startsWith('A1')) return 'A1';
  if (clean.startsWith('A2')) return 'A2';
  if (clean.startsWith('B1')) return 'B1';
  if (clean.startsWith('B2')) return 'B2';
  if (clean.startsWith('C1')) return 'C1';
  return 'A1';
}

export function getStoryWorldChapter(
  targetLang: TargetLanguage | string,
  stageOrLevel?: string
): StoryWorldChapter {
  const key = normalizeStoryLevelKey(stageOrLevel);
  if (targetLang === 'de') return GERMAN_CHAPTERS[key];
  return ENGLISH_CHAPTERS[key];
}

export interface GermanArticleShield {
  article: 'der' | 'die' | 'das';
  borderClass: string;
  badgeText: string;
}

/**
 * Live German Grammar Power-Up:
 * Color-codes German definite articles (der = sky/masculine, die = rose/feminine, das = emerald/neuter)
 * right on word chips so gender builds visual muscle memory automatically.
 */
export function getGermanArticleShield(word: string): GermanArticleShield | null {
  const clean = word.trim().toLowerCase().replace(/[.,!?؟،"'()]/g, '');
  if (clean === 'der' || clean === 'den' || clean === 'dem') {
    return {
      article: 'der',
      borderClass: 'border-sky-400/75 bg-sky-500/15 text-sky-100',
      badgeText: '♂',
    };
  }
  if (clean === 'die') {
    return {
      article: 'die',
      borderClass: 'border-rose-400/75 bg-rose-500/15 text-rose-100',
      badgeText: '♀',
    };
  }
  if (clean === 'das') {
    return {
      article: 'das',
      borderClass: 'border-emerald-400/75 bg-emerald-500/15 text-emerald-100',
      badgeText: '◆',
    };
  }
  return null;
}
