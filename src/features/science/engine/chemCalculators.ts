// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * 100% Deterministic, Offline Faculty of Science Lab & Exam Calculators.
 * Every function returns exact math plus bilingual step-by-step worked formulas.
 */

export interface WorkedCalculation {
  ok: boolean;
  errorAr?: string;
  errorEn?: string;
  primaryLabelAr: string;
  primaryLabelEn: string;
  primaryValue: string;
  stepsAr: string[];
  stepsEn: string[];
}

function roundSig(val: number, decimals = 4): string {
  if (!Number.isFinite(val)) return '—';
  const factor = Math.pow(10, decimals);
  return String(Math.round(val * factor) / factor);
}

/**
 * Molarity: M = (mass_g / molarMass_g_mol) / volume_L
 */
export function calculateMolarity(
  massGrams: number,
  molarMass: number,
  volumeMl: number
): WorkedCalculation {
  if (massGrams < 0 || molarMass <= 0 || volumeMl <= 0) {
    return {
      ok: false,
      errorAr: 'أدخل كتلة صحيحة وكتلة مولية وحجماً أكبر من الصفر.',
      errorEn: 'Enter non-negative mass and positive molar mass & volume.',
      primaryLabelAr: 'المولارية (M)',
      primaryLabelEn: 'Molarity (M)',
      primaryValue: '—',
      stepsAr: [],
      stepsEn: [],
    };
  }
  const moles = massGrams / molarMass;
  const volL = volumeMl / 1000;
  const molarity = moles / volL;
  return {
    ok: true,
    primaryLabelAr: 'المولارية (M)',
    primaryLabelEn: 'Molarity (M)',
    primaryValue: `${roundSig(molarity)} mol/L (M)`,
    stepsAr: [
      `١) عدد المولات n = الكتلة / الكتلة المولية = ${massGrams} / ${molarMass} = ${roundSig(moles)} mol`,
      `٢) الحجم باللتر V = ${volumeMl} mL / 1000 = ${roundSig(volL)} L`,
      `٣) المولارية M = n / V = ${roundSig(moles)} / ${roundSig(volL)} = ${roundSig(molarity)} M`,
    ],
    stepsEn: [
      `1) moles n = mass / M_w = ${massGrams} / ${molarMass} = ${roundSig(moles)} mol`,
      `2) Volume V = ${volumeMl} mL / 1000 = ${roundSig(volL)} L`,
      `3) Molarity M = n / V = ${roundSig(molarity)} mol/L`,
    ],
  };
}

/**
 * Dilution: M1 * V1 = M2 * V2 -> solves for V1 = (M2 * V2) / M1
 */
export function calculateDilution(m1: number, m2: number, v2Ml: number): WorkedCalculation {
  if (m1 <= 0 || m2 <= 0 || v2Ml <= 0 || m2 > m1) {
    return {
      ok: false,
      errorAr: 'تأكد أن M1 ≥ M2 وأن جميع القيم موجبة.',
      errorEn: 'Ensure M1 >= M2 and all inputs are positive.',
      primaryLabelAr: 'الحجم المطلوب من المحلول الأم (V1)',
      primaryLabelEn: 'Required Stock Volume (V1)',
      primaryValue: '—',
      stepsAr: [],
      stepsEn: [],
    };
  }
  const v1 = (m2 * v2Ml) / m1;
  const solventToAdd = v2Ml - v1;
  return {
    ok: true,
    primaryLabelAr: 'الحجم المأخوذ من المحلول القياسي (V1)',
    primaryLabelEn: 'Stock Volume Needed (V1)',
    primaryValue: `${roundSig(v1)} mL`,
    stepsAr: [
      `١) قانون التخفيف: M₁V₁ = M₂V₂`,
      `٢) V₁ = (M₂ × V₂) / M₁ = (${m2} × ${v2Ml}) / ${m1} = ${roundSig(v1)} mL`,
      `٣) أكمل الحجم بالماء المقطر بإضافة ${roundSig(solventToAdd)} mL للوصول إلى ${v2Ml} mL.`,
    ],
    stepsEn: [
      `1) Dilution law: M1·V1 = M2·V2`,
      `2) V1 = (${m2} × ${v2Ml}) / ${m1} = ${roundSig(v1)} mL`,
      `3) Add ${roundSig(solventToAdd)} mL solvent to reach ${v2Ml} mL total.`,
    ],
  };
}

/**
 * Environmental concentration conversion: ppm (mg/L) <-> ppb (µg/L) <-> molarity (mol/L)
 */
