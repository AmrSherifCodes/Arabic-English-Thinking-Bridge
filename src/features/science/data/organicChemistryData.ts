// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type OrganicFamilyId =
  | 'alkanes'
  | 'alkenes'
  | 'alkynes'
  | 'aromatics'
  | 'alkyl-halides'
  | 'alcohols'
  | 'phenols'
  | 'ethers'
  | 'aldehydes'
  | 'ketones'
  | 'carboxylic-acids'
  | 'esters'
  | 'amines'
  | 'amides';

export interface OrganicReactionStep {
  titleAr: string;
  titleEn: string;
  equation: string;
  mechanismAr: string;
  mechanismEn: string;
}

export interface OrganicFamilyDef {
  id: OrganicFamilyId;
  nameAr: string;
  nameEn: string;
  generalFormula: string;
  functionalGroup: string;
  hybridization: string;
  polarityAr: string;
  polarityEn: string;
  iupacExample: string;
  iupacDecoder: {
    prefix: string;
    parent: string;
    suffix: string;
    noteAr: string;
    noteEn: string;
  };
  reactions: OrganicReactionStep[];
  labRelevanceAr: string;
  labRelevanceEn: string;
}

export const ORGANIC_FAMILIES: readonly OrganicFamilyDef[] = [
  {
    id: 'alkanes',
    nameAr: 'الألكانات (مشبعة)',
    nameEn: 'Alkanes',
    generalFormula: 'CnH2n+2',
    functionalGroup: 'C–C (σ single bond)',
    hybridization: 'sp³ (109.5°)',
    polarityAr: 'غير قطبي — قوى فاندرفالز فقط',
    polarityEn: 'Nonpolar — London dispersion forces only',
    iupacExample: '2-methylpropane',
    iupacDecoder: {
      prefix: '2-methyl (تفرع على كربون ٢)',
      parent: 'prop (٣ ذرات كربون)',
      suffix: '-ane (روابط أحادية مشبعة)',
      noteAr: 'اختر أطول سلسلة مستمرة ورقّم من الطرف الأقرب للتفرع.',
      noteEn: 'Number from the end nearest the first substituent.',
    },
    reactions: [
      {
        titleAr: 'الهلجنة بالجذور الحرة (Free-Radical Halogenation)',
        titleEn: 'Free-Radical Substitution',
        equation: 'CH₄ + Cl₂ —(hν)→ CH₃Cl + HCl',
        mechanismAr: 'بدء (Initiation بالضوء UV) ← انتشار (Propagation) ← إنهاء (Termination).',
        mechanismEn: 'UV cleaves Cl₂ homolytically, initiating chain propagation.',
      },
      {
        titleAr: 'الاحتراق التام',
        titleEn: 'Complete Combustion',
        equation: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O + ΔH',
        mechanismAr: 'أكسدة كاملة تعطي ثاني أكسيد الكربون وبخار الماء.',
        mechanismEn: 'Exothermic oxidation yielding CO₂ and H₂O.',
      },
    ],
    labRelevanceAr: 'المذيبات غير القطبية في الاستخلاص (Hexane) والوقود القياسي.',
    labRelevanceEn: 'Nonpolar chromatography/extraction solvents (hexane) and fuels.',
  },
  {
    id: 'alkenes',
    nameAr: 'الألكينات (رابطة مزدوجة)',
    nameEn: 'Alkenes',
    generalFormula: 'CnH2n',
    functionalGroup: 'C=C (σ + π)',
    hybridization: 'sp² (120°, مسطّح)',
    polarityAr: 'ضعيف القطبية / غير قطبي — سحابة π غنية بالإلكترونات',
    polarityEn: 'Nonpolar/weakly polar — electron-rich π cloud',
    iupacExample: 'but-2-ene',
    iupacDecoder: {
      prefix: '—',
      parent: 'but (٤ ذرات كربون)',
      suffix: '-2-ene (رابطة مزدوجة عند كربون ٢)',
      noteAr: 'رقّم السلسلة لإعطاء الرابطة المزدوجة أقل رقم ممكن.',
      noteEn: 'Assign the lowest possible locant to the C=C double bond.',
    },
    reactions: [
      {
        titleAr: 'إضافة ماركونيكوف (Electrophilic Addition)',
        titleEn: 'Markovnikov Electrophilic Addition',
        equation: 'CH₃-CH=CH₂ + HBr → CH₃-CH(Br)-CH₃',
        mechanismAr: 'الهيدروجين يضاف للكربون الأكثر هيدروجيناً لتكوين الكاتيون الكربوني الأكثر ثباتاً.',
        mechanismEn: 'Protonation forms the more stable secondary/tertiary carbocation intermediate.',
      },
      {
        titleAr: 'اختبار ماء البروم',
        titleEn: 'Bromine Water Test',
        equation: 'R-CH=CH₂ + Br₂ (orange) → R-CH(Br)-CH₂Br (colorless)',
        mechanismAr: 'زوال اللون البرتقالي لماء البروم دليل فوري على عدم التشبع.',
        mechanismEn: 'Anti-addition decolorizes orange Br₂/CCl₄ immediately.',
      },
    ],
    labRelevanceAr: 'صناعة البوليمرات (البولي إيثيلين) واختبار عدم التشبع في المعمل.',
    labRelevanceEn: 'Polymer synthesis (polyethylene) and qualitative unsaturation test.',
  },
  {
    id: 'alkynes',
    nameAr: 'الألكاينات (رابطة ثلاثية)',
    nameEn: 'Alkynes',
    generalFormula: 'CnH2n-2',
    functionalGroup: 'C≡C (σ + 2π)',
    hybridization: 'sp (180°, خطي)',
    polarityAr: 'غير قطبي — هيدروجين الألكاين الطرفي حمضي نسبياً (pKa ≈ 25)',
    polarityEn: 'Nonpolar — terminal sp C–H is weakly acidic (pKa ≈ 25)',
    iupacExample: 'pent-1-yne',
    iupacDecoder: {
      prefix: '—',
      parent: 'pent (٥ ذرات كربون)',
      suffix: '-1-yne (رابطة ثلاثية طرفية)',
      noteAr: 'التهجين sp يجعل نسبة s = 50% مما يثبت الشحنة السالبة في الألكاين الطرفي.',
      noteEn: '50% s-character stabilizes the acetylide carbanion.',
    },
    reactions: [
      {
        titleAr: 'الهدرجة الجزئية (محفز لندلار)',
        titleEn: 'Partial Hydrogenation (Lindlar Catalyst)',
        equation: 'R-C≡C-R + H₂ —(Pd/BaSO₄)→ cis-R-CH=CH-R',
        mechanismAr: 'توقف الاختزال عند الألكين (cis) بتثبيط المحفز.',
        mechanismEn: 'Poisoned Pd catalyst stops cleanly at the cis-alkene.',
      },
    ],
    labRelevanceAr: 'بناء سلاسل الكربون الطويلة عبر ألكلة أيون الأسيتيليد.',
    labRelevanceEn: 'Carbon-carbon bond extension via acetylide alkylation.',
  },
  {
    id: 'aromatics',
    nameAr: 'المركبات الأروماتية (البنزين)',
    nameEn: 'Aromatics (Arenes)',
    generalFormula: 'C6H5-R',
    functionalGroup: 'حلقة بنزين مترافقة (6π e⁻)',
    hybridization: 'sp² (رنين حلقي ثابت)',
    polarityAr: 'غير قطبي — ثبات رنيني عالٍ وفق قاعدة هوكل (4n+2)',
    polarityEn: 'Nonpolar — Huckel (4n+2) π resonance stabilization',
    iupacExample: '1-bromo-4-nitrobenzene',
    iupacDecoder: {
      prefix: '1-bromo-4-nitro (موضع para)',
      parent: 'benz (حلقة بنزين سداسية)',
      suffix: '-ene',
      noteAr: 'المجموعات المنشّطة توجه ortho/para، والمثبطة توجه meta (ما عدا الهالوجينات).',
      noteEn: 'Activating groups direct ortho/para; deactivating groups usually direct meta.',
    },
    reactions: [
      {
        titleAr: 'الاستبدال الإلكتروفيلي الأروماتي (EAS)',
        titleEn: 'Electrophilic Aromatic Substitution (Nitration)',
        equation: 'C₆H₆ + HNO₃ —(H₂SO₄)→ C₆H₅NO₂ + H₂O',
        mechanismAr: 'توليد أيون النيترونيوم NO₂⁺ ← تكوين معقد سيغما ← استعادة الأروماتية بنزع بروتون.',
        mechanismEn: 'Generates NO₂⁺ electrophile, forms arenium ion, then restores aromaticity.',
      },
    ],
    labRelevanceAr: 'تحضير الأدوية والأصباغ والمؤشرات الحامضية والقاعدية.',
    labRelevanceEn: 'Precursor to pharmaceuticals, dyes, and pH indicators.',
  },
  {
    id: 'alkyl-halides',
    nameAr: 'هاليدات الألكيل',
    nameEn: 'Alkyl Halides',
    generalFormula: 'R–X (F, Cl, Br, I)',
    functionalGroup: '–X (قطبية Cδ⁺–Xδ⁻)',
    hybridization: 'sp³',
    polarityAr: 'قطبي معتدل — لا يكوّن روابط هيدروجينية مع الماء',
    polarityEn: 'Moderately polar — no H-bonding with water',
    iupacExample: '2-bromobutane',
    iupacDecoder: {
      prefix: '2-bromo (ذرة بروم على كربون ٢)',
      parent: 'but (٤ ذرات كربون)',
      suffix: '-ane',
      noteAr: 'اليوديد (I⁻) أفضل مجموعة مغادرة ثم Br⁻ ثم Cl⁻.',
      noteEn: 'Leaving group ability: I⁻ > Br⁻ > Cl⁻ >> F⁻.',
    },
    reactions: [
      {
        titleAr: 'مقارنة SN2 مقابل SN1',
        titleEn: 'SN2 vs SN1 Nucleophilic Substitution',
        equation: 'R-Br + OH⁻ → R-OH + Br⁻',
        mechanismAr: 'SN2: خطوة واحدة، هجوم خلفي، انقلاب التوزيع الفراغي (يفضل 1° ومذيب قطبي غير مانح للبروتون). SN1: خطوتين عبر كاتيون كربوني (يفضل 3°).',
        mechanismEn: 'SN2: concerted backside attack (1°/methyl). SN1: two-step via carbocation (3°).',
      },
      {
        titleAr: 'انتزاع E2 مقابل E1',
        titleEn: 'E2 vs E1 Elimination',
        equation: 'R-CH₂-CH₂Br + RO⁻ → R-CH=CH₂ + ROH + Br⁻',
        mechanismAr: 'القاعدة القوية مع الحرارة تعطي ألكين ألكثر استبدالاً (قاعدة زايتسيف).',
        mechanismEn: 'Strong base + heat favors concerted Zaitsev alkene formation.',
      },
    ],
    labRelevanceAr: 'تحضير كواشف جرينيارد (R-MgX) وتفاعلات التحويل الوظيفي.',
    labRelevanceEn: 'Synthesis of Grignard reagents (RMgX) and functional group interconversions.',
  },
  {
    id: 'alcohols',
    nameAr: 'الكحولات',
    nameEn: 'Alcohols',
    generalFormula: 'R–OH',
    functionalGroup: '–OH (هيدروكسيل)',
    hybridization: 'sp³ على الكربون والأكسجين',
    polarityAr: 'قطبي جداً — يكوّن روابط هيدروجينية قوية (ذوبان عالٍ للصغيرة)',
    polarityEn: 'Strongly polar — hydrogen bond donor & acceptor',
    iupacExample: 'propan-2-ol',
    iupacDecoder: {
      prefix: '—',
      parent: 'propan (٣ كربون)',
      suffix: '-2-ol (مجموعة OH على كربون ٢)',
      noteAr: 'الكحول الأولي يتأكسد لألدهيد ثم حمض، والثانوي لكيتون، والثالثي يقاوم الأكسدة.',
      noteEn: '1° -> aldehyde/acid; 2° -> ketone; 3° resists mild oxidation.',
    },
    reactions: [
      {
        titleAr: 'أكسدة الكحولات (PCC أو K₂Cr₂O₇)',
        titleEn: 'Oxidation of Alcohols',
        equation: 'R-CH₂OH + [O] —(PCC)→ R-CHO',
        mechanismAr: 'PCC يوقف الأكسدة عند الألدهيد، بينما KMnO₄/K₂Cr₂O₇ يكمل للحمض الكربوكسيلي.',
        mechanismEn: 'PCC halts at aldehyde; aqueous Cr(VI) oxidizes to carboxylic acid.',
      },
    ],
    labRelevanceAr: 'التعقيم، المذيبات القطبية، والمعايرة والأسترة.',
    labRelevanceEn: 'Disinfectants, polar protic solvents, and esterification.',
  },
  {
    id: 'phenols',
    nameAr: 'الفينولات',
    nameEn: 'Phenols',
    generalFormula: 'Ar–OH',
    functionalGroup: '–OH مرتبطة مباشرة بحلقة بنزين',
    hybridization: 'sp² على الحلقة',
    polarityAr: 'قطبي وحمضي (pKa ≈ 10) بسبب ثبات أيون الفينوكسيد بالرنين',
    polarityEn: 'Polar & acidic (pKa ≈ 10) via phenoxide resonance stabilization',
    iupacExample: '4-methylphenol',
    iupacDecoder: {
      prefix: '4-methyl',
      parent: 'phen (بنزين)',
      suffix: '-ol',
      noteAr: 'يتفاعل الفينول مع NaOH ليكون ملحاً ذائباً في الماء بخلاف الكحول العادي.',
      noteEn: 'Dissolves in NaOH (unlike alcohols) but not in weak NaHCO₃.',
    },
    reactions: [
      {
        titleAr: 'اختبار كلوريد الحديديك',
        titleEn: 'Ferric Chloride Color Test',
        equation: '6 ArOH + FeCl₃ → [Fe(OAr)₆]³⁻ (بنفسجي/أزرق)',
        mechanismAr: 'تكوّن معقد ملون مع أيون Fe³⁺ يميز الفينول عن الكحول.',
        mechanismEn: 'Forms a violet coordination complex diagnostic of phenols.',
      },
    ],
    labRelevanceAr: 'تحضير الأسبرين (حمض الساليسيليك) ومضادات الأكسدة.',
    labRelevanceEn: 'Salicylic acid / aspirin synthesis and industrial antioxidants.',
  },
  {
    id: 'ethers',
    nameAr: 'الإيثرات',
    nameEn: 'Ethers',
    generalFormula: 'R–O–R′',
    functionalGroup: '–O– بين مجموعتي ألكيل',
    hybridization: 'sp³ (~110°)',
    polarityAr: 'قطبي خفيف — مستقبل فقط للروابط الهيدروجينية (غليان منخفض)',
    polarityEn: 'Slightly polar — H-bond acceptor only (low boiling point)',
    iupacExample: 'ethoxyethane',
    iupacDecoder: {
      prefix: 'ethoxy- (مجموعة ألكوكسي الأصغر)',
      parent: 'eth (السلسلة الأطول)',
      suffix: '-ane',
      noteAr: 'مستقرة كيميائياً تجاه القواعد والعوامل المختزلة.',
      noteEn: 'Chemically inert toward bases and nucleophiles.',
    },
    reactions: [
      {
        titleAr: 'تخليق ويليامسون للإيثرات',
        titleEn: 'Williamson Ether Synthesis (SN2)',
        equation: 'R-O⁻Na⁺ + R′-Br → R-O-R′ + NaBr',
        mechanismAr: 'تفاعل SN2 بين أيون الألكوكسيد وهاليد ألكيل أولي.',
        mechanismEn: 'SN2 attack of alkoxide onto primary alkyl halide.',
      },
    ],
    labRelevanceAr: 'المذيب الرئيسي لتفاعلات جرينيارد (THF و Diethyl ether).',
    labRelevanceEn: 'Essential aprotic solvents (THF, diethyl ether) for organometallics.',
  },
  {
    id: 'aldehydes',
    nameAr: 'الألدهيدات',
    nameEn: 'Aldehydes',
    generalFormula: 'R–CHO',
    functionalGroup: '–CH=O (كربونيل طرفية)',
    hybridization: 'sp² (C=O)',
    polarityAr: 'قطبي — ذو رائحة مميزة ولا يكوّن روابط هيدروجينية بين جزيئاته',
    polarityEn: 'Polar — dipole-dipole interactions; readily oxidized',
    iupacExample: 'propanal',
    iupacDecoder: {
      prefix: '—',
      parent: 'propan (٣ كربون)',
      suffix: '-al (تنتهي المجموعة دائماً عند كربون ١)',
      noteAr: 'لا نحتاج لترقيم مجموعة الألدهيد لأنها طرفية دائماً.',
      noteEn: 'Terminal CHO is automatically C-1.',
    },
    reactions: [
      {
        titleAr: 'اختبار مرآة الفضة (تولنز)',
        titleEn: 'Tollens’ Silver Mirror Test',
        equation: 'R-CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R-COO⁻ + 2Ag↓ + 4NH₃ + 2H₂O',
        mechanismAr: 'يختزل الألدهيد أيونات الفضة لمعدن فضة لامع، مما يميزه عن الكيتون.',
        mechanismEn: 'Aldehydes reduce Ag⁺ to metallic silver mirror; ketones do not.',
      },
    ],
    labRelevanceAr: 'الكشف النوعي في معامل العضوية وحفظ العينات البيولوجية (الفورمالين).',
    labRelevanceEn: 'Tollens/Fehling qualitative identification and biochemical crosslinkers.',
  },
  {
    id: 'ketones',
    nameAr: 'الكيتونات',
    nameEn: 'Ketones',
    generalFormula: 'R–CO–R′',
    functionalGroup: 'C=O وسطية',
    hybridization: 'sp² (C=O)',
    polarityAr: 'قطبي — يذوب الصغير منه في الماء مثل الأسيتون',
    polarityEn: 'Polar — good aprotic solvent (e.g., acetone)',
    iupacExample: 'propan-2-one',
    iupacDecoder: {
      prefix: '—',
      parent: 'propan (٣ كربون)',
      suffix: '-2-one (مجموعة كيتون)',
      noteAr: 'رقم السلسلة من الطرف الأقرب لمجموعة C=O.',
      noteEn: 'Give the carbonyl carbon the lowest locant.',
    },
    reactions: [
      {
        titleAr: 'الإضافة النيوكليوفيلية بالاختزال',
        titleEn: 'Reduction to 2° Alcohol',
        equation: 'R₂C=O + NaBH₄ / H₂O → R₂CH-OH',
        mechanismAr: 'هجوم أيون الهيدريد H⁻ على كربون الكربونيل لتكوين كحول ثانوي.',
        mechanismEn: 'Hydride nucleophile adds to electrophilic carbonyl carbon.',
      },
    ],
    labRelevanceAr: 'الأسيتون لتجفيف الزجاجيات المعملية واستخلاص المركبات القطبية.',
    labRelevanceEn: 'Acetone glassware rinsing and polar aprotic extractions.',
  },
  {
    id: 'carboxylic-acids',
    nameAr: 'الأحماض الكربوكسيلية',
    nameEn: 'Carboxylic Acids',
    generalFormula: 'R–COOH',
    functionalGroup: '–COOH (كربوكسيل)',
    hybridization: 'sp²',
    polarityAr: 'قطبي للغاية — ثنائيات هيدروجينية (Dimers) وغليان مرتفع (pKa ≈ 4–5)',
    polarityEn: 'Highly polar — forms H-bonded dimers; weak organic acids (pKa ≈ 4–5)',
    iupacExample: 'ethanoic acid',
    iupacDecoder: {
      prefix: '—',
      parent: 'ethan (٢ كربون)',
      suffix: '-oic acid',
      noteAr: 'تأين الحمض يثبت بالرنين المتكافئ على ذرتي الأكسجين في الكربوكسيلات.',
      noteEn: 'Equivalent resonance on RCOO⁻ explains acidity.',
    },
    reactions: [
      {
        titleAr: 'فوران بيكربونات الصوديوم',
        titleEn: 'Bicarbonate Effervescence Test',
        equation: 'R-COOH + NaHCO₃ → R-COONa + H₂O + CO₂↑',
        mechanismAr: 'تصاعد غاز CO₂ يميز الحمض الكربوكسيلي عن الفينول والكحول.',
        mechanismEn: 'CO₂ gas evolution distinguishes RCOOH from phenols.',
      },
    ],
    labRelevanceAr: 'محاليل الأسيتات المنظمة (Buffers) ومعايرة الأحماض الضعيفة.',
    labRelevanceEn: 'Acetate buffer systems and acid-base titrations.',
  },
  {
    id: 'esters',
    nameAr: 'الإسترات',
    nameEn: 'Esters',
    generalFormula: 'R–COO–R′',
    functionalGroup: '–COO–',
    hybridization: 'sp² (C=O)',
    polarityAr: 'قطبي معتدل — روائح فاكهية مميزة',
    polarityEn: 'Moderately polar — characteristic fruity aromas',
    iupacExample: 'ethyl ethanoate',
    iupacDecoder: {
      prefix: 'ethyl (الشق الآتي من الكحول)',
      parent: 'ethan (الشق الآتي من الحمض)',
      suffix: '-oate',
      noteAr: 'دائماً نسمي شق الكحول (alkyl) أولاً ثم شق الحمض (-oate).',
      noteEn: 'Name the alcohol-derived alkyl group first, then carboxylate.',
    },
    reactions: [
      {
        titleAr: 'أسترة فيشر والتصبن (Saponification)',
        titleEn: 'Fischer Esterification & Base Hydrolysis',
        equation: 'R-COOH + R′OH ⇌(H⁺) R-COOR′ + H₂O',
        mechanismAr: 'استبدال نيوكليوفيلي على مجموعة الأسيل (Nucleophilic Acyl Substitution).',
        mechanismEn: 'Acid-catalyzed acyl substitution (reversible) vs irreversible NaOH saponification.',
      },
    ],
    labRelevanceAr: 'مذيب Ethyl acetate في كروماتوغرافيا الطبقة الرقيقة (TLC) والدهون.',
    labRelevanceEn: 'Ethyl acetate for TLC mobile phases and lipid chemistry.',
  },
  {
    id: 'amines',
    nameAr: 'الأمينات',
    nameEn: 'Amines',
    generalFormula: 'R–NH₂ / R₂NH / R₃N',
    functionalGroup: '–NH₂ (زوج إلكترونات حر على N)',
    hybridization: 'sp³ (هرمي ثلاثي)',
    polarityAr: 'قطبي وقاعدي (pKb ≈ 3–4 للأليفاتية)',
    polarityEn: 'Polar & basic — lone pair accepts protons readily',
    iupacExample: 'propan-1-amine',
    iupacDecoder: {
      prefix: '—',
      parent: 'propan',
      suffix: '-1-amine',
      noteAr: 'الأمينات الأليفاتية أقوى قاعدية من الأمونيا والأنيلين (بسبب الرنين في الأنيلين).',
      noteEn: 'Aliphatic amines are stronger bases than aniline (resonance delocalizes N lone pair).',
    },
    reactions: [
      {
        titleAr: 'تكوين ملح الأمونيوم الذائب',
        titleEn: 'Acid-Base Salt Formation',
        equation: 'R-NH₂ + HCl → R-NH₃⁺Cl⁻',
        mechanismAr: 'تذوب الأمينات في الأحماض المعدنية المخففة بتكوين أملاح أمونيوم أيونية.',
        mechanismEn: 'Protonation converts water-insoluble amines into soluble ammonium salts.',
      },
    ],
    labRelevanceAr: 'الأحماض الأمينية والقلويات الطبيعية واستخلاص الفصل الحمضي-القاعدي.',
    labRelevanceEn: 'Amino acids, alkaloids, and acid-base extraction separations.',
  },
  {
    id: 'amides',
    nameAr: 'الأميدات (الرابطة الببتيدية)',
    nameEn: 'Amides',
    generalFormula: 'R–CONH₂',
    functionalGroup: '–C(=O)–NH–',
    hybridization: 'sp² (رنين جزئي C=N)',
    polarityAr: 'قطبي جداً — متعادل (غير قاعدي) بسبب رنين زوج النيتروجين مع الكربونيل',
    polarityEn: 'Very polar — non-basic due to amide resonance stabilization',
    iupacExample: 'ethanamide',
    iupacDecoder: {
      prefix: 'N-methyl (لو فيه تفرع على النيتروجين)',
      parent: 'ethan',
      suffix: '-amide',
      noteAr: 'أقل مشتقات الأحماض نشاطاً وأكثرها ثباتاً (تشكل العمود الفقري للبروتينات).',
      noteEn: 'Most resonance-stabilized acyl derivative; forms peptide bonds.',
    },
    reactions: [
      {
        titleAr: 'التحلل المائي القاعدي للأميد',
        titleEn: 'Amide Hydrolysis',
        equation: 'R-CONH₂ + NaOH + H₂O —(Δ)→ R-COONa + NH₃↑',
        mechanismAr: 'يحتاج تسخيناً شديداً لكسر ثبات الرابطة الببتيدية.',
        mechanismEn: 'Requires vigorous heating to cleave the stabilized amide bond.',
      },
    ],
    labRelevanceAr: 'البروتينات، النايلون، ومذيب DMF في التخليق العضوي.',
    labRelevanceEn: 'Peptide bonds in proteins, nylon polymers, and DMF solvent.',
  },
];
