// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { Suspense, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { fisherYatesShuffle } from '../../utils/shuffle';

const LazyMolecule3DLabView = lazyWithRetry(() =>
  import('./Molecule3DLabView').then((m) => ({ default: m.Molecule3DLabView }))
);
import { ORGANIC_FAMILIES, type OrganicFamilyDef } from './data/organicChemistryData';
import { OrganicStructureSvg } from './components/OrganicStructureSvg';
import { ENVIRONMENTAL_TOPICS } from './data/environmentalChemistryData';
import { SCIENTIFIC_ROOTS } from './data/scientificRootsData';
import {
  calculateBeerLambert,
  calculateDilution,
  calculateHendersonHasselbalch,
  calculateMolarity,
  convertPpmPpb,
} from './engine/chemCalculators';
import { RescueHelpButton } from '../../components/RescueSheetModal';
import { useThemeStore } from '../gamification/themeStore';
import { recordGoalActivity } from '../gamification/goalsEngine';

export const SCIENCE_PROGRESS_STORAGE_KEY = 'tb.scienceProgress.v1';

interface ScienceProgressState {
  exploredFamilies: string[];
  completedEnvTopics: string[];
  decodedRoots: string[];
}

function loadScienceProgress(): ScienceProgressState {
  try {
    const raw = localStorage.getItem(SCIENCE_PROGRESS_STORAGE_KEY);
    if (!raw) return { exploredFamilies: [], completedEnvTopics: [], decodedRoots: [] };
    const parsed = JSON.parse(raw) as Partial<ScienceProgressState>;
    return {
      exploredFamilies: Array.isArray(parsed.exploredFamilies) ? parsed.exploredFamilies : [],
      completedEnvTopics: Array.isArray(parsed.completedEnvTopics) ? parsed.completedEnvTopics : [],
      decodedRoots: Array.isArray(parsed.decodedRoots) ? parsed.decodedRoots : [],
    };
  } catch {
    return { exploredFamilies: [], completedEnvTopics: [], decodedRoots: [] };
  }
}

function saveScienceProgress(state: ScienceProgressState): void {
  try {
    localStorage.setItem(SCIENCE_PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function renderChemicalEquation(eq: string): React.ReactNode {
  const regex = /[—-]\(([^)]+)\)[→>]/g;
  if (!regex.test(eq)) return eq;
  regex.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = regex.exec(eq)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<React.Fragment key={`t-${idx++}`}>{eq.slice(lastIndex, match.index)}</React.Fragment>);
    }
    parts.push(
      <span
        key={`a-${idx++}`}
        dir="ltr"
        style={{ unicodeBidi: 'isolate' }}
        className="inline-flex flex-col items-center align-middle mx-1.5 leading-none"
      >
        <span className="text-[10px] font-bold" style={{ color: 'var(--gold)' }}>
          {match[1]}
        </span>
        <span className="text-sm font-black -mt-0.5" style={{ color: 'var(--accent)' }}>
          ⟶
        </span>
      </span>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < eq.length) {
    parts.push(<React.Fragment key={`t-${idx++}`}>{eq.slice(lastIndex)}</React.Fragment>);
  }
  return parts;
}

/**
 * Isolates LTR chemical formulas, ions, inequalities, IUPAC suffixes, and numeric expressions
 * inside Arabic RTL prose so charges (Ca²⁺, NO₂⁺), inequalities (pH < 5.6, > 180 mg/L),
 * and suffixes (-ane, -ene) never flip order in Android/WebKit bidi layout.
 */
