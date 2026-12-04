// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type {
  ArabicNumeralItem,
  FatihaVerse,
  LetterFamily,
  ListeningQuizItem,
  LiteracyStageMeta,
  MaddGroup,
  ReadingSentence,
  StitchWord,
  StreetSignItem,
  TashkeelLesson,
} from '../types';

export const LITERACY_COACH_LINES = {
  hubWelcome:
    'أهلاً بيك في رحلة تعلّم القراءة والكتابة! خطوة بخطوة، ومن غير أي استعجال، هتقرأ وتكتب لوحدك. دوس على أي مرحلة عشان نبدأ.',
  stage1Intro:
    'أهلاً بيك! دوس على أي حرف عشان تسمع صوته، وبعدين ارسمه بإيدك على السبورة اللي تحت.',
  stage2Intro:
    'الحركات الصغيرة فوق وتحت الحرف بتغيّر صوته. اسمع الأمثلة، وبعدين جرّب اسمع الكلمة ودوس على الكلمة الصح.',
  stage3Intro:
    'الحروف العربية بتمسك إيد بعض عشان تعمل كلمة. دوس على كل حرف تسمعه، وبعدين دوس اشبك الحروف وشوف الكلمة بتتجمع.',
  stage4Intro:
    'المد بيطوّل الصوت شوية، والسكون بيوقّف الحرف مكانه. دوس على أي كلمة عشان تسمعها وتفرّق بين المقاطع.',
  stage5Intro:
    'دي أهم كلمات الشارع والتليفون اللي بنشوفها كل يوم. وتقدر كمان تكتب اسمك بالعربي وتتمرّن على رسمه بإيدك.',
  stage6Intro:
    'وصلت لأحلى خطوة! دلوقتي هتقرأ جمل كاملة وسورة الفاتحة. دوس على أي كلمة عشان تسمع نطقها الصح.',
  praise: [
    'عاش يا بطل! كمّل',
    'ممتاز! إيدك وودنك شاطرين جداً',
    'الله ينوّر عليك! يلا اللي بعده',
    'برافو عليك! خطوة حلوة جداً',
  ],
  gentleRetry: 'ولا يهمك، اسمعها تاني وجرّب براحتك',
} as const;

export const LITERACY_STAGES: LiteracyStageMeta[] = [
  {
    id: 1,
    title: 'الحروف وأصواتها',
    subtitle: '٢٨ حرف في عائلات متشابهة مع الرسم بالإيد',
    coachIntro: LITERACY_COACH_LINES.stage1Intro,
  },
  {
    id: 2,
    title: 'التشكيل ببساطة',
    subtitle: 'الفتحة والكسرة والضمة مع تمارين سمعية',
    coachIntro: LITERACY_COACH_LINES.stage2Intro,
  },
  {
    id: 3,
    title: 'شبك الحروف',
    subtitle: 'شكل الحرف في أول ووسط وآخر الكلمة',
    coachIntro: LITERACY_COACH_LINES.stage3Intro,
  },
  {
    id: 4,
    title: 'المدود والسكون',
    subtitle: 'المد بالألف والواو والياء والسكون',
    coachIntro: LITERACY_COACH_LINES.stage4Intro,
  },
  {
    id: 5,
    title: 'قراءة الشارع وحياتك اليومية',
    subtitle: 'اكتب اسمك · لافتات الشارع · التليفون والأرقام',
    coachIntro: LITERACY_COACH_LINES.stage5Intro,
  },
  {
    id: 6,
    title: 'أول قراءة كاملة',
    subtitle: 'جُمل يومية وسورة الفاتحة كلمة بكلمة',
    coachIntro: LITERACY_COACH_LINES.stage6Intro,
  },
];

/**
 * All 28 Arabic letters organized in memorable look-alike families with everyday Egyptian anchor words.
 */
