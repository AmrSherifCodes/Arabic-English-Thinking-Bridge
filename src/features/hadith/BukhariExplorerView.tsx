// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  Info,
  Languages,
  Loader2,
  PlayCircle,
  Search,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { BUKHARI_BOOKS, BukhariBookMeta, getBukhariBookMeta } from './bukhariBooks';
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
  onOpenRescue?: () => void;
  onOpenNahw?: () => void;
  isArabic?: boolean;
}

type ExplorerTab = 'books' | 'search' | 'saved';

const PAGE_SIZE = 25;

export const BukhariExplorerView: React.FC<BukhariExplorerViewProps> = ({
  onBack,
  onOpenRescue,
  onOpenNahw,
  isArabic = true,
}) => {
  const [library, setLibrary] = useState<HadithLibraryState>(() => loadHadithLibraryState());
  const [activeTab, setActiveTab] = useState<ExplorerTab>('books');
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [highlightedHadith, setHighlightedHadith] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Lazy-loaded dataset state (NEVER bundled in initial JS)
  const [hadiths, setHadiths] = useState<BukhariHadith[]>([]);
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
    setHadiths([]);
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
  const activeBookHadiths = selectedBook ? hadithsByBook.get(selectedBook) ?? [] : [];

  return (
    <div
      data-testid="bukhari-explorer-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#0B1120] text-[#F8FAFC] flex flex-col pt-safe pb-safe"
    >
      {/* Top Sticky Header — Title owns Row 1 with full breathing room; utilities live in compact Row 2 */}
      <header className="sticky top-0 z-30 border-b border-slate-500/20 bg-[#0B1120]/95 backdrop-blur-md">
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
                className="h-11 w-11 rounded-2xl border border-slate-500/30 bg-[#131C31] text-[#F8FAFC] flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
              >
                {isArabic ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
              </button>

              <div className="min-w-0 flex-1">
                <h1 className="text-[18px] sm:text-xl font-black text-[#F8FAFC] leading-snug break-words">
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

            {/* Sources & Credits Modal Trigger + Universal ؟ Rescue */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="bukhari-credits-btn"
                onClick={() => setCreditsOpen(true)}
                aria-label={isArabic ? 'المصادر والحقوق' : 'Sources & Credits'}
                className="h-11 w-11 rounded-2xl border border-slate-500/30 bg-[#131C31] text-slate-300 hover:text-amber-300 flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
              >
                <Info size={18} />
              </button>
              {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={isArabic} />}
            </div>
          </div>

          {/* Row 2: Compact Reading Utility Strip (Font Size + Quick Nahw Tab + Optional English) */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-500/15">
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
                className="h-9 min-w-[40px] px-2.5 rounded-xl border border-slate-500/30 bg-[#131C31] text-xs font-black text-slate-200 cursor-pointer active:scale-95 transition"
              >
                A-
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
                className="h-9 min-w-[40px] px-2.5 rounded-xl border border-slate-500/30 bg-[#131C31] text-xs font-black text-slate-200 cursor-pointer active:scale-95 transition"
              >
                A+
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {onOpenNahw && (
                <button
                  type="button"
                  data-testid="bukhari-quick-nahw-btn"
                  onClick={onOpenNahw}
                  className="h-9 px-3 rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer active:scale-[0.98] transition"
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
                className={`h-9 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition ${
                  library.showEnglish
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-500/30 bg-[#131C31] text-slate-300'
                }`}
              >
                <Languages size={15} />
                <span>{isArabic ? 'الترجمة EN' : 'EN'}</span>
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
                    {formatMegabytes(downloadProgress.loadedBytes)} /{' '}
                    {formatMegabytes(downloadProgress.totalBytes)} ({downloadProgress.percent}%)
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
                        ? 'حمّل صحيح البخاري مرة واحدة واقرأه بدون إنترنت'
                        : 'Download Sahih al-Bukhari once for 100% offline reading'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-300">
                    {isArabic
                      ? `النص العربي الموثّق كاملاً (٧٬٥٦٣ حديثاً · ${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'])}) — يُحفظ محلياً على جهازك دون تضخيم حجم التطبيق.`
                      : `Complete verified Arabic edition (7,563 hadiths · ${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'])}) cached locally on your device.`}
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
                      ? `تحميل صحيح البخاري للقراءة بدون إنترنت (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'])})`
                      : `Download for Offline Reading (${formatMegabytes(EDITION_APPROX_BYTES['ara-bukhari'])})`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-300">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <span>
                    {isArabic
                      ? `محفوظ للقراءة بدون إنترنت (${formatMegabytes(cacheStatus.arBytes + cacheStatus.enBytes)})`
                      : `Cached Offline (${formatMegabytes(cacheStatus.arBytes + cacheStatus.enBytes)})`}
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
                        ? `+ تحميل الترجمة الإنجليزية (${formatMegabytes(EDITION_APPROX_BYTES['eng-bukhari'])})`
                        : `+ Cache EN (${formatMegabytes(EDITION_APPROX_BYTES['eng-bukhari'])})`}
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
            {hadiths.length === 0 ? (
              <div className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-6 text-center space-y-3">
                <p className="text-sm font-bold text-slate-200">
                  {isArabic
                    ? `لتصفح أحاديث ${activeBookMeta.nameAr}، اضغط على زر التحميل بالأعلى لحفظ صحيح البخاري على جهازك.`
                    : `Tap Download above to cache Sahih al-Bukhari locally and read ${activeBookMeta.nameEn}.`}
                </p>
                <button
                  type="button"
                  onClick={() => void handleDownloadArabic()}
                  className="min-h-[48px] px-5 py-2.5 rounded-2xl tb-btn-3d tb-btn-gold text-[#0B1120] font-black text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download size={18} />
                  <span>{isArabic ? 'تحميل صحيح البخاري الآن' : 'Download Now'}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3.5">
                  {activeBookHadiths.slice(0, visibleCount).map((h) => (
                    <HadithCard
                      key={`${h.hadithNumber}-${h.hadithInBook}`}
                      hadith={h}
                      englishText={englishMap?.get(h.hadithNumber)}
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
            {/* Navigation Tabs: 97 Books | Instant Search | My Saved Hadiths */}
            <nav
              aria-label={isArabic ? 'أقسام صحيح البخاري' : 'Sahih al-Bukhari sections'}
              className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#131C31] border border-slate-500/25"
            >
              <button
                type="button"
                data-testid="bukhari-tab-books"
                onClick={() => setActiveTab('books')}
                className={`min-h-[48px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  activeTab === 'books'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen size={16} />
                <span>{isArabic ? 'الكتب (٩٧)' : 'Books (97)'}</span>
              </button>

              <button
                type="button"
                data-testid="bukhari-tab-search"
                onClick={() => setActiveTab('search')}
                className={`min-h-[48px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  activeTab === 'search'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Search size={16} />
                <span>{isArabic ? 'بحث فوري' : 'Search'}</span>
              </button>

              <button
                type="button"
                data-testid="bukhari-tab-saved"
                onClick={() => setActiveTab('saved')}
                className={`min-h-[48px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  activeTab === 'saved'
                    ? 'bg-amber-400 text-[#0B1120]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Bookmark size={16} />
                <span>
                  {isArabic
                    ? `محفوظاتي (${toArabicDigits(savedList.length)})`
                    : `Saved (${savedList.length})`}
                </span>
              </button>
            </nav>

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
                              <div className="text-[11px] font-bold text-slate-400 truncate">
                                {isArabic ? book.nameEn : book.nameAr}
                              </div>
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
                  <div className="rounded-3xl border border-slate-500/25 bg-[#131C31] p-6 text-center space-y-3">
                    <p className="text-sm font-bold text-slate-300">
                      {isArabic
                        ? 'حمّل صحيح البخاري أولاً لتفعيل البحث الفوري في جميع الأحاديث بدون إنترنت.'
                        : 'Download Sahih al-Bukhari first to enable instant offline search across all 7,563 hadiths.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleDownloadArabic()}
                      className="min-h-[48px] px-5 py-2.5 rounded-2xl tb-btn-3d tb-btn-gold text-[#0B1120] font-black text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Download size={18} />
                      <span>{isArabic ? 'تحميل صحيح البخاري' : 'Download Sahih al-Bukhari'}</span>
                    </button>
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
