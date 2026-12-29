// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { CognitiveLevelDefinition, SupportedCognitiveLang } from './types';
import { synthesizeMissingUpperLevels } from './cefrLevelSynthesizer';

type UpperBlueprint = {
  levelNumber: number;
  cefr: CognitiveLevelDefinition['cefr'];
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
};

const UPPER_BLUEPRINTS: UpperBlueprint[] = [
  { levelNumber: 5, cefr: 'A2', titleAr: 'حكي الماضي وحروف الجر', titleEn: 'Past Narration & Prepositions', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 6, cefr: 'B1', titleAr: 'ربط الأزمنة والخبرات', titleEn: 'Time Bridges & Experience', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 7, cefr: 'B1+', titleAr: 'الروابط والجمل المركبة', titleEn: 'Complex Clauses & Connectors', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 8, cefr: 'B2', titleAr: 'التفكير الشرطي والنقاش', titleEn: 'Conditionals & Structured Debate', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 9, cefr: 'C1', titleAr: 'الطلاقة المهنية والأكاديمية', titleEn: 'Academic & Professional Fluency', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
  { levelNumber: 10, cefr: 'C1+', titleAr: 'بلاغة وإتقان القمة', titleEn: 'C1 Rhetoric & Precision', subtitleAr: 'قيد التوسيع بمنهجية الجسر المعرفي', subtitleEn: 'Under expansion with cognitive contrasts' },
];

function makeUnderConstructionLevels(lang: Exclude<SupportedCognitiveLang, 'en' | 'ar'>): CognitiveLevelDefinition[] {
  return UPPER_BLUEPRINTS.map((bp) => ({
    id: `${lang}-lvl-${bp.levelNumber}`,
    levelNumber: bp.levelNumber,
    lang,
    cefr: bp.cefr,
    status: 'under_construction',
    titleAr: bp.titleAr,
    titleEn: bp.titleEn,
    subtitleAr: bp.subtitleAr,
    subtitleEn: bp.subtitleEn,
    stage1: {
      titleAr: bp.titleAr,
      titleEn: bp.titleEn,
      explanationAr: 'هذا المستوى قيد التوسيع والإعداد الدقيق لضمان نفس جودة المنهج بدون تمارين عشوائية.',
      explanationEn: 'This upper level is currently under structured curriculum expansion.',
      contrastCards: [],
    },
    stage2: { flashcards: [], sentenceDrills: [] },
    stage3: {
      sceneTitleAr: bp.titleAr,
      sceneTitleEn: bp.titleEn,
      sceneSettingAr: '',
      sceneSettingEn: '',
      turns: [],
    },
    stage4: { lightningPairs: [], recallPrompts: [] },
  }));
}

function buildStarterLevels(
  lang: Exclude<SupportedCognitiveLang, 'en' | 'ar'>,
  levels: Omit<CognitiveLevelDefinition, 'status' | 'lang'>[]
): CognitiveLevelDefinition[] {
  const ready = levels.map((lvl) => ({ ...lvl, lang, status: 'ready' as const }));
  const existing = new Set(ready.map((l) => l.levelNumber));
  return [...ready, ...synthesizeMissingUpperLevels(lang, existing)];
}

function buildFullLevels(
  lang: Exclude<SupportedCognitiveLang, 'en' | 'ar'>,
  levels: Omit<CognitiveLevelDefinition, 'status' | 'lang'>[]
): CognitiveLevelDefinition[] {
  return levels.map((lvl) => ({ ...lvl, lang, status: 'ready' as const }));
}

// =========================================================================
// GERMAN (de) — Complete 10-Level Pre-A0 -> C1+ Curriculum
// =========================================================================
export const GERMAN_COGNITIVE_CURRICULUM: readonly CognitiveLevelDefinition[] = buildFullLevels('de', [
  {
    id: 'de-lvl-1',
    levelNumber: 1,
    cefr: 'Pre-A0',
    titleAr: 'التحية وأصوات الألمانية (ch / ü / sch)',
    titleEn: 'German Greetings & Core Sounds',
    subtitleAr: 'عرّف نفسك وانطق المقاطع الألمانية بثقة',
    subtitleEn: 'Introduce yourself and master German sound contrasts',
    stage1: {
      titleAr: 'سر التفكير: الألماني بيكتب كل حرف بيتنطق!',
      titleEn: 'Mental Model: Consistent German Spelling',
      explanationAr:
        'في الألمانية مفيش حروف صامتة مفاجئة زي الإنجليزي؛ كل حرف له صوت ثابت: ei يتنطق «آي»، ie يتنطق «إي طويلة»، و sch يتنطق «ش». ولما تعرّف نفسك بنقول Ich heiße (اسمي) أو Ich bin (أنا).',
      explanationEn: 'German vowel pairs follow strict rules: ei = /ai/, ie = /iː/, sch = /ʃ/.',
      contrastCards: [
        {
          id: 'de1-c1',
          arabicThought: 'أهلاً، أنا اسمي عمر',
          literalTrap: 'Hallo, mein Name Omar',
          nativeTarget: 'Hallo, ich heiße Omar.',
          noteAr: 'استخدم الفعل heiße دايماً في التعريف الطبيعي بالاسم.',
          noteEn: 'Use "Ich heiße..." for natural introductions.',
        },
        {
          id: 'de1-c2',
          arabicThought: 'أنا من مصر',
          literalTrap: 'Ich von Ägypten',
          nativeTarget: 'Ich komme aus Ägypten.',
          noteAr: 'لازم فعل (komme) في المركز التاني + aus قبل اسم البلد.',
          noteEn: 'Country of origin uses "komme aus".',
        },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de1-f1', frontTarget: 'Ich heiße', frontPhonetic: 'إيش هايسه', backAr: 'اسمي هو', backEn: 'My name is', exampleTarget: 'Ich heiße Sara.', exampleAr: 'اسمي سارة.' },
        { id: 'de1-f2', frontTarget: 'Guten Morgen', frontPhonetic: 'جوتن مورجن', backAr: 'صباح الخير', backEn: 'Good morning', exampleTarget: 'Guten Morgen, mein Freund.', exampleAr: 'صباح الخير يا صديقي.' },
        { id: 'de1-f3', frontTarget: 'Ich komme aus Ägypten', frontPhonetic: 'إيش كومه آوس إيجيبتن', backAr: 'أنا من مصر', backEn: 'I am from Egypt', exampleTarget: 'Ich komme aus Ägypten.', exampleAr: 'أنا من مصر.' },
        { id: 'de1-f4', frontTarget: 'Danke schön', frontPhonetic: 'دانكه شون', backAr: 'شكراً جزيلاً', backEn: 'Thank you very much', exampleTarget: 'Danke schön für deine Hilfe.', exampleAr: 'شكراً جزيلاً على مساعدتك.' },
      ],
      sentenceDrills: [
        {
          id: 'de1-d1',
          promptAr: 'اسمي كريم وأنا من مصر.',
          promptEn: 'My name is Karim and I come from Egypt.',
          targetSentence: 'Ich heiße Karim und ich komme aus Ägypten',
          chips: ['Ich', 'heiße', 'Karim', 'und', 'ich', 'komme', 'aus', 'Ägypten'],
          l1TrapPrefix: ['heiße'],
          cognitiveCoachHintAr: 'الفاعل Ich أولاً، والفعل heiße في المركز التاني.',
          cognitiveCoachHintEn: 'Subject first, conjugated verb second.',
        },
        {
          id: 'de1-d2',
          promptAr: 'تشرفت بمعرفتك.',
          promptEn: 'Nice to meet you.',
          targetSentence: 'Freut mich sehr',
          chips: ['Freut', 'mich', 'sehr'],
          cognitiveCoachHintAr: 'عبارة الترحيب الألمانية المختصرة هي Freut mich sehr.',
          cognitiveCoachHintEn: 'Idiomatic German greeting: "Freut mich sehr".',
        },
      ],
    },
    stage3: {
      sceneTitleAr: 'في محطة برلين',
      sceneTitleEn: 'At Berlin Station',
      sceneSettingAr: 'تحية قصيرة وتعارف أولي.',
      sceneSettingEn: 'A quick first introduction.',
      turns: [
        { id: 'de1-t1', speaker: 'guide', speakerNameAr: 'لوكاس', speakerNameEn: 'Lukas', targetText: 'Hallo! Ich heiße Lukas. Wie heißt du?', arabicMeaning: 'أهلاً! اسمي لوكاس. ما اسمك؟' },
        {
          id: 'de1-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Hallo! Ich heiße Nadia und komme aus Ägypten.',
          arabicMeaning: 'أهلاً! اسمي نادية وأنا من مصر.',
          options: ['Hallo! Ich heiße Nadia und komme aus Ägypten.', 'Name Nadia Ägypten.', 'Ich bin aus komme Ägypten.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! الفعل في المركز التاني مظبوط.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de1-p1', target: 'Ich heiße', arabic: 'اسمي هو' },
        { id: 'de1-p2', target: 'Guten Morgen', arabic: 'صباح الخير' },
        { id: 'de1-p3', target: 'aus Ägypten', arabic: 'من مصر' },
        { id: 'de1-p4', target: 'Danke schön', arabic: 'شكراً جزيلاً' },
      ],
      recallPrompts: [
        { id: 'de1-r1', promptAr: 'اكتب بالألمانية: «اسمي علي»', promptEn: 'Write: "Ich heiße Ali"', targetAnswer: 'Ich heiße Ali', acceptableAnswers: ['ich heisse ali'], hintAr: 'Ich heiße ...', hintEn: 'Use "Ich heiße"' },
        { id: 'de1-r2', promptAr: 'اكتب بالألمانية: «أنا من مصر»', promptEn: 'Write: "Ich komme aus Ägypten"', targetAnswer: 'Ich komme aus Ägypten', acceptableAnswers: ['ich bin aus ägypten'], hintAr: 'Ich komme aus...', hintEn: 'Use "komme aus"' },
      ],
    },
  },
  {
    id: 'de-lvl-2',
    levelNumber: 2,
    cefr: 'A0',
    titleAr: 'سر الأجناس (der / die / das) والأكل',
    titleEn: 'Articles (der/die/das) & Daily Café',
    subtitleAr: 'افهم لون كل أداة ولا تحفظ الكلمة بدون أداتها',
    subtitleEn: 'Pair every German noun with its gender article',
    stage1: {
      titleAr: 'سر التفكير: الألماني عنده 3 أجناس (مذكر der، مؤنث die، محايد das)!',
      titleEn: 'Mental Model: Three Noun Genders',
      explanationAr:
        'ما تقارنش جنس الكلمة الألمانية بالعربي! «القهوة» مذكر (der Kaffee)، و«الشاي» مذكر (der Tee)، و«الماء» محايد (das Wasser)، و«الشوربة» مؤنث (die Suppe). احفظ الاسم دايماً لازق في أداته.',
      explanationEn: 'Grammatical gender in German rarely matches Arabic; always learn article + noun as one unit.',
      contrastCards: [
        { id: 'de2-c1', arabicThought: 'القهوة ساخنة', literalTrap: 'Kaffee heiß', nativeTarget: 'Der Kaffee ist heiß.', noteAr: 'Kaffee مذكر (der) ولازم فعل الربط ist.', noteEn: 'Masculine "der Kaffee" + linking verb "ist".' },
        { id: 'de2-c2', arabicThought: 'الماء بارد', literalTrap: 'Das Wasser kalt', nativeTarget: 'Das Wasser ist kalt.', noteAr: 'Wasser محايد بياخد das.', noteEn: 'Neuter "das Wasser" + "ist".' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de2-f1', frontTarget: 'der Kaffee', frontPhonetic: 'دير كافيه', backAr: 'القهوة (مذكر)', backEn: 'the coffee (m)', exampleTarget: 'Der Kaffee ist heiß.', exampleAr: 'القهوة ساخنة.' },
        { id: 'de2-f2', frontTarget: 'das Wasser', frontPhonetic: 'داس ڤاسر', backAr: 'الماء (محايد)', backEn: 'the water (n)', exampleTarget: 'Ich trinke das Wasser.', exampleAr: 'أشرب الماء.' },
        { id: 'de2-f3', frontTarget: 'die Tasse', frontPhonetic: 'دي تاسه', backAr: 'الفنجان (مؤنث)', backEn: 'the cup (f)', exampleTarget: 'Die Tasse ist neu.', exampleAr: 'الفنجان جديد.' },
        { id: 'de2-f4', frontTarget: 'ein Tee, bitte', frontPhonetic: 'آين تيه، بيته', backAr: 'شاي من فضلك', backEn: 'a tea, please', exampleTarget: 'Ich möchte einen Tee, bitte.', exampleAr: 'أريد شاياً من فضلك.' },
      ],
      sentenceDrills: [
        { id: 'de2-d1', promptAr: 'القهوة ساخنة.', promptEn: 'The coffee is hot.', targetSentence: 'Der Kaffee ist heiß', chips: ['Der', 'Kaffee', 'ist', 'heiß'], l1TrapPrefix: ['Der', 'Kaffee', 'heiß'], cognitiveCoachHintAr: 'حط فعل الربط ist في المركز التاني بين الفاعل والصفة!', cognitiveCoachHintEn: 'Insert "ist" in position 2.' },
        { id: 'de2-d2', promptAr: 'أشرب ماءً بارداً.', promptEn: 'I drink cold water.', targetSentence: 'Ich trinke kaltes Wasser', chips: ['Ich', 'trinke', 'kaltes', 'Wasser'], l1TrapPrefix: ['trinke'], cognitiveCoachHintAr: 'الفاعل Ich أولاً والصفة kaltes قبل Wasser.', cognitiveCoachHintEn: 'Subject first, adjective before noun.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في المقهى',
      sceneTitleEn: 'At the Cafe',
      sceneSettingAr: 'طلب مشروب بالألمانية.',
      sceneSettingEn: 'Ordering a drink.',
      turns: [
        { id: 'de2-t1', speaker: 'guide', speakerNameAr: 'النادل', speakerNameEn: 'Waiter', targetText: 'Was möchten Sie trinken?', arabicMeaning: 'ماذا تود أن تشرب؟' },
        {
          id: 'de2-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Ich möchte einen Kaffee, bitte.',
          arabicMeaning: 'أريد قهوة من فضلك.',
          options: ['Ich möchte einen Kaffee, bitte.', 'Kaffee möchte ich nicht.', 'Ich trinke das Kaffee.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! مع المذكر المفعول به ein بتتحول لـ einen.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de2-p1', target: 'der Kaffee', arabic: 'القهوة (مذكر)' },
        { id: 'de2-p2', target: 'das Wasser', arabic: 'الماء (محايد)' },
        { id: 'de2-p3', target: 'die Tasse', arabic: 'الفنجان (مؤنث)' },
        { id: 'de2-p4', target: 'ist heiß', arabic: 'يكون ساخناً' },
      ],
      recallPrompts: [
        { id: 'de2-r1', promptAr: 'اكتب: «القهوة ساخنة»', promptEn: 'Write: "Der Kaffee ist heiß"', targetAnswer: 'Der Kaffee ist heiß', acceptableAnswers: ['der kaffee ist heiss'], hintAr: 'Der Kaffee ist...', hintEn: 'Masculine der + ist' },
        { id: 'de2-r2', promptAr: 'اكتب: «الماء بارد»', promptEn: 'Write: "Das Wasser ist kalt"', targetAnswer: 'Das Wasser ist kalt', hintAr: 'Das Wasser ist...', hintEn: 'Neuter das + ist' },
      ],
    },
  },
  {
    id: 'de-lvl-3',
    levelNumber: 3,
    cefr: 'A1',
    titleAr: 'قاعدة الفعل في المركز الثاني (V2)',
    titleEn: 'The Golden V2 Verb Rule',
    subtitleAr: 'سر ترتيب الجملة الألمانية مهما بدأت بوقت أو مكان',
    subtitleEn: 'Keep the conjugated verb locked in position 2',
    stage1: {
      titleAr: 'سر التفكير: الفعل المصرف لا يترك الكرسي رقم ٢ أبداً!',
      titleEn: 'Mental Model: Position 2 Is Reserved for the Verb',
      explanationAr:
        'في الألمانية لو بدأت بـ «اليوم» (Heute)، الفاعل ich ما يقدرش يقف قبل الفعل؛ بيتزحزح بعد الفعل فوراً عشان الفعل يفضل قاعد في المركز التاني: Heute lerne ich Deutsch.',
      explanationEn: 'When a time or place word takes slot 1, the verb stays in slot 2 and the subject moves to slot 3.',
      contrastCards: [
        { id: 'de3-c1', arabicThought: 'اليوم أتعلم الألمانية', literalTrap: 'Heute ich lerne Deutsch', nativeTarget: 'Heute lerne ich Deutsch.', noteAr: 'lerne في المركز ٢ و ich بعده.', noteEn: 'V2 inversion: Heute + lerne + ich.' },
        { id: 'de3-c2', arabicThought: 'غداً نسافر إلى برلين', literalTrap: 'Morgen wir fahren nach Berlin', nativeTarget: 'Morgen fahren wir nach Berlin.', noteAr: 'fahren يسبق wir لأن Morgen احتلت المركز الأول.', noteEn: 'Verb precedes subject when fronted with Morgen.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de3-f1', frontTarget: 'Heute lerne ich', frontPhonetic: 'هويته ليرنه إيش', backAr: 'اليوم أتعلم', backEn: 'Today I learn', exampleTarget: 'Heute lerne ich Deutsch.', exampleAr: 'اليوم أتعلم الألمانية.' },
        { id: 'de3-f2', frontTarget: 'Morgen fahre ich', frontPhonetic: 'مورجن فاره إيش', backAr: 'غداً أسافر', backEn: 'Tomorrow I travel', exampleTarget: 'Morgen fahre ich nach München.', exampleAr: 'غداً أسافر إلى ميونخ.' },
        { id: 'de3-f3', frontTarget: 'Ich habe Zeit', frontPhonetic: 'إيش هابه تسايت', backAr: 'عندي وقت', backEn: 'I have time', exampleTarget: 'Heute habe ich Zeit.', exampleAr: 'اليوم عندي وقت.' },
        { id: 'de3-f4', frontTarget: 'Am Montag', frontPhonetic: 'آم مونتاج', backAr: 'يوم الإثنين', backEn: 'On Monday', exampleTarget: 'Am Montag arbeite ich.', exampleAr: 'يوم الإثنين أعمل.' },
      ],
      sentenceDrills: [
        { id: 'de3-d1', promptAr: 'اليوم أتعلم الألمانية.', promptEn: 'Today I learn German.', targetSentence: 'Heute lerne ich Deutsch', chips: ['Heute', 'lerne', 'ich', 'Deutsch'], l1TrapPrefix: ['Heute', 'ich'], cognitiveCoachHintAr: 'تذكّر قاعدة V2: بعد Heute لازم الفعل lerne ييجي قبل ich!', cognitiveCoachHintEn: 'V2 Rule: put "lerne" before "ich" after "Heute".' },
        { id: 'de3-d2', promptAr: 'غداً عنده وقت.', promptEn: 'Tomorrow he has time.', targetSentence: 'Morgen hat er Zeit', chips: ['Morgen', 'hat', 'er', 'Zeit'], l1TrapPrefix: ['Morgen', 'er'], cognitiveCoachHintAr: 'الفعل hat لازم يحتل المكان التاني بعد Morgen.', cognitiveCoachHintEn: 'Verb "hat" stays in slot 2.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'تنظيم جدول الأسبوع',
      sceneTitleEn: 'Planning the Week',
      sceneSettingAr: 'تنسيق مواعيد الدراسة.',
      sceneSettingEn: 'Scheduling study sessions.',
      turns: [
        { id: 'de3-t1', speaker: 'guide', speakerNameAr: 'مينا', speakerNameEn: 'Mina', targetText: 'Wann lernst du Deutsch?', arabicMeaning: 'متى تتعلم الألمانية؟' },
        {
          id: 'de3-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Heute lerne ich Deutsch und morgen habe ich frei.',
          arabicMeaning: 'اليوم أتعلم الألمانية وغداً أنا متفرغ.',
          options: ['Heute lerne ich Deutsch und morgen habe ich frei.', 'Heute ich lerne Deutsch.', 'Heute Deutsch ich lerne.'],
          correctOptionIndex: 0,
          coachNoteAr: 'إتقان رائع لقاعدة V2 في الشقين!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de3-p1', target: 'Heute lerne ich', arabic: 'اليوم أتعلم (V2)' },
        { id: 'de3-p2', target: 'Morgen habe ich', arabic: 'غداً عندي' },
        { id: 'de3-p3', target: 'Am Montag', arabic: 'يوم الإثنين' },
        { id: 'de3-p4', target: 'Ich verstehe', arabic: 'أنا أفهم' },
      ],
      recallPrompts: [
        { id: 'de3-r1', promptAr: 'اكتب بترتيب V2: «اليوم أتعلم الألمانية»', promptEn: 'Write: "Heute lerne ich Deutsch"', targetAnswer: 'Heute lerne ich Deutsch', hintAr: 'Heute + الفعل + ich...', hintEn: 'Heute + verb + ich' },
        { id: 'de3-r2', promptAr: 'اكتب: «غداً عندي وقت»', promptEn: 'Write: "Morgen habe ich Zeit"', targetAnswer: 'Morgen habe ich Zeit', hintAr: 'Morgen + habe + ich...', hintEn: 'Morgen + habe + ich Zeit' },
      ],
    },
  },
  {
    id: 'de-lvl-4',
    levelNumber: 4,
    cefr: 'A1+',
    titleAr: 'المفعول به المنصوب (Akkusativ)',
    titleEn: 'The Accusative Case (der -> den)',
    subtitleAr: 'لاحظ تحول المذكر فقط عند وقوعه مفعولاً به',
    subtitleEn: 'Master masculine article shifts for direct objects',
    stage1: {
      titleAr: 'سر التفكير: في المفعول به، المذكر بس هو اللي بيتغير!',
      titleEn: 'Mental Model: Only Masculine Changes in Accusative',
      explanationAr:
        'خبر سعيد: المؤنث die والمحايد das ما بيتغيروش في المفعول به! المذكر بس هو اللي بيتحول من der إلى den، ومن ein إلى einen. زي: Ich sehe den Mann (أنا أرى الرجلَ).',
      explanationEn: 'In Accusative, only masculine shifts (der -> den, ein -> einen). Feminine and neuter stay unchanged.',
      contrastCards: [
        { id: 'de4-c1', arabicThought: 'أنا أرى الرجلَ', literalTrap: 'Ich sehe der Mann', nativeTarget: 'Ich sehe den Mann.', noteAr: 'Mann مذكر ومفعول به، فـ der تتحول لـ den.', noteEn: 'Masculine object shifts der -> den.' },
        { id: 'de4-c2', arabicThought: 'هي تشتري تفاحة', literalTrap: 'Sie kauft ein Apfel', nativeTarget: 'Sie kauft einen Apfel.', noteAr: 'Apfel مذكر، فأداة النكرة تبقى einen.', noteEn: 'Masculine indefinite becomes einen.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de4-f1', frontTarget: 'den Mann', frontPhonetic: 'دين مان', backAr: 'الرجلَ (مفعول به مذكر)', backEn: 'the man (acc)', exampleTarget: 'Ich sehe den Mann.', exampleAr: 'أنا أرى الرجل.' },
        { id: 'de4-f2', frontTarget: 'einen Apfel', frontPhonetic: 'آينن آبفل', backAr: 'تفاحةً (نكرة مذكر)', backEn: 'an apple (acc)', exampleTarget: 'Er isst einen Apfel.', exampleAr: 'هو يأكل تفاحة.' },
        { id: 'de4-f3', frontTarget: 'Ich kaufe', frontPhonetic: 'إيش كاوفه', backAr: 'أنا أشتري', backEn: 'I buy', exampleTarget: 'Ich kaufe einen Stift.', exampleAr: 'أشتري قلماً.' },
        { id: 'de4-f4', frontTarget: 'Ich brauche', frontPhonetic: 'إيش براوخه', backAr: 'أنا أحتاج', backEn: 'I need', exampleTarget: 'Ich brauche den Schlüssel.', exampleAr: 'أحتاج المفتاح.' },
      ],
      sentenceDrills: [
        { id: 'de4-d1', promptAr: 'أنا أرى الرجل.', promptEn: 'I see the man.', targetSentence: 'Ich sehe den Mann', chips: ['Ich', 'sehe', 'den', 'Mann'], l1TrapPrefix: ['Ich', 'sehe', 'der'], cognitiveCoachHintAr: 'Mann مذكر ومفعول به — غيّر der إلى den!', cognitiveCoachHintEn: 'Change "der" to "den" for direct object.' },
        { id: 'de4-d2', promptAr: 'أشتري قلماً جديداً.', promptEn: 'I buy a new pen.', targetSentence: 'Ich kaufe einen neuen Stift', chips: ['Ich', 'kaufe', 'einen', 'neuen', 'Stift'], l1TrapPrefix: ['Ich', 'kaufe', 'ein'], cognitiveCoachHintAr: 'Stift مذكر، فالمفعول به يأخذ einen neuen.', cognitiveCoachHintEn: 'Masculine accusative takes "einen".' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في السوق',
      sceneTitleEn: 'At the Market',
      sceneSettingAr: 'شراء احتياجات يومية بحالة النصب الصحيحة.',
      sceneSettingEn: 'Shopping using Akkusativ forms.',
      turns: [
        { id: 'de4-t1', speaker: 'guide', speakerNameAr: 'البائع', speakerNameEn: 'Seller', targetText: 'Was brauchen Sie heute?', arabicMeaning: 'ماذا تحتاج اليوم؟' },
        {
          id: 'de4-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Ich brauche einen Apfel und das Wasser, bitte.',
          arabicMeaning: 'أحتاج تفاحة والماء من فضلك.',
          options: ['Ich brauche einen Apfel und das Wasser, bitte.', 'Ich brauche ein Apfel und den Wasser.', 'Ich sehe der Apfel.'],
          correctOptionIndex: 0,
          coachNoteAr: 'فنان! einen مع المذكر و das فضلت ثابتة مع المحايد.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de4-p1', target: 'den Mann', arabic: 'الرجلَ (منصوب)' },
        { id: 'de4-p2', target: 'einen Apfel', arabic: 'تفاحةً (منصوب)' },
        { id: 'de4-p3', target: 'Ich brauche', arabic: 'أنا أحتاج' },
        { id: 'de4-p4', target: 'Ich kaufe', arabic: 'أنا أشتري' },
      ],
      recallPrompts: [
        { id: 'de4-r1', promptAr: 'اكتب: «أنا أرى الرجل»', promptEn: 'Write: "Ich sehe den Mann"', targetAnswer: 'Ich sehe den Mann', hintAr: 'استخدم den مش der', hintEn: 'Use "den Mann"' },
        { id: 'de4-r2', promptAr: 'اكتب: «أحتاج تفاحة»', promptEn: 'Write: "Ich brauche einen Apfel"', targetAnswer: 'Ich brauche einen Apfel', hintAr: 'einen Apfel', hintEn: 'Use "einen Apfel"' },
      ],
    },
  },
  {
    id: 'de-lvl-5',
    levelNumber: 5,
    cefr: 'A2',
    titleAr: 'الماضي القريب (Perfekt) وحالة الجر (Dativ)',
    titleEn: 'Conversational Past (Perfekt) & Dative',
    subtitleAr: 'احكِ ما حدث أمس باستخدام haben/sein + التصريف الثالث في آخر الجملة',
    subtitleEn: 'Narrate past events with Perfekt verb brackets and Dative prepositions',
    stage1: {
      titleAr: 'سر التفكير: في الماضي الألماني، الفعل المساعد في ٢ والتصريف الثالث في الآخر!',
      titleEn: 'Mental Model: The German Verb Bracket (Satzklammer)',
      explanationAr:
        'عند حكي الماضي بالمحادثة اليومية، نضع haben (أو sein مع أفعال الحركة) في المركز الثاني، ونرمي الفعل الرئيسي بصيغة ge- في نهاية الجملة: Ich habe ein Buch gekauft.',
      explanationEn:
        'Spoken German past (Perfekt) puts haben/sein in slot 2 and the past participle (ge-...) at the very end.',
      contrastCards: [
        { id: 'de5-c1', arabicThought: 'أمس اشتريت كتاباً', literalTrap: 'Gestern ich gekauft ein Buch', nativeTarget: 'Gestern habe ich ein Buch gekauft.', noteAr: 'habe في المركز ٢ و gekauft في آخر الجملة.', noteEn: 'Auxiliary "habe" in slot 2, participle "gekauft" at the end.' },
        { id: 'de5-c2', arabicThought: 'ذهبت بالقطار إلى برلين', literalTrap: 'Ich habe nach Berlin gefahren', nativeTarget: 'Ich bin mit dem Zug nach Berlin gefahren.', noteAr: 'أفعال الحركة تأخذ sein، وحرف الجر mit يجر der إلى dem.', noteEn: 'Motion verbs take "sein"; "mit" triggers Dative (dem Zug).' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de5-f1', frontTarget: 'Ich habe gekauft', frontPhonetic: 'إيش هابه جيكاوفْت', backAr: 'اشتريتُ', backEn: 'I bought', exampleTarget: 'Ich habe frisches Brot gekauft.', exampleAr: 'اشتريت خبزاً طازجاً.' },
        { id: 'de5-f2', frontTarget: 'Ich bin gefahren', frontPhonetic: 'إيش بين جيفارن', backAr: 'سافرتُ / ذهبتُ بالمركبة', backEn: 'I traveled / drove', exampleTarget: 'Ich bin nach Hamburg gefahren.', exampleAr: 'سافرت إلى هامبورغ.' },
        { id: 'de5-f3', frontTarget: 'mit dem Zug', frontPhonetic: 'ميت ديم تسوج', backAr: 'بالقطار (Dativ)', backEn: 'by train (dative)', exampleTarget: 'Wir fahren mit dem Zug.', exampleAr: 'نسافر بالقطار.' },
        { id: 'de5-f4', frontTarget: 'gestern Abend', frontPhonetic: 'جسترن آبند', backAr: 'مساء أمس', backEn: 'yesterday evening', exampleTarget: 'Gestern Abend habe ich gelernt.', exampleAr: 'مساء أمس ذاكرت.' },
      ],
      sentenceDrills: [
        { id: 'de5-d1', promptAr: 'أمس اشتريت كتاباً.', promptEn: 'Yesterday I bought a book.', targetSentence: 'Gestern habe ich ein Buch gekauft', chips: ['Gestern', 'habe', 'ich', 'ein', 'Buch', 'gekauft'], l1TrapPrefix: ['Gestern', 'ich'], cognitiveCoachHintAr: 'تذكر قوس الجملة: habe في المركز ٢ و gekauft في النهاية!', cognitiveCoachHintEn: 'Place "habe" second and "gekauft" at the end.' },
        { id: 'de5-d2', promptAr: 'أنا سافرت بالقطار.', promptEn: 'I traveled by train.', targetSentence: 'Ich bin mit dem Zug gefahren', chips: ['Ich', 'bin', 'mit', 'dem', 'Zug', 'gefahren'], l1TrapPrefix: ['Ich', 'habe'], cognitiveCoachHintAr: 'فعل الحركة gefahren يأخذ bin وليس habe.', cognitiveCoachHintEn: 'Motion verb "gefahren" pairs with "bin".' },
      ],
    },
    stage3: {
      sceneTitleAr: 'حكاية رحلة أمس',
      sceneTitleEn: 'Yesterday’s Trip',
      sceneSettingAr: 'تحكي لصديقك عن رحلتك بالأمس.',
      sceneSettingEn: 'Telling a friend about yesterday’s trip.',
      turns: [
        { id: 'de5-t1', speaker: 'guide', speakerNameAr: 'آنا', speakerNameEn: 'Anna', targetText: 'Was hast du gestern gemacht?', arabicMeaning: 'ماذا فعلت أمس؟' },
        {
          id: 'de5-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Ich bin mit dem Zug in die Stadt gefahren und habe ein Buch gekauft.',
          arabicMeaning: 'ذهبت بالقطار إلى المدينة واشتريت كتاباً.',
          options: ['Ich bin mit dem Zug in die Stadt gefahren und habe ein Buch gekauft.', 'Ich habe mit der Zug gefahren.', 'Gestern ich gekauft Buch.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! ضبطت bin للحركة و mit dem للجر و gekauft في النهاية.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de5-p1', target: 'Ich habe gekauft', arabic: 'اشتريتُ' },
        { id: 'de5-p2', target: 'Ich bin gefahren', arabic: 'سافرتُ' },
        { id: 'de5-p3', target: 'mit dem Zug', arabic: 'بالقطار' },
        { id: 'de5-p4', target: 'gestern Abend', arabic: 'مساء أمس' },
      ],
      recallPrompts: [
        { id: 'de5-r1', promptAr: 'اكتب بالألمانية: «بالقطار» (حالة Dativ)', promptEn: 'Write: "mit dem Zug"', targetAnswer: 'mit dem Zug', hintAr: 'mit + dem + Zug', hintEn: 'Use Dative "dem Zug"' },
        { id: 'de5-r2', promptAr: 'اكتب: «اشتريتُ كتاباً»', promptEn: 'Write: "Ich habe ein Buch gekauft"', targetAnswer: 'Ich habe ein Buch gekauft', hintAr: 'Ich habe ... gekauft', hintEn: 'Verb bracket: habe ... gekauft' },
      ],
    },
  },
  {
    id: 'de-lvl-6',
    levelNumber: 6,
    cefr: 'B1',
    titleAr: 'الجمل الفرعية (weil / dass) والأفعال الناقصة',
    titleEn: 'Subordinate Clauses (weil/dass) & Modals',
    subtitleAr: 'اكتشف قاعدة إرسال الفعل المصرف لآخر الجملة بعد weil و dass',
    subtitleEn: 'Send the conjugated verb to the end after weil and dass',
    stage1: {
      titleAr: 'سر التفكير: أدوات الربط weil و dass ترسل الفعل لآخر الجملة!',
      titleEn: 'Mental Model: Verb-Final Order After weil & dass',
      explanationAr:
        'في الجملة الرئيسية الفعل في المركز ٢، لكن بمجرد ظهور weil (لأن) أو dass (أنّ)، ينتقل الفعل المصرف إلى آخر الجملة الفرعية: Ich lerne Deutsch, weil ich in Berlin arbeiten möchte.',
      explanationEn:
        'Subordinating conjunctions (weil, dass, wenn) kick the conjugated verb all the way to the end of the clause.',
      contrastCards: [
        { id: 'de6-c1', arabicThought: 'أتعلم الألمانية لأنني أعمل هنا', literalTrap: 'Ich lerne Deutsch, weil ich arbeite hier', nativeTarget: 'Ich lerne Deutsch, weil ich hier arbeite.', noteAr: 'بعد weil ينتقل الفعل arbeite إلى آخر الجملة.', noteEn: 'After "weil", conjugated "arbeite" moves to the end.' },
        { id: 'de6-c2', arabicThought: 'أعتقد أن اللغة سهلة', literalTrap: 'Ich glaube, dass die Sprache ist leicht', nativeTarget: 'Ich glaube, dass die Sprache leicht ist.', noteAr: 'بعد dass يذهب ist إلى نهاية الجملة.', noteEn: 'After "dass", "ist" goes to the very end.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de6-f1', frontTarget: 'weil ich Zeit habe', frontPhonetic: 'ڤايل إيش تسايت هابه', backAr: 'لأن عندي وقت', backEn: 'because I have time', exampleTarget: 'Ich komme, weil ich Zeit habe.', exampleAr: 'سآتي لأن عندي وقت.' },
        { id: 'de6-f2', frontTarget: 'dass es wichtig ist', frontPhonetic: 'داس إس ڤيشتيج إيست', backAr: 'أن هذا مهم', backEn: 'that it is important', exampleTarget: 'Ich weiß, dass es wichtig ist.', exampleAr: 'أعرف أن هذا مهم.' },
        { id: 'de6-f3', frontTarget: 'Ich möchte arbeiten', frontPhonetic: 'إيش موشته آربايتن', backAr: 'أود أن أعمل', backEn: 'I would like to work', exampleTarget: 'Ich möchte in Deutschland arbeiten.', exampleAr: 'أود أن أعمل في ألمانيا.' },
        { id: 'de6-f4', frontTarget: 'Ich muss lernen', frontPhonetic: 'إيش موس ليرنن', backAr: 'يجب أن أتعلم', backEn: 'I must learn', exampleTarget: 'Heute muss ich für die Prüfung lernen.', exampleAr: 'اليوم يجب أن أذاكر للامتحان.' },
      ],
      sentenceDrills: [
        { id: 'de6-d1', promptAr: 'أتعلم الألمانية لأنني أعمل هنا.', promptEn: 'I learn German because I work here.', targetSentence: 'Ich lerne Deutsch weil ich hier arbeite', chips: ['Ich', 'lerne', 'Deutsch', 'weil', 'ich', 'hier', 'arbeite'], l1TrapPrefix: ['weil', 'ich', 'arbeite'], cognitiveCoachHintAr: 'بعد weil لازم الفعل arbeite يكون آخر كلمة!', cognitiveCoachHintEn: 'Move "arbeite" to the end after "weil".' },
        { id: 'de6-d2', promptAr: 'أعرف أن هذا مهم.', promptEn: 'I know that it is important.', targetSentence: 'Ich weiß dass es wichtig ist', chips: ['Ich', 'weiß', 'dass', 'es', 'wichtig', 'ist'], l1TrapPrefix: ['dass', 'es', 'ist'], cognitiveCoachHintAr: 'بعد dass نضع الصفة wichtig ثم ist في النهاية.', cognitiveCoachHintEn: 'After "dass", place "ist" last.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'مقابلة تعريفية',
      sceneTitleEn: 'Introductory Interview',
      sceneSettingAr: 'توضح سبب تعلمك للألمانية وخطتك.',
      sceneSettingEn: 'Explaining your motivation for learning German.',
      turns: [
        { id: 'de6-t1', speaker: 'guide', speakerNameAr: 'فراو فيبر', speakerNameEn: 'Frau Weber', targetText: 'Warum lernen Sie Deutsch?', arabicMeaning: 'لماذا تتعلم الألمانية؟' },
        {
          id: 'de6-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Ich lerne Deutsch, weil ich hier studieren und arbeiten möchte.',
          arabicMeaning: 'أتعلم الألمانية لأنني أود أن أدرس وأعمل هنا.',
          options: ['Ich lerne Deutsch, weil ich hier studieren und arbeiten möchte.', 'Ich lerne Deutsch, weil möchte ich arbeiten.', 'Weil ich arbeite hier Deutsch.'],
          correctOptionIndex: 0,
          coachNoteAr: 'إتقان كامل لجملة weil وترتيب الفعل الناقص في النهاية!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de6-p1', target: 'weil ich Zeit habe', arabic: 'لأن عندي وقت' },
        { id: 'de6-p2', target: 'dass es wichtig ist', arabic: 'أن هذا مهم' },
        { id: 'de6-p3', target: 'Ich möchte arbeiten', arabic: 'أود أن أعمل' },
        { id: 'de6-p4', target: 'Ich muss lernen', arabic: 'يجب أن أتعلم' },
      ],
      recallPrompts: [
        { id: 'de6-r1', promptAr: 'اكتب: «لأن عندي وقت»', promptEn: 'Write: "weil ich Zeit habe"', targetAnswer: 'weil ich Zeit habe', hintAr: 'weil + ich + Zeit + habe', hintEn: 'Verb "habe" at the end' },
        { id: 'de6-r2', promptAr: 'اكتب: «أعرف أن هذا مهم»', promptEn: 'Write: "Ich weiß, dass es wichtig ist"', targetAnswer: 'Ich weiß, dass es wichtig ist', acceptableAnswers: ['ich weiss dass es wichtig ist', 'ich weiß dass es wichtig ist'], hintAr: 'Ich weiß, dass ... ist', hintEn: 'End with "ist"' },
      ],
    },
  },
  {
    id: 'de-lvl-7',
    levelNumber: 7,
    cefr: 'B1+',
    titleAr: 'الروابط المتقدمة (obwohl / deshalb) والجمل الموصولة',
    titleEn: 'Advanced Connectors (obwohl/deshalb) & Relative Clauses',
    subtitleAr: 'اربط أفكارك بالاستدراك والنتيجة وحافظ على ترتيب الفعل الصحيح',
    subtitleEn: 'Contrast ideas with obwohl and express results with deshalb',
    stage1: {
      titleAr: 'سر التفكير: الفرق بين obwohl (فعل في الآخر) و deshalb (فعل في ٢)',
      titleEn: 'Mental Model: obwohl (Verb-Final) vs deshalb (Verb-Second)',
      explanationAr:
        'أداة obwohl (بالرغم من أن) ترسل الفعل لآخر الجملة، بينما deshalb (لذلك) ظرف يحتل المركز الأول فيأتي الفعل بعدها مباشرة في المركز الثاني!',
      explanationEn:
        '"obwohl" is a subordinator (verb goes to the end), while "deshalb" is an adverb in slot 1 (verb comes immediately in slot 2).',
      contrastCards: [
        { id: 'de7-c1', arabicThought: 'بالرغم من أن الجو بارد، نخرج للتنزه', literalTrap: 'Obwohl das Wetter ist kalt, wir gehen raus', nativeTarget: 'Obwohl das Wetter kalt ist, gehen wir spazieren.', noteAr: 'ist في آخر شق obwohl، ثم gehen فوراً بعد الفاصلة.', noteEn: 'Verb-final in the obwohl clause, then verb-first in the main clause.' },
        { id: 'de7-c2', arabicThought: 'الوقت متأخر، لذلك أذهب إلى البيت', literalTrap: 'Es ist spät, deshalb ich gehe nach Hause', nativeTarget: 'Es ist spät, deshalb gehe ich nach Hause.', noteAr: 'بعد deshalb يأتي الفعل gehe مباشرة قبل الفاعل ich.', noteEn: '"deshalb" triggers V2 inversion: deshalb + gehe + ich.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de7-f1', frontTarget: 'obwohl', frontPhonetic: 'أوبڤول', backAr: 'بالرغم من أن', backEn: 'although', exampleTarget: 'Er arbeitet weiter, obwohl er müde ist.', exampleAr: 'يواصل العمل بالرغم من أنه متعب.' },
        { id: 'de7-f2', frontTarget: 'deshalb', frontPhonetic: 'ديسهالب', backAr: 'لذلك / ولهذا', backEn: 'therefore', exampleTarget: 'Es regnet, deshalb bleibe ich zu Hause.', exampleAr: 'إنها تمطر، لذلك أبقى في البيت.' },
        { id: 'de7-f3', frontTarget: 'trotzdem', frontPhonetic: 'تروتزديم', backAr: 'مع ذلك', backEn: 'nevertheless', exampleTarget: 'Es ist schwer, trotzdem versuche ich es.', exampleAr: 'الأمر صعب، مع ذلك سأحاول.' },
        { id: 'de7-f4', frontTarget: 'das Buch, das ich lese', frontPhonetic: 'داس بوخ، داس إيش ليزه', backAr: 'الكتاب الذي أقرأه', backEn: 'the book that I read', exampleTarget: 'Das Buch, das ich lese, ist spannend.', exampleAr: 'الكتاب الذي أقرأه مشوق.' },
      ],
      sentenceDrills: [
        { id: 'de7-d1', promptAr: 'الوقت متأخر، لذلك أذهب إلى البيت.', promptEn: 'It is late, therefore I go home.', targetSentence: 'Es ist spät deshalb gehe ich nach Hause', chips: ['Es', 'ist', 'spät', 'deshalb', 'gehe', 'ich', 'nach', 'Hause'], l1TrapPrefix: ['deshalb', 'ich'], cognitiveCoachHintAr: 'بعد deshalb يأتي الفعل gehe في المركز ٢ قبل ich!', cognitiveCoachHintEn: 'Invert after "deshalb": gehe ich.' },
        { id: 'de7-d2', promptAr: 'الأمر صعب، مع ذلك سأحاول.', promptEn: 'It is hard, nevertheless I try it.', targetSentence: 'Es ist schwer trotzdem versuche ich es', chips: ['Es', 'ist', 'schwer', 'trotzdem', 'versuche', 'ich', 'es'], l1TrapPrefix: ['trotzdem', 'ich'], cognitiveCoachHintAr: 'بعد trotzdem نطبق قاعدة V2: versuche ich.', cognitiveCoachHintEn: 'After "trotzdem", put verb "versuche" before "ich".' },
      ],
    },
    stage3: {
      sceneTitleAr: 'تجاوز تحدٍ في المشروع',
      sceneTitleEn: 'Overcoming a Project Challenge',
      sceneSettingAr: 'شرح قرار عملي باستخدام الروابط.',
      sceneSettingEn: 'Explaining a decision using connectors.',
      turns: [
        { id: 'de7-t1', speaker: 'guide', speakerNameAr: 'ماركوس', speakerNameEn: 'Markus', targetText: 'Schaffen wir den Termin diese Woche?', arabicMeaning: 'هل سنلحق بالموعد النهائي هذا الأسبوع؟' },
        {
          id: 'de7-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Obwohl die Aufgabe komplex ist, schaffen wir sie; deshalb beginnen wir sofort.',
          arabicMeaning: 'بالرغم من أن المهمة معقدة، سننجزها؛ لذلك نبدأ فوراً.',
          options: ['Obwohl die Aufgabe komplex ist, schaffen wir sie; deshalb beginnen wir sofort.', 'Obwohl ist die Aufgabe komplex, wir beginnen.', 'Deshalb wir beginnen obwohl.'],
          correctOptionIndex: 0,
          coachNoteAr: 'تحكم مذهل في الفرق بين obwohl و deshalb!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de7-p1', target: 'obwohl', arabic: 'بالرغم من أن' },
        { id: 'de7-p2', target: 'deshalb', arabic: 'لذلك' },
        { id: 'de7-p3', target: 'trotzdem', arabic: 'مع ذلك' },
        { id: 'de7-p4', target: 'das Buch, das ich lese', arabic: 'الكتاب الذي أقرأه' },
      ],
      recallPrompts: [
        { id: 'de7-r1', promptAr: 'اكتب: «لذلك أبقى في البيت»', promptEn: 'Write: "deshalb bleibe ich zu Hause"', targetAnswer: 'deshalb bleibe ich zu Hause', hintAr: 'deshalb + bleibe + ich...', hintEn: 'V2 after deshalb' },
        { id: 'de7-r2', promptAr: 'اكتب بالألمانية: «بالرغم من أن»', promptEn: 'Write: "obwohl"', targetAnswer: 'obwohl', hintAr: 'o-b-w-o-h-l', hintEn: 'Subordinator for although' },
      ],
    },
  },
  {
    id: 'de-lvl-8',
    levelNumber: 8,
    cefr: 'B2',
    titleAr: 'التفكير الشرطي (Konjunktiv II) والمبني للمجهول',
    titleEn: 'Conditionals (Konjunktiv II) & Passive Voice',
    subtitleAr: 'عبّر عن الافتراض والأدب الرفيع بـ würde / hätte / wäre',
    subtitleEn: 'Express hypotheticals and polite requests with Konjunktiv II',
    stage1: {
      titleAr: 'سر التفكير: صيغة Konjunktiv II مفتاح الأدب والافتراض في ألمانيا',
      titleEn: 'Mental Model: Konjunktiv II for Politeness & Hypotheticals',
      explanationAr:
        'للحديث عن «لو كان عندي» نستخدم hätte، و«لو كنتُ» نستخدم wäre، وللأفعال الأخرى نستخدم würde + المصدر في النهاية: Wenn ich mehr Zeit hätte, würde ich mehr lesen.',
      explanationEn:
        'Use hätte (would have), wäre (would be), and würde + infinitive for polite requests and hypothetical "if" scenarios.',
      contrastCards: [
        { id: 'de8-c1', arabicThought: 'لو كان عندي وقت أكثر، لسافرت', literalTrap: 'Wenn ich habe Zeit, ich reise', nativeTarget: 'Wenn ich mehr Zeit hätte, würde ich reisen.', noteAr: 'hätte في آخر شق wenn، ثم würde فوراً في الشق الثاني.', noteEn: 'Subjunctive "hätte" + "würde ... reisen".' },
        { id: 'de8-c2', arabicThought: 'هل يمكنك مساعدتي من فضلك؟ (بأدب)', literalTrap: 'Kannst du mir helfen?', nativeTarget: 'Könnten Sie mir bitte helfen?', noteAr: 'Könnten أرقى وأكثر تهذيباً في المواقف الرسمية.', noteEn: '"Könnten Sie..." is the gold-standard polite German request.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de8-f1', frontTarget: 'Ich hätte gern', frontPhonetic: 'إيش هِتّه جيرن', backAr: 'أودّ لو أحصل على (مهذب)', backEn: 'I would like', exampleTarget: 'Ich hätte gern einen Kaffee.', exampleAr: 'أود الحصول على قهوة.' },
        { id: 'de8-f2', frontTarget: 'Wenn ich Zeit hätte', frontPhonetic: 'ڤين إيش تسايت هِتّه', backAr: 'لو كان عندي وقت', backEn: 'if I had time', exampleTarget: 'Wenn ich Zeit hätte, würde ich reisen.', exampleAr: 'لو كان عندي وقت لسافرت.' },
        { id: 'de8-f3', frontTarget: 'Das wäre wunderbar', frontPhonetic: 'داس ڤيره ڤونداربار', backAr: 'سيكون ذلك رائعاً', backEn: 'that would be wonderful', exampleTarget: 'Ein Treffen morgen wäre wunderbar.', exampleAr: 'لقاء غداً سيكون رائعاً.' },
        { id: 'de8-f4', frontTarget: 'Es wird gebaut', frontPhonetic: 'إس ڤيرت جيباوت', backAr: 'يتم بناؤه (مبني للمجهول)', backEn: 'it is being built (passive)', exampleTarget: 'Hier wird eine neue Schule gebaut.', exampleAr: 'يُبنى هنا مدرسة جديدة.' },
      ],
      sentenceDrills: [
        { id: 'de8-d1', promptAr: 'لو كان عندي وقت، لسافرت.', promptEn: 'If I had time, I would travel.', targetSentence: 'Wenn ich Zeit hätte würde ich reisen', chips: ['Wenn', 'ich', 'Zeit', 'hätte', 'würde', 'ich', 'reisen'], l1TrapPrefix: ['Wenn', 'ich', 'hätte'], cognitiveCoachHintAr: 'hätte في نهاية الشق الأول، و würde فوراً بعده قبل ich.', cognitiveCoachHintEn: 'End the wenn-clause with "hätte", then invert "würde ich".' },
        { id: 'de8-d2', promptAr: 'سيكون ذلك رائعاً.', promptEn: 'That would be wonderful.', targetSentence: 'Das wäre wunderbar', chips: ['Das', 'wäre', 'wunderbar'], l1TrapPrefix: ['wunderbar'], cognitiveCoachHintAr: 'Das + wäre + wunderbar.', cognitiveCoachHintEn: 'Subject Das + wäre + wunderbar.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'نقاش مهذب في العمل',
      sceneTitleEn: 'Polite Workplace Discussion',
      sceneSettingAr: 'تقديم اقتراح مهذب باستخدام Konjunktiv II.',
      sceneSettingEn: 'Making a tactful suggestion.',
      turns: [
        { id: 'de8-t1', speaker: 'guide', speakerNameAr: 'شتيفان', speakerNameEn: 'Stefan', targetText: 'Wie könnten wir das Projekt noch schneller machen?', arabicMeaning: 'كيف يمكننا تسريع المشروع أكثر؟' },
        {
          id: 'de8-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Wenn wir die Aufgaben klar teilen würden, wäre das Team doppelt so effizient.',
          arabicMeaning: 'لو قسّمنا المهام بوضوح، لكان الفريق مضاعف الكفاءة.',
          options: ['Wenn wir die Aufgaben klar teilen würden, wäre das Team doppelt so effizient.', 'Wenn wir teilen Aufgaben, ist das Team.', 'Wäre das Team wenn wir teilen.'],
          correctOptionIndex: 0,
          coachNoteAr: 'أسلوب B2 راقٍ ومهني جداً!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de8-p1', target: 'Ich hätte gern', arabic: 'أودّ (مهذب)' },
        { id: 'de8-p2', target: 'Wenn ich Zeit hätte', arabic: 'لو كان عندي وقت' },
        { id: 'de8-p3', target: 'Das wäre wunderbar', arabic: 'سيكون ذلك رائعاً' },
        { id: 'de8-p4', target: 'Es wird gebaut', arabic: 'يتم بناؤه' },
      ],
      recallPrompts: [
        { id: 'de8-r1', promptAr: 'اكتب: «سيكون ذلك رائعاً»', promptEn: 'Write: "Das wäre wunderbar"', targetAnswer: 'Das wäre wunderbar', acceptableAnswers: ['das waere wunderbar'], hintAr: 'Das wäre ...', hintEn: 'Use wäre' },
        { id: 'de8-r2', promptAr: 'اكتب: «أودّ (بأدب)»', promptEn: 'Write: "Ich hätte gern"', targetAnswer: 'Ich hätte gern', acceptableAnswers: ['ich haette gern'], hintAr: 'Ich hätte ...', hintEn: 'Polite Konjunktiv II' },
      ],
    },
  },
  {
    id: 'de-lvl-9',
    levelNumber: 9,
    cefr: 'C1',
    titleAr: 'الألمانية المهنية والأكاديمية (Nominalstil)',
    titleEn: 'Academic & Professional German',
    subtitleAr: 'الأسماء المركبة والأسلوب الاسمي الدقيق في التقارير والأبحاث',
    subtitleEn: 'Command nominal style, formal prepositions, and executive phrasing',
    stage1: {
      titleAr: 'سر التفكير: الأسلوب الاسمي (Nominalstil) سر التقارير الألمانية',
      titleEn: 'Mental Model: Nominal Style Condenses Complex Ideas',
      explanationAr:
        'في المقالات الأكاديمية والتقارير الألمانية نستخدم حروف جر مع المضاف إليه (Genitiv) مثل aufgrund (بناءً على) و trotz (رغم) متبوعة باسم: Aufgrund der Daten empfehlen wir...',
      explanationEn:
        'C1 German compresses clauses into Genitive prepositional phrases: aufgrund (due to), trotz (despite), während (during).',
      contrastCards: [
        { id: 'de9-c1', arabicThought: 'بناءً على النتائج نوصي بتطوير النظام', literalTrap: 'Weil die Ergebnisse, wir sagen System besser', nativeTarget: 'Aufgrund der Ergebnisse empfehlen wir eine Optimierung.', noteAr: 'aufgrund يتبعها المضاف إليه (der Ergebnisse) ثم الفعل في المركز ٢.', noteEn: 'Genitive phrase in slot 1 followed by V2 verb "empfehlen".' },
        { id: 'de9-c2', arabicThought: 'أثناء الاجتماع ناقشنا الخطة', literalTrap: 'In das Meeting wir sprachen Plan', nativeTarget: 'Während der Besprechung diskutierten wir den Plan.', noteAr: 'während تأخذ Genitiv: der Besprechung.', noteEn: '"Während" takes Genitive (der Besprechung).' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de9-f1', frontTarget: 'aufgrund der Ergebnisse', frontPhonetic: 'آوفجرونت دير إرجيبنيسه', backAr: 'بناءً على النتائج', backEn: 'based on the results', exampleTarget: 'Aufgrund der Ergebnisse handeln wir sofort.', exampleAr: 'بناءً على النتائج نتحرك فوراً.' },
        { id: 'de9-f2', frontTarget: 'wir empfehlen', frontPhonetic: 'ڤير إمبفيلن', backAr: 'نحن نوصي', backEn: 'we recommend', exampleTarget: 'Wir empfehlen eine klare Strategie.', exampleAr: 'نوصي باستراتيجية واضحة.' },
        { id: 'de9-f3', frontTarget: 'die Lösung', frontPhonetic: 'دي لوزونج', backAr: 'الحلّ', backEn: 'the solution', exampleTarget: 'Diese Lösung spart viel Zeit.', exampleAr: 'هذا الحل يوفر وقتاً كثيراً.' },
        { id: 'de9-f4', frontTarget: 'trotz der Herausforderungen', frontPhonetic: 'تروتس دير هيراوسفورديرونجن', backAr: 'رغم التحديات', backEn: 'despite the challenges', exampleTarget: 'Trotz der Herausforderungen erreichten wir das Ziel.', exampleAr: 'رغم التحديات حققنا الهدف.' },
      ],
      sentenceDrills: [
        { id: 'de9-d1', promptAr: 'بناءً على النتائج نوصي بالحل.', promptEn: 'Based on the results, we recommend the solution.', targetSentence: 'Aufgrund der Ergebnisse empfehlen wir die Lösung', chips: ['Aufgrund', 'der', 'Ergebnisse', 'empfehlen', 'wir', 'die', 'Lösung'], l1TrapPrefix: ['Aufgrund', 'der', 'Ergebnisse', 'wir'], cognitiveCoachHintAr: 'بعد العبارة الجرّية يأتي الفعل empfehlen مباشرة قبل wir.', cognitiveCoachHintEn: 'Keep V2: empfehlen comes right before wir.' },
        { id: 'de9-d2', promptAr: 'نوصي باستراتيجية واضحة.', promptEn: 'We recommend a clear strategy.', targetSentence: 'Wir empfehlen eine klare Strategie', chips: ['Wir', 'empfehlen', 'eine', 'klare', 'Strategie'], l1TrapPrefix: ['Strategie'], cognitiveCoachHintAr: 'الفاعل Wir ثم empfehlen ثم المفعول eine klare Strategie.', cognitiveCoachHintEn: 'Subject + verb + feminine accusative object.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'عرض تقرير في شركة ألمانية',
      sceneTitleEn: 'Executive Briefing in Munich',
      sceneSettingAr: 'تقديم توصية مبنية على البيانات.',
      sceneSettingEn: 'Delivering a data-backed recommendation.',
      turns: [
        { id: 'de9-t1', speaker: 'guide', speakerNameAr: 'د. هوفمان', speakerNameEn: 'Dr. Hoffmann', targetText: 'Welche Schlussfolgerung ziehen Sie aus der Analyse?', arabicMeaning: 'ما الاستنتاج الذي تخلص إليه من التحليل؟' },
        {
          id: 'de9-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Aufgrund der Ergebnisse empfehlen wir eine nachhaltige Lösung für alle Nutzer.',
          arabicMeaning: 'بناءً على النتائج نوصي بحل مستدام لجميع المستخدمين.',
          options: ['Aufgrund der Ergebnisse empfehlen wir eine nachhaltige Lösung für alle Nutzer.', 'Weil Ergebnisse wir Lösung empfehlen.', 'Die Lösung aufgrund wir.'],
          correctOptionIndex: 0,
          coachNoteAr: 'صياغة C1 احترافية بدقة لغوية عالية!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de9-p1', target: 'aufgrund der Ergebnisse', arabic: 'بناءً على النتائج' },
        { id: 'de9-p2', target: 'wir empfehlen', arabic: 'نحن نوصي' },
        { id: 'de9-p3', target: 'die Lösung', arabic: 'الحلّ' },
        { id: 'de9-p4', target: 'trotz der Herausforderungen', arabic: 'رغم التحديات' },
      ],
      recallPrompts: [
        { id: 'de9-r1', promptAr: 'اكتب بالألمانية: «نحن نوصي»', promptEn: 'Write: "wir empfehlen"', targetAnswer: 'wir empfehlen', hintAr: 'wir + empfehlen', hintEn: 'Formal recommendation verb' },
        { id: 'de9-r2', promptAr: 'اكتب: «الحلّ» مع أداتها', promptEn: 'Write: "die Lösung"', targetAnswer: 'die Lösung', acceptableAnswers: ['die loesung'], hintAr: 'die + Lösung', hintEn: 'Feminine noun ending in -ung' },
      ],
    },
  },
  {
    id: 'de-lvl-10',
    levelNumber: 10,
    cefr: 'C1+',
    titleAr: 'البلاغة والدقة وقمة إتقان الألمانية',
    titleEn: 'C1+ German Rhetoric, Nuance & Mastery',
    subtitleAr: 'جزيئات النبرة (doch / mal / eben) والتعابير الأصيلة لطلاقة المتحدثين',
    subtitleEn: 'Master modal particles, nuanced idioms, and persuasive C1+ German',
    stage1: {
      titleAr: 'سر التفكير: جزيئات النبرة والتعابير الثابتة تصنع الطلاقة الأصيلة',
      titleEn: 'Mental Model: Nuanced Idioms & Rhetoric Elevate German to C1+',
      explanationAr:
        'في قمة الإتقان نجمع بين الدقة البنيوية والتعابير الألمانية الأصيلة مثل auf den Punkt bringen (يلخّص جوهر الفكرة) و zweifellos (بلا شك) لنقل المعنى بأناقة وإقناع.',
      explanationEn:
        'C1+ German blends rhetorical precision with native idioms like "auf den Punkt bringen" (hit the nail on the head) and "zweifellos" (undoubtedly).',
      contrastCards: [
        { id: 'de10-c1', arabicThought: 'أنت لخّصت جوهر الفكرة بدقة', literalTrap: 'Du bringst Punkt', nativeTarget: 'Sie bringen es genau auf den Punkt.', noteAr: 'auf den Punkt bringen تعبير ألماني أصيل للإصابة في صميم الفكرة.', noteEn: 'Idiomatic C1+ German: "etwas auf den Punkt bringen".' },
        { id: 'de10-c2', arabicThought: 'بلا شك، الاستمرار يصنع الإتقان', literalTrap: 'Ohne Zweifel Übung ist Meister', nativeTarget: 'Zweifellos macht Übung den Meister.', noteAr: 'مثل ألماني شهير مع ظرف التوكيد zweifellos.', noteEn: 'Classic German proverb with emphatic "zweifellos".' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'de10-f1', frontTarget: 'auf den Punkt bringen', frontPhonetic: 'آوف دين بونكت برينجن', backAr: 'يلخّص جوهر الموضوع', backEn: 'to get straight to the point', exampleTarget: 'Er hat das Problem auf den Punkt gebracht.', exampleAr: 'لخّص المشكلة في صميمها.' },
        { id: 'de10-f2', frontTarget: 'zweifellos', frontPhonetic: 'تسفايفل-لوس', backAr: 'بلا شك', backEn: 'undoubtedly', exampleTarget: 'Das ist zweifellos der richtige Weg.', exampleAr: 'هذا بلا شك الطريق الصحيح.' },
        { id: 'de10-f3', frontTarget: 'Übung macht den Meister', frontPhonetic: 'أوبونج ماخت دين مايستر', backAr: 'التدريب يصنع المحترف', backEn: 'practice makes perfect', exampleTarget: 'Bleib dran, denn Übung macht den Meister.', exampleAr: 'واصل، فالتدريب يصنع المحترف.' },
        { id: 'de10-f4', frontTarget: 'im Grunde genommen', frontPhonetic: 'إم جرونده جينومن', backAr: 'في جوهر الأمر / أساساً', backEn: 'basically / fundamentally', exampleTarget: 'Im Grunde genommen sind wir uns einig.', exampleAr: 'في جوهر الأمر نحن متفقون.' },
      ],
      sentenceDrills: [
        { id: 'de10-d1', promptAr: 'هذا بلا شك الطريق الصحيح.', promptEn: 'This is undoubtedly the right way.', targetSentence: 'Das ist zweifellos der richtige Weg', chips: ['Das', 'ist', 'zweifellos', 'der', 'richtige', 'Weg'], l1TrapPrefix: ['Weg'], cognitiveCoachHintAr: 'Das ist + zweifellos + der richtige Weg.', cognitiveCoachHintEn: 'Place "zweifellos" right after "ist".' },
        { id: 'de10-d2', promptAr: 'التدريب يصنع المحترف.', promptEn: 'Practice makes perfect.', targetSentence: 'Übung macht den Meister', chips: ['Übung', 'macht', 'den', 'Meister'], l1TrapPrefix: ['Meister'], cognitiveCoachHintAr: 'المثل الألماني الشهير: Übung macht den Meister.', cognitiveCoachHintEn: 'Proverb: Übung macht den Meister.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'ختام مؤتمر دولي في برلين',
      sceneTitleEn: 'International Summit Closing in Berlin',
      sceneSettingAr: 'كلمة ختامية مقنعة بطلاقة C1+.',
      sceneSettingEn: 'Delivering a persuasive closing remark.',
      turns: [
        { id: 'de10-t1', speaker: 'guide', speakerNameAr: 'المشرفة كلارا', speakerNameEn: 'Moderator Klara', targetText: 'Wie fassen Sie unsere heutige Diskussion zusammen?', arabicMeaning: 'كيف تلخص نقاشنا اليوم؟' },
        {
          id: 'de10-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Im Grunde genommen ist es zweifellos klar: Übung macht den Meister, und genau das bringt unsere Vision auf den Punkt.',
          arabicMeaning: 'في جوهر الأمر واضح بلا شك: التدريب يصنع المحترف، وهذا بالضبط يلخص رؤيتنا.',
          options: ['Im Grunde genommen ist es zweifellos klar: Übung macht den Meister, und genau das bringt unsere Vision auf den Punkt.', 'Auf den Punkt Übung zweifellos nicht.', 'Im Grunde wir Meister.'],
          correctOptionIndex: 0,
          coachNoteAr: 'إتقان بلاغي مذهل — تهانينا على قمة الألمانية C1+!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'de10-p1', target: 'auf den Punkt bringen', arabic: 'يلخّص جوهر الفكرة' },
        { id: 'de10-p2', target: 'zweifellos', arabic: 'بلا شك' },
        { id: 'de10-p3', target: 'Übung macht den Meister', arabic: 'التدريب يصنع المحترف' },
        { id: 'de10-p4', target: 'im Grunde genommen', arabic: 'في جوهر الأمر' },
      ],
      recallPrompts: [
        { id: 'de10-r1', promptAr: 'اكتب بالألمانية: «بلا شك»', promptEn: 'Write: "zweifellos"', targetAnswer: 'zweifellos', hintAr: 'z-w-e-i-f-e-l-l-o-s', hintEn: 'Means undoubtedly' },
        { id: 'de10-r2', promptAr: 'اكتب المثل: «التدريب يصنع المحترف»', promptEn: 'Write: "Übung macht den Meister"', targetAnswer: 'Übung macht den Meister', acceptableAnswers: ['uebung macht den meister'], hintAr: 'Übung macht ...', hintEn: 'Classic German proverb' },
      ],
    },
  },
]);


// French (fr), Spanish (es), and Turkish (tr) are lazy-loaded from public/packs/{lang}.json

// =========================================================================
// ITALIAN (it)
// =========================================================================
export const ITALIAN_COGNITIVE_CURRICULUM: readonly CognitiveLevelDefinition[] = buildFullLevels('it', [
  {
    id: 'it-lvl-1',
    levelNumber: 1,
    cefr: 'Pre-A0',
    titleAr: 'التحية الموسيقية وأسرار c / g',
    titleEn: 'Italian Greetings & c/g Pronunciation',
    subtitleAr: 'افهم متى تُنطق الـ c كافاً ومتى تُنطق «تش»',
    subtitleEn: 'Master soft c/g before e/i vs hard c/g before a/o/u',
    stage1: {
      titleAr: 'سر التفكير: حرفا e و i يلينان الـ c و g في الإيطالية!',
      titleEn: 'Mental Model: Soft vs Hard C and G',
      explanationAr:
        'في الإيطالية: لو جاء بعد c حرف e أو i تُنطق «تش» (زي Ciao تشاو، Grazie جراتسي)، ولو جاء بعده a/o/u تُنطق «ك» (زي Come كومي، Caffè كافيه). كل الحروف بتتنطق بوضوح وإيقاع مريح.',
      explanationEn: 'Before e/i, c = /tʃ/ and g = /dʒ/. Before a/o/u, c = /k/ and g = /g/.',
      contrastCards: [
        { id: 'it1-c1', arabicThought: 'أهلاً، اسمي ماركو', literalTrap: 'Ciao, mio nome Marco', nativeTarget: 'Ciao, mi chiamo Marco.', noteAr: 'بنستخدم Mi chiamo للتعريف بالاسم (الـ ch تنطق ك).', noteEn: '"ch" keeps /k/ sound before i: mi chiamo.' },
        { id: 'it1-c2', arabicThought: 'تشرفت بمعرفتك', literalTrap: 'Bene vedere te', nativeTarget: 'Piacere di conoscerti.', noteAr: 'عبارة Piacere وحدها كافية للترحيب اللبق.', noteEn: 'Polite standard greeting.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it1-f1', frontTarget: 'Buongiorno', backAr: 'صباح الخير / نهارك سعيد', backEn: 'Good morning', exampleTarget: 'Buongiorno, come sta?', exampleAr: 'صباح الخير، كيف حالك؟' },
        { id: 'it1-f2', frontTarget: 'Mi chiamo', backAr: 'اسمي هو', backEn: 'My name is', exampleTarget: 'Mi chiamo Sara.', exampleAr: 'اسمي سارة.' },
        { id: 'it1-f3', frontTarget: 'Piacere', backAr: 'تشرفت بمعرفتك', backEn: 'Nice to meet you', exampleTarget: 'Piacere di conoscerti.', exampleAr: 'تشرفت بمعرفتك.' },
        { id: 'it1-f4', frontTarget: 'Grazie mille', backAr: 'ألف شكر', backEn: 'Thank you very much', exampleTarget: 'Grazie mille per tutto.', exampleAr: 'ألف شكر على كل شيء.' },
      ],
      sentenceDrills: [
        { id: 'it1-d1', promptAr: 'صباح الخير، اسمي عمر.', promptEn: 'Good morning, my name is Omar.', targetSentence: 'Buongiorno, mi chiamo Omar', chips: ['Buongiorno,', 'mi', 'chiamo', 'Omar'], cognitiveCoachHintAr: 'نبدأ بالتحية ثم mi chiamo قبل الاسم.', cognitiveCoachHintEn: 'Greeting followed by "mi chiamo".' },
        { id: 'it1-d2', promptAr: 'أنا من مصر.', promptEn: 'I am from Egypt.', targetSentence: 'Sono dall’Egitto', chips: ['Sono', 'dall’Egitto'], cognitiveCoachHintAr: 'الفعل Sono يغني عن تكرار الضمير io.', cognitiveCoachHintEn: '"Sono" already implies "I".' },
      ],
    },
    stage3: {
      sceneTitleAr: 'تعارف في القطار',
      sceneTitleEn: 'On the Train',
      sceneSettingAr: 'تحية إيطالية دافئة.',
      sceneSettingEn: 'Warm Italian introduction.',
      turns: [
        { id: 'it1-t1', speaker: 'guide', speakerNameAr: 'جوليا', speakerNameEn: 'Giulia', targetText: 'Ciao! Come ti chiami?', arabicMeaning: 'أهلاً! ما اسمك؟' },
        {
          id: 'it1-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Ciao, mi chiamo Nadia. Piacere!',
          arabicMeaning: 'أهلاً، اسمي نادية. تشرفت!',
          options: ['Ciao, mi chiamo Nadia. Piacere!', 'Io nome Nadia bene.', 'Grazie io sono chiamo.'],
          correctOptionIndex: 0,
          coachNoteAr: 'برافو! إيطالي أصلي وسلس.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it1-p1', target: 'Buongiorno', arabic: 'صباح الخير' },
        { id: 'it1-p2', target: 'Mi chiamo', arabic: 'اسمي' },
        { id: 'it1-p3', target: 'Piacere', arabic: 'تشرفت' },
        { id: 'it1-p4', target: 'Grazie mille', arabic: 'ألف شكر' },
      ],
      recallPrompts: [
        { id: 'it1-r1', promptAr: 'اكتب بالإيطالية: «اسمي علي»', promptEn: 'Write: "Mi chiamo Ali"', targetAnswer: 'Mi chiamo Ali', hintAr: 'Mi chiamo...', hintEn: 'Use "Mi chiamo"' },
        { id: 'it1-r2', promptAr: 'اكتب بالإيطالية: «ألف شكر»', promptEn: 'Write: "Grazie mille"', targetAnswer: 'Grazie mille', hintAr: 'Grazie...', hintEn: 'Use "Grazie mille"' },
      ],
    },
  },
  {
    id: 'it-lvl-2',
    levelNumber: 2,
    cefr: 'A0',
    titleAr: 'الشدة الإيطالية والأدوات (il / la)',
    titleEn: 'Double Consonants & Café Italian',
    subtitleAr: 'أطِل الحرف المشدد كما في العربية ولا تتعجل النطق',
    subtitleEn: 'Hold double consonants like Arabic Shadda for clear meaning',
    stage1: {
      titleAr: 'سر التفكير: الشدة في الإيطالي زي الشدة في العربي بالظبط!',
      titleEn: 'Mental Model: Geminate Consonants = Arabic Shadda',
      explanationAr:
        'كمتحدث عربي عندك ميزة ضخمة في الإيطالي! الحرف المكرر مثل Caffè أو Latte أو Penna يُنطق مشدداً تماماً زي الشدة في «قهوة / ستّة». وبدون الشدة الكلمة بيتغير معناها (casa بيت vs cassa خزينة).',
      explanationEn: 'Double letters in Italian are held longer just like Arabic Shadda and can distinguish words.',
      contrastCards: [
        { id: 'it2-c1', arabicThought: 'القهوة ساخنة', literalTrap: 'Caffè caldo', nativeTarget: 'Il caffè è caldo.', noteAr: 'نحتاج أداة التعريف il + فعل الربط è.', noteEn: 'Definite article "il" + linking "è".' },
        { id: 'it2-c2', arabicThought: 'ماء بارد من فضلك', literalTrap: 'Acqua freddo', nativeTarget: 'Acqua fredda, per favore.', noteAr: 'acqua مؤنثة فتاخد fredda بالتاء/الـ a.', noteEn: 'Feminine "acqua" agrees with "fredda".' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it2-f1', frontTarget: 'il caffè', backAr: 'القهوة (مذكر)', backEn: 'the coffee', exampleTarget: 'Il caffè è caldo.', exampleAr: 'القهوة ساخنة.' },
        { id: 'it2-f2', frontTarget: 'l’acqua', backAr: 'الماء (مؤنث)', backEn: 'the water', exampleTarget: 'Vorrei dell’acqua fredda.', exampleAr: 'أود ماءً بارداً.' },
        { id: 'it2-f3', frontTarget: 'per favore', backAr: 'من فضلك', backEn: 'please', exampleTarget: 'Un tè, per favore.', exampleAr: 'شاي من فضلك.' },
        { id: 'it2-f4', frontTarget: 'Vorrei', backAr: 'أود / أريد بلطف', backEn: 'I would like', exampleTarget: 'Vorrei un espresso, per favore.', exampleAr: 'أود إسبريسو من فضلك.' },
      ],
      sentenceDrills: [
        { id: 'it2-d1', promptAr: 'أود قهوة ساخنة من فضلك.', promptEn: 'I would like a hot coffee, please.', targetSentence: 'Vorrei un caffè caldo, per favore', chips: ['Vorrei', 'un', 'caffè', 'caldo,', 'per', 'favore'], cognitiveCoachHintAr: 'نبدأ بالطلب اللطيف Vorrei ثم un caffè caldo.', cognitiveCoachHintEn: 'Start with "Vorrei" + "un caffè caldo".' },
        { id: 'it2-d2', promptAr: 'القهوة ساخنة.', promptEn: 'The coffee is hot.', targetSentence: 'Il caffè è caldo', chips: ['Il', 'caffè', 'è', 'caldo'], l1TrapPrefix: ['Il', 'caffè', 'caldo'], cognitiveCoachHintAr: 'حط فعل الكينونة è (عليه نبرة) بين القهوة والصفة!', cognitiveCoachHintEn: 'Include "è" between noun and adjective.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في المقهى الإيطالي',
      sceneTitleEn: 'At the Espresso Bar',
      sceneSettingAr: 'طلب سريع وأنيق.',
      sceneSettingEn: 'Quick Italian bar order.',
      turns: [
        { id: 'it2-t1', speaker: 'guide', speakerNameAr: 'لويجي', speakerNameEn: 'Luigi', targetText: 'Buongiorno! Cosa desidera?', arabicMeaning: 'صباح الخير! ماذا تطلب؟' },
        {
          id: 'it2-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Vorrei un caffè caldo, per favore.',
          arabicMeaning: 'أود قهوة ساخنة من فضلك.',
          options: ['Vorrei un caffè caldo, per favore.', 'Io voglio caldo caffè.', 'Il caffè freddo grazie non.'],
          correctOptionIndex: 0,
          coachNoteAr: 'أنيق وواضح تماماً!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it2-p1', target: 'Vorrei', arabic: 'أود بلطف' },
        { id: 'it2-p2', target: 'per favore', arabic: 'من فضلك' },
        { id: 'it2-p3', target: 'Il caffè è caldo', arabic: 'القهوة ساخنة' },
        { id: 'it2-p4', target: 'l’acqua', arabic: 'الماء' },
      ],
      recallPrompts: [
        { id: 'it2-r1', promptAr: 'اكتب بالإيطالية: «القهوة ساخنة»', promptEn: 'Write: "Il caffè è caldo"', targetAnswer: 'Il caffe e caldo', acceptableAnswers: ['il caffè è caldo'], hintAr: 'Il caffè è ...', hintEn: 'Use "è"' },
        { id: 'it2-r2', promptAr: 'اكتب بالإيطالية: «من فضلك»', promptEn: 'Write: "per favore"', targetAnswer: 'per favore', hintAr: 'per ...', hintEn: 'per favore' },
      ],
    },
  },
  {
    id: 'it-lvl-3',
    levelNumber: 3,
    cefr: 'A1',
    titleAr: 'إسقاط الضمير وفعل essere / avere',
    titleEn: 'Pro-Drop Verbs & essere / avere',
    subtitleAr: 'الفعل الإيطالي يغنيك عن تكرار io في كل جملة',
    subtitleEn: 'Drop redundant pronouns and distinguish essere vs avere',
    stage1: {
      titleAr: 'سر التفكير: مثل العربي، نهاية الفعل بتحدد مين اللي بيتكلم!',
      titleEn: 'Mental Model: Subject Pronouns Are Optional',
      explanationAr:
        'في الإيطالي مش محتاج تقول io في كل جملة: Sono pronto (أنا جاهز)، Ho fame (أنا جائع — زي الفرنسي بنملك الجوع والعطش!). بس لو عايز تشدد على نفسك تقول Io sono.',
      explanationEn: 'Verb endings make subject pronouns optional; "avere" (Ho) expresses hunger, thirst, and age.',
      contrastCards: [
        { id: 'it3-c1', arabicThought: 'أنا جائع الآن', literalTrap: 'Sono fame', nativeTarget: 'Ho fame adesso.', noteAr: 'الجوع والعطش ياخدوا Ho (أملك) مش Sono.', noteEn: 'Hunger takes "avere": Ho fame.' },
        { id: 'it3-c2', arabicThought: 'أنا جاهز للدرس', literalTrap: 'Ho pronto', nativeTarget: 'Sono pronto per la lezione.', noteAr: 'الصفة pronto تاخد Sono (essere).', noteEn: 'Adjectives use "essere": Sono pronto.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it3-f1', frontTarget: 'Sono pronto', backAr: 'أنا جاهز', backEn: 'I am ready', exampleTarget: 'Sono pronto per iniziare.', exampleAr: 'أنا جاهز للبدء.' },
        { id: 'it3-f2', frontTarget: 'Ho fame', backAr: 'أنا جائع', backEn: 'I am hungry', exampleTarget: 'Ho fame, mangiamo!', exampleAr: 'أنا جائع، لنأكل!' },
        { id: 'it3-f3', frontTarget: 'Ho sete', backAr: 'أنا عطشان', backEn: 'I am thirsty', exampleTarget: 'Ho molta sete.', exampleAr: 'أنا عطشان جداً.' },
        { id: 'it3-f4', frontTarget: 'Studio italiano', backAr: 'أدرس الإيطالية', backEn: 'I study Italian', exampleTarget: 'Studio italiano ogni giorno.', exampleAr: 'أدرس الإيطالية كل يوم.' },
      ],
      sentenceDrills: [
        { id: 'it3-d1', promptAr: 'أنا جاهز الآن.', promptEn: 'I am ready now.', targetSentence: 'Sono pronto adesso', chips: ['Sono', 'pronto', 'adesso'], cognitiveCoachHintAr: 'Sono وحدها بتعبر عن «أنا أكون».', cognitiveCoachHintEn: 'Start directly with "Sono pronto".' },
        { id: 'it3-d2', promptAr: 'أنا جائع وعطشان.', promptEn: 'I am hungry and thirsty.', targetSentence: 'Ho fame e ho sete', chips: ['Ho', 'fame', 'e', 'ho', 'sete'], l1TrapPrefix: ['Sono', 'fame'], cognitiveCoachHintAr: 'في الإيطالي الجوع والعطش ياخدوا Ho مش Sono!', cognitiveCoachHintEn: 'Use "Ho" with fame and sete.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'قبل المحاضرة',
      sceneTitleEn: 'Before Class',
      sceneSettingAr: 'التفريق بين essere و avere.',
      sceneSettingEn: 'Using essere vs avere.',
      turns: [
        { id: 'it3-t1', speaker: 'guide', speakerNameAr: 'فابيو', speakerNameEn: 'Fabio', targetText: 'Sei pronto per la lezione?', arabicMeaning: 'هل أنت جاهز للدرس؟' },
        {
          id: 'it3-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Sì, sono pronto ma ho un po’ di sete.',
          arabicMeaning: 'نعم، أنا جاهز لكنني عطشان قليلاً.',
          options: ['Sì, sono pronto ma ho un po’ di sete.', 'Sì, ho pronto e sono sete.', 'Pronto io sete.'],
          correctOptionIndex: 0,
          coachNoteAr: 'فنان! sono للصفة و ho للعطش.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it3-p1', target: 'Sono pronto', arabic: 'أنا جاهز' },
        { id: 'it3-p2', target: 'Ho fame', arabic: 'أنا جائع' },
        { id: 'it3-p3', target: 'Ho sete', arabic: 'أنا عطشان' },
        { id: 'it3-p4', target: 'ogni giorno', arabic: 'كل يوم' },
      ],
      recallPrompts: [
        { id: 'it3-r1', promptAr: 'اكتب بالإيطالية: «أنا جاهز»', promptEn: 'Write: "Sono pronto"', targetAnswer: 'Sono pronto', hintAr: 'Sono ...', hintEn: 'Use "Sono"' },
        { id: 'it3-r2', promptAr: 'اكتب بالإيطالية: «أنا جائع»', promptEn: 'Write: "Ho fame"', targetAnswer: 'Ho fame', hintAr: 'Ho ...', hintEn: 'Use "Ho fame"' },
      ],
    },
  },
  {
    id: 'it-lvl-4',
    levelNumber: 4,
    cefr: 'A1+',
    titleAr: 'النفي المباشر (Non) والجمع الذكي',
    titleEn: 'Direct Negation (Non) & Plurals',
    subtitleAr: 'انفِ بأسهل كلمة Non واضبط نهايات الجمع -i و -e',
    subtitleEn: 'Negate with "non" and switch -o/-a endings to -i/-e plurals',
    stage1: {
      titleAr: 'سر التفكير: الجمع الإيطالي ما فيهوش s زي الإنجليزي؛ بيغير الحرف الأخير!',
      titleEn: 'Mental Model: Vowel Plurals (-o->-i, -a->-e)',
      explanationAr:
        'في الإيطالي النفي بسيط زي العربي: Non قبل الفعل (Non capisco = لا أفهم). والجمع بيغير الحركة الأخيرة بس: المذكر -o يبقى -i (libro -> libri)، والمؤنث -a يبقى -e (casa -> case).',
      explanationEn: 'Put "Non" directly before the verb. Plurals shift -o to -i and -a to -e.',
      contrastCards: [
        { id: 'it4-c1', arabicThought: 'لا أفهم', literalTrap: 'Capisco non', nativeTarget: 'Non capisco.', noteAr: 'Non قبل الفعل مباشرة.', noteEn: 'Place "Non" before the verb.' },
        { id: 'it4-c2', arabicThought: 'عندي كتابان جديدان', literalTrap: 'Ho due libros', nativeTarget: 'Ho due libri nuovi.', noteAr: 'جمع المذكر ينتهي بـ -i (libri nuovi).', noteEn: 'Masculine plural ends in -i.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it4-f1', frontTarget: 'Non capisco', backAr: 'لا أفهم', backEn: 'I do not understand', exampleTarget: 'Scusa, non capisco.', exampleAr: 'عذراً، لا أفهم.' },
        { id: 'it4-f2', frontTarget: 'Non lo so', backAr: 'لا أعرف', backEn: 'I do not know', exampleTarget: 'Non lo so ancora.', exampleAr: 'لا أعرف بعد.' },
        { id: 'it4-f3', frontTarget: 'i libri', backAr: 'الكتب (جمع مذكر)', backEn: 'the books', exampleTarget: 'I libri sono sul tavolo.', exampleAr: 'الكتب على الطاولة.' },
        { id: 'it4-f4', frontTarget: 'Mi piace', backAr: 'يعجبني', backEn: 'I like it', exampleTarget: 'Mi piace molto l’italiano.', exampleAr: 'تعجبني الإيطالية كثيراً.' },
      ],
      sentenceDrills: [
        { id: 'it4-d1', promptAr: 'عذراً، أنا لا أفهم.', promptEn: 'Excuse me, I do not understand.', targetSentence: 'Scusa, non capisco', chips: ['Scusa,', 'non', 'capisco'], l1TrapPrefix: ['Scusa,', 'capisco'], cognitiveCoachHintAr: 'النفي يبدأ بـ non قبل الفعل capisco.', cognitiveCoachHintEn: 'Put "non" before "capisco".' },
        { id: 'it4-d2', promptAr: 'أريد كتابين جديدين.', promptEn: 'I want two new books.', targetSentence: 'Voglio due libri nuovi', chips: ['Voglio', 'due', 'libri', 'nuovi'], cognitiveCoachHintAr: 'مفيش s في جمع الإيطالي! الكلمة والصفة بينتهوا بـ i.', cognitiveCoachHintEn: 'Italian plurals swap -o for -i.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في المكتبة',
      sceneTitleEn: 'At the Bookshop',
      sceneSettingAr: 'طلب كتب والسؤال بلطف.',
      sceneSettingEn: 'Asking politely in a bookshop.',
      turns: [
        { id: 'it4-t1', speaker: 'guide', speakerNameAr: 'إيلينا', speakerNameEn: 'Elena', targetText: 'Cerchi qualcosa di specifico?', arabicMeaning: 'هل تبحث عن شيء محدد؟' },
        {
          id: 'it4-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'Sì, vorrei due libri nuovi e mi piace questo.',
          arabicMeaning: 'نعم، أود كتابين جديدين ويعجبني هذا.',
          options: ['Sì, vorrei due libri nuovi e mi piace questo.', 'Voglio due libros.', 'Non voglio grazie questo sì.'],
          correctOptionIndex: 0,
          coachNoteAr: 'إتقان رائع للجمع الإيطالي!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it4-p1', target: 'Non capisco', arabic: 'لا أفهم' },
        { id: 'it4-p2', target: 'Non lo so', arabic: 'لا أعرف' },
        { id: 'it4-p3', target: 'i libri', arabic: 'الكتب' },
        { id: 'it4-p4', target: 'Mi piace', arabic: 'يعجبني' },
      ],
      recallPrompts: [
        { id: 'it4-r1', promptAr: 'اكتب بالإيطالية: «لا أفهم»', promptEn: 'Write: "Non capisco"', targetAnswer: 'Non capisco', hintAr: 'Non ...', hintEn: 'Use "Non capisco"' },
        { id: 'it4-r2', promptAr: 'اكتب بالإيطالية: «يعجبني»', promptEn: 'Write: "Mi piace"', targetAnswer: 'Mi piace', hintAr: 'Mi ...', hintEn: 'Use "Mi piace"' },
      ],
    },
  },
  {
    id: 'it-lvl-5',
    levelNumber: 5,
    cefr: 'A2',
    titleAr: 'الماضي المركب وحكاية يومك',
    titleEn: 'Passato Prossimo & Past Stories',
    subtitleAr: 'احكي اللي عملته امبارح باستخدام avere و essere',
    subtitleEn: 'Narrate completed past events naturally',
    stage1: {
      titleAr: 'الماضي في الإيطالي فعلين: مساعد (avere/essere) + اسم مفعول',
      titleEn: 'Past Tense = Auxiliary + Past Participle',
      explanationAr: 'لما تحكي اللي عملته امبارح، استخدم avere للأفعال العادية (Ho mangiato) و essere لأفعال الحركة (Sono andato).',
      explanationEn: 'Use avere for most verbs and essere for movement verbs.',
      contrastCards: [
        { id: 'it5-c1', arabicThought: 'أنا أكلت بيتزا امبارح', literalTrap: 'Io mangio pizza ieri', nativeTarget: 'Ieri ho mangiato la pizza.', noteAr: 'ho mangiato = أكلت.', noteEn: 'Use passato prossimo: ho mangiato.' },
        { id: 'it5-c2', arabicThought: 'رحنا روما الأسبوع اللي فات', literalTrap: 'Abbiamo andato a Roma', nativeTarget: 'Siamo andati a Roma la settimana scorsa.', noteAr: 'فعل andare بياخد essere مش avere.', noteEn: 'Movement verb andare takes essere.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it5-f1', frontTarget: 'Ho finito', frontPhonetic: 'أو فينيتو', backAr: 'خلصت', backEn: 'I finished', exampleTarget: 'Ho finito il lavoro.', exampleAr: 'خلصت الشغل.' },
        { id: 'it5-f2', frontTarget: 'Sono andato', frontPhonetic: 'سونو أنداتو', backAr: 'رحت', backEn: 'I went', exampleTarget: 'Sono andato al mercato.', exampleAr: 'رحت السوق.' },
        { id: 'it5-f3', frontTarget: 'Ieri', frontPhonetic: 'إييري', backAr: 'امبارح', backEn: 'Yesterday', exampleTarget: 'Ieri ha piovuto.', exampleAr: 'امبارح الدنيا مطرت.' },
        { id: 'it5-f4', frontTarget: 'La settimana scorsa', frontPhonetic: 'لا سيتّيمانا سكورسا', backAr: 'الأسبوع اللي فات', backEn: 'Last week', exampleTarget: 'Siamo partiti la settimana scorsa.', exampleAr: 'سافرنا الأسبوع اللي فات.' },
      ],
      sentenceDrills: [
        { id: 'it5-d1', promptAr: 'امبارح أكلت بيتزا', promptEn: 'Yesterday I ate pizza', targetSentence: 'Ieri ho mangiato la pizza.', chips: ['Ieri', 'ho', 'mangiato', 'la', 'pizza.'], cognitiveCoachHintAr: 'ابدأ بـ Ieri ثم ho mangiato.', cognitiveCoachHintEn: 'Start with Ieri + ho mangiato.' },
        { id: 'it5-d2', promptAr: 'خلصت الشغل', promptEn: 'I finished work', targetSentence: 'Ho finito il lavoro.', chips: ['Ho', 'finito', 'il', 'lavoro.'], cognitiveCoachHintAr: 'استخدم Ho finito.', cognitiveCoachHintEn: 'Use Ho finito.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في الكافيه مع صاحبك',
      sceneTitleEn: 'At the café with a friend',
      sceneSettingAr: 'بتحكي لصاحبك قضيت امبارح إزاي.',
      sceneSettingEn: 'Telling a friend about yesterday.',
      turns: [
        { id: 'it5-t1', speaker: 'guide', speakerNameAr: 'ماركو', speakerNameEn: 'Marco', targetText: 'Che cosa hai fatto ieri?', arabicMeaning: 'عملت إيه امبارح؟' },
        { id: 'it5-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'Sono andato al museo e ho mangiato con gli amici.', arabicMeaning: 'رحت المتحف وأكلت مع صحابي.', options: ['Sono andato al museo e ho mangiato con gli amici.', 'Vado museo ieri.', 'Ho andato museo.'], correctOptionIndex: 0, coachNoteAr: 'ممتاز! استخدام سليم لـ essere و avere.' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it5-p1', target: 'Ho finito', arabic: 'خلصت' },
        { id: 'it5-p2', target: 'Sono andato', arabic: 'رحت' },
        { id: 'it5-p3', target: 'Ieri', arabic: 'امبارح' },
        { id: 'it5-p4', target: 'Al mercato', arabic: 'في السوق' },
      ],
      recallPrompts: [
        { id: 'it5-r1', promptAr: 'خلصت الشغل', promptEn: 'I finished work', targetAnswer: 'Ho finito il lavoro.', acceptedAnswers: ['Ho finito il lavoro'], hintAr: 'استخدم Ho finito.', hintEn: 'Use Ho finito.' },
        { id: 'it5-r2', promptAr: 'امبارح أكلت بيتزا', promptEn: 'Yesterday I ate pizza', targetAnswer: 'Ieri ho mangiato la pizza.', acceptedAnswers: ['Ieri ho mangiato la pizza'], hintAr: 'ابدأ بـ Ieri ho mangiato.', hintEn: 'Start with Ieri ho mangiato.' },
      ],
    },
  },
  {
    id: 'it-lvl-6',
    levelNumber: 6,
    cefr: 'B1',
    titleAr: 'الماضي المستمر والذكريات (Imperfetto)',
    titleEn: 'Imperfetto & Past Habits',
    subtitleAr: 'اوصف العادات القديمة والمشاهد في الماضي بسلاسة',
    subtitleEn: 'Describe past habits and background scenes',
    stage1: {
      titleAr: 'Imperfetto للعادة والخلفية، و Passato Prossimo للحدث القاطع',
      titleEn: 'Imperfetto Sets the Scene',
      explanationAr: 'لما تحكي عن عادة قديمة أو وصف مستمر في الماضي، استخدم imperfetto زي leggevo (كنت بقرأ) أو abitavo (كنت ساكن).',
      explanationEn: 'Use imperfetto for ongoing past descriptions and habits.',
      contrastCards: [
        { id: 'it6-c1', arabicThought: 'كنت بقرأ لما التليفون رن', literalTrap: 'Ho letto quando il telefono suona', nativeTarget: 'Leggevo quando il telefono ha squillato.', noteAr: 'Leggevo للخلفية و ha squillato للحدث المفاجئ.', noteEn: 'Pair imperfetto with passato prossimo.' },
        { id: 'it6-c2', arabicThought: 'زمان كنت ساكن في إسكندرية', literalTrap: 'Prima ho abitato Alessandria', nativeTarget: 'Prima abitavo ad Alessandria.', noteAr: 'abitavo للعادة والسكن المستمر زمان.', noteEn: 'Use imperfetto abitavo.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it6-f1', frontTarget: 'Leggevo', frontPhonetic: 'ليدجيفو', backAr: 'كنت بقرأ', backEn: 'I was reading', exampleTarget: 'Leggevo un bel libro.', exampleAr: 'كنت بقرأ كتاب جميل.' },
        { id: 'it6-f2', frontTarget: 'Abitavo', frontPhonetic: 'أبيتافو', backAr: 'كنت ساكن', backEn: 'I used to live', exampleTarget: 'Abitavo vicino al mare.', exampleAr: 'كنت ساكن جنب البحر.' },
        { id: 'it6-f3', frontTarget: 'Mentre', frontPhonetic: 'مينتري', backAr: 'أثناء ما', backEn: 'While', exampleTarget: 'Mentre studiavo, ascoltavo musica.', exampleAr: 'وأنا بذاكر كنت بسمع مزيكا.' },
        { id: 'it6-f4', frontTarget: 'Sempre', frontPhonetic: 'سيمبري', backAr: 'دايماً', backEn: 'Always', exampleTarget: 'Andavamo sempre al parco.', exampleAr: 'كنا دايماً بنروح الجنينة.' },
      ],
      sentenceDrills: [
        { id: 'it6-d1', promptAr: 'زمان كنت ساكن جنب البحر', promptEn: 'Before I lived near the sea', targetSentence: 'Prima abitavo vicino al mare.', chips: ['Prima', 'abitavo', 'vicino', 'al', 'mare.'], cognitiveCoachHintAr: 'استخدم abitavo.', cognitiveCoachHintEn: 'Use abitavo.' },
        { id: 'it6-d2', promptAr: 'كنت بقرأ كتاب جميل', promptEn: 'I was reading a nice book', targetSentence: 'Leggevo un bel libro.', chips: ['Leggevo', 'un', 'bel', 'libro.'], cognitiveCoachHintAr: 'ابدأ بـ Leggevo.', cognitiveCoachHintEn: 'Start with Leggevo.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'حكاية عن الطفولة',
      sceneTitleEn: 'Childhood memories',
      sceneSettingAr: 'بتتكلم مع صديق إيطالي عن مدينتك زمان.',
      sceneSettingEn: 'Talking about your hometown growing up.',
      turns: [
        { id: 'it6-t1', speaker: 'guide', speakerNameAr: 'جوليا', speakerNameEn: 'Giulia', targetText: 'Com’era la tua città da bambino?', arabicMeaning: 'مدينتك كانت عاملة إزاي وإنت صغير؟' },
        { id: 'it6-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'Era molto tranquilla e camminavamo sempre vicino al mare.', arabicMeaning: 'كانت هادية جداً وكنا دايماً نتمشى جنب البحر.', options: ['Era molto tranquilla e camminavamo sempre vicino al mare.', 'È tranquilla ieri.', 'Cammino sempre mare.'], correctOptionIndex: 0, coachNoteAr: 'وصف رائع بـ imperfetto!' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it6-p1', target: 'Leggevo', arabic: 'كنت بقرأ' },
        { id: 'it6-p2', target: 'Abitavo', arabic: 'كنت ساكن' },
        { id: 'it6-p3', target: 'Mentre', arabic: 'أثناء ما' },
        { id: 'it6-p4', target: 'Sempre', arabic: 'دايماً' },
      ],
      recallPrompts: [
        { id: 'it6-r1', promptAr: 'زمان كنت ساكن جنب البحر', promptEn: 'Before I lived near the sea', targetAnswer: 'Prima abitavo vicino al mare.', acceptedAnswers: ['Prima abitavo vicino al mare'], hintAr: 'استخدم abitavo.', hintEn: 'Use abitavo.' },
        { id: 'it6-r2', promptAr: 'كنت بقرأ كتاب جميل', promptEn: 'I was reading a nice book', targetAnswer: 'Leggevo un bel libro.', acceptedAnswers: ['Leggevo un bel libro'], hintAr: 'استخدم Leggevo.', hintEn: 'Use Leggevo.' },
      ],
    },
  },
  {
    id: 'it-lvl-7',
    levelNumber: 7,
    cefr: 'B1+',
    titleAr: 'الروابط والجمل المركبة بالإيطالي',
    titleEn: 'Connectors & Complex Clauses',
    subtitleAr: 'اربط أفكارك بـ tuttavia و quindi و inoltre بسلاسة',
    subtitleEn: 'Connect ideas naturally with Italian discourse markers',
    stage1: {
      titleAr: 'الروابط بتخلي كلامك متماسك وطبيعي',
      titleEn: 'Connectors Build Cohesive Italian',
      explanationAr: 'استخدم quindi (فبالتالي)، tuttavia (ومع ذلك)، و inoltre (وكمان) لربط أفكارك زي أهل اللغة.',
      explanationEn: 'Use quindi, tuttavia, and inoltre to connect causes, contrasts, and additions.',
      contrastCards: [
        { id: 'it7-c1', arabicThought: 'الجو برد، ومع ذلك خرجنا', literalTrap: 'Fa freddo ma ancora usciamo', nativeTarget: 'Fa freddo; tuttavia, siamo usciti.', noteAr: 'tuttavia تعادل «ومع ذلك».', noteEn: 'Use tuttavia for contrast.' },
        { id: 'it7-c2', arabicThought: 'اتدربنا كويس فبالتالي اتحسنا', literalTrap: 'Praticato bene allora meglio', nativeTarget: 'Abbiamo praticato molto, quindi siamo migliorati.', noteAr: 'quindi للنتيجة المنطقية.', noteEn: 'Use quindi for consequence.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it7-f1', frontTarget: 'Quindi', frontPhonetic: 'كويندي', backAr: 'فبالتالي / لذلك', backEn: 'Therefore / So', exampleTarget: 'Sono pronto, quindi iniziamo.', exampleAr: 'أنا جاهز، يلا نبدأ.' },
        { id: 'it7-f2', frontTarget: 'Tuttavia', frontPhonetic: 'توتّافيا', backAr: 'ومع ذلك', backEn: 'However', exampleTarget: 'È difficile; tuttavia, ci riusciamo.', exampleAr: 'صعب؛ ومع ذلك هننجح.' },
        { id: 'it7-f3', frontTarget: 'Inoltre', frontPhonetic: 'إنولتري', backAr: 'بالإضافة لكده', backEn: 'Moreover', exampleTarget: 'È veloce e inoltre gratuito.', exampleAr: 'سريع وكمان مجاني.' },
        { id: 'it7-f4', frontTarget: 'Secondo me', frontPhonetic: 'سيكوندو مي', backAr: 'في رأيي', backEn: 'In my opinion', exampleTarget: 'Secondo me è una buona idea.', exampleAr: 'في رأيي دي فكرة كويسة.' },
      ],
      sentenceDrills: [
        { id: 'it7-d1', promptAr: 'في رأيي دي فكرة كويسة', promptEn: 'In my opinion it is a good idea', targetSentence: 'Secondo me è una buona idea.', chips: ['Secondo', 'me', 'è', 'una', 'buona', 'idea.'], cognitiveCoachHintAr: 'ابدأ بـ Secondo me.', cognitiveCoachHintEn: 'Start with Secondo me.' },
        { id: 'it7-d2', promptAr: 'أنا جاهز لذلك يلا نبدأ', promptEn: 'I am ready so let us begin', targetSentence: 'Sono pronto, quindi iniziamo.', chips: ['Sono', 'pronto,', 'quindi', 'iniziamo.'], cognitiveCoachHintAr: 'اربط النتيجة بـ quindi.', cognitiveCoachHintEn: 'Connect with quindi.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'تخطيط رحلة بالقطار',
      sceneTitleEn: 'Planning a train trip',
      sceneSettingAr: 'بتقارن اختيارين مع صاحبك.',
      sceneSettingEn: 'Comparing two options with a friend.',
      turns: [
        { id: 'it7-t1', speaker: 'guide', speakerNameAr: 'لوكا', speakerNameEn: 'Luca', targetText: 'Preferisci il treno o l’auto?', arabicMeaning: 'تفضل القطر ولا العربية؟' },
        { id: 'it7-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'Secondo me il treno è più comodo e inoltre arriva in centro.', arabicMeaning: 'في رأيي القطر أريح وكمان بيوصل وسط البلد.', options: ['Secondo me il treno è più comodo e inoltre arriva in centro.', 'Treno bene centro.', 'Auto no buono.'], correctOptionIndex: 0, coachNoteAr: 'ربط ممتاز بـ secondo me و inoltre!' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it7-p1', target: 'Quindi', arabic: 'فبالتالي' },
        { id: 'it7-p2', target: 'Tuttavia', arabic: 'ومع ذلك' },
        { id: 'it7-p3', target: 'Inoltre', arabic: 'بالإضافة لكده' },
        { id: 'it7-p4', target: 'Secondo me', arabic: 'في رأيي' },
      ],
      recallPrompts: [
        { id: 'it7-r1', promptAr: 'في رأيي دي فكرة كويسة', promptEn: 'In my opinion it is a good idea', targetAnswer: 'Secondo me è una buona idea.', acceptedAnswers: ['Secondo me è una buona idea'], hintAr: 'ابدأ بـ Secondo me.', hintEn: 'Start with Secondo me.' },
        { id: 'it7-r2', promptAr: 'أنا جاهز لذلك يلا نبدأ', promptEn: 'I am ready so let us start', targetAnswer: 'Sono pronto, quindi iniziamo.', acceptedAnswers: ['Sono pronto quindi iniziamo'], hintAr: 'استخدم quindi.', hintEn: 'Use quindi.' },
      ],
    },
  },
  {
    id: 'it-lvl-8',
    levelNumber: 8,
    cefr: 'B2',
    titleAr: 'الشرط وصيغة Congiuntivo',
    titleEn: 'Conditionals & Subjunctive Nuance',
    subtitleAr: 'عبّر عن الرأي والافتراض والتمني بأسلوب إيطالي راقي',
    subtitleEn: 'Express opinions, wishes, and hypotheses smoothly',
    stage1: {
      titleAr: 'بعد Penso che و Spero che الإيطالي بيستخدم Congiuntivo',
      titleEn: 'Opinions & Wishes Trigger Congiuntivo',
      explanationAr: 'في مستوى B2 لما تبدأ جملتك بـ Penso che أو Spero che، الفعل اللي بعدها بياخد صيغة Congiuntivo (زي sia بدل è).',
      explanationEn: 'Use congiuntivo after opinion and wish triggers like penso che and spero che.',
      contrastCards: [
        { id: 'it8-c1', arabicThought: 'أعتقد إن الفكرة دي ممتازة', literalTrap: 'Penso che questa idea è ottima', nativeTarget: 'Penso che questa idea sia ottima.', noteAr: 'بعد Penso che نستخدم sia مش è.', noteEn: 'Subjunctive of essere is sia.' },
        { id: 'it8-c2', arabicThought: 'لو كان عندي وقت كنت هسافر', literalTrap: 'Se avrei tempo viaggio', nativeTarget: 'Se avessi tempo, viaggerei di più.', noteAr: 'بعد Se بيجي Congiuntivo imperfetto ثم Condizionale.', noteEn: 'Use se + imperfect subjunctive + conditional.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it8-f1', frontTarget: 'Penso che sia', frontPhonetic: 'بينسو كي سيا', backAr: 'أعتقد إنه...', backEn: 'I think it is', exampleTarget: 'Penso che sia utile.', exampleAr: 'أعتقد إنه مفيد.' },
        { id: 'it8-f2', frontTarget: 'Spero che', frontPhonetic: 'سبيرو كي', backAr: 'أتمنى إن...', backEn: 'I hope that', exampleTarget: 'Spero che tutto vada bene.', exampleAr: 'أتمنى كل حاجة تمشي تمام.' },
        { id: 'it8-f3', frontTarget: 'Se avessi tempo', frontPhonetic: 'سي أفيسّي تيمبو', backAr: 'لو كان عندي وقت', backEn: 'If I had time', exampleTarget: 'Se avessi tempo, studierei musica.', exampleAr: 'لو كان عندي وقت كنت هدرس مزيكا.' },
        { id: 'it8-f4', frontTarget: 'Vorrei proporre', frontPhonetic: 'فورّي بروبورّي', backAr: 'حابب أقترح', backEn: 'I would like to propose', exampleTarget: 'Vorrei proporre una soluzione.', exampleAr: 'حابب أقترح حل.' },
      ],
      sentenceDrills: [
        { id: 'it8-d1', promptAr: 'أعتقد إن الفكرة دي ممتازة', promptEn: 'I think this idea is excellent', targetSentence: 'Penso che questa idea sia ottima.', chips: ['Penso', 'che', 'questa', 'idea', 'sia', 'ottima.'], cognitiveCoachHintAr: 'استخدم sia بعد Penso che.', cognitiveCoachHintEn: 'Use sia after Penso che.' },
        { id: 'it8-d2', promptAr: 'حابب أقترح حل', promptEn: 'I would like to propose a solution', targetSentence: 'Vorrei proporre una soluzione.', chips: ['Vorrei', 'proporre', 'una', 'soluzione.'], cognitiveCoachHintAr: 'ابدأ بـ Vorrei proporre.', cognitiveCoachHintEn: 'Start with Vorrei proporre.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'اجتماع عمل',
      sceneTitleEn: 'Work meeting',
      sceneSettingAr: 'بتقترح تحسين خطة الفريق بلباقة.',
      sceneSettingEn: 'Suggesting a team improvement politely.',
      turns: [
        { id: 'it8-t1', speaker: 'guide', speakerNameAr: 'كيارا', speakerNameEn: 'Chiara', targetText: 'Che ne pensi della nuova proposta?', arabicMeaning: 'إيه رأيك في الاقتراح الجديد؟' },
        { id: 'it8-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'Penso che sia chiara, ma vorrei proporre un piccolo miglioramento.', arabicMeaning: 'أعتقد إنها واضحة، بس حابب أقترح تحسين بسيط.', options: ['Penso che sia chiara, ma vorrei proporre un piccolo miglioramento.', 'Proposta è buona.', 'Io voglio cambiare tutto.'], correctOptionIndex: 0, coachNoteAr: 'أسلوب B2 مهذب ومقنع جداً!' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it8-p1', target: 'Penso che sia', arabic: 'أعتقد إنه' },
        { id: 'it8-p2', target: 'Spero che', arabic: 'أتمنى إن' },
        { id: 'it8-p3', target: 'Se avessi tempo', arabic: 'لو كان عندي وقت' },
        { id: 'it8-p4', target: 'Vorrei proporre', arabic: 'حابب أقترح' },
      ],
      recallPrompts: [
        { id: 'it8-r1', promptAr: 'أعتقد إن الفكرة دي ممتازة', promptEn: 'I think this idea is excellent', targetAnswer: 'Penso che questa idea sia ottima.', acceptedAnswers: ['Penso che questa idea sia ottima'], hintAr: 'تذكر sia.', hintEn: 'Remember sia.' },
        { id: 'it8-r2', promptAr: 'حابب أقترح حل', promptEn: 'I would like to propose a solution', targetAnswer: 'Vorrei proporre una soluzione.', acceptedAnswers: ['Vorrei proporre una soluzione'], hintAr: 'استخدم Vorrei proporre.', hintEn: 'Use Vorrei proporre.' },
      ],
    },
  },
  {
    id: 'it-lvl-9',
    levelNumber: 9,
    cefr: 'C1',
    titleAr: 'الطلاقة المهنية والأكاديمية بالإيطالي',
    titleEn: 'Academic & Professional Italian',
    subtitleAr: 'اعرض نتائجك وأفكارك بأسلوب إيطالي رصين ومنظم',
    subtitleEn: 'Present structured proposals and summaries in C1 Italian',
    stage1: {
      titleAr: 'تعبيرات التأطير تمنح خطابك وزن مستوى C1',
      titleEn: 'Structured Framing Defines C1 Fluency',
      explanationAr: 'استخدم تعبيرات زي Vale la pena sottolineare (جدير بالتأكيد على) و In sintesi (باختصار) لتقديم عرض منظم ومقنع.',
      explanationEn: 'Use vale la pena sottolineare and in sintesi for crisp professional communication.',
      contrastCards: [
        { id: 'it9-c1', arabicThought: 'جدير بالتأكيد إن النتايج اتحسنت', literalTrap: 'È bene dire risultati meglio', nativeTarget: 'Vale la pena sottolineare che i risultati sono migliorati.', noteAr: 'Vale la pena sottolineare = جدير بالتأكيد.', noteEn: 'Use vale la pena sottolineare.' },
        { id: 'it9-c2', arabicThought: 'وصلنا لأرضية مشتركة', literalTrap: 'Abbiamo trovato stesso posto', nativeTarget: 'Abbiamo trovato un punto d’incontro.', noteAr: 'un punto d’incontro = نقطة التقاء / أرضية مشتركة.', noteEn: 'Use un punto d’incontro.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it9-f1', frontTarget: 'In sintesi', frontPhonetic: 'إن سينتيزي', backAr: 'باختصار / خلاصة القول', backEn: 'In summary', exampleTarget: 'In sintesi, abbiamo raggiunto l’obiettivo.', exampleAr: 'باختصار، حققنا الهدف.' },
        { id: 'it9-f2', frontTarget: 'Vale la pena', frontPhonetic: 'فالي لا بينا', backAr: 'يستحق / جدير بـ', backEn: 'It is worth', exampleTarget: 'Vale la pena provare.', exampleAr: 'يستاهل التجربة.' },
        { id: 'it9-f3', frontTarget: 'Un punto d’incontro', frontPhonetic: 'أون بونتو دينكونترو', backAr: 'أرضية مشتركة', backEn: 'Common ground', exampleTarget: 'Abbiamo trovato un punto d’incontro.', exampleAr: 'وصلنا لأرضية مشتركة.' },
        { id: 'it9-f4', frontTarget: 'Nonostante', frontPhonetic: 'نونستانتي', backAr: 'بالرغم من', backEn: 'Despite', exampleTarget: 'Nonostante le sfide, continuiamo.', exampleAr: 'رغم التحديات مكملين.' },
      ],
      sentenceDrills: [
        { id: 'it9-d1', promptAr: 'وصلنا لأرضية مشتركة', promptEn: 'We found common ground', targetSentence: 'Abbiamo trovato un punto d’incontro.', chips: ['Abbiamo', 'trovato', 'un', 'punto', 'd’incontro.'], cognitiveCoachHintAr: 'استخدم un punto d’incontro.', cognitiveCoachHintEn: 'Use un punto d’incontro.' },
        { id: 'it9-d2', promptAr: 'باختصار حققنا الهدف', promptEn: 'In summary we reached the goal', targetSentence: 'In sintesi, abbiamo raggiunto l’obiettivo.', chips: ['In', 'sintesi,', 'abbiamo', 'raggiunto', 'l’obiettivo.'], cognitiveCoachHintAr: 'ابدأ بـ In sintesi.', cognitiveCoachHintEn: 'Start with In sintesi.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'ختام مفاوضة شراكة',
      sceneTitleEn: 'Closing a partnership meeting',
      sceneSettingAr: 'بتلخص الاتفاق مع فريق إيطالي.',
      sceneSettingEn: 'Summarizing agreement with an Italian team.',
      turns: [
        { id: 'it9-t1', speaker: 'guide', speakerNameAr: 'المدير', speakerNameEn: 'Director', targetText: 'Possiamo concludere l’accordo oggi?', arabicMeaning: 'نقدر نتمم الاتفاق النهاردة؟' },
        { id: 'it9-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'Sì, in sintesi abbiamo trovato un punto d’incontro vantaggioso per tutti.', arabicMeaning: 'أيوه، باختصار وصلنا لأرضية مشتركة مفيدة للجميع.', options: ['Sì, in sintesi abbiamo trovato un punto d’incontro vantaggioso per tutti.', 'Sì accordo bene.', 'Tutto finito bene.'], correctOptionIndex: 0, coachNoteAr: 'تلخيص C1 ممتاز!' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it9-p1', target: 'In sintesi', arabic: 'باختصار' },
        { id: 'it9-p2', target: 'Vale la pena', arabic: 'جدير بـ / يستاهل' },
        { id: 'it9-p3', target: 'Un punto d’incontro', arabic: 'أرضية مشتركة' },
        { id: 'it9-p4', target: 'Nonostante', arabic: 'بالرغم من' },
      ],
      recallPrompts: [
        { id: 'it9-r1', promptAr: 'وصلنا لأرضية مشتركة', promptEn: 'We found common ground', targetAnswer: 'Abbiamo trovato un punto d’incontro.', acceptedAnswers: ["Abbiamo trovato un punto d'incontro"], hintAr: 'استخدم un punto d’incontro.', hintEn: 'Use un punto d’incontro.' },
        { id: 'it9-r2', promptAr: 'باختصار حققنا الهدف', promptEn: 'In summary we reached the goal', targetAnswer: 'In sintesi, abbiamo raggiunto l’obiettivo.', acceptedAnswers: ["In sintesi abbiamo raggiunto l'obiettivo"], hintAr: 'ابدأ بـ In sintesi.', hintEn: 'Start with In sintesi.' },
      ],
    },
  },
  {
    id: 'it-lvl-10',
    levelNumber: 10,
    cefr: 'C1+',
    titleAr: 'بلاغة وإتقان القمة الإيطالية',
    titleEn: 'C1+ Rhetoric & Precision',
    subtitleAr: 'تحكم كامل في المتلازمات اللفظية والخطاب البليغ',
    subtitleEn: 'Idiomatic fluency and high-register precision',
    stage1: {
      titleAr: 'الدقة الأسلوبية هي علامة مستوى C1+',
      titleEn: 'Precision & Collocations Define C1+',
      explanationAr: 'استعمل متلازمات أصيلة زي svolgere un ruolo chiave (يلعب دوراً محورياً) و suscitare grande interesse (يثير اهتماماً كبيراً).',
      explanationEn: 'Use high-register collocations like svolgere un ruolo chiave and suscitare grande interesse.',
      contrastCards: [
        { id: 'it10-c1', arabicThought: 'التعليم بيلعب دور محوري في المستقبل', literalTrap: 'L’educazione fa parte grande nel futuro', nativeTarget: 'L’istruzione svolge un ruolo chiave per il futuro.', noteAr: 'svolgere un ruolo chiave = يلعب دوراً محورياً.', noteEn: 'Use svolgere un ruolo chiave.' },
        { id: 'it10-c2', arabicThought: 'المشروع أثار اهتمام كبير', literalTrap: 'Il progetto ha fatto molto interesse', nativeTarget: 'Il progetto ha suscitato grande interesse.', noteAr: 'suscitare grande interesse = يثير اهتماماً كبيراً.', noteEn: 'Use suscitare grande interesse.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'it10-f1', frontTarget: 'Svolgere un ruolo chiave', frontPhonetic: 'سفولجيري أون روولو كيافي', backAr: 'يلعب دوراً محورياً', backEn: 'To play a key role', exampleTarget: 'La cultura svolge un ruolo chiave.', exampleAr: 'الثقافة بتلعب دور محوري.' },
        { id: 'it10-f2', frontTarget: 'Suscitare grande interesse', frontPhonetic: 'سوشيتاري جراندي إنتيريسّي', backAr: 'يثير اهتماماً كبيراً', backEn: 'To spark great interest', exampleTarget: 'Il progetto ha suscitato grande interesse.', exampleAr: 'المشروع أثار اهتمام كبير.' },
        { id: 'it10-f3', frontTarget: 'Nondimeno', frontPhonetic: 'نونديمينو', backAr: 'ومع ذلك / غير أن', backEn: 'Nevertheless', exampleTarget: 'La sfida è grande; nondimeno, ce la faremo.', exampleAr: 'التحدي كبير؛ ومع ذلك هنقدر.' },
        { id: 'it10-f4', frontTarget: 'Indispensabile', frontPhonetic: 'إنديسپينسابيلي', backAr: 'لا غنى عنه', backEn: 'Indispensable', exampleTarget: 'Il dialogo rimane indispensabile.', exampleAr: 'الحوار يظل لا غنى عنه.' },
      ],
      sentenceDrills: [
        { id: 'it10-d1', promptAr: 'المشروع أثار اهتمام كبير', promptEn: 'The project sparked great interest', targetSentence: 'Il progetto ha suscitato grande interesse.', chips: ['Il', 'progetto', 'ha', 'suscitato', 'grande', 'interesse.'], cognitiveCoachHintAr: 'استخدم ha suscitato grande interesse.', cognitiveCoachHintEn: 'Use ha suscitato grande interesse.' },
        { id: 'it10-d2', promptAr: 'الحوار يظل لا غنى عنه', promptEn: 'Dialogue remains indispensable', targetSentence: 'Il dialogo rimane indispensabile.', chips: ['Il', 'dialogo', 'rimane', 'indispensabile.'], cognitiveCoachHintAr: 'استخدم rimane indispensabile.', cognitiveCoachHintEn: 'Use rimane indispensabile.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'كلمة ختامية في ندوة',
      sceneTitleEn: 'Closing panel remark',
      sceneSettingAr: 'بتلقي كلمة ختامية موجزة بالإيطالي.',
      sceneSettingEn: 'Delivering a concise closing remark.',
      turns: [
        { id: 'it10-t1', speaker: 'guide', speakerNameAr: 'المقدمة', speakerNameEn: 'Host', targetText: 'Qual è il Suo messaggio finale per i partecipanti?', arabicMeaning: 'إيه رسالتك الأخيرة للمشاركين؟' },
        { id: 'it10-t2', speaker: 'learner', speakerNameAr: 'أنت', speakerNameEn: 'You', targetText: 'L’istruzione aperta svolge un ruolo chiave e il dialogo rimane indispensabile.', arabicMeaning: 'التعليم المفتوح بيلعب دور محوري والحوار يظل لا غنى عنه.', options: ['L’istruzione aperta svolge un ruolo chiave e il dialogo rimane indispensabile.', 'Studiare è molto bello.', 'Grazie a tutti quanti.'], correctOptionIndex: 0, coachNoteAr: 'إتقان C1+ يشرّف!' },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'it10-p1', target: 'Ruolo chiave', arabic: 'دور محوري' },
        { id: 'it10-p2', target: 'Grande interesse', arabic: 'اهتمام كبير' },
        { id: 'it10-p3', target: 'Nondimeno', arabic: 'ومع ذلك' },
        { id: 'it10-p4', target: 'Indispensabile', arabic: 'لا غنى عنه' },
      ],
      recallPrompts: [
        { id: 'it10-r1', promptAr: 'المشروع أثار اهتمام كبير', promptEn: 'The project sparked great interest', targetAnswer: 'Il progetto ha suscitato grande interesse.', acceptedAnswers: ['Il progetto ha suscitato grande interesse'], hintAr: 'استخدم ha suscitato.', hintEn: 'Use ha suscitato.' },
        { id: 'it10-r2', promptAr: 'الحوار يظل لا غنى عنه', promptEn: 'Dialogue remains indispensable', targetAnswer: 'Il dialogo rimane indispensabile.', acceptedAnswers: ['Il dialogo rimane indispensabile'], hintAr: 'استخدم rimane indispensabile.', hintEn: 'Use rimane indispensabile.' },
      ],
    },
  },
]);