export const LETTER_FAMILIES: LetterFamily[] = [
  {
    id: 'alif',
    title: 'الألف',
    coachTip: 'الألف واقف مستقيم زي العمود، ومش بيمسك في الحرف اللي بعده.',
    letters: [
      {
        id: 'alif',
        letter: 'أ',
        vowelized: 'أَ',
        name: 'أَلِف',
        soundHint: 'أَ — زي أَكْل',
        anchorWord: 'أَكْل',
        anchorMeaning: 'طعام كل يوم',
        anchorIcon: '🍽️',
        forms: { isolated: 'أ', initial: 'أ', medial: 'ـأ', final: 'ـأ' },
        nonConnector: true,
      },
    ],
  },
  {
    id: 'baa-family',
    title: 'عائلة ب ت ث',
    coachTip: 'نفس شكل الطبق، والفرق بس في مكان وعدد النقط: الباء تحتها نقطة، والتاء فوقها نقطتين، والثاء فوقها تلاتة.',
    letters: [
      {
        id: 'baa',
        letter: 'ب',
        vowelized: 'بَ',
        name: 'بَاء',
        soundHint: 'بَ — نقطة واحدة تحت',
        anchorWord: 'بَاب',
        anchorMeaning: 'باب البيت',
        anchorIcon: '🚪',
        forms: { isolated: 'ب', initial: 'بـ', medial: 'ـبـ', final: 'ـب' },
      },
      {
        id: 'taa',
        letter: 'ت',
        vowelized: 'تَ',
        name: 'تَاء',
        soundHint: 'تَ — نقطتين فوق',
        anchorWord: 'تَمْر',
        anchorMeaning: 'بلح وتمر',
        anchorIcon: '🌴',
        forms: { isolated: 'ت', initial: 'تـ', medial: 'ـتـ', final: 'ـت' },
      },
      {
        id: 'thaa',
        letter: 'ث',
        vowelized: 'ثَ',
        name: 'ثَاء',
        soundHint: 'ثَ — تلات نقط فوق',
        anchorWord: 'ثَوْب',
        anchorMeaning: 'لبس وهدوم',
        anchorIcon: '🧥',
        forms: { isolated: 'ث', initial: 'ثـ', medial: 'ـثـ', final: 'ـث' },
      },
    ],
  },
  {
    id: 'jeem-family',
    title: 'عائلة ج ح خ',
    coachTip: 'تلات حروف بنفس الشكل: الجيم جواها نقطة، الحاء فاضية من غير نقط، والخاء فوق راسها نقطة.',
    letters: [
      {
        id: 'jeem',
        letter: 'ج',
        vowelized: 'جَ',
        name: 'جِيم',
        soundHint: 'جَ — نقطة جواها',
        anchorWord: 'جَمَل',
        anchorMeaning: 'جمل الصحراء',
        anchorIcon: '🐪',
        forms: { isolated: 'ج', initial: 'جـ', medial: 'ـجـ', final: 'ـج' },
      },
      {
        id: 'haa-soft',
        letter: 'ح',
        vowelized: 'حَ',
        name: 'حَاء',
        soundHint: 'حَ — من غير نقط',
        anchorWord: 'حَلِيب',
        anchorMeaning: 'لبن طازج',
        anchorIcon: '🥛',
        forms: { isolated: 'ح', initial: 'حـ', medial: 'ـحـ', final: 'ـح' },
      },
      {
        id: 'khaa',
        letter: 'خ',
        vowelized: 'خَ',
        name: 'خَاء',
        soundHint: 'خَ — نقطة فوق راسها',
        anchorWord: 'خُبْز',
        anchorMeaning: 'عيش بلدي',
        anchorIcon: '🥖',
        forms: { isolated: 'خ', initial: 'خـ', medial: 'ـخـ', final: 'ـخ' },
      },
    ],
  },
  {
    id: 'dal-family',
    title: 'عائلة د ذ',
    coachTip: 'الدال من غير نقطة، والذال فوقها نقطة. الاتنين مش بيمسكوا في الحرف اللي بعدهم.',
    letters: [
      {
        id: 'dal',
        letter: 'د',
        vowelized: 'دَ',
        name: 'دَال',
        soundHint: 'دَ — من غير نقط',
        anchorWord: 'دَوَاء',
        anchorMeaning: 'علاج الصيدلية',
        anchorIcon: '💊',
        forms: { isolated: 'د', initial: 'د', medial: 'ـد', final: 'ـد' },
        nonConnector: true,
      },
      {
        id: 'thal',
        letter: 'ذ',
        vowelized: 'ذَ',
        name: 'ذَال',
        soundHint: 'ذَ — نقطة فوق',
        anchorWord: 'ذَهَب',
        anchorMeaning: 'معدن غالي',
        anchorIcon: '✨',
        forms: { isolated: 'ذ', initial: 'ذ', medial: 'ـذ', final: 'ـذ' },
        nonConnector: true,
      },
    ],
  },
  {
    id: 'raa-family',
    title: 'عائلة ر ز',
    coachTip: 'الراء نازلة تحت السطر من غير نقطة، والزاي زيها وفوقها نقطة.',
    letters: [
      {
        id: 'raa',
        letter: 'ر',
        vowelized: 'رَ',
        name: 'رَاء',
        soundHint: 'رَ — من غير نقط',
        anchorWord: 'رَغِيف',
        anchorMeaning: 'رغيف عيش',
        anchorIcon: '🫓',
        forms: { isolated: 'ر', initial: 'ر', medial: 'ـر', final: 'ـر' },
        nonConnector: true,
      },
      {
        id: 'zay',
        letter: 'ز',
        vowelized: 'زَ',
        name: 'زَاي',
        soundHint: 'زَ — نقطة فوق',
        anchorWord: 'زَيْت',
        anchorMeaning: 'زيت الأكل',
        anchorIcon: '🫒',
        forms: { isolated: 'ز', initial: 'ز', medial: 'ـز', final: 'ـز' },
        nonConnector: true,
      },
    ],
  },
  {
    id: 'seen-family',
    title: 'عائلة س ش',
    coachTip: 'السين ليها تلات سنان من غير نقط، والشين فوقها تلات نقط.',
    letters: [
      {
        id: 'seen',
        letter: 'س',
        vowelized: 'سَ',
        name: 'سِين',
        soundHint: 'سَ — تلات سنان من غير نقط',
        anchorWord: 'سُوق',
        anchorMeaning: 'سوق الخضار والطلبات',
        anchorIcon: '🛒',
        forms: { isolated: 'س', initial: 'سـ', medial: 'ـسـ', final: 'ـس' },
      },
      {
        id: 'sheen',
        letter: 'ش',
        vowelized: 'شَ',
        name: 'شِين',
        soundHint: 'شَ — تلات نقط فوق',
        anchorWord: 'شَاي',
        anchorMeaning: 'كوباية شاي سخنة',
        anchorIcon: '🍵',
        forms: { isolated: 'ش', initial: 'شـ', medial: 'ـشـ', final: 'ـش' },
      },
    ],
  },
  {
    id: 'sad-family',
    title: 'عائلة ص ض',
    coachTip: 'الصاد والضاد ليهم صوت تخين شوية. الضاد فوقها نقطة واحدة.',
    letters: [
      {
        id: 'sad',
        letter: 'ص',
        vowelized: 'صَ',
        name: 'صَاد',
        soundHint: 'صَ — من غير نقط',
        anchorWord: 'صَبَاح',
        anchorMeaning: 'صباح الخير',
        anchorIcon: '🌅',
        forms: { isolated: 'ص', initial: 'صـ', medial: 'ـصـ', final: 'ـص' },
      },
      {
        id: 'dad',
        letter: 'ض',
        vowelized: 'ضَ',
        name: 'ضَاد',
        soundHint: 'ضَ — نقطة فوق',
        anchorWord: 'ضَوْء',
        anchorMeaning: 'نور وإضاءة',
        anchorIcon: '💡',
        forms: { isolated: 'ض', initial: 'ضـ', medial: 'ـضـ', final: 'ـض' },
      },
    ],
  },
  {
    id: 'taa-heavy-family',
    title: 'عائلة ط ظ',
    coachTip: 'الطاء والظاء ليهم عصاية طويلة واقفة فوق، والظاء عليها نقطة.',
    letters: [
      {
        id: 'taa-heavy',
        letter: 'ط',
        vowelized: 'طَ',
        name: 'طَاء',
        soundHint: 'طَ — من غير نقط',
        anchorWord: 'طَرِيق',
        anchorMeaning: 'شارع وطريق',
        anchorIcon: '🛣️',
        forms: { isolated: 'ط', initial: 'طـ', medial: 'ـطـ', final: 'ـط' },
      },
      {
        id: 'zaa-heavy',
        letter: 'ظ',
        vowelized: 'ظَ',
        name: 'ظَاء',
        soundHint: 'ظَ — نقطة فوق',
        anchorWord: 'ظَرْف',
        anchorMeaning: 'ظرف جوابات',
        anchorIcon: '✉️',
        forms: { isolated: 'ظ', initial: 'ظـ', medial: 'ـظـ', final: 'ـظ' },
      },
    ],
  },
  {
    id: 'ayn-family',
    title: 'عائلة ع غ',
    coachTip: 'العين من غير نقطة، والغين فوقها نقطة واحدة.',
    letters: [
      {
        id: 'ayn',
        letter: 'ع',
        vowelized: 'عَ',
        name: 'عَيْن',
        soundHint: 'عَ — من غير نقط',
        anchorWord: 'عَمَل',
        anchorMeaning: 'الشغل والرزق',
        anchorIcon: '💼',
        forms: { isolated: 'ع', initial: 'عـ', medial: 'ـعـ', final: 'ـع' },
      },
      {
        id: 'ghayn',
        letter: 'غ',
        vowelized: 'غَ',
        name: 'غَيْن',
        soundHint: 'غَ — نقطة فوق',
        anchorWord: 'غَدَاء',
        anchorMeaning: 'وجبة الغدا',
        anchorIcon: '🍲',
        forms: { isolated: 'غ', initial: 'غـ', medial: 'ـغـ', final: 'ـغ' },
      },
    ],
  },
  {
    id: 'faa-family',
    title: 'عائلة ف ق',
    coachTip: 'الفاء فوقها نقطة واحدة ورقبتها قصيرة، والقاف فوقها نقطتين ونازلة لتحت.',
    letters: [
      {
        id: 'faa',
        letter: 'ف',
        vowelized: 'فَ',
        name: 'فَاء',
        soundHint: 'فَ — نقطة واحدة فوق',
        anchorWord: 'فُول',
        anchorMeaning: 'طبق فول سخن',
        anchorIcon: '🥣',
        forms: { isolated: 'ف', initial: 'فـ', medial: 'ـفـ', final: 'ـف' },
      },
      {
        id: 'qaf',
        letter: 'ق',
        vowelized: 'قَ',
        name: 'قَاف',
        soundHint: 'قَ — نقطتين فوق',
        anchorWord: 'قَهْوَة',
        anchorMeaning: 'فنجان قهوة مظبوط',
        anchorIcon: '☕',
        forms: { isolated: 'ق', initial: 'قـ', medial: 'ـقـ', final: 'ـق' },
      },
    ],
  },
  {
    id: 'kaf-lam-family',
    title: 'عائلة ك ل',
    coachTip: 'الكاف واللام حروف طويلة؛ اللام بتنزل تحت السطر شوية والكاف بتقعد على السطر.',
    letters: [
      {
        id: 'kaf',
        letter: 'ك',
        vowelized: 'كَ',
        name: 'كَاف',
        soundHint: 'كَ — زي كِتَاب',
        anchorWord: 'كِتَاب',
        anchorMeaning: 'كتاب للقراءة',
        anchorIcon: '📖',
        forms: { isolated: 'ك', initial: 'كـ', medial: 'ـكـ', final: 'ـك' },
      },
      {
        id: 'lam',
        letter: 'ل',
        vowelized: 'لَ',
        name: 'لَام',
        soundHint: 'لَ — زي لَيْل',
        anchorWord: 'لَيْل',
        anchorMeaning: 'وقت الليل والهدوء',
        anchorIcon: '🌙',
        forms: { isolated: 'ل', initial: 'لـ', medial: 'ـلـ', final: 'ـل' },
      },
    ],
  },
  {
    id: 'meem-noon-family',
    title: 'عائلة م ن',
    coachTip: 'الميم دايرة صغيرة ليها ديل، والنون طبق غويط جواه نقطة واحدة.',
    letters: [
      {
        id: 'meem',
        letter: 'م',
        vowelized: 'مَ',
        name: 'مِيم',
        soundHint: 'مَ — زي مَاء',
        anchorWord: 'مَاء',
        anchorMeaning: 'مية للشرب',
        anchorIcon: '💧',
        forms: { isolated: 'م', initial: 'مـ', medial: 'ـمـ', final: 'ـم' },
      },
      {
        id: 'noon',
        letter: 'ن',
        vowelized: 'نَ',
        name: 'نُون',
        soundHint: 'نَ — نقطة واحدة جوا الطبق',
        anchorWord: 'نُور',
        anchorMeaning: 'نور الشمس والبيت',
        anchorIcon: '☀️',
        forms: { isolated: 'ن', initial: 'نـ', medial: 'ـنـ', final: 'ـن' },
      },
    ],
  },
  {
    id: 'end-family',
    title: 'عائلة هـ و ي',
    coachTip: 'آخر تلات حروف في العربي! الهاء والواو والياء موجودين في كلمات كتير جداً كل يوم.',
    letters: [
      {
        id: 'haa-round',
        letter: 'ه',
        vowelized: 'هَ',
        name: 'هَاء',
        soundHint: 'هَ — صوت نفس خفيف',
        anchorWord: 'هَاتِف',
        anchorMeaning: 'التليفون والموبايل',
        anchorIcon: '📱',
        forms: { isolated: 'ه', initial: 'هـ', medial: 'ـهـ', final: 'ـه' },
      },
      {
        id: 'waw',
        letter: 'و',
        vowelized: 'وَ',
        name: 'وَاو',
        soundHint: 'وَ — مش بتمسك في اللي بعدها',
        anchorWord: 'وَقْت',
        anchorMeaning: 'الساعة والوقت',
        anchorIcon: '⌚',
        forms: { isolated: 'و', initial: 'و', medial: 'ـو', final: 'ـو' },
        nonConnector: true,
      },
      {
        id: 'yaa',
        letter: 'ي',
        vowelized: 'يَ',
        name: 'يَاء',
        soundHint: 'يَ — نقطتين تحت',
        anchorWord: 'بَيْت',
        anchorMeaning: 'البيت والأسرة',
        anchorIcon: '🏠',
        forms: { isolated: 'ي', initial: 'يـ', medial: 'ـيـ', final: 'ـي' },
      },
    ],
  },
];

