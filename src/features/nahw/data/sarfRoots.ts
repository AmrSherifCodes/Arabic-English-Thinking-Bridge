// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { GrammaticalCase, SarfRootPreset } from '../types';

export const SARF_ROOT_PRESETS: SarfRootPreset[] = [
  {
    id: 'ktb',
    letters: ['ك', 'ت', 'ب'],
    meaning: 'الكتابة والتدوين',
    presentMiddleVowel: '\u064F', // يَكْتُبُ
    makanMiddleVowel: '\u064E',   // مَكْتَب
    famousNoun: 'كِتَاب',
    famousNounPattern: 'فِعَال',
    famousNounMeaning: 'الشيء المكتوب المجموع في صفحات — نفس حروف ك-ت-ب بالظبط!',
  },
  {
    id: 'alm',
    letters: ['ع', 'ل', 'م'],
    meaning: 'المعرفة والإدراك',
    presentMiddleVowel: '\u064E', // يَعْلَمُ
    makanMiddleVowel: '\u064E',   // مَعْلَم
    famousNoun: 'عِلْم',
    famousNounPattern: 'فِعْل',
    famousNounMeaning: 'المصدر الأصلي: المعرفة والفهم، ومنه عَلِيم ومُعَلِّم.',
  },
  {
    id: 'dhb',
    letters: ['ذ', 'ه', 'ب'],
    meaning: 'المشي والانطلاق',
    presentMiddleVowel: '\u064E', // يَذْهَبُ
    makanMiddleVowel: '\u064E',   // مَذْهَب
    famousNoun: 'ذَهَاب',
    famousNounPattern: 'فَعَال',
    famousNounMeaning: 'المصدر: الانطلاق والرحيل، ومَذْهَب = الطريق اللي الناس بتمشي عليه.',
  },
  {
    id: 'fth',
    letters: ['ف', 'ت', 'ح'],
    meaning: 'الفتح والإزالة',
    presentMiddleVowel: '\u064E', // يَفْتَحُ
    makanMiddleVowel: '\u064E',   // مَفْتَح
    famousNoun: 'مِفْتَاح',
    famousNounPattern: 'مِفْعَال (اسم آلة)',
    famousNounMeaning: 'الأداة اللي بتفتح بيها الباب! على وزن مِفْعَال.',
  },
  {
    id: 'jls',
    letters: ['ج', 'ل', 'س'],
    meaning: 'الجلوس والقعود',
    presentMiddleVowel: '\u0650', // يَجْلِسُ
    makanMiddleVowel: '\u0650',   // مَجْلِس
    famousNoun: 'جُلُوس',
    famousNounPattern: 'فُعُول',
    famousNounMeaning: 'مصدر الجلوس، ومَجْلِس = مكان الجلوس (زي مجلس الشعب أو مجلس علم).',
  },
  {
    id: 'nsr',
    letters: ['ن', 'ص', 'ر'],
    meaning: 'العون والتأييد',
    presentMiddleVowel: '\u064F', // يَنْصُرُ
    makanMiddleVowel: '\u064E',   // مَنْصَر
    famousNoun: 'نَصْر',
    famousNounPattern: 'فَعْل',
    famousNounMeaning: 'المصدر الأصلي: الفوز والتأييد، ومنه نَاصِر ومَنْصُور.',
  },
  {
    id: 'sm3',
    letters: ['س', 'م', 'ع'],
    meaning: 'السمع والإنصات',
    presentMiddleVowel: '\u064E', // يَسْمَعُ
    makanMiddleVowel: '\u064E',   // مَسْمَع
    famousNoun: 'سَمْع',
    famousNounPattern: 'فَعْل',
    famousNounMeaning: 'حاسة السمع، ومنه سَامِع ومَسْمُوع وسَمَّاعَة.',
  },
  {
    id: 'sdq',
    letters: ['ص', 'د', 'ق'],
    meaning: 'الصدق والحق',
    presentMiddleVowel: '\u064F', // يَصْدُقُ
    makanMiddleVowel: '\u064E',   // مَصْدَق
    famousNoun: 'صِدْق',
    famousNounPattern: 'فِعْل',
    famousNounMeaning: 'المصدر الأصلي، ومنه صَادِق وصَدِيق وصَدَقَة.',
  },
];