export function convertPpmPpb(
  value: number,
  unit: 'ppm' | 'ppb',
  molarMass = 58.44
): WorkedCalculation {
  if (value < 0 || molarMass <= 0) {
    return {
      ok: false,
      errorAr: 'أدخل تركيزاً غير سالب وكتلة مولية موجبة.',
      errorEn: 'Enter non-negative concentration and positive molar mass.',
      primaryLabelAr: 'التحويل المكافئ',
      primaryLabelEn: 'Equivalent Concentration',
      primaryValue: '—',
      stepsAr: [],
      stepsEn: [],
    };
  }
  const ppm = unit === 'ppm' ? value : value / 1000;
  const ppb = unit === 'ppb' ? value : value * 1000;
  const mgPerL = ppm;
  const molarity = (mgPerL / 1000) / molarMass;

  return {
    ok: true,
    primaryLabelAr: unit === 'ppm' ? 'القيمة بـ ppb والمولارية' : 'القيمة بـ ppm والمولارية',
    primaryLabelEn: unit === 'ppm' ? 'ppb & Molarity' : 'ppm & Molarity',
    primaryValue:
      unit === 'ppm'
        ? `${roundSig(ppb)} ppb (${roundSig(mgPerL)} mg/L)`
        : `${roundSig(ppm)} ppm (${roundSig(mgPerL)} mg/L)`,
    stepsAr: [
      `١) في المحاليل المائية المخففة: 1 ppm = 1 mg/L = 1000 ppb (1000 µg/L)`,
      `٢) ${roundSig(ppm)} ppm = ${roundSig(ppb)} ppb = ${roundSig(mgPerL)} mg/L`,
      `٣) المولارية = (mg/L ÷ 1000) / الكتلة المولية = ${molarity.toExponential(3)} mol/L`,
    ],
    stepsEn: [
      `1) For dilute aqueous solutions: 1 ppm ≈ 1 mg/L = 1000 ppb`,
      `2) ${roundSig(ppm)} ppm = ${roundSig(ppb)} ppb = ${roundSig(mgPerL)} mg/L`,
      `3) Molarity = (${roundSig(mgPerL)} / 1000) / ${molarMass} = ${molarity.toExponential(3)} M`,
    ],
  };
}

/**
 * pH / pOH & Henderson-Hasselbalch Buffer Equation
 */
export function calculateHendersonHasselbalch(
  pka: number,
  acidConc: number,
  conjBaseConc: number
): WorkedCalculation {
  if (acidConc <= 0 || conjBaseConc <= 0) {
    return {
      ok: false,
      errorAr: 'يجب أن يكون تركيز الحمض [HA] والقاعدة المرافقة [A⁻] أكبر من الصفر.',
      errorEn: '[HA] and [A-] must both be positive.',
      primaryLabelAr: 'الأس الهيدروجيني (pH)',
      primaryLabelEn: 'Buffer pH',
      primaryValue: '—',
      stepsAr: [],
      stepsEn: [],
    };
  }
  const ratio = conjBaseConc / acidConc;
  const logRatio = Math.log10(ratio);
  const ph = pka + logRatio;
  const poh = 14 - ph;
  const hPlus = Math.pow(10, -ph);

  return {
    ok: true,
    primaryLabelAr: 'الأس الهيدروجيني للمحلول المنظم (pH / pOH)',
    primaryLabelEn: 'Buffer pH / pOH',
    primaryValue: `pH = ${roundSig(ph, 3)} · pOH = ${roundSig(poh, 3)}`,
    stepsAr: [
      `١) معادلة هندرسون-هاسلبالخ: pH = pKa + log₁₀([A⁻] / [HA])`,
      `٢) نسبة القاعدة للحمض = ${conjBaseConc} / ${acidConc} = ${roundSig(ratio, 4)} (log = ${roundSig(logRatio, 3)})`,
      `٣) pH = ${pka} + (${roundSig(logRatio, 3)}) = ${roundSig(ph, 3)} | pOH = 14 − pH = ${roundSig(poh, 3)}`,
      `٤) تركيز [H⁺] = 10^(-pH) = ${hPlus.toExponential(2)} M`,
    ],
    stepsEn: [
      `1) Henderson-Hasselbalch: pH = pKa + log10([A-] / [HA])`,
      `2) Ratio [A-]/[HA] = ${roundSig(ratio, 4)} (log = ${roundSig(logRatio, 3)})`,
      `3) pH = ${roundSig(ph, 3)} | pOH = ${roundSig(poh, 3)} | [H+] = ${hPlus.toExponential(2)} M`,
    ],
  };
}

/**
 * Beer-Lambert Law: A = ε * b * c
 */
export function calculateBeerLambert(
  epsilon: number,
  pathLengthCm: number,
  concentrationM: number
): WorkedCalculation {
  if (epsilon <= 0 || pathLengthCm <= 0 || concentrationM < 0) {
    return {
      ok: false,
      errorAr: 'أدخل معامل امتصاص (ε) وطول مسار (b) موجبين وتركيزاً صحيحاً.',
      errorEn: 'Enter positive ε, path length b, and non-negative concentration.',
      primaryLabelAr: 'الامتصاصية (A)',
      primaryLabelEn: 'Absorbance (A)',
      primaryValue: '—',
      stepsAr: [],
      stepsEn: [],
    };
  }
  const absorbance = epsilon * pathLengthCm * concentrationM;
  const transmittancePct = 100 * Math.pow(10, -absorbance);

  return {
    ok: true,
    primaryLabelAr: 'الامتصاصية (A) والنفاذية (%T)',
    primaryLabelEn: 'Absorbance (A) & %T',
    primaryValue: `A = ${roundSig(absorbance, 4)} · %T = ${roundSig(transmittancePct, 2)}%`,
    stepsAr: [
      `١) قانون بير-لامبرت: A = ε · b · c`,
      `٢) A = ${epsilon} × ${pathLengthCm} × ${concentrationM} = ${roundSig(absorbance, 4)}`,
      `٣) النفاذية المئوية %T = 100 × 10^(-A) = ${roundSig(transmittancePct, 2)}%`,
    ],
    stepsEn: [
      `1) Beer-Lambert Law: A = ε · b · c`,
      `2) A = ${epsilon} × ${pathLengthCm} × ${concentrationM} = ${roundSig(absorbance, 4)}`,
      `3) Transmittance %T = 100 × 10^(-A) = ${roundSig(transmittancePct, 2)}%`,
    ],
  };
}