export const ALL_ARABIC_LETTERS = LETTER_FAMILIES.flatMap((f) => f.letters);

export const TASHKEEL_LESSONS: TashkeelLesson[] = [
  {
    id: 'fatha',
    name: 'الفتحة ( ◌َ )',
    mark: '◌َ',
    coachHint: 'شرطة صغيرة فوق الحرف: افتح بقّك وانت بتنطق الحرف، زي بَ، كَ، فَ.',
    sampleBase: 'ب',
    sampleVowelized: 'بَ',
    words: [
      { id: 'kataba', word: 'كَتَبَ', meaning: 'كتب بالقلم' },
      { id: 'fataha', word: 'فَتَحَ', meaning: 'فتح الباب' },
      { id: 'dakhala', word: 'دَخَلَ', meaning: 'دخل البيت' },
      { id: 'kharaja', word: 'خَرَجَ', meaning: 'خرج للشارع' },
    ],
  },
  {
    id: 'kasra',
    name: 'الكسرة ( ◌ِ )',
    mark: '◌ِ',
    coachHint: 'شرطة صغيرة تحت الحرف: انزل بالصوت لتحت شوية كأنك بتبتسم، زي بِ، شِ، كِ.',
    sampleBase: 'ب',
    sampleVowelized: 'بِ',
    words: [
      { id: 'shariba', word: 'شَرِبَ', meaning: 'شرب مية أو شاي' },
      { id: 'fahima', word: 'فَهِمَ', meaning: 'فهم الدرس' },
      { id: 'samia', word: 'سَمِعَ', meaning: 'سمع الصوت' },
      { id: 'amila', word: 'عَمِلَ', meaning: 'اشتغل وعمل' },
    ],
  },
  {
    id: 'damma',
    name: 'الضمة ( ◌ُ )',
    mark: '◌ُ',
    coachHint: 'واو صغيرة فوق الحرف: ضُم شفايفك لقدام وانت بتنطق، زي بُ، كُ، خُ.',
    sampleBase: 'ب',
    sampleVowelized: 'بُ',
    words: [
      { id: 'kutub', word: 'كُتُب', meaning: 'مجموعة كتب' },
      { id: 'khubz', word: 'خُبْز', meaning: 'عيش بلدي' },
      { id: 'shukr', word: 'شُكْر', meaning: 'كلمة شكراً' },
      { id: 'suhuf', word: 'صُحُف', meaning: 'جرايد وأخبار' },
    ],
  },
];