const SCI_LTR_TOKEN_RE =
  /(\((?:pH|pOH|pKa[₁₂]?)\s*[<>≤≥≈=]\s*[\d.]+(?:\s*[–-]\s*[\d.]+)?\)|\((?:DO|BOD₅?|COD|CaCO₃|CO₂|O₃|EDTA|Speciation|Hardness|Coagulation|Eutrophication|Biomagnification|Phytoremediation|Chelation\/EDTA|H₂CO₃\s*\/\s*HCO₃⁻|HCO₃⁻\s*\/\s*CO₃²⁻)\)|(?:BOD₅?|BOD)\s*\/\s*COD(?:\s*[<>≤≥≈=]\s*[\d.]+)?|(?:pH|pOH|pKa[₁₂]?)\s*[<>≤≥≈=]\s*[\d.]+(?:\s*[–-]\s*[\d.]+)?|[<>≤≥≈]\s*[\d.]+(?:\s*(?:mg\/L|µg\/L|g\/mol|mol\/L|ppm|ppb|km|mL|L|M))?|\b\d+\s*\/\s*\d+\b|\b\d+-[a-z][a-z0-9-]*\b|-[0-9]?-?(?:ane|ene|yne|ol|al|one|oic acid|oate|amine|amide|yl)\b|\b(?:meth|eth|prop|but|pent|hex|hept|oct|cyclo|iso|tert|sec|ortho|meta|para|chloro|bromo|fluoro|iodo|hydroxy|amino|nitro|oxo|alkoxy|methoxy|ethoxy)-|\bR-(?:OH|COOH|CHO|COOR|CONH₂|NH₂|X|O-R'|CO-R')\b|C[=≡–-]C|C=O|[A-Z][a-z]?(?:[₀-₉0-9]+)?(?:\([A-Z0-9a-z]+\))?[²³⁴]?[⁺⁻]+|Cr\((?:VI|III)\)(?:\s*≫\s*Cr\((?:VI|III)\))?|(?:BOD₅|BOD|COD|DO|UV-B|UV|CFCs|NOₓ|SOₓ|VOCs|EDTA⁴⁻|H₂CO₃|H₂SO₄|HNO₃|HNO₂|H₃PO₄|HCl|Cl₂|NaCl|NH₃|CH₄|C₆H₆|CaCO₃|CO₂|SO₂|NO₂|O₃|N₂|O₂|H₂O|NaOH|PCC|KMnO₄|K₂Cr₂O₇|CₙH₂ₙ(?:[₊₋][₂2])?|\[A⁻\]|\[HA\]|\[H⁺\]))/g;

