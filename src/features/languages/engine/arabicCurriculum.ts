// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { CognitiveLevelDefinition } from './types';

/**
 * 10-level Arabic (AR) cognitive bridge curriculum (Pre-A0 -> C1+),
 * grounded in high-frequency Arabic dictionary entries and contrastive Arabic/English structure.
 */
export const ARABIC_COGNITIVE_CURRICULUM: readonly CognitiveLevelDefinition[] = [
  // LEVEL 1: Pre-A0 — Greetings & Core Arabic Sounds
  {
    id: 'ar-lvl-1',
    levelNumber: 1,
    lang: 'ar',
    cefr: 'Pre-A0',
    status: 'ready',
    titleAr: 'التحية وأصوات العربية الأساسية',
    titleEn: 'Arabic Greetings & Core Sounds',
    subtitleAr: 'ابدأ بالتحيات اليومية والتعريف بنفسك بالعربية',
    subtitleEn: 'Greet naturally and introduce yourself in Arabic',
    stage1: {
      titleAr: 'سر التفكير: الجملة الاسمية لا تحتاج فعل "يكون" في الحاضر',
      titleEn: 'Mental Model: No Present-Tense "Am/Is/Are" Needed',
      explanationAr:
        'في العربية نقول «أنا من مصر» و«اسمي عمر» مباشرة بدون فعل ربط في الحاضر. كما أن حرف «ح» يخرج بنفَس نقي من الحلق بخلاف «هـ»، وحرف «ع» يخرج من وسط الحلق.',
      explanationEn:
        'Arabic links subject and predicate directly in the present tense with no "am/is/are": "أنا من مصر" (I from Egypt).',
      contrastCards: [
        {
          id: 'ar1-c1',
          arabicThought: 'Hello, my name is Omar',
          literalTrap: 'أهلاً، اسمي يكون عمر',
          nativeTarget: 'مرحباً، اسمي عمر.',
          noteAr: 'لا نضيف «يكون» في الجملة الاسمية الحاضرة.',
          noteEn: 'Drop "is" in present-tense nominal sentences: اسمي عمر.',
        },
        {
          id: 'ar1-c2',
          arabicThought: 'I am from Egypt',
          literalTrap: 'أنا أكون من مصر',
          nativeTarget: 'أنا من مصر.',
          noteAr: 'الضمير ثم حرف الجر والمكان مباشرة.',
          noteEn: 'Pronoun + preposition + place directly: أنا من مصر.',
        },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar1-f1', frontTarget: 'مرحباً', frontPhonetic: 'Marhaban', backAr: 'تحية ترحيب', backEn: 'Hello / Welcome', exampleTarget: 'مرحباً يا صديقي.', exampleAr: 'أهلاً يا صديقي.' },
        { id: 'ar1-f2', frontTarget: 'صباح الخير', frontPhonetic: 'Sabah al-khayr', backAr: 'تحية الصباح', backEn: 'Good morning', exampleTarget: 'صباح الخير، كيف حالك؟', exampleAr: 'صباح الخير، كيف حالك؟' },
        { id: 'ar1-f3', frontTarget: 'اسمي', frontPhonetic: 'Ismi', backAr: 'اسمي هو', backEn: 'My name is', exampleTarget: 'اسمي سارة.', exampleAr: 'اسمي سارة.' },
        { id: 'ar1-f4', frontTarget: 'شكراً جزيلاً', frontPhonetic: 'Shukran jazeelan', backAr: 'شكر مهذب', backEn: 'Thank you very much', exampleTarget: 'شكراً جزيلاً على المساعدة.', exampleAr: 'شكراً جزيلاً على المساعدة.' },
      ],
      sentenceDrills: [
        {
          id: 'ar1-d1',
          promptAr: 'Hello, my name is Karim.',
          promptEn: 'Hello, my name is Karim.',
          targetSentence: 'مرحباً اسمي كريم',
          chips: ['مرحباً', 'اسمي', 'كريم'],
          l1TrapPrefix: ['كريم'],
          cognitiveCoachHintAr: 'ابدأ بالتحية «مرحباً» ثم «اسمي» ثم الاسم.',
          cognitiveCoachHintEn: 'Start with مرحباً, then اسمي, then the name.',
        },
        {
          id: 'ar1-d2',
          promptAr: 'I am from Egypt.',
          promptEn: 'I am from Egypt.',
          targetSentence: 'أنا من مصر',
          chips: ['أنا', 'من', 'مصر'],
          l1TrapPrefix: ['من'],
          cognitiveCoachHintAr: 'ابدأ بالضمير «أنا» ثم «من مصر» بدون فعل ربط.',
          cognitiveCoachHintEn: 'Start with أنا followed directly by من مصر.',
        },
      ],
    },
    stage3: {
      sceneTitleAr: 'أول تعارف في القاهرة',
      sceneTitleEn: 'First Greeting in Cairo',
      sceneSettingAr: 'تحية قصيرة وتعارف أولي بالعربية.',
      sceneSettingEn: 'A warm first introduction in Arabic.',
      turns: [
        { id: 'ar1-t1', speaker: 'guide', speakerNameAr: 'طارق', speakerNameEn: 'Tarek', targetText: 'مرحباً! اسمي طارق. ما اسمك؟', arabicMeaning: 'Hello! My name is Tarek. What is your name?' },
        {
          id: 'ar1-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'مرحباً، اسمي نادية وأنا من مصر.',
          arabicMeaning: 'Hello, my name is Nadia and I am from Egypt.',
          options: ['مرحباً، اسمي نادية وأنا من مصر.', 'اسمي أكون نادية مصر.', 'من نادية اسمي.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! جملة اسمية عربية طبيعية وسلسة.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar1-p1', target: 'مرحباً', arabic: 'Hello' },
        { id: 'ar1-p2', target: 'صباح الخير', arabic: 'Good morning' },
        { id: 'ar1-p3', target: 'اسمي', arabic: 'My name is' },
        { id: 'ar1-p4', target: 'شكراً جزيلاً', arabic: 'Thank you very much' },
      ],
      recallPrompts: [
        { id: 'ar1-r1', promptAr: 'اكتب بالعربية: "My name is Ali"', promptEn: 'Write in Arabic: "My name is Ali"', targetAnswer: 'اسمي علي', hintAr: 'اسمي ...', hintEn: 'Start with اسمي' },
        { id: 'ar1-r2', promptAr: 'اكتب بالعربية: "I am from Egypt"', promptEn: 'Write in Arabic: "I am from Egypt"', targetAnswer: 'أنا من مصر', acceptableAnswers: ['انا من مصر'], hintAr: 'أنا من ...', hintEn: 'Use أنا من مصر' },
      ],
    },
  },

  // LEVEL 2: A0 — Definite Article (الـ) & Daily Objects
  {
    id: 'ar-lvl-2',
    levelNumber: 2,
    lang: 'ar',
    cefr: 'A0',
    status: 'ready',
    titleAr: 'أداة التعريف (الـ) والصفة بعد الاسم',
    titleEn: 'Definite Article (Al-) & Everyday Nouns',
    subtitleAr: 'الاسم أولاً ثم الصفة المتطابقة في التعريف والتذكير والتأنيث',
    subtitleEn: 'Place adjectives after nouns and match gender & definiteness',
    stage1: {
      titleAr: 'سر التفكير: في العربية الصفة تتبع الاسم دائماً',
      titleEn: 'Mental Model: Adjectives Follow the Noun',
      explanationAr:
        'بعكس الإنجليزية، في العربية نضع الاسم أولاً ثم الصفة بعده: «البيت الكبير» وليس «الكبير البيت». وإذا كان الاسم مؤنثاً تنتهي الصفة بتاء مربوطة (ة): «القهوة الساخنة».',
      explanationEn:
        'In Arabic, adjectives come after the noun and match both definiteness (الـ) and gender: البيت الكبير (the big house).',
      contrastCards: [
        { id: 'ar2-c1', arabicThought: 'The house is big', literalTrap: 'الكبير البيت', nativeTarget: 'البيت كبير.', noteAr: 'المبتدأ معرّف بـ «الـ» والخبر نكرة ليكون جملة كاملة.', noteEn: 'Definite subject + indefinite predicate forms a full sentence.' },
        { id: 'ar2-c2', arabicThought: 'The hot coffee', literalTrap: 'الساخنة القهوة', nativeTarget: 'القهوة الساخنة', noteAr: 'الاسم أولاً ثم الصفة وتطابقها في «الـ» والتأنيث.', noteEn: 'Noun first, then matching feminine adjective.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar2-f1', frontTarget: 'البيت', frontPhonetic: 'Al-bayt', backAr: 'المنزل', backEn: 'the house', exampleTarget: 'البيت كبير وجميل.', exampleAr: 'المنزل كبير وجميل.' },
        { id: 'ar2-f2', frontTarget: 'الماء', frontPhonetic: 'Al-ma\'', backAr: 'الماء', backEn: 'the water', exampleTarget: 'الماء بارد اليوم.', exampleAr: 'الماء بارد اليوم.' },
        { id: 'ar2-f3', frontTarget: 'الكتاب', frontPhonetic: 'Al-kitab', backAr: 'الكتاب', backEn: 'the book', exampleTarget: 'الكتاب جديد ومفيد.', exampleAr: 'الكتاب جديد ومفيد.' },
        { id: 'ar2-f4', frontTarget: 'القهوة', frontPhonetic: 'Al-qahwa', backAr: 'القهوة (مؤنث)', backEn: 'the coffee (f)', exampleTarget: 'القهوة ساخنة جداً.', exampleAr: 'القهوة ساخنة جداً.' },
      ],
      sentenceDrills: [
        { id: 'ar2-d1', promptAr: 'The house is big.', promptEn: 'The house is big.', targetSentence: 'البيت كبير', chips: ['البيت', 'كبير'], l1TrapPrefix: ['كبير'], cognitiveCoachHintAr: 'ابدأ بالمبتدأ المعرّف «البيت» ثم الخبر «كبير».', cognitiveCoachHintEn: 'Subject البيت first, then predicate كبير.' },
        { id: 'ar2-d2', promptAr: 'The water is cold.', promptEn: 'The water is cold.', targetSentence: 'الماء بارد', chips: ['الماء', 'بارد'], l1TrapPrefix: ['بارد'], cognitiveCoachHintAr: 'الاسم «الماء» أولاً ثم الصفة «بارد».', cognitiveCoachHintEn: 'Put الماء before بارد.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في المقهى',
      sceneTitleEn: 'At the Cafe',
      sceneSettingAr: 'طلب مشروب ووصفه بالعربية.',
      sceneSettingEn: 'Ordering a drink in Arabic.',
      turns: [
        { id: 'ar2-t1', speaker: 'guide', speakerNameAr: 'النادل', speakerNameEn: 'Waiter', targetText: 'أهلاً بك، ماذا تريد أن تشرب؟', arabicMeaning: 'Welcome, what would you like to drink?' },
        {
          id: 'ar2-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'أريد قهوة ساخنة وماءً بارداً من فضلك.',
          arabicMeaning: 'I want hot coffee and cold water, please.',
          options: ['أريد قهوة ساخنة وماءً بارداً من فضلك.', 'ساخنة قهوة أريد.', 'الماء ساخنة قهوة.'],
          correctOptionIndex: 0,
          coachNoteAr: 'أحسنت! طابقت التأنيث في «قهوة ساخنة» والتذكير في «ماءً بارداً».',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar2-p1', target: 'البيت', arabic: 'the house' },
        { id: 'ar2-p2', target: 'الماء', arabic: 'the water' },
        { id: 'ar2-p3', target: 'الكتاب', arabic: 'the book' },
        { id: 'ar2-p4', target: 'القهوة', arabic: 'the coffee' },
      ],
      recallPrompts: [
        { id: 'ar2-r1', promptAr: 'اكتب بالعربية: "The house is big"', promptEn: 'Write: "The house is big"', targetAnswer: 'البيت كبير', hintAr: 'البيت ...', hintEn: 'Al-bayt kabir' },
        { id: 'ar2-r2', promptAr: 'اكتب بالعربية: "The book is new"', promptEn: 'Write: "The book is new"', targetAnswer: 'الكتاب جديد', hintAr: 'الكتاب ...', hintEn: 'Al-kitab jadid' },
      ],
    },
  },

  // LEVEL 3: A1 — Present-Tense Verbs & Subject Prefixes
  {
    id: 'ar-lvl-3',
    levelNumber: 3,
    lang: 'ar',
    cefr: 'A1',
    status: 'ready',
    titleAr: 'الفعل المضارع والضمائر اليومية',
    titleEn: 'Present-Tense Verbs & Daily Actions',
    subtitleAr: 'بادئات المضارع (أ / ت / ي / ن) تجعل الضمير مدمجاً في الفعل',
    subtitleEn: 'Master present-tense prefixes (أ / ت / ي / ن) for daily habits',
    stage1: {
      titleAr: 'سر التفكير: حرف واحد في أول الفعل يحدد الفاعل',
      titleEn: 'Mental Model: One Prefix Encodes the Subject',
      explanationAr:
        'في العربية يحمل الفعل المضارع الفاعل داخله: «أقرأ» (أنا)، «تقرأ» (أنت/هي)، «يقرأ» (هو)، «نقرأ» (نحن). لذلك يمكنك قول «أشرب القهوة» مباشرة بدون تكرار «أنا».',
      explanationEn:
        'Arabic verbs encode the subject in the prefix: أ- (I), ت- (you/she), ي- (he), ن- (we).',
      contrastCards: [
        { id: 'ar3-c1', arabicThought: 'I learn Arabic every day', literalTrap: 'أنا يتعلم العربية كل يوم', nativeTarget: 'أتعلم العربية كل يوم.', noteAr: 'بادئة «أ» تدل على المتكلم «أنا».', noteEn: 'Prefix أ- marks "I": أتعلم.' },
        { id: 'ar3-c2', arabicThought: 'We read a book', literalTrap: 'نحن يقرأ كتاب', nativeTarget: 'نقرأ كتاباً.', noteAr: 'بادئة «ن» تدل على «نحن».', noteEn: 'Prefix ن- marks "we": نقرأ.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar3-f1', frontTarget: 'أتعلم', frontPhonetic: 'Ata\'allam', backAr: 'أنا أتعلم', backEn: 'I learn', exampleTarget: 'أتعلم اللغة العربية.', exampleAr: 'أتعلم اللغة العربية.' },
        { id: 'ar3-f2', frontTarget: 'أقرأ', frontPhonetic: 'Aqra\'', backAr: 'أنا أقرأ', backEn: 'I read', exampleTarget: 'أقرأ كتاباً كل مساء.', exampleAr: 'أقرأ كتاباً كل مساء.' },
        { id: 'ar3-f3', frontTarget: 'أذهب', frontPhonetic: 'Adhhab', backAr: 'أنا أذهب', backEn: 'I go', exampleTarget: 'أذهب إلى العمل صباحاً.', exampleAr: 'أذهب إلى العمل صباحاً.' },
        { id: 'ar3-f4', frontTarget: 'نعمل', frontPhonetic: 'Na\'mal', backAr: 'نحن نعمل', backEn: 'we work', exampleTarget: 'نعمل معاً في المكتب.', exampleAr: 'نعمل معاً في المكتب.' },
      ],
      sentenceDrills: [
        { id: 'ar3-d1', promptAr: 'I learn Arabic every day.', promptEn: 'I learn Arabic every day.', targetSentence: 'أتعلم العربية كل يوم', chips: ['أتعلم', 'العربية', 'كل', 'يوم'], l1TrapPrefix: ['العربية'], cognitiveCoachHintAr: 'ابدأ بالفعل «أتعلم» ثم المفعول «العربية» ثم «كل يوم».', cognitiveCoachHintEn: 'Start with the verb أتعلم.' },
        { id: 'ar3-d2', promptAr: 'I go to work.', promptEn: 'I go to work.', targetSentence: 'أذهب إلى العمل', chips: ['أذهب', 'إلى', 'العمل'], l1TrapPrefix: ['إلى'], cognitiveCoachHintAr: 'الفعل «أذهب» يتبعه حرف الجر «إلى».', cognitiveCoachHintEn: 'Use أذهب followed by إلى العمل.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'روتين الصباح',
      sceneTitleEn: 'Morning Routine',
      sceneSettingAr: 'الحديث عن العادات اليومية.',
      sceneSettingEn: 'Talking about daily routines.',
      turns: [
        { id: 'ar3-t1', speaker: 'guide', speakerNameAr: 'سلمى', speakerNameEn: 'Salma', targetText: 'ماذا تفعل في الصباح؟', arabicMeaning: 'What do you do in the morning?' },
        {
          id: 'ar3-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'أشرب القهوة وأقرأ كتاباً ثم أذهب إلى العمل.',
          arabicMeaning: 'I drink coffee, read a book, then go to work.',
          options: ['أشرب القهوة وأقرأ كتاباً ثم أذهب إلى العمل.', 'يشرب أنا القهوة.', 'العمل إلى يذهب.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! حافظت على بادئة «أ» للمتكلم في كل الأفعال.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar3-p1', target: 'أتعلم', arabic: 'I learn' },
        { id: 'ar3-p2', target: 'أقرأ', arabic: 'I read' },
        { id: 'ar3-p3', target: 'أذهب', arabic: 'I go' },
        { id: 'ar3-p4', target: 'نعمل', arabic: 'we work' },
      ],
      recallPrompts: [
        { id: 'ar3-r1', promptAr: 'اكتب بالعربية: "I learn Arabic"', promptEn: 'Write: "I learn Arabic"', targetAnswer: 'أتعلم العربية', acceptableAnswers: ['اتعلم العربية'], hintAr: 'أتعلم ...', hintEn: 'Ata\'allam al-arabiyya' },
        { id: 'ar3-r2', promptAr: 'اكتب بالعربية: "I read a book"', promptEn: 'Write: "I read a book"', targetAnswer: 'أقرأ كتاباً', acceptableAnswers: ['أقرأ كتابا', 'اقرأ كتابا', 'اقرأ كتاب'], hintAr: 'أقرأ ...', hintEn: 'Aqra\' kitaban' },
      ],
    },
  },

  // LEVEL 4: A1+ — Possessive Suffixes & Idafa
  {
    id: 'ar-lvl-4',
    levelNumber: 4,
    lang: 'ar',
    cefr: 'A1+',
    status: 'ready',
    titleAr: 'ضمائر الملكية والإضافة',
    titleEn: 'Possessive Suffixes & Idafa Construction',
    subtitleAr: 'ضمير صغير في آخر الاسم يغنيك عن كلمات منفصلة للملكية',
    subtitleEn: 'Attach possessive suffixes directly to nouns and build Idafa pairs',
    stage1: {
      titleAr: 'سر التفكير: الملكية تلتحم بآخر الاسم في العربية',
      titleEn: 'Mental Model: Possessives Attach to the End of Nouns',
      explanationAr:
        'بدل كلمة منفصلة قبل الاسم مثل my book، نلصق الضمير في آخر الاسم: «كتابي» (my book)، «كتابك» (your book)، «بيته» (his house). وفي الإضافة نضع المملوك بدون «الـ» قبل المالك: «مفتاح البيت».',
      explanationEn:
        'Possessive pronouns attach as suffixes: كتابي (my book), بيتك (your house). Idafa links two nouns without "of": مفتاح البيت (key of the house).',
      contrastCards: [
        { id: 'ar4-c1', arabicThought: 'My new book', literalTrap: 'أنا كتاب جديد', nativeTarget: 'كتابي الجديد', noteAr: 'ياء الملكية في آخر «كتاب» تجعله معرفة، فتأخذ الصفة «الـ».', noteEn: 'Possessed nouns are definite, so the adjective takes الـ.' },
        { id: 'ar4-c2', arabicThought: 'The door of the house', literalTrap: 'الباب من البيت', nativeTarget: 'باب البيت', noteAr: 'في الإضافة نحذف «الـ» من الاسم الأول ونبقيها في الثاني.', noteEn: 'Idafa drops الـ from the first noun: باب البيت.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar4-f1', frontTarget: 'كتابي', frontPhonetic: 'Kitabi', backAr: 'كتابي أنا', backEn: 'my book', exampleTarget: 'كتابي على الطاولة.', exampleAr: 'كتابي على الطاولة.' },
        { id: 'ar4-f2', frontTarget: 'صديقي', frontPhonetic: 'Sadiqi', backAr: 'صديقي', backEn: 'my friend', exampleTarget: 'صديقي يسكن في المدينة.', exampleAr: 'صديقي يسكن في المدينة.' },
        { id: 'ar4-f3', frontTarget: 'باب البيت', frontPhonetic: 'Bab al-bayt', backAr: 'باب المنزل (إضافة)', backEn: 'the door of the house', exampleTarget: 'باب البيت مفتوح.', exampleAr: 'باب البيت مفتوح.' },
        { id: 'ar4-f4', frontTarget: 'وقتنا', frontPhonetic: 'Waqtuna', backAr: 'وقتنا', backEn: 'our time', exampleTarget: 'وقتنا ثمين جداً.', exampleAr: 'وقتنا ثمين جداً.' },
      ],
      sentenceDrills: [
        { id: 'ar4-d1', promptAr: 'My book is on the table.', promptEn: 'My book is on the table.', targetSentence: 'كتابي على الطاولة', chips: ['كتابي', 'على', 'الطاولة'], l1TrapPrefix: ['على'], cognitiveCoachHintAr: 'ابدأ بالمبتدأ «كتابي» ثم «على الطاولة».', cognitiveCoachHintEn: 'Start with كتابي.' },
        { id: 'ar4-d2', promptAr: 'The door of the house is open.', promptEn: 'The door of the house is open.', targetSentence: 'باب البيت مفتوح', chips: ['باب', 'البيت', 'مفتوح'], l1TrapPrefix: ['مفتوح'], cognitiveCoachHintAr: 'الإضافة «باب البيت» أولاً ثم الخبر «مفتوح».', cognitiveCoachHintEn: 'Idafa pair باب البيت comes first.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'في المنزل',
      sceneTitleEn: 'At Home',
      sceneSettingAr: 'السؤال عن الأغراض باستخدام الملكية والإضافة.',
      sceneSettingEn: 'Asking about belongings using possessives.',
      turns: [
        { id: 'ar4-t1', speaker: 'guide', speakerNameAr: 'كريم', speakerNameEn: 'Karim', targetText: 'أين مفتاح البيت؟', arabicMeaning: 'Where is the house key?' },
        {
          id: 'ar4-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'مفتاح البيت بجانب كتابي على الطاولة.',
          arabicMeaning: 'The house key is next to my book on the table.',
          options: ['مفتاح البيت بجانب كتابي على الطاولة.', 'المفتاح من البيت كتاب أنا.', 'طاولة على مفتاحي.'],
          correctOptionIndex: 0,
          coachNoteAr: 'رائع! استخدمت الإضافة وضمير الملكية بدقة.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar4-p1', target: 'كتابي', arabic: 'my book' },
        { id: 'ar4-p2', target: 'صديقي', arabic: 'my friend' },
        { id: 'ar4-p3', target: 'باب البيت', arabic: 'the house door' },
        { id: 'ar4-p4', target: 'وقتنا', arabic: 'our time' },
      ],
      recallPrompts: [
        { id: 'ar4-r1', promptAr: 'اكتب بالعربية: "my friend"', promptEn: 'Write: "my friend"', targetAnswer: 'صديقي', hintAr: 'صديق + ي', hintEn: 'Sadiqi' },
        { id: 'ar4-r2', promptAr: 'اكتب بالعربية: "the door of the house"', promptEn: 'Write: "the door of the house"', targetAnswer: 'باب البيت', hintAr: 'باب + البيت', hintEn: 'Bab al-bayt' },
      ],
    },
  },

  // LEVEL 5: A2 — Past Tense & Prepositions
  {
    id: 'ar-lvl-5',
    levelNumber: 5,
    lang: 'ar',
    cefr: 'A2',
    status: 'ready',
    titleAr: 'الماضي وحروف الجر المكانية',
    titleEn: 'Past Tense Narration & Prepositions',
    subtitleAr: 'احكِ ما حدث أمس بلاحقات الماضي الدقيقة وحروف الجر',
    subtitleEn: 'Narrate past events using verb suffixes and core prepositions',
    stage1: {
      titleAr: 'سر التفكير: في الماضي اللاحقة في آخر الفعل تحدد الفاعل',
      titleEn: 'Mental Model: Past Tense Uses Suffixes Instead of Prefixes',
      explanationAr:
        'بعكس المضارع، في الماضي نضيف لاحقة في نهاية الجذر: «ذهبتُ» (أنا)، «ذهبنا» (نحن)، «كتبتَ» (أنت). ومع حروف الجر (في، إلى، من، على) تصوغ قصصاً واضحة.',
      explanationEn:
        'Past-tense Arabic attaches subject suffixes to the root: ذهبتُ (I went), ذهبنا (we went), سافرتُ (I traveled).',
      contrastCards: [
        { id: 'ar5-c1', arabicThought: 'Yesterday I went to the city', literalTrap: 'أمس أنا يذهب إلى المدينة', nativeTarget: 'أمس ذهبت إلى المدينة.', noteAr: 'اللاحقة «تُ» في «ذهبتُ» تعبر عن المتكلم في الماضي.', noteEn: 'Use past suffix -tu: ذهبت.' },
        { id: 'ar5-c2', arabicThought: 'We ate fresh bread', literalTrap: 'نحن نأكل خبز أمس', nativeTarget: 'أكلنا خبزاً طازجاً.', noteAr: 'اللاحقة «نا» في «أكلنا» تدل على «نحن» في الماضي.', noteEn: 'Use past suffix -na: أكلنا.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar5-f1', frontTarget: 'ذهبتُ', frontPhonetic: 'Dhahabtu', backAr: 'ذهبت (ماضي)', backEn: 'I went', exampleTarget: 'ذهبت إلى السوق أمس.', exampleAr: 'ذهبت إلى السوق أمس.' },
        { id: 'ar5-f2', frontTarget: 'سافرنا', frontPhonetic: 'Safarna', backAr: 'سافرنا', backEn: 'we traveled', exampleTarget: 'سافرنا إلى الإسكندرية.', exampleAr: 'سافرنا إلى الإسكندرية.' },
        { id: 'ar5-f3', frontTarget: 'أمس', frontPhonetic: 'Ams', backAr: 'البارحة', backEn: 'yesterday', exampleTarget: 'التقيت بصديقي أمس.', exampleAr: 'التقيت بصديقي أمس.' },
        { id: 'ar5-f4', frontTarget: 'أكلنا', frontPhonetic: 'Akalna', backAr: 'أكلنا', backEn: 'we ate', exampleTarget: 'أكلنا طعاماً لذيذاً.', exampleAr: 'أكلنا طعاماً لذيذاً.' },
      ],
      sentenceDrills: [
        { id: 'ar5-d1', promptAr: 'Yesterday I went to the market.', promptEn: 'Yesterday I went to the market.', targetSentence: 'أمس ذهبت إلى السوق', chips: ['أمس', 'ذهبت', 'إلى', 'السوق'], l1TrapPrefix: ['السوق'], cognitiveCoachHintAr: 'الزمن «أمس» ثم الفعل الماضي «ذهبت» ثم «إلى السوق».', cognitiveCoachHintEn: 'Time + past verb + destination.' },
        { id: 'ar5-d2', promptAr: 'We traveled to Alexandria.', promptEn: 'We traveled to Alexandria.', targetSentence: 'سافرنا إلى الإسكندرية', chips: ['سافرنا', 'إلى', 'الإسكندرية'], l1TrapPrefix: ['الإسكندرية'], cognitiveCoachHintAr: 'الفعل الماضي «سافرنا» أولاً ثم «إلى الإسكندرية».', cognitiveCoachHintEn: 'Start with سافرنا.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'حكاية عطلة نهاية الأسبوع',
      sceneTitleEn: 'Weekend Story',
      sceneSettingAr: 'سرد ما قمت به في العطلة.',
      sceneSettingEn: 'Sharing what you did over the weekend.',
      turns: [
        { id: 'ar5-t1', speaker: 'guide', speakerNameAr: 'يوسف', speakerNameEn: 'Youssef', targetText: 'أين ذهبت في عطلة نهاية الأسبوع؟', arabicMeaning: 'Where did you go over the weekend?' },
        {
          id: 'ar5-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'سافرنا إلى البحر وأكلنا سمكاً طازجاً.',
          arabicMeaning: 'We traveled to the sea and ate fresh fish.',
          options: ['سافرنا إلى البحر وأكلنا سمكاً طازجاً.', 'نسافر أمس إلى البحر.', 'البحر سافر أنا.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ممتاز! تسلسل الماضي واضح وطبيعي.',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar5-p1', target: 'ذهبتُ', arabic: 'I went' },
        { id: 'ar5-p2', target: 'سافرنا', arabic: 'we traveled' },
        { id: 'ar5-p3', target: 'أمس', arabic: 'yesterday' },
        { id: 'ar5-p4', target: 'أكلنا', arabic: 'we ate' },
      ],
      recallPrompts: [
        { id: 'ar5-r1', promptAr: 'اكتب بالعربية: "I went to the market"', promptEn: 'Write: "I went to the market"', targetAnswer: 'ذهبت إلى السوق', acceptableAnswers: ['ذهبت الى السوق'], hintAr: 'ذهبت إلى ...', hintEn: 'Dhahabtu ila al-suq' },
        { id: 'ar5-r2', promptAr: 'اكتب بالعربية: "we traveled"', promptEn: 'Write: "we traveled"', targetAnswer: 'سافرنا', hintAr: 'سافر + نا', hintEn: 'Safarna' },
      ],
    },
  },

  // LEVEL 6: B1 — Future, Negation & Time Bridges
  {
    id: 'ar-lvl-6',
    levelNumber: 6,
    lang: 'ar',
    cefr: 'B1',
    status: 'ready',
    titleAr: 'المستقبل والنفي الدقيق (لم / لن / لا)',
    titleEn: 'Future Plans & Precise Negation',
    subtitleAr: 'اختر أداة النفي المناسبة لكل زمن: لم للماضي، لا للحاضر، لن للمستقبل',
    subtitleEn: 'Match each tense with its exact negation particle: لم, لا, لن',
    stage1: {
      titleAr: 'سر التفكير: لكل زمن أداة نفي مخصصة في العربية',
      titleEn: 'Mental Model: Each Tense Has Its Own Negation Particle',
      explanationAr:
        'العربية دقيقة جداً في النفي: «لم أذهب» تنفي الماضي، «لا أذهب» تنفي الحاضر والعادة، و«لن أذهب» تنفي المستقبل. وللمستقبل المثبت نضيف «سـ» أو «سوف» قبل المضارع.',
      explanationEn:
        'Arabic distinguishes tense right inside negation: لم (did not), لا (do not), لن (will not). For future affirmative, add سـ or سوف.',
      contrastCards: [
        { id: 'ar6-c1', arabicThought: 'I did not forget the appointment', literalTrap: 'لا نسيت الموعد', nativeTarget: 'لم أنسَ الموعد.', noteAr: '«لم» تنفي الماضي وتدخل على الفعل المضارع المجزوم.', noteEn: 'Use لم + jussive present to negate the past.' },
        { id: 'ar6-c2', arabicThought: 'I will travel tomorrow', literalTrap: 'أنا سوف سافرت غداً', nativeTarget: 'سأسافر غداً.', noteAr: '«سـ» تلتصق بالمضارع للتعبير عن المستقبل القريب.', noteEn: 'Attach سـ to the present verb for future.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar6-f1', frontTarget: 'سأسافر', frontPhonetic: 'Sa-usafir', backAr: 'سوف أسافر', backEn: 'I will travel', exampleTarget: 'سأسافر إلى القاهرة غداً.', exampleAr: 'سأسافر إلى القاهرة غداً.' },
        { id: 'ar6-f2', frontTarget: 'لم أذهب', frontPhonetic: 'Lam adhhab', backAr: 'ما رحتش (نفي الماضي)', backEn: 'I did not go', exampleTarget: 'لم أذهب إلى الاجتماع أمس.', exampleAr: 'لم أذهب إلى الاجتماع أمس.' },
        { id: 'ar6-f3', frontTarget: 'لن أتأخر', frontPhonetic: 'Lan ata\'akhkhar', backAr: 'مش هتأخر (نفي المستقبل)', backEn: 'I will not be late', exampleTarget: 'أعدك أنني لن أتأخر.', exampleAr: 'أعدك أنني لن أتأخر.' },
        { id: 'ar6-f4', frontTarget: 'غداً', frontPhonetic: 'Ghadan', backAr: 'بكرة', backEn: 'tomorrow', exampleTarget: 'سنبدأ المشروع غداً.', exampleAr: 'سنبدأ المشروع غداً.' },
      ],
      sentenceDrills: [
        { id: 'ar6-d1', promptAr: 'I will travel tomorrow.', promptEn: 'I will travel tomorrow.', targetSentence: 'سأسافر غداً', chips: ['سأسافر', 'غداً'], l1TrapPrefix: ['غداً'], cognitiveCoachHintAr: 'ابدأ بالفعل المستقبلي «سأسافر» ثم «غداً».', cognitiveCoachHintEn: 'Start with سأسافر.' },
        { id: 'ar6-d2', promptAr: 'I will not be late tomorrow.', promptEn: 'I will not be late tomorrow.', targetSentence: 'لن أتأخر غداً', chips: ['لن', 'أتأخر', 'غداً'], l1TrapPrefix: ['لا'], cognitiveCoachHintAr: 'نفي المستقبل يستخدم «لن» وليس «لا».', cognitiveCoachHintEn: 'Use لن to negate the future.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'تأكيد موعد عمل',
      sceneTitleEn: 'Confirming a Meeting',
      sceneSettingAr: 'التخطيط للمستقبل والالتزام بالمواعيد.',
      sceneSettingEn: 'Confirming tomorrow’s schedule.',
      turns: [
        { id: 'ar6-t1', speaker: 'guide', speakerNameAr: 'المهندس هاني', speakerNameEn: 'Eng. Hani', targetText: 'هل حضرتَ اجتماع أمس؟ ومتى ستصل غداً؟', arabicMeaning: 'Did you attend yesterday’s meeting? When will you arrive tomorrow?' },
        {
          id: 'ar6-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'لم أحضر أمس، لكنني سأصل مبكراً ولن أتأخر غداً.',
          arabicMeaning: 'I did not attend yesterday, but I will arrive early and will not be late tomorrow.',
          options: ['لم أحضر أمس، لكنني سأصل مبكراً ولن أتأخر غداً.', 'لن أحضر أمس ولا سأصل غداً.', 'أمس سأحضر لم.'],
          correctOptionIndex: 0,
          coachNoteAr: 'دقة رائعة في استخدام «لم» للماضي و«لن» للمستقبل!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar6-p1', target: 'سأسافر', arabic: 'I will travel' },
        { id: 'ar6-p2', target: 'لم أذهب', arabic: 'I did not go' },
        { id: 'ar6-p3', target: 'لن أتأخر', arabic: 'I will not be late' },
        { id: 'ar6-p4', target: 'غداً', arabic: 'tomorrow' },
      ],
      recallPrompts: [
        { id: 'ar6-r1', promptAr: 'اكتب بالعربية: "I did not go"', promptEn: 'Write: "I did not go"', targetAnswer: 'لم أذهب', acceptableAnswers: ['لم اذهب'], hintAr: 'لم + مضارع', hintEn: 'Lam adhhab' },
        { id: 'ar6-r2', promptAr: 'اكتب بالعربية: "I will not be late"', promptEn: 'Write: "I will not be late"', targetAnswer: 'لن أتأخر', acceptableAnswers: ['لن اتأخر', 'لن اتاخر'], hintAr: 'لن + مضارع', hintEn: 'Lan ata\'akhkhar' },
      ],
    },
  },

  // LEVEL 7: B1+ — Connectors & Cause/Effect Clauses
  {
    id: 'ar-lvl-7',
    levelNumber: 7,
    lang: 'ar',
    cefr: 'B1+',
    status: 'ready',
    titleAr: 'الروابط المنطقية والجمل المركبة',
    titleEn: 'Logical Connectors & Complex Clauses',
    subtitleAr: 'اربط أفكارك بـ لأن، لذلك، بالرغم من، وكي بسلاسة',
    subtitleEn: 'Connect ideas with because, therefore, although, and in order to',
    stage1: {
      titleAr: 'سر التفكير: الروابط تصنع تدفقاً متماسكاً في العربية',
      titleEn: 'Mental Model: Connectors Build Cohesive Arabic Discourse',
      explanationAr:
        'للانتقال من جمل قصيرة إلى حديث مترابط نستخدم: «لأنّ» للسبب، «لذلك» للنتيجة، «بالرغم من» للاستدراك، و«كي» للغرض.',
      explanationEn:
        'Link clauses smoothly using لأنّ (because), لذلك (therefore), بالرغم من (despite/although), and كي (so that).',
      contrastCards: [
        { id: 'ar7-c1', arabicThought: 'I study hard because I love science', literalTrap: 'أدرس بجد بسبب أحب العلم', nativeTarget: 'أدرس بجد لأنني أحب العلم.', noteAr: '«لأنني» تربط السبب بفعل أو جملة كاملة.', noteEn: 'Use لأنني before a full clause.' },
        { id: 'ar7-c2', arabicThought: 'It was raining, therefore we stayed home', literalTrap: 'كانت تمطر، فـ سبب بقينا', nativeTarget: 'كانت تمطر، لذلك بقينا في البيت.', noteAr: '«لذلك» تقدّم النتيجة بوضوح.', noteEn: 'Use لذلك to introduce the result.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar7-f1', frontTarget: 'لأنني', frontPhonetic: 'Li-annani', backAr: 'لأني (للسبب)', backEn: 'because I', exampleTarget: 'أتعلم العربية لأنني أحب الثقافة.', exampleAr: 'أتعلم العربية لأنني أحب الثقافة.' },
        { id: 'ar7-f2', frontTarget: 'لذلك', frontPhonetic: 'Li-dhalika', backAr: 'ولهذا السبب', backEn: 'therefore', exampleTarget: 'الطريق مزدحم، لذلك خرجت مبكراً.', exampleAr: 'الطريق مزدحم، لذلك خرجت مبكراً.' },
        { id: 'ar7-f3', frontTarget: 'بالرغم من', frontPhonetic: 'Bir-raghmi min', backAr: 'على الرغم من', backEn: 'despite / although', exampleTarget: 'نجحنا بالرغم من الصعوبات.', exampleAr: 'نجحنا بالرغم من الصعوبات.' },
        { id: 'ar7-f4', frontTarget: 'كي', frontPhonetic: 'Kay', backAr: 'لكي / من أجل أن', backEn: 'in order to', exampleTarget: 'أتدرب يومياً كي أتقن النطق.', exampleAr: 'أتدرب يومياً كي أتقن النطق.' },
      ],
      sentenceDrills: [
        { id: 'ar7-d1', promptAr: 'I study every day in order to succeed.', promptEn: 'I study every day in order to succeed.', targetSentence: 'أدرس كل يوم كي أنجح', chips: ['أدرس', 'كل', 'يوم', 'كي', 'أنجح'], l1TrapPrefix: ['كي'], cognitiveCoachHintAr: 'الفعل الأساسي أولاً ثم أداة الغرض «كي أنجح».', cognitiveCoachHintEn: 'Main clause first, then كي أنجح.' },
        { id: 'ar7-d2', promptAr: 'We succeeded despite the difficulties.', promptEn: 'We succeeded despite the difficulties.', targetSentence: 'نجحنا بالرغم من الصعوبات', chips: ['نجحنا', 'بالرغم', 'من', 'الصعوبات'], l1TrapPrefix: ['من'], cognitiveCoachHintAr: '«نجحنا» ثم «بالرغم من الصعوبات».', cognitiveCoachHintEn: 'Start with نجحنا.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'نقاش حول خطة التعلم',
      sceneTitleEn: 'Discussing a Study Plan',
      sceneSettingAr: 'تبرير اختياراتك باستخدام الروابط المنطقية.',
      sceneSettingEn: 'Explaining reasons and outcomes.',
      turns: [
        { id: 'ar7-t1', speaker: 'guide', speakerNameAr: 'د. نادر', speakerNameEn: 'Dr. Nader', targetText: 'لماذا تتدرب على القراءة كل صباح؟', arabicMeaning: 'Why do you practice reading every morning?' },
        {
          id: 'ar7-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'أتدرب كل صباح لأنني أريد أن أقرأ بطلاقة، ولذلك أخصص نصف ساعة يومياً.',
          arabicMeaning: 'I practice every morning because I want to read fluently, so I dedicate half an hour daily.',
          options: ['أتدرب كل صباح لأنني أريد أن أقرأ بطلاقة، ولذلك أخصص نصف ساعة يومياً.', 'لذلك لأنني أقرأ كل صباح.', 'بالرغم من أريد أقرأ.'],
          correctOptionIndex: 0,
          coachNoteAr: 'ربط منطقي ممتاز بين السبب والنتيجة!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar7-p1', target: 'لأنني', arabic: 'because I' },
        { id: 'ar7-p2', target: 'لذلك', arabic: 'therefore' },
        { id: 'ar7-p3', target: 'بالرغم من', arabic: 'despite' },
        { id: 'ar7-p4', target: 'كي', arabic: 'in order to' },
      ],
      recallPrompts: [
        { id: 'ar7-r1', promptAr: 'اكتب بالعربية: "therefore"', promptEn: 'Write: "therefore"', targetAnswer: 'لذلك', hintAr: 'ل + ذلك', hintEn: 'Li-dhalika' },
        { id: 'ar7-r2', promptAr: 'اكتب بالعربية: "in order to succeed"', promptEn: 'Write: "in order to succeed"', targetAnswer: 'كي أنجح', acceptableAnswers: ['كي انجح', 'لكي أنجح'], hintAr: 'كي + مضارع', hintEn: 'Kay anjah' },
      ],
    },
  },

  // LEVEL 8: B2 — Conditionals & Structured Debate
  {
    id: 'ar-lvl-8',
    levelNumber: 8,
    lang: 'ar',
    cefr: 'B2',
    status: 'ready',
    titleAr: 'الشرط والمناقشة المنظمة (إذا / لو)',
    titleEn: 'Conditionals & Structured Debate',
    subtitleAr: 'فرّق بين الشرط الواقعي «إذا» والشرط الافتراضي «لو» في الحوار',
    subtitleEn: 'Distinguish realistic إذا from hypothetical لو in discussions',
    stage1: {
      titleAr: 'سر التفكير: «إذا» لما يُتوقع حدوثه، و«لو» للافتراض والتمني',
      titleEn: 'Mental Model: إذا for Likely Conditions, لو for Hypotheticals',
      explanationAr:
        'في العربية نستخدم «إذا» للشرط المحتمل: «إذا اجتهدتَ نجحتَ»، بينما نستخدم «لو» للفرض غير الواقعي وغالباً يبدأ جوابها بـ «لـ»: «لو كان عندي وقتٌ لسافرتُ».',
      explanationEn:
        'Use إذا for realistic/expected conditions and لو (+ لـ in the result clause) for counterfactual or hypothetical scenarios.',
      contrastCards: [
        { id: 'ar8-c1', arabicThought: 'If you work hard, you will succeed', literalTrap: 'لو تجتهد ستنجح دائماً', nativeTarget: 'إذا اجتهدتَ فستنجح.', noteAr: '«إذا» أنسب للشرط الواقعي المتوقع.', noteEn: 'Use إذا for likely real-world outcomes.' },
        { id: 'ar8-c2', arabicThought: 'If I had more time, I would travel', literalTrap: 'إذا كان لدي وقت سافرت', nativeTarget: 'لو كان لدي وقتٌ لسافرت.', noteAr: '«لو» مع جواب مقترن باللام (لسافرت) للافتراض.', noteEn: 'Pair لو with لـ on the result verb: لسافرت.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar8-f1', frontTarget: 'إذا', frontPhonetic: 'Idha', backAr: 'إذا (شرط واقعي)', backEn: 'if / when (likely)', exampleTarget: 'إذا خططنا جيداً ننجح.', exampleAr: 'إذا خططنا جيداً ننجح.' },
        { id: 'ar8-f2', frontTarget: 'لو', frontPhonetic: 'Law', backAr: 'لو (شرط افتراضي)', backEn: 'if (hypothetical)', exampleTarget: 'لو كنتُ مكانك لوافقت.', exampleAr: 'لو كنتُ مكانك لوافقت.' },
        { id: 'ar8-f3', frontTarget: 'أرى أنّ', frontPhonetic: 'Ara anna', backAr: 'في رأيي أن', backEn: 'I believe that', exampleTarget: 'أرى أن التعليم حق للجميع.', exampleAr: 'أرى أن التعليم حق للجميع.' },
        { id: 'ar8-f4', frontTarget: 'من ناحية أخرى', frontPhonetic: 'Min nahiyatin ukhra', backAr: 'على الجانب الآخر', backEn: 'on the other hand', exampleTarget: 'الفكرة رائعة، ومن ناحية أخرى تحتاج وقتاً.', exampleAr: 'الفكرة رائعة، ومن ناحية أخرى تحتاج وقتاً.' },
      ],
      sentenceDrills: [
        { id: 'ar8-d1', promptAr: 'If I had time, I would travel.', promptEn: 'If I had time, I would travel.', targetSentence: 'لو كان لدي وقت لسافرت', chips: ['لو', 'كان', 'لدي', 'وقت', 'لسافرت'], l1TrapPrefix: ['لسافرت'], cognitiveCoachHintAr: 'ابدأ بأداة الشرط «لو» ثم الجملة الشرطية ثم الجواب «لسافرت».', cognitiveCoachHintEn: 'Start with لو كان لدي وقت.' },
        { id: 'ar8-d2', promptAr: 'I believe that reading is essential.', promptEn: 'I believe that reading is essential.', targetSentence: 'أرى أن القراءة ضرورية', chips: ['أرى', 'أن', 'القراءة', 'ضرورية'], l1TrapPrefix: ['القراءة'], cognitiveCoachHintAr: 'ابدأ بعبارة الرأي «أرى أن».', cognitiveCoachHintEn: 'Open with أرى أن.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'مناظرة حول العمل عن بُعد',
      sceneTitleEn: 'Debating Remote Work',
      sceneSettingAr: 'عرض رأي متوازن باستخدام الشرط والمقابلة.',
      sceneSettingEn: 'Presenting a balanced argument.',
      turns: [
        { id: 'ar8-t1', speaker: 'guide', speakerNameAr: 'المحاور', speakerNameEn: 'Moderator', targetText: 'ما رأيك في العمل عن بُعد؟', arabicMeaning: 'What is your opinion on remote work?' },
        {
          id: 'ar8-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'أرى أنه يوفر الوقت، ومن ناحية أخرى إذا لم ننظم يومنا فقد نفقد التركيز.',
          arabicMeaning: 'I believe it saves time; on the other hand, if we do not organize our day, we may lose focus.',
          options: ['أرى أنه يوفر الوقت، ومن ناحية أخرى إذا لم ننظم يومنا فقد نفقد التركيز.', 'لو يوفر الوقت أنا أرى.', 'التركيز من ناحية أخرى لا.'],
          correctOptionIndex: 0,
          coachNoteAr: 'حجة متوازنة وأسلوب نقاش راقٍ جداً!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar8-p1', target: 'إذا', arabic: 'if (realistic)' },
        { id: 'ar8-p2', target: 'لو', arabic: 'if (hypothetical)' },
        { id: 'ar8-p3', target: 'أرى أنّ', arabic: 'I believe that' },
        { id: 'ar8-p4', target: 'من ناحية أخرى', arabic: 'on the other hand' },
      ],
      recallPrompts: [
        { id: 'ar8-r1', promptAr: 'اكتب بالعربية: "on the other hand"', promptEn: 'Write: "on the other hand"', targetAnswer: 'من ناحية أخرى', acceptableAnswers: ['من ناحية اخرى'], hintAr: 'من ناحية ...', hintEn: 'Min nahiyatin ukhra' },
        { id: 'ar8-r2', promptAr: 'اكتب بالعربية: "I believe that"', promptEn: 'Write: "I believe that"', targetAnswer: 'أرى أن', acceptableAnswers: ['ارى ان', 'أرى أنّ'], hintAr: 'أرى ...', hintEn: 'Ara anna' },
      ],
    },
  },

  // LEVEL 9: C1 — Professional & Academic Precision
  {
    id: 'ar-lvl-9',
    levelNumber: 9,
    lang: 'ar',
    cefr: 'C1',
    status: 'ready',
    titleAr: 'العربية المهنية والأكاديمية',
    titleEn: 'Professional & Academic Arabic',
    subtitleAr: 'المصدر الصريح والمبني للمجهول لصياغة تقارير وأبحاث دقيقة',
    subtitleEn: 'Use verbal nouns (Masdar) and formal framing for academic clarity',
    stage1: {
      titleAr: 'سر التفكير: المصدر (Masdar) هو عمود الأسلوب الأكاديمي العربي',
      titleEn: 'Mental Model: Verbal Nouns Drive Formal Arabic Precision',
      explanationAr:
        'تفضّل العربية الأكاديمية والمهنية استخدام المصدر بدل تكرار «أن + فعل»: نقول «تطوير التعليم» و«تحليل البيانات» و«تطبيق الخطة» لإيجاز الفكرة وقوتها.',
      explanationEn:
        'Formal Arabic condenses clauses into crisp verbal nouns (Masdar): تطوير (developing), تحليل (analyzing), تطبيق (implementing).',
      contrastCards: [
        { id: 'ar9-c1', arabicThought: 'Analyzing the data requires accuracy', literalTrap: 'أن نحلل البيانات يطلب دقة', nativeTarget: 'تحليل البيانات يتطلب دقةً.', noteAr: 'المصدر «تحليل» يجعل الجملة موجزة واحترافية.', noteEn: 'Use the verbal noun تحليل as the subject.' },
        { id: 'ar9-c2', arabicThought: 'Based on the results, we recommend...', literalTrap: 'على النتائج نقول...', nativeTarget: 'بناءً على النتائج، نوصي بتطوير النظام.', noteAr: '«بناءً على» و«نوصي بـ» من ثوابت التقارير الاحترافية.', noteEn: 'Formal report phrasing: بناءً على + نوصي بـ.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar9-f1', frontTarget: 'تحليل البيانات', frontPhonetic: 'Tahlil al-bayanat', backAr: 'دراسة البيانات بدقة', backEn: 'data analysis', exampleTarget: 'تحليل البيانات يكشف الاتجاهات.', exampleAr: 'تحليل البيانات يكشف الاتجاهات.' },
        { id: 'ar9-f2', frontTarget: 'بناءً على', frontPhonetic: 'Bina\'an \'ala', backAr: 'استناداً إلى', backEn: 'based on', exampleTarget: 'بناءً على التقرير، اتخذنا القرار.', exampleAr: 'بناءً على التقرير، اتخذنا القرار.' },
        { id: 'ar9-f3', frontTarget: 'نوصي بـ', frontPhonetic: 'Nusi bi-', backAr: 'نقترح رسمياً', backEn: 'we recommend', exampleTarget: 'نوصي بتوسيع نطاق البحث.', exampleAr: 'نوصي بتوسيع نطاق البحث.' },
        { id: 'ar9-f4', frontTarget: 'تطوير', frontPhonetic: 'Tatwir', backAr: 'تحسين وتنمية', backEn: 'development / improving', exampleTarget: 'تطوير المهارات استثمار دائم.', exampleAr: 'تطوير المهارات استثمار دائم.' },
      ],
      sentenceDrills: [
        { id: 'ar9-d1', promptAr: 'Data analysis requires precision.', promptEn: 'Data analysis requires precision.', targetSentence: 'تحليل البيانات يتطلب دقة', chips: ['تحليل', 'البيانات', 'يتطلب', 'دقة'], l1TrapPrefix: ['دقة'], cognitiveCoachHintAr: 'ابدأ بالمصدر المضاف «تحليل البيانات».', cognitiveCoachHintEn: 'Start with تحليل البيانات.' },
        { id: 'ar9-d2', promptAr: 'Based on the report, we recommend development.', promptEn: 'Based on the report, we recommend development.', targetSentence: 'بناءً على التقرير نوصي بالتطوير', chips: ['بناءً', 'على', 'التقرير', 'نوصي', 'بالتطوير'], l1TrapPrefix: ['التقرير'], cognitiveCoachHintAr: 'ابدأ بالعبارة الاستهلالية «بناءً على التقرير».', cognitiveCoachHintEn: 'Open with بناءً على التقرير.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'عرض نتائج مشروع بحثي',
      sceneTitleEn: 'Presenting Research Findings',
      sceneSettingAr: 'تقديم توصية مهنية في اجتماع رسمي.',
      sceneSettingEn: 'Delivering an executive recommendation.',
      turns: [
        { id: 'ar9-t1', speaker: 'guide', speakerNameAr: 'المديرة ليلى', speakerNameEn: 'Director Layla', targetText: 'ما خلاصة التقرير النهائي للفريق؟', arabicMeaning: 'What is the summary of the team’s final report?' },
        {
          id: 'ar9-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'بناءً على تحليل البيانات، نوصي بتطوير الأداء وتقليل زمن الاستجابة.',
          arabicMeaning: 'Based on data analysis, we recommend improving performance and reducing response time.',
          options: ['بناءً على تحليل البيانات، نوصي بتطوير الأداء وتقليل زمن الاستجابة.', 'البيانات نحلل نوصي التقرير.', 'تطوير على بناءً نوصي.'],
          correctOptionIndex: 0,
          coachNoteAr: 'صياغة تنفيذية رفيعة المستوى!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar9-p1', target: 'تحليل البيانات', arabic: 'data analysis' },
        { id: 'ar9-p2', target: 'بناءً على', arabic: 'based on' },
        { id: 'ar9-p3', target: 'نوصي بـ', arabic: 'we recommend' },
        { id: 'ar9-p4', target: 'تطوير', arabic: 'development' },
      ],
      recallPrompts: [
        { id: 'ar9-r1', promptAr: 'اكتب بالعربية: "based on"', promptEn: 'Write: "based on"', targetAnswer: 'بناءً على', acceptableAnswers: ['بناء على'], hintAr: 'بناءً ...', hintEn: 'Bina\'an \'ala' },
        { id: 'ar9-r2', promptAr: 'اكتب بالعربية: "data analysis"', promptEn: 'Write: "data analysis"', targetAnswer: 'تحليل البيانات', hintAr: 'تحليل ...', hintEn: 'Tahlil al-bayanat' },
      ],
    },
  },

  // LEVEL 10: C1+ — Rhetoric, Idioms & Eloquence
  {
    id: 'ar-lvl-10',
    levelNumber: 10,
    lang: 'ar',
    cefr: 'C1+',
    status: 'ready',
    titleAr: 'البلاغة والإيجاز وقمة الإتقان',
    titleEn: 'Arabic Rhetoric, Idioms & Mastery',
    subtitleAr: 'عبّر بعمق وإيجاز مستخدماً التوكيد والتعابير البلاغية الأصيلة',
    subtitleEn: 'Command emphasis, eloquent idioms, and concise C1+ expression',
    stage1: {
      titleAr: 'سر التفكير: الإيجاز والتوكيد سر جمال العربية الرفيعة',
      titleEn: 'Mental Model: Conciseness & Emphasis Define High Arabic Style',
      explanationAr:
        'في قمة الإتقان نستخدم أدوات التوكيد (إنّ، لا شكّ أن، بل) والتعابير الاصطلاحية الأصيلة مثل «على قدم وساق» و«بيت القصيد» لنقل المعنى بأقل كلمات وأعمق أثر.',
      explanationEn:
        'Mastery-level Arabic pairs emphatic structures (إنّ، لا شك أن) with classic idioms like بيت القصيد (the heart of the matter).',
      contrastCards: [
        { id: 'ar10-c1', arabicThought: 'There is no doubt that consistency brings mastery', literalTrap: 'ما في شك أن الاستمرار يجيب إتقان', nativeTarget: 'لا شكّ أن الاستمرار يثمر إتقاناً.', noteAr: '«لا شك أن» + «يثمر» تمنح الجملة رصانة وبلاغة.', noteEn: 'Combine لا شك أن with vivid verbs like يثمر.' },
        { id: 'ar10-c2', arabicThought: 'That is the heart of the matter', literalTrap: 'هذا قلب الموضوع حرفياً', nativeTarget: 'هذا هو بيت القصيد.', noteAr: '«بيت القصيد» تعبير عربي أصيل يعني جوهر الفكرة.', noteEn: 'Idiomatic Arabic: بيت القصيد.' },
      ],
    },
    stage2: {
      flashcards: [
        { id: 'ar10-f1', frontTarget: 'بيت القصيد', frontPhonetic: 'Bayt al-qasid', backAr: 'جوهر الموضوع', backEn: 'the heart of the matter', exampleTarget: 'تلك النقطة هي بيت القصيد.', exampleAr: 'تلك النقطة هي بيت القصيد.' },
        { id: 'ar10-f2', frontTarget: 'لا شكّ أنّ', frontPhonetic: 'La shakka anna', backAr: 'بلا أدنى شك أن', backEn: 'undoubtedly / there is no doubt that', exampleTarget: 'لا شك أن العلم نور.', exampleAr: 'لا شك أن العلم نور.' },
        { id: 'ar10-f3', frontTarget: 'على قدم وساق', frontPhonetic: '\'Ala qadamin wa saq', backAr: 'بكل جد ونشاط', backEn: 'in full swing', exampleTarget: 'الاستعدادات تجري على قدم وساق.', exampleAr: 'الاستعدادات تجري على قدم وساق.' },
        { id: 'ar10-f4', frontTarget: 'يثمر', frontPhonetic: 'Yuthmir', backAr: 'يؤتي ثماره / ينتج', backEn: 'bears fruit / yields', exampleTarget: 'الصبر والاجتهاد يثمران نجاحاً.', exampleAr: 'الصبر والاجتهاد يثمران نجاحاً.' },
      ],
      sentenceDrills: [
        { id: 'ar10-d1', promptAr: 'That is the heart of the matter.', promptEn: 'That is the heart of the matter.', targetSentence: 'هذا هو بيت القصيد', chips: ['هذا', 'هو', 'بيت', 'القصيد'], l1TrapPrefix: ['القصيد'], cognitiveCoachHintAr: 'ابدأ بـ «هذا هو» ثم التعبير «بيت القصيد».', cognitiveCoachHintEn: 'Start with هذا هو بيت القصيد.' },
        { id: 'ar10-d2', promptAr: 'Undoubtedly, consistency bears fruit.', promptEn: 'Undoubtedly, consistency bears fruit.', targetSentence: 'لا شك أن الاستمرار يثمر', chips: ['لا', 'شك', 'أن', 'الاستمرار', 'يثمر'], l1TrapPrefix: ['يثمر'], cognitiveCoachHintAr: '«لا شك أن» تتصدر الجملة للتوكيد.', cognitiveCoachHintEn: 'Open with لا شك أن.' },
      ],
    },
    stage3: {
      sceneTitleAr: 'الكلمة الختامية في المؤتمر',
      sceneTitleEn: 'Closing Keynote',
      sceneSettingAr: 'إلقاء ختام بليغ يلخص رؤية المشروع.',
      sceneSettingEn: 'Delivering an eloquent closing statement.',
      turns: [
        { id: 'ar10-t1', speaker: 'guide', speakerNameAr: 'رئيس الجلسة', speakerNameEn: 'Chair', targetText: 'ما الرسالة التي تود أن يخرج بها الحضور اليوم؟', arabicMeaning: 'What takeaway do you want the audience to leave with today?' },
        {
          id: 'ar10-t2',
          speaker: 'learner',
          speakerNameAr: 'أنت',
          speakerNameEn: 'You',
          targetText: 'لا شك أن المعرفة المتاحة للجميع هي بيت القصيد، والعمل عليها يجري على قدم وساق.',
          arabicMeaning: 'Undoubtedly, accessible knowledge for all is the heart of the matter, and work on it is in full swing.',
          options: ['لا شك أن المعرفة المتاحة للجميع هي بيت القصيد، والعمل عليها يجري على قدم وساق.', 'القصيد بيت على قدم لا شك.', 'العمل لا يثمر المعرفة.'],
          correctOptionIndex: 0,
          coachNoteAr: 'بلاغة وإتقان من الطراز الرفيع — تهانينا على قمة العربية!',
        },
      ],
    },
    stage4: {
      lightningPairs: [
        { id: 'ar10-p1', target: 'بيت القصيد', arabic: 'heart of the matter' },
        { id: 'ar10-p2', target: 'لا شكّ أنّ', arabic: 'undoubtedly' },
        { id: 'ar10-p3', target: 'على قدم وساق', arabic: 'in full swing' },
        { id: 'ar10-p4', target: 'يثمر', arabic: 'bears fruit' },
      ],
      recallPrompts: [
        { id: 'ar10-r1', promptAr: 'اكتب التعبير العربي: "the heart of the matter"', promptEn: 'Write: "the heart of the matter"', targetAnswer: 'بيت القصيد', hintAr: 'بيت ...', hintEn: 'Bayt al-qasid' },
        { id: 'ar10-r2', promptAr: 'اكتب التعبير العربي: "in full swing"', promptEn: 'Write: "in full swing"', targetAnswer: 'على قدم وساق', hintAr: 'على قدم ...', hintEn: '\'Ala qadamin wa saq' },
      ],
    },
  },
];