export const TASHKEEL_QUIZ: ListeningQuizItem[] = [
  { id: 'tq-1', targetWord: 'كَتَبَ', targetHint: 'كتب بالقلم', options: ['كَتَبَ', 'شَرِبَ', 'خَرَجَ'] },
  { id: 'tq-2', targetWord: 'شَرِبَ', targetHint: 'شرب مية أو شاي', options: ['فَتَحَ', 'شَرِبَ', 'دَخَلَ'] },
  { id: 'tq-3', targetWord: 'فَتَحَ', targetHint: 'فتح الباب', options: ['فَتَحَ', 'كَتَبَ', 'عَمِلَ'] },
  { id: 'tq-4', targetWord: 'دَخَلَ', targetHint: 'دخل البيت', options: ['خَرَجَ', 'سَمِعَ', 'دَخَلَ'] },
  { id: 'tq-5', targetWord: 'خَرَجَ', targetHint: 'خرج للشارع', options: ['دَخَلَ', 'خَرَجَ', 'فَهِمَ'] },
];

export const STITCH_WORDS: StitchWord[] = [
  {
    id: 'stitch-bab',
    word: 'بَاب',
    meaning: 'باب البيت',
    tiles: [
      { display: 'بـ', spoken: 'بَ', position: 'أول' },
      { display: 'ـا', spoken: 'ا', position: 'وسط' },
      { display: 'ب', spoken: 'بْ', position: 'آخر' },
    ],
  },
  {
    id: 'stitch-kitab',
    word: 'كِتَاب',
    meaning: 'كتاب للقراءة',
    tiles: [
      { display: 'كـ', spoken: 'كِ', position: 'أول' },
      { display: 'ـتـ', spoken: 'تَ', position: 'وسط' },
      { display: 'ـا', spoken: 'ا', position: 'وسط' },
      { display: 'ب', spoken: 'بْ', position: 'آخر' },
    ],
  },
  {
    id: 'stitch-bayt',
    word: 'بَيْت',
    meaning: 'البيت والأسرة',
    tiles: [
      { display: 'بـ', spoken: 'بَ', position: 'أول' },
      { display: 'ـيـ', spoken: 'يْ', position: 'وسط' },
      { display: 'ـت', spoken: 'تْ', position: 'آخر' },
    ],
  },
  {
    id: 'stitch-shay',
    word: 'شَاي',
    meaning: 'كوباية شاي',
    tiles: [
      { display: 'شـ', spoken: 'شَ', position: 'أول' },
      { display: 'ـا', spoken: 'ا', position: 'وسط' },
      { display: 'ي', spoken: 'يْ', position: 'آخر' },
    ],
  },
  {
    id: 'stitch-qalam',
    word: 'قَلَم',
    meaning: 'قلم للكتابة',
    tiles: [
      { display: 'قـ', spoken: 'قَ', position: 'أول' },
      { display: 'ـلـ', spoken: 'لَ', position: 'وسط' },
      { display: 'ـم', spoken: 'مْ', position: 'آخر' },
    ],
  },
  {
    id: 'stitch-misr',
    word: 'مِصْر',
    meaning: 'بلدنا مصر',
    tiles: [
      { display: 'مـ', spoken: 'مِ', position: 'أول' },
      { display: 'ـصـ', spoken: 'صْ', position: 'وسط' },
      { display: 'ـر', spoken: 'رْ', position: 'آخر' },
    ],
  },
];

