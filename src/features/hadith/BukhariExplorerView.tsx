// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Info,
  Languages,
  Loader2,
  MapPin,
  PlayCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { BUKHARI_BOOKS, BukhariBookMeta, getBukhariBookMeta } from './bukhariBooks';
import { BUKHARI_STARTER_BOOK_1 } from './bukhariStarterBook1';
import {
  TIMELINE_ERAS,
  buildChronologicalStoryline,
  sortHadithsByTimeline,
  type TimelineEraId,
} from './bukhariTimeline';
import {
  BUKHARI_AR_URL,
  BUKHARI_EN_URL,
  BukhariHadith,
  EDITION_APPROX_BYTES,
  HadithCacheStatus,
  HadithDownloadProgress,
  HadithLibraryState,
  clampHadithFontScale,
  deleteCachedEdition,
  downloadAndCacheEdition,
  formatMegabytes,
  getHadithCacheStatus,
  getHadithOfTheDay,
  loadHadithLibraryState,
  parseBukhariPayload,
  parseEnglishMap,
  readCachedEditionRaw,
  recordHadithRead,
  saveHadithLibraryState,
  searchBukhariHadiths,
  toggleHadithBookmark,
} from './bukhariStore';
import { HadithCard, toArabicDigits } from './HadithCard';
import { RescueHelpButton } from '../../components/RescueSheetModal';

export interface BukhariExplorerViewProps {
  onBack: () => void;
  onOpenModules?: () => void;
  onOpenRescue?: () => void;
  onOpenNahw?: () => void;
  isArabic?: boolean;
}

type ExplorerTab = 'books' | 'timeline' | 'search' | 'saved';

const PAGE_SIZE = 25;

