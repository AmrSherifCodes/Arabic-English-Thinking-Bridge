// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MUSHAF_TOTAL_PAGES,
  clampMushafPage,
  getMushafPageMeta,
} from './mushafPageMap';
import {
  analyzeAyahTokens,
  fetchSurahWithCache,
  getCachedSurahSync,
  getSurahMeta,
  stripBismillahPrefix,
  tokenizeAyahWords,
  type MutashabihatPair,
  type QuranAyah,
  type QuranSurahData,
  type TajweedColorBucket,
  type WaqfMarkInfo,
} from './hifzEngine';
import {
  ayahHighlightKey,
  type HifzHighlightColor,
  useMushafHighlights,
} from './mushafHighlights';
import { AyahActionSheet } from './AyahActionSheet';
import { haptics } from '../../utils/haptics';

export type MushafVisualTheme = 'parchment' | 'midnight' | 'obsidian';
export type PageMaskMode = 'off' | 'first-word' | 'hide-middle' | 'full-blank';

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArabicNum(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

function formatAyahCountAr(count: number): string {
  if (count === 1) return 'آية واحدة';
  if (count === 2) return 'آيتان';
  if (count >= 3 && count <= 10) return `${toArabicNum(count)} آيات`;
  return `${toArabicNum(count)} آية`;
}

function getEquippedMushafBorder(): string {
  try {
    const raw = localStorage.getItem('tb.store.v1');
    if (!raw) return 'classic-gold';
    const parsed = JSON.parse(raw) as { equippedBorder?: string };
    return parsed?.equippedBorder || 'classic-gold';
  } catch {
    return 'classic-gold';
  }
}

function tajweedColor(bucket: TajweedColorBucket): string {
  switch (bucket) {
    case 'qalqalah':
      return 'var(--qs-tj-qalqalah)';
    case 'ghunnah':
      return 'var(--qs-tj-ghunnah)';
    case 'iqlab_izhar':
      return 'var(--qs-tj-iqlab)';
    case 'madd':
      return 'var(--qs-tj-madd)';
  }
}

export interface MadaniMushafPageViewProps {
  pageNumber: number;
  activeSurahNumber: number;
  activeAyahNumber: number;
  fontScale: number;
  mushafVisualTheme: MushafVisualTheme;
  tajweedEnabled: boolean;
  bookmarks: Record<string, unknown>;
  isArabic: boolean;
  maskMode?: PageMaskMode;
  onChangeMaskMode?: (mode: PageMaskMode) => void;
  onChangePage: (nextPage: number) => void;
  onChangeFontScale: (nextScale: number) => void;
  onChangeVisualTheme: (theme: MushafVisualTheme) => void;
  onToggleTajweed: () => void;
  onStartMuqriRange: (surahNumber: number, startAyah: number, endAyah: number) => void;
  onPlaySingleAyah: (surahNumber: number, ayahNumber: number) => void;
  onToggleBookmark: (surahNumber: number, ayah: QuranAyah) => void;
  onOpenMutashabihat: (pairs: MutashabihatPair[]) => void;
  onInspectWaqf: (waqf: WaqfMarkInfo) => void;
}

export const MadaniMushafPageView: React.FC<MadaniMushafPageViewProps> = ({
  pageNumber,
  activeSurahNumber,
  activeAyahNumber,
  fontScale,
  mushafVisualTheme,
  tajweedEnabled,
  bookmarks,
  isArabic,
  maskMode: controlledMaskMode,
  onChangeMaskMode,
  onChangePage,
  onChangeFontScale,
  onChangeVisualTheme,
  onToggleTajweed,
  onStartMuqriRange,
  onPlaySingleAyah,
  onToggleBookmark,
  onOpenMutashabihat,
  onInspectWaqf,
}) => {
  const safePage = clampMushafPage(pageNumber);
  const pageMeta = useMemo(() => getMushafPageMeta(safePage), [safePage]);
  const [loadedSurahs, setLoadedSurahs] = useState<Record<number, QuranSurahData>>({});
  const [loadingPage, setLoadingPage] = useState(false);

  const { highlights, stats, updateHighlight, markPageReviewed } = useMushafHighlights();
  const [internalMaskMode, setInternalMaskMode] = useState<PageMaskMode>('off');
  const maskMode = controlledMaskMode ?? internalMaskMode;
  const setMaskMode = (next: PageMaskMode) => {
    setInternalMaskMode(next);
    onChangeMaskMode?.(next);
  };
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [peekedKeys, setPeekedKeys] = useState<Record<string, boolean>>({});
  const [selectedAyah, setSelectedAyah] = useState<{ surah: number; ayah: QuranAyah } | null>(null);
  const [jumpInput, setJumpInput] = useState<string>(String(safePage));

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pinchDistRef = useRef<number | null>(null);

  const turnToPage = (targetPage: number) => {
    const clamped = clampMushafPage(targetPage);
    if (clamped === safePage) return;
    haptics.tap();
    onChangePage(clamped);
  };

  useEffect(() => {
    setJumpInput(String(safePage));
    setPeekedKeys({});
  }, [safePage]);

  // Load only the 1-3 surahs appearing on this Madani page
  useEffect(() => {
    let cancelled = false;
    const neededSurahs = Array.from(new Set(pageMeta.segments.map((s) => s.surah)));
    const initial: Record<number, QuranSurahData> = {};
    const missing: number[] = [];

    for (const sNum of neededSurahs) {
      const cached = getCachedSurahSync(sNum);
      if (cached) initial[sNum] = cached;
      else missing.push(sNum);
    }

    if (Object.keys(initial).length > 0) {
      setLoadedSurahs((prev) => ({ ...prev, ...initial }));
    }

    if (missing.length === 0) {
      setLoadingPage(false);
      return;
    }

    setLoadingPage(true);
    void Promise.all(missing.map((sNum) => fetchSurahWithCache(sNum)))
      .then((results) => {
        if (cancelled) return;
        setLoadedSurahs((prev) => {
          const next = { ...prev };
          results.forEach(({ data }) => {
            next[data.number] = data;
          });
          return next;
        });
        setLoadingPage(false);
      })
      .catch(() => {
        if (!cancelled) setLoadingPage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pageMeta]);

  // Keyboard arrow page turn (RTL: ArrowLeft -> next page, ArrowRight -> prev page)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        onChangePage(clampMushafPage(safePage + 1));
      } else if (e.key === 'ArrowRight') {
        onChangePage(clampMushafPage(safePage - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [safePage, onChangePage]);

  const pageBlocks = useMemo(() => {
    return pageMeta.segments.map((seg) => {
      const surahData = loadedSurahs[seg.surah];
      const surahMeta = getSurahMeta(seg.surah);
      const ayahs = surahData
        ? surahData.ayahs.filter(
            (a) => a.numberInSurah >= seg.startAyah && a.numberInSurah <= seg.endAyah
          )
        : [];
      return {
        segment: seg,
        surahMeta,
        ayahs,
        startsOnPage: seg.startAyah === 1,
      };
    });
  }, [pageMeta, loadedSurahs]);

  const firstSurahMeta = pageBlocks[0]?.surahMeta;
  const isPageReviewed = highlights.reviewedPages.includes(safePage);
  const equippedBorder = getEquippedMushafBorder();

  const renderMaskedText = (
    surahNum: number,
    ayah: QuranAyah,
    cleanText: string
  ): React.ReactNode => {
    const key = ayahHighlightKey(surahNum, ayah.numberInSurah);
    const isPeeked = Boolean(peekedKeys[key]);

    if (maskMode === 'off' || isPeeked) {
      if (tajweedEnabled) {
        const tokens = analyzeAyahTokens(cleanText);
        return tokens.map((tok, i) => (
          <React.Fragment key={`${tok.word}-${i}`}>
            <span
              style={tok.bucket ? { color: tajweedColor(tok.bucket) } : undefined}
              onClick={(e) => {
                if (tok.waqf) {
                  e.stopPropagation();
                  onInspectWaqf(tok.waqf);
                }
              }}
            >
              {tok.word}
            </span>
            {i < tokens.length - 1 ? ' ' : ''}
          </React.Fragment>
        ));
      }
      return cleanText;
    }

    const words = tokenizeAyahWords(cleanText);
    if (maskMode === 'full-blank') {
      return (
        <span className="inline-block px-2 py-0.5 rounded-lg border border-dashed text-xs font-sans align-middle" style={{ borderColor: 'var(--qs-gold)', backgroundColor: 'var(--qs-gold-soft)', color: 'var(--qs-gold)' }}>
          {isArabic ? `اضغط لكشف آية ${toArabicNum(ayah.numberInSurah)}` : `Tap to peek (${ayah.numberInSurah})`}
        </span>
      );
    }

    return words.map((w, idx) => {
      const shouldHide =
        maskMode === 'first-word'
          ? idx > 0
          : idx > 0 && idx < words.length - 1;
      return (
        <React.Fragment key={`${w}-${idx}`}>
          <span className={shouldHide ? 'quran-word-faded px-1' : ''}>{w}</span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      );
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
      touchStartRef.current = null;
    } else if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      pinchDistRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchDistRef.current;
      if (Math.abs(ratio - 1) > 0.08) {
        onChangeFontScale(Math.max(0.8, Math.min(1.6, Number((fontScale * ratio).toFixed(2)))));
        pinchDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 65 && Math.abs(dy) < 40) {
      // Natural RTL Mushaf book direction: swipe right -> next page; swipe left -> previous page
      if (dx > 0) turnToPage(safePage + 1);
      else turnToPage(safePage - 1);
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
    pinchDistRef.current = null;
  };

  const themeClass =
    mushafVisualTheme === 'parchment'
      ? 'light'
      : mushafVisualTheme === 'obsidian'
        ? 'obsidian'
        : 'dark';

  return (
    <div
      data-testid="madani-mushaf-page-view"
      data-qs-theme={themeClass}
      className="quran-sanctuary rounded-3xl p-2 sm:p-4 space-y-3 transition-colors"
      style={{ '--quran-scale': fontScale } as React.CSSProperties}
    >
      {/* Slim Expandable "أدوات الحفظ والمصحف" Drawer (collapsed by default so Mushaf fills viewport) */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
      >
        <button
          type="button"
          data-testid="mushaf-tools-toggle"
          aria-expanded={toolsDrawerOpen}
          onClick={() => setToolsDrawerOpen((prev) => !prev)}
          className="w-full min-h-[46px] px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
          style={{ color: 'var(--qs-ink)' }}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-black min-w-0 truncate">
            <SlidersHorizontal size={14} style={{ color: 'var(--qs-gold)' }} className="shrink-0" />
            <span className="truncate">{isArabic ? 'أدوات الحفظ والمصحف' : 'Hifz & Mushaf Tools'}</span>
            {maskMode !== 'off' && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0"
                style={{ backgroundColor: 'var(--qs-gold-soft)', color: 'var(--qs-gold)' }}
              >
                {isArabic ? 'إخفاء مفعّل' : 'Mask On'}
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-2 shrink-0 text-[11px] font-black" style={{ color: 'var(--qs-ink-muted)' }}>
            <span title={isArabic ? 'آيات متقنة الحفظ' : 'Mastered verses'}>
              🟢 {isArabic ? toArabicNum(stats.masteredCount) : stats.masteredCount}
            </span>
            <span title={isArabic ? 'آيات قيد المراجعة' : 'Reviewing verses'}>
              🔵 {isArabic ? toArabicNum(stats.reviewingCount) : stats.reviewingCount}
            </span>
            <span title={isArabic ? 'آيات تحتاج تركيزاً' : 'Focus verses'}>
              🟠 {isArabic ? toArabicNum(stats.focusCount) : stats.focusCount}
            </span>
            {toolsDrawerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </button>

        {toolsDrawerOpen && (
          <div className="px-3 pb-3 pt-2 space-y-2.5 border-t" style={{ borderColor: 'var(--qs-border)' }}>
            {/* Row 1: 3 Museum-Grade Themes + Font Scale + Tajweed */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'parchment', ar: 'ورق المدينة', en: 'Parchment', dot: '#FBF6EC' },
                    { id: 'midnight', ar: 'كحلي ذهبي', en: 'Midnight', dot: '#111A2E' },
                    { id: 'obsidian', ar: 'أوبسيديان', en: 'Obsidian', dot: '#040508' },
                  ] as const
                ).map((t) => {
                  const active = mushafVisualTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-testid={`mushaf-theme-${t.id}`}
                      onClick={() => onChangeVisualTheme(t.id)}
                      className="min-h-[38px] px-2.5 rounded-xl border text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                      style={
                        active
                          ? { backgroundColor: '#047857', color: '#FFFFFF', borderColor: '#047857' }
                          : { backgroundColor: 'var(--qs-surface-alt)', color: 'var(--qs-ink)', borderColor: 'var(--qs-border)' }
                      }
                    >
                      <span className="w-3 h-3 rounded-full border border-amber-400/60" style={{ backgroundColor: t.dot }} />
                      <span>{isArabic ? t.ar : t.en}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeFontScale(Math.max(0.8, Number((fontScale - 0.1).toFixed(2))))}
                  aria-label={isArabic ? 'تصغير الخط' : 'Zoom out'}
                  className="min-h-[38px] min-w-[38px] rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
                >
                  <ZoomOut size={15} />
                </button>
                <span dir="ltr" style={{ unicodeBidi: 'isolate', color: 'var(--qs-ink-muted)' }} className="text-[11px] font-black tabular-nums px-1">
                  {Math.round(fontScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => onChangeFontScale(Math.min(1.6, Number((fontScale + 0.1).toFixed(2))))}
                  aria-label={isArabic ? 'تكبير الخط' : 'Zoom in'}
                  className="min-h-[38px] min-w-[38px] rounded-xl border flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
                >
                  <ZoomIn size={15} />
                </button>

                <button
                  type="button"
                  onClick={onToggleTajweed}
                  className="min-h-[38px] px-2.5 rounded-xl border text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  style={
                    tajweedEnabled
                      ? { backgroundColor: 'var(--qs-gold-soft)', borderColor: 'var(--qs-gold)', color: 'var(--qs-gold)' }
                      : { backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink-muted)' }
                  }
                >
                  <Sparkles size={13} />
                  <span>{isArabic ? 'تجويد' : 'Tajweed'}</span>
                </button>
              </div>
            </div>

            {/* Row 2: On-Page Hifz Progressive Masking + Labeled Mastery Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--qs-border)' }}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-black flex items-center gap-1" style={{ color: 'var(--qs-gold)' }}>
                  {maskMode === 'off' ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{isArabic ? 'اختبار الحفظ:' : 'Hifz Mask:'}</span>
                </span>
                {(
                  [
                    { id: 'off', ar: 'مكشوف', en: 'Full' },
                    { id: 'first-word', ar: 'أول كلمة', en: 'First Word' },
                    { id: 'hide-middle', ar: 'أطراف الآية', en: 'Edges' },
                    { id: 'full-blank', ar: 'إخفاء كامل', en: 'Blank' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`mushaf-mask-${m.id}`}
                    onClick={() => {
                      setMaskMode(m.id);
                      setPeekedKeys({});
                    }}
                    className="min-h-[36px] px-2.5 rounded-xl border text-[11px] font-black cursor-pointer"
                    style={
                      maskMode === m.id
                        ? { backgroundColor: 'var(--qs-gold)', color: '#111827', borderColor: 'var(--qs-gold)' }
                        : { backgroundColor: 'var(--qs-surface-alt)', color: 'var(--qs-ink)', borderColor: 'var(--qs-border)' }
                    }
                  >
                    {isArabic ? m.ar : m.en}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 flex-wrap text-[11px] font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
                <span title={isArabic ? 'آيات متقنة الحفظ' : 'Mastered verses'}>
                  🟢 {isArabic ? `متقن ${toArabicNum(stats.masteredCount)}` : `Mastered ${stats.masteredCount}`}
                </span>
                <span title={isArabic ? 'آيات قيد المراجعة' : 'Reviewing verses'}>
                  🔵 {isArabic ? `مراجعة ${toArabicNum(stats.reviewingCount)}` : `Review ${stats.reviewingCount}`}
                </span>
                <span title={isArabic ? 'آيات تحتاج تركيزاً' : 'Needs focus'}>
                  🟠 {isArabic ? `تركيز ${toArabicNum(stats.focusCount)}` : `Focus ${stats.focusCount}`}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Physical-Copy 15-Line Madani Mushaf Frame */}
      <div
        data-testid="mushaf-swipe-surface"
        className="mushaf-page-frame rounded-3xl p-4 sm:p-7 space-y-4 select-text"
        data-mushaf-border={equippedBorder}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        {/* Top Physical Page Header: Quick Prev (Right) | Juz · Surah · Page | Quick Next (Left) */}
        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          className="flex items-center justify-between gap-1.5 pb-2.5 border-b text-xs font-black"
          style={{ borderColor: 'var(--qs-border)', color: 'var(--qs-gold)' }}
        >
          <button
            type="button"
            data-testid="mushaf-edge-prev-btn"
            disabled={safePage <= 1}
            onClick={() => turnToPage(safePage - 1)}
            aria-label={isArabic ? 'الصفحة السابقة' : 'Previous Page'}
            title={isArabic ? 'الصفحة السابقة' : 'Previous Page'}
            className="min-h-[48px] min-w-[48px] rounded-xl border inline-flex items-center justify-center cursor-pointer tb-tactile-btn disabled:opacity-30 shrink-0"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            {isArabic ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5 px-1">
            <span className="truncate">
              {isArabic ? `ج${toArabicNum(pageMeta.juz)} · ح${toArabicNum(pageMeta.hizb)}` : `Juz ${pageMeta.juz} · Hizb ${pageMeta.hizb}`}
            </span>
            <span className="truncate">
              {firstSurahMeta ? (isArabic ? `سورة ${firstSurahMeta.nameAr}` : firstSurahMeta.nameEn) : ''}
            </span>
            <span className="shrink-0">
              {isArabic ? `ص ${toArabicNum(safePage)}` : `P. ${safePage}`}
            </span>
          </div>

          <button
            type="button"
            data-testid="mushaf-edge-next-btn"
            disabled={safePage >= MUSHAF_TOTAL_PAGES}
            onClick={() => turnToPage(safePage + 1)}
            aria-label={isArabic ? 'الصفحة التالية' : 'Next Page'}
            title={isArabic ? 'الصفحة التالية' : 'Next Page'}
            className="min-h-[48px] min-w-[48px] rounded-xl border inline-flex items-center justify-center cursor-pointer tb-tactile-btn disabled:opacity-30 shrink-0"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            {isArabic ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </div>

        {loadingPage && pageBlocks.every((b) => b.ayahs.length === 0) ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2" style={{ color: 'var(--qs-ink-muted)' }}>
            <Loader2 size={26} className="animate-spin" style={{ color: 'var(--qs-accent)' }} />
            <span className="text-xs font-bold">{isArabic ? 'جاري فتح الصفحة من المصحف المحلي...' : 'Opening Madani page...'}</span>
          </div>
        ) : (
          <div className="space-y-4" dir="rtl" lang="ar">
            {pageBlocks.map((block) => (
              <div key={`${block.segment.surah}-${block.segment.startAyah}`} className="space-y-3">
                {/* Ornamental Surah Header when a Surah begins on this page */}
                {block.startsOnPage && block.surahMeta && (
                  <div className="space-y-2.5">
                    <div className="quran-surah-ornament rounded-2xl px-4 pt-3 pb-4 text-center space-y-1">
                      <h2
                        className="text-xl sm:text-2xl font-black leading-snug"
                        style={{ color: 'var(--qs-ink)', fontFamily: "'Amiri Quran', 'Amiri', serif" }}
                      >
                        سورة {block.surahMeta.nameAr}
                      </h2>
                      <p className="text-[11px] font-bold leading-relaxed pb-0.5" style={{ color: 'var(--qs-ink-muted)' }}>
                        {block.surahMeta.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {formatAyahCountAr(block.surahMeta.ayahCount)}
                      </p>
                    </div>
                    {block.segment.surah !== 1 && block.segment.surah !== 9 && (
                      <p
                        className="quran-bismillah text-center font-bold"
                        style={{ color: 'var(--qs-gold)' }}
                      >
                        {BISMILLAH_TEXT}
                      </p>
                    )}
                  </div>
                )}

                {/* Continuous 15-Line Justified Inline Ayah Flow */}
                <div className="mushaf-justified-flow" style={{ color: 'var(--qs-ink)' }}>
                  {block.ayahs.map((ayah) => {
                    const cleanText = stripBismillahPrefix(
                      block.segment.surah,
                      ayah.numberInSurah,
                      ayah.textUthmani
                    );
                    const key = ayahHighlightKey(block.segment.surah, ayah.numberInSurah);
                    const highlightColor: HifzHighlightColor | undefined = highlights.byAyah[key];
                    const isPlayingActive =
                      block.segment.surah === activeSurahNumber &&
                      ayah.numberInSurah === activeAyahNumber;
                    const isSelectedOnSheet =
                      selectedAyah?.surah === block.segment.surah &&
                      selectedAyah?.ayah.numberInSurah === ayah.numberInSurah;

                    return (
                      <React.Fragment key={ayah.number}>
                        <span
                          role="button"
                          tabIndex={0}
                          data-testid={`mushaf-ayah-${block.segment.surah}-${ayah.numberInSurah}`}
                          data-hifz={highlightColor}
                          data-selected={isPlayingActive || isSelectedOnSheet ? 'true' : undefined}
                          onClick={() => {
                            if (maskMode !== 'off' && !peekedKeys[key]) {
                              setPeekedKeys((prev) => ({ ...prev, [key]: true }));
                              return;
                            }
                            setSelectedAyah({ surah: block.segment.surah, ayah });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedAyah({ surah: block.segment.surah, ayah });
                            }
                          }}
                          className="mushaf-inline-ayah"
                        >
                          {renderMaskedText(block.segment.surah, ayah, cleanText)}
                          <span className="quran-ayah-badge" aria-label={`آية ${ayah.numberInSurah}`}>
                            {toArabicNum(ayah.numberInSurah)}
                          </span>
                        </span>{' '}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Physical Page Number + Mark Page Reviewed */}
        <div
          className="pt-3 border-t flex items-center justify-between gap-2 text-xs font-black"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <span style={{ color: 'var(--qs-gold)' }}>
            {isArabic
              ? `صفحة ${toArabicNum(safePage)} من ${toArabicNum(MUSHAF_TOTAL_PAGES)}`
              : `Page ${safePage} / ${MUSHAF_TOTAL_PAGES}`}
          </span>
          <button
            type="button"
            data-testid="mushaf-mark-page-reviewed"
            onClick={() => markPageReviewed(safePage)}
            className="min-h-[38px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer"
            style={
              isPageReviewed
                ? { backgroundColor: 'var(--qs-accent-soft)', borderColor: 'var(--qs-accent)', color: 'var(--qs-accent)' }
                : { backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }
            }
          >
            <CheckCircle2 size={14} />
            <span>{isPageReviewed ? (isArabic ? 'تمت مراجعة الصفحة ✓' : 'Page Reviewed ✓') : (isArabic ? 'سجّل مراجعة الصفحة' : 'Mark Page Reviewed')}</span>
          </button>
        </div>
      </div>

      {/* Bottom 604-Page Scrubber & Natural RTL Prev (Right) / Next (Left) Controls */}
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className="rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
        style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
      >
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <button
            type="button"
            data-testid="mushaf-prev-page-btn"
            disabled={safePage <= 1}
            onClick={() => turnToPage(safePage - 1)}
            className="min-h-[48px] px-3 rounded-xl border font-black text-xs flex items-center justify-center gap-1 cursor-pointer tb-tactile-btn disabled:opacity-40 sm:order-1"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            {isArabic ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            <span>{isArabic ? 'الصفحة السابقة' : 'Prev Page'}</span>
          </button>

          <button
            type="button"
            data-testid="mushaf-next-page-btn"
            disabled={safePage >= MUSHAF_TOTAL_PAGES}
            onClick={() => turnToPage(safePage + 1)}
            className="min-h-[48px] px-3 rounded-xl border font-black text-xs flex items-center justify-center gap-1 cursor-pointer tb-tactile-btn disabled:opacity-40 sm:order-3"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            <span>{isArabic ? 'الصفحة التالية' : 'Next Page'}</span>
            {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onChangePage(clampMushafPage(Number(jumpInput)));
          }}
          className="flex items-center justify-center gap-1.5 sm:order-2"
        >
          <input
            type="number"
            dir="ltr"
            min={1}
            max={604}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            aria-label={isArabic ? 'رقم الصفحة' : 'Page number'}
            className="w-16 min-h-[42px] px-2 rounded-xl border text-center text-xs font-black tabular-nums"
            style={{ backgroundColor: 'var(--qs-bg)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          />
          <button
            type="submit"
            className="min-h-[42px] px-3 rounded-xl text-xs font-black cursor-pointer"
            style={{ backgroundColor: '#047857', color: '#FFFFFF' }}
          >
            {isArabic ? 'انتقال' : 'Go'}
          </button>
        </form>
      </div>

      {/* Floating Bottom Action Sheet for Tapped Ayah */}
      <AyahActionSheet
        isOpen={Boolean(selectedAyah)}
        surahMeta={selectedAyah ? getSurahMeta(selectedAyah.surah) : undefined}
        ayah={selectedAyah?.ayah ?? null}
        currentHighlight={
          selectedAyah
            ? highlights.byAyah[ayahHighlightKey(selectedAyah.surah, selectedAyah.ayah.numberInSurah)] ?? null
            : null
        }
        isBookmarked={
          selectedAyah
            ? Boolean(bookmarks[`${selectedAyah.surah}:${selectedAyah.ayah.numberInSurah}`])
            : false
        }
        isArabic={isArabic}
        onClose={() => setSelectedAyah(null)}
        onSetHighlight={(color) => {
          if (!selectedAyah) return;
          updateHighlight(selectedAyah.surah, selectedAyah.ayah.numberInSurah, color);
        }}
        onStartMuqriRange={onStartMuqriRange}
        onPlaySingleAyah={onPlaySingleAyah}
        onToggleBookmark={() => {
          if (!selectedAyah) return;
          onToggleBookmark(selectedAyah.surah, selectedAyah.ayah);
        }}
        onOpenMutashabihat={onOpenMutashabihat}
        onInspectWaqf={onInspectWaqf}
      />
    </div>
  );
};