export const MADD_GROUPS: MaddGroup[] = [
  {
    id: 'alif',
    title: 'مد بالألف (ا)',
    symbol: 'ـَا',
    coachHint: 'الألف بيطوّل صوت الفتحة شوية، زي بَاب وشَاي.',
    words: [
      { id: 'madd-bab', word: 'بَاب', syllables: ['بَا', 'ب'], meaning: 'باب البيت' },
      { id: 'madd-shay', word: 'شَاي', syllables: ['شَا', 'ي'], meaning: 'شاي سخن' },
      { id: 'madd-dar', word: 'دَار', syllables: ['دَا', 'ر'], meaning: 'بيت ودار' },
    ],
  },
  {
    id: 'waw',
    title: 'مد بالواو (و)',
    symbol: 'ـُو',
    coachHint: 'الواو بتطوّل صوت الضمة شوية، زي نُور وسُوق.',
    words: [
      { id: 'madd-noor', word: 'نُور', syllables: ['نُو', 'ر'], meaning: 'نور وضوء' },
      { id: 'madd-sooq', word: 'سُوق', syllables: ['سُو', 'ق'], meaning: 'السوق' },
      { id: 'madd-fool', word: 'فُول', syllables: ['فُو', 'ل'], meaning: 'طبق فول' },
    ],
  },
  {
    id: 'yaa',
    title: 'مد بالياء (ي)',
    symbol: 'ـِي',
    coachHint: 'الياء بتطوّل صوت الكسرة شوية، زي طَرِيق وحَلِيب.',
    words: [
      { id: 'madd-tareeq', word: 'طَرِيق', syllables: ['طَ', 'رِي', 'ق'], meaning: 'شارع وطريق' },
      { id: 'madd-haleeb', word: 'حَلِيب', syllables: ['حَ', 'لِي', 'ب'], meaning: 'لبن طازج' },
      { id: 'madd-kabeer', word: 'كَبِير', syllables: ['كَ', 'بِي', 'ر'], meaning: 'حجم كبير' },
    ],
  },
  {
    id: 'sukoon',
    title: 'السكون ( ◌ْ )',
    symbol: '◌ْ',
    coachHint: 'دايرة صغيرة فوق الحرف معناها وقّف الصوت عليه واقرأه مع الحرف اللي قبله، زي بَيْت وشَمْس وقَلْب.',
    words: [
      { id: 'madd-bayt', word: 'بَيْت', syllables: ['بَيْ', 'ت'], meaning: 'البيت' },
      { id: 'madd-shams', word: 'شَمْس', syllables: ['شَمْ', 'س'], meaning: 'شمس النهار' },
      { id: 'madd-qalb', word: 'قَلْب', syllables: ['قَ', 'لْ', 'ب'], meaning: 'قلب الإنسان' },
    ],
  },
];