export const BukhariExplorerView: React.FC<BukhariExplorerViewProps> = ({
  onBack,
  onOpenModules,
  onOpenRescue,
  onOpenNahw,
  isArabic = true,
}) => {
  const [library, setLibrary] = useState<HadithLibraryState>(() => loadHadithLibraryState());
  const [activeTab, setActiveTab] = useState<ExplorerTab>('books');
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [highlightedHadith, setHighlightedHadith] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [sortBookByTimeline, setSortBookByTimeline] = useState<boolean>(false);
  const [selectedEra, setSelectedEra] = useState<TimelineEraId | 'all'>('all');
  const [expandedTimelineId, setExpandedTimelineId] = useState<string | null>('tl-01-hira');

  // Pre-bundled Book 1 (كتاب بدء الوحي — 7 hadiths) is immediately readable; full 7,563-hadith archive downloads on demand
  const [hadiths, setHadiths] = useState<BukhariHadith[]>(BUKHARI_STARTER_BOOK_1);
  const [englishMap, setEnglishMap] = useState<Map<number, string> | null>(null);
  const [cacheStatus, setCacheStatus] = useState<HadithCacheStatus>({
    arCached: false,
    arBytes: 0,
    enCached: false,
    enBytes: 0,
  });
  const [initializing, setInitializing] = useState(true);
  const [downloadProgress, setDownloadProgress] = useState<HadithDownloadProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [bookFilter, setBookFilter] = useState('');
  const [creditsOpen, setCreditsOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const updateLibrary = useCallback(
    (updater: (prev: HadithLibraryState) => HadithLibraryState) => {
      setLibrary((prev) => {
        const next = updater(prev);
        saveHadithLibraryState(next);
        return next;
      });
    },
    []
  );

  // Check local IndexedDB / Capacitor Filesystem cache on mount (zero network traffic on boot)
  useEffect(() => {
    let cancelled = false;
    async function hydrateFromCache() {
      try {
        const status = await getHadithCacheStatus();
        if (cancelled) return;
        setCacheStatus(status);

        if (status.arCached) {
          const cachedAr = await readCachedEditionRaw('ara-bukhari');
          if (!cancelled && cachedAr) {
            setHadiths(parseBukhariPayload(cachedAr.rawJson));
          }
        }
        if (status.enCached) {
          const cachedEn = await readCachedEditionRaw('eng-bukhari');
          if (!cancelled && cachedEn) {
            setEnglishMap(parseEnglishMap(cachedEn.rawJson));
          }
        }
      } catch {
        // Ignore cache read failures
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    void hydrateFromCache();
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, []);

  const handleDownloadArabic = useCallback(async () => {
    setErrorMsg(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setDownloadProgress({
        edition: 'ara-bukhari',
        loadedBytes: 0,
        totalBytes: EDITION_APPROX_BYTES['ara-bukhari'],
        percent: 2,
      });
      const { rawJson, byteSize } = await downloadAndCacheEdition('ara-bukhari', {
        signal: controller.signal,
        onProgress: (p) => setDownloadProgress(p),
      });
      const parsed = parseBukhariPayload(rawJson);
      setHadiths(parsed);
      setCacheStatus((prev) => ({ ...prev, arCached: true, arBytes: byteSize }));
      setDownloadProgress(null);
    } catch (err) {
      setDownloadProgress(null);
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMsg(
        isArabic
          ? 'تعذّر تحميل صحيح البخاري. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.'
          : 'Could not download Sahih al-Bukhari. Check your connection and retry.'
      );
    }
  }, [isArabic]);

  const handleDownloadEnglish = useCallback(async () => {
    setErrorMsg(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setDownloadProgress({
        edition: 'eng-bukhari',
        loadedBytes: 0,
        totalBytes: EDITION_APPROX_BYTES['eng-bukhari'],
        percent: 2,
      });
      const { rawJson, byteSize } = await downloadAndCacheEdition('eng-bukhari', {
        signal: controller.signal,
        onProgress: (p) => setDownloadProgress(p),
      });
      setEnglishMap(parseEnglishMap(rawJson));
      setCacheStatus((prev) => ({ ...prev, enCached: true, enBytes: byteSize }));
      updateLibrary((prev) => ({ ...prev, showEnglish: true }));
      setDownloadProgress(null);
    } catch (err) {
      setDownloadProgress(null);
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMsg(
        isArabic
          ? 'تعذّر تحميل الترجمة الإنجليزية. أعد المحاولة عند توفر الإنترنت.'
          : 'Could not download English translation. Please retry when online.'
      );
    }
  }, [isArabic, updateLibrary]);

  const handleToggleEnglish = useCallback(() => {
    if (!library.showEnglish && !englishMap) {
      void handleDownloadEnglish();
      return;
    }
    updateLibrary((prev) => ({ ...prev, showEnglish: !prev.showEnglish }));
  }, [englishMap, handleDownloadEnglish, library.showEnglish, updateLibrary]);

  const handleClearCache = useCallback(async () => {
    await Promise.all([
      deleteCachedEdition('ara-bukhari'),
      deleteCachedEdition('eng-bukhari'),
    ]);
    setHadiths(BUKHARI_STARTER_BOOK_1);
    setEnglishMap(null);
    setSelectedBook(null);
    setCacheStatus({ arCached: false, arBytes: 0, enCached: false, enBytes: 0 });
  }, []);

  // Group hadiths by bookNumber once loaded
  const hadithsByBook = useMemo(() => {
    const map = new Map<number, BukhariHadith[]>();
    for (const h of hadiths) {
      let arr = map.get(h.bookNumber);
      if (!arr) {
        arr = [];
        map.set(h.bookNumber, arr);
      }
      arr.push(h);
    }
    return map;
  }, [hadiths]);

  const hadithByNumber = useMemo(() => {
    const map = new Map<number, BukhariHadith>();
    for (const h of hadiths) {
      if (!map.has(h.hadithNumber)) {
        map.set(h.hadithNumber, h);
      }
    }
    return map;
  }, [hadiths]);

  const dailyHadith = useMemo(() => getHadithOfTheDay(hadiths), [hadiths]);

  const filteredBooks = useMemo(() => {
    const q = bookFilter.trim().toLowerCase();
    if (!q) return BUKHARI_BOOKS;
    return BUKHARI_BOOKS.filter(
      (b) =>
        b.nameAr.includes(q) ||
        b.nameEn.toLowerCase().includes(q) ||
        String(b.bookNumber) === q
    );
  }, [bookFilter]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || hadiths.length === 0) return [];
    return searchBukhariHadiths(hadiths, searchQuery, englishMap, 60);
  }, [englishMap, hadiths, searchQuery]);

  const savedList = useMemo(() => {
    return Object.values(library.bookmarks).sort((a, b) => b.savedAt - a.savedAt);
  }, [library.bookmarks]);

  const openBookAtHadith = useCallback(
    (bookNumber: number, targetHadithNumber?: number) => {
      setSelectedBook(bookNumber);
      setHighlightedHadith(targetHadithNumber ?? null);

      const bookHadiths = hadithsByBook.get(bookNumber) ?? [];
      if (targetHadithNumber) {
        const idx = bookHadiths.findIndex((h) => h.hadithNumber === targetHadithNumber);
        setVisibleCount(idx >= 0 ? Math.max(PAGE_SIZE, idx + 10) : PAGE_SIZE);
        updateLibrary((prev) => recordHadithRead(prev, bookNumber, targetHadithNumber));
        window.setTimeout(() => {
          document
            .getElementById(`hadith-card-${targetHadithNumber}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      } else {
        setVisibleCount(PAGE_SIZE);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [hadithsByBook, updateLibrary]
  );

  const handleToggleBookmark = useCallback(
    (hadith: BukhariHadith, companion: string | null, snippet: string) => {
      updateLibrary((prev) =>
        toggleHadithBookmark(prev, {
          hadithNumber: hadith.hadithNumber,
          bookNumber: hadith.bookNumber,
          companion,
          snippet,
        }).nextState
      );
    },
    [updateLibrary]
  );

  const handleMarkRead = useCallback(
    (hadith: BukhariHadith) => {
      updateLibrary((prev) => recordHadithRead(prev, hadith.bookNumber, hadith.hadithNumber));
    },
    [updateLibrary]
  );

  const activeBookMeta: BukhariBookMeta | undefined = selectedBook
    ? getBukhariBookMeta(selectedBook)
    : undefined;
  const activeBookHadiths = useMemo(() => {
    const list = selectedBook ? hadithsByBook.get(selectedBook) ?? [] : [];
    return sortBookByTimeline ? sortHadithsByTimeline(list) : list;
  }, [hadithsByBook, selectedBook, sortBookByTimeline]);

  const timelineStoryline = useMemo(
    () => buildChronologicalStoryline(hadithByNumber, selectedEra),
    [hadithByNumber, selectedEra]
  );

  return (
    <div
      data-testid="bukhari-explorer-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pt-safe pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Top Sticky Header — Title owns Row 1 with full breathing room; utilities live in compact Row 2 */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-5 pt-2.5 pb-2 space-y-2">
          {/* Row 1: Back + Unclipped Full Title + Info */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                data-testid="bukhari-back-btn"
                onClick={() => {
                  if (selectedBook !== null) {
                    setSelectedBook(null);
                    setHighlightedHadith(null);
                  } else {
                    onBack();
                  }
                }}
                aria-label={isArabic ? 'رجوع' : 'Back'}
                className="h-12 w-12 min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                {isArabic ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
              </button>

              <div className="min-w-0 flex-1">
                <h1 className="text-[18px] sm:text-xl font-black leading-snug break-words" style={{ color: 'var(--ink)' }}>
                  {activeBookMeta
                    ? isArabic
                      ? activeBookMeta.nameAr
                      : activeBookMeta.nameEn
                    : isArabic
                      ? 'صحيح البخاري'
                      : 'Sahih al-Bukhari'}
                </h1>
                <p className="text-xs font-bold text-amber-300/90 leading-snug">
                  {activeBookMeta
                    ? isArabic
                      ? `كتاب ${toArabicDigits(activeBookMeta.bookNumber)} من ٩٧ · ${toArabicDigits(activeBookHadiths.length)} حديث`
                      : `Book ${activeBookMeta.bookNumber} of 97 · ${activeBookHadiths.length} hadiths`
                    : isArabic
                      ? '٩٧ كتاباً · السند المصوّر · قراءة بدون إنترنت'
                      : '97 Books · Visual Sanad · Offline Reader'}
                </p>
              </div>
            </div>

            {/* + الأقسام + Sources & Credits Modal Trigger + Universal ؟ Rescue */}
            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenModules && (
                <button
                  type="button"
                  data-testid="bukhari-modules-btn"
                  onClick={onOpenModules}
                  aria-label={isArabic ? 'الأقسام' : 'Sections'}
                  className="h-12 min-w-[48px] px-3 rounded-2xl border border-slate-500/30 bg-[#131C31] hover:bg-[#1B2742] text-[#F8FAFC] font-black text-xs inline-flex items-center gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition shrink-0"
                >
                  <Plus size={15} className="text-emerald-400 shrink-0" />
                  <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="bukhari-credits-btn"
                onClick={() => setCreditsOpen(true)}
                aria-label={isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
                className="h-12 w-12 rounded-2xl border border-slate-500/30 bg-[#131C31] text-slate-300 hover:text-amber-300 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
              >
                <Info size={18} />
              </button>
              {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} />}
            </div>
          </div>

          {/* Row 2: Compact Reading Utility Strip (Font Size + Quick Nahw Tab + Optional English) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-500/15">
            <div className="inline-flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400">
                {isArabic ? 'حجم الخط:' : 'Text size:'}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateLibrary((prev) => ({
                    ...prev,
                    fontScale: clampHadithFontScale(prev.fontScale - 0.1),
                  }))
                }
                aria-label={isArabic ? 'تصغير الخط' : 'Decrease font size'}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-500/30 bg-[#131C31] text-xs font-black text-slate-200 cursor-pointer active:scale-95 transition"
              >
                {isArabic ? 'تصغير' : 'A-'}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateLibrary((prev) => ({
                    ...prev,
                    fontScale: clampHadithFontScale(prev.fontScale + 0.1),
                  }))
                }
                aria-label={isArabic ? 'تكبير الخط' : 'Increase font size'}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-500/30 bg-[#131C31] text-xs font-black text-slate-200 cursor-pointer active:scale-95 transition"
              >
                {isArabic ? 'تكبير' : 'A+'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {onOpenNahw && (
                <button
                  type="button"
                  data-testid="bukhari-quick-nahw-btn"
                  onClick={onOpenNahw}
                  className="min-h-[48px] px-3 rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer active:scale-[0.98] transition"
                >
                  <span aria-hidden="true">✍️</span>
                  <span>{isArabic ? 'النحو' : 'Nahw'}</span>
                </button>
              )}

              {/* Optional English toggle */}
              <button
                type="button"
                data-testid="bukhari-english-toggle"
                onClick={handleToggleEnglish}
                aria-pressed={library.showEnglish}
                title={isArabic ? 'إظهار/إخفاء الترجمة الإنجليزية' : 'Toggle English Translation'}
                className={`min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition ${
                  library.showEnglish
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-500/30 bg-[#131C31] text-slate-300'
                }`}
              >
                <Languages size={15} />
                <span>{isArabic ? 'ترجمة إنجليزية' : 'EN'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-5 py-4 space-y-4">
        {/* Offline Download / Cache Status Card */}
        {!initializing && (
          <section
            data-testid="bukhari-offline-banner"
            className="rounded-3xl border border-amber-400/30 bg-[#131C31] p-4"
          >
            {downloadProgress ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-amber-200">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin text-amber-300" />
                    {downloadProgress.edition === 'ara-bukhari'
                      ? isArabic
                        ? 'جارٍ تحميل صحيح البخاري للقراءة بدون إنترنت...'
                        : 'Downloading Sahih al-Bukhari for offline reading...'
                      : isArabic
                        ? 'جارٍ تحميل الترجمة الإنجليزية...'
                        : 'Downloading English translation...'}
                  </span>
                  <span>
                    {formatMegabytes(downloadProgress.loadedBytes, isArabic)} /{' '}
                    {formatMegabytes(downloadProgress.totalBytes, isArabic)} ({isArabic ? toArabicDigits(downloadProgress.percent) : downloadProgress.percent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#0B1120] overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-150"
                    style={{ width: `${downloadProgress.percent}%` }}
                  />
                </div>
              </div>
            ) : !cacheStatus.arCached ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-black text-[#F8FAFC] flex items-center gap-2">
                    <WifiOff size={18} className="text-amber-400 shrink-0" />
                    <span>
                      {isArabic
                        ? 'حمّل صحيح البخاري كاملاً للقراءة بدون إنترنت'
                        : 'Download Full Sahih al-Bukhari for Offline Reading'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-300">
                    {isArabic
                      ? `كتاب بدء الوحي جاهز للقراءة الآن · حمّل باقي الكتب (٧٬٥٦٣ حديثاً · ${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], true)}) لحفظها على جهازك.`
                      : `Book 1 (Revelation) is ready to read now · download the full 7,563-hadith collection (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], false)}) for offline access.`}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="bukhari-download-offline-btn"
                  onClick={() => void handleDownloadArabic()}
                  className="min-h-[50px] px-4 py-2.5 rounded-2xl tb-btn-3d tb-btn-gold text-[#0B1120] font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <Download size={18} />
                  <span>
                    {isArabic
                      ? `تحميل النسخة الكاملة (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], true)})`
                      : `Download Full Archive (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], false)})`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-300">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <span>
                    {isArabic
                      ? `محفوظ للقراءة بدون إنترنت (${formatMegabytes(cacheStatus.arBytes + cacheStatus.enBytes, true)})`
                      : `Cached Offline (${formatMegabytes(cacheStatus.arBytes + cacheStatus.enBytes, false)})`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!cacheStatus.enCached && (
                    <button
                      type="button"
                      onClick={() => void handleDownloadEnglish()}
                      className="min-h-[40px] px-3 rounded-xl border border-slate-500/30 bg-[#0B1120] text-xs font-bold text-slate-200 hover:text-white cursor-pointer"
                    >
                      {isArabic
                        ? `+ تحميل الترجمة الإنجليزية (${formatMegabytes(EDITION_APPROX_BYTES['eng-bukhari'], true)})`
                        : `+ Cache EN (${formatMegabytes(EDITION_APPROX_BYTES['eng-bukhari'], false)})`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleClearCache()}
                    aria-label={isArabic ? 'حذف النسخة المحفوظة' : 'Clear offline cache'}
                    className="min-h-[40px] min-w-[40px] rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-300 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="mt-2.5 text-xs font-bold text-rose-300">{errorMsg}</p>
            )}
          </section>
        )}

        {/* Resume Last-Read 1-Tap Strip */}
        {selectedBook === null && library.lastRead && hadiths.length > 0 && (
          <button
            type="button"
            data-testid="bukhari-resume-btn"
            onClick={() =>
              openBookAtHadith(library.lastRead!.bookNumber, library.lastRead!.hadithNumber)
            }
            className="w-full min-h-[54px] px-4 py-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition text-start"
          >
            <div className="flex items-center gap-3 min-w-0">
              <PlayCircle size={22} className="text-emerald-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-black text-emerald-300">
                  {isArabic ? 'متابعة القراءة من حيث توقفت' : 'Resume Reading'}
                </div>
                <div className="text-sm font-bold text-[#F8FAFC] truncate">
                  {getBukhariBookMeta(library.lastRead.bookNumber)?.nameAr ??
                    `كتاب ${library.lastRead.bookNumber}`}{' '}
                  ·{' '}
                  {isArabic
                    ? `حديث #${toArabicDigits(library.lastRead.hadithNumber)}`
                    : `Hadith #${library.lastRead.hadithNumber}`}
                </div>
              </div>
            </div>
            <span className="text-xs font-black text-emerald-200 shrink-0">
              {isArabic ? 'فتح ◀' : 'Open ▶'}
            </span>
          </button>
        )}

        {/* Selected Book Reader View */}
        {selectedBook !== null && activeBookMeta ? (
          <section className="space-y-4">
            {activeBookHadiths.length === 0 ? (
              <div className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-6 text-center space-y-2">
                <p className="text-sm font-bold text-slate-200">
                  {isArabic
                    ? `أحاديث «${activeBookMeta.nameAr}» ضمن النسخة الكاملة — اضغط على زر التحميل بالأعلى لحفظ جميع الكتب على جهازك.`
                    : `${activeBookMeta.nameEn} is included in the full offline archive — use the Download button above to cache all 97 books.`}
                </p>
              </div>
            ) : (
              <>
                {/* Book Order vs Chronological Timeline Sort Toggle */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-xs font-bold text-slate-400">
                    {isArabic ? 'ترتيب عرض الأحاديث:' : 'Sort hadiths by:'}
                  </span>
                  <div className="inline-flex p-1 rounded-xl bg-[#131C31] border border-slate-500/25 gap-1">
                    <button
                      type="button"
                      data-testid="bukhari-sort-canonical"
                      onClick={() => setSortBookByTimeline(false)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${
                        !sortBookByTimeline
                          ? 'bg-amber-400 text-[#0B1120]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isArabic ? 'ترتيب الكتاب' : 'Book Order'}
                    </button>
                    <button
                      type="button"
                      data-testid="bukhari-sort-timeline"
                      onClick={() => setSortBookByTimeline(true)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition ${
                        sortBookByTimeline
                          ? 'bg-amber-400 text-[#0B1120]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Clock size={13} />
                      <span>{isArabic ? 'الخط الزمني' : 'Timeline'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {activeBookHadiths.slice(0, visibleCount).map((h) => (
                    <HadithCard
                      key={`${h.hadithNumber}-${h.hadithInBook}`}
                      hadith={h}
                      englishText={englishMap?.get(h.hadithNumber) ?? h.textEn}
                      showEnglish={library.showEnglish}
                      fontScale={library.fontScale}
                      isBookmarked={Boolean(library.bookmarks[h.hadithNumber])}
                      isArabic={isArabic}
                      highlighted={highlightedHadith === h.hadithNumber}
                      onToggleBookmark={handleToggleBookmark}
                      onMarkRead={handleMarkRead}
                    />
                  ))}
                </div>

                {visibleCount < activeBookHadiths.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="w-full min-h-[52px] rounded-2xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-black text-sm cursor-pointer"
                  >
                    {isArabic
                      ? `عرض المزيد (${toArabicDigits(activeBookHadiths.length - visibleCount)} حديث متبقٍ)`
                      : `Load More (${activeBookHadiths.length - visibleCount} remaining)`}
                  </button>
                )}

                {/* Prev / Next Book Navigation */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    disabled={selectedBook <= 1}
                    onClick={() => openBookAtHadith(selectedBook - 1)}
                    className="min-h-[48px] px-3 rounded-2xl border border-slate-500/30 bg-[#131C31] disabled:opacity-40 text-xs sm:text-sm font-black text-[#F8FAFC] cursor-pointer"
                  >
                    {isArabic ? '→ الكتاب السابق' : '← Previous Book'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedBook >= 97}
                    onClick={() => openBookAtHadith(selectedBook + 1)}
                    className="min-h-[48px] px-3 rounded-2xl border border-slate-500/30 bg-[#131C31] disabled:opacity-40 text-xs sm:text-sm font-black text-[#F8FAFC] cursor-pointer"
                  >
                    {isArabic ? 'الكتاب التالي ←' : 'Next Book →'}
                  </button>
                </div>
              </>
            )}
          </section>
        ) : (
          <>
            {/* Navigation Tabs: 97 Books | Timeline Storyline | Instant Search | My Saved Hadiths */}
            <nav
              aria-label={isArabic ? 'أقسام صحيح البخاري' : 'Sahih al-Bukhari sections'}
              className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#131C31] border border-slate-500/25"
            >
              <button
                type="button"
                data-testid="bukhari-tab-books"
                onClick={() => setActiveTab('books')}
                className={`min-h-[48px] px-1.5 rounded-xl text-[11px] sm:text-sm font-black flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer transition ${
                  activeTab === 'books'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen size={15} />
                <span>{isArabic ? 'الكتب (٩٧)' : 'Books'}</span>
              </button>

              <button
                type="button"
                data-testid="bukhari-tab-timeline"
                onClick={() => setActiveTab('timeline')}
                className={`min-h-[48px] px-1.5 rounded-xl text-[11px] sm:text-sm font-black flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer transition ${
                  activeTab === 'timeline'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Clock size={15} />
                <span>{isArabic ? 'الخط الزمني' : 'Timeline'}</span>
              </button>

              <button
                type="button"
                data-testid="bukhari-tab-search"
                onClick={() => setActiveTab('search')}
                className={`min-h-[48px] px-1.5 rounded-xl text-[11px] sm:text-sm font-black flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer transition ${
                  activeTab === 'search'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Search size={15} />
                <span>{isArabic ? 'بحث' : 'Search'}</span>
              </button>

              <button
                type="button"
                data-testid="bukhari-tab-saved"
                onClick={() => setActiveTab('saved')}
                className={`min-h-[48px] px-1.5 rounded-xl text-[11px] sm:text-sm font-black flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer transition ${
                  activeTab === 'saved'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Bookmark size={15} />
                <span>
                  {isArabic
                    ? `محفوظ (${toArabicDigits(savedList.length)})`
                    : `Saved (${savedList.length})`}
                </span>
              </button>
            </nav>

            {/* TAB: Chronological Hadith Storyline (قصة السيرة بالتسلسل الزمني) */}
            {activeTab === 'timeline' && (
              <section
                data-testid="bukhari-timeline-view"
                className="space-y-4 text-start"
              >
                {/* Intro Header Card */}
                <div className="rounded-3xl p-4 sm:p-5 border border-amber-400/35 bg-gradient-to-br from-[#162038] via-[#131C31] to-[#0E1629] space-y-2 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-black text-[#FEF3C7] flex items-center gap-2">
                      <Clock size={18} className="text-amber-300 shrink-0" />
                      <span>
                        {isArabic
                          ? 'الخط الزمني لأحاديث صحيح البخاري'
                          : 'Chronological Hadith Storyline'}
                      </span>
                    </h2>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/20 border border-amber-400/35 text-amber-200 shrink-0">
                      {isArabic ? '١٣ ق.هـ - ١١ هـ' : '13 BH - 11 AH'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-300 leading-relaxed">
                    {isArabic
                      ? 'عِش تسلسل الأحاديث النبوية حسب ترتيبها التاريخي الدقيق من أول لحظة في غار حراء حتى حجة الوداع — بدلاً من الترتيب الموضوعي للكتب.'
                      : 'Experience landmark Sahih al-Bukhari narrations in accurate historical order—from Cave Hira (610 CE) through the Farewell Pilgrimage (632 CE).'}
                  </p>
                </div>

                {/* Era Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    type="button"
                    data-testid="timeline-era-all"
                    onClick={() => setSelectedEra('all')}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-black border whitespace-nowrap cursor-pointer transition shrink-0 ${
                      selectedEra === 'all'
                        ? 'bg-amber-400 border-amber-400 text-[#0B1120]'
                        : 'bg-[#131C31] border-slate-500/30 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isArabic ? 'كل المراحل (١٧)' : 'All Eras (17)'}
                  </button>
                  {TIMELINE_ERAS.map((era) => {
                    const active = selectedEra === era.id;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        data-testid={`timeline-era-${era.id}`}
                        onClick={() => setSelectedEra(era.id)}
                        className={`min-h-[38px] px-3.5 rounded-full text-xs font-black border whitespace-nowrap cursor-pointer transition shrink-0 ${
                          active
                            ? 'bg-amber-400 border-amber-400 text-[#0B1120]'
                            : 'bg-[#131C31] border-slate-500/30 text-slate-300 hover:text-white'
                        }`}
                      >
                        {isArabic ? era.titleAr : era.titleEn}
                      </button>
                    );
                  })}
                </div>

                {/* Vertical Golden Timeline Spine */}
                <div className="relative space-y-4">
                  {timelineStoryline.map(({ event, eraMeta, hadith }) => {
                    const isExpanded = expandedTimelineId === event.id;
                    return (
                      <article
                        key={event.id}
                        data-testid={`timeline-event-${event.hadithNumber}`}
                        className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-4 space-y-3 shadow-lg"
                      >
                        {/* Top Metadata Row */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-full bg-amber-400 text-[#0B1120] font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                              {isArabic
                                ? toArabicDigits(event.chronologicalOrder)
                                : event.chronologicalOrder}
                            </span>
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/15 border border-amber-400/35 text-amber-200">
                              {isArabic ? event.dateLabelAr : event.dateLabelEn}
                            </span>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${eraMeta.accentClass}`}
                          >
                            {isArabic ? eraMeta.titleAr : eraMeta.titleEn}
                          </span>
                        </div>

                        {/* Storyline Title & Context */}
                        <div className="space-y-1">
                          <h3 className="text-base sm:text-lg font-black text-[#F8FAFC] leading-snug">
                            {isArabic ? event.titleAr : event.titleEn}
                          </h3>
                          <p className="text-xs sm:text-sm font-medium text-slate-300 leading-relaxed">
                            {isArabic ? event.storyAr : event.storyEn}
                          </p>
                          <div className="flex items-center gap-3 pt-1 text-[11px] font-bold text-slate-400 flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} className="text-amber-400" />
                              {isArabic ? event.locationAr : event.locationEn}
                            </span>
                            <span>
                              {isArabic
                                ? `صحيح البخاري · حديث #${toArabicDigits(event.hadithNumber)}`
                                : `Sahih al-Bukhari · Hadith #${event.hadithNumber}`}
                            </span>
                          </div>
                        </div>

                        {/* Action / Inline Hadith Card */}
                        {hadith ? (
                          <div className="space-y-2.5 pt-1">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTimelineId(isExpanded ? null : event.id)
                                }
                                className="min-h-[42px] px-4 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 font-black text-xs sm:text-sm cursor-pointer transition"
                              >
                                {isExpanded
                                  ? isArabic
                                    ? 'إخفاء نص الحديث'
                                    : 'Hide Hadith Text'
                                  : isArabic
                                    ? 'اقرأ نص الحديث بالسند'
                                    : 'Read Full Hadith & Sanad'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openBookAtHadith(event.bookNumber, event.hadithNumber)
                                }
                                className="min-h-[42px] px-3 rounded-xl bg-[#0B1120] border border-slate-600/40 text-slate-300 hover:text-white font-bold text-xs cursor-pointer transition"
                              >
                                {isArabic ? 'افتح في الكتاب' : 'Open in Book'}
                              </button>
                            </div>

                            {isExpanded && (
                              <HadithCard
                                hadith={hadith}
                                englishText={englishMap?.get(hadith.hadithNumber) ?? hadith.textEn}
                                showEnglish={library.showEnglish}
                                fontScale={library.fontScale}
                                isBookmarked={Boolean(library.bookmarks[hadith.hadithNumber])}
                                isArabic={isArabic}
                                onToggleBookmark={handleToggleBookmark}
                                onMarkRead={handleMarkRead}
                              />
                            )}
                          </div>
                        ) : (
                          <div className="pt-1 flex items-center justify-between gap-2 rounded-2xl bg-[#0B1120]/80 border border-slate-600/30 px-3.5 py-2.5">
                            <span className="text-xs font-bold text-slate-400">
                              {isArabic
                                ? 'نص الحديث الكامل متاح بعد تحميل النسخة الكاملة (٥.١ م.ب)'
                                : 'Full hadith text unlocks after downloading the offline archive'}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDownloadArabic()}
                              className="min-h-[36px] px-3 rounded-xl bg-amber-400 text-[#0B1120] font-black text-xs shrink-0 cursor-pointer"
                            >
                              {isArabic ? 'تحميل' : 'Download'}
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* TAB 1: 97-Book Index + Hadith of the Day */}
            {activeTab === 'books' && (
              <div className="space-y-4">
                {/* Hadith of the Day Card */}
                {dailyHadith && (
                  <section data-testid="bukhari-hadith-of-day" className="space-y-2">
                    <div className="flex items-center gap-2 px-1">
                      <Sparkles size={16} className="text-amber-400" />
                      <h2 className="text-sm font-black text-amber-300">
                        {isArabic ? 'حديث اليوم' : 'Hadith of the Day'}
                      </h2>
                    </div>
                    <HadithCard
                      hadith={dailyHadith}
                      englishText={englishMap?.get(dailyHadith.hadithNumber)}
                      showEnglish={library.showEnglish}
                      fontScale={library.fontScale}
                      isBookmarked={Boolean(library.bookmarks[dailyHadith.hadithNumber])}
                      isArabic={isArabic}
                      onToggleBookmark={handleToggleBookmark}
                      onMarkRead={handleMarkRead}
                    />
                  </section>
                )}

                {/* Filter 97 Books */}
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute top-1/2 -translate-y-1/2 start-3.5 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={bookFilter}
                    onChange={(e) => setBookFilter(e.target.value)}
                    placeholder={
                      isArabic
                        ? 'تصفية كتب صحيح البخاري (مثل: الإيمان، الصلاة، الأدب)...'
                        : 'Filter 97 books (e.g., Belief, Prayer, Manners)...'
                    }
                    className="w-full min-h-[48px] ps-10 pe-4 rounded-2xl border border-slate-500/30 bg-[#131C31] text-sm font-bold text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* 97-Book Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredBooks.map((book) => {
                    const actualCount =
                      hadithsByBook.get(book.bookNumber)?.length ??
                      Math.max(1, book.lastHadith - book.firstHadith + 1);
                    const readCount = library.readHadithsByBook[book.bookNumber]?.length ?? 0;
                    const pct = Math.min(100, Math.round((readCount / Math.max(1, actualCount)) * 100));

                    return (
                      <button
                        key={book.bookNumber}
                        type="button"
                        data-testid={`bukhari-book-${book.bookNumber}`}
                        onClick={() => openBookAtHadith(book.bookNumber)}
                        className="w-full min-h-[72px] p-3.5 rounded-2xl border border-slate-500/25 bg-[#131C31] hover:border-amber-400/50 text-start flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.98] transition"
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 font-black text-xs flex items-center justify-center shrink-0">
                              {isArabic ? toArabicDigits(book.bookNumber) : book.bookNumber}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-black text-[#F8FAFC] truncate">
                                {isArabic ? book.nameAr : book.nameEn}
                              </div>
                              {(!isArabic || library.showEnglish) && (
                                <div className="text-[11px] font-bold text-slate-400 truncate">
                                  {isArabic ? book.nameEn : book.nameAr}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-amber-200/90 shrink-0">
                            {isArabic
                              ? `${toArabicDigits(actualCount)} حديث`
                              : `${actualCount}`}
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-[#0B1120] overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Instant Diacritic-Insensitive Search */}
            {activeTab === 'search' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute top-1/2 -translate-y-1/2 start-3.5 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="search"
                    data-testid="bukhari-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isArabic
                        ? 'ابحث بكلمة (بدون تشكيل)، اسم راوٍ، أو رقم حديث مثل #1 أو 6412...'
                        : 'Search Arabic keyword, narrator, or Hadith # (#1 to #7563)...'
                    }
                    className="w-full min-h-[52px] ps-10 pe-4 rounded-2xl border border-amber-400/40 bg-[#131C31] text-sm font-bold text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-amber-300"
                  />
                </div>

                {/* Quick Search Suggestions */}
                <div className="flex flex-wrap gap-2">
                  {['الأعمال بالنيات', 'أبي هريرة', 'عائشة', '#1', '#6018', '#6412'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSearchQuery(chip)}
                      className="min-h-[40px] px-3 rounded-xl border border-slate-500/30 bg-[#131C31] hover:border-amber-400/50 text-xs font-bold text-slate-200 cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {hadiths.length === 0 ? (
                  <div className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-6 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-300">
                      {isArabic
                        ? 'حمّل النسخة الكاملة من الأعلى لتفعيل البحث الفوري في جميع الأحاديث بدون إنترنت.'
                        : 'Download the full archive above to enable instant offline search across all 7,563 hadiths.'}
                    </p>
                  </div>
                ) : searchQuery.trim() ? (
                  <div className="space-y-3">
                    <div className="text-xs font-black text-slate-400 px-1">
                      {isArabic
                        ? `النتائج: ${toArabicDigits(searchResults.length)}${searchResults.length >= 60 ? '+' : ''}`
                        : `Results: ${searchResults.length}${searchResults.length >= 60 ? '+' : ''}`}
                    </div>
                    {searchResults.length === 0 ? (
                      <div className="rounded-2xl border border-slate-500/25 bg-[#131C31] p-5 text-center text-sm font-bold text-slate-400">
                        {isArabic ? 'لم يتم العثور على أحاديث مطابقة.' : 'No matching hadiths found.'}
                      </div>
                    ) : (
                      searchResults.map((h) => (
                        <HadithCard
                          key={`search-${h.hadithNumber}-${h.hadithInBook}`}
                          hadith={h}
                          englishText={englishMap?.get(h.hadithNumber)}
                          showEnglish={library.showEnglish}
                          fontScale={library.fontScale}
                          isBookmarked={Boolean(library.bookmarks[h.hadithNumber])}
                          isArabic={isArabic}
                          onToggleBookmark={handleToggleBookmark}
                          onMarkRead={handleMarkRead}
                        />
                      ))
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {/* TAB 3: My Saved Hadiths (محفوظاتي) */}
            {activeTab === 'saved' && (
              <div className="space-y-3">
                {savedList.length === 0 ? (
                  <div className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-6 text-center space-y-2">
                    <Bookmark size={28} className="mx-auto text-amber-400/70" />
                    <p className="text-sm font-black text-slate-200">
                      {isArabic ? 'لا توجد أحاديث محفوظة بعد' : 'No saved hadiths yet'}
                    </p>
                    <p className="text-xs font-bold text-slate-400">
                      {isArabic
                        ? 'اضغط على زر الحفظ في أي حديث للرجوع إليه بسهولة لاحقاً.'
                        : 'Tap the bookmark button on any hadith to keep it here.'}
                    </p>
                  </div>
                ) : (
                  savedList.map((bm) => {
                    const fullHadith = hadithByNumber.get(bm.hadithNumber);
                    if (fullHadith) {
                      return (
                        <HadithCard
                          key={`saved-${bm.hadithNumber}`}
                          hadith={fullHadith}
                          englishText={englishMap?.get(fullHadith.hadithNumber)}
                          showEnglish={library.showEnglish}
                          fontScale={library.fontScale}
                          isBookmarked={true}
                          isArabic={isArabic}
                          onToggleBookmark={handleToggleBookmark}
                          onMarkRead={handleMarkRead}
                        />
                      );
                    }
                    const bookMeta = getBukhariBookMeta(bm.bookNumber);
                    return (
                      <div
                        key={`saved-snippet-${bm.hadithNumber}`}
                        className="rounded-2xl border border-slate-500/25 bg-[#131C31] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-amber-300">
                            #{toArabicDigits(bm.hadithNumber)} · {bookMeta?.nameAr}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateLibrary((prev) =>
                                toggleHadithBookmark(prev, {
                                  hadithNumber: bm.hadithNumber,
                                  bookNumber: bm.bookNumber,
                                  companion: bm.companion,
                                  snippet: bm.snippet,
                                }).nextState
                              )
                            }
                            className="min-h-[40px] px-3 rounded-xl border border-rose-400/30 text-rose-300 text-xs font-bold cursor-pointer"
                          >
                            {isArabic ? 'إزالة' : 'Remove'}
                          </button>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed">{bm.snippet}...</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Sources & Credits Modal */}
      {creditsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
          className="fixed inset-0 z-[240] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreditsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-amber-400/35 bg-[#131C31] p-5 space-y-4 text-[#F8FAFC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black text-amber-300">
                {isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
              </h2>
              <button
                type="button"
                onClick={() => setCreditsOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-500/30 bg-[#0B1120] flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-200">
              <p>
                <strong className="text-white">
                  {isArabic ? 'المصدر العلمي:' : 'Classical Source:'}
                </strong>{' '}
                {isArabic
                  ? 'الجامع المسند الصحيح المختصر (صحيح البخاري) للإمام أبي عبد الله محمد بن إسماعيل البخاري رحمه الله. يُعرض النص العربي كما ورد حرفياً دون أي تعديل أو توليد بالذكاء الاصطناعي.'
                  : 'Sahih al-Bukhari by Imam Muhammad ibn Ismail al-Bukhari. Arabic text is displayed verbatim without alteration or AI generation.'}
              </p>

              <p>
                <strong className="text-white">
                  {isArabic ? 'واجهة البيانات المفتوحة:' : 'Open Data API:'}
                </strong>{' '}
                <code className="text-amber-300">fawazahmed0/hadith-api</code>{' '}
                {isArabic
                  ? '(مُستضافة عبر شبكة jsDelivr CDN وتُحفظ محلياً على جهازك للقراءة بدون إنترنت).'
                  : '(served via jsDelivr CDN and cached locally for offline reading).'}
              </p>

              <div className="rounded-xl bg-[#0B1120] border border-slate-500/25 p-3 text-[11px] font-mono text-slate-300 break-all space-y-1" dir="ltr">
                <div>AR: {BUKHARI_AR_URL}</div>
                <div>EN: {BUKHARI_EN_URL}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreditsOpen(false)}
              className="w-full min-h-[48px] rounded-2xl tb-btn-3d tb-btn-gold text-[#0B1120] font-black text-sm cursor-pointer"
            >
              {isArabic ? 'حسناً' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