export interface QuickIrabKey {
  grammaticalCase: GrammaticalCase;
  title: string;
  originalSign: string;
  secondarySigns: string;
  egyptianQuestion: string;
  topRoles: string[];
  miniExample: string;
}

export const QUICK_IRAB_KEYS: QuickIrabKey[] = [
  {
    grammaticalCase: 'marfu',
    title: 'المرفوعات (علامة القوة)',
    originalSign: 'الضَّمَّة (ـُ)',
    secondarySigns: 'الألف (للمثنى) · الواو (لجمع المذكر والأسماء الخمسة) · ثبوت النون (للأفعال الخمسة)',
    egyptianQuestion: 'اسأل: «إيه اللي بتكلم عنه؟» (مبتدأ) · «ماله؟» (خبر) · «مين اللي عمل الفعل؟» (فاعل)',
    topRoles: ['المبتدأ', 'الخبر', 'الفاعل', 'نائب الفاعل', 'اسم كان', 'خبر إنّ', 'المضارع المرفوع'],
    miniExample: 'الطَّالِبُ مُجْتَهِدٌ — يَكْتُبُ الْمُعَلِّمُ',
  },
  {
    grammaticalCase: 'mansub',
    title: 'المنصوبات (المتأثّر والتفاصيل)',
    originalSign: 'الفَتْحَة (ـَ)',
    secondarySigns: 'الياء (للمثنى وجمع المذكر) · الكسرة (لجمع المؤنث السالم) · الألف (للأسماء الخمسة) · حذف النون',
    egyptianQuestion: 'اسأل: «عمل إيه؟» (مفعول به) · «إزاي؟» (حال) · «ليه؟» (مفعول لأجله)',
    topRoles: ['المفعول به', 'خبر كان', 'اسم إنّ', 'الحال', 'التمييز', 'الظرف', 'المضارع المنصوب'],
    miniExample: 'قَرَأَ الطَّالِبُ الكِتَابَ — إِنَّ العِلْمَ نُورٌ',
  },
  {
    grammaticalCase: 'majrur',
    title: 'المجرورات (بعد الجر أو الإضافة)',
    originalSign: 'الكَسْرَة (ـِ)',
    secondarySigns: 'الياء (للمثنى وجمع المذكر والأسماء الخمسة) · الفتحة (للممنوع من الصرف)',
    egyptianQuestion: 'اسأل: «قبله حرف جر (في/من/على/إلى/بـ/لـ)؟» أو «اسم نكرة + اسم يخصّصه (بتاع مين)؟»',
    topRoles: ['الاسم المجرور بحرف الجر', 'المضاف إليه', 'النعت التابع لمجرور'],
    miniExample: 'فِي المَدْرَسَةِ — كِتَابُ الطَّالِبِ',
  },
  {
    grammaticalCase: 'majzum',
    title: 'المجزومات (للمضارع فقط!)',
    originalSign: 'السُّكُون (ـْ)',
    secondarySigns: 'حذف حرف العلة (للمعتل الآخر: يَسْعَ، يَدْعُ، يَمْشِ) · حذف النون (للأفعال الخمسة)',
    egyptianQuestion: 'بص قبل الفعل المضارع: فيه «لَمْ» أو «لَا الناهية» أو «لام الأمر»؟ يبقى مجزوم فوراً!',
    topRoles: ['المضارع بعد لَمْ', 'المضارع بعد لَا الناهية', 'المضارع بعد لام الأمر', 'فعل وجواب الشرط'],
    miniExample: 'لَمْ يَذْهَبْ — لَا تَحْزَنْ — لِيُنْفِقْ',
  },
];