export const MADD_QUIZ: ListeningQuizItem[] = [
  { id: 'mq-1', targetWord: 'بَاب', targetHint: 'مد بالألف', options: ['بَاب', 'نُور', 'شَمْس'] },
  { id: 'mq-2', targetWord: 'نُور', targetHint: 'مد بالواو', options: ['قَلْب', 'نُور', 'بَيْت'] },
  { id: 'mq-3', targetWord: 'سُوق', targetHint: 'مد بالواو', options: ['سُوق', 'بَاب', 'شَمْس'] },
  { id: 'mq-4', targetWord: 'بَيْت', targetHint: 'سكون على الياء', options: ['نُور', 'سُوق', 'بَيْت'] },
  { id: 'mq-5', targetWord: 'شَمْس', targetHint: 'سكون على الميم', options: ['قَلْب', 'شَمْس', 'بَاب'] },
  { id: 'mq-6', targetWord: 'قَلْب', targetHint: 'سكون على اللام', options: ['قَلْب', 'بَيْت', 'سُوق'] },
];

export const STREET_SIGNS: StreetSignItem[] = [
  { id: 'sign-pharmacy', word: 'صَيْدَلِيَّة', category: 'street', contextHint: 'مكان شراء الدواء', icon: 'pill', accent: 'emerald' },
  { id: 'sign-hospital', word: 'مُسْتَشْفَى', category: 'street', contextHint: 'للعلاج والطوارئ', icon: 'hospital', accent: 'rose' },
  { id: 'sign-enter', word: 'دُخُول', category: 'street', contextHint: 'باب الدخول', icon: 'door-open', accent: 'emerald' },
  { id: 'sign-exit', word: 'خُرُوج', category: 'street', contextHint: 'باب الخروج', icon: 'log-out', accent: 'amber' },
  { id: 'sign-open', word: 'مَفْتُوح', category: 'street', contextHint: 'المحل شغّال دلوقتي', icon: 'unlock', accent: 'emerald' },
  { id: 'sign-closed', word: 'مُغْلَق', category: 'street', contextHint: 'المحل مقفول دلوقتي', icon: 'lock', accent: 'rose' },
  { id: 'sign-forbidden', word: 'مَمْنُوع', category: 'street', contextHint: 'لافتة تحذير ومنع', icon: 'ban', accent: 'rose' },
  { id: 'sign-bill', word: 'فَاتُورَة', category: 'street', contextHint: 'إيصال كهرباء أو مية أو محل', icon: 'receipt', accent: 'amber' },
  { id: 'phone-call', word: 'اتِّصَال', category: 'phone', contextHint: 'زرار المكالمة في التليفون', icon: 'phone', accent: 'emerald' },
  { id: 'phone-send', word: 'إِرْسَال', category: 'phone', contextHint: 'زرار بعت الرسالة', icon: 'send', accent: 'sky' },
  { id: 'phone-cancel', word: 'إِلْغَاء', category: 'phone', contextHint: 'زرار الرجوع أو الإلغاء', icon: 'x-circle', accent: 'rose' },
  { id: 'med-after-meal', word: 'قُرْصٌ بَعْدَ الأَكْلِ', category: 'street', contextHint: 'ملصق دواء الصيدلية بعد الوجبات', icon: 'pill', accent: 'emerald' },
  { id: 'med-morning-evening', word: 'صَبَاحًا وَمَسَاءً', category: 'street', contextHint: 'مواعيد جرعة الدواء اليومية', icon: 'pill', accent: 'sky' },
  { id: 'med-fridge', word: 'يُحْفَظُ فِي الثَّلَّاجَةِ', category: 'street', contextHint: 'تعليمات حفظ الدواء بارداً', icon: 'pill', accent: 'amber' },
  { id: 'form-fullname', word: 'الِاسْمُ الرُّبَاعِيُّ', category: 'street', contextHint: 'خانة الاسم الكامل في الاستمارة الرسمية', icon: 'receipt', accent: 'sky' },
  { id: 'form-national-id', word: 'الرَّقْمُ القَوْمِيُّ', category: 'street', contextHint: 'خانة رقم البطاقة في الأوراق الرسمية', icon: 'receipt', accent: 'amber' },
  { id: 'form-signature', word: 'التَّوْقِيعُ', category: 'street', contextHint: 'مكان الإمضاء في أسفل المستند', icon: 'receipt', accent: 'emerald' },
];

