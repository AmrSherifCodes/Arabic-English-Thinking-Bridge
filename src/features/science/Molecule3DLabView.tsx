// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  buildAnilinePhosphateState,
  ELEMENTS,
  formatHybridization,
  MOLECULE_CATEGORIES,
  MOLECULES_3D,
  type ElementSymbol,
  type Molecule3D,
  type MoleculeCategory,
} from './molecules3D';
import { Molecule3DCanvas, type RenderMode3D } from './Molecule3DCanvas';

export interface Molecule3DLabViewProps {
  isArabic: boolean;
  isDark: boolean;
}

const LTR_ISOLATE: React.CSSProperties = { unicodeBidi: 'isolate' };
const HIDE_SCROLLBAR_CLASS =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden';

export const Molecule3DLabView: React.FC<Molecule3DLabViewProps> = ({ isArabic, isDark }) => {
  const [category, setCategory] = useState<'all' | MoleculeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('aniline-phosphate');
  const [renderMode, setRenderMode] = useState<RenderMode3D>('ball-stick');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [selectedAtomIndex, setSelectedAtomIndex] = useState<number | null>(null);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Progressive disclosure states
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [viewPopoverOpen, setViewPopoverOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  // Live 3D reaction slider state for Aniline + H₃PO₄ ⇄ Aniline Phosphate (0..100)
  const [reactionPct, setReactionPct] = useState<number>(100);
  const [isPlayingReaction, setIsPlayingReaction] = useState<boolean>(false);

  const dockContainerRef = useRef<HTMLDivElement | null>(null);

  const handleUserInteract = useCallback(() => {
    setHasInteracted(true);
    setViewPopoverOpen(false);
  }, []);

  const filteredMolecules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOLECULES_3D.filter((mol) => {
      if (category !== 'all' && mol.category !== category) return false;
      if (!q) return true;
      return (
        mol.nameAr.toLowerCase().includes(q) ||
        mol.nameEn.toLowerCase().includes(q) ||
        mol.formula.toLowerCase().includes(q) ||
        mol.plainFormula.toLowerCase().includes(q) ||
        mol.iupac.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const selectedIndex = useMemo(() => {
    const idx = MOLECULES_3D.findIndex((m) => m.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [selectedId]);

  const selectedMolecule: Molecule3D = MOLECULES_3D[selectedIndex];

  // Close overlays on Escape or Android hardware back
  useEffect(() => {
    if (!pickerOpen && !viewPopoverOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickerOpen) setPickerOpen(false);
        else if (viewPopoverOpen) setViewPopoverOpen(false);
      }
    };
    const onHardwareBack = (e: Event) => {
      if (pickerOpen) {
        e.preventDefault();
        setPickerOpen(false);
      } else if (viewPopoverOpen) {
        e.preventDefault();
        setViewPopoverOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [pickerOpen, viewPopoverOpen]);

  // Close View popover when clicking outside the dock
  useEffect(() => {
    if (!viewPopoverOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dockContainerRef.current && !dockContainerRef.current.contains(e.target as Node)) {
        setViewPopoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [viewPopoverOpen]);

  // Animate reaction slider smoothly when playing
  useEffect(() => {
    if (!isPlayingReaction || !selectedMolecule.hasReactionSlider) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setReactionPct((prev) => {
        const next = prev + dt * 28;
        if (next >= 100) {
          setIsPlayingReaction(false);
          return 100;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingReaction, selectedMolecule.hasReactionSlider]);

  // Resolve current atoms & bonds (live-interpolated for Aniline Phosphate)
  const { atoms, bonds } = useMemo(() => {
    if (selectedMolecule.hasReactionSlider) {
      return buildAnilinePhosphateState(reactionPct / 100);
    }
    return { atoms: selectedMolecule.atoms, bonds: selectedMolecule.bonds };
  }, [selectedMolecule, reactionPct]);

  const selectedAtom = selectedAtomIndex !== null ? atoms[selectedAtomIndex] ?? null : null;
  const selectedElementMeta = selectedAtom ? ELEMENTS[selectedAtom.element] : null;

  const handleSelectMolecule = (mol: Molecule3D) => {
    setSelectedId(mol.id);
    setSelectedAtomIndex(null);
    setZoom(1);
    setResetSignal((n) => n + 1);
    setIsPlayingReaction(false);
    setPickerOpen(false);
    setViewPopoverOpen(false);
    if (mol.hasReactionSlider) {
      setReactionPct(100);
    }
  };

  const handleStepMolecule = (delta: -1 | 1) => {
    const nextIdx = (selectedIndex + delta + MOLECULES_3D.length) % MOLECULES_3D.length;
    handleSelectMolecule(MOLECULES_3D[nextIdx]);
  };

  const handleResetView = () => {
    setZoom(1);
    setResetSignal((n) => n + 1);
  };

  const handleTogglePlayReaction = () => {
    if (isPlayingReaction) {
      setIsPlayingReaction(false);
    } else {
      if (reactionPct >= 99) {
        setReactionPct(0);
      }
      setIsPlayingReaction(true);
    }
  };

  const presentElements = useMemo(() => {
    const seen = new Set<ElementSymbol>();
    for (const a of atoms) seen.add(a.element);
    return Array.from(seen);
  }, [atoms]);

  const glassSurfaceStyle: React.CSSProperties = {
    backgroundColor: isDark ? 'rgba(9, 14, 24, 0.72)' : 'rgba(255, 255, 255, 0.82)',
    borderColor: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.1)',
    color: 'var(--ink)',
  };

  return (
    <div data-testid="science-3d-lab" className="space-y-3 min-w-0 max-w-full overflow-x-clip">
      {/* 1. Single Centered Top Molecule Picker Bar */}
      <div className="flex justify-center min-w-0">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-2xl border max-w-full min-w-0 w-full sm:w-auto"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            type="button"
            data-testid="molecule-prev-btn"
            onClick={() => handleStepMolecule(-1)}
            aria-label={isArabic ? 'الجزيء السابق' : 'Previous molecule'}
            className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer tb-pressable transition"
            style={{ color: 'var(--ink)' }}
          >
            <ChevronLeft size={18} className="rtl:rotate-180" />
          </button>

          <button
            type="button"
            data-testid="molecule-picker-trigger"
            onClick={() => {
              setViewPopoverOpen(false);
              setPickerOpen(true);
            }}
            aria-haspopup="dialog"
            aria-expanded={pickerOpen}
            className="flex-1 sm:flex-initial min-h-[48px] px-3 rounded-xl flex items-center justify-center gap-1.5 min-w-0 cursor-pointer tb-pressable transition"
            style={{ color: 'var(--ink)' }}
          >
            <span className="text-xs sm:text-sm font-black truncate">
              {isArabic ? selectedMolecule.nameAr : selectedMolecule.nameEn}
            </span>
            <span className="opacity-40 shrink-0">·</span>
            <span
              dir="ltr"
              style={{ ...LTR_ISOLATE, color: 'var(--accent)' }}
              className="text-xs sm:text-sm font-black whitespace-nowrap shrink-0"
            >
              {selectedMolecule.formula}
            </span>
            <span
              dir="ltr"
              style={{ ...LTR_ISOLATE, color: 'var(--ink-muted)' }}
              className="text-[11px] font-bold tabular-nums shrink-0"
            >
              ({MOLECULES_3D.length})
            </span>
            <ChevronDown size={15} className="opacity-65 shrink-0" />
          </button>

          <button
            type="button"
            data-testid="molecule-next-btn"
            onClick={() => handleStepMolecule(1)}
            aria-label={isArabic ? 'الجزيء التالي' : 'Next molecule'}
            className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer tb-pressable transition"
            style={{ color: 'var(--ink)' }}
          >
            <ChevronRight size={18} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* 2. Hero 3D Studio Viewport with Minimal Floating Glass HUD */}
      <div
        className="relative w-full h-[420px] sm:h-[480px] min-h-[380px] sm:min-h-[460px] rounded-3xl border overflow-hidden shadow-sm"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
        }}
      >
        <Molecule3DCanvas
          atoms={atoms}
          bonds={bonds}
          renderMode={renderMode}
          showLabels={showLabels}
          autoSpin={autoSpin}
          zoom={zoom}
          onZoomChange={setZoom}
          selectedAtomIndex={selectedAtomIndex}
          onSelectAtom={setSelectedAtomIndex}
          onUserInteract={handleUserInteract}
          defaultRotation={selectedMolecule.defaultRotation}
          resetSignal={resetSignal}
          isDark={isDark}
          className="absolute inset-0 w-full h-full select-none"
          ariaLabel={
            isArabic
              ? `نموذج ثلاثي الأبعاد لجزيء ${selectedMolecule.nameAr}`
              : `Interactive 3D model of ${selectedMolecule.nameEn}`
          }
        />

        {/* Floating Top Overlay: Title + Geometry + Formula + Molar Mass */}
        <div className="pointer-events-none absolute top-3 inset-x-3 flex items-start justify-between gap-2 z-10">
          <div
            className="backdrop-blur-md rounded-2xl border px-3 py-2 max-w-[60%] min-w-0"
            style={glassSurfaceStyle}
          >
            <h2 className="text-sm sm:text-base font-black leading-tight truncate">
              {isArabic ? selectedMolecule.nameAr : selectedMolecule.nameEn}
            </h2>
            <p
              className="text-[11px] font-bold truncate mt-0.5"
              style={{ color: 'var(--ink-muted)' }}
            >
              <span>{isArabic ? selectedMolecule.geometryAr : selectedMolecule.geometryEn}</span>
              <span className="mx-1 opacity-50">·</span>
              <span dir="ltr" style={{ ...LTR_ISOLATE, color: 'var(--accent)' }} className="font-black">
                {selectedMolecule.bondAngleSummary}
              </span>
            </p>
          </div>

          <div
            className="backdrop-blur-md rounded-2xl border px-3 py-2 text-end shrink-0"
            style={glassSurfaceStyle}
          >
            <div
              dir="ltr"
              style={{ ...LTR_ISOLATE, color: 'var(--accent)' }}
              className="text-xs sm:text-sm font-black leading-tight whitespace-nowrap"
            >
              {selectedMolecule.formula}
            </div>
            <div
              dir="ltr"
              style={{ ...LTR_ISOLATE, color: 'var(--ink-muted)' }}
              className="text-[10px] sm:text-[11px] font-bold tabular-nums mt-0.5 whitespace-nowrap"
            >
              {selectedMolecule.molarMass}
            </div>
          </div>
        </div>

        {/* Subtle 1-Line Gesture Caption (fades out once the user interacts) */}
        <div
          className={`pointer-events-none absolute bottom-[74px] start-3.5 z-10 transition-opacity duration-500 ${
            hasInteracted ? 'opacity-0' : 'opacity-75'
          }`}
        >
          <span
            className="text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{
              backgroundColor: isDark ? 'rgba(9, 14, 24, 0.5)' : 'rgba(255, 255, 255, 0.65)',
              color: 'var(--ink-muted)',
            }}
          >
            {isArabic
              ? 'اسحب للتدوير · اضغط على أي ذرة للفحص'
              : 'Drag to orbit · Tap any atom to inspect'}
          </span>
        </div>

        {/* Minimal Floating Bottom Dock + View Popover */}
        <div
          ref={dockContainerRef}
          className="pointer-events-none absolute bottom-2.5 inset-x-2.5 flex flex-col items-center gap-2 z-20"
        >
          {viewPopoverOpen && (
            <div
              data-testid="view-options-popover"
              role="dialog"
              aria-label={isArabic ? 'خيارات العرض' : 'View options'}
              className="pointer-events-auto backdrop-blur-md rounded-2xl border p-2 shadow-xl max-w-full flex flex-col gap-1.5"
              style={glassSurfaceStyle}
            >
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'ball-stick', ar: 'كرة وعصا', en: 'Ball & Stick' },
                    { id: 'space-filling', ar: 'CPK', en: 'CPK' },
                    { id: 'wireframe', ar: 'سلكي', en: 'Wireframe' },
                  ] as const
                ).map((m) => {
                  const active = renderMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-testid={`render-mode-${m.id}`}
                      onClick={() => setRenderMode(m.id)}
                      className="min-h-[48px] px-3 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer tb-pressable transition"
                      style={
                        active
                          ? { backgroundColor: isDark ? '#065F46' : '#047857', color: '#FFFFFF' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      {isArabic ? m.ar : m.en}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="toggle-atom-labels-btn"
                onClick={() => setShowLabels((l) => !l)}
                aria-pressed={showLabels}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black flex items-center justify-between gap-2 cursor-pointer tb-pressable transition"
                style={
                  showLabels
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        borderColor: 'var(--border)',
                        color: 'var(--ink-muted)',
                      }
                }
              >
                <span className="inline-flex items-center gap-2">
                  <Tag size={15} />
                  <span>
                    {showLabels
                      ? isArabic
                        ? 'إخفاء رموز الذرات'
                        : 'Hide Labels'
                      : isArabic
                        ? 'إظهار رموز الذرات'
                        : 'Show Labels'}
                  </span>
                </span>
                <span className="text-[11px] font-black opacity-85">
                  {showLabels ? (isArabic ? 'مُفعّل' : 'On') : isArabic ? 'مُغلق' : 'Off'}
                </span>
              </button>
            </div>
          )}

          <div
            className="pointer-events-auto backdrop-blur-md rounded-2xl border p-1 flex items-center justify-center gap-0.5 max-w-full shadow-lg"
            style={glassSurfaceStyle}
          >
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              aria-pressed={autoSpin}
              aria-label={isArabic ? 'دوران تلقائي' : 'Auto-Spin'}
              title={isArabic ? 'دوران تلقائي' : 'Auto-Spin'}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable transition"
              style={
                autoSpin
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              <RotateCw size={16} />
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z / 1.18).toFixed(2))))}
              aria-label={isArabic ? 'تصغير' : 'Zoom out'}
              title={isArabic ? 'تصغير' : 'Zoom out'}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable transition"
              style={{ color: 'var(--ink)' }}
            >
              <Minus size={17} />
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z * 1.18).toFixed(2))))}
              aria-label={isArabic ? 'تكبير' : 'Zoom in'}
              title={isArabic ? 'تكبير' : 'Zoom in'}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable transition"
              style={{ color: 'var(--ink)' }}
            >
              <Plus size={17} />
            </button>

            <button
              type="button"
              onClick={handleResetView}
              aria-label={isArabic ? 'إعادة ضبط المنظور' : 'Reset view'}
              title={isArabic ? 'إعادة ضبط' : 'Reset'}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer tb-pressable transition"
              style={{ color: 'var(--ink)' }}
            >
              <RotateCcw size={16} />
            </button>

            <div
              className="w-px h-7 mx-0.5 shrink-0"
              style={{ backgroundColor: 'var(--border)' }}
            />

            <button
              type="button"
              data-testid="view-options-trigger"
              onClick={() => setViewPopoverOpen((v) => !v)}
              aria-expanded={viewPopoverOpen}
              aria-label={isArabic ? 'عرض' : 'View'}
              className="min-h-[48px] px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap cursor-pointer tb-pressable transition"
              style={
                viewPopoverOpen
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { color: 'var(--ink)' }
              }
            >
              <SlidersHorizontal size={15} />
              <span>{isArabic ? 'عرض' : 'View'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3A. Compact 1-Row Proton Transfer Slider (ONLY for Aniline Phosphate complex) */}
      {selectedMolecule.hasReactionSlider && (
        <div
          data-testid="reaction-slider-panel"
          className="px-3 py-2.5 sm:px-4 rounded-2xl border flex items-center gap-3 min-w-0"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            data-testid="reaction-play-btn"
            onClick={handleTogglePlayReaction}
            aria-label={
              isPlayingReaction
                ? isArabic
                  ? 'إيقاف تفاعل انتقال البروتون'
                  : 'Pause proton transfer'
                : isArabic
                  ? 'تشغيل تفاعل انتقال البروتون'
                  : 'Play proton transfer'
            }
            className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
              borderColor: 'var(--accent)',
            }}
          >
            {isPlayingReaction ? <Pause size={15} /> : <Play size={15} />}
            <span className="hidden sm:inline">
              {isPlayingReaction
                ? isArabic
                  ? 'إيقاف'
                  : 'Pause'
                : isArabic
                  ? 'تشغيل'
                  : 'Play'}
            </span>
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-black">
              <span className="truncate" style={{ color: 'var(--gold)' }}>
                {isArabic ? 'انتقال البروتون' : 'Proton Transfer'}
              </span>
              {selectedMolecule.reactionEquation && (
                <span
                  dir="ltr"
                  style={{ ...LTR_ISOLATE, color: 'var(--ink-muted)' }}
                  className="hidden sm:inline font-black truncate"
                >
                  {selectedMolecule.reactionEquation}
                </span>
              )}
              <span
                dir="ltr"
                style={{ ...LTR_ISOLATE, color: 'var(--accent)' }}
                className="tabular-nums shrink-0"
              >
                {Math.round(reactionPct)}%
              </span>
            </div>

            <div dir="ltr" className="w-full">
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(reactionPct)}
                aria-label={
                  isArabic ? 'تقدم تفاعل فوسفات الأنيلين' : 'Aniline phosphate reaction progress'
                }
                onChange={(e) => {
                  setIsPlayingReaction(false);
                  setReactionPct(Number(e.target.value));
                }}
                className="w-full h-2.5 accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3B. Crisp 1-Line Atom Inspector Card (appears immediately when any 3D atom is tapped) */}
      {selectedAtom && selectedElementMeta && (
        <div
          data-testid="atom-inspector-strip"
          className="px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 min-w-0"
          style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span
              dir="ltr"
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0 border shadow-sm"
              style={{
                ...LTR_ISOLATE,
                backgroundColor: selectedElementMeta.cpkColor,
                borderColor: selectedElementMeta.cpkRim,
                color: selectedElementMeta.symbol === 'H' ? '#0F172A' : '#FFFFFF',
              }}
            >
              {selectedElementMeta.symbol}
              {selectedAtom.formalCharge === '+1'
                ? '⁺'
                : selectedAtom.formalCharge === '-1'
                  ? '⁻'
                  : ''}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-black min-w-0">
                <span className="truncate" style={{ color: 'var(--ink)' }}>
                  {isArabic ? selectedElementMeta.nameAr : selectedElementMeta.nameEn}
                </span>
                <span
                  dir="ltr"
                  style={{ ...LTR_ISOLATE, color: 'var(--ink-muted)' }}
                  className="text-[11px] font-bold tabular-nums whitespace-nowrap"
                >
                  Z={selectedElementMeta.atomicNumber} · {formatHybridization(selectedAtom.hybridization)} ·{' '}
                  {selectedAtom.bondAngle} · EN {selectedElementMeta.electronegativity.toFixed(2)}
                </span>
              </div>
              {(selectedAtom.roleAr || selectedAtom.roleEn) && (
                <div className="text-[11px] font-bold truncate" style={{ color: 'var(--accent)' }}>
                  {isArabic ? selectedAtom.roleAr : selectedAtom.roleEn}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedAtomIndex(null)}
            aria-label={isArabic ? 'إغلاق فحص الذرة' : 'Close atom inspector'}
            className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0 tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* 3C. Collapsible "💡 شرح الجزيء / About" Row (collapsed by default) */}
      <div
        className="rounded-2xl border overflow-hidden min-w-0"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          data-testid="molecule-about-toggle"
          onClick={() => setAboutOpen((open) => !open)}
          aria-expanded={aboutOpen}
          className="w-full min-h-[48px] px-3.5 sm:px-4 flex items-center justify-between gap-2 text-start cursor-pointer tb-pressable transition"
          style={{ color: 'var(--ink)' }}
        >
          <span className="text-xs sm:text-sm font-black truncate">
            {isArabic ? '💡 شرح الجزيء' : '💡 About'}
          </span>
          <ChevronDown
            size={16}
            className={`shrink-0 opacity-70 transition-transform duration-200 ${
              aboutOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {aboutOpen && (
          <div
            data-testid="molecule-about-panel"
            className="px-3.5 sm:px-4 pb-3.5 pt-2.5 border-t space-y-2.5"
            style={{ borderColor: 'var(--border)' }}
          >
            <p className="text-xs sm:text-sm font-semibold leading-relaxed" style={{ color: 'var(--ink)' }}>
              {isArabic ? selectedMolecule.noteAr : selectedMolecule.noteEn}
            </p>
            <div
              className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                {presentElements.map((sym) => {
                  const meta = ELEMENTS[sym];
                  return (
                    <span
                      key={sym}
                      className="inline-flex items-center gap-1.5 text-[11px] font-black"
                      style={{ color: 'var(--ink)' }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border shrink-0"
                        style={{ backgroundColor: meta.cpkColor, borderColor: meta.cpkRim }}
                      />
                      <span dir="ltr" style={LTR_ISOLATE}>
                        {meta.symbol}
                      </span>
                      <span className="font-bold" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? meta.nameAr : meta.nameEn}
                      </span>
                    </span>
                  );
                })}
              </div>
              <span
                dir="ltr"
                style={{ ...LTR_ISOLATE, color: 'var(--ink-muted)' }}
                className="text-[11px] font-bold"
              >
                {selectedMolecule.iupac}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Clean Modal / Drawer for Searching, Filtering & Selecting All 14 Molecules */}
      {pickerOpen && (
        <div
          data-testid="molecule-picker-modal"
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'اختيار الجزيء' : 'Select molecule'}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[82vh] rounded-t-3xl sm:rounded-3xl border shadow-2xl flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black truncate">
                  {isArabic ? (
                    <>
                      مكتبة الجزيئات{' '}
                      <span dir="ltr" style={LTR_ISOLATE} className="inline-block tabular-nums">
                        ({MOLECULES_3D.length})
                      </span>
                    </>
                  ) : (
                    <>
                      Molecule Library{' '}
                      <span dir="ltr" style={LTR_ISOLATE} className="inline-block tabular-nums">
                        ({MOLECULES_3D.length})
                      </span>
                    </>
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <X size={17} />
              </button>
            </div>

            {/* Search + Category Tabs */}
            <div className="p-3.5 space-y-2.5 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute top-1/2 -translate-y-1/2 start-3.5 opacity-55 pointer-events-none"
                />
                <input
                  type="search"
                  data-testid="molecule-3d-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'ابحث: CH₄، بنزين، أنيلين، جلوكوز...'
                      : 'Search: CH₄, benzene, aniline, glucose...'
                  }
                  className="w-full min-h-[48px] ps-10 pe-3.5 rounded-2xl border text-xs sm:text-sm font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div className={`flex items-center gap-1.5 overflow-x-auto ${HIDE_SCROLLBAR_CLASS}`}>
                {MOLECULE_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`molecule-cat-${cat.id}`}
                      onClick={() => setCategory(cat.id)}
                      className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black whitespace-nowrap shrink-0 cursor-pointer tb-pressable transition"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-ink)',
                              borderColor: 'var(--accent)',
                            }
                          : {
                              backgroundColor: 'var(--surface)',
                              color: 'var(--ink-muted)',
                              borderColor: 'var(--border)',
                            }
                      }
                    >
                      {isArabic ? cat.ar : cat.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Molecule List */}
            <div className="p-3.5 overflow-y-auto space-y-2 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
              {filteredMolecules.length > 0 ? (
                filteredMolecules.map((mol) => {
                  const active = mol.id === selectedMolecule.id;
                  return (
                    <button
                      key={mol.id}
                      type="button"
                      data-testid={`molecule-select-${mol.id}`}
                      onClick={() => handleSelectMolecule(mol)}
                      className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-start cursor-pointer tb-pressable transition flex items-center justify-between gap-2 min-w-0"
                      style={
                        active
                          ? {
                              backgroundColor: isDark ? '#065F46' : '#047857',
                              borderColor: isDark ? '#34D399' : '#047857',
                              color: '#FFFFFF',
                            }
                          : {
                              backgroundColor: 'var(--surface)',
                              borderColor: 'var(--border)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-black truncate">
                            {isArabic ? mol.nameAr : mol.nameEn}
                          </span>
                          {mol.hasReactionSlider && (
                            <Sparkles
                              size={13}
                              style={{ color: active ? '#FDE68A' : 'var(--gold)' }}
                              className="shrink-0"
                            />
                          )}
                        </div>
                        <div
                          className="text-[11px] font-bold truncate mt-0.5"
                          style={{ color: active ? 'rgba(255,255,255,0.82)' : 'var(--ink-muted)' }}
                        >
                          {isArabic ? mol.geometryAr : mol.geometryEn}
                        </div>
                      </div>

                      <span
                        dir="ltr"
                        style={{
                          ...LTR_ISOLATE,
                          backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'var(--surface-2)',
                          color: active ? '#FFFFFF' : 'var(--accent)',
                        }}
                        className="text-xs font-black px-2.5 py-1 rounded-xl whitespace-nowrap shrink-0"
                      >
                        {mol.formula}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div
                  className="p-4 rounded-2xl border text-center text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {isArabic ? 'لا يوجد جزيء مطابق لبحثك حالياً.' : 'No matching molecule found.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
