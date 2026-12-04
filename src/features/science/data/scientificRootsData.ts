// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export interface ScientificRootEntry {
  id: string;
  root: string;
  origin: 'Greek' | 'Latin' | 'Greek / Latin' | 'Latin / Greek';
  meaningAr: string;
  meaningEn: string;
  exampleTerm: string;
  breakdownParts: Array<{ part: string; meaningAr: string }>;
  chemistryNoteAr: string;
  chemistryNoteEn: string;
}

export const SCIENTIFIC_ROOTS: readonly ScientificRootEntry[] = [
  {
    id: 'root-hydro',
    root: 'hydro-',
    origin: 'Greek',
    meaningAr: 'ماء / هيدروجين',
    meaningEn: 'water / hydrogen',
    exampleTerm: 'hydrolysis',
    breakdownParts: [
      { part: 'hydro-', meaningAr: 'ماء' },
      { part: '-lysis', meaningAr: 'تفكيك / كسر' },
    ],
    chemistryNoteAr: 'التحلل المائي: كسر رابطة كيميائية بإضافة جزيء ماء.',
    chemistryNoteEn: 'Cleavage of a chemical bond by the addition of water.',
  },
  {
    id: 'root-lysis',
    root: '-lysis',
    origin: 'Greek',
    meaningAr: 'انشطار / تفكك / تحليل',
    meaningEn: 'splitting / decomposition',
    exampleTerm: 'electrolysis',
    breakdownParts: [
      { part: 'electro-', meaningAr: 'كهرباء' },
      { part: '-lysis', meaningAr: 'تفكيك' },
    ],
    chemistryNoteAr: 'التحليل الكهربائي أو الضوئي (photolysis) أو الحراري (pyrolysis).',
    chemistryNoteEn: 'Seen in electrolysis, photolysis, and pyrolysis.',
  },
  {
    id: 'root-iso',
    root: 'iso-',
    origin: 'Greek',
    meaningAr: 'متساوٍ / متماثل',
    meaningEn: 'equal / identical',
    exampleTerm: 'isomer',
    breakdownParts: [
      { part: 'iso-', meaningAr: 'متساوٍ' },
      { part: '-mer', meaningAr: 'جزء / وحدة' },
    ],
    chemistryNoteAr: 'المتشكلات (Isomers): نفس الصيغة الجزيئية مع اختلاف الترتيب البنائي أو الفراغي.',
    chemistryNoteEn: 'Same molecular formula, different connectivity or 3D arrangement.',
  },
  {
    id: 'root-omp',
    root: 'ortho- / meta- / para-',
    origin: 'Greek',
    meaningAr: 'مواضع الاستبدال على حلقة البنزين (١،٢ / ١،٣ / ١،٤)',
    meaningEn: '1,2 / 1,3 / 1,4 benzene ring positions',
    exampleTerm: 'para-dichlorobenzene',
    breakdownParts: [
      { part: 'ortho (1,2)', meaningAr: 'متجاوران' },
      { part: 'meta (1,3)', meaningAr: 'بينهما كربونة' },
      { part: 'para (1,4)', meaningAr: 'متقابلان' },
    ],
    chemistryNoteAr: 'تحدد اتجاه الهجوم في تفاعلات الاستبدال الإلكتروفيلي على البنزين.',
    chemistryNoteEn: 'Defines substituent orientation on disubstituted arenes.',
  },
  {
    id: 'root-photochem',
    root: 'photo-',
    origin: 'Greek',
    meaningAr: 'ضوء / فوتون (hν)',
    meaningEn: 'light / photon',
    exampleTerm: 'photochemical smog',
    breakdownParts: [
      { part: 'photo-', meaningAr: 'ضوء' },
      { part: 'chem-', meaningAr: 'تفاعل كيميائي' },
    ],
    chemistryNoteAr: 'تفاعلات تتحفز بطاقة الضوء UV مثل تكون الأوزون السطحي أو هلجنة الألكانات.',
    chemistryNoteEn: 'Reactions initiated by photon absorption (e.g., smog, Cl₂ radical initiation).',
  },
  {
    id: 'root-eutroph',
    root: 'eu- / troph-',
    origin: 'Greek',
    meaningAr: 'تغذية مفرطة (جيد + غذاء)',
    meaningEn: 'well-nourished / over-enriched',
    exampleTerm: 'eutrophication',
    breakdownParts: [
      { part: 'eu-', meaningAr: 'زائد / جيد' },
      { part: 'troph-', meaningAr: 'تغذية' },
    ],
    chemistryNoteAr: 'الإثراء الغذائي للطحالب بسبب الفوسفات والنترات مما يستنزف الأكسجين الذائب.',
    chemistryNoteEn: 'Algal blooms triggered by excess N/P causing hypoxia.',
  },
  {
    id: 'root-chelat',
    root: 'chelat-',
    origin: 'Greek',
    meaningAr: 'مخلب السلطعون (ارتباط متعدد السنون)',
    meaningEn: 'crab claw (multidentate binding)',
    exampleTerm: 'chelation',
    breakdownParts: [
      { part: 'chele', meaningAr: 'مخلب' },
      { part: '-ation', meaningAr: 'عملية' },
    ],
    chemistryNoteAr: 'يمسك عامل الاستخلاب (مثل EDTA) أيون المعدن الثقيل من عدة جهات فيحلّقه ويمنع ترسبه.',
    chemistryNoteEn: 'Multidentate ligands grip metal ions tightly like a claw.',
  },
  {
    id: 'root-stoichio',
    root: 'stoichio-',
    origin: 'Greek',
    meaningAr: 'عناصر القياس / النسب الوزنية',
    meaningEn: 'element / proportion',
    exampleTerm: 'stoichiometry',
    breakdownParts: [
      { part: 'stoichio-', meaningAr: 'عنصر / نسبة' },
      { part: '-metry', meaningAr: 'قياس' },
    ],
    chemistryNoteAr: 'حساب كميات المتفاعلات والنواتج بالمولات في المعادلة الموزونة.',
    chemistryNoteEn: 'Quantitative mole-to-mole relationships in balanced equations.',
  },
  {
    id: 'root-nucleo-electro',
    root: 'nucleo- / -phile',
    origin: 'Latin / Greek',
    meaningAr: 'مُحب للنواة (مانح إلكترونات)',
    meaningEn: 'nucleus-loving (electron donor)',
    exampleTerm: 'nucleophile',
    breakdownParts: [
      { part: 'nucleo-', meaningAr: 'نواة موجبة' },
      { part: '-phile', meaningAr: 'مُحب لـ' },
    ],
    chemistryNoteAr: 'النيوكليوفيل يهاجم الشحنة الموجبة (مثل OH⁻)، والإلكتروفيل (-phile للإلكترون) يبحث عن الإلكترونات.',
    chemistryNoteEn: 'Nucleophiles donate electron pairs; electrophiles accept them.',
  },
  {
    id: 'root-ampho',
    root: 'ampho- / amphi-',
    origin: 'Greek',
    meaningAr: 'كلا الجانبين / مزدوج السلوك',
    meaningEn: 'both / dual behavior',
    exampleTerm: 'amphoteric',
    breakdownParts: [
      { part: 'ampho-', meaningAr: 'مزدوج' },
      { part: '-teric', meaningAr: 'صفة سلوكية' },
    ],
    chemistryNoteAr: 'المواد الأمفوتيرية (كالماء والـ HCO₃⁻ والأحماض الأمينية) تتفاعل كحمض أو كقاعدة.',
    chemistryNoteEn: 'Can act as either an acid or a base (H₂O, HCO₃⁻, amino acids).',
  },
  {
    id: 'root-stereo',
    root: 'stereo-',
    origin: 'Greek',
    meaningAr: 'ثلاثي الأبعاد / فراغي',
    meaningEn: 'solid / three-dimensional',
    exampleTerm: 'stereochemistry',
    breakdownParts: [
      { part: 'stereo-', meaningAr: 'فراغي 3D' },
      { part: 'chemistry', meaningAr: 'كيمياء' },
    ],
    chemistryNoteAr: 'دراسة التوزيع المكاني للذرات (R/S و cis/trans) وأثره على النشاط الدوائي.',
    chemistryNoteEn: 'Spatial 3D arrangement of atoms (enantiomers, diastereomers).',
  },
  {
    id: 'root-chromato',
    root: 'chromato-',
    origin: 'Greek',
    meaningAr: 'لون / فصل الأطياف',
    meaningEn: 'color / pigment',
    exampleTerm: 'chromatography',
    breakdownParts: [
      { part: 'chromato-', meaningAr: 'لون' },
      { part: '-graphy', meaningAr: 'رسم / تسجيل' },
    ],
    chemistryNoteAr: 'فصل مكونات الخليط بين طور ثابت وطور متحرك (TLC, HPLC, GC).',
    chemistryNoteEn: 'Separation of mixtures across stationary and mobile phases.',
  },
  {
    id: 'root-remed',
    root: 'phyto- / bio- / remedi-',
    origin: 'Greek / Latin',
    meaningAr: 'معالجة وإصلاح بيئي بالنبات أو الميكروبات',
    meaningEn: 'plant/biological healing/restoration',
    exampleTerm: 'phytoremediation',
    breakdownParts: [
      { part: 'phyto-', meaningAr: 'نبات' },
      { part: 'remedi-', meaningAr: 'إصلاح/علاج' },
    ],
    chemistryNoteAr: 'استخدام نباتات مجمّعة لسحب المعادن الثقيلة أو تفكيك الملوثات من التربة والمياه.',
    chemistryNoteEn: 'Using plants to extract or detoxify soil and water contaminants.',
  },
  {
    id: 'root-spectr',
    root: 'spectro- / -metry',
    origin: 'Latin / Greek',
    meaningAr: 'قياس امتصاص الطيف الضوئي',
    meaningEn: 'spectrum measurement',
    exampleTerm: 'spectrophotometry',
    breakdownParts: [
      { part: 'spectro-', meaningAr: 'طيف' },
      { part: 'photo-', meaningAr: 'ضوء' },
      { part: '-metry', meaningAr: 'قياس' },
    ],
    chemistryNoteAr: 'أساس قانون بير-لامبرت لقياس التركيز من شدة امتصاص الضوء.',
    chemistryNoteEn: 'Quantifying concentration via light absorbance (Beer-Lambert).',
  },
];
