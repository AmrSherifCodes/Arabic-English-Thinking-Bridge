// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type ElementSymbol = 'H' | 'C' | 'N' | 'O' | 'P';

export interface ElementMeta {
  symbol: ElementSymbol;
  atomicNumber: number;
  nameAr: string;
  nameEn: string;
  electronegativity: number;
  cpkColor: string;
  cpkRim: string;
  cpkHighlight: string;
  /** Ball-and-stick display radius (Å-scaled) */
  ballRadius: number;
  /** Space-filling van der Waals radius (Å) */
  vdwRadius: number;
}

export const ELEMENTS: Record<ElementSymbol, ElementMeta> = {
  H: {
    symbol: 'H',
    atomicNumber: 1,
    nameAr: 'هيدروجين',
    nameEn: 'Hydrogen',
    electronegativity: 2.2,
    cpkColor: '#F1F5F9',
    cpkRim: '#94A3B8',
    cpkHighlight: '#FFFFFF',
    ballRadius: 0.31,
    vdwRadius: 1.05,
  },
  C: {
    symbol: 'C',
    atomicNumber: 6,
    nameAr: 'كربون',
    nameEn: 'Carbon',
    electronegativity: 2.55,
    cpkColor: '#475569',
    cpkRim: '#1E293B',
    cpkHighlight: '#CBD5E1',
    ballRadius: 0.46,
    vdwRadius: 1.48,
  },
  N: {
    symbol: 'N',
    atomicNumber: 7,
    nameAr: 'نيتروجين',
    nameEn: 'Nitrogen',
    electronegativity: 3.04,
    cpkColor: '#3B82F6',
    cpkRim: '#1D4ED8',
    cpkHighlight: '#BFDBFE',
    ballRadius: 0.44,
    vdwRadius: 1.38,
  },
  O: {
    symbol: 'O',
    atomicNumber: 8,
    nameAr: 'أكسجين',
    nameEn: 'Oxygen',
    electronegativity: 3.44,
    cpkColor: '#EF4444',
    cpkRim: '#B91C1C',
    cpkHighlight: '#FECACA',
    ballRadius: 0.42,
    vdwRadius: 1.34,
  },
  P: {
    symbol: 'P',
    atomicNumber: 15,
    nameAr: 'فوسفور',
    nameEn: 'Phosphorus',
    electronegativity: 2.19,
    cpkColor: '#F97316',
    cpkRim: '#C2410C',
    cpkHighlight: '#FED7AA',
    ballRadius: 0.54,
    vdwRadius: 1.65,
  },
};

export type Hybridization = 'sp3' | 'sp2' | 'sp' | '1s';

export function formatHybridization(hybridization: Hybridization): string {
  switch (hybridization) {
    case 'sp3':
      return 'sp³';
    case 'sp2':
      return 'sp²';
    default:
      return hybridization;
  }
}

export interface Atom3D {
  id: string;
  element: ElementSymbol;
  x: number;
  y: number;
  z: number;
  hybridization: Hybridization;
  bondAngle: string;
  formalCharge?: '+1' | '-1';
  roleAr?: string;
  roleEn?: string;
}

export type BondOrder = 1 | 2 | 3 | 'aromatic' | 'hbond';

export interface Bond3D {
  from: number;
  to: number;
  order: BondOrder;
  opacity?: number;
}

export type MoleculeCategory = 'basics' | 'organic' | 'aromatic' | 'complexes';

export interface Molecule3D {
  id: string;
  nameAr: string;
  nameEn: string;
  formula: string;
  plainFormula: string;
  iupac: string;
  molarMass: string;
  geometryAr: string;
  geometryEn: string;
  bondAngleSummary: string;
  category: MoleculeCategory;
  noteAr: string;
  noteEn: string;
  atoms: Atom3D[];
  bonds: Bond3D[];
  hasReactionSlider?: boolean;
  reactionEquation?: string;
  defaultRotation?: { rx: number; ry: number };
}