export const ARABIC_NUMERALS: ArabicNumeralItem[] = [
  { id: 'num-0', arabicDigit: '٠', westernDigit: '0', word: 'صِفْر' },
  { id: 'num-1', arabicDigit: '١', westernDigit: '1', word: 'وَاحِد' },
  { id: 'num-2', arabicDigit: '٢', westernDigit: '2', word: 'اثْنَان' },
  { id: 'num-3', arabicDigit: '٣', westernDigit: '3', word: 'ثَلَاثَة' },
  { id: 'num-4', arabicDigit: '٤', westernDigit: '4', word: 'أَرْبَعَة' },
  { id: 'num-5', arabicDigit: '٥', westernDigit: '5', word: 'خَمْسَة' },
  { id: 'num-6', arabicDigit: '٦', westernDigit: '6', word: 'سِتَّة' },
  { id: 'num-7', arabicDigit: '٧', westernDigit: '7', word: 'سَبْعَة' },
  { id: 'num-8', arabicDigit: '٨', westernDigit: '8', word: 'ثَمَانِيَة' },
  { id: 'num-9', arabicDigit: '٩', westernDigit: '9', word: 'تِسْعَة' },
];

export const NAME_BUILDER_TILES: string[] = [
  'أ', 'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ',
  'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ',
  'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ة', 'ى',
];

