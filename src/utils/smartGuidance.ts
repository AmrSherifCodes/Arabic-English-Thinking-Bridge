// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Pure screen-aware guidance copy and auto-audio preference store for the
 * "Never Static, Never Stuck" Living Guidance & Auto-Assist Engine.
 */

export const AUDIO_GUIDE_AUTO_KEY = 'tb.audioGuideAuto.v1';
export const AUDIO_GUIDE_UPDATED_EVENT = 'tb:audio-guide-updated';
export const DEFAULT_IDLE_NUDGE_MS = 7000;

export interface ScreenGuidanceCopy {
  screenKey: string;
  nudgeAr: string;
  nudgeEn: string;
  spokenAr: string;
  spokenEn: string;
  primarySelectors: readonly string[];
}

const SCREEN_GUIDANCE_MAP: Record<string, ScreenGuidanceCopy> = {
  picker: {
    screenKey: 'picker',
    nudgeAr: 'ابدأ من هنا — دوس على الزرار الأخضر عشان تبدأ أول دقيقتين',
    nudgeEn: 'Start right here — tap the green button for your first 2 minutes',
    spokenAr: 'أهلاً بيك في جسر التفكير! دوس على الزرار الأخضر اللي فوق عشان تبدأ تتعلم إنجليزي من الصفر بالصوت والصور، أو اختار أي قسم يعجبك من تحت.',
    spokenEn: 'Welcome to Thinking Bridge! Tap the green button at the top to start your first 2 minutes, or pick any learning section below.',
    primarySelectors: ['[data-testid="home-hero-cta"]', '[data-testid="module-picker-start"]', '[data-testid="module-tile-languages"]'],
  },
  launcher: {
    screenKey: 'launcher',
    nudgeAr: 'دوس على أي قسم عشان تكمّل تعلمك من غير أي تسجيل',
    nudgeEn: 'Tap any section card to jump straight in — zero sign-up needed',
    spokenAr: 'دوس على الزرار الأخضر عشان تكمل الإنجليزي، أو اختار أي قسم من أقسامك زي المصحف أو محو الأمية.',
    spokenEn: 'Tap the green button to continue Languages, or open any of your saved sections.',
    primarySelectors: ['[data-testid="home-hero-cta"]', '[data-testid="home-resume-chip"]', '[data-testid="module-tile-languages"]'],
  },
  shell: {
    screenKey: 'shell',
    nudgeAr: 'دوس على «ابدأ الآن» عشان تفتح درسك فوراً',
    nudgeEn: 'Tap "Start Now" to jump straight into your next lesson',
    spokenAr: 'ده مسارك التعليمي خطوة بخطوة. دوس على زرار ابدأ الآن الأخضر عشان تفتح الدرس، أو دوس على زرار الأقسام فوق لو عايز القاموس أو مصنع الاسم أو المصحف.',
    spokenEn: 'This is your learning path. Tap Start Now to open your lesson, or tap Sections at the top for Dictionary, Name Forge, or Quran.',
    primarySelectors: ['[data-testid="beacon-launch-active-level"]', '[data-testid="hud-modules-btn"]'],
  },
  lesson: {
    screenKey: 'lesson',
    nudgeAr: 'دوس على الكلمة الصح، أو دوس على 🔊 عشان تسمع النطق بالراحة',
    nudgeEn: 'Tap the right word, or tap 🔊 to hear it spoken slowly',
    spokenAr: 'اسمع الجملة الأول بالصوت البطيء، وبعدين دوس على الكلمات بالترتيب الصح. ولو وقفت في أي كلمة دوس على وريني الحل وهنحلها سوا.',
    spokenEn: 'Listen to the sentence first, then tap the words in order. If you get stuck, tap the hint button and we will solve it together.',
    primarySelectors: ['[data-testid="lesson-auto-guide-btn"]', '[data-testid="guided-rescue-show-btn"]'],
  },
  dictionary: {
    screenKey: 'dictionary',
    nudgeAr: 'اكتب أي كلمة هنا أو دوس على أي فئة عشان تسمع نطقها',
    nudgeEn: 'Type any word or tap a quick topic chip to hear it aloud',
    spokenAr: 'ده القاموس الناطق وبيشتغل بدون إنترنت. اكتب أي كلمة عربي أو إنجليزي في خانة البحث، أو دوس على أي زرار جاهز عشان تسمع النطق العادي والبطيء.',
    spokenEn: 'This is the offline Talking Dictionary. Type any word or tap a starter chip to hear normal and slow pronunciation.',
    primarySelectors: ['input[type="text"]'],
  },
  quran: {
    screenKey: 'quran',
    nudgeAr: 'دوس على أي آية عشان تسمعها أو تلونها للحفظ',
    nudgeEn: 'Tap any Ayah to listen, bookmark, or track memorization',
    spokenAr: 'أهلاً بيك في المصحف الشريف. دوس على أي آية عشان تسمع تلاوتها أو تحفظها، واسحب يمين وشمال عشان تقلب الصفحات.',
    spokenEn: 'Welcome to the Madani Mushaf. Tap any verse to listen or mark your Hifz progress.',
    primarySelectors: ['[data-testid="quran-play-btn"]', '[data-testid="mushaf-next-page"]'],
  },
  'name-forge': {
    screenKey: 'name-forge',
    nudgeAr: 'اختار اسمك أو اكتبه بالعربي وهنركّبه بالإنجليزي بالصوت',
    nudgeEn: 'Pick or type your Arabic name to forge it in English with audio',
    spokenAr: 'اكتب اسمك بالعربي أو اختار اسم من الأسماء الجاهزة، وهنسمعك نطقه بالإنجليزي ونركبه سوا خطوة بخطوة.',
    spokenEn: 'Type or choose your Arabic name and build it syllable by syllable in English.',
    primarySelectors: ['[data-testid="name-forge-view"] input', '[data-testid="name-forge-view"] button'],
  },
  'bubble-arcade': {
    screenKey: 'bubble-arcade',
    nudgeAr: 'دوس على الفقاعة اللي فيها المعنى الصح واسمع النطق',
    nudgeEn: 'Pop the bubble that matches the Arabic phrase!',
    spokenAr: 'اقرأ أو اسمع الجملة اللي فوق، ودوس على الفقاعة الصح من التلات فقاعات عشان تكسب نقاط.',
    spokenEn: 'Read or listen to the phrase at the top, then pop the matching bubble!',
    primarySelectors: ['[data-testid="bubble-arcade-view"] button'],
  },
  literacy: {
    screenKey: 'literacy',
    nudgeAr: 'دوس على أول مرحلة واسمع صوت الحرف وارسمه بإيدك',
    nudgeEn: 'Tap the first stage to hear each letter and trace it',
    spokenAr: 'هنا بنتعلم القراءة والكتابة من أول حرف بالصوت والصور. دوس على المرحلة الأولى عشان تبدأ.',
    spokenEn: 'Learn Arabic reading and writing from letter one with voice guidance.',
    primarySelectors: ['button'],
  },
  preferences: {
    screenKey: 'preferences',
    nudgeAr: 'تقدر تكبّر الخط وتختار صوت سلمى أو شاكر من هنا',
    nudgeEn: 'Adjust font size, voice, and theme anytime from here',
    spokenAr: 'من هنا تقدر تختار الفئة العمرية، وتكبر الخط، وتختار صوت سلمى أو شاكر، وتغير الألوان براحتك.',
    spokenEn: 'Customize your age track, font scale, Arabic voice, and theme here.',
    primarySelectors: ['[data-testid="arabic-voice-preview"]'],
  },
};

export function getScreenGuidanceCopy(screenKey: string): ScreenGuidanceCopy {
  return (
    SCREEN_GUIDANCE_MAP[screenKey] || {
      screenKey,
      nudgeAr: 'ابدأ من هنا — دوس على الزرار الرئيسي عشان نكمّل',
      nudgeEn: 'Start here — tap the main button to continue',
      spokenAr: 'أهلاً بيك! دوس على الزرار الرئيسي في الشاشة عشان تبدأ، ولو محتاج مساعدة في أي وقت دوس على اشرح لي.',
      spokenEn: 'Welcome! Tap the main button on screen to begin, or tap Explain anytime for guidance.',
      primarySelectors: ['button[data-guidance-primary="true"]', 'main button'],
    }
  );
}

export function isAudioGuideAutoEnabled(storage: Pick<Storage, 'getItem'> | null = safeStorage()): boolean {
  try {
    return storage?.getItem(AUDIO_GUIDE_AUTO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAudioGuideAutoEnabled(
  enabled: boolean,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): boolean {
  try {
    storage?.setItem(AUDIO_GUIDE_AUTO_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUDIO_GUIDE_UPDATED_EVENT, { detail: enabled }));
  }
  return enabled;
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