export const MOLECULE_CATEGORIES: ReadonlyArray<{
  id: 'all' | MoleculeCategory;
  ar: string;
  en: string;
}> = [
  { id: 'all', ar: 'الكل (14)', en: 'All (14)' },
  { id: 'basics', ar: 'الأساسيات', en: 'Basics' },
  { id: 'organic', ar: 'عضوية', en: 'Organic' },
  { id: 'aromatic', ar: 'عطرية', en: 'Aromatic' },
  { id: 'complexes', ar: 'معقدات وحيوية', en: 'Complexes & Bio' },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Builds the 3D Aniline + H3PO4 ⇄ Aniline Phosphate (C6H5NH3+ · H2PO4-) system
 * at reaction progress t in [0, 1].
 * - t = 0: Neutral Aniline + H3PO4 approaching each other
 * - t = 0.5: Proton (H+) mid-transfer in the H-bond bridge
 * - t = 1: Aniline Phosphate ion-pair complex (C6H5NH3+ · H2PO4-) with dashed H-bond/ionic bridge
 */
export function buildAnilinePhosphateState(progress: number): { atoms: Atom3D[]; bonds: Bond3D[] } {
  const t = Math.max(0, Math.min(1, progress));
  // Smooth cubic ease for natural proton transfer feel
  const smooth = t * t * (3 - 2 * t);

  // Left half: Aniline shifts slightly inward as complex forms
  const axShift = lerp(-0.28, 0.0, smooth);
  // Right half: H3PO4 / H2PO4- shifts slightly inward
  const pxShift = lerp(0.28, 0.0, smooth);

  // Benzene ring centered at (-3.15 + axShift, 0, 0), C1 at (-1.76 + axShift, 0, 0)
  const rC = 1.39;
  const rH = 2.47;
  const ringCx = -3.15 + axShift;
  const ringAngles = [0, 60, 120, 180, 240, 300].map((d) => (d * Math.PI) / 180);

  const ringCarbons: Atom3D[] = ringAngles.map((ang, i) => ({
    id: `c${i + 1}`,
    element: 'C',
    x: ringCx + rC * Math.cos(ang),
    y: rC * Math.sin(ang),
    z: 0,
    hybridization: 'sp2',
    bondAngle: '120°',
    roleAr: i === 0 ? 'كربون الحلقة المتصل بمجموعة الأمين' : 'كربون حلقة البنزين العطرية',
    roleEn: i === 0 ? 'Ring carbon bonded to amino group' : 'Aromatic benzene ring carbon',
  }));

  // 5 ring hydrogens on C2..C6
  const ringHydrogens: Atom3D[] = ringAngles.slice(1).map((ang, i) => ({
    id: `hr${i + 2}`,
    element: 'H',
    x: ringCx + rH * Math.cos(ang),
    y: rH * Math.sin(ang),
    z: 0,
    hybridization: '1s',
    bondAngle: '120°',
  }));

  // Amino Nitrogen attached to C1
  const nX = -0.37 + axShift;
  const isProtonated = t >= 0.5;
  const nitrogen: Atom3D = {
    id: 'n1',
    element: 'N',
    x: nX,
    y: 0,
    z: 0,
    hybridization: 'sp3',
    bondAngle: isProtonated ? '109.5°' : '107°',
    formalCharge: isProtonated ? '+1' : undefined,
    roleAr: isProtonated ? 'نيتروجين أنيلينيوم موجب (+1)' : 'نيتروجين مجموعة الأمين (مستقبل بروتون)',
    roleEn: isProtonated ? 'Anilinium nitrogen (+1)' : 'Amino nitrogen (proton acceptor)',
  };

  // Two original amino hydrogens adjust slightly from trigonal pyramidal to tetrahedral as H+ arrives
  const nh1: Atom3D = {
    id: 'hn1',
    element: 'H',
    x: nX + lerp(0.32, 0.36, smooth),
    y: lerp(0.76, 0.82, smooth),
    z: lerp(0.56, 0.48, smooth),
    hybridization: '1s',
    bondAngle: isProtonated ? '109.5°' : '107°',
  };
  const nh2: Atom3D = {
    id: 'hn2',
    element: 'H',
    x: nX + lerp(0.32, 0.36, smooth),
    y: lerp(-0.76, -0.82, smooth),
    z: lerp(0.56, -0.48, smooth),
    hybridization: '1s',
    bondAngle: isProtonated ? '109.5°' : '107°',
  };

  // Phosphoric acid / Dihydrogen phosphate on right
  const pX = 3.72 + pxShift;
  const phosphorus: Atom3D = {
    id: 'p1',
    element: 'P',
    x: pX,
    y: 0,
    z: 0,
    hybridization: 'sp3',
    bondAngle: '109.5°',
    roleAr: 'ذرة الفوسفور المركزية',
    roleEn: 'Central phosphorus atom',
  };

  // Donor oxygen pointing toward Aniline's N
  const oDonorX = pX - 1.54;
  const oDonor: Atom3D = {
    id: 'o1',
    element: 'O',
    x: oDonorX,
    y: 0,
    z: 0,
    hybridization: 'sp3',
    bondAngle: '109.5°',
    formalCharge: isProtonated ? '-1' : undefined,
    roleAr: isProtonated ? 'أكسجين فوسفات سالب (-1)' : 'أكسجين مانح للبروتون',
    roleEn: isProtonated ? 'Deprotonated phosphate oxygen (-1)' : 'Acidic proton-donor oxygen',
  };

  // P=O double bonded oxygen (top-right)
  const oDouble: Atom3D = {
    id: 'o2',
    element: 'O',
    x: pX + 0.52,
    y: 1.38,
    z: 0.15,
    hybridization: 'sp2',
    bondAngle: '109.5°',
    roleAr: 'أكسجين الرابطة المزدوجة P=O',
    roleEn: 'Phosphoryl oxygen (P=O)',
  };

  // Remaining two -OH oxygens on P
  const o3: Atom3D = {
    id: 'o3',
    element: 'O',
    x: pX + 0.56,
    y: -0.78,
    z: 1.24,
    hybridization: 'sp3',
    bondAngle: '109.5°',
  };
  const o4: Atom3D = {
    id: 'o4',
    element: 'O',
    x: pX + 0.56,
    y: -0.78,
    z: -1.24,
    hybridization: 'sp3',
    bondAngle: '109.5°',
  };

  const ho3: Atom3D = {
    id: 'hp2',
    element: 'H',
    x: o3.x + 0.72,
    y: o3.y - 0.52,
    z: o3.z + 0.36,
    hybridization: '1s',
    bondAngle: '105°',
  };
  const ho4: Atom3D = {
    id: 'hp3',
    element: 'H',
    x: o4.x + 0.72,
    y: o4.y - 0.52,
    z: o4.z - 0.36,
    hybridization: '1s',
    bondAngle: '105°',
  };

  // Transferring proton H+ glides from O_donor (oDonorX - 0.98) to N (nX + 1.03)
  const hTransferX = lerp(oDonorX - 0.98, nX + 1.03, smooth);
  const hTransfer: Atom3D = {
    id: 'h_transfer',
    element: 'H',
    x: hTransferX,
    y: Math.sin(smooth * Math.PI) * 0.08,
    z: 0,
    hybridization: '1s',
    bondAngle: '180°',
    formalCharge: t > 0.15 && t < 0.85 ? '+1' : undefined,
    roleAr: 'البروتون المنتقل (H⁺) بين الحمض والقاعدة',
    roleEn: 'Transferred proton (H⁺) between acid and base',
  };

  // Index map:
  // 0..5: ringCarbons (C1..C6)
  // 6..10: ringHydrogens (on C2..C6)
  // 11: nitrogen
  // 12: nh1, 13: nh2
  // 14: phosphorus
  // 15: oDonor, 16: oDouble, 17: o3, 18: o4
  // 19: ho3, 20: ho4
  // 21: hTransfer
  const atoms: Atom3D[] = [
    ...ringCarbons,
    ...ringHydrogens,
    nitrogen,
    nh1,
    nh2,
    phosphorus,
    oDonor,
    oDouble,
    o3,
    o4,
    ho3,
    ho4,
    hTransfer,
  ];

  const bonds: Bond3D[] = [
    // Benzene aromatic ring
    { from: 0, to: 1, order: 'aromatic' },
    { from: 1, to: 2, order: 'aromatic' },
    { from: 2, to: 3, order: 'aromatic' },
    { from: 3, to: 4, order: 'aromatic' },
    { from: 4, to: 5, order: 'aromatic' },
    { from: 5, to: 0, order: 'aromatic' },
    // Ring C-H
    { from: 1, to: 6, order: 1 },
    { from: 2, to: 7, order: 1 },
    { from: 3, to: 8, order: 1 },
    { from: 4, to: 9, order: 1 },
    { from: 5, to: 10, order: 1 },
    // C1-N and N-H
    { from: 0, to: 11, order: 1 },
    { from: 11, to: 12, order: 1 },
    { from: 11, to: 13, order: 1 },
    // Phosphate bonds
    { from: 14, to: 15, order: 1 },
    { from: 14, to: 16, order: 2 },
    { from: 14, to: 17, order: 1 },
    { from: 14, to: 18, order: 1 },
    { from: 17, to: 19, order: 1 },
    { from: 18, to: 20, order: 1 },
    // Proton transfer bonds:
    // N --- H+ (becomes solid single bond when t >= 0.5)
    {
      from: 11,
      to: 21,
      order: isProtonated ? 1 : 'hbond',
      opacity: isProtonated ? 1 : lerp(0.35, 0.95, t * 2),
    },
    // H+ --- O_donor (starts solid single bond, becomes dashed H-bond/ionic bridge when t >= 0.5)
    {
      from: 21,
      to: 15,
      order: isProtonated ? 'hbond' : 1,
      opacity: isProtonated ? 1 : 1,
    },
  ];

  return { atoms, bonds };
}

function makeBenzeneRing(cx = 0, cy = 0, cz = 0): { carbons: Atom3D[]; bonds: Bond3D[] } {
  const rC = 1.39;
  const carbons: Atom3D[] = [0, 60, 120, 180, 240, 300].map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    return {
      id: `c${idx + 1}`,
      element: 'C',
      x: cx + rC * Math.cos(rad),
      y: cy + rC * Math.sin(rad),
      z: cz,
      hybridization: 'sp2',
      bondAngle: '120°',
    };
  });
  const bonds: Bond3D[] = [
    { from: 0, to: 1, order: 'aromatic' },
    { from: 1, to: 2, order: 'aromatic' },
    { from: 2, to: 3, order: 'aromatic' },
    { from: 3, to: 4, order: 'aromatic' },
    { from: 4, to: 5, order: 'aromatic' },
    { from: 5, to: 0, order: 'aromatic' },
  ];
  return { carbons, bonds };
}