export const READING_SENTENCES: ReadingSentence[] = [
  {
    id: 'sent-1',
    fullText: 'أَنَا أَقْرَأُ وَأَكْتُبُ',
    words: [{ text: 'أَنَا' }, { text: 'أَقْرَأُ' }, { text: 'وَأَكْتُبُ' }],
  },
  {
    id: 'sent-2',
    fullText: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    words: [{ text: 'السَّلَامُ' }, { text: 'عَلَيْكُمْ' }, { text: 'وَرَحْمَةُ' }, { text: 'اللَّهِ' }],
  },
  {
    id: 'sent-3',
    fullText: 'صَبَاحُ الْخَيْرِ يَا بَلَدِي',
    words: [{ text: 'صَبَاحُ' }, { text: 'الْخَيْرِ' }, { text: 'يَا' }, { text: 'بَلَدِي' }],
  },
  {
    id: 'sent-4',
    fullText: 'فَتَحْتُ بَابَ الْبَيْتِ فِي الصَّبَاحِ',
    words: [
      { text: 'فَتَحْتُ' },
      { text: 'بَابَ' },
      { text: 'الْبَيْتِ' },
      { text: 'فِي' },
      { text: 'الصَّبَاحِ' },
    ],
  },
  {
    id: 'sent-5',
    fullText: 'ذَهَبْتُ إِلَى السُّوقِ وَاشْتَرَيْتُ خُبْزًا',
    words: [
      { text: 'ذَهَبْتُ' },
      { text: 'إِلَى' },
      { text: 'السُّوقِ' },
      { text: 'وَاشْتَرَيْتُ' },
      { text: 'خُبْزًا' },
    ],
  },
];

export const SURAH_AL_FATIHA: FatihaVerse[] = [
  {
    number: 1,
    fullText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    words: [
      { text: 'بِسْمِ' },
      { text: 'اللَّهِ' },
      { text: 'الرَّحْمَٰنِ' },
      { text: 'الرَّحِيمِ' },
    ],
  },
  {
    number: 2,
    fullText: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    words: [
      { text: 'الْحَمْدُ' },
      { text: 'لِلَّهِ' },
      { text: 'رَبِّ' },
      { text: 'الْعَالَمِينَ' },
    ],
  },
  {
    number: 3,
    fullText: 'الرَّحْمَٰنِ الرَّحِيمِ',
    words: [{ text: 'الرَّحْمَٰنِ' }, { text: 'الرَّحِيمِ' }],
  },
  {
    number: 4,
    fullText: 'مَالِكِ يَوْمِ الدِّينِ',
    words: [{ text: 'مَالِكِ' }, { text: 'يَوْمِ' }, { text: 'الدِّينِ' }],
  },
  {
    number: 5,
    fullText: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    words: [
      { text: 'إِيَّاكَ' },
      { text: 'نَعْبُدُ' },
      { text: 'وَإِيَّاكَ' },
      { text: 'نَسْتَعِينُ' },
    ],
  },
  {
    number: 6,
    fullText: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    words: [{ text: 'اهْدِنَا' }, { text: 'الصِّرَاطَ' }, { text: 'الْمُسْتَقِيمَ' }],
  },
  {
    number: 7,
    fullText: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    words: [
      { text: 'صِرَاطَ' },
      { text: 'الَّذِينَ' },
      { text: 'أَنْعَمْتَ' },
      { text: 'عَلَيْهِمْ' },
      { text: 'غَيْرِ' },
      { text: 'الْمَغْضُوبِ' },
      { text: 'عَلَيْهِمْ' },
      { text: 'وَلَا' },
      { text: 'الضَّالِّينَ' },
    ],
  },
];