function renderScienceBidiText(text: string): React.ReactNode {
  if (!text) return text;
  const parts = text.split(SCI_LTR_TOKEN_RE);
  if (parts.length <= 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} dir="ltr" className="inline-block [unicode-bidi:isolate]">
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

function renderIupacAffix(raw: string): React.ReactNode {
  if (!raw) return raw;
  const match = raw.match(/^([^\u0600-\u06FF(]+?)(\s*\(.*\))?$/);
  if (match && match[1].trim()) {
    return (
      <>
        <span dir="ltr" className="inline-block [unicode-bidi:isolate]">
          {match[1].trim()}
        </span>
        {match[2] ? <> {renderScienceBidiText(match[2].trim())}</> : null}
      </>
    );
  }
  return /[\u0600-\u06FF]/.test(raw) ? (
    renderScienceBidiText(raw)
  ) : (
    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">
      {raw}
    </span>
  );
}

function renderCalculatorStepAr(step: string): React.ReactNode {
  // Split Arabic prose from strictly non-Arabic LTR mathematical expressions so Arabic words
  // NEVER enter a monospace or LTR span (prevents tofu boxes and mirrored operators).
  const mathExprRe =
    /((?:M₁\s*V₁\s*=\s*M₂\s*V₂|M₁V₁\s*=\s*M₂V₂|(?:V₁|M₁|M₂|V₂|[nVMAB]|pH|pOH|%T|\[H⁺\]|1\s*ppm)\s*[=≈]\s*[^\u0600-\u06FF،\n]+|\(\s*mg\/L[^)\u0600-\u06FF]*\)|\d+(?:\.\d+)?(?:e[+-]?\d+)?\s*(?:[/*×÷+\-]\s*\d+(?:\.\d+)?\s*)*(?:=\s*[\d.eE+\-]+\s*)?(?:mol\/L|mg\/L|µg\/L|g\/mol|ppm|ppb|mL|mol|L|M|%)(?:\s*\([^)\u0600-\u06FF]+\))?|\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?(?:\s*=\s*[\d.eE+\-]+(?:\s*(?:mol\/L|mg\/L|µg\/L|g\/mol|ppm|ppb|mL|mol|L|M))?)?))/g;
  const parts = step.split(mathExprRe);
  if (parts.length <= 1) {
    return (
      <p key={step} dir="rtl" className="font-arabic leading-relaxed [unicode-bidi:isolate]">
        {renderScienceBidiText(step)}
      </p>
    );
  }
  return (
    <p key={step} className="font-arabic leading-relaxed">
      {parts.map((part, idx) =>
        idx % 2 === 1 && part.trim().length > 0 && !/[\u0600-\u06FF]/.test(part) ? (
          <span
            key={idx}
            dir="ltr"
            className="inline-block [unicode-bidi:isolate] font-sans-en font-black text-[11px] sm:text-xs px-1.5 py-0.5 mx-0.5 rounded-lg bg-black/10 dark:bg-white/5 tabular-nums"
          >
            {part.trim()}
          </span>
        ) : (
          <React.Fragment key={idx}>{renderScienceBidiText(part)}</React.Fragment>
        )
      )}
    </p>
  );
}

export interface SciencePlusViewProps {
  isArabic: boolean;
  onBack: () => void;
  onOpenModules?: () => void;
  onOpenRescue?: () => void;
  onOpenSettings?: () => void;
  onToast?: (ar: string, en: string) => void;
}

type ScienceTab = 'organic' | 'lab3d' | 'environmental' | 'roots' | 'calculators';

export const SciencePlusView: React.FC<SciencePlusViewProps> = ({
  isArabic,
  onBack,
  onOpenModules,
  onOpenRescue,
  onOpenSettings,
  onToast,
}) => {
  const { isDark, toggleLightDark } = useThemeStore();
  const [tab, setTab] = useState<ScienceTab>('organic');
  const [progress, setProgress] = useState<ScienceProgressState>(() => loadScienceProgress());

  // Tab 1: Organic Chemistry state
  const [selectedFamily, setSelectedFamily] = useState<OrganicFamilyDef>(ORGANIC_FAMILIES[0]);

  // Tab 2: Environmental Chemistry Quiz state
  const shuffledEnvOptionOrder = useMemo(() => {
    const map: Record<string, number[]> = {};
    for (const topic of ENVIRONMENTAL_TOPICS) {
      map[topic.id] = fisherYatesShuffle(topic.quickCheck.optionsAr.map((_, idx) => idx));
    }
    return map;
  }, []);

  const [envAnswers, setEnvAnswers] = useState<Record<string, number>>({});

  // Tab 3: Root-Breaker search state
  const [rootQuery, setRootQuery] = useState('');

  // Tab 4: Calculators state
  const [calcMode, setCalcMode] = useState<'molarity' | 'dilution' | 'ppm' | 'buffer' | 'beer'>('molarity');
  const [massG, setMassG] = useState('5.844');
  const [molarMass, setMolarMass] = useState('58.44');
  const [volMl, setVolMl] = useState('500');
  const [m1, setM1] = useState('2.0');
  const [m2, setM2] = useState('0.25');
  const [v2, setV2] = useState('250');
  const [ppmVal, setPpmVal] = useState('12.5');
  const [ppmUnit, setPpmUnit] = useState<'ppm' | 'ppb'>('ppm');
  const [pka, setPka] = useState('4.76');
  const [acidC, setAcidC] = useState('0.1');
  const [baseC, setBaseC] = useState('0.2');
  const [epsilon, setEpsilon] = useState('1200');
  const [pathCm, setPathCm] = useState('1');
  const [concM, setConcM] = useState('0.0005');

  const markExploredFamily = (family: OrganicFamilyDef) => {
    setSelectedFamily(family);
    if (!progress.exploredFamilies.includes(family.id)) {
      const next: ScienceProgressState = {
        ...progress,
        exploredFamilies: [...progress.exploredFamilies, family.id],
      };
      setProgress(next);
      saveScienceProgress(next);
      recordGoalActivity('science', 1);
    }
  };

  const handleEnvQuizAnswer = (topicId: string, chosenIdx: number, correctIdx: number) => {
    setEnvAnswers((prev) => ({ ...prev, [topicId]: chosenIdx }));
    if (chosenIdx === correctIdx && !progress.completedEnvTopics.includes(topicId)) {
      const next: ScienceProgressState = {
        ...progress,
        completedEnvTopics: [...progress.completedEnvTopics, topicId],
      };
      setProgress(next);
      saveScienceProgress(next);
      recordGoalActivity('science', 1);
      onToast?.('⚗️ إجابة علمية دقيقة! +1 في هدف علوم+', '⚗️ Accurate scientific answer! +1 Science+ goal');
    }
  };

  const filteredRoots = useMemo(() => {
    const q = rootQuery.trim().toLowerCase();
    if (!q) return SCIENTIFIC_ROOTS;
    return SCIENTIFIC_ROOTS.filter(
      (r) =>
        r.root.toLowerCase().includes(q) ||
        r.exampleTerm.toLowerCase().includes(q) ||
        r.meaningAr.includes(q) ||
        r.meaningEn.toLowerCase().includes(q)
    );
  }, [rootQuery]);

  const calcResult = useMemo(() => {
    switch (calcMode) {
      case 'molarity':
        return calculateMolarity(Number(massG), Number(molarMass), Number(volMl));
      case 'dilution':
        return calculateDilution(Number(m1), Number(m2), Number(v2));
      case 'ppm':
        return convertPpmPpb(Number(ppmVal), ppmUnit, Number(molarMass) || 58.44);
      case 'buffer':
        return calculateHendersonHasselbalch(Number(pka), Number(acidC), Number(baseC));
      case 'beer':
        return calculateBeerLambert(Number(epsilon), Number(pathCm), Number(concM));
    }
  }, [calcMode, massG, molarMass, volMl, m1, m2, v2, ppmVal, ppmUnit, pka, acidC, baseC, epsilon, pathCm, concM]);

  return (
    <div
      data-testid="science-plus-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Top Sticky Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md pt-safe"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-5 py-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="science-back-btn"
                onClick={onBack}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black truncate" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'علوم+ · رفيق كلية العلوم' : 'Science+ · Chemistry Buddy'}
                </h1>
                <p className="text-[11px] sm:text-xs font-semibold truncate" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? (
                    <>
                      كيمياء عضوية وبيئية ·{' '}
                      <span dir="ltr" className="inline-block tabular-nums [unicode-bidi:isolate]">
                        {progress.exploredFamilies.length} / {ORGANIC_FAMILIES.length}
                      </span>{' '}
                      عائلة
                    </>
                  ) : (
                    <>
                      Organic &amp; Environmental Chem ·{' '}
                      <span dir="ltr" className="inline-block tabular-nums [unicode-bidi:isolate]">
                        {progress.exploredFamilies.length} / {ORGANIC_FAMILIES.length}
                      </span>{' '}
                      families
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenModules && (
                <button
                  type="button"
                  onClick={onOpenModules}
                  className="min-h-[48px] px-2.5 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <Plus size={15} style={{ color: 'var(--accent)' }} />
                  <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="science-theme-toggle"
                onClick={toggleLightDark}
                aria-label={isArabic ? 'تبديل الثيم' : 'Toggle theme'}
                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--gold)' }}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              {onOpenSettings && (
                <button
                  type="button"
                  data-testid="science-settings-btn"
                  onClick={onOpenSettings}
                  aria-label={isArabic ? 'الإعدادات' : 'Settings'}
                  className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <Settings size={18} />
                </button>
              )}
              {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} className="!min-h-[48px] !min-w-[48px] !h-12 !w-12 !px-0" />}
            </div>
          </div>

          {/* Single-Row Scrollable Mode Tabs (Clean, Zero-Clutter Above the Fold) */}
          <nav
            aria-label={isArabic ? 'أقسام علوم+' : 'Science+ sections'}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-2xl border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {(
              [
                { id: 'organic', ar: 'عضوية', en: 'Organic', Icon: Atom },
                { id: 'lab3d', ar: 'مختبر 3D', en: '3D Lab', Icon: Box },
                { id: 'environmental', ar: 'بيئية', en: 'Env Chem', Icon: Droplets },
                { id: 'roots', ar: 'المصطلحات', en: 'Roots', Icon: BookOpen },
                { id: 'calculators', ar: 'حاسبات', en: 'Calcs', Icon: Calculator },
              ] as const
            ).map(({ id, ar, en, Icon }) => (
              <button
                key={id}
                type="button"
                data-testid={`science-tab-${id}`}
                onClick={() => setTab(id)}
                className="min-h-[48px] px-3.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition sm:flex-1"
                style={
                  tab === id
                    ? { backgroundColor: isDark ? '#065F46' : '#047857', color: '#FFFFFF' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <Icon size={15} className="shrink-0" />
                <span>{isArabic ? ar : en}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-5 py-4 space-y-4">
        {/* =============================================================== */}
        {/* TAB 1: INTERACTIVE ORGANIC CHEMISTRY NAVIGATOR                  */}
        {/* =============================================================== */}
        {tab === 'organic' && (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              {ORGANIC_FAMILIES.map((fam) => {
                const active = selectedFamily.id === fam.id;
                const explored = progress.exploredFamilies.includes(fam.id);
                return (
                  <button
                    key={fam.id}
                    type="button"
                    data-testid={`organic-family-${fam.id}`}
                    onClick={() => markExploredFamily(fam)}
                    className="min-h-[48px] px-3.5 rounded-full border text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                        : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                    }
                  >
                    <span>{isArabic ? fam.nameAr : fam.nameEn}</span>
                    {explored && !active && <CheckCircle2 size={12} style={{ color: 'var(--accent)' }} />}
                  </button>
                );
              })}
            </div>

            {/* Selected Functional Group Detail Card */}
            <div className="tb-card-elevated rounded-3xl p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 min-w-0 flex-1">
                  <span
                    dir="ltr"
                    className="text-xs font-black px-2.5 py-0.5 rounded-full inline-block"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', unicodeBidi: 'isolate' }}
                  >
                    {selectedFamily.generalFormula} · {selectedFamily.hybridization}
                  </span>
                  <h2 className="text-xl font-black" style={{ color: 'var(--ink)' }}>
                    {isArabic ? (
                      <>
                        {selectedFamily.nameAr}{' '}
                        <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="inline-block">
                          ({selectedFamily.nameEn})
                        </span>
                      </>
                    ) : (
                      selectedFamily.nameEn
                    )}
                  </h2>
                  <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">
                      {selectedFamily.functionalGroup}
                    </span>{' '}
                    · {isArabic ? renderScienceBidiText(selectedFamily.polarityAr) : selectedFamily.polarityEn}
                  </p>
                </div>

                <div
                  className="p-3 rounded-2xl border shrink-0 w-full sm:w-auto"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <OrganicStructureSvg familyId={selectedFamily.id} />
                </div>
              </div>

              {/* IUPAC Naming Decoder */}
              <div
                className="p-4 rounded-2xl border space-y-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black flex items-center gap-1.5" style={{ color: 'var(--gold)' }}>
                    <Sparkles size={14} />
                    <span>{isArabic ? 'مفكك تسمية IUPAC:' : 'IUPAC Naming Decoder:'}</span>
                  </span>
                  <code dir="ltr" className="text-sm font-black px-2.5 py-0.5 rounded-lg" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fever)', fontFamily: 'var(--font)', unicodeBidi: 'isolate' }}>
                    {selectedFamily.iupacExample}
                  </code>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <span dir="ltr" className="text-[10px] font-black block [unicode-bidi:isolate]" style={{ color: 'var(--ink-muted)' }}>Prefix</span>
                    <span className="font-bold inline-block">{renderIupacAffix(selectedFamily.iupacDecoder.prefix)}</span>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <span dir="ltr" className="text-[10px] font-black block [unicode-bidi:isolate]" style={{ color: 'var(--ink-muted)' }}>Parent Chain</span>
                    <span className="font-bold inline-block">{renderIupacAffix(selectedFamily.iupacDecoder.parent)}</span>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <span dir="ltr" className="text-[10px] font-black block [unicode-bidi:isolate]" style={{ color: 'var(--ink-muted)' }}>Suffix</span>
                    <span className="font-bold inline-block">{renderIupacAffix(selectedFamily.iupacDecoder.suffix)}</span>
                  </div>
                </div>
                <p className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  💡 {isArabic ? renderScienceBidiText(selectedFamily.iupacDecoder.noteAr) : selectedFamily.iupacDecoder.noteEn}
                </p>
              </div>

              {/* Key Reactions & Mechanisms */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'أهم التفاعلات والميكانيكية:' : 'Key Reactions & Mechanisms:'}
                </h3>
                {selectedFamily.reactions.map((rxn) => (
                  <div
                    key={rxn.equation}
                    className="p-3.5 rounded-2xl border space-y-1.5"
                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                  >
                    <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--accent)' }}>
                      {isArabic ? rxn.titleAr : rxn.titleEn}
                    </h4>
                    <code dir="ltr" className="block text-xs sm:text-sm font-black p-2 rounded-xl overflow-x-auto" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)', fontFamily: 'var(--font)', unicodeBidi: 'isolate' }}>
                      {renderChemicalEquation(rxn.equation)}
                    </code>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? renderScienceBidiText(rxn.mechanismAr) : rxn.mechanismEn}
                    </p>
                  </div>
                ))}
              </div>

              {/* Lab / Industrial Relevance */}
              <div className="p-3.5 rounded-2xl border flex items-start gap-2.5" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
                <FlaskConical size={18} style={{ color: 'var(--accent)' }} className="shrink-0 mt-0.5" />
                <div className="text-xs font-bold leading-relaxed">
                  <span className="font-black block" style={{ color: 'var(--accent)' }}>
                    {isArabic ? 'التطبيق المعملي والصناعي:' : 'Lab & Industrial Relevance:'}
                  </span>
                  <span>{isArabic ? renderScienceBidiText(selectedFamily.labRelevanceAr) : selectedFamily.labRelevanceEn}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: INTERACTIVE 3D MOLECULAR LAB (LAZY-LOADED)               */}
        {/* =============================================================== */}
        {tab === 'lab3d' && (
          <Suspense
            fallback={
              <div
                className="tb-card-elevated rounded-3xl p-8 text-center text-sm font-black"
                style={{ color: 'var(--ink-muted)' }}
              >
                {isArabic ? 'جارٍ تحميل المختبر ثلاثي الأبعاد...' : 'Loading 3D Molecular Lab...'}
              </div>
            }
          >
            <LazyMolecule3DLabView isArabic={isArabic} isDark={isDark} />
          </Suspense>
        )}

        {/* =============================================================== */}
        {/* TAB 2: ENVIRONMENTAL CHEMISTRY HUB                              */}
        {/* =============================================================== */}
        {tab === 'environmental' && (
          <div className="space-y-4">
            {ENVIRONMENTAL_TOPICS.map((topic) => {
              const selectedAns = envAnswers[topic.id];
              const isSolved = progress.completedEnvTopics.includes(topic.id);
              const rawOpts = isArabic ? topic.quickCheck.optionsAr : topic.quickCheck.optionsEn;
              const optionOrder = shuffledEnvOptionOrder[topic.id] ?? rawOpts.map((_, idx) => idx);

              return (
                <article key={topic.id} className="tb-card-elevated rounded-3xl p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
                      {isArabic ? renderScienceBidiText(topic.titleAr) : topic.titleEn}
                    </h2>
                    {isSolved && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-black shrink-0" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                        ✓ {isArabic ? 'مُتقَن' : 'Mastered'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? renderScienceBidiText(topic.summaryAr) : topic.summaryEn}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {topic.keyMetrics.map((m) => (
                      <div key={m.value} className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                        <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? renderScienceBidiText(m.labelAr) : m.labelEn}
                        </span>
                        <span className="text-sm font-black inline-block" style={{ color: 'var(--gold)' }}>
                          {/[\u0600-\u06FF]/.test(m.value) ? (
                            renderScienceBidiText(m.value)
                          ) : (
                            <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="inline-block">
                              {m.value}
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {topic.equations.map((rawEq) => {
                      const [eqCore, eqNoteAr] = rawEq.split(' :: ');
                      return (
                        <div key={rawEq} className="space-y-1">
                          <code dir="ltr" className="block text-xs font-black p-2.5 rounded-xl border overflow-x-auto" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', fontFamily: 'var(--font)', unicodeBidi: 'isolate' }}>
                            {renderChemicalEquation(eqCore)}
                          </code>
                          {isArabic && eqNoteAr && (
                            <p className="text-[11px] font-bold px-1" style={{ color: 'var(--ink-muted)' }}>
                              {renderScienceBidiText(eqNoteAr)}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                    🇪🇬 {isArabic ? renderScienceBidiText(topic.egRelevanceAr) : topic.egRelevanceEn}
                  </p>

                  {/* Quick Exam Check */}
                  <div className="p-3.5 rounded-2xl border space-y-2" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                    <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                      {isArabic ? 'اختبر فهمك:' : 'Quick Check:'}{' '}
                      {isArabic ? renderScienceBidiText(topic.quickCheck.questionAr) : topic.quickCheck.questionEn}
                    </h3>
                    <div className="space-y-1.5">
                      {optionOrder.map((origIdx) => {
                        const opt = rawOpts[origIdx];
                        const chosen = selectedAns === origIdx;
                        const isCorrect = origIdx === topic.quickCheck.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleEnvQuizAnswer(topic.id, origIdx, topic.quickCheck.correctIndex)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border text-start text-xs font-bold cursor-pointer"
                            style={
                              chosen
                                ? isCorrect
                                  ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }
                                  : { backgroundColor: 'rgba(244,63,94,0.14)', borderColor: '#F43F5E', color: 'var(--ink)' }
                                : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                            }
                          >
                            {isArabic ? renderScienceBidiText(opt) : opt}
                          </button>
                        );
                      })}
                    </div>
                    {selectedAns !== undefined && (
                      <p className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                        💡 {renderScienceBidiText(topic.quickCheck.explanationAr)}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 3: SCIENTIFIC TERM ROOT-BREAKER                             */}
        {/* =============================================================== */}
        {tab === 'roots' && (
          <div className="space-y-4">
            <div className="relative">
              <Search size={18} className="absolute top-1/2 -translate-y-1/2 start-4 opacity-60" />
              <input
                type="search"
                data-testid="science-roots-search"
                value={rootQuery}
                onChange={(e) => setRootQuery(e.target.value)}
                placeholder={isArabic ? 'ابحث عن جذر أو مصطلح مثل hydro أو lysis أو chelat...' : 'Search root or term (e.g., hydro, lysis, ortho)...'}
                className="w-full min-h-[50px] ps-11 pe-4 rounded-2xl border text-sm font-bold outline-none"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredRoots.map((entry) => (
                <div key={entry.id} className="tb-card-elevated rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <code dir="ltr" className="text-base font-black inline-block" style={{ color: 'var(--accent)', fontFamily: 'var(--font)', unicodeBidi: 'isolate' }}>
                      {entry.root}
                    </code>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--gold)' }}>
                      {entry.origin}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                      {isArabic ? entry.meaningAr : entry.meaningEn}
                    </div>
                    <div dir="ltr" className="text-xs font-bold inline-block" style={{ color: 'var(--fever)', unicodeBidi: 'isolate' }}>
                      e.g. {entry.exampleTerm}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {entry.breakdownParts.map((part) => (
                      <span
                        key={part.part}
                        className="px-2.5 py-1 rounded-xl border text-[11px] font-black"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                      >
                        <span dir="ltr" style={{ color: 'var(--gold)', unicodeBidi: 'isolate' }} className="inline-block">
                          {part.part}
                        </span>{' '}
                        <span style={{ color: 'var(--ink-muted)' }}>= {part.meaningAr}</span>
                      </span>
                    ))}
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? renderScienceBidiText(entry.chemistryNoteAr) : entry.chemistryNoteEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 4: DETERMINISTIC LAB & EXAM CALCULATORS                     */}
        {/* =============================================================== */}
        {tab === 'calculators' && (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              {(
                [
                  { id: 'molarity', ar: 'المولارية (M)', en: 'Molarity' },
                  { id: 'dilution', ar: 'التخفيف M₁V₁', en: 'Dilution' },
                  { id: 'ppm', ar: 'ppm ↔ ppb', en: 'ppm / ppb' },
                  { id: 'buffer', ar: 'pH / Buffer', en: 'pH / Buffer' },
                  { id: 'beer', ar: 'بير-لامبرت A=εbc', en: 'Beer-Lambert' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`science-calc-${c.id}`}
                  onClick={() => setCalcMode(c.id)}
                  className="min-h-[48px] px-3.5 rounded-full border text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                  style={
                    calcMode === c.id
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                  }
                >
                  {isArabic ? renderScienceBidiText(c.ar) : c.en}
                </button>
              ))}
            </div>

            <div className="tb-card-elevated rounded-3xl p-5 space-y-4">
              {calcMode === 'molarity' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    <span>{isArabic ? 'الكتلة (جم)' : 'Mass (g)'}</span>
                    <input dir="ltr" type="number" step="any" value={massG} onChange={(e) => setMassG(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span>
                      {isArabic ? (
                        <>
                          الكتلة المولية <span dir="ltr" className="inline-block [unicode-bidi:isolate]">(g/mol)</span>
                        </>
                      ) : (
                        'Molar Mass (g/mol)'
                      )}
                    </span>
                    <input dir="ltr" type="number" step="any" value={molarMass} onChange={(e) => setMolarMass(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span>
                      {isArabic ? (
                        <>
                          الحجم <span dir="ltr" className="inline-block [unicode-bidi:isolate]">(mL)</span>
                        </>
                      ) : (
                        'Volume (mL)'
                      )}
                    </span>
                    <input dir="ltr" type="number" step="any" value={volMl} onChange={(e) => setVolMl(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                </div>
              )}

              {calcMode === 'dilution' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">M₁ (Stock M)</span>
                    <input dir="ltr" type="number" step="any" value={m1} onChange={(e) => setM1(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">M₂ (Target M)</span>
                    <input dir="ltr" type="number" step="any" value={m2} onChange={(e) => setM2(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">V₂ (Target mL)</span>
                    <input dir="ltr" type="number" step="any" value={v2} onChange={(e) => setV2(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                </div>
              )}

              {calcMode === 'ppm' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    <span>{isArabic ? 'التركيز' : 'Concentration'}</span>
                    <input dir="ltr" type="number" step="any" value={ppmVal} onChange={(e) => setPpmVal(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span>{isArabic ? 'الوحدة' : 'Unit'}</span>
                    <select dir="ltr" value={ppmUnit} onChange={(e) => setPpmUnit(e.target.value as 'ppm' | 'ppb')} className="w-full min-h-[46px] px-3 rounded-xl border font-black" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                      <option value="ppm">ppm (mg/L)</option>
                      <option value="ppb">ppb (µg/L)</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span>{isArabic ? 'الكتلة المولية (اختياري)' : 'Molar Mass (g/mol)'}</span>
                    <input dir="ltr" type="number" step="any" value={molarMass} onChange={(e) => setMolarMass(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                </div>
              )}

              {calcMode === 'buffer' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">pKa</span>
                    <input dir="ltr" type="number" step="any" value={pka} onChange={(e) => setPka(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">[HA] (Acid M)</span>
                    <input dir="ltr" type="number" step="any" value={acidC} onChange={(e) => setAcidC(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">[A⁻] (Base M)</span>
                    <input dir="ltr" type="number" step="any" value={baseC} onChange={(e) => setBaseC(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                </div>
              )}

              {calcMode === 'beer' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">ε (L·mol⁻¹·cm⁻¹)</span>
                    <input dir="ltr" type="number" step="any" value={epsilon} onChange={(e) => setEpsilon(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">b (Path cm)</span>
                    <input dir="ltr" type="number" step="any" value={pathCm} onChange={(e) => setPathCm(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    <span dir="ltr" className="inline-block [unicode-bidi:isolate]">c (mol/L)</span>
                    <input dir="ltr" type="number" step="any" value={concM} onChange={(e) => setConcM(e.target.value)} className="w-full min-h-[46px] px-3 rounded-xl border font-black tabular-nums" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }} />
                  </label>
                </div>
              )}

              {/* Worked Output */}
              {calcResult.ok ? (
                <div className="p-4 rounded-2xl border space-y-2.5" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
                  <div className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                    {isArabic ? calcResult.primaryLabelAr : calcResult.primaryLabelEn}
                  </div>
                  <div dir="ltr" data-testid="science-calc-result" className="text-xl font-black tabular-nums" style={{ color: 'var(--ink)' }}>
                    {calcResult.primaryValue}
                  </div>
                  <div className="space-y-1.5 pt-2 border-t text-xs font-bold" style={{ borderColor: 'var(--border)', color: 'var(--ink)' }}>
                    {(isArabic ? calcResult.stepsAr : calcResult.stepsEn).map((step) =>
                      isArabic ? (
                        renderCalculatorStepAr(step)
                      ) : (
                        <p key={step} dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                          {step}
                        </p>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl border border-rose-500/40 bg-rose-500/12 text-xs font-bold text-rose-400">
                  {isArabic ? calcResult.errorAr : calcResult.errorEn}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
