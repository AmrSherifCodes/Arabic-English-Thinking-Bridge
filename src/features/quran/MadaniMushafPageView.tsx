// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  MUSHAF_TOTAL_PAGES,
  clampMushafPage,
  getMushafPageMeta,
} from './mushafPageMap';
import {
  getMushafPageLinesSync,
  isCenteredMushafLine,
  loadMushafPageLines,
  prefetchAdjacentMushafShards,
  type MushafLineEntry,
  type MushafLineSegment,
  type MushafPageLines,
} from './mushafLineMap';
import {
  analyzeAyahTokens,
  fetchSurahWithCache,
  getCachedSurahSync,
  getSurahMeta,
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
import {
  dispatchStreakCelebration,
  recordStreakActivityDay,
} from '../../components/StreakExperience';

export type MushafVisualTheme = 'parchment' | 'sepia' | 'midnight' | 'obsidian';
export type PageMaskMode = 'off' | 'first-word' | 'hide-middle' | 'full-blank';

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArabicNum(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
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
  mushafVisualTheme,
  tajweedEnabled,
  bookmarks,
  isArabic,
  maskMode: controlledMaskMode,
  onChangeMaskMode,
  onChangePage,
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
  const [pageLines, setPageLines] = useState<MushafPageLines | null>(() =>
    getMushafPageLinesSync(safePage)
  );
  const [loadingLines, setLoadingLines] = useState<boolean>(() => !getMushafPageLinesSync(safePage));

  const { highlights, stats, updateHighlight, markPageReviewed } = useMushafHighlights();
  const [internalMaskMode, setInternalMaskMode] = useState<PageMaskMode>('off');
  const maskMode = controlledMaskMode ?? internalMaskMode;
  const setMaskMode = (next: PageMaskMode) => {
    setInternalMaskMode(next);
    onChangeMaskMode?.(next);
  };
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [peekedKeys, setPeekedKeys] = useState<Record<string, boolean>>({});
  const [selectedAyah, setSelectedAyah] = useState<{ surah: number; ayah: QuranAyah } | null>(null);
  const [jumpInput, setJumpInput] = useState<string>(String(safePage));
  const [goToPageModalOpen, setGoToPageModalOpen] = useState(false);
  const [modalPageInput, setModalPageInput] = useState<string>(String(safePage));

  // Uniform per-page font size (in px) so all 15 lines fit with zero wrapping & ignore OS font scaling
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [fittedFontPx, setFittedFontPx] = useState<number>(safePage <= 2 ? 22 : 18);

  // Keep screen awake (WakeLock API) & hide native StatusBar while in Full-Screen Mushaf mode
  useEffect(() => {
    if (!isFullScreen) {
      setWakeLockActive(false);
      if (Capacitor.isNativePlatform()) {
        StatusBar.show().catch(() => {});
      }
      return undefined;
    }

    let sentinel: { release: () => Promise<void> } | null = null;
    let cancelled = false;

    const acquireWakeLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (!nav.wakeLock) return;
        const lock = await nav.wakeLock.request('screen');
        if (cancelled) {
          await lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        setWakeLockActive(true);
      } catch {
        setWakeLockActive(false);
      }
    };

    void acquireWakeLock();
    if (Capacitor.isNativePlatform()) {
      StatusBar.hide().catch(() => {});
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullScreen(false);
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      setIsFullScreen(false);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
      if (sentinel) {
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
      setWakeLockActive(false);
      if (Capacitor.isNativePlatform()) {
        StatusBar.show().catch(() => {});
      }
    };
  }, [isFullScreen]);

  // Direct-DOM horizontal drag for physical RTL Mushaf page turning (0 React re-renders during drag)
  const swipeSurfaceRef = useRef<HTMLDivElement | null>(null);
  const pointerDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: 'x' | 'y' | null;
  } | null>(null);

  const applySwipeDrag = useCallback((offsetX: number, active: boolean) => {
    const el = swipeSurfaceRef.current;
    if (!el) return;
    if (active) {
      el.style.transition = 'none';
      el.style.willChange = 'transform, opacity';
      el.style.transform = offsetX !== 0 ? `translate3d(${offsetX}px, 0, 0)` : '';
      el.style.opacity = String(Math.max(0.88, 1 - Math.abs(offsetX) / 560));
    } else {
      el.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out';
      el.style.transform = '';
      el.style.opacity = '1';
      el.style.willChange = '';
    }
  }, []);

  const turnToPage = useCallback(
    (targetPage: number) => {
      const clamped = clampMushafPage(targetPage);
      if (clamped === safePage) return;
      haptics.tap();
      onChangePage(clamped);
    },
    [safePage, onChangePage]
  );

  useEffect(() => {
    setJumpInput(String(safePage));
    setModalPageInput(String(safePage));
    setPeekedKeys({});
    applySwipeDrag(0, false);
  }, [safePage, applySwipeDrag]);

  // Close Go-to-Page modal on Escape or Android hardware back
  useEffect(() => {
    if (!goToPageModalOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGoToPageModalOpen(false);
    };
    const onBack = (e: Event) => {
      e.preventDefault();
      setGoToPageModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tb:hardware-back', onBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tb:hardware-back', onBack);
    };
  }, [goToPageModalOpen]);

  // Load exact 15-line Madinah Mushaf layout for this page (offline-first 4-shard cache)
  useEffect(() => {
    let cancelled = false;
    const syncLines = getMushafPageLinesSync(safePage);
    if (syncLines) {
      setPageLines(syncLines);
      setLoadingLines(false);
      prefetchAdjacentMushafShards(safePage);
      return;
    }

    setLoadingLines(true);
    void loadMushafPageLines(safePage).then((lines) => {
      if (cancelled) return;
      setPageLines(lines);
      setLoadingLines(false);
      prefetchAdjacentMushafShards(safePage);
    });

    return () => {
      cancelled = true;
    };
  }, [safePage]);

  // Load the 1-3 surahs appearing on this Madani page (for AyahActionSheet tafsir/audio/bookmarks)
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

    if (missing.length === 0) return;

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
      })
      .catch(() => {
        // Offline fallback: line layout still renders from bundled mushaf-lines shards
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
        turnToPage(safePage + 1);
      } else if (e.key === 'ArrowRight') {
        turnToPage(safePage - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [safePage, turnToPage]);

  // Width-guarded uniform font sizing — immune to ResizeObserver height feedback loops
  const isMeasuringFontRef = useRef(false);
  const lastMeasuredKeyRef = useRef('');
  const lastObservedWidthRef = useRef(0);

  const recomputeUniformFontSize = useCallback(
    (force = false) => {
      const container = canvasRef.current;
      if (!container || isMeasuringFontRef.current) return;
      const style = window.getComputedStyle(container);
      const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
      const availableWidth = Math.round(container.clientWidth - padX);
      if (availableWidth <= 40) return;

      const measureKey = `${safePage}|${availableWidth}|${maskMode}|${tajweedEnabled ? 1 : 0}|${isFullScreen ? 1 : 0}|${pageLines?.length ?? 0}`;
      if (!force && measureKey === lastMeasuredKeyRef.current) return;

      isMeasuringFontRef.current = true;
      try {
        lastObservedWidthRef.current = Math.round(container.clientWidth);
        const isOpening = safePage <= 2;
        const basePx = isOpening
          ? Math.max(16, Math.min(28, Math.round(availableWidth * 0.062 * 10) / 10))
          : Math.max(12.5, Math.min(25, Math.round(availableWidth * 0.056 * 10) / 10));

        // Apply base size temporarily to measure true rendered Amiri Quran widths synchronously
        container.style.fontSize = `${basePx}px`;

        const measureMaxRatio = (): number => {
          const rows = container.querySelectorAll<HTMLElement>('[data-mushaf-text-line="true"]');
          let ratioMax = 1;
          rows.forEach((row) => {
            let contentWidth = row.scrollWidth;
            const children = row.children;
            if (children.length > 0) {
              // In RTL flex containers, overflow extends left; sum child boxes + flex gap for exact width
              const rowStyle = window.getComputedStyle(row);
              const gapPx = parseFloat(rowStyle.columnGap || rowStyle.gap) || 0;
              let sumChildren = 0;
              for (let i = 0; i < children.length; i += 1) {
                sumChildren += children[i].getBoundingClientRect().width;
              }
              sumChildren += gapPx * Math.max(0, children.length - 1);
              if (sumChildren > contentWidth) contentWidth = sumChildren;

              const firstRect = children[0].getBoundingClientRect();
              const lastRect = children[children.length - 1].getBoundingClientRect();
              const visualSpan = Math.max(firstRect.right, lastRect.right) - Math.min(firstRect.left, lastRect.left);
              if (visualSpan > contentWidth) contentWidth = visualSpan;
            }
            if (contentWidth > availableWidth) {
              const ratio = contentWidth / availableWidth;
              if (ratio > ratioMax) ratioMax = ratio;
            }
          });
          return ratioMax;
        };

        const firstRatio = measureMaxRatio();
        let targetPx =
          firstRatio > 1.002
            ? Math.max(9, Math.floor((basePx / firstRatio) * 0.98 * 10) / 10)
            : basePx;

        container.style.fontSize = `${targetPx}px`;

        // Second precision pass in case Arabic ligature/mark metrics scale non-linearly
        const secondRatio = measureMaxRatio();
        if (secondRatio > 1.002) {
          targetPx = Math.max(8.5, Math.floor((targetPx / secondRatio) * 0.985 * 10) / 10);
          container.style.fontSize = `${targetPx}px`;
        }

        lastMeasuredKeyRef.current = measureKey;
        setFittedFontPx((prev) => (Math.abs(prev - targetPx) >= 0.1 ? targetPx : prev));
      } finally {
        isMeasuringFontRef.current = false;
      }
    },
    [safePage, maskMode, tajweedEnabled, isFullScreen, pageLines]
  );

  useLayoutEffect(() => {
    recomputeUniformFontSize(false);
  }, [recomputeUniformFontSize]);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;
    let rafId: number | null = null;
    const ro = new ResizeObserver((entries) => {
      const nextWidth = Math.round(entries[0]?.contentRect.width ?? container.clientWidth);
      // Ignore height-only changes caused by fontSize adjustments (prevents rapid flicker loop)
      if (Math.abs(nextWidth - lastObservedWidthRef.current) < 2) return;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        recomputeUniformFontSize(false);
      });
    });
    ro.observe(container);

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) recomputeUniformFontSize(true);
      });
    }
    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [recomputeUniformFontSize]);

  const firstSurahMeta = useMemo(() => {
    const firstSeg = pageMeta.segments[0];
    return firstSeg ? getSurahMeta(firstSeg.surah) : undefined;
  }, [pageMeta]);

  const isPageReviewed = highlights.reviewedPages.includes(safePage);
  const equippedBorder = getEquippedMushafBorder();

  const handleOpenOrPeekAyah = useCallback(
    (surahNum: number, ayahNum: number, fallbackText: string) => {
      const key = ayahHighlightKey(surahNum, ayahNum);
      if (maskMode !== 'off' && !peekedKeys[key]) {
        haptics.tap();
        setPeekedKeys((prev) => ({ ...prev, [key]: true }));
        return;
      }

      const surahData = loadedSurahs[surahNum] ?? getCachedSurahSync(surahNum);
      const foundAyah = surahData?.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (foundAyah) {
        setSelectedAyah({ surah: surahNum, ayah: foundAyah });
        return;
      }

      // Fallback synthetic ayah object while Surah JSON finishes hydrating
      setSelectedAyah({
        surah: surahNum,
        ayah: {
          number: ayahNum,
          numberInSurah: ayahNum,
          juz: pageMeta.juz,
          page: safePage,
          textUthmani: fallbackText,
          audioUrl: '',
          audioFallbackUrl: '',
          tafsirMuyassar: '',
          translationEn: '',
          transliterationEn: '',
        },
      });
    },
    [maskMode, peekedKeys, loadedSurahs, pageMeta.juz, safePage]
  );

  const touchDragRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: 'x' | 'y' | null;
  } | null>(null);

  // Pointer-based horizontal swipe for mouse/stylus (touch uses dedicated onTouch* for reliable Android WebView swipes)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const drag = pointerDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        drag.lockedAxis = 'x';
      } else {
        drag.lockedAxis = 'y';
        return;
      }
    }

    if (drag.lockedAxis !== 'x') return;

    const hittingBoundary = (dx > 0 && safePage >= MUSHAF_TOTAL_PAGES) || (dx < 0 && safePage <= 1);
    const dampedX = hittingBoundary ? dx * 0.22 : Math.max(-140, Math.min(140, dx * 0.72));
    applySwipeDrag(dampedX, true);
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const drag = pointerDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    pointerDragRef.current = null;

    if (drag.lockedAxis === 'x') {
      const dx = e.clientX - drag.startX;
      const elapsed = Math.max(16, performance.now() - drag.startTime);
      const velocity = Math.abs(dx) / elapsed;
      if (Math.abs(dx) >= 36 || (Math.abs(dx) >= 22 && velocity > 0.3)) {
        // Authentic physical Arabic Mushaf: swipe left -> right (dx > 0) advances to next page
        if (dx > 0) turnToPage(safePage + 1);
        else turnToPage(safePage - 1);
      }
    }

    applySwipeDrag(0, false);
  };

  // Dedicated Android/iOS touch swipe handlers (immune to pointercancel during vertical touch jitter)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchDragRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const drag = touchDragRef.current;
    if (!drag || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - drag.startX;
    const dy = touch.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        drag.lockedAxis = 'x';
      } else {
        drag.lockedAxis = 'y';
        return;
      }
    }

    if (drag.lockedAxis !== 'x') return;

    const hittingBoundary = (dx > 0 && safePage >= MUSHAF_TOTAL_PAGES) || (dx < 0 && safePage <= 1);
    const dampedX = hittingBoundary ? dx * 0.22 : Math.max(-140, Math.min(140, dx * 0.75));
    applySwipeDrag(dampedX, true);
  };

  const finishTouchDrag = (e: React.TouchEvent<HTMLDivElement>) => {
    const drag = touchDragRef.current;
    if (!drag) return;
    touchDragRef.current = null;

    if (drag.lockedAxis === 'x' && e.changedTouches.length > 0) {
      e.stopPropagation();
      const dx = e.changedTouches[0].clientX - drag.startX;
      const elapsed = Math.max(16, performance.now() - drag.startTime);
      const velocity = Math.abs(dx) / elapsed;
      if (Math.abs(dx) >= 36 || (Math.abs(dx) >= 22 && velocity > 0.28)) {
        // Authentic physical Arabic Mushaf: swipe left -> right (dx > 0) advances to next page
        if (dx > 0) turnToPage(safePage + 1);
        else turnToPage(safePage - 1);
      }
    }

    applySwipeDrag(0, false);
  };

  // Memoize Tajweed/Waqf tokenization per page so UI state changes never re-parse all 15 lines
  const tokenizedSegmentsMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof analyzeAyahTokens>>();
    if (!pageLines) return map;
    for (const entry of pageLines) {
      if (entry[1] !== 2) continue;
      const lineNum = entry[0];
      entry[2].forEach((seg, segIdx) => {
        const segText = seg[2];
        map.set(`L${lineNum}-s${segIdx}`, segText.trim().length > 0 ? analyzeAyahTokens(segText) : []);
      });
    }
    return map;
  }, [pageLines]);

  const renderLineRow = (entry: MushafLineEntry) => {
    const lineNum = entry[0];

    // Kind 0: Traditional Ornamental Surah Header Cartouche occupying its exact line slot
    if (entry[1] === 0) {
      const surahNum = entry[2];
      const surahMeta = getSurahMeta(surahNum);
      const revLabel =
        surahMeta?.revelationType === 'Medinan'
          ? 'مدنية'
          : surahMeta?.revelationType === 'Meccan'
            ? 'مكية'
            : '';
      const ayahCountLabel = surahMeta
        ? `${toArabicNum(surahMeta.ayahCount)} ${surahMeta.ayahCount >= 3 && surahMeta.ayahCount <= 10 ? 'آيات' : 'آية'}`
        : '';
      return (
        <div
          key={`L-${lineNum}-hdr-${surahNum}`}
          data-testid={`mushaf-line-${lineNum}`}
          data-line-kind="surah-header"
          className="mushaf-line-row"
          data-centered="true"
        >
          <div className="mushaf-surah-line-banner">
            <span className="inline-flex items-center gap-1.5 shrink-0" style={{ color: 'var(--qs-gold)' }}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
                <path
                  d="M10 1.5L12.6 7.4L18.5 10L12.6 12.6L10 18.5L7.4 12.6L1.5 10L7.4 7.4L10 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
                <circle cx="10" cy="10" r="2.1" fill="currentColor" />
              </svg>
              {revLabel && (
                <span className="font-arabic font-bold opacity-80" style={{ fontSize: '0.52em' }}>
                  {revLabel}
                </span>
              )}
            </span>

            <span className="truncate px-1" style={{ fontSize: '0.9em', color: 'var(--qs-ink)' }}>
              {surahMeta ? `سُورَةُ ${surahMeta.nameAr}` : `سورة ${toArabicNum(surahNum)}`}
            </span>

            <span className="inline-flex items-center gap-1.5 shrink-0" style={{ color: 'var(--qs-gold)' }}>
              {ayahCountLabel && (
                <span className="font-arabic font-bold opacity-80" style={{ fontSize: '0.52em' }}>
                  {ayahCountLabel}
                </span>
              )}
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
                <path
                  d="M10 1.5L12.6 7.4L18.5 10L12.6 12.6L10 18.5L7.4 12.6L1.5 10L7.4 7.4L10 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
                <circle cx="10" cy="10" r="2.1" fill="currentColor" />
              </svg>
            </span>
          </div>
        </div>
      );
    }

    // Kind 1: Basmalah occupying its exact line slot
    if (entry[1] === 1) {
      const surahNum = entry[2];
      return (
        <div
          key={`L-${lineNum}-bsm-${surahNum}`}
          data-testid={`mushaf-line-${lineNum}`}
          data-line-kind="bismillah"
          className="mushaf-line-row"
          data-centered="true"
        >
          <span className="mushaf-bismillah-line" style={{ fontSize: '0.96em' }}>
            {BISMILLAH_TEXT}
          </span>
        </div>
      );
    }

    // Kind 2: Ayah words line
    const segments: readonly MushafLineSegment[] = entry[2];
    const centered = isCenteredMushafLine(safePage, entry);

    const renderedWordNodes: React.ReactNode[] = [];

    segments.forEach((seg, segIdx) => {
      const [surahNum, ayahNum, segText, hasEndMarker, startWordIdx, totalAyahWords] = seg;
      const key = ayahHighlightKey(surahNum, ayahNum);
      const isPeeked = Boolean(peekedKeys[key]);
      const highlightColor: HifzHighlightColor | undefined = highlights.byAyah[key];
      const isPlayingActive = surahNum === activeSurahNumber && ayahNum === activeAyahNumber;
      const isSelectedOnSheet =
        selectedAyah?.surah === surahNum && selectedAyah?.ayah.numberInSurah === ayahNum;
      const isSelected = isPlayingActive || isSelectedOnSheet;

      const tokens = tokenizedSegmentsMap.get(`L${lineNum}-s${segIdx}`) ?? [];

      tokens.forEach((tok, tokIdx) => {
        const globalWordIdx = startWordIdx + tokIdx;
        const isLastTokenOfSeg = tokIdx === tokens.length - 1;
        const shouldHide =
          maskMode !== 'off' &&
          !isPeeked &&
          (maskMode === 'full-blank' ||
            (maskMode === 'first-word' && globalWordIdx > 0) ||
            (maskMode === 'hide-middle' &&
              globalWordIdx > 0 &&
              globalWordIdx < totalAyahWords - 1));

        const attachAyahTestId = globalWordIdx === 0 ? `mushaf-ayah-${surahNum}-${ayahNum}` : undefined;

        renderedWordNodes.push(
          <React.Fragment key={`L${lineNum}-s${segIdx}-w${tokIdx}`}>
            <span
              role="button"
              tabIndex={globalWordIdx === 0 ? 0 : -1}
              data-testid={attachAyahTestId}
              data-ayah-key={key}
              data-hifz={highlightColor}
              data-selected={isSelected ? 'true' : undefined}
              data-masked={shouldHide ? 'true' : undefined}
              onClick={(e) => {
                if (tok.waqf && !shouldHide) {
                  e.stopPropagation();
                  onInspectWaqf(tok.waqf);
                  return;
                }
                handleOpenOrPeekAyah(surahNum, ayahNum, segText);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenOrPeekAyah(surahNum, ayahNum, segText);
                }
              }}
              className={`mushaf-word-token ${shouldHide ? 'mushaf-word-masked' : ''}`}
              style={!shouldHide && tajweedEnabled && tok.bucket ? { color: tajweedColor(tok.bucket) } : undefined}
            >
              {tok.word}
            </span>
            {isLastTokenOfSeg && hasEndMarker === 1 && (
              <span
                role="button"
                tabIndex={-1}
                data-ayah-key={key}
                onClick={() => handleOpenOrPeekAyah(surahNum, ayahNum, segText)}
                className="mushaf-ayah-rosette"
                aria-label={`آية ${ayahNum}`}
              >
                {toArabicNum(ayahNum)}
              </span>
            )}
          </React.Fragment>
        );
      });

      // Edge case: verse-end marker appears alone on a line segment
      if (tokens.length === 0 && hasEndMarker === 1) {
        renderedWordNodes.push(
          <span
            key={`L${lineNum}-s${segIdx}-end`}
            role="button"
            tabIndex={-1}
            data-ayah-key={key}
            data-hifz={highlightColor}
            data-selected={isSelected ? 'true' : undefined}
            onClick={() => handleOpenOrPeekAyah(surahNum, ayahNum, segText)}
            className="mushaf-word-token"
          >
            <span className="mushaf-ayah-rosette" aria-label={`آية ${ayahNum}`}>
              {toArabicNum(ayahNum)}
            </span>
          </span>
        );
      }
    });

    return (
      <div
        key={`L-${lineNum}`}
        data-testid={`mushaf-line-${lineNum}`}
        data-mushaf-text-line="true"
        data-line-kind="text"
        data-centered={centered ? 'true' : 'false'}
        className="mushaf-line-row"
      >
        {renderedWordNodes}
      </div>
    );
  };

  const themeClass =
    mushafVisualTheme === 'parchment'
      ? 'light'
      : mushafVisualTheme === 'sepia'
        ? 'sepia'
        : mushafVisualTheme === 'obsidian'
          ? 'obsidian'
          : 'dark';

  const isOpeningPage = safePage <= 2;
  const spineSide = safePage % 2 === 1 ? 'right' : 'left';

  return (
    <div
      data-testid="madani-mushaf-page-view"
      data-qs-theme={themeClass}
      data-fullscreen={isFullScreen ? 'true' : 'false'}
      className={`quran-sanctuary transition-colors ${
        isFullScreen
          ? 'fixed inset-0 z-[120] h-[100dvh] w-screen overflow-y-auto overscroll-y-contain tb-touch-scroll px-2 sm:px-6 flex flex-col justify-between gap-2'
          : 'rounded-2xl p-1.5 sm:p-3 space-y-2.5'
      }`}
      style={
        isFullScreen
          ? {
              backgroundColor: 'var(--qs-bg)',
              scrollBehavior: 'smooth',
              paddingTop: 'max(0.5rem, env(safe-area-inset-top, 0px))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
            }
          : { scrollBehavior: 'smooth' }
      }
    >
      {/* Full-Screen Minimal Bar (Keep-Awake Indicator + Exit) OR Normal Tools Drawer */}
      {isFullScreen ? (
        <div className="w-full max-w-3xl mx-auto flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            data-testid="mushaf-fullscreen-toggle"
            onClick={() => {
              haptics.tap();
              setIsFullScreen(false);
            }}
            className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
            style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            <Minimize2 size={15} style={{ color: 'var(--qs-gold)' }} />
            <span>{isArabic ? 'إنهاء ملء الشاشة' : 'Exit Full Screen'}</span>
          </button>

          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold"
            style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink-muted)' }}
          >
            <Sun size={13} style={{ color: wakeLockActive ? 'var(--qs-accent)' : 'var(--qs-gold)' }} />
            <span>
              {isArabic
                ? wakeLockActive
                  ? 'الشاشة تبقى مضاءة'
                  : 'وضع القراءة الكامل'
                : wakeLockActive
                  ? 'Screen Awake'
                  : 'Focus Reading'}
            </span>
          </div>
        </div>
      ) : (
      <div
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
      >
        <div className="flex items-center gap-1.5 p-1">
          <button
            type="button"
            data-testid="mushaf-tools-toggle"
            aria-expanded={toolsDrawerOpen}
            onClick={() => {
              haptics.tap();
              setToolsDrawerOpen((prev) => !prev);
            }}
            className="flex-1 min-w-0 min-h-[48px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-1.5 cursor-pointer tb-pressable"
            style={{ color: 'var(--qs-ink)' }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold min-w-0 truncate">
              <SlidersHorizontal size={14} style={{ color: 'var(--qs-gold)' }} className="shrink-0" />
              <span className="truncate">{isArabic ? 'أدوات الحفظ' : 'Hifz Tools'}</span>
              {maskMode !== 'off' && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: 'var(--qs-gold-soft)', color: 'var(--qs-ink)' }}
                >
                  {isArabic ? 'إخفاء' : 'Mask'}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5 shrink-0 text-[11px] font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
              <span className="hidden sm:inline" title={isArabic ? 'آيات متقنة الحفظ' : 'Mastered verses'}>
                🟢 {isArabic ? toArabicNum(stats.masteredCount) : stats.masteredCount}
              </span>
              <span className="hidden sm:inline" title={isArabic ? 'آيات قيد المراجعة' : 'Reviewing verses'}>
                🔵 {isArabic ? toArabicNum(stats.reviewingCount) : stats.reviewingCount}
              </span>
              <span className="hidden sm:inline" title={isArabic ? 'آيات تحتاج تركيزاً' : 'Focus verses'}>
                🟠 {isArabic ? toArabicNum(stats.focusCount) : stats.focusCount}
              </span>
              {toolsDrawerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>

          {/* Obvious, Accented Full-Screen Pill Button (Always visible on Mobile & Desktop) */}
          <button
            type="button"
            data-testid="mushaf-fullscreen-toggle"
            onClick={() => {
              haptics.tap();
              setToolsDrawerOpen(false);
              setIsFullScreen(true);
            }}
            aria-label={isArabic ? 'ملء الشاشة مع إبقاء الشاشة مضاءة' : 'Full Screen (Keep Screen Awake)'}
            title={isArabic ? 'ملء الشاشة' : 'Full Screen'}
            className="min-h-[48px] px-3 rounded-xl border-2 flex items-center justify-center gap-1.5 text-xs font-black whitespace-nowrap cursor-pointer tb-pressable shrink-0"
            style={{
              backgroundColor: 'var(--qs-accent-soft)',
              borderColor: 'var(--qs-accent)',
              color: 'var(--qs-accent)',
            }}
          >
            <Maximize2 size={15} className="shrink-0" />
            <span>{isArabic ? 'ملء الشاشة' : 'Full Screen'}</span>
          </button>
        </div>

        {toolsDrawerOpen && (
          <div className="px-3 pb-3 pt-2.5 space-y-2.5 border-t" style={{ borderColor: 'var(--qs-border)' }}>
            {/* Row 1: 3 Authentic Mushaf Paper Tones + Tajweed */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'parchment', ar: 'ورق المدينة', en: 'Cream', dot: '#FBF6E9' },
                    { id: 'sepia', ar: 'ورق دافئ', en: 'Sepia', dot: '#F0E5CC' },
                    { id: 'midnight', ar: 'رق ليلي', en: 'Night', dot: '#151310' },
                  ] as const
                ).map((t) => {
                  const active =
                    mushafVisualTheme === t.id ||
                    (t.id === 'midnight' && mushafVisualTheme === 'obsidian');
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-testid={`mushaf-theme-${t.id}`}
                      onClick={() => {
                        haptics.tap();
                        onChangeVisualTheme(t.id);
                      }}
                      className="min-h-[48px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer tb-pressable"
                      style={
                        active
                          ? { backgroundColor: '#047857', color: '#FFFFFF', borderColor: '#047857' }
                          : { backgroundColor: 'var(--qs-surface-alt)', color: 'var(--qs-ink)', borderColor: 'var(--qs-border)' }
                      }
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-amber-600/50" style={{ backgroundColor: t.dot }} />
                      <span>{isArabic ? t.ar : t.en}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    onToggleTajweed();
                  }}
                  className="min-h-[48px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer tb-pressable"
                  style={
                    tajweedEnabled
                      ? { backgroundColor: 'var(--qs-gold-soft)', borderColor: 'var(--qs-gold)', color: 'var(--qs-gold)' }
                      : { backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink-muted)' }
                  }
                >
                  <Sparkles size={14} />
                  <span>{isArabic ? 'تجويد' : 'Tajweed'}</span>
                </button>
              </div>
            </div>

            {/* Row 2: On-Page Hifz Progressive Masking */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--qs-border)' }}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold flex items-center gap-1" style={{ color: 'var(--qs-gold)' }}>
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
                      haptics.tap();
                      setMaskMode(m.id);
                      setPeekedKeys({});
                    }}
                    className="min-h-[48px] px-3 rounded-xl border text-xs font-bold cursor-pointer tb-pressable"
                    style={
                      maskMode === m.id
                        ? { backgroundColor: 'var(--qs-gold)', color: 'var(--qs-gold-ink)', borderColor: 'var(--qs-gold)' }
                        : { backgroundColor: 'var(--qs-surface-alt)', color: 'var(--qs-ink)', borderColor: 'var(--qs-border)' }
                    }
                  >
                    {isArabic ? m.ar : m.en}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Physical Printed King Fahd Madinah Mushaf Page (RTL Left->Right Swipe) */}
      <div className={`mushaf-book-viewport ${isFullScreen ? 'w-full max-w-3xl mx-auto flex-1 flex flex-col justify-center' : ''}`}>
        <div
          ref={swipeSurfaceRef}
          data-testid="mushaf-swipe-surface"
          data-page-number={safePage}
          data-spine-side={spineSide}
          className="mushaf-page-frame p-2.5 sm:p-4 select-text overflow-hidden"
          data-mushaf-border={equippedBorder}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={finishTouchDrag}
          onTouchCancel={finishTouchDrag}
          style={{
            touchAction: 'pan-y',
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
          }}
        >
          {/* GPU-cheap warm parchment sheen (replaces expensive SVG feTurbulence filter on Android WebView) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 18% 12%, rgba(255,255,255,0.06), transparent 46%), radial-gradient(circle at 84% 88%, rgba(180,140,70,0.05), transparent 52%)',
            }}
          />

          {/* Classical Printed Running Header: Juz/Hizb (Right) · Surah Name (Left) */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="relative z-10 flex items-center justify-between gap-1.5 pb-1.5 mb-1.5 text-[11px] sm:text-xs font-bold"
            style={{ color: 'var(--qs-gold)' }}
          >
            <button
              type="button"
              data-testid="mushaf-edge-prev-btn"
              disabled={safePage <= 1}
              onClick={() => turnToPage(safePage - 1)}
              aria-label={isArabic ? 'الصفحة السابقة' : 'Previous Page'}
              title={isArabic ? 'الصفحة السابقة' : 'Previous Page'}
              className="min-h-[48px] min-w-[48px] rounded-xl inline-flex items-center justify-center cursor-pointer tb-pressable disabled:opacity-25 shrink-0"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              {isArabic ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            <div className="flex-1 min-w-0 flex items-center justify-between gap-2 px-1">
              <span className="truncate font-arabic">
                {isArabic
                  ? `الجزء ${toArabicNum(pageMeta.juz)} · الحزب ${toArabicNum(pageMeta.hizb)}`
                  : `Juz ${pageMeta.juz} · Hizb ${pageMeta.hizb}`}
              </span>
              <span className="truncate font-arabic">
                {firstSurahMeta
                  ? isArabic
                    ? `سورة ${firstSurahMeta.nameAr}`
                    : firstSurahMeta.nameEn
                  : ''}
              </span>
            </div>

            <button
              type="button"
              data-testid="mushaf-edge-next-btn"
              disabled={safePage >= MUSHAF_TOTAL_PAGES}
              onClick={() => turnToPage(safePage + 1)}
              aria-label={isArabic ? 'الصفحة التالية' : 'Next Page'}
              title={isArabic ? 'الصفحة التالية' : 'Next Page'}
              className="min-h-[48px] min-w-[48px] rounded-xl inline-flex items-center justify-center cursor-pointer tb-pressable disabled:opacity-25 shrink-0"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              {isArabic ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>

          {/* Classical Double-Rule Antique Gold Frame + 15-Line Madinah Mushaf Canvas */}
          <div className="mushaf-inner-double-rule relative z-10">
            {/* Minimal Classical Corner Brackets */}
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="pointer-events-none absolute top-1 right-1 opacity-75"
              style={{ color: 'var(--qs-rule, #B6914B)' }}
            >
              <path d="M13 1H4M13 1V10M10 4H6M10 4V8" stroke="currentColor" strokeWidth="1.1" fill="none" />
            </svg>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="pointer-events-none absolute top-1 left-1 opacity-75"
              style={{ color: 'var(--qs-rule, #B6914B)' }}
            >
              <path d="M1 1H10M1 1V10M4 4H8M4 4V8" stroke="currentColor" strokeWidth="1.1" fill="none" />
            </svg>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="pointer-events-none absolute bottom-1 right-1 opacity-75"
              style={{ color: 'var(--qs-rule, #B6914B)' }}
            >
              <path d="M13 13H4M13 13V4M10 10H6M10 10V6" stroke="currentColor" strokeWidth="1.1" fill="none" />
            </svg>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="pointer-events-none absolute bottom-1 left-1 opacity-75"
              style={{ color: 'var(--qs-rule, #B6914B)' }}
            >
              <path d="M1 13H10M1 13V4M4 10H8M4 10V6" stroke="currentColor" strokeWidth="1.1" fill="none" />
            </svg>

            {!pageLines ? (
              <div className="py-24 flex flex-col items-center justify-center gap-2" style={{ color: 'var(--qs-ink-muted)' }}>
                <Loader2 size={26} className="animate-spin" style={{ color: 'var(--qs-accent)' }} />
                <span className="text-xs font-bold">
                  {isArabic ? 'جاري فتح الصفحة من مصحف المدينة...' : 'Opening Madinah Mushaf page...'}
                </span>
              </div>
            ) : (
              <div
                ref={canvasRef}
                dir="rtl"
                lang="ar"
                data-testid="mushaf-page-canvas"
                data-opening-page={isOpeningPage ? 'true' : 'false'}
                data-line-count={pageLines.length}
                className={`mushaf-page-canvas transition-opacity duration-150 ${loadingLines ? 'opacity-60' : 'opacity-100'}`}
                style={{
                  color: 'var(--qs-ink)',
                  fontSize: `${fittedFontPx}px`,
                }}
              >
                {pageLines.map(renderLineRow)}
              </div>
            )}
          </div>

          {/* Classic Bottom-Margin Page-Number Medallion + Quiet Mark Page Reviewed */}
          <div className="relative z-10 pt-2.5 flex items-center justify-between gap-2 text-xs font-bold">
            <span className="min-w-[48px] text-[11px]" style={{ color: 'var(--qs-ink)' }}>
              {isArabic ? `من ${toArabicNum(MUSHAF_TOTAL_PAGES)}` : `/ ${MUSHAF_TOTAL_PAGES}`}
            </span>

            {/* Centered Traditional Page-Number Medallion (Tap to open Go-to-Page Modal) */}
            <button
              type="button"
              data-testid="mushaf-page-medallion"
              onClick={() => {
                haptics.tap();
                setModalPageInput(String(safePage));
                setGoToPageModalOpen(true);
              }}
              className="relative inline-flex items-center justify-center min-w-[48px] min-h-[48px] shrink-0 cursor-pointer tb-pressable"
              aria-label={isArabic ? `صفحة ${safePage} — اضغط للانتقال إلى صفحة` : `Page ${safePage} — tap to jump to page`}
              title={isArabic ? 'الانتقال إلى صفحة' : 'Go to page'}
            >
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none"
                style={{ color: 'var(--qs-rule, #B6914B)' }}
              >
                <polygon
                  points="22,2 34,7 42,22 34,37 22,42 10,37 2,22 10,7"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="var(--qs-gold-soft)"
                />
                <circle cx="22" cy="22" r="14" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
              </svg>
              <span
                className="absolute inset-0 flex items-center justify-center text-xs font-black tabular-nums leading-none"
                style={{ color: 'var(--qs-ink)' }}
              >
                {isArabic ? toArabicNum(safePage) : safePage}
              </span>
            </button>

            <button
              type="button"
              data-testid="mushaf-mark-page-reviewed"
              onClick={() => {
                haptics.success();
                const wasReviewed = isPageReviewed;
                markPageReviewed(safePage);
                if (!wasReviewed) {
                  const newlyIgnited = recordStreakActivityDay();
                  if (newlyIgnited) {
                    dispatchStreakCelebration({ streak: 1, incremented: true, source: 'quran' });
                  }
                }
              }}
              className="min-h-[48px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
              style={
                isPageReviewed
                  ? { backgroundColor: 'var(--qs-accent-soft)', borderColor: 'var(--qs-accent)', color: 'var(--qs-accent)' }
                  : { backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }
              }
            >
              <CheckCircle2 size={14} className="shrink-0" />
              <span>
                {isPageReviewed
                  ? isArabic
                    ? 'تمت المراجعة ✓'
                    : 'Reviewed ✓'
                  : isArabic
                    ? 'سجّل المراجعة'
                    : 'Mark Reviewed'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Clean, Responsive 604-Page Navigator & Go-to-Page Control */}
      <div
        data-testid="mushaf-page-navigator"
        dir={isArabic ? 'rtl' : 'ltr'}
        className="rounded-2xl border p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
        style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
      >
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <button
            type="button"
            data-testid="mushaf-prev-page-btn"
            disabled={safePage <= 1}
            onClick={() => turnToPage(safePage - 1)}
            className="min-h-[48px] px-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer tb-pressable disabled:opacity-40 sm:order-1"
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
            className="min-h-[48px] px-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer tb-pressable disabled:opacity-40 sm:order-3"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)', color: 'var(--qs-ink)' }}
          >
            <span>{isArabic ? 'الصفحة التالية' : 'Next Page'}</span>
            {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        {/* Clean Go-to-Page Inline Bar + Quick Jump Modal Trigger */}
        <form
          data-testid="mushaf-goto-page-form"
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = Number.parseInt(jumpInput, 10);
            if (Number.isFinite(parsed)) {
              turnToPage(parsed);
            }
          }}
          className="flex items-center justify-center gap-1.5 w-full sm:w-auto sm:order-2 p-1 rounded-xl border"
          style={{ backgroundColor: 'var(--qs-bg)', borderColor: 'var(--qs-border)' }}
        >
          <button
            type="button"
            data-testid="mushaf-goto-modal-trigger"
            onClick={() => {
              haptics.tap();
              setModalPageInput(String(safePage));
              setGoToPageModalOpen(true);
            }}
            aria-label={isArabic ? 'فتح نافذة الانتقال السريع للصفحة' : 'Open Go to Page modal'}
            className="min-h-[48px] px-2.5 rounded-lg text-xs font-black inline-flex items-center gap-1 cursor-pointer tb-pressable shrink-0"
            style={{ color: 'var(--qs-ink)' }}
          >
            <Compass size={14} style={{ color: 'var(--qs-accent)' }} className="shrink-0" />
            <span>{isArabic ? 'صفحة' : 'Page'}</span>
          </button>

          <input
            type="number"
            inputMode="numeric"
            dir="ltr"
            data-testid="mushaf-goto-page-input"
            min={1}
            max={MUSHAF_TOTAL_PAGES}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            aria-label={isArabic ? 'رقم الصفحة من ١ إلى ٦٠٤' : 'Page number 1 to 604'}
            className="w-[72px] min-w-[64px] min-h-[48px] px-2 rounded-lg border text-center text-sm font-black tabular-nums outline-none"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          />

          <span
            dir="ltr"
            className="text-xs font-bold tabular-nums px-1 shrink-0"
            style={{ color: 'var(--qs-ink)' }}
          >
            / {MUSHAF_TOTAL_PAGES}
          </span>

          <button
            type="submit"
            data-testid="mushaf-goto-page-submit"
            className="min-h-[48px] px-4 rounded-lg text-xs font-black cursor-pointer tb-pressable shrink-0"
            style={{
              backgroundColor: 'var(--qs-accent)',
              color: 'var(--qs-accent-ink)',
            }}
          >
            {isArabic ? 'انتقال' : 'Go'}
          </button>
        </form>
      </div>

      {/* Dedicated Clean Go-to-Page Modal (tokens.css themed, >= 48px touch targets, 320px-1280px safe) */}
      {goToPageModalOpen && (() => {
        const previewNum = clampMushafPage(Number.parseInt(modalPageInput, 10) || safePage);
        const previewMeta = getMushafPageMeta(previewNum);
        const previewSurahs = Array.from(new Set(previewMeta.segments.map((s) => s.surah)))
          .map((sNum) => {
            const sm = getSurahMeta(sNum);
            return sm ? (isArabic ? `سورة ${sm.nameAr}` : sm.nameEn) : String(sNum);
          })
          .join(' · ');
        const quickPages = [
          { page: 1, ar: 'الفاتحة (١)', en: 'Al-Fatihah (1)' },
          { page: 221, ar: 'هود (٢٢١)', en: 'Hud (221)' },
          { page: 293, ar: 'الكهف (٢٩٣)', en: 'Al-Kahf (293)' },
          { page: 440, ar: 'يس (٤٤٠)', en: 'Ya-Sin (440)' },
          { page: 562, ar: 'الملك (٥٦٢)', en: 'Al-Mulk (562)' },
          { page: 582, ar: 'جزء عمّ (٥٨٢)', en: "Juz 'Amma (582)" },
        ] as const;

        return (
          <div
            data-testid="mushaf-goto-page-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isArabic ? 'الانتقال إلى صفحة في المصحف' : 'Go to Mushaf Page'}
            dir={isArabic ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-[210] flex items-start sm:items-center justify-center bg-black/55 backdrop-blur-sm p-3 pt-10 sm:p-4 overflow-y-auto"
            onClick={() => setGoToPageModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border p-4 sm:p-5 space-y-4 shadow-2xl max-h-[calc(100dvh-2.5rem)] overflow-y-auto"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 text-start">
                  <h2 className="text-base font-black truncate" style={{ color: 'var(--ink)' }}>
                    {isArabic ? 'الانتقال السريع إلى صفحة' : 'Go to Mushaf Page'}
                  </h2>
                  <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'مصحف المدينة الكامل (١ إلى ٦٠٤)' : 'Complete Madinah Mushaf (1 to 604)'}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="mushaf-goto-modal-close"
                  onClick={() => setGoToPageModalOpen(false)}
                  aria-label={isArabic ? 'إغلاق' : 'Close'}
                  className="min-h-[48px] min-w-[48px] rounded-2xl border inline-flex items-center justify-center cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = Number.parseInt(modalPageInput, 10);
                  if (Number.isFinite(parsed)) {
                    turnToPage(parsed);
                    setGoToPageModalOpen(false);
                  }
                }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    data-testid="mushaf-goto-modal-input"
                    min={1}
                    max={MUSHAF_TOTAL_PAGES}
                    value={modalPageInput}
                    onChange={(e) => setModalPageInput(e.target.value)}
                    aria-label={isArabic ? 'أدخل رقم الصفحة' : 'Enter page number'}
                    className="flex-1 min-w-0 min-h-[52px] px-4 rounded-2xl border-2 text-center text-lg font-black tabular-nums outline-none"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--accent)',
                      color: 'var(--ink)',
                    }}
                  />
                  <button
                    type="submit"
                    data-testid="mushaf-goto-modal-submit"
                    className="min-h-[52px] px-5 rounded-2xl text-sm font-black cursor-pointer tb-pressable shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    {isArabic ? 'انتقال' : 'Go'}
                  </button>
                </div>

                {/* Live Juz & Surah Preview for Entered Page */}
                <div
                  data-testid="mushaf-goto-modal-preview"
                  className="px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span className="truncate">{previewSurahs}</span>
                  <span className="shrink-0 tabular-nums" style={{ color: 'var(--accent)' }}>
                    {isArabic
                      ? `ص ${toArabicNum(previewNum)} · الجزء ${toArabicNum(previewMeta.juz)}`
                      : `p.${previewNum} · Juz ${previewMeta.juz}`}
                  </span>
                </div>
              </form>

              {/* Quick Landmark Page Chips */}
              <div className="space-y-2">
                <span className="text-[11px] font-black block text-start" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'صفحات سريعة:' : 'Quick Landmarks:'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {quickPages.map((qp) => (
                    <button
                      key={qp.page}
                      type="button"
                      data-testid={`mushaf-quick-page-${qp.page}`}
                      onClick={() => {
                        turnToPage(qp.page);
                        setGoToPageModalOpen(false);
                      }}
                      className="min-h-[48px] px-2.5 rounded-xl border text-xs font-bold cursor-pointer tb-pressable truncate"
                      style={
                        safePage === qp.page
                          ? {
                              backgroundColor: 'var(--accent)',
                              borderColor: 'var(--accent)',
                              color: 'var(--accent-ink)',
                            }
                          : {
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--border)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      {isArabic ? qp.ar : qp.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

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