const benzeneBase = makeBenzeneRing();
const benzeneHydrogens: Atom3D[] = [0, 60, 120, 180, 240, 300].map((deg, idx) => {
  const rad = (deg * Math.PI) / 180;
  return {
    id: `h${idx + 1}`,
    element: 'H',
    x: 2.47 * Math.cos(rad),
    y: 2.47 * Math.sin(rad),
    z: 0,
    hybridization: '1s',
    bondAngle: '120°',
  };
});

const anilineBase = makeBenzeneRing(-0.45, 0, 0);
const anilineHydrogens: Atom3D[] = [60, 120, 180, 240, 300].map((deg, idx) => {
  const rad = (deg * Math.PI) / 180;
  return {
    id: `h${idx + 2}`,
    element: 'H',
    x: -0.45 + 2.47 * Math.cos(rad),
    y: 2.47 * Math.sin(rad),
    z: 0,
    hybridization: '1s',
    bondAngle: '120°',
  };
});

const anilinePhosphateDefault = buildAnilinePhosphateState(1);

// Aspirin (Acetylsalicylic acid): Benzene ring + C1-COOH + C2-O-C(=O)-CH3
const aspirinBase = makeBenzeneRing(-0.8, -0.2, 0);

export const MOLECULES_3D: Molecule3D[] = [
  // =========================================================================
  // BASICS (4)
  // =========================================================================
  {
    id: 'methane',
    nameAr: 'الميثان',
    nameEn: 'Methane',
    formula: 'CH₄',
    plainFormula: 'CH4',
    iupac: 'Methane',
    molarMass: '16.04 g/mol',
    geometryAr: 'رباعي الأوجه منتظم',
    geometryEn: 'Tetrahedral',
    bondAngleSummary: '109.5°',
    category: 'basics',
    noteAr: 'أبسط هيدروكربون مشبع؛ تتوزع ذرات الهيدروجين الأربع بأقصى تباعد ممكن حول الكربون لتصنع زاوية 109.5°.',
    noteEn: 'The simplest alkane; four hydrogens spread evenly around carbon at 109.5° to minimize electron repulsion.',
    defaultRotation: { rx: 0.35, ry: 0.55 },
    atoms: [
      { id: 'c1', element: 'C', x: 0, y: 0, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'h1', element: 'H', x: 0.63, y: 0.63, z: 0.63, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h2', element: 'H', x: -0.63, y: -0.63, z: 0.63, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h3', element: 'H', x: -0.63, y: 0.63, z: -0.63, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h4', element: 'H', x: 0.63, y: -0.63, z: -0.63, hybridization: '1s', bondAngle: '109.5°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
    ],
  },
  {
    id: 'water',
    nameAr: 'الماء',
    nameEn: 'Water',
    formula: 'H₂O',
    plainFormula: 'H2O',
    iupac: 'Oxidane (Water)',
    molarMass: '18.02 g/mol',
    geometryAr: 'منحني (زاوي)',
    geometryEn: 'Bent',
    bondAngleSummary: '104.5°',
    category: 'basics',
    noteAr: 'زوجان من الإلكترونات الحرة على الأكسجين يضغطان الرابطتين فتصغر الزاوية إلى 104.5°، مما يجعل الماء قطبياً بشدة.',
    noteEn: 'Two lone pairs on oxygen push the O–H bonds together to 104.5°, giving water its strong polarity.',
    defaultRotation: { rx: 0.15, ry: 0.3 },
    atoms: [
      { id: 'o1', element: 'O', x: 0, y: 0.28, z: 0, hybridization: 'sp3', bondAngle: '104.5°' },
      { id: 'h1', element: 'H', x: -0.76, y: -0.31, z: 0, hybridization: '1s', bondAngle: '104.5°' },
      { id: 'h2', element: 'H', x: 0.76, y: -0.31, z: 0, hybridization: '1s', bondAngle: '104.5°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
    ],
  },
  {
    id: 'ammonia',
    nameAr: 'الأمونيا (النشادر)',
    nameEn: 'Ammonia',
    formula: 'NH₃',
    plainFormula: 'NH3',
    iupac: 'Azane (Ammonia)',
    molarMass: '17.03 g/mol',
    geometryAr: 'هرمي ثلاثي القاعدة',
    geometryEn: 'Trigonal Pyramidal',
    bondAngleSummary: '107°',
    category: 'basics',
    noteAr: 'يمتلك النيتروجين زوجاً حراً واحداً من الإلكترونات في القمة، فيضغط الروابط قليلاً لتصبح الزاوية 107° ويجعله قاعدة جيدة.',
    noteEn: 'One lone pair at the apex compresses the three N–H bonds to 107° and lets ammonia readily accept protons.',
    defaultRotation: { rx: 0.28, ry: 0.45 },
    atoms: [
      { id: 'n1', element: 'N', x: 0, y: 0.28, z: 0, hybridization: 'sp3', bondAngle: '107°' },
      { id: 'h1', element: 'H', x: 0.94, y: -0.1, z: 0, hybridization: '1s', bondAngle: '107°' },
      { id: 'h2', element: 'H', x: -0.47, y: -0.1, z: 0.81, hybridization: '1s', bondAngle: '107°' },
      { id: 'h3', element: 'H', x: -0.47, y: -0.1, z: -0.81, hybridization: '1s', bondAngle: '107°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
  },
  {
    id: 'co2',
    nameAr: 'ثاني أكسيد الكربون',
    nameEn: 'Carbon Dioxide',
    formula: 'CO₂',
    plainFormula: 'CO2',
    iupac: 'Carbon dioxide',
    molarMass: '44.01 g/mol',
    geometryAr: 'خطي',
    geometryEn: 'Linear',
    bondAngleSummary: '180°',
    category: 'basics',
    noteAr: 'رابطتان مزدوجتان على استقامة واحدة (180°)، لذلك تلغي القطبية بعضها ويكون الجزيء الكلي غير قطبي.',
    noteEn: 'Two symmetrical C=O double bonds at 180° cancel each other’s dipole, making CO₂ nonpolar overall.',
    defaultRotation: { rx: 0.2, ry: 0.45 },
    atoms: [
      { id: 'c1', element: 'C', x: 0, y: 0, z: 0, hybridization: 'sp', bondAngle: '180°' },
      { id: 'o1', element: 'O', x: -1.16, y: 0, z: 0, hybridization: 'sp2', bondAngle: '180°' },
      { id: 'o2', element: 'O', x: 1.16, y: 0, z: 0, hybridization: 'sp2', bondAngle: '180°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 },
    ],
  },

  // =========================================================================
  // ORGANIC (4)
  // =========================================================================
  {
    id: 'ethene',
    nameAr: 'الإيثين (الإيثيلين)',
    nameEn: 'Ethene',
    formula: 'C₂H₄',
    plainFormula: 'C2H4',
    iupac: 'Ethene',
    molarMass: '28.05 g/mol',
    geometryAr: 'مثلث مستوٍ',
    geometryEn: 'Trigonal Planar',
    bondAngleSummary: '120°',
    category: 'organic',
    noteAr: 'الرابطة المزدوجة C=C تمنع الدوران الحر وتُبقي الذرات الست في مستوى واحد بزاوية تقارب 120°.',
    noteEn: 'The rigid C=C double bond locks all six atoms in one flat plane with ~120° angles.',
    defaultRotation: { rx: 0.35, ry: 0.35 },
    atoms: [
      { id: 'c1', element: 'C', x: -0.67, y: 0, z: 0, hybridization: 'sp2', bondAngle: '120°' },
      { id: 'c2', element: 'C', x: 0.67, y: 0, z: 0, hybridization: 'sp2', bondAngle: '120°' },
      { id: 'h1', element: 'H', x: -1.24, y: 0.93, z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'h2', element: 'H', x: -1.24, y: -0.93, z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'h3', element: 'H', x: 1.24, y: 0.93, z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'h4', element: 'H', x: 1.24, y: -0.93, z: 0, hybridization: '1s', bondAngle: '120°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 1, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
    ],
  },
  {
    id: 'ethyne',
    nameAr: 'الإيثاين (الأسيتيلين)',
    nameEn: 'Ethyne',
    formula: 'C₂H₂',
    plainFormula: 'C2H2',
    iupac: 'Ethyne',
    molarMass: '26.04 g/mol',
    geometryAr: 'خطي',
    geometryEn: 'Linear',
    bondAngleSummary: '180°',
    category: 'organic',
    noteAr: 'رابطة ثلاثية قصيرة وقوية بين ذرتي الكربون بتهجين sp تجعل الجزيء خطياً تماماً (180°).',
    noteEn: 'A short, strong C≡C triple bond with sp hybridization holds all four atoms in a straight 180° line.',
    defaultRotation: { rx: 0.25, ry: 0.45 },
    atoms: [
      { id: 'c1', element: 'C', x: -0.6, y: 0, z: 0, hybridization: 'sp', bondAngle: '180°' },
      { id: 'c2', element: 'C', x: 0.6, y: 0, z: 0, hybridization: 'sp', bondAngle: '180°' },
      { id: 'h1', element: 'H', x: -1.66, y: 0, z: 0, hybridization: '1s', bondAngle: '180°' },
      { id: 'h2', element: 'H', x: 1.66, y: 0, z: 0, hybridization: '1s', bondAngle: '180°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 3 },
      { from: 0, to: 2, order: 1 },
      { from: 1, to: 3, order: 1 },
    ],
  },
  {
    id: 'ethanol',
    nameAr: 'الإيثانول',
    nameEn: 'Ethanol',
    formula: 'C₂H₅OH',
    plainFormula: 'C2H5OH',
    iupac: 'Ethanol',
    molarMass: '46.07 g/mol',
    geometryAr: 'رباعي الأوجه + منحني عند O',
    geometryEn: 'Tetrahedral + Bent O–H',
    bondAngleSummary: '109.5° / 104.5°',
    category: 'organic',
    noteAr: 'يجمع بين سلسلة كربونية غير قطبية ومجموعة هيدروكسيل (-OH) تصنع روابط هيدروجينية، فيذوب في الماء بسهولة.',
    noteEn: 'Combines a short carbon chain with a polar –OH group that forms hydrogen bonds, making it completely miscible with water.',
    defaultRotation: { rx: 0.3, ry: 0.45 },
    atoms: [
      { id: 'c1', element: 'C', x: -1.18, y: -0.22, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'c2', element: 'C', x: 0.26, y: 0.28, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'o1', element: 'O', x: 1.15, y: -0.84, z: 0, hybridization: 'sp3', bondAngle: '104.5°' },
      { id: 'h1', element: 'H', x: -1.86, y: 0.63, z: 0, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h2', element: 'H', x: -1.38, y: -0.83, z: 0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h3', element: 'H', x: -1.38, y: -0.83, z: -0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h4', element: 'H', x: 0.46, y: 0.89, z: 0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h5', element: 'H', x: 0.46, y: 0.89, z: -0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h6', element: 'H', x: 2.04, y: -0.49, z: 0, hybridization: '1s', bondAngle: '104.5°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 0, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 },
    ],
  },
  {
    id: 'acetic-acid',
    nameAr: 'حمض الأسيتيك (الخل)',
    nameEn: 'Acetic Acid',
    formula: 'CH₃COOH',
    plainFormula: 'CH3COOH',
    iupac: 'Ethanoic acid',
    molarMass: '60.05 g/mol',
    geometryAr: 'رباعي الأوجه + كربوكسيل مستوٍ',
    geometryEn: 'Tetrahedral + Planar Carboxyl',
    bondAngleSummary: '109.5° / 120°',
    category: 'organic',
    noteAr: 'الحمض العضوي الأساسي في الخل؛ مجموعة الكربوكسيل (-COOH) المسطحة تمنحه قدرة على التبرع ببروتون H⁺.',
    noteEn: 'The key acid in vinegar; its planar –COOH group stabilizes the conjugate base so it can donate a proton.',
    defaultRotation: { rx: 0.25, ry: 0.4 },
    atoms: [
      { id: 'c1', element: 'C', x: -1.22, y: -0.08, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'c2', element: 'C', x: 0.28, y: 0.04, z: 0, hybridization: 'sp2', bondAngle: '120°' },
      { id: 'o1', element: 'O', x: 0.92, y: 1.09, z: 0, hybridization: 'sp2', bondAngle: '120°' },
      { id: 'o2', element: 'O', x: 0.94, y: -1.14, z: 0, hybridization: 'sp3', bondAngle: '106°' },
      { id: 'h1', element: 'H', x: -1.62, y: 0.93, z: 0, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h2', element: 'H', x: -1.58, y: -0.61, z: 0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h3', element: 'H', x: -1.58, y: -0.61, z: -0.89, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h4', element: 'H', x: 1.89, y: -0.96, z: 0, hybridization: '1s', bondAngle: '106°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 2 },
      { from: 1, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 0, to: 5, order: 1 },
      { from: 0, to: 6, order: 1 },
      { from: 3, to: 7, order: 1 },
    ],
  },

  // =========================================================================
  // AROMATIC (3)
  // =========================================================================
  {
    id: 'benzene',
    nameAr: 'البنزين العطري',
    nameEn: 'Benzene',
    formula: 'C₆H₆',
    plainFormula: 'C6H6',
    iupac: 'Benzene',
    molarMass: '78.11 g/mol',
    geometryAr: 'سداسي مستوٍ (عطري)',
    geometryEn: 'Planar Hexagonal (Aromatic)',
    bondAngleSummary: '120°',
    category: 'aromatic',
    noteAr: 'تتوزع إلكترونات باي الست بالتساوي حول الحلقة السداسية كلها، فتتساوى أطوال الروابط وتكتسب الحلقة ثباتاً عالياً.',
    noteEn: 'Six delocalized π electrons spread evenly around the ring, giving identical bond lengths and high aromatic stability.',
    defaultRotation: { rx: 0.55, ry: 0.35 },
    atoms: [...benzeneBase.carbons, ...benzeneHydrogens],
    bonds: [
      ...benzeneBase.bonds,
      { from: 0, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 },
      { from: 3, to: 9, order: 1 },
      { from: 4, to: 10, order: 1 },
      { from: 5, to: 11, order: 1 },
    ],
  },
  {
    id: 'aniline',
    nameAr: 'الأنيلين',
    nameEn: 'Aniline',
    formula: 'C₆H₅NH₂',
    plainFormula: 'C6H5NH2',
    iupac: 'Aniline (Benzenamine)',
    molarMass: '93.13 g/mol',
    geometryAr: 'حلقة مستوية + أمين هرمي',
    geometryEn: 'Planar Ring + Pyramidal –NH₂',
    bondAngleSummary: '120° / 107°',
    category: 'aromatic',
    noteAr: 'أبسط أمين عطري؛ تتصل مجموعة (-NH₂) بحلقة البنزين مباشرة، وتعمل كقاعدة ضعيفة تتفاعل مع الأحماض لتكوين أملاح الأنيلينيوم.',
    noteEn: 'The simplest aromatic amine; its –NH₂ group acts as a weak base that accepts protons from acids like H₃PO₄.',
    defaultRotation: { rx: 0.45, ry: 0.45 },
    atoms: [
      ...anilineBase.carbons,
      ...anilineHydrogens,
      {
        id: 'n1',
        element: 'N',
        x: 2.33,
        y: 0,
        z: 0,
        hybridization: 'sp3',
        bondAngle: '107°',
        roleAr: 'نيتروجين مجموعة الأمين',
        roleEn: 'Amino nitrogen',
      },
      { id: 'hn1', element: 'H', x: 2.75, y: 0.81, z: 0.42, hybridization: '1s', bondAngle: '107°' },
      { id: 'hn2', element: 'H', x: 2.75, y: -0.81, z: 0.42, hybridization: '1s', bondAngle: '107°' },
    ],
    bonds: [
      ...anilineBase.bonds,
      { from: 1, to: 6, order: 1 },
      { from: 2, to: 7, order: 1 },
      { from: 3, to: 8, order: 1 },
      { from: 4, to: 9, order: 1 },
      { from: 5, to: 10, order: 1 },
      { from: 0, to: 11, order: 1 },
      { from: 11, to: 12, order: 1 },
      { from: 11, to: 13, order: 1 },
    ],
  },
  {
    id: 'aspirin',
    nameAr: 'الأسبرين',
    nameEn: 'Aspirin',
    formula: 'C₉H₈O₄',
    plainFormula: 'C9H8O4',
    iupac: '2-Acetoxybenzoic acid',
    molarMass: '180.16 g/mol',
    geometryAr: 'حلقة عطرية + كربوكسيل + إستر',
    geometryEn: 'Aromatic Ring + Carboxyl + Ester',
    bondAngleSummary: '120° / 109.5°',
    category: 'aromatic',
    noteAr: 'أشهر مسكن ومضاد التهاب؛ يحتوي على حلقة بنزين تحمل مجموعتين متجاورتين: حمض كربوكسيلي ومجموعة إستر أسيتيل.',
    noteEn: 'A classic analgesic featuring a benzene ring with adjacent carboxylic acid and acetyl ester groups.',
    defaultRotation: { rx: 0.4, ry: 0.45 },
    atoms: [
      // 0..5 Benzene ring
      ...aspirinBase.carbons,
      // 6..9 Ring H on C3, C4, C5, C6
      { id: 'hr3', element: 'H', x: -0.8 + 2.47 * Math.cos((120 * Math.PI) / 180), y: -0.2 + 2.47 * Math.sin((120 * Math.PI) / 180), z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'hr4', element: 'H', x: -0.8 + 2.47 * Math.cos((180 * Math.PI) / 180), y: -0.2 + 2.47 * Math.sin((180 * Math.PI) / 180), z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'hr5', element: 'H', x: -0.8 + 2.47 * Math.cos((240 * Math.PI) / 180), y: -0.2 + 2.47 * Math.sin((240 * Math.PI) / 180), z: 0, hybridization: '1s', bondAngle: '120°' },
      { id: 'hr6', element: 'H', x: -0.8 + 2.47 * Math.cos((300 * Math.PI) / 180), y: -0.2 + 2.47 * Math.sin((300 * Math.PI) / 180), z: 0, hybridization: '1s', bondAngle: '120°' },
      // 10: C7 (Carboxyl C on C1 at x=0.59, y=-0.2)
      { id: 'c7', element: 'C', x: 2.06, y: -0.28, z: 0.12, hybridization: 'sp2', bondAngle: '120°', roleAr: 'كربون مجموعة الكربوكسيل', roleEn: 'Carboxylic acid carbon' },
      // 11: O1 (C=O)
      { id: 'o1', element: 'O', x: 2.75, y: 0.68, z: 0.48, hybridization: 'sp2', bondAngle: '120°' },
      // 12: O2 (C-OH)
      { id: 'o2', element: 'O', x: 2.58, y: -1.49, z: -0.18, hybridization: 'sp3', bondAngle: '106°' },
      // 13: H_acid
      { id: 'ha', element: 'H', x: 3.53, y: -1.46, z: -0.05, hybridization: '1s', bondAngle: '106°' },
      // 14: O3 (Ester O on C2 at x=-0.105, y=1.004)
      { id: 'o3', element: 'O', x: 0.52, y: 2.18, z: -0.22, hybridization: 'sp3', bondAngle: '115°', roleAr: 'أكسجين رابطة الإستر', roleEn: 'Ester bridge oxygen' },
      // 15: C8 (Acetyl C=O)
      { id: 'c8', element: 'C', x: 1.56, y: 2.68, z: -0.95, hybridization: 'sp2', bondAngle: '120°' },
      // 16: O4 (Acetyl =O)
      { id: 'o4', element: 'O', x: 2.28, y: 1.98, z: -1.62, hybridization: 'sp2', bondAngle: '120°' },
      // 17: C9 (Methyl)
      { id: 'c9', element: 'C', x: 1.78, y: 4.16, z: -0.82, hybridization: 'sp3', bondAngle: '109.5°' },
      // 18..20: Methyl hydrogens
      { id: 'hm1', element: 'H', x: 2.66, y: 4.46, z: -1.39, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'hm2', element: 'H', x: 1.92, y: 4.45, z: 0.22, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'hm3', element: 'H', x: 0.91, y: 4.68, z: -1.23, hybridization: '1s', bondAngle: '109.5°' },
    ],
    bonds: [
      ...aspirinBase.bonds,
      { from: 2, to: 6, order: 1 },
      { from: 3, to: 7, order: 1 },
      { from: 4, to: 8, order: 1 },
      { from: 5, to: 9, order: 1 },
      // Carboxyl
      { from: 0, to: 10, order: 1 },
      { from: 10, to: 11, order: 2 },
      { from: 10, to: 12, order: 1 },
      { from: 12, to: 13, order: 1 },
      // Acetyl ester
      { from: 1, to: 14, order: 1 },
      { from: 14, to: 15, order: 1 },
      { from: 15, to: 16, order: 2 },
      { from: 15, to: 17, order: 1 },
      { from: 17, to: 18, order: 1 },
      { from: 17, to: 19, order: 1 },
      { from: 17, to: 20, order: 1 },
    ],
  },

  // =========================================================================
  // COMPLEXES & BIO (3)
  // =========================================================================
  {
    id: 'phosphoric-acid',
    nameAr: 'حمض الفوسفوريك',
    nameEn: 'Phosphoric Acid',
    formula: 'H₃PO₄',
    plainFormula: 'H3PO4',
    iupac: 'Phosphoric acid',
    molarMass: '98.00 g/mol',
    geometryAr: 'رباعي الأوجه حول الفوسفور',
    geometryEn: 'Tetrahedral around P',
    bondAngleSummary: '109.5°',
    category: 'complexes',
    noteAr: 'حمض ثلاثي البروتون يمتلك ثلاث مجموعات (-OH) ورابطة P=O، ويدخل في تكوين المحاليل المنظمة وتركيب الحمض النووي.',
    noteEn: 'A triprotic acid with three –OH groups and one P=O bond; essential for buffers and DNA backbones.',
    defaultRotation: { rx: 0.35, ry: 0.45 },
    atoms: [
      { id: 'p1', element: 'P', x: 0, y: 0, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'o1', element: 'O', x: 0, y: 1.48, z: 0, hybridization: 'sp2', bondAngle: '109.5°', roleAr: 'أكسجين P=O', roleEn: 'Phosphoryl oxygen (P=O)' },
      { id: 'o2', element: 'O', x: 1.45, y: -0.52, z: 0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'o3', element: 'O', x: -0.73, y: -0.52, z: 1.26, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'o4', element: 'O', x: -0.73, y: -0.52, z: -1.26, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'h1', element: 'H', x: 1.98, y: -0.02, z: 0.63, hybridization: '1s', bondAngle: '105°' },
      { id: 'h2', element: 'H', x: -0.35, y: -0.02, z: 2.02, hybridization: '1s', bondAngle: '105°' },
      { id: 'h3', element: 'H', x: -1.65, y: -0.22, z: -1.35, hybridization: '1s', bondAngle: '105°' },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 2, to: 5, order: 1 },
      { from: 3, to: 6, order: 1 },
      { from: 4, to: 7, order: 1 },
    ],
  },
  {
    id: 'aniline-phosphate',
    nameAr: 'معقّد فوسفات الأنيلين',
    nameEn: 'Aniline Phosphate Complex',
    formula: 'C₆H₅NH₃⁺ · H₂PO₄⁻',
    plainFormula: 'C6H5NH3+ H2PO4- Aniline Phosphate',
    iupac: 'Anilinium dihydrogen phosphate',
    molarMass: '191.12 g/mol',
    geometryAr: 'معقّد أيوني برابطة هيدروجينية',
    geometryEn: 'H-Bonded Ion-Pair Complex',
    bondAngleSummary: '180° (N–H···O)',
    category: 'complexes',
    noteAr: 'ينتقل بروتون H⁺ من حمض الفوسفوريك إلى نيتروجين الأنيلين، فيتكون أيون الأنيلينيوم الموجب وأيون ثنائي هيدروجين الفوسفات السالب مرتبطَين بجسر هيدروجيني وأيوني.',
    noteEn: 'A proton transfers from H₃PO₄ to aniline’s –NH₂ group, forming an anilinium cation and dihydrogen phosphate anion held together by a strong N–H···O⁻ H-bond/ionic bridge.',
    hasReactionSlider: true,
    reactionEquation: 'C₆H₅NH₂ + H₃PO₄ ⇄ C₆H₅NH₃⁺ · H₂PO₄⁻',
    defaultRotation: { rx: 0.25, ry: 0.28 },
    atoms: anilinePhosphateDefault.atoms,
    bonds: anilinePhosphateDefault.bonds,
  },
  {
    id: 'glucose',
    nameAr: 'الجلوكوز (شكل الكرسي)',
    nameEn: 'Glucose (Chair)',
    formula: 'C₆H₁₂O₆',
    plainFormula: 'C6H12O6 Glucose',
    iupac: 'β-D-Glucopyranose',
    molarMass: '180.16 g/mol',
    geometryAr: 'حلقة سداسية بشكل الكرسي',
    geometryEn: 'Chair Conformation (Pyranose)',
    bondAngleSummary: '109.5°',
    category: 'complexes',
    noteAr: 'مصدر الطاقة الأساسي في الخلية؛ يأخذ شكل «الكرسي» ثلاثي الأبعاد لتقليل التنافر، وتقع جميع مجموعات (-OH) في الوضع الاستوائي الأكثر ثباتاً.',
    noteEn: 'The cell’s primary fuel; the 3D chair conformation places all bulky –OH groups in low-strain equatorial positions.',
    defaultRotation: { rx: 0.42, ry: 0.5 },
    atoms: [
      // 0..5: 6-membered chair ring (C1, C2, C3, C4, C5, O5)
      { id: 'c1', element: 'C', x: 1.42, y: -0.24, z: 0.0, hybridization: 'sp3', bondAngle: '109.5°', roleAr: 'الكربون الأنوميري C1', roleEn: 'Anomeric carbon C1' },
      { id: 'c2', element: 'C', x: 0.71, y: 0.24, z: 1.24, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'c3', element: 'C', x: -0.71, y: -0.24, z: 1.24, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'c4', element: 'C', x: -1.42, y: 0.24, z: 0.0, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'c5', element: 'C', x: -0.71, y: -0.24, z: -1.24, hybridization: 'sp3', bondAngle: '109.5°' },
      { id: 'o5', element: 'O', x: 0.68, y: 0.24, z: -1.2, hybridization: 'sp3', bondAngle: '111°', roleAr: 'أكسجين الحلقة', roleEn: 'Ring oxygen (O5)' },
      // 6..9: Equatorial OH oxygens on C1, C2, C3, C4
      { id: 'o1', element: 'O', x: 2.75, y: 0.22, z: 0.0, hybridization: 'sp3', bondAngle: '105°' },
      { id: 'o2', element: 'O', x: 1.38, y: -0.22, z: 2.42, hybridization: 'sp3', bondAngle: '105°' },
      { id: 'o3', element: 'O', x: -1.38, y: 0.22, z: 2.42, hybridization: 'sp3', bondAngle: '105°' },
      { id: 'o4', element: 'O', x: -2.75, y: -0.22, z: 0.0, hybridization: 'sp3', bondAngle: '105°' },
      // 10: C6 (-CH2OH) equatorial on C5
      { id: 'c6', element: 'C', x: -1.42, y: 0.22, z: -2.48, hybridization: 'sp3', bondAngle: '109.5°' },
      // 11: O6 on C6
      { id: 'o6', element: 'O', x: -0.72, y: -0.22, z: -3.64, hybridization: 'sp3', bondAngle: '105°' },
      // 12..16: Axial H on C1..C5
      { id: 'h1', element: 'H', x: 1.42, y: -1.33, z: 0.0, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h2', element: 'H', x: 0.71, y: 1.33, z: 1.24, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h3', element: 'H', x: -0.71, y: -1.33, z: 1.24, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h4', element: 'H', x: -1.42, y: 1.33, z: 0.0, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h5', element: 'H', x: -0.71, y: -1.33, z: -1.24, hybridization: '1s', bondAngle: '109.5°' },
      // 17..20: Hydroxyl H on O1..O4
      { id: 'ho1', element: 'H', x: 3.3, y: -0.18, z: 0.68, hybridization: '1s', bondAngle: '105°' },
      { id: 'ho2', element: 'H', x: 2.28, y: 0.14, z: 2.45, hybridization: '1s', bondAngle: '105°' },
      { id: 'ho3', element: 'H', x: -2.28, y: -0.14, z: 2.45, hybridization: '1s', bondAngle: '105°' },
      { id: 'ho4', element: 'H', x: -3.3, y: 0.18, z: -0.68, hybridization: '1s', bondAngle: '105°' },
      // 21..23: H on C6 and O6
      { id: 'h6a', element: 'H', x: -2.44, y: -0.18, z: -2.48, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'h6b', element: 'H', x: -1.46, y: 1.31, z: -2.48, hybridization: '1s', bondAngle: '109.5°' },
      { id: 'ho6', element: 'H', x: -1.16, y: 0.14, z: -4.42, hybridization: '1s', bondAngle: '105°' },
    ],
    bonds: [
      // Chair ring
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 1 },
      { from: 2, to: 3, order: 1 },
      { from: 3, to: 4, order: 1 },
      { from: 4, to: 5, order: 1 },
      { from: 5, to: 0, order: 1 },
      // Equatorial OH & C6
      { from: 0, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 },
      { from: 3, to: 9, order: 1 },
      { from: 4, to: 10, order: 1 },
      { from: 10, to: 11, order: 1 },
      // Axial C-H
      { from: 0, to: 12, order: 1 },
      { from: 1, to: 13, order: 1 },
      { from: 2, to: 14, order: 1 },
      { from: 3, to: 15, order: 1 },
      { from: 4, to: 16, order: 1 },
      // O-H & C6-H
      { from: 6, to: 17, order: 1 },
      { from: 7, to: 18, order: 1 },
      { from: 8, to: 19, order: 1 },
      { from: 9, to: 20, order: 1 },
      { from: 10, to: 21, order: 1 },
      { from: 10, to: 22, order: 1 },
      { from: 11, to: 23, order: 1 },
    ],
  },
];
