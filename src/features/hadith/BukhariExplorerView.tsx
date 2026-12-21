// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
import {
  BUKHARI_BOOKS,
  BUKHARI_START_HERE_BOOKS,
  BUKHARI_THEMATIC_CHAPTERS,
  BukhariBookMeta,
  getBukhariBookMeta,
} from './bukhariBooks';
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
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({
    'faith-knowledge': true,
  });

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

  const filteredBookSet = useMemo(
    () => new Set(filteredBooks.map((b) => b.bookNumber)),
    [filteredBooks]
  );

  const visibleChapters = useMemo(() => {
    const base =
      selectedChapterId === 'all'
        ? BUKHARI_THEMATIC_CHAPTERS
        : BUKHARI_THEMATIC_CHAPTERS.filter((c) => c.id === selectedChapterId);

    return base
      .map((chapter) => ({
        chapter,
        books: chapter.bookNumbers
          .filter((num) => filteredBookSet.has(num))
          .map((num) => getBukhariBookMeta(num))
          .filter((b): b is BukhariBookMeta => Boolean(b)),
      }))
      .filter((entry) => entry.books.length > 0);
  }, [filteredBookSet, selectedChapterId]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || hadiths.length === 0) return [];
    return searchBukhariHadiths(hadiths, searchQuery, englishMap, 60);
  }, [englishMap, hadiths, searchQuery]);

  const savedList = useMemo(() => {
    return Object.values(library.bookmarks).sort((a, b) => b.savedAt - a.savedAt);
  }, [library.bookmarks]);

  const totalReadHadiths = useMemo(() => {
    return Object.values(library.readHadithsByBook).reduce((sum, list) => sum + list.length, 0);
  }, [library.readHadithsByBook]);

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

  const renderBookButton = (book: BukhariBookMeta) => {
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
        className="w-full min-h-[72px] p-3.5 rounded-2xl border text-start flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.98] transition"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        <div className="flex items-start justify-between gap-2 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-xl border font-black text-xs flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--gold)' }}
            >
              {isArabic ? toArabicDigits(book.bookNumber) : book.bookNumber}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                {isArabic ? book.nameAr : book.nameEn}
              </div>
              {(!isArabic || library.showEnglish) && (
                <div className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? book.nameEn : book.nameAr}
                </div>
              )}
            </div>
          </div>
          <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--gold)' }}>
            {isArabic ? `${toArabicDigits(actualCount)} حديث` : `${actualCount}`}
          </span>
        </div>

        <div
          className="w-full h-1.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <div
            className="h-full transition-all"
            style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
      </button>
    );
  };

  return (
    <div
      data-testid="bukhari-explorer-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pt-safe pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Top Sticky Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-5 pt-2.5 pb-2 space-y-2">
          {/* Row 1: Back + Title + Sections/Info/Rescue */}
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
                <p className="text-xs font-bold leading-snug" style={{ color: 'var(--gold)' }}>
                  {activeBookMeta
                    ? isArabic
                      ? `كتاب ${toArabicDigits(activeBookMeta.bookNumber)} من ٩٧ · ${toArabicDigits(activeBookHadiths.length)} حديث`
                      : `Book ${activeBookMeta.bookNumber} of 97 · ${activeBookHadiths.length} hadiths`
                    : isArabic
                      ? '٩٧ كتاباً مرتّبة موضوعياً · شرح موثّق · قراءة أوفلاين'
                      : '97 Books in 7 Chapters · Official Sharh · Offline Reader'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenModules && (
                <button
                  type="button"
                  data-testid="bukhari-modules-btn"
                  onClick={onOpenModules}
                  aria-label={isArabic ? 'الأقسام' : 'Sections'}
                  className="h-12 min-w-[48px] px-3 rounded-2xl border font-black text-xs inline-flex items-center gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition shrink-0"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <Plus size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
                  <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="bukhari-credits-btn"
                onClick={() => setCreditsOpen(true)}
                aria-label={isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
                className="h-12 w-12 rounded-2xl border flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              >
                <Info size={18} />
              </button>
              {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} />}
            </div>
          </div>

          {/* Row 2: Compact Reading Utility Strip */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="inline-flex items-center gap-1.5">
              <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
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
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black cursor-pointer active:scale-95 transition"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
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
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border text-xs font-black cursor-pointer active:scale-95 transition"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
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
                  className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span aria-hidden="true">✍️</span>
                  <span>{isArabic ? 'النحو' : 'Nahw'}</span>
                </button>
              )}

              <button
                type="button"
                data-testid="bukhari-english-toggle"
                onClick={handleToggleEnglish}
                aria-pressed={library.showEnglish}
                title={isArabic ? 'إظهار/إخفاء الترجمة الإنجليزية' : 'Toggle English Translation'}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
                style={
                  library.showEnglish
                    ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                }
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
            className="rounded-3xl border p-4"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {downloadProgress ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin" style={{ color: 'var(--accent)' }} />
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
                <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg)' }}>
                  <div
                    className="h-full transition-all duration-150"
                    style={{ width: `${downloadProgress.percent}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
            ) : !cacheStatus.arCached ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-black flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                    <WifiOff size={18} style={{ color: 'var(--gold)' }} className="shrink-0" />
                    <span>
                      {isArabic
                        ? 'حمّل صحيح البخاري كاملاً للقراءة بدون إنترنت'
                        : 'Download Full Sahih al-Bukhari for Offline Reading'}
                    </span>
                  </div>
                  <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? `كتاب بدء الوحي جاهز للقراءة الآن · حمّل باقي الكتب (٧٬٥٦٣ حديثاً · ${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], true)}) لحفظها على جهازك.`
                      : `Book 1 (Revelation) is ready to read now · download the full 7,563-hadith collection (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'], false)}) for offline access.`}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="bukhari-download-offline-btn"
                  onClick={() => void handleDownloadArabic()}
                  className="min-h-[48px] px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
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
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black" style={{ color: 'var(--accent)' }}>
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
                      className="min-h-[48px] px-3 rounded-xl border text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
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
                    className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: '#E11D48' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="mt-2.5 text-xs font-bold text-rose-500">{errorMsg}</p>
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
            className="w-full min-h-[54px] px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition text-start"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <PlayCircle size={22} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'متابعة القراءة من حيث توقفت' : 'Resume Reading'}
                </div>
                <div className="text-sm font-bold truncate" style={{ color: 'var(--ink)' }}>
                  {getBukhariBookMeta(library.lastRead.bookNumber)?.nameAr ??
                    `كتاب ${library.lastRead.bookNumber}`}{' '}
                  ·{' '}
                  {isArabic
                    ? `حديث #${toArabicDigits(library.lastRead.hadithNumber)}`
                    : `Hadith #${library.lastRead.hadithNumber}`}
                </div>
              </div>
            </div>
            <span className="text-xs font-black shrink-0" style={{ color: 'var(--accent)' }}>
              {isArabic ? 'فتح ◀' : 'Open ▶'}
            </span>
          </button>
        )}

        {/* Selected Book Reader View */}
        {selectedBook !== null && activeBookMeta ? (
          <section className="space-y-4">
            {activeBookHadiths.length === 0 ? (
              <div
                className="rounded-3xl border p-6 text-center space-y-2"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                  {isArabic
                    ? `أحاديث «${activeBookMeta.nameAr}» ضمن النسخة الكاملة — اضغط على زر التحميل بالأعلى لحفظ جميع الكتب على جهازك.`
                    : `${activeBookMeta.nameEn} is included in the full offline archive — use the Download button above to cache all 97 books.`}
                </p>
              </div>
            ) : (
              <>
                {/* Book Order vs Chronological Timeline Sort Toggle */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'ترتيب عرض الأحاديث:' : 'Sort hadiths by:'}
                  </span>
                  <div
                    className="inline-flex p-1 rounded-xl border gap-1"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <button
                      type="button"
                      data-testid="bukhari-sort-canonical"
                      onClick={() => setSortBookByTimeline(false)}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition"
                      style={
                        !sortBookByTimeline
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
                    >
                      {isArabic ? 'ترتيب الكتاب' : 'Book Order'}
                    </button>
                    <button
                      type="button"
                      data-testid="bukhari-sort-timeline"
                      onClick={() => setSortBookByTimeline(true)}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition"
                      style={
                        sortBookByTimeline
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                          : { color: 'var(--ink-muted)' }
                      }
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
                    className="w-full min-h-[52px] rounded-2xl border font-black text-sm cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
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
                    className="min-h-[48px] px-3 rounded-2xl border disabled:opacity-40 text-xs sm:text-sm font-black cursor-pointer"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    {isArabic ? '→ الكتاب السابق' : '← Previous Book'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedBook >= 97}
                    onClick={() => openBookAtHadith(selectedBook + 1)}
                    className="min-h-[48px] px-3 rounded-2xl border disabled:opacity-40 text-xs sm:text-sm font-black cursor-pointer"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    {isArabic ? 'الكتاب التالي ←' : 'Next Book →'}
                  </button>
                </div>
              </>
            )}
          </section>
        ) : (
          <>
            {/* Navigation Tabs: 97 Books | Timeline Storyline | Instant Search | Saved */}
            <nav
              aria-label={isArabic ? 'أقسام صحيح البخاري' : 'Sahih al-Bukhari sections'}
              className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl border"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              {(
                [
                  { id: 'books', ar: 'الأبواب (٩٧)', en: 'Chapters', Icon: BookOpen },
                  { id: 'timeline', ar: 'الخط الزمني', en: 'Timeline', Icon: Clock },
                  { id: 'search', ar: 'بحث', en: 'Search', Icon: Search },
                  {
                    id: 'saved',
                    ar: `محفوظ (${toArabicDigits(savedList.length)})`,
                    en: `Saved (${savedList.length})`,
                    Icon: Bookmark,
                  },
                ] as const
              ).map(({ id, ar, en, Icon }) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`bukhari-tab-${id}`}
                  onClick={() => setActiveTab(id)}
                  className="min-h-[48px] px-1.5 rounded-xl text-[11px] sm:text-sm font-black flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer transition"
                  style={
                    activeTab === id
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { color: 'var(--ink-muted)' }
                  }
                >
                  <Icon size={15} />
                  <span>{isArabic ? ar : en}</span>
                </button>
              ))}
            </nav>

            {/* TAB: Chronological Hadith Storyline */}
            {activeTab === 'timeline' && (
              <section data-testid="bukhari-timeline-view" className="space-y-4 text-start">
                <div
                  className="rounded-3xl p-4 sm:p-5 border space-y-2 shadow-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-black flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                      <Clock size={18} style={{ color: 'var(--gold)' }} className="shrink-0" />
                      <span>
                        {isArabic
                          ? 'الخط الزمني لأحاديث صحيح البخاري'
                          : 'Chronological Hadith Storyline'}
                      </span>
                    </h2>
                    <span
                      className="px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--gold)' }}
                    >
                      {isArabic ? '١٣ ق.هـ - ١١ هـ' : '13 BH - 11 AH'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? 'عِش تسلسل الأحاديث النبوية حسب ترتيبها التاريخي الدقيق من أول لحظة في غار حراء حتى حجة الوداع.'
                      : 'Experience landmark Sahih al-Bukhari narrations in accurate historical order—from Cave Hira through the Farewell Pilgrimage.'}
                  </p>
                </div>

                {/* Era Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    type="button"
                    data-testid="timeline-era-all"
                    onClick={() => setSelectedEra('all')}
                    className="min-h-[44px] px-3.5 rounded-full text-xs font-black border whitespace-nowrap cursor-pointer transition shrink-0"
                    style={
                      selectedEra === 'all'
                        ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                        : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                    }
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
                        className="min-h-[44px] px-3.5 rounded-full text-xs font-black border whitespace-nowrap cursor-pointer transition shrink-0"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                            : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                        }
                      >
                        {isArabic ? era.titleAr : era.titleEn}
                      </button>
                    );
                  })}
                </div>

                {/* Vertical Timeline Cards */}
                <div className="relative space-y-4">
                  {timelineStoryline.map(({ event, eraMeta, hadith }) => {
                    const isExpanded = expandedTimelineId === event.id;
                    return (
                      <article
                        key={event.id}
                        data-testid={`timeline-event-${event.hadithNumber}`}
                        className="rounded-3xl border p-4 space-y-3 shadow-sm"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shrink-0 tabular-nums"
                              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                            >
                              {isArabic
                                ? toArabicDigits(event.chronologicalOrder)
                                : event.chronologicalOrder}
                            </span>
                            <span
                              className="px-2.5 py-1 rounded-full text-[11px] font-black border"
                              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--gold)' }}
                            >
                              {isArabic ? event.dateLabelAr : event.dateLabelEn}
                            </span>
                          </div>

                          <span
                            className="px-2.5 py-1 rounded-full text-[10px] font-black border"
                            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                          >
                            {isArabic ? eraMeta.titleAr : eraMeta.titleEn}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h3 className="text-base sm:text-lg font-black leading-snug" style={{ color: 'var(--ink)' }}>
                            {isArabic ? event.titleAr : event.titleEn}
                          </h3>
                          <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                            {isArabic ? event.storyAr : event.storyEn}
                          </p>
                          <div className="flex items-center gap-3 pt-1 text-[11px] font-bold flex-wrap" style={{ color: 'var(--ink-muted)' }}>
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} style={{ color: 'var(--gold)' }} />
                              {isArabic ? event.locationAr : event.locationEn}
                            </span>
                            <span>
                              {isArabic
                                ? `صحيح البخاري · حديث #${toArabicDigits(event.hadithNumber)}`
                                : `Sahih al-Bukhari · Hadith #${event.hadithNumber}`}
                            </span>
                          </div>
                        </div>

                        {hadith ? (
                          <div className="space-y-2.5 pt-1">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTimelineId(isExpanded ? null : event.id)
                                }
                                className="min-h-[48px] px-4 rounded-xl border font-black text-xs sm:text-sm cursor-pointer transition"
                                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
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
                                className="min-h-[48px] px-3 rounded-xl border font-bold text-xs cursor-pointer transition"
                                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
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
                          <div
                            className="pt-1 flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5"
                            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                          >
                            <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                              {isArabic
                                ? 'نص الحديث الكامل متاح بعد تحميل النسخة الكاملة (٥.١ م.ب)'
                                : 'Full hadith text unlocks after downloading the offline archive'}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDownloadArabic()}
                              className="min-h-[44px] px-3 rounded-xl font-black text-xs shrink-0 cursor-pointer"
                              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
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

            {/* TAB 1: Organized 7 Thematic Chapters + Start Here + Hadith of the Day */}
            {activeTab === 'books' && (
              <div className="space-y-5">
                {/* Editorial Manuscript Library Hero Card */}
                <section
                  className="rounded-3xl border p-4 sm:p-5 space-y-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    boxShadow: '0 6px 22px -12px rgba(0,0,0,0.16)',
                  }}
                >
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="space-y-0.5 min-w-0">
                      <span
                        className="inline-flex items-center gap-1.5 text-[11px] font-black"
                        style={{ color: 'var(--gold)' }}
                      >
                        <Sparkles size={13} />
                        <span>{isArabic ? 'الجامع المسند الصحيح المختصر' : 'Al-Jami al-Musnad as-Sahih'}</span>
                      </span>
                      <h2 className="text-base sm:text-lg font-black" style={{ color: 'var(--ink)' }}>
                        {isArabic ? 'مكتبة صحيح البخاري المرتّبة' : 'Curated Sahih al-Bukhari Library'}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className="px-3 py-1.5 rounded-2xl border text-center"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                      >
                        <div className="text-[10px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? 'قرأت' : 'Read'}
                        </div>
                        <div className="text-xs font-black tabular-nums" style={{ color: 'var(--accent)' }}>
                          {isArabic ? toArabicDigits(totalReadHadiths) : totalReadHadiths}
                        </div>
                      </div>
                      <div
                        className="px-3 py-1.5 rounded-2xl border text-center"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                      >
                        <div className="text-[10px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? 'محفوظ' : 'Saved'}
                        </div>
                        <div className="text-xs font-black tabular-nums" style={{ color: 'var(--gold)' }}>
                          {isArabic ? toArabicDigits(savedList.length) : savedList.length}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(2, Math.min(100, Math.round((totalReadHadiths / 7563) * 100)))}%`,
                        backgroundColor: 'var(--accent)',
                      }}
                    />
                  </div>
                </section>

                {/* Hadith of the Day Card */}
                {dailyHadith && (
                  <section data-testid="bukhari-hadith-of-day" className="space-y-2">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} style={{ color: 'var(--gold)' }} />
                        <h2 className="text-sm font-black" style={{ color: 'var(--gold)' }}>
                          {isArabic ? 'حديث اليوم' : 'Hadith of the Day'}
                        </h2>
                      </div>
                      <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? 'اضغط «شرح الحديث» للتفسير الموثّق' : 'Tap Official Sharh'}
                      </span>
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

                {/* Start Here Quick Row (Books 1, 2, 3, 78) */}
                <section className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                      {isArabic ? 'ابدأ من هنا' : 'Start Here'}
                    </h2>
                    <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? 'أشهر ٤ كتب للمبتدئ' : '4 essential books'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {BUKHARI_START_HERE_BOOKS.map((num) => {
                      const b = getBukhariBookMeta(num);
                      if (!b) return null;
                      return (
                        <button
                          key={`start-${num}`}
                          type="button"
                          data-testid={`bukhari-start-book-${num}`}
                          onClick={() => openBookAtHadith(num)}
                          className="min-h-[64px] p-3.5 rounded-2xl border text-start cursor-pointer active:scale-[0.98] transition flex flex-col justify-between gap-1 shadow-sm"
                          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                        >
                          <span className="text-[10px] font-black" style={{ color: 'var(--gold)' }}>
                            {isArabic ? `كتاب ${toArabicDigits(num)}` : `Book ${num}`}
                          </span>
                          <span className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                            {isArabic ? b.nameAr.replace(/^كتاب\s+/, '') : b.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Filter 97 Books + Thematic Category Chips */}
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                      style={{ color: 'var(--ink-muted)' }}
                    />
                    <input
                      type="search"
                      value={bookFilter}
                      onChange={(e) => setBookFilter(e.target.value)}
                      placeholder={
                        isArabic
                          ? 'ابحث عن كتاب (مثل: الإيمان، الصلاة، الأدب، البيوع)...'
                          : 'Filter 97 books (e.g., Belief, Prayer, Manners)...'
                      }
                      className="w-full min-h-[48px] ps-10 pe-4 rounded-2xl border text-sm font-bold focus:outline-none"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    />
                  </div>

                  {/* Single-Row Scrollable Thematic Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                    <button
                      type="button"
                      data-testid="bukhari-chapter-filter-all"
                      onClick={() => setSelectedChapterId('all')}
                      className="min-h-[44px] px-3.5 rounded-full border text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition"
                      style={
                        selectedChapterId === 'all'
                          ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                          : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                      }
                    >
                      {isArabic ? 'كل الأبواب (٧)' : 'All Chapters (7)'}
                    </button>
                    {BUKHARI_THEMATIC_CHAPTERS.map((ch) => {
                      const active = selectedChapterId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          data-testid={`bukhari-chapter-filter-${ch.id}`}
                          onClick={() => {
                            setSelectedChapterId(ch.id);
                            setOpenChapters((prev) => ({ ...prev, [ch.id]: true }));
                          }}
                          className="min-h-[44px] px-3.5 rounded-full border text-xs font-black whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition"
                          style={
                            active
                              ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                              : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                          }
                        >
                          <span aria-hidden="true">{ch.icon}</span>
                          <span>{isArabic ? ch.titleAr : ch.titleEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 7 Collapsible Thematic Chapter Sections */}
                <div className="space-y-3" data-testid="bukhari-thematic-chapters">
                  {visibleChapters.map(({ chapter, books }) => {
                    const isExpanded =
                      Boolean(bookFilter.trim()) ||
                      selectedChapterId !== 'all' ||
                      Boolean(openChapters[chapter.id]);
                    return (
                      <section
                        key={chapter.id}
                        data-testid={`bukhari-chapter-${chapter.id}`}
                        className="rounded-3xl border overflow-hidden shadow-sm"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setOpenChapters((prev) => ({
                              ...prev,
                              [chapter.id]: !isExpanded,
                            }))
                          }
                          className="w-full min-h-[68px] px-4 py-3.5 flex items-center justify-between gap-3 text-start cursor-pointer"
                          style={{ color: 'var(--ink)' }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-11 h-11 rounded-2xl border text-xl flex items-center justify-center shrink-0"
                              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                              aria-hidden="true"
                            >
                              {chapter.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm sm:text-base font-black truncate">
                                {isArabic ? chapter.titleAr : chapter.titleEn}
                              </div>
                              <div className="text-[11px] font-semibold truncate" style={{ color: 'var(--ink-muted)' }}>
                                {isArabic ? chapter.subtitleAr : chapter.subtitleEn}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-black border"
                              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--gold)' }}
                            >
                              {isArabic ? `${toArabicDigits(books.length)} كتاب` : `${books.length} books`}
                            </span>
                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </div>
                        </button>

                        {isExpanded && (
                          <div
                            className="p-3 pt-2 border-t grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            {books.map(renderBookButton)}
                          </div>
                        )}
                      </section>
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
                    className="absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                    style={{ color: 'var(--ink-muted)' }}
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
                    className="w-full min-h-[52px] ps-10 pe-4 rounded-2xl border text-sm font-bold focus:outline-none"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                  />
                </div>

                {/* Quick Search Suggestions */}
                <div className="flex flex-wrap gap-2">
                  {['الأعمال بالنيات', 'أبي هريرة', 'عائشة', '#1', '#6018', '#6412'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSearchQuery(chip)}
                      className="min-h-[44px] px-3 rounded-xl border text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {hadiths.length === 0 ? (
                  <div
                    className="rounded-3xl border p-6 text-center space-y-2"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <p className="text-sm font-bold" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic
                        ? 'حمّل النسخة الكاملة من الأعلى لتفعيل البحث الفوري في جميع الأحاديث بدون إنترنت.'
                        : 'Download the full archive above to enable instant offline search across all 7,563 hadiths.'}
                    </p>
                  </div>
                ) : searchQuery.trim() ? (
                  <div className="space-y-3">
                    <div className="text-xs font-black px-1" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic
                        ? `النتائج: ${toArabicDigits(searchResults.length)}${searchResults.length >= 60 ? '+' : ''}`
                        : `Results: ${searchResults.length}${searchResults.length >= 60 ? '+' : ''}`}
                    </div>
                    {searchResults.length === 0 ? (
                      <div
                        className="rounded-2xl border p-5 text-center text-sm font-bold"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                      >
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
                  <div
                    className="rounded-3xl border p-6 text-center space-y-2"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <Bookmark size={28} className="mx-auto" style={{ color: 'var(--gold)' }} />
                    <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                      {isArabic ? 'لا توجد أحاديث محفوظة بعد' : 'No saved hadiths yet'}
                    </p>
                    <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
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
                        className="rounded-2xl border p-4 space-y-2"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black" style={{ color: 'var(--gold)' }}>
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
                            className="min-h-[44px] px-3 rounded-xl border text-rose-500 text-xs font-bold cursor-pointer"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            {isArabic ? 'إزالة' : 'Remove'}
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                          {bm.snippet}...
                        </p>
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
          className="fixed inset-0 z-[240] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreditsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border p-5 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black" style={{ color: 'var(--gold)' }}>
                {isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
              </h2>
              <button
                type="button"
                onClick={() => setCreditsOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              <p>
                <strong style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'المصدر العلمي:' : 'Classical Source:'}
                </strong>{' '}
                {isArabic
                  ? 'الجامع المسند الصحيح المختصر (صحيح البخاري) للإمام أبي عبد الله محمد بن إسماعيل البخاري رحمه الله. يُعرض النص العربي كما ورد حرفياً دون أي تعديل أو توليد بالذكاء الاصطناعي.'
                  : 'Sahih al-Bukhari by Imam Muhammad ibn Ismail al-Bukhari. Arabic text is displayed verbatim without alteration or AI generation.'}
              </p>

              <p>
                <strong style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'الشرح والتفسير الموثّق:' : 'Official Scholarly Sharh:'}
                </strong>{' '}
                {isArabic
                  ? 'موسوعة الأحاديث النبوية (HadeethEnc.com API v1) — شروح علمية معتمدة تُحفظ على جهازك أوفلاين بدون أي توليد آلي.'
                  : 'Encyclopedia of Translated Prophetic Hadiths (HadeethEnc.com API v1) — authentic scholarly explanations cached offline with zero AI generation.'}
              </p>

              <p>
                <strong style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'واجهة البيانات المفتوحة:' : 'Open Data API:'}
                </strong>{' '}
                <code style={{ color: 'var(--gold)' }}>fawazahmed0/hadith-api</code>{' '}
                {isArabic
                  ? '(مُستضافة عبر شبكة jsDelivr CDN وتُحفظ محلياً على جهازك للقراءة بدون إنترنت).'
                  : '(served via jsDelivr CDN and cached locally for offline reading).'}
              </p>

              <div
                className="rounded-xl border p-3 text-[11px] font-mono break-all space-y-1"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
                dir="ltr"
              >
                <div>AR: {BUKHARI_AR_URL}</div>
                <div>EN: {BUKHARI_EN_URL}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreditsOpen(false)}
              className="w-full min-h-[48px] rounded-2xl font-black text-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {isArabic ? 'حسناً' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
