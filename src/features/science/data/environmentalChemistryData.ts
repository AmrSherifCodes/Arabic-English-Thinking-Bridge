// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export interface EnvironmentalTopic {
  id: string;
  domain: 'water' | 'atmosphere' | 'soil' | 'buffers';
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  keyMetrics: Array<{ labelAr: string; labelEn: string; value: string }>;
  equations: string[];
  egRelevanceAr: string;
  egRelevanceEn: string;
  quickCheck: {
    questionAr: string;
    questionEn: string;
    optionsAr: string[];
    optionsEn: string[];
    correctIndex: number;
    explanationAr: string;
  };
}

export const ENVIRONMENTAL_TOPICS: readonly EnvironmentalTopic[] = [
  {
    id: 'env-water-chemistry',
    domain: 'water',
    titleAr: 'كيمياء المياه: DO و BOD و COD والإثراء الغذائي',
    titleEn: 'Water Chemistry: DO, BOD, COD & Eutrophication',
    summaryAr:
      'الأكسجين الذائب (DO) هو مؤشر حياة الأنهار. ارتفاع الحمل العضوي يرفع الطلب البيوكيميائي للأكسجين (BOD) والكيميائي (COD)، كما يؤدي تسرب الفوسفات والنترات إلى الإثراء الغذائي (Eutrophication) ونفوق الأسماك. أما العسر (Hardness) فيقيس Ca²⁺ و Mg²⁺ وتُزال العكارة بالتخثير (Coagulation) بالشب.',
    summaryEn:
      'Dissolved Oxygen (DO) sustains aquatic life. Organic pollution spikes BOD/COD, while excess N/P triggers eutrophication. Water hardness tracks Ca²⁺/Mg²⁺; alum coagulation destabilizes colloids.',
    keyMetrics: [
      { labelAr: 'أكسجين ذائب صحي (DO)', labelEn: 'Healthy DO', value: '6 – 9 mg/L' },
      { labelAr: 'نسبة BOD₅ / COD في الصرف', labelEn: 'Biodegradability', value: '> 0.5 قابل للتحلل' },
      { labelAr: 'العسر الكلي (CaCO₃)', labelEn: 'Hard Water', value: '> 180 mg/L' },
    ],
    equations: [
      'Al₂(SO₄)₃·18H₂O + 6HCO₃⁻ → 2Al(OH)₃↓ + 3SO₄²⁻ + 6CO₂ + 18H₂O',
      'CH₂O + O₂ —(Microbes)→ CO₂ + H₂O :: (مادة عضوية ← استنزاف DO)',
    ],
    egRelevanceAr: 'معالجة مياه الشرب على نهر النيل ومراقبة المصارف الزراعية في الدلتا وبحيرة مريوط.',
    egRelevanceEn: 'Nile potable water coagulation plants and Delta/Lake Mariout eutrophication monitoring.',
    quickCheck: {
      questionAr: 'ماذا يحدث للأكسجين الذائب (DO) عند ارتفاع قيمة BOD فجأة في مجرى مائي؟',
      questionEn: 'What happens to Dissolved Oxygen (DO) when BOD spikes?',
      optionsAr: [
        'ينخفض DO بشدة بسبب استهلاك البكتيريا له في أكسدة المادة العضوية',
        'يرتفع DO تلقائياً مع درجة الحرارة',
        'يتحول الماء إلى عسر دائم فقط',
      ],
      optionsEn: [
        'DO drops sharply as microbes consume O₂ oxidizing organic matter',
        'DO increases automatically with temperature',
        'Only permanent hardness rises',
      ],
      correctIndex: 0,
      explanationAr: 'ارتفاع BOD يعني زيادة الغذاء العضوي للبكتيريا الهوائية فتسحب الأكسجين الذائب بسرعة.',
    },
  },
  {
    id: 'env-atmosphere',
    domain: 'atmosphere',
    titleAr: 'كيمياء الغلاف الجوي: الأوزون والضباب الدخاني والمطر الحمضي',
    titleEn: 'Atmospheric Chemistry: Ozone, Smog & Acid Rain',
    summaryAr:
      'في الستراتوسفير يحمي الأوزون (O₃) الأرض من أشعة UV-B، بينما تدمره جذور الكلور من مركبات CFCs. في التروبوسفير تتفاعل أكاسيد النيتروجين NOₓ والمركبات العضوية المتطايرة تحت الشمس لتكوين الضباب الدخاني الكيميائي الضوئي. وتتحول SO₂ و NO₂ إلى أحماض كبريتيك ونيتريك مسببة المطر الحمضي (pH < 5.6).',
    summaryEn:
      'Stratospheric O₃ shields UV-B (depleted by Cl• radicals). Tropospheric NOₓ + VOCs + hν form photochemical smog, while SOₓ/NOₓ yield acid rain (pH < 5.6).',
    keyMetrics: [
      { labelAr: 'الرقم الهيدروجيني للمطر الطبيعي', labelEn: 'Clean Rain pH', value: '≈ 5.6 (CO₂)' },
      { labelAr: 'مطر حمضي', labelEn: 'Acid Rain', value: 'pH < 5.0' },
      { labelAr: 'أوزون الستراتوسفير', labelEn: 'Ozone Peak', value: '20–30 km' },
    ],
    equations: [
      'Cl• + O₃ → ClO• + O₂  |  ClO• + O → Cl• + O₂ :: (دورة استنزاف الأوزون)',
      'SO₂ + ½O₂ + H₂O → H₂SO₄  |  2NO₂ + H₂O → HNO₃ + HNO₂',
    ],
    egRelevanceAr: 'دراسة الضباب الدخاني في القاهرة الكبرى (السحابة السوداء) وآثار المطر الحمضي على الآثار الجيرية.',
    egRelevanceEn: 'Photochemical smog dynamics in Greater Cairo and limestone monument weathering.',
    quickCheck: {
      questionAr: 'لماذا يُعد المطر الطبيعي حمضياً قليلاً (pH ≈ 5.6) حتى بدون تلوث صناعي؟',
      questionEn: 'Why is unpolluted rainwater slightly acidic (pH ≈ 5.6)?',
      optionsAr: [
        'لذوبان غاز CO₂ الجوي مكوناً حمض الكربونيك الضعيف H₂CO₃',
        'لوجود غاز النيتروجين N₂ بكثرة',
        'بسبب طبقة الأوزون الستراتوسفيرية',
      ],
      optionsEn: [
        'Atmospheric CO₂ dissolves to form weak carbonic acid (H₂CO₃)',
        'Abundant N₂ gas ionizes rainwater',
        'Stratospheric ozone acidifies clouds',
      ],
      correctIndex: 0,
      explanationAr: 'ذوبان CO₂ في قطرات المطر يعطي حمض الكربونيك H₂CO₃ فيستقر الـ pH عند ~5.6.',
    },
  },
  {
    id: 'env-soil-metals',
    domain: 'soil',
    titleAr: 'كيمياء التربة ومصير المعادن الثقيلة',
    titleEn: 'Soil & Heavy Metal Fate (Speciation & Remediation)',
    summaryAr:
      'خطورة المعادن الثقيلة (Pb²⁺, Cd²⁺, Hg²⁺, Cr(VI)) لا تعتمد على التركيز الكلي فقط بل على صورتها الكيميائية (Speciation) وتوافرها الحيوي. في السلسلة الغذائية يحدث التراكم الحيوي والتضخم الحيوي (Biomagnification)، وتُعالج التربة بالاستخلاب (Chelation/EDTA) أو المعالجة النباتية (Phytoremediation).',
    summaryEn:
      'Heavy metal toxicity depends on chemical speciation and bioavailability, not just total mass. Chelators (EDTA) and phytoremediation mitigate bioaccumulation.',
    keyMetrics: [
      { labelAr: 'أخطر صور الكروم', labelEn: 'Toxic Chromium', value: 'Cr(VI) ≫ Cr(III)' },
      { labelAr: 'سعة التبادل الكاتيوني', labelEn: 'Soil CEC', value: 'cmol(+)/kg' },
      { labelAr: 'عامل الاستخلاب القياسي', labelEn: 'Hexadentate Ligand', value: 'EDTA⁴⁻' },
    ],
    equations: [
      'Cr₂O₇²⁻ + 6Fe²⁺ + 14H⁺ → 2Cr³⁺ + 6Fe³⁺ + 7H₂O :: (اختزال Cr(VI) السام إلى Cr(III) الأقل سمية)',
      'M²⁺ + H₂Y²⁻ (EDTA) → [MY]²⁻ + 2H⁺',
    ],
    egRelevanceAr: 'تقييم ترسب المعادن الثقيلة في التربة الزراعية والمناطق الصناعية بالإسكندرية وحلوان.',
    egRelevanceEn: 'Heavy metal speciation assessment in Alexandria coastal sediments and Nile Delta soils.',
    quickCheck: {
      questionAr: 'ما المقصود بـ Speciation في كيمياء المعادن الثقيلة البيئية؟',
      questionEn: 'What does "chemical speciation" determine for heavy metals?',
      optionsAr: [
        'الصورة الكيميائية وحالة الأكسدة للمعدن، وهي التي تحدد حركته وسمّيته',
        'لون الصخور الجيولوجية فقط',
        'الوزن الذري للعنصر في الجدول الدوري',
      ],
      optionsEn: [
        'Oxidation state and chemical form, governing mobility and toxicity',
        'Rock color only',
        'Atomic weight in the periodic table',
      ],
      correctIndex: 0,
      explanationAr: 'الكروم السداسي Cr(VI) متحرك ومسرطن، بينما الثلاثي Cr(III) قليل الذوبان وأقل سمية بمراحل.',
    },
  },
  {
    id: 'env-carbonate-buffer',
    domain: 'buffers',
    titleAr: 'الرقم الهيدروجيني ونظام الكربونات المنظم في البحار والأنهار',
    titleEn: 'pH & Natural Carbonate Buffer Systems',
    summaryAr:
      'تحافظ المحيطات والأنهار على استقرار الـ pH (نحو 7.8–8.2) عبر توازن الكربونات (CO₂ / H₂CO₃ / HCO₃⁻ / CO₃²⁻). أي زيادة في CO₂ تستهلك أيونات الكربونات مسببة تحمض المحيطات، ويُحسب توازن المحلول المنظم بمعادلة هندرسون-هاسلبالخ.',
    summaryEn:
      'Natural waters resist rapid pH swings via the carbonate equilibrium (H₂CO₃/HCO₃⁻/CO₃²⁻), modeled quantitatively by Henderson-Hasselbalch.',
    keyMetrics: [
      { labelAr: 'pKa₁ (H₂CO₃ / HCO₃⁻)', labelEn: 'pKa1', value: '6.35' },
      { labelAr: 'pKa₂ (HCO₃⁻ / CO₃²⁻)', labelEn: 'pKa2', value: '10.33' },
      { labelAr: 'نطاق pH مياه البحر', labelEn: 'Seawater pH', value: '8.0 – 8.2' },
    ],
    equations: [
      'CO₂(aq) + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ ⇌ 2H⁺ + CO₃²⁻',
      'pH = pKa + log₁₀([A⁻] / [HA])',
    ],
    egRelevanceAr: 'حماية الشعاب المرجانية بالبحر الأحمر ومعايرة القلوية الكلية لمياه الشرب.',
    egRelevanceEn: 'Red Sea coral calcification resilience and municipal water alkalinity titration.',
    quickCheck: {
      questionAr: 'عندما يتساوى تركيز الحمض الضعيف [HA] مع قاعدته المرافقة [A⁻]، فإن قيمة pH تساوي:',
      questionEn: 'When [HA] equals [A⁻] in a buffer, what equals pH?',
      optionsAr: [
        'pKa مباشرة (لأن log(1) = 0)',
        '7.0 دائماً في كل المحاليل',
        '14 − pKa',
      ],
      optionsEn: [
        'pKa directly (since log(1) = 0)',
        'Always 7.0',
        '14 - pKa',
      ],
      correctIndex: 0,
      explanationAr: 'من معادلة هندرسون-هاسلبالخ: عند تساوي التركيزين يكون log(1)=0، إذن pH = pKa.',
    },
  },
];
