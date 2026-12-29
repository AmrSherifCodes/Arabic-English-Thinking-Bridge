// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Gauge,
  GitCompareArrows,
  Heart,
  Info,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  Loader2,
  Moon,
  Pause,
  Pin,
  Play,
  Repeat,
  Search,
  Settings,
  Share2,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '../../utils/api';
import { buildQuranSharePayload, triggerFamilyShare } from '../../utils/familyShare';
import {
  NativeQuranPlaybackSnapshot,
  addNativeQuranStateListener,
  isNativeQuranAudioAvailable,
  nativeQuranGetState,
  nativeQuranNext,
  nativeQuranPause,
  nativeQuranPlay,
  nativeQuranPrevious,
  nativeQuranResume,
  nativeQuranSetOptions,
  nativeQuranStop,
  requestQuranNotificationPermission,
} from '../../native/quranAudioBridge';
import {
  EchoPauseSeconds,
  FadeStage,
  JUZ_INDEX,
  MuqriPaceMultiplier,
  MuqriPhase,
  MutashabihatPair,
  QURAN_RECITERS,
  QuranAudioBitrate,
  QuranAyah,
  QuranHifzBucketsState,
  QuranHifzStoreState,
  QuranReciterId,
  QuranRepeatMode,
  QuranSurahData,
  QuranVerseSearchHit,
  SURAH_INDEX,
  SleepTimerOption,
  SurahMeta,
  SurahMushafPage,
  TajweedColorBucket,
  WaqfMarkInfo,
  addPageToNewHifz,
  advanceMuqriStep,
  analyzeAyahTokens,
  buildAyahAudioFallbackChain,
  clampFontScale,
  computeWordMask,
  estimateAudioDownloadMb,
  fetchSurahWithCache,
  findPageIndexForAyah,
  getCachedSurahSync,
  getJuzAyahRange,
  getMutashabihatForAyah,
  getNextAyahPosition,
  getPrevAyahPosition,
  getReciterShortName,
  getSurahMeta,
  isStandaloneWaqfToken,
  loadHifzBuckets,
  loadHifzState,
  markBucketEntryReviewed,
  paginateSurahAyahs,
  promoteNewToRabt,
  promoteRabtToMurajaah,
  recordSurahPlay,
  removeBucketEntry,
  resolveSheikhDurationSec,
  saveHifzBuckets,
  saveHifzState,
  searchQuranVersesOffline,
  searchSurahs,
  stripBismillahPrefix,
  syncHifzBucketsByAge,
  toggleBookmark,
  togglePinnedSurah,
  tokenizeAyahWords,
} from './hifzEngine';
import {
  QuranHifzBucketsDrawer,
  QuranMuqriBar,
  QuranMutashabihatSheet,
  QuranTajweedLegend,
  QuranWaqfGuideDrawer,
  QuranWaqfTooltip,
} from './QuranHifzDrawers';
import {
  ActiveDownloadProgress,
  QuranDownloadIndex,
  cancelSharedQuranDownload,
  deleteSharedJuzAudio,
  deleteSharedReciterAudio,
  deleteSharedSurahAudio,
  getSharedActiveDownload,
  isJuzFullyDownloaded,
  isSurahDownloadedAnyBitrate,
  isSurahFullyDownloaded,
  loadDownloadIndex,
  pauseSharedQuranDownload,
  resolveLocalAyahAudioUrl,
  resumeSharedQuranDownload,
  startSharedFullQuranDownload,
  startSharedJuzDownload,
  startSharedSurahDownload,
  subscribeQuranDownloads,
} from './quranDownloadManager';
import { QuranNowPlayingSheet } from './QuranNowPlayingSheet';
import { LibraryTab, QuranLibrarySheet } from './QuranLibrarySheet';
import { RescueHelpButton } from '../../components/RescueSheetModal';
import { MadaniMushafPageView, type MushafVisualTheme, type PageMaskMode } from './MadaniMushafPageView';
import { useThemeStore } from '../gamification/themeStore';
import { clampMushafPage, findPageForSurahAyah, getMushafPageMeta } from './mushafPageMap';

interface QuranSanctuaryViewProps {
  onBack: () => void;
  onOpenModules?: () => void;
  onSwitchToLanguages?: () => void;
  onOpenRescue?: () => void;
  isArabic?: boolean;
}

type PlaybackSpeed = 0.75 | 1.0 | 1.25;
type IndexSheetTab = 'surahs' | 'juz' | 'jump';

const BISMILLAH_UTHMANI = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const DEDICATION_AR = 'صدقة جارية على جميع أموات المسلمين — مجاني بالكامل مدى الحياة';
const DEDICATION_EN = 'Sadaqah Jariyah for all deceased Muslims — 100% Free Forever';
const QURAN_ATTRIBUTION_TEXT = 'Source: QuranEnc.com · en.sahih / ar.muyassar';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArabicNumeral(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

function formatArabicAyahCount(count: number): string {
  if (count === 1) return 'آية واحدة';
  if (count === 2) return 'آيتان';
  if (count >= 3 && count <= 10) return `${count} آيات`;
  return `${count} آية`;
}

function fadeStageToMaskMode(stage: FadeStage): PageMaskMode {
  if (stage === 0) return 'off';
  if (stage === 30) return 'hide-middle';
  if (stage === 70) return 'first-word';
  return 'full-blank';
}

function maskModeToFadeStage(mode: PageMaskMode): FadeStage {
  if (mode === 'off') return 0;
  if (mode === 'hide-middle') return 30;
  if (mode === 'first-word') return 70;
  return 100;
}

function tajweedColorForBucket(bucket: TajweedColorBucket, rule?: string | null): string {
  if (rule === 'noon_ikhfa') return 'var(--qs-tj-ikhfa)';
  if (rule === 'noon_idgham') return 'var(--qs-tj-idgham)';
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

interface QuranAyahRowProps {
  surahNumber: number;
  ayah: QuranAyah;
  isActive: boolean;
  isBookmarked: boolean;
  isArabic: boolean;
  fadeStage: FadeStage;
  revealedIndicesCsv: string;
  tajweedEnabled: boolean;
  showTafsir: boolean;
  showEnglish: boolean;
  showTranslit: boolean;
  onSelectAyah: (ayahNumberInSurah: number) => void;
  onTapMaskedWord: (e: React.MouseEvent, ayahNumber: number, wordIdx: number) => void;
  onTapWaqf: (waqf: WaqfMarkInfo) => void;
  onOpenMutashabihat: (pairs: MutashabihatPair[]) => void;
  onToggleBookmark: (e: React.MouseEvent, ayah: QuranAyah) => void;
  registerRef: (ayahNumberInSurah: number, el: HTMLDivElement | null) => void;
}

const QuranAyahRow = React.memo(function QuranAyahRow({
  surahNumber,
  ayah,
  isActive,
  isBookmarked,
  isArabic,
  fadeStage,
  revealedIndicesCsv,
  tajweedEnabled,
  showTafsir,
  showEnglish,
  showTranslit,
  onSelectAyah,
  onTapMaskedWord,
  onTapWaqf,
  onOpenMutashabihat,
  onToggleBookmark,
  registerRef,
}: QuranAyahRowProps) {
  const displayText = useMemo(
    () => stripBismillahPrefix(surahNumber, ayah.numberInSurah, ayah.textUthmani),
    [surahNumber, ayah.numberInSurah, ayah.textUthmani]
  );

  const analyzedTokens = useMemo(() => {
    if (fadeStage > 0) return null;
    return analyzeAyahTokens(displayText);
  }, [displayText, fadeStage]);

  const mutashabihatPairs = useMemo(
    () => getMutashabihatForAyah(surahNumber, ayah.numberInSurah),
    [surahNumber, ayah.numberInSurah]
  );

  const maskedWords = useMemo(() => {
    if (fadeStage <= 0) return null;
    const words = tokenizeAyahWords(displayText);
    const revealedSet = revealedIndicesCsv
      ? new Set(revealedIndicesCsv.split(',').map((s) => Number(s)))
      : undefined;
    return computeWordMask(words, fadeStage, ayah.number * 31 + fadeStage, revealedSet);
  }, [ayah.number, displayText, fadeStage, revealedIndicesCsv]);

  return (
    <div
      ref={(el) => registerRef(ayah.numberInSurah, el)}
      data-testid={`quran-ayah-${ayah.numberInSurah}`}
      data-active={isActive ? 'true' : 'false'}
      onClick={() => onSelectAyah(ayah.numberInSurah)}
      className="quran-ayah-row px-2.5 py-2.5 sm:px-3.5 sm:py-3 rounded-xl cursor-pointer select-text"
    >
      <div className="flex items-start gap-2">
        <div
          dir="rtl"
          lang="ar"
          className="quran-uthmani-text flex-1 min-w-0 text-right overflow-visible"
          style={{ color: 'var(--qs-ink)' }}
        >
          {maskedWords ? (
            <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
              {maskedWords.map((mw) =>
                mw.isHidden ? (
                  <button
                    key={mw.index}
                    type="button"
                    onClick={(e) => onTapMaskedWord(e, ayah.numberInSurah, mw.index)}
                    className="quran-word-faded px-1.5 cursor-pointer"
                    aria-label={isArabic ? 'كشف الكلمة' : 'Reveal word'}
                  >
                    {mw.word}
                  </button>
                ) : (
                  <span
                    key={mw.index}
                    style={
                      mw.temporarilyRevealed ? { color: 'var(--qs-accent)' } : undefined
                    }
                  >
                    {mw.word}
                  </span>
                )
              )}
              <span className="quran-ayah-badge">
                {toArabicNumeral(ayah.numberInSurah)}
              </span>
            </span>
          ) : analyzedTokens ? (
            <>
              {analyzedTokens.map((tok, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && ' '}
                  {tok.waqf && isStandaloneWaqfToken(tok.word) ? (
                    <button
                      type="button"
                      data-testid={`quran-waqf-${ayah.numberInSurah}-${idx}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onTapWaqf(tok.waqf!);
                      }}
                      aria-label={isArabic ? tok.waqf.titleAr : tok.waqf.titleEn}
                      className="inline px-1 rounded-md cursor-pointer"
                      style={{ color: 'var(--qs-gold)', fontFamily: "'Amiri Quran', 'Amiri', serif" }}
                    >
                      {tok.word}
                    </button>
                  ) : tajweedEnabled && tok.bucket ? (
                    <span
                      title={isArabic ? (tok.labelAr ?? undefined) : (tok.labelEn ?? undefined)}
                      style={{ color: tajweedColorForBucket(tok.bucket, tok.rule) }}
                    >
                      {tok.word}
                    </span>
                  ) : (
                    <span>{tok.word}</span>
                  )}
                </React.Fragment>
              ))}
              <span className="quran-ayah-badge">
                {toArabicNumeral(ayah.numberInSurah)}
              </span>
            </>
          ) : (
            <>
              <span>{displayText}</span>
              <span className="quran-ayah-badge">
                {toArabicNumeral(ayah.numberInSurah)}
              </span>
            </>
          )}
        </div>

        {/* Discreet action column: Bookmark + Optional subtle Mutashabihat badge (48px targets) */}
        <div className="flex flex-col items-center shrink-0 -mt-1 -me-1.5">
          <button
            type="button"
            onClick={(e) => onToggleBookmark(e, ayah)}
            aria-label={isArabic ? 'حفظ علامة' : 'Bookmark Ayah'}
            className="w-12 h-12 rounded-xl inline-flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
            style={{
              color: isBookmarked ? 'var(--qs-gold)' : 'var(--qs-ink-muted)',
            }}
          >
            <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          {mutashabihatPairs.length > 0 && (
            <button
              type="button"
              data-testid={`quran-mutashabihat-btn-${ayah.numberInSurah}`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenMutashabihat(mutashabihatPairs);
              }}
              aria-label={isArabic ? 'متشابهات هذه الآية' : 'Similar verses'}
              title={isArabic ? 'متشابهات الآية' : 'Similar verses'}
              className="w-12 h-12 rounded-xl inline-flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
              style={{ color: 'var(--qs-accent)' }}
            >
              <GitCompareArrows size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Optional Study Overlays (toggled in Settings Sheet) */}
      {(showTafsir || showEnglish || showTranslit) && (
        <div
          className="mt-2 pt-2 border-t space-y-1.5"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          {showTranslit && ayah.transliterationEn && (
            <p
              dir="ltr"
              className="text-xs italic leading-relaxed"
              style={{ color: 'var(--qs-gold)' }}
            >
              {ayah.transliterationEn}
            </p>
          )}
          {showEnglish && ayah.translationEn && (
            <p
              dir="ltr"
              className="text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              {ayah.translationEn}
            </p>
          )}
          {showTafsir && ayah.tafsirMuyassar && (
            <p
              dir="rtl"
              className="text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              <span className="font-black" style={{ color: 'var(--qs-accent)' }}>
                التفسير الميسّر:{' '}
              </span>
              {ayah.tafsirMuyassar}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export function QuranSanctuaryView({
  onBack,
  onOpenModules,
  onOpenRescue,
  isArabic = true,
}: QuranSanctuaryViewProps) {
  const [hifzState, setHifzState] = useState<QuranHifzStoreState>(() => loadHifzState());

  // Active Surah & Ayah state
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(
    () => loadHifzState().lastSurahNumber || 1
  );
  const [surahData, setSurahData] = useState<QuranSurahData | null>(() =>
    getCachedSurahSync(loadHifzState().lastSurahNumber || 1)
  );
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [activeAyahNumber, setActiveAyahNumber] = useState<number>(
    () => loadHifzState().lastAyahNumber || 1
  );
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [readerLayout, setReaderLayout] = useState<'mushaf' | 'list'>('mushaf');
  const [mushafPage, setMushafPage] = useState<number>(() => {
    const init = loadHifzState();
    return findPageForSurahAyah(init.lastSurahNumber || 1, init.lastAyahNumber || 1);
  });
  const [mushafVisualTheme, setMushafVisualTheme] = useState<MushafVisualTheme>(() => {
    try {
      const saved = localStorage.getItem('tb.mushafVisualTheme.v1');
      if (saved === 'parchment' || saved === 'sepia' || saved === 'midnight' || saved === 'obsidian') return saved;
    } catch {}
    return loadHifzState().mushafTheme === 'light' ? 'parchment' : 'midnight';
  });
  const muqriRangeRef = useRef<{ surah: number; start: number; end: number } | null>(null);
  const manualPageTurnTargetRef = useRef<{ surah: number; ayah: number } | null>(null);
  const loadRequestIdRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Sheets (Settings Bottom Sheet, Index/Search Sheet, Now Playing Sheet & My Library Drawer)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexTab, setIndexTab] = useState<IndexSheetTab>('surahs');
  const [offlineOnlyFilter, setOfflineOnlyFilter] = useState(false);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('favorites');
  const [waqfDrawerOpen, setWaqfDrawerOpen] = useState(false);

  // Continue Listening banner ("أكمل من حيث توقفت")
  const [showContinueBanner, setShowContinueBanner] = useState<boolean>(() => {
    const initial = loadHifzState();
    return Boolean(initial.lastPlayedAt || initial.lastSurahNumber > 1 || initial.lastAyahNumber > 1);
  });

  // Download manager state (synced with shared coordinator so downloads survive screen switches)
  const [downloadIndex, setDownloadIndex] = useState<QuranDownloadIndex>(() => loadDownloadIndex());
  const [activeDownload, setActiveDownload] = useState<ActiveDownloadProgress | null>(() =>
    getSharedActiveDownload()
  );

  useEffect(() => {
    return subscribeQuranDownloads(({ activeDownload: nextActive, downloadIndex: nextIdx }) => {
      setActiveDownload(nextActive);
      setDownloadIndex(nextIdx);
    });
  }, []);

  // Instant Surah + Offline Verse Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [verseHits, setVerseHits] = useState<QuranVerseSearchHit[]>([]);
  const [searchingVerses, setSearchingVerses] = useState(false);

  // Direct Ayah Jumper state
  const [jumpSurah, setJumpSurah] = useState<number>(selectedSurahNumber);
  const [jumpAyah, setJumpAyah] = useState<number>(1);

  // Hifz & Study settings (controlled cleanly from Settings Sheet, Now Playing Sheet & 4-button Bottom Dock)
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1.0);
  const [repeatMode, setRepeatMode] = useState<QuranRepeatMode>(1);
  const [pauseSeconds, setPauseSeconds] = useState<EchoPauseSeconds>(0);
  const [chunkSize, setChunkSize] = useState<1 | 3>(3);
  const [sleepTimer, setSleepTimer] = useState<SleepTimerOption>('off');
  const [sleepTimerEndMs, setSleepTimerEndMs] = useState<number>(0);
  const [sleepRemainingMin, setSleepRemainingMin] = useState<number | null>(null);
  const [fadeStage, setFadeStage] = useState<FadeStage>(0);
  const [revealedWordKeys, setRevealedWordKeys] = useState<Record<string, boolean>>({});
  const [showTafsir, setShowTafsir] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  const [showTranslit, setShowTranslit] = useState(false);

  // Deterministic Zero-AI Quran Hifz Upgrades:
  // 1. Toggleable Muqri Bar ("وضع التحفيظ — المقرئ", hidden during normal reading)
  const [muqriOpen, setMuqriOpen] = useState(false);
  const [muqriPhase, setMuqriPhase] = useState<MuqriPhase>('idle');
  const [muqriPace, setMuqriPace] = useState<MuqriPaceMultiplier>(1.25);
  const [muqriAutoChain, setMuqriAutoChain] = useState(false);
  const [muqriGapRemaining, setMuqriGapRemaining] = useState<number>(0);
  const [muqriGapTotal, setMuqriGapTotal] = useState<number>(0);
  // 2. Optional Tajweed Highlight Toggle (OFF by default) & Waqf Tap Tooltip
  const [tajweedEnabled, setTajweedEnabled] = useState(false);
  const [activeWaqfTip, setActiveWaqfTip] = useState<WaqfMarkInfo | null>(null);
  // 3. Mutashabihat Guardian Sheet & 3-Bucket Hifz Revision Tracker Drawer
  const [activeMutashabihat, setActiveMutashabihat] = useState<MutashabihatPair[] | null>(null);
  const [hifzTrackerOpen, setHifzTrackerOpen] = useState(false);

  // Android hardware back closes open Quran sheets/drawers before leaving Quran Sanctuary
  useEffect(() => {
    const onHardwareBack = (e: Event) => {
      if (activeWaqfTip) {
        e.preventDefault();
        setActiveWaqfTip(null);
      } else if (activeMutashabihat) {
        e.preventDefault();
        setActiveMutashabihat(null);
      } else if (hifzTrackerOpen) {
        e.preventDefault();
        setHifzTrackerOpen(false);
      } else if (muqriOpen) {
        e.preventDefault();
        setMuqriOpen(false);
      } else if (waqfDrawerOpen) {
        e.preventDefault();
        setWaqfDrawerOpen(false);
      } else if (libraryOpen) {
        e.preventDefault();
        setLibraryOpen(false);
      } else if (nowPlayingOpen) {
        e.preventDefault();
        setNowPlayingOpen(false);
      } else if (settingsOpen) {
        e.preventDefault();
        setSettingsOpen(false);
      } else if (indexOpen) {
        e.preventDefault();
        setIndexOpen(false);
      }
    };
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => window.removeEventListener('tb:hardware-back', onHardwareBack);
  }, [
    activeWaqfTip,
    activeMutashabihat,
    hifzTrackerOpen,
    muqriOpen,
    waqfDrawerOpen,
    libraryOpen,
    nowPlayingOpen,
    settingsOpen,
    indexOpen,
  ]);
  const [hifzBuckets, setHifzBuckets] = useState<QuranHifzBucketsState>(() =>
    syncHifzBucketsByAge(loadHifzBuckets())
  );

  // Muqri deterministic refs (so audio onended callbacks always read fresh settings)
  const muqriOpenRef = useRef<boolean>(false);
  const muqriPhaseRef = useRef<MuqriPhase>('idle');
  const muqriAyahIdxRef = useRef<number>(0);
  const muqriPaceRef = useRef<MuqriPaceMultiplier>(1.25);
  const muqriAutoChainRef = useRef<boolean>(false);
  const muqriDurationsRef = useRef<Record<number, number>>({});
  const muqriGapIntervalRef = useRef<number | null>(null);
  const muqriGapEndMsRef = useRef<number>(0);
  const muqriGapSessionRef = useRef<number>(0);
  const muqriOnGapDoneRef = useRef<(() => void) | null>(null);

  // Audio playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasPlayedInSession, setHasPlayedInSession] = useState(false);
  const [isOfflineSource, setIsOfflineSource] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [silenceLeft, setSilenceLeft] = useState<number | null>(null);
  const [currentRepeatNum, setCurrentRepeatNum] = useState<number>(1);

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRevokeRef = useRef<(() => void) | null>(null);
  const playSessionIdRef = useRef<number>(0);
  const playbackSpeedRef = useRef<PlaybackSpeed>(1.0);
  const repeatModeRef = useRef<QuranRepeatMode>(1);
  const pauseSecondsRef = useRef<EchoPauseSeconds>(0);
  const sleepTimerRef = useRef<SleepTimerOption>('off');
  const sleepTimerEndMsRef = useRef<number>(0);
  const reciterIdRef = useRef<QuranReciterId>(hifzState.reciterId);
  const bitrateRef = useRef<QuranAudioBitrate>(hifzState.audioBitrate || 64);
  const selectedSurahRef = useRef<number>(selectedSurahNumber);
  const activeAyahRef = useRef<number>(activeAyahNumber);
  const notificationRequestedRef = useRef<boolean>(false);
  const ayahRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const revealTimersRef = useRef<Record<string, number>>({});
  const pauseTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const pendingResumeRef = useRef<{
    surahNumber: number;
    ayahNumber: number;
    repeatIdx: number;
  } | null>(null);
  const pendingScrollAyahRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const isNativeAndroid = isNativeQuranAudioAvailable();

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
    if (isNativeAndroid) {
      void nativeQuranSetOptions({ playbackSpeed });
    }
  }, [isNativeAndroid, playbackSpeed]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
    if (isNativeAndroid) {
      void nativeQuranSetOptions({
        repeatCount: repeatMode === 'infinite' ? -1 : repeatMode,
      });
    }
  }, [isNativeAndroid, repeatMode]);

  useEffect(() => {
    pauseSecondsRef.current = pauseSeconds;
  }, [pauseSeconds]);

  useEffect(() => {
    sleepTimerRef.current = sleepTimer;
    sleepTimerEndMsRef.current = sleepTimerEndMs;
    if (isNativeAndroid) {
      void nativeQuranSetOptions({
        sleepTimerMode:
          sleepTimer === 'off'
            ? 'off'
            : sleepTimer === 'end_of_surah'
              ? 'end_of_surah'
              : 'duration',
        sleepTimerEndMs,
      });
    }
  }, [isNativeAndroid, sleepTimer, sleepTimerEndMs]);

  useEffect(() => {
    reciterIdRef.current = hifzState.reciterId;
  }, [hifzState.reciterId]);

  useEffect(() => {
    bitrateRef.current = hifzState.audioBitrate || 64;
    if (isNativeAndroid) {
      void nativeQuranSetOptions({ bitrate: hifzState.audioBitrate || 64 });
    }
  }, [hifzState.audioBitrate, isNativeAndroid]);

  useEffect(() => {
    selectedSurahRef.current = selectedSurahNumber;
  }, [selectedSurahNumber]);

  useEffect(() => {
    activeAyahRef.current = activeAyahNumber;
  }, [activeAyahNumber]);

  useEffect(() => {
    muqriOpenRef.current = muqriOpen;
  }, [muqriOpen]);

  useEffect(() => {
    muqriPaceRef.current = muqriPace;
  }, [muqriPace]);

  useEffect(() => {
    muqriAutoChainRef.current = muqriAutoChain;
  }, [muqriAutoChain]);

  const updateHifzBuckets = useCallback(
    (updater: (prev: QuranHifzBucketsState) => QuranHifzBucketsState) => {
      setHifzBuckets((prev) => {
        const next = syncHifzBucketsByAge(updater(prev));
        saveHifzBuckets(next);
        return next;
      });
    },
    []
  );

  const clearMuqriGapTimer = useCallback(() => {
    muqriGapSessionRef.current += 1;
    muqriOnGapDoneRef.current = null;
    if (muqriGapIntervalRef.current !== null) {
      window.clearInterval(muqriGapIntervalRef.current);
      muqriGapIntervalRef.current = null;
    }
    setMuqriGapRemaining(0);
    setMuqriGapTotal(0);
  }, []);

  // Live countdown ticker for duration Sleep Timer
  useEffect(() => {
    if (typeof sleepTimer !== 'number' || sleepTimerEndMs <= 0) {
      setSleepRemainingMin(null);
      return undefined;
    }
    const tick = () => {
      const diff = sleepTimerEndMs - Date.now();
      if (diff <= 0) {
        setSleepTimer('off');
        setSleepTimerEndMs(0);
        setSleepRemainingMin(null);
        if (!isNativeAndroid && audioRef.current) {
          audioRef.current.pause();
          setIsPaused(true);
        }
      } else {
        setSleepRemainingMin(Math.max(1, Math.ceil(diff / 60_000)));
      }
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [isNativeAndroid, sleepTimer, sleepTimerEndMs]);

  const updateHifzState = useCallback(
    (updater: (prev: QuranHifzStoreState) => QuranHifzStoreState) => {
      setHifzState((prev) => {
        const next = updater(prev);
        saveHifzState(next);
        return next;
      });
    },
    []
  );

  const clearAllRevealTimers = useCallback(() => {
    for (const timerId of Object.values(revealTimersRef.current)) {
      window.clearTimeout(timerId);
    }
    revealTimersRef.current = {};
    setRevealedWordKeys({});
  }, []);

  const clearEchoTimers = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSilenceLeft(null);
  }, []);

  const stopAllAudio = useCallback(
    (stopNative = true) => {
      playSessionIdRef.current += 1;
      pendingResumeRef.current = null;
      clearEchoTimers();
      clearMuqriGapTimer();
      muqriPhaseRef.current = 'idle';
      setMuqriPhase('idle');
      if (activeObjectUrlRevokeRef.current) {
        activeObjectUrlRevokeRef.current();
        activeObjectUrlRevokeRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.onwaiting = null;
        audioRef.current.onplaying = null;
        audioRef.current.oncanplay = null;
        audioRef.current.onloadedmetadata = null;
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
      if (stopNative && isNativeAndroid) {
        void nativeQuranStop();
      }
      setAudioLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentRepeatNum(1);
    },
    [clearEchoTimers, clearMuqriGapTimer, isNativeAndroid]
  );

  useEffect(() => {
    return () => {
      clearAllRevealTimers();
      // Only stop HTML5 audio on unmount; native background MediaSession continues if user locks screen
      stopAllAudio(false);
    };
  }, [clearAllRevealTimers, stopAllAudio]);

  const scrollToAyah = useCallback((ayahNumber: number, instant = false) => {
    const el = ayahRefs.current[ayahNumber];
    if (!el) return;
    try {
      el.scrollIntoView({
        behavior: instant ? 'auto' : 'smooth',
        block: 'center',
      });
    } catch {
      // Ignore WebView scroll errors
    }
  }, []);

  const registerAyahRef = useCallback((ayahNumberInSurah: number, el: HTMLDivElement | null) => {
    ayahRefs.current[ayahNumberInSurah] = el;
  }, []);

  const loadSurahDataOnly = useCallback(
    async (surahNum: number, targetAyah = 1, openLastPage = false) => {
      const reqId = ++loadRequestIdRef.current;
      clearAllRevealTimers();
      setSelectedSurahNumber(surahNum);
      setActiveAyahNumber(targetAyah);
      setJumpSurah(surahNum);
      setJumpAyah(targetAyah);
      setSurahError(null);
      pendingScrollAyahRef.current = targetAyah > 1 ? targetAyah : null;

      updateHifzState((prev) => ({
        ...prev,
        lastSurahNumber: surahNum,
        lastAyahNumber: targetAyah,
      }));

      // 0ms Synchronous Memory Cache Fast Path (zero spinner, zero lag)
      const syncCached = getCachedSurahSync(surahNum);
      if (syncCached) {
        const pages = paginateSurahAyahs(syncCached.ayahs, 15);
        const pageIdx = openLastPage
          ? Math.max(0, pages.length - 1)
          : findPageIndexForAyah(pages, targetAyah);
        setSurahData(syncCached);
        setCurrentPageIndex(pageIdx);
        if (openLastPage && pages[pageIdx]) {
          setActiveAyahNumber(pages[pageIdx].startAyah);
        }
        setLoadingSurah(false);
        return syncCached;
      }

      // Non-blocking load: only show spinner on cold start when no Surah is loaded yet
      setLoadingSurah(true);

      try {
        const result = await fetchSurahWithCache(surahNum, {
          apiBaseUrl: API_BASE_URL,
        });
        if (reqId !== loadRequestIdRef.current) return result.data;
        const pages = paginateSurahAyahs(result.data.ayahs, 15);
        const pageIdx = openLastPage
          ? Math.max(0, pages.length - 1)
          : findPageIndexForAyah(pages, targetAyah);
        setSurahData(result.data);
        setCurrentPageIndex(pageIdx);
        if (openLastPage && pages[pageIdx]) {
          setActiveAyahNumber(pages[pageIdx].startAyah);
        }

        // Background prefetch adjacent next Surah so next switch is 0ms
        if (surahNum < 114 && !getCachedSurahSync(surahNum + 1)) {
          window.setTimeout(() => {
            void fetchSurahWithCache(surahNum + 1, { apiBaseUrl: API_BASE_URL }).catch(() => {});
          }, 350);
        }
        return result.data;
      } catch {
        if (reqId !== loadRequestIdRef.current) return null;
        setSurahData(null);
        setSurahError(
          isArabic
            ? 'تعذّر تحميل السورة حالياً. حاول مرة أخرى.'
            : 'Could not load this Surah right now. Please retry.'
        );
        return null;
      } finally {
        if (reqId === loadRequestIdRef.current) {
          setLoadingSurah(false);
        }
      }
    },
    [clearAllRevealTimers, isArabic, updateHifzState]
  );

  const loadSurah = useCallback(
    async (surahNum: number, targetAyah = 1, openLastPage = false) => {
      stopAllAudio(true);
      setAudioError(null);
      return loadSurahDataOnly(surahNum, targetAyah, openLastPage);
    },
    [loadSurahDataOnly, stopAllAudio]
  );

  // Sync native Android Media3 playback snapshot into React state & highlight active Ayah
  const applyNativeSnapshot = useCallback(
    (snap: NativeQuranPlaybackSnapshot) => {
      setIsPlaying(snap.isPlaying || snap.isPaused);
      setIsPaused(snap.isPaused);
      setAudioLoading(snap.isLoading);
      setIsOfflineSource(Boolean(snap.isOfflineFile));
      setCurrentRepeatNum(snap.currentRepeat || 1);
      if (snap.isPlaying || snap.isPaused) {
        setHasPlayedInSession(true);
        setShowContinueBanner(false);
      }
      if (snap.error) {
        setAudioError(snap.error);
      }
      if (snap.sleepTimerMode === 'off') {
        setSleepTimer('off');
        setSleepTimerEndMs(0);
      } else if (snap.sleepTimerMode === 'end_of_surah') {
        setSleepTimer('end_of_surah');
        setSleepTimerEndMs(0);
      } else if (snap.sleepTimerEndMs > 0) {
        setSleepTimerEndMs(snap.sleepTimerEndMs);
      }

      if (snap.surahNumber >= 1 && snap.surahNumber <= 114) {
        const targetAyah = Math.max(1, snap.ayahNumber || 1);
        updateHifzState((prev) => ({
          ...prev,
          lastSurahNumber: snap.surahNumber,
          lastAyahNumber: targetAyah,
          lastPlayedAt: snap.isPlaying ? Date.now() : prev.lastPlayedAt,
        }));

        if (snap.surahNumber !== selectedSurahRef.current) {
          void loadSurahDataOnly(snap.surahNumber, targetAyah);
        } else {
          setActiveAyahNumber(targetAyah);
          scrollToAyah(targetAyah, false);
        }
      }
    },
    [loadSurahDataOnly, scrollToAyah, updateHifzState]
  );

  // Subscribe to native Android Media3 state changes & app resume sync
  useEffect(() => {
    if (!isNativeAndroid) return undefined;
    let disposed = false;
    let stateHandle: { remove: () => Promise<void> } | null = null;
    let appHandle: { remove: () => Promise<void> } | null = null;

    void addNativeQuranStateListener((snap) => {
      if (!disposed) applyNativeSnapshot(snap);
    }).then((h) => {
      stateHandle = h;
    });

    void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive && !disposed) {
        void nativeQuranGetState().then((snap) => {
          if (snap && !disposed && (snap.isPlaying || snap.isPaused || snap.surahNumber !== selectedSurahRef.current)) {
            applyNativeSnapshot(snap);
          }
        });
      }
    }).then((h) => {
      appHandle = h;
    });

    // Check if native service is already playing when reopening /quran
    void nativeQuranGetState().then((snap) => {
      if (snap && !disposed && (snap.isPlaying || snap.isPaused)) {
        applyNativeSnapshot(snap);
      }
    });

    return () => {
      disposed = true;
      void stateHandle?.remove();
      void appHandle?.remove();
    };
  }, [applyNativeSnapshot, isNativeAndroid]);

  // Initial load of saved Surah & Ayah
  useEffect(() => {
    const initial = loadHifzState();
    void loadSurah(initial.lastSurahNumber || 1, initial.lastAyahNumber || 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to target Ayah after Surah renders (never force-jump to top on Mushaf page turns)
  useEffect(() => {
    if (!surahData) return;
    const target = pendingScrollAyahRef.current;
    if (target && target > 1) {
      pendingScrollAyahRef.current = null;
      const timer = window.setTimeout(() => scrollToAyah(target, false), 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [surahData, scrollToAyah]);

  // Debounced offline verse search across all 114 Surah JSONs
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!indexOpen || trimmed.length < 2 || /^\d+$/.test(trimmed)) {
      setVerseHits([]);
      setSearchingVerses(false);
      return undefined;
    }

    let cancelled = false;
    setSearchingVerses(true);
    const timer = window.setTimeout(() => {
      void searchQuranVersesOffline(trimmed, { limit: 30 }).then((hits) => {
        if (!cancelled) {
          setVerseHits(hits);
          setSearchingVerses(false);
        }
      });
    }, 160);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [indexOpen, searchQuery]);

  // Web/PWA HTML5 Audio playback engine (checks local Cache/Directory.Data first -> streams with 64/128k fallback)
  const playWebAyah = useCallback(
    async (
      surahNum: number,
      ayahObj: QuranAyah,
      repeatIdx: number,
      surahAyahs: QuranAyah[]
    ) => {
      const sessionId = ++playSessionIdRef.current;
      pendingResumeRef.current = null;
      setIsPlaying(true);
      setIsPaused(false);
      setHasPlayedInSession(true);
      setShowContinueBanner(false);
      setSilenceLeft(null);
      setActiveAyahNumber(ayahObj.numberInSurah);
      setCurrentRepeatNum(repeatIdx + 1);
      scrollToAyah(ayahObj.numberInSurah);

      updateHifzState((prev) => ({
        ...prev,
        lastSurahNumber: surahNum,
        lastAyahNumber: ayahObj.numberInSurah,
        lastPlayedAt: Date.now(),
      }));

      // 1. Check local offline cache first (0 network data!)
      const localMatch = await resolveLocalAyahAudioUrl(
        reciterIdRef.current,
        bitrateRef.current,
        surahNum,
        ayahObj.numberInSurah
      );
      if (sessionId !== playSessionIdRef.current) {
        localMatch?.revoke?.();
        return;
      }

      const remoteUrls = buildAyahAudioFallbackChain(
        surahNum,
        ayahObj,
        reciterIdRef.current,
        bitrateRef.current
      );

      const candidateUrls: string[] = [];
      if (localMatch?.url) {
        candidateUrls.push(localMatch.url);
      }
      for (const u of remoteUrls) candidateUrls.push(u);

      if (candidateUrls.length === 0) {
        const isOfflineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
        setAudioError(
          isOfflineNow
            ? isArabic
              ? 'أنت بدون إنترنت — حمّل السورة للاستماع بدون نت، أو اتصل بالإنترنت للبث.'
              : 'Offline — download this Surah to listen offline, or connect to stream.'
            : isArabic
              ? 'رابط التلاوة غير متوفر لهذه الآية.'
              : 'Recitation URL unavailable for this Ayah.'
        );
        stopAllAudio(false);
        return;
      }

      if (activeObjectUrlRevokeRef.current) {
        activeObjectUrlRevokeRef.current();
        activeObjectUrlRevokeRef.current = null;
      }
      if (localMatch?.revoke) {
        activeObjectUrlRevokeRef.current = localMatch.revoke;
      }

      if (!audioRef.current) {
        const el = new Audio();
        el.preload = 'auto';
        el.setAttribute('playsinline', 'true');
        (el as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
        audioRef.current = el;
      }
      const audio = audioRef.current;
      let urlIdx = 0;

      setAudioError(null);
      setAudioLoading(!localMatch);

      const updateWebMediaSession = () => {
        try {
          if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
            const meta = getSurahMeta(surahNum);
            const sheikhShort = getReciterShortName(reciterIdRef.current, isArabic);
            navigator.mediaSession.metadata = new MediaMetadata({
              title: meta
                ? isArabic
                  ? `سورة ${meta.nameAr} — ${sheikhShort}`
                  : `${meta.nameEn} — ${sheikhShort}`
                : 'القرآن الكريم',
              artist: meta
                ? isArabic
                  ? `آية ${ayahObj.numberInSurah} من ${meta.ayahCount}`
                  : `Ayah ${ayahObj.numberInSurah} of ${meta.ayahCount}`
                : sheikhShort,
              album: 'Thinking Bridge · المصحف',
            });
          }
        } catch {
          // Ignore unsupported WebViews
        }
      };

      const startMuqriGapCountdown = (gapSeconds: number, onDone: () => void) => {
        clearMuqriGapTimer();
        const gapSession = ++muqriGapSessionRef.current;
        const totalSec = Math.max(1, Math.round(gapSeconds));
        muqriGapEndMsRef.current = Date.now() + totalSec * 1000;
        muqriOnGapDoneRef.current = onDone;
        setMuqriGapTotal(totalSec);
        setMuqriGapRemaining(totalSec);

        muqriGapIntervalRef.current = window.setInterval(() => {
          if (gapSession !== muqriGapSessionRef.current || sessionId !== playSessionIdRef.current) {
            return;
          }
          const leftMs = muqriGapEndMsRef.current - Date.now();
          if (leftMs <= 0) {
            const doneCb = muqriOnGapDoneRef.current;
            clearMuqriGapTimer();
            doneCb?.();
          } else {
            setMuqriGapRemaining(leftMs / 1000);
          }
        }, 120);
      };

      const runMuqriTransition = (
        currentPhase: MuqriPhase,
        currentAyahIdx: number
      ) => {
        const currAyah = surahAyahs[currentAyahIdx];
        if (!currAyah) {
          stopAllAudio(false);
          return;
        }
        const prevAyah = currentAyahIdx > 0 ? surahAyahs[currentAyahIdx - 1] : null;
        const tCurrSec = resolveSheikhDurationSec(
          muqriDurationsRef.current[currAyah.numberInSurah],
          currAyah.textUthmani
        );
        const tPrevSec = prevAyah
          ? resolveSheikhDurationSec(
              muqriDurationsRef.current[prevAyah.numberInSurah],
              prevAyah.textUthmani
            )
          : undefined;

        const rangeCap =
          muqriRangeRef.current && muqriRangeRef.current.surah === surahNum
            ? Math.min(surahAyahs.length, muqriRangeRef.current.end)
            : surahAyahs.length;

        const step = advanceMuqriStep({
          phase: currentPhase,
          ayahIndex: currentAyahIdx,
          totalAyahs: rangeCap,
          autoChain: muqriAutoChainRef.current,
          paceMultiplier: muqriPaceRef.current,
          tCurrSec,
          tPrevSec,
        });

        muqriPhaseRef.current = step.nextPhase;
        muqriAyahIdxRef.current = step.nextAyahIndex;
        setMuqriPhase(step.nextPhase);

        if (step.completedSurah) {
          stopAllAudio(false);
          return;
        }

        if (step.playAyahIndex !== null) {
          const targetAyah = surahAyahs[step.playAyahIndex];
          if (targetAyah) {
            void playWebAyah(surahNum, targetAyah, 0, surahAyahs);
          } else {
            stopAllAudio(false);
          }
          return;
        }

        if (step.gapSeconds > 0) {
          startMuqriGapCountdown(step.gapSeconds, () => {
            if (sessionId !== playSessionIdRef.current) return;
            runMuqriTransition(step.nextPhase, step.nextAyahIndex);
          });
        }
      };

      const handleWebAyahFinished = async () => {
        if (sessionId !== playSessionIdRef.current) return;

        // 0. Deterministic Muqri Loop ("2-Play -> Silent Gap -> 3rd Confirm" + optional Auto-Chain)
        if (muqriOpenRef.current && muqriPhaseRef.current !== 'idle') {
          if (Number.isFinite(audio.duration) && audio.duration >= 0.5) {
            muqriDurationsRef.current[ayahObj.numberInSurah] = audio.duration;
          }
          runMuqriTransition(muqriPhaseRef.current, muqriAyahIdxRef.current);
          return;
        }

        // 1. Check duration sleep timer
        if (
          typeof sleepTimerRef.current === 'number' &&
          sleepTimerEndMsRef.current > 0 &&
          Date.now() >= sleepTimerEndMsRef.current
        ) {
          setSleepTimer('off');
          setSleepTimerEndMs(0);
          setIsPaused(true);
          return;
        }

        // 2. Check Ayah repeat loop (1x / 3x / 5x / infinite)
        const mode = repeatModeRef.current;
        const shouldRepeatSame = mode === 'infinite' || repeatIdx + 1 < mode;
        const pauseMs = pauseSecondsRef.current * 1000;

        const scheduleNext = (nextFn: () => void, resumeTarget: { surahNumber: number; ayahNumber: number; repeatIdx: number }) => {
          if (pauseMs > 0) {
            pendingResumeRef.current = resumeTarget;
            let secs = Math.ceil(pauseMs / 1000);
            setSilenceLeft(secs);
            countdownTimerRef.current = window.setInterval(() => {
              if (sessionId !== playSessionIdRef.current) return;
              secs -= 1;
              setSilenceLeft(secs > 0 ? secs : null);
            }, 1000);
            pauseTimerRef.current = window.setTimeout(() => {
              if (sessionId !== playSessionIdRef.current) return;
              clearEchoTimers();
              nextFn();
            }, pauseMs);
          } else {
            nextFn();
          }
        };

        if (shouldRepeatSame) {
          scheduleNext(
            () => void playWebAyah(surahNum, ayahObj, repeatIdx + 1, surahAyahs),
            { surahNumber: surahNum, ayahNumber: ayahObj.numberInSurah, repeatIdx: repeatIdx + 1 }
          );
          return;
        }

        // 3. Advance to next Ayah in same Surah
        const currentIdx = surahAyahs.findIndex((a) => a.numberInSurah === ayahObj.numberInSurah);
        if (currentIdx >= 0 && currentIdx + 1 < surahAyahs.length) {
          const nextAyah = surahAyahs[currentIdx + 1];
          scheduleNext(
            () => void playWebAyah(surahNum, nextAyah, 0, surahAyahs),
            { surahNumber: surahNum, ayahNumber: nextAyah.numberInSurah, repeatIdx: 0 }
          );
          return;
        }

        // 4. End of Surah: check sleep timer "end_of_surah"
        if (sleepTimerRef.current === 'end_of_surah') {
          setSleepTimer('off');
          setSleepTimerEndMs(0);
          setIsPaused(true);
          return;
        }

        // 5. Continuous Entire-Quran Auto-Play: Surah N -> Surah N+1 -> ... -> Surah 114
        if (surahNum < 114) {
          const nextSurahNum = surahNum + 1;
          const nextSurahData = await loadSurahDataOnly(nextSurahNum, 1);
          if (sessionId !== playSessionIdRef.current) return;
          if (nextSurahData && nextSurahData.ayahs.length > 0) {
            updateHifzState((prev) => recordSurahPlay(prev, nextSurahNum));
            void playWebAyah(nextSurahNum, nextSurahData.ayahs[0], 0, nextSurahData.ayahs);
            return;
          }
        }

        // Completed Surah 114 (An-Nas) cleanly
        stopAllAudio(false);
      };

      const tryCurrentUrl = () => {
        if (sessionId !== playSessionIdRef.current) return;
        const src = candidateUrls[urlIdx];
        if (!src) {
          setAudioLoading(false);
          setAudioError(
            isArabic
              ? 'تعذّر تشغيل التلاوة حالياً. تأكد من الاتصال بالإنترنت أو حمّل السورة.'
              : 'Unable to play recitation right now. Check your connection or download the Surah.'
          );
          stopAllAudio(false);
          return;
        }

        const isLocal = Boolean(localMatch && urlIdx === 0);
        setIsOfflineSource(isLocal);

        audio.onloadedmetadata = () => {
          if (
            sessionId === playSessionIdRef.current &&
            Number.isFinite(audio.duration) &&
            audio.duration >= 0.5
          ) {
            muqriDurationsRef.current[ayahObj.numberInSurah] = audio.duration;
          }
        };
        audio.onwaiting = () => {
          if (sessionId === playSessionIdRef.current) setAudioLoading(true);
        };
        audio.oncanplay = () => {
          if (sessionId === playSessionIdRef.current) setAudioLoading(false);
        };
        audio.onplaying = () => {
          if (sessionId === playSessionIdRef.current) {
            setAudioLoading(false);
            updateWebMediaSession();
          }
        };
        audio.onended = () => {
          if (sessionId !== playSessionIdRef.current) return;
          setAudioLoading(false);
          void handleWebAyahFinished();
        };
        audio.onerror = () => {
          if (sessionId !== playSessionIdRef.current) return;
          urlIdx += 1;
          if (urlIdx < candidateUrls.length) {
            tryCurrentUrl();
            return;
          }
          setAudioLoading(false);
          const isOfflineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
          setAudioError(
            isOfflineNow && !localMatch
              ? isArabic
                ? 'أنت بدون إنترنت — حمّل السورة للاستماع بدون نت، أو اتصل بالإنترنت للبث.'
                : 'Offline — download this Surah to listen offline, or connect to stream.'
              : isArabic
                ? 'تعذّر تشغيل التلاوة من الخادم. تأكد من الاتصال بالإنترنت وحاول مجدداً.'
                : 'Unable to stream recitation. Check your internet connection and retry.'
          );
          stopAllAudio(false);
        };

        audio.src = src;
        audio.playbackRate = playbackSpeedRef.current;
        void audio.play().catch((err) => {
          if (sessionId !== playSessionIdRef.current) return;
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: unknown }).name)
              : '';
          if (errName === 'NotAllowedError') {
            setAudioLoading(false);
            setAudioError(
              isArabic
                ? 'اضغط تشغيل مرة أخرى للسماح بالصوت.'
                : 'Tap Play once more to allow audio.'
            );
            stopAllAudio(false);
            return;
          }
          urlIdx += 1;
          if (urlIdx < candidateUrls.length) {
            tryCurrentUrl();
          } else {
            setAudioLoading(false);
            setAudioError(
              isArabic
                ? 'تعذّر تشغيل التلاوة. تأكد من الاتصال بالإنترنت وحاول مجدداً.'
                : 'Unable to play recitation. Check your connection and retry.'
            );
            stopAllAudio(false);
          }
        });
      };

      tryCurrentUrl();
    },
    [clearEchoTimers, clearMuqriGapTimer, isArabic, loadSurahDataOnly, scrollToAyah, stopAllAudio, updateHifzState]
  );

  const startPlaybackAt = useCallback(
    async (surahNum: number, ayahNum: number, explicitSurahData?: QuranSurahData | null) => {
      setShowContinueBanner(false);
      setHasPlayedInSession(true);
      setAudioError(null);
      updateHifzState((prev) => ({
        ...recordSurahPlay(prev, surahNum),
        lastSurahNumber: surahNum,
        lastAyahNumber: ayahNum,
      }));

      // Native Android: hand off to Media3 Foreground ExoPlayer unless Muqri loop is active
      if (isNativeAndroid && !muqriOpenRef.current) {
        if (!notificationRequestedRef.current) {
          notificationRequestedRef.current = true;
          void requestQuranNotificationPermission();
        }
        setActiveAyahNumber(ayahNum);
        scrollToAyah(ayahNum, false);
        const sheikhShort = getReciterShortName(reciterIdRef.current, true);
        const started = await nativeQuranPlay({
          surahNumber: surahNum,
          ayahNumber: ayahNum,
          reciterId: reciterIdRef.current,
          reciterName: sheikhShort,
          bitrate: bitrateRef.current,
          repeatCount: repeatModeRef.current === 'infinite' ? -1 : repeatModeRef.current,
          playbackSpeed: playbackSpeedRef.current,
          sleepTimerMode:
            sleepTimerRef.current === 'off'
              ? 'off'
              : sleepTimerRef.current === 'end_of_surah'
                ? 'end_of_surah'
                : 'duration',
          sleepTimerEndMs: sleepTimerEndMsRef.current,
          continueSurahs: true,
        });
        if (started) {
          setIsPlaying(true);
          setIsPaused(false);
          return;
        }
      }

      // Web / PWA fallback (HTML5 Audio + MediaSession)
      const dataToUse =
        explicitSurahData ??
        (surahData && surahData.number === surahNum ? surahData : await loadSurahDataOnly(surahNum, ayahNum));
      if (!dataToUse || dataToUse.ayahs.length === 0) return;

      const idx = dataToUse.ayahs.findIndex((a) => a.numberInSurah === ayahNum);
      const safeIdx = idx >= 0 ? idx : 0;
      const target = dataToUse.ayahs[safeIdx];
      stopAllAudio(false);
      if (muqriOpenRef.current) {
        muqriPhaseRef.current = 'play1';
        muqriAyahIdxRef.current = safeIdx;
        setMuqriPhase('play1');
      }
      void playWebAyah(surahNum, target, 0, dataToUse.ayahs);
    },
    [isNativeAndroid, loadSurahDataOnly, playWebAyah, scrollToAyah, stopAllAudio, surahData, updateHifzState]
  );

  const startFromAyah = useCallback(
    (ayahNumberInSurah: number) => {
      if (!surahData || surahData.ayahs.length === 0) return;
      void startPlaybackAt(surahData.number, ayahNumberInSurah, surahData);
    },
    [startPlaybackAt, surahData]
  );

  const handleDockPlayPause = useCallback(() => {
    if (!surahData || surahData.ayahs.length === 0) return;
    if (isPlaying) {
      if (isPaused) {
        setIsPaused(false);
        if (isNativeAndroid) {
          void nativeQuranResume();
          return;
        }
        if (pendingResumeRef.current) {
          const pending = pendingResumeRef.current;
          pendingResumeRef.current = null;
          void startPlaybackAt(pending.surahNumber, pending.ayahNumber);
          return;
        }
        if (audioRef.current) {
          audioRef.current.playbackRate = playbackSpeedRef.current;
          void audioRef.current.play().catch(() => {});
        }
      } else {
        setIsPaused(true);
        clearEchoTimers();
        if (isNativeAndroid) {
          void nativeQuranPause();
          return;
        }
        if (audioRef.current) {
          audioRef.current.pause();
        }
      }
      return;
    }
    startFromAyah(activeAyahNumber || 1);
  }, [activeAyahNumber, clearEchoTimers, isNativeAndroid, isPaused, isPlaying, startFromAyah, startPlaybackAt, surahData]);

  const handleNextAyah = useCallback(() => {
    if (isNativeAndroid && (isPlaying || isPaused)) {
      void nativeQuranNext();
      return;
    }
    const next = getNextAyahPosition(selectedSurahRef.current, activeAyahRef.current);
    if (!next) {
      stopAllAudio(true);
      return;
    }
    if (next.crossedSurah) {
      void loadSurahDataOnly(next.surahNumber, next.ayahNumber).then((loaded) => {
        if (loaded) void startPlaybackAt(next.surahNumber, next.ayahNumber, loaded);
      });
    } else {
      void startPlaybackAt(next.surahNumber, next.ayahNumber);
    }
  }, [isNativeAndroid, isPaused, isPlaying, loadSurahDataOnly, startPlaybackAt, stopAllAudio]);

  const handlePrevAyah = useCallback(() => {
    if (isNativeAndroid && (isPlaying || isPaused)) {
      void nativeQuranPrevious();
      return;
    }
    const prev = getPrevAyahPosition(selectedSurahRef.current, activeAyahRef.current);
    if (!prev) {
      void startPlaybackAt(1, 1);
      return;
    }
    if (prev.crossedSurah) {
      void loadSurahDataOnly(prev.surahNumber, prev.ayahNumber).then((loaded) => {
        if (loaded) void startPlaybackAt(prev.surahNumber, prev.ayahNumber, loaded);
      });
    } else {
      void startPlaybackAt(prev.surahNumber, prev.ayahNumber);
    }
  }, [isNativeAndroid, isPaused, isPlaying, loadSurahDataOnly, startPlaybackAt]);

  // Register Web/PWA navigator.mediaSession action handlers
  useEffect(() => {
    if (isNativeAndroid || typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return undefined;
    }
    try {
      navigator.mediaSession.setActionHandler('play', () => handleDockPlayPause());
      navigator.mediaSession.setActionHandler('pause', () => handleDockPlayPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => handleNextAyah());
      navigator.mediaSession.setActionHandler('previoustrack', () => handlePrevAyah());
      navigator.mediaSession.setActionHandler('stop', () => stopAllAudio(false));
    } catch {
      // Ignore unsupported actions
    }
    return undefined;
  }, [handleDockPlayPause, handleNextAyah, handlePrevAyah, isNativeAndroid, stopAllAudio]);

  const handleCycleSpeed = () => {
    setPlaybackSpeed((prev) => (prev === 0.75 ? 1.0 : prev === 1.0 ? 1.25 : 0.75));
  };

  const handleCycleRepeat = () => {
    setRepeatMode((prev) => (prev === 1 ? 3 : prev === 3 ? 5 : prev === 5 ? 'infinite' : 1));
  };

  const handleSelectSleepTimer = (opt: SleepTimerOption) => {
    setSleepTimer(opt);
    if (typeof opt === 'number') {
      setSleepTimerEndMs(Date.now() + opt * 60_000);
    } else {
      setSleepTimerEndMs(0);
    }
  };

  const handleSelectBitrate = (rate: QuranAudioBitrate) => {
    updateHifzState((prev) => ({ ...prev, audioBitrate: rate }));
  };

  const handleTogglePinSurah = (surahNum: number) => {
    updateHifzState((prev) => togglePinnedSurah(prev, surahNum).nextState);
  };

  const handleDownloadSurah = (surahNum: number) => {
    void startSharedSurahDownload(hifzState.reciterId, hifzState.audioBitrate || 64, surahNum);
  };

  const handleDownloadJuz = (juzNum: number) => {
    void startSharedJuzDownload(hifzState.reciterId, hifzState.audioBitrate || 64, juzNum);
  };

  const handleDownloadFullQuran = (sheikhId: QuranReciterId, bitrate: QuranAudioBitrate) => {
    void startSharedFullQuranDownload(sheikhId, bitrate);
  };

  const handleDeleteSurah = (sheikhId: QuranReciterId, bitrate: QuranAudioBitrate, surahNum: number) => {
    void deleteSharedSurahAudio(sheikhId, bitrate, surahNum).then((nextIdx) => {
      setDownloadIndex(nextIdx);
    });
  };

  const handleDeleteJuz = (juzNum: number) => {
    void deleteSharedJuzAudio(hifzState.reciterId, hifzState.audioBitrate || 64, juzNum).then((nextIdx) => {
      setDownloadIndex(nextIdx);
    });
  };

  const handleDeleteReciter = async (sheikhId: QuranReciterId) => {
    const nextIdx = await deleteSharedReciterAudio(sheikhId);
    setDownloadIndex(nextIdx);
  };

  const handleCycleMask = () => {
    clearAllRevealTimers();
    setFadeStage((prev) => (prev === 0 ? 30 : prev === 30 ? 70 : prev === 70 ? 100 : 0));
  };

  const handleTapMaskedWord = useCallback(
    (e: React.MouseEvent, ayahNumber: number, wordIdx: number) => {
      e.stopPropagation();
      const key = `${ayahNumber}:${wordIdx}`;
      setRevealedWordKeys((prev) => ({ ...prev, [key]: true }));
      if (revealTimersRef.current[key]) {
        window.clearTimeout(revealTimersRef.current[key]);
      }
      revealTimersRef.current[key] = window.setTimeout(() => {
        setRevealedWordKeys((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        delete revealTimersRef.current[key];
      }, 2000);
    },
    []
  );

  const handleToggleAyahBookmark = useCallback(
    (e: React.MouseEvent, ayah: QuranAyah) => {
      e.stopPropagation();
      if (!surahData) return;
      const meta = getSurahMeta(surahData.number);
      updateHifzState((prev) => {
        const { nextState } = toggleBookmark(prev, {
          surahNumber: surahData.number,
          ayahNumber: ayah.numberInSurah,
          surahNameAr: meta?.nameAr || surahData.name,
          surahNameEn: meta?.nameEn || surahData.englishName,
          textUthmani: ayah.textUthmani,
        });
        return nextState;
      });
    },
    [surahData, updateHifzState]
  );

  const handleSelectReciter = (reciterId: QuranReciterId) => {
    stopAllAudio();
    setAudioError(null);
    updateHifzState((prev) => ({ ...prev, reciterId }));
  };

  const handleJumpTo = (surahNum: number, ayahNum = 1, autoPlay = false) => {
    manualPageTurnTargetRef.current = null;
    setIndexOpen(false);
    setSearchQuery('');
    setVerseHits([]);
    if (surahNum === selectedSurahNumber && surahData) {
      setActiveAyahNumber(ayahNum);
      updateHifzState((prev) => ({ ...prev, lastAyahNumber: ayahNum }));
      window.setTimeout(() => scrollToAyah(ayahNum, false), 80);
      if (autoPlay) {
        void startPlaybackAt(surahNum, ayahNum, surahData);
      }
    } else {
      void loadSurah(surahNum, ayahNum).then((loaded) => {
        if (autoPlay && loaded) {
          void startPlaybackAt(surahNum, ayahNum, loaded);
        }
      });
    }
  };

  const filteredSurahs = useMemo(() => searchSurahs(searchQuery), [searchQuery]);
  const displayedSurahList = useMemo(() => {
    if (!offlineOnlyFilter) return SURAH_INDEX;
    return SURAH_INDEX.filter((s) =>
      isSurahDownloadedAnyBitrate(downloadIndex, hifzState.reciterId, s.number)
    );
  }, [downloadIndex, hifzState.reciterId, offlineOnlyFilter]);
  const currentSurahMeta: SurahMeta | undefined = getSurahMeta(selectedSurahNumber);
  const jumpSurahMeta = getSurahMeta(jumpSurah);
  const maxJumpAyah = jumpSurahMeta?.ayahCount ?? 7;

  const surahPages = useMemo<SurahMushafPage[]>(
    () => (surahData ? paginateSurahAyahs(surahData.ayahs, 15) : []),
    [surahData]
  );

  const safePageIndex = Math.max(0, Math.min(currentPageIndex, Math.max(0, surahPages.length - 1)));
  const activePage = surahPages[safePageIndex] ?? null;

  // Auto-turn Mushaf page when activeAyahNumber moves outside the currently visible page (e.g., audio playback or jump)
  useEffect(() => {
    if (!surahData || surahPages.length === 0) return;
    const targetIdx = findPageIndexForAyah(surahPages, activeAyahNumber);
    setCurrentPageIndex((prev) => (prev === targetIdx ? prev : targetIdx));
  }, [activeAyahNumber, surahData, surahPages]);

  const goToPageIndex = useCallback(
    (nextIdx: number) => {
      if (surahPages.length === 0) return;
      const clamped = Math.max(0, Math.min(nextIdx, surahPages.length - 1));
      setCurrentPageIndex(clamped);
      const page = surahPages[clamped];
      if (page && !isPlaying) {
        setActiveAyahNumber(page.startAyah);
      }
    },
    [isPlaying, surahPages]
  );

  const goToNextPage = useCallback(() => {
    if (safePageIndex < surahPages.length - 1) {
      goToPageIndex(safePageIndex + 1);
      return;
    }
    if (selectedSurahNumber < 114) {
      void loadSurah(selectedSurahNumber + 1, 1, false);
    }
  }, [goToPageIndex, loadSurah, safePageIndex, selectedSurahNumber, surahPages.length]);

  const goToPrevPage = useCallback(() => {
    if (safePageIndex > 0) {
      goToPageIndex(safePageIndex - 1);
      return;
    }
    if (selectedSurahNumber > 1) {
      void loadSurah(selectedSurahNumber - 1, 1, true);
    }
  }, [goToPageIndex, loadSurah, safePageIndex, selectedSurahNumber]);

  const handleMuqriAdd3Seconds = useCallback(() => {
    muqriGapEndMsRef.current += 3000;
    setMuqriGapTotal((prev) => prev + 3);
    setMuqriGapRemaining((prev) => prev + 3);
  }, []);

  const handleMuqriSkipGap = useCallback(() => {
    const doneCb = muqriOnGapDoneRef.current;
    clearMuqriGapTimer();
    doneCb?.();
  }, [clearMuqriGapTimer]);

  const handleStartMuqri = useCallback(() => {
    if (!surahData || surahData.ayahs.length === 0) return;
    muqriRangeRef.current = null;
    muqriOpenRef.current = true;
    setMuqriOpen(true);
    void startPlaybackAt(surahData.number, activeAyahNumber || 1, surahData);
  }, [activeAyahNumber, startPlaybackAt, surahData]);

  const handleStartMuqriRange = useCallback(
    (surahNum: number, startAyah: number, endAyah: number) => {
      muqriRangeRef.current = { surah: surahNum, start: startAyah, end: endAyah };
      muqriOpenRef.current = true;
      setMuqriOpen(true);
      void loadSurahDataOnly(surahNum, startAyah).then((loaded) => {
        if (loaded) {
          void startPlaybackAt(surahNum, startAyah, loaded);
        }
      });
    },
    [loadSurahDataOnly, startPlaybackAt]
  );

  const handleMushafPageTurn = useCallback(
    (nextPage: number) => {
      const clamped = clampMushafPage(nextPage);
      setMushafPage(clamped);
      const meta = getMushafPageMeta(clamped);
      const firstSeg = meta.segments[0];
      if (firstSeg && !isPlaying) {
        manualPageTurnTargetRef.current = { surah: firstSeg.surah, ayah: firstSeg.startAyah };
        if (firstSeg.surah !== selectedSurahNumber) {
          void loadSurahDataOnly(firstSeg.surah, firstSeg.startAyah);
        } else {
          setActiveAyahNumber(firstSeg.startAyah);
          updateHifzState((prev) => ({
            ...prev,
            lastSurahNumber: firstSeg.surah,
            lastAyahNumber: firstSeg.startAyah,
          }));
        }
      }
    },
    [isPlaying, loadSurahDataOnly, selectedSurahNumber, updateHifzState]
  );

  // Sync Madani Mushaf page when Surah/Ayah changes externally (Jump or Audio Playback)
  useEffect(() => {
    const manualTarget = manualPageTurnTargetRef.current;
    if (manualTarget) {
      if (manualTarget.surah === selectedSurahNumber && manualTarget.ayah === activeAyahNumber) {
        manualPageTurnTargetRef.current = null;
      }
      // Never snap back while a manual Mushaf page flip is settling
      return;
    }
    const targetPage = findPageForSurahAyah(selectedSurahNumber, activeAyahNumber);
    setMushafPage((prev) => (prev === targetPage ? prev : targetPage));
  }, [selectedSurahNumber, activeAyahNumber]);

  const handleCloseMuqri = useCallback(() => {
    stopAllAudio(false);
    muqriOpenRef.current = false;
    setMuqriOpen(false);
  }, [stopAllAudio]);

  const handleAddCurrentPageToHifz = useCallback(() => {
    if (!currentSurahMeta || !activePage) return;
    updateHifzBuckets((prev) =>
      addPageToNewHifz(prev, {
        surahNumber: currentSurahMeta.number,
        surahNameAr: currentSurahMeta.nameAr,
        surahNameEn: currentSurahMeta.nameEn,
        pageNumber: activePage.pageNumber,
        startAyah: activePage.startAyah,
        endAyah: activePage.endAyah,
      })
    );
  }, [activePage, currentSurahMeta, updateHifzBuckets]);

  const handleMushafTouchStart = useCallback(
    (e: React.TouchEvent) => {
      // Madani Mushaf handles its own horizontal swipe turns; never run list-mode pagination on top of it
      if (readerLayout !== 'list') return;
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    },
    [readerLayout]
  );

  const handleMushafTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (readerLayout !== 'list') {
        touchStartRef.current = null;
        return;
      }
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) <= 65 || Math.abs(dy) >= 40) return;
      // RTL Mushaf flips like an Arabic book: swipe right -> Next Page, swipe left -> Prev Page
      if (isArabic) {
        if (dx > 0) goToNextPage();
        else goToPrevPage();
      } else {
        if (dx < 0) goToNextPage();
        else goToPrevPage();
      }
    },
    [goToNextPage, goToPrevPage, isArabic, readerLayout]
  );

  const { isDark: isGlobalDark, toggleLightDark } = useThemeStore();
  const isDarkMushaf = hifzState.mushafTheme === 'dark';

  const handleHeaderThemeToggle = () => {
    const nextDark = !isDarkMushaf;
    updateHifzState((prev) => ({ ...prev, mushafTheme: nextDark ? 'dark' : 'light' }));
    const nextVisual: MushafVisualTheme = nextDark ? 'midnight' : 'parchment';
    setMushafVisualTheme(nextVisual);
    try {
      localStorage.setItem('tb.mushafVisualTheme.v1', nextVisual);
    } catch {
      // ignore
    }
    if (isGlobalDark !== nextDark) {
      toggleLightDark();
    }
  };
  const currentFontScale = clampFontScale(hifzState.fontScale || 1.0);
  const currentBitrate: QuranAudioBitrate = hifzState.audioBitrate || 64;
  const isActivelyPlaying = isPlaying && !isPaused;
  const isMiniPlayerVisible = isPlaying || isPaused || hasPlayedInSession;
  const isCurrentSurahOffline = isSurahDownloadedAnyBitrate(
    downloadIndex,
    hifzState.reciterId,
    selectedSurahNumber
  );
  const sheikhShortName = getReciterShortName(hifzState.reciterId, isArabic);
  const isMaskingActive = fadeStage > 0;
  const showBismillahBanner = selectedSurahNumber !== 1 && selectedSurahNumber !== 9;
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div
      data-testid="quran-sanctuary-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="quran-sanctuary min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col"
      data-qs-theme={
        mushafVisualTheme === 'sepia'
          ? 'sepia'
          : isDarkMushaf
            ? 'dark'
            : 'light'
      }
      style={{ ['--quran-scale' as string]: String(currentFontScale) }}
    >
      {/* 1. QUIET, SERENE SINGLE-ROW 56px TOP BAR (48px targets, zero clutter) */}
      <header
        data-testid="quran-top-bar"
        className="sticky top-0 z-40 border-b pt-[env(safe-area-inset-top,0px)]"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
        }}
      >
        <div className="max-w-3xl lg:max-w-4xl mx-auto min-h-[56px] py-1 px-2 sm:px-3 flex items-center justify-between gap-1.5">
          {/* Right (RTL start): Back Button (48px) */}
          <button
            type="button"
            data-testid="quran-back-btn"
            onClick={() => {
              stopAllAudio();
              onBack();
            }}
            aria-label={isArabic ? 'رجوع' : 'Back'}
            className="h-12 min-h-[48px] min-w-[48px] px-2 sm:px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0 whitespace-nowrap cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--qs-surface-alt)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          >
            {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            <span className="hidden sm:inline">{isArabic ? 'رجوع' : 'Back'}</span>
          </button>

          {/* Center: Single-line Tappable Surah Pill (NEVER collapses) */}
          <button
            type="button"
            data-testid="quran-surah-pill"
            onClick={() => {
              setIndexOpen(true);
              setJumpSurah(selectedSurahNumber);
              setJumpAyah(activeAyahNumber);
            }}
            aria-label={isArabic ? 'فهرس السور والبحث في الآيات' : 'Surah index & verse search'}
            className="flex-1 min-w-0 h-12 min-h-[48px] sm:max-w-xs px-2.5 sm:px-3.5 rounded-full border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--qs-gold-soft)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          >
            <span className="truncate whitespace-nowrap">
              {currentSurahMeta
                ? isArabic
                  ? (
                      <>
                        <span className="hidden sm:inline">سورة </span>
                        {currentSurahMeta.nameAr}
                      </>
                    )
                  : currentSurahMeta.nameEn
                : isArabic
                  ? 'القرآن الكريم'
                  : 'Holy Quran'}
            </span>
            <ChevronDown size={14} className="shrink-0" style={{ color: 'var(--qs-gold)' }} />
            {currentSurahMeta && (
              <span
                className="hidden sm:inline text-[11px] font-bold shrink-0 whitespace-nowrap"
                style={{ color: 'var(--qs-ink-muted)' }}
              >
                · {isArabic ? formatArabicAyahCount(currentSurahMeta.ayahCount) : `${currentSurahMeta.ayahCount} v`}
              </span>
            )}
          </button>

          {/* Left (RTL end): Quiet 48px Controls (Library & Rescue tucked cleanly on mobile) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {onOpenModules && (
              <button
                type="button"
                data-testid="quran-modules-btn"
                onClick={() => {
                  stopAllAudio();
                  onOpenModules();
                }}
                aria-label={isArabic ? 'الأقسام — القرآن الكريم' : 'Sections — Holy Quran'}
                className="min-h-[48px] min-w-[48px] h-12 px-2 sm:px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer tb-pressable"
                style={{
                  backgroundColor: 'var(--qs-surface-alt)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                <LayoutGrid size={16} className="shrink-0" style={{ color: 'var(--qs-accent)' }} />
                <span className="hidden min-[430px]:inline">{isArabic ? 'الأقسام' : 'Sections'}</span>
                <span
                  className="hidden md:inline text-[11px] font-bold opacity-80"
                  style={{ color: 'var(--qs-ink-muted)' }}
                >
                  · {isArabic ? 'القرآن الكريم' : 'Holy Quran'}
                </span>
              </button>
            )}
            <button
              type="button"
              data-testid="quran-library-btn"
              onClick={() => {
                setLibraryTab('favorites');
                setLibraryOpen(true);
              }}
              aria-label={isArabic ? 'مكتبتي القرآنية' : 'My Library'}
              className="hidden sm:inline-flex h-12 min-h-[48px] min-w-[48px] px-2.5 rounded-xl border text-xs font-bold items-center justify-center gap-1 shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
                color: 'var(--qs-gold)',
              }}
            >
              <BookOpen size={16} />
              <span>{isArabic ? 'مكتبتي' : 'Library'}</span>
            </button>

            <button
              type="button"
              data-testid="quran-theme-toggle"
              onClick={handleHeaderThemeToggle}
              aria-label={isArabic ? (isDarkMushaf ? 'الوضع النهاري' : 'الوضع الليلي') : (isDarkMushaf ? 'Light Mode' : 'Dark Mode')}
              title={isArabic ? (isDarkMushaf ? 'ورق المدينة النهاري' : 'الوضع الليلي') : (isDarkMushaf ? 'Daylight Parchment' : 'Night Mode')}
              className="hidden sm:inline-flex h-12 min-h-[48px] w-12 rounded-xl border items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
                color: 'var(--qs-gold)',
              }}
            >
              {isDarkMushaf ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              data-testid="quran-settings-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label={isArabic ? 'إعدادات المصحف والقارئ' : 'Mushaf & reciter settings'}
              className="h-12 min-h-[48px] w-12 rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
                color: 'var(--qs-ink)',
              }}
            >
              <Settings size={16} />
            </button>

            {onOpenRescue && (
              <RescueHelpButton
                onClick={onOpenRescue}
                isArabic={isArabic}
                className={`hidden sm:inline-flex !h-12 !min-h-[48px] !w-12 !min-w-[48px] !px-0 rounded-xl ${
                  !isDarkMushaf
                    ? '!bg-[#EFE6D3] !border-[#B6914B] !text-[#7A5922]'
                    : ''
                }`}
              />
            )}
          </div>
        </div>
      </header>

      {/* 2. MUSHAF-FIRST PAGE-BY-PAGE READING CANVAS (Swipe or tap to turn pages) */}
      <main
        onTouchStart={handleMushafTouchStart}
        onTouchEnd={handleMushafTouchEnd}
        className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-3 sm:px-5 pt-2.5"
        style={{
          paddingBottom: isMiniPlayerVisible
            ? 'calc(15.5rem + env(safe-area-inset-bottom, 0px))'
            : 'calc(10rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* 1-Tap Continue Listening Banner ("أكمل من حيث توقفت") */}
        {showContinueBanner && !isPlaying && currentSurahMeta && (
          <div
            data-testid="quran-continue-banner"
            className="mb-2 px-3 py-2 rounded-2xl border flex items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-gold)',
            }}
          >
            <button
              type="button"
              onClick={() => void startPlaybackAt(selectedSurahNumber, activeAyahNumber || 1, surahData)}
              className="flex-1 min-w-0 min-h-[48px] flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span
                className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--qs-gold)',
                  color: '#0A101D',
                }}
              >
                <Play size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-black truncate" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'أكمل من حيث توقفت' : 'Continue Listening'}
                </p>
                <p className="text-[11px] font-bold truncate" style={{ color: 'var(--qs-ink-muted)' }}>
                  {isArabic
                    ? `سورة ${currentSurahMeta.nameAr} · آية ${toArabicNumeral(activeAyahNumber)} · ${sheikhShortName}`
                    : `${currentSurahMeta.nameEn} · Ayah ${activeAyahNumber} · ${sheikhShortName}`}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setShowContinueBanner(false)}
              aria-label={isArabic ? 'إغلاق' : 'Dismiss'}
              className="w-12 h-12 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              <X size={18} />
            </button>
          </div>
        )}
        {/* Reader Layout Switcher + Compact Waqf Guide & Share Actions on ONE desktop row */}
        <div className="mb-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2">
          <div
            className="inline-grid grid-cols-2 gap-1 p-1 rounded-2xl border shrink-0"
            style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
          >
            <button
              type="button"
              data-testid="quran-mode-mushaf"
              onClick={() => setReaderLayout('mushaf')}
              className="min-h-[48px] px-2.5 sm:px-3 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition"
              style={
                readerLayout === 'mushaf'
                  ? { backgroundColor: 'var(--qs-accent)', color: 'var(--qs-accent-ink)' }
                  : { color: 'var(--qs-ink-muted)' }
              }
            >
              {isArabic ? (
                <>
                  📖 مصحف المدينة <span className="hidden sm:inline">(٦٠٤ ص)</span>
                </>
              ) : (
                <>
                  📖 Madani Mushaf <span className="hidden sm:inline">(604p)</span>
                </>
              )}
            </button>
            <button
              type="button"
              data-testid="quran-mode-list"
              onClick={() => setReaderLayout('list')}
              className="min-h-[48px] px-2.5 sm:px-3 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition"
              style={
                readerLayout === 'list'
                  ? { backgroundColor: 'var(--qs-accent)', color: 'var(--qs-accent-ink)' }
                  : { color: 'var(--qs-ink-muted)' }
              }
            >
              {isArabic ? '📜 عرض الآيات' : '📜 Verse List'}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="quran-waqf-guide-btn"
              onClick={() => setWaqfDrawerOpen(true)}
              aria-label={isArabic ? 'دليل علامات الوقف' : 'Waqf Pause Marks Guide'}
              className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
                color: 'var(--qs-ink)',
              }}
            >
              <span
                className="text-sm font-black leading-none"
                style={{ fontFamily: "'Amiri Quran', 'Amiri', serif", color: 'var(--qs-gold)' }}
                aria-hidden="true"
              >
                قلى
              </span>
              <span>{isArabic ? 'علامات الوقف' : 'Pause Marks'}</span>
            </button>
            <button
              type="button"
              data-testid="quran-share-surah-btn"
              onClick={() => {
                void triggerFamilyShare(
                  buildQuranSharePayload({
                    surahNameAr: currentSurahMeta?.nameAr,
                    surahNameEn: currentSurahMeta?.nameEn,
                    isArabic,
                  })
                );
              }}
              aria-label={isArabic ? 'شارك السورة مع العائلة' : 'Share Surah with family'}
              className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
                color: 'var(--qs-ink)',
              }}
            >
              <Share2 size={14} style={{ color: 'var(--qs-accent)' }} />
              <span>{isArabic ? 'شارك السورة' : 'Share Surah'}</span>
            </button>
          </div>
        </div>

        {muqriRangeRef.current && muqriOpen && (
          <div className="mb-2">
            <span
              className="inline-flex px-3 py-1 rounded-full text-[11px] font-black border"
              style={{ backgroundColor: 'var(--qs-gold-soft)', borderColor: 'var(--qs-gold)', color: 'var(--qs-gold)' }}
            >
              {isArabic
                ? `نطاق المقرئ: ${toArabicNumeral(muqriRangeRef.current.start)}–${toArabicNumeral(muqriRangeRef.current.end)}`
                : `Muqri Range: ${muqriRangeRef.current.start}-${muqriRangeRef.current.end}`}
            </span>
          </div>
        )}

        {/* Ornamental Surah Header on Page 1; Compact Mushaf Page Strip on Pages 2+ */}
        {readerLayout === 'list' && currentSurahMeta && safePageIndex === 0 && (
          <div
            data-testid="quran-surah-header"
            className="quran-surah-ornament rounded-2xl px-4 py-2 text-center mb-1.5"
          >
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
                style={{ color: 'var(--qs-gold)' }}
              >
                <path
                  d="M10 1.5L12.6 7.4L18.5 10L12.6 12.6L10 18.5L7.4 12.6L1.5 10L7.4 7.4L10 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="currentColor"
                  fillOpacity="0.22"
                />
                <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              </svg>
              <h1
                className="text-base sm:text-lg font-black tracking-tight"
                style={{ color: 'var(--qs-ink)' }}
              >
                {isArabic
                  ? `سورة ${currentSurahMeta.nameAr}`
                  : `Surah ${currentSurahMeta.nameEn}`}
              </h1>
              <span
                className="text-[11px] font-bold"
                style={{ color: 'var(--qs-ink-muted)' }}
              >
                ·{' '}
                {currentSurahMeta.revelationType === 'Meccan'
                  ? isArabic
                    ? 'مكية'
                    : 'Meccan'
                  : isArabic
                    ? 'مدنية'
                    : 'Medinan'}
                {activePage && (
                  <>
                    {' · '}
                    {isArabic ? `ص ${toArabicNumeral(activePage.pageNumber)}` : `p.${activePage.pageNumber}`}
                  </>
                )}
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
                style={{ color: 'var(--qs-gold)' }}
              >
                <path
                  d="M10 1.5L12.6 7.4L18.5 10L12.6 12.6L10 18.5L7.4 12.6L1.5 10L7.4 7.4L10 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="currentColor"
                  fillOpacity="0.22"
                />
                <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              </svg>
            </div>
          </div>
        )}

        {currentSurahMeta && safePageIndex > 0 && activePage && (
          <div
            data-testid="quran-page-strip"
            className="mb-1.5 px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-[11px] font-black"
            style={{
              backgroundColor: 'var(--qs-surface-alt)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink-muted)',
            }}
          >
            <span className="truncate" style={{ color: 'var(--qs-ink)' }}>
              {isArabic ? `سورة ${currentSurahMeta.nameAr}` : currentSurahMeta.nameEn}
            </span>
            <span className="shrink-0 tabular-nums" style={{ color: 'var(--qs-gold)' }}>
              {isArabic
                ? `صفحة ${toArabicNumeral(activePage.pageNumber)} · ${toArabicNumeral(safePageIndex + 1)} / ${toArabicNumeral(surahPages.length)}`
                : `Page ${activePage.pageNumber} · ${safePageIndex + 1}/${surahPages.length}`}
            </span>
          </div>
        )}

        {/* Bismillah (on Page 1 of all Surahs except Al-Fatihah & At-Tawbah) */}
        {readerLayout === 'list' && showBismillahBanner && safePageIndex === 0 && (
          <p
            dir="rtl"
            lang="ar"
            className="quran-bismillah text-center py-1 mb-1 select-none"
            style={{ color: 'var(--qs-gold)' }}
          >
            {BISMILLAH_UTHMANI}
          </p>
        )}

        {/* Toggleable Muqri Bar ("وضع التحفيظ — المقرئ") — hidden when just reading */}
        {muqriOpen && (
          <QuranMuqriBar
            isArabic={isArabic}
            phase={muqriPhase}
            activeAyahNumber={activeAyahNumber}
            prevAyahNumber={activeAyahNumber > 1 ? activeAyahNumber - 1 : null}
            gapRemainingSec={muqriGapRemaining}
            gapTotalSec={muqriGapTotal}
            paceMultiplier={muqriPace}
            autoChain={muqriAutoChain}
            onStart={handleStartMuqri}
            onStop={() => stopAllAudio(false)}
            onAdd3Seconds={handleMuqriAdd3Seconds}
            onSkipGap={handleMuqriSkipGap}
            onChangePace={setMuqriPace}
            onToggleAutoChain={() => setMuqriAutoChain((v) => !v)}
            onClose={handleCloseMuqri}
          />
        )}

        {/* Calm 6-Row Waqf (Pause Marks) Reference Drawer */}
        <QuranWaqfGuideDrawer
          open={waqfDrawerOpen}
          isArabic={isArabic}
          onClose={() => setWaqfDrawerOpen(false)}
        />

        {/* Crisp 1-Line Waqf (Pause Mark) Tooltip — ONLY visible after tapping a pause mark */}
        {activeWaqfTip && (
          <QuranWaqfTooltip
            waqf={activeWaqfTip}
            isArabic={isArabic}
            onClose={() => setActiveWaqfTip(null)}
          />
        )}

        {/* Thin 1-Line Masking Status Pill — ONLY visible when masking is active */}
        {isMaskingActive && (
          <div
            data-testid="quran-mask-pill"
            className="mb-2 px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-bold"
            style={{
              backgroundColor: 'var(--qs-gold-soft)',
              borderColor: 'var(--qs-gold)',
              color: 'var(--qs-gold)',
            }}
          >
            <span className="truncate">
              {isArabic
                ? `وضع التسميع (${fadeStage}%) · اضغط على أي كلمة لكشفها`
                : `Hifz Mask (${fadeStage}%) · Tap any word to peek`}
            </span>
            <button
              type="button"
              onClick={() => {
                clearAllRevealTimers();
                setFadeStage(0);
              }}
              className="min-h-[48px] px-3.5 rounded-xl text-xs font-black shrink-0 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--qs-gold)',
                color: 'var(--qs-gold-ink)',
              }}
            >
              {isArabic ? 'إظهار' : 'Show'}
            </button>
          </div>
        )}

        {/* Thin Echo-Silence Countdown Pill — ONLY visible during silence gap */}
        {silenceLeft !== null && (
          <div
            className="mb-2 px-3 py-1.5 rounded-xl border text-center text-xs font-black"
            style={{
              backgroundColor: 'var(--qs-accent-soft)',
              borderColor: 'var(--qs-accent)',
              color: 'var(--qs-accent)',
            }}
          >
            {isArabic
              ? `ردّد الآية الآن… (${silenceLeft}ث) · تكرار ${currentRepeatNum}/${repeatMode === 'infinite' ? '∞' : repeatMode}`
              : `Repeat aloud… (${silenceLeft}s) · ${currentRepeatNum}/${repeatMode === 'infinite' ? '∞' : repeatMode}`}
          </div>
        )}

        {/* Dismissible Audio Error Banner — ONLY visible if an error occurs */}
        {audioError && (
          <div
            role="alert"
            className="mb-2 px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs font-bold"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderColor: 'rgba(239, 68, 68, 0.45)',
              color: isDarkMushaf ? '#FCA5A5' : '#B91C1C',
            }}
          >
            <span>{audioError}</span>
            <button
              type="button"
              onClick={() => setAudioError(null)}
              aria-label={isArabic ? 'إغلاق' : 'Dismiss'}
              className="w-12 h-12 -my-1 -me-1 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Cold-Start Loading State (never blocks when switching between Surahs) */}
        {!surahData && loadingSurah && (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--qs-gold)' }} />
            <p className="text-xs font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
              {isArabic ? 'جاري فتح السورة…' : 'Loading Surah…'}
            </p>
          </div>
        )}

        {!loadingSurah && surahError && (
          <div
            className="my-6 p-5 rounded-2xl border text-center space-y-3"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-border)',
            }}
          >
            <p className="text-sm font-bold">{surahError}</p>
            <button
              type="button"
              onClick={() => void loadSurah(selectedSurahNumber, activeAyahNumber)}
              className="min-h-[48px] px-5 rounded-xl text-sm font-black cursor-pointer"
              style={{
                backgroundColor: 'var(--qs-gold)',
                color: 'var(--qs-gold-ink)',
              }}
            >
              {isArabic ? 'إعادة المحاولة' : 'Retry'}
            </button>
          </div>
        )}

        {/* AUTHENTIC 604-PAGE MADANI MUSHAF VIEW */}
        {readerLayout === 'mushaf' && (
          <MadaniMushafPageView
            pageNumber={mushafPage}
            activeSurahNumber={selectedSurahNumber}
            activeAyahNumber={activeAyahNumber}
            fontScale={currentFontScale}
            mushafVisualTheme={mushafVisualTheme}
            tajweedEnabled={tajweedEnabled}
            bookmarks={hifzState.bookmarks || {}}
            isArabic={isArabic}
            maskMode={fadeStageToMaskMode(fadeStage)}
            onChangeMaskMode={(mode) => {
              setFadeStage(maskModeToFadeStage(mode));
              setRevealedWordKeys({});
            }}
            onChangePage={handleMushafPageTurn}
            onChangeFontScale={(nextScale) =>
              updateHifzState((prev) => ({ ...prev, fontScale: clampFontScale(nextScale) }))
            }
            onChangeVisualTheme={(t) => {
              setMushafVisualTheme(t);
              try {
                localStorage.setItem('tb.mushafVisualTheme.v1', t);
              } catch {}
              updateHifzState((prev) => ({
                ...prev,
                mushafTheme: t === 'parchment' || t === 'sepia' ? 'light' : 'dark',
              }));
            }}
            onToggleTajweed={() => setTajweedEnabled((v) => !v)}
            onStartMuqriRange={handleStartMuqriRange}
            onPlaySingleAyah={(surahNum, ayahNum) => {
              muqriRangeRef.current = null;
              void loadSurahDataOnly(surahNum, ayahNum).then((loaded) => {
                if (loaded) void startPlaybackAt(surahNum, ayahNum, loaded);
              });
            }}
            onToggleBookmark={(surahNum, ayah) => {
              const meta = getSurahMeta(surahNum);
              updateHifzState((prev) => {
                const { nextState } = toggleBookmark(prev, {
                  surahNumber: surahNum,
                  ayahNumber: ayah.numberInSurah,
                  surahNameAr: meta?.nameAr || '',
                  surahNameEn: meta?.nameEn || '',
                  textUthmani: ayah.textUthmani,
                });
                return nextState;
              });
            }}
            onOpenMutashabihat={setActiveMutashabihat}
            onInspectWaqf={setActiveWaqfTip}
          />
        )}

        {/* Tajweed Color Legend + Dedication & Mandatory QuranEnc Attribution UNDER the Mushaf page */}
        {readerLayout === 'mushaf' && (
          <div className="mt-3 space-y-2">
            <QuranTajweedLegend
              isArabic={isArabic}
              tajweedEnabled={tajweedEnabled}
              onToggleTajweed={() => setTajweedEnabled((v) => !v)}
            />
            <div
              data-testid="quran-attribution-footer"
              className="pt-1 pb-2 text-center space-y-1"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              <p className="text-[11px] font-bold flex items-center justify-center gap-1.5">
                <Heart size={12} style={{ color: 'var(--qs-gold)' }} />
                <span>{isArabic ? DEDICATION_AR : DEDICATION_EN}</span>
              </p>
              <p dir="ltr" className="text-[11px] font-semibold opacity-85" style={{ unicodeBidi: 'isolate' }}>
                {QURAN_ATTRIBUTION_TEXT}
              </p>
            </div>
          </div>
        )}

        {/* Crisp Uthmani Ayahs — Page-by-Page Mushaf Reader (zero DOM lag on Al-Baqarah) */}
        {readerLayout === 'list' && surahData && activePage && (
          <div
            data-testid="quran-ayah-list"
            className="divide-y divide-transparent pb-32"
            style={{ paddingBottom: 'calc(8rem + env(safe-area-inset-bottom, 0px))' }}
          >
            {activePage.ayahs.map((ayah) => {
              const isActive = activeAyahNumber === ayah.numberInSurah;
              const isBookmarked = Boolean(
                hifzState.bookmarks?.[`${surahData.number}:${ayah.numberInSurah}`]
              );
              const revealedIndicesCsv = isMaskingActive
                ? Object.keys(revealedWordKeys)
                    .filter((k) => k.startsWith(`${ayah.numberInSurah}:`))
                    .map((k) => k.split(':')[1])
                    .sort()
                    .join(',')
                : '';

              return (
                <QuranAyahRow
                  key={ayah.number}
                  surahNumber={surahData.number}
                  ayah={ayah}
                  isActive={isActive}
                  isBookmarked={isBookmarked}
                  isArabic={isArabic}
                  fadeStage={fadeStage}
                  revealedIndicesCsv={revealedIndicesCsv}
                  tajweedEnabled={tajweedEnabled}
                  showTafsir={showTafsir}
                  showEnglish={showEnglish}
                  showTranslit={showTranslit}
                  onSelectAyah={startFromAyah}
                  onTapMaskedWord={handleTapMaskedWord}
                  onTapWaqf={setActiveWaqfTip}
                  onOpenMutashabihat={setActiveMutashabihat}
                  onToggleBookmark={handleToggleAyahBookmark}
                  registerRef={registerAyahRef}
                />
              );
            })}

            {/* Instant Page-by-Page Mushaf Navigation & Page Jump */}
            <div
              data-testid="quran-page-nav"
              className="pt-4 pb-3 flex items-center justify-between gap-2"
            >
              <button
                type="button"
                data-testid="quran-prev-page-btn"
                disabled={safePageIndex === 0 && selectedSurahNumber <= 1}
                onClick={goToPrevPage}
                className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--qs-surface)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                {isArabic ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                <span>
                  {safePageIndex > 0
                    ? isArabic
                      ? 'السابقة'
                      : 'Prev'
                    : isArabic
                      ? 'السورة السابقة'
                      : 'Prev Surah'}
                </span>
              </button>

              {/* Direct Page Jump Selector */}
              <div className="flex items-center justify-center min-w-0">
                {surahPages.length > 1 ? (
                  <div
                    className="relative h-12 px-2.5 rounded-xl border whitespace-nowrap inline-flex items-center gap-1 shrink-0"
                    style={{
                      backgroundColor: 'var(--qs-surface-alt)',
                      borderColor: 'var(--qs-gold)',
                      color: 'var(--qs-ink)',
                    }}
                  >
                    <select
                      data-testid="quran-page-jump-select"
                      aria-label={isArabic ? 'الانتقال إلى صفحة في السورة' : 'Jump to page in Surah'}
                      value={safePageIndex}
                      onChange={(e) => goToPageIndex(Number(e.target.value))}
                      className="appearance-none bg-transparent text-xs font-black tabular-nums whitespace-nowrap cursor-pointer outline-none pe-1"
                      style={{ color: 'var(--qs-ink)' }}
                    >
                      {surahPages.map((p, idx) => (
                        <option key={`${p.pageNumber}-${p.subPageIndex}`} value={idx}>
                          {isArabic
                            ? `صفحة ${toArabicNumeral(p.pageNumber)} (${toArabicNumeral(idx + 1)}/${toArabicNumeral(surahPages.length)})`
                            : `Page ${p.pageNumber} (${idx + 1}/${surahPages.length})`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="shrink-0 pointer-events-none" style={{ color: 'var(--qs-gold)' }} />
                  </div>
                ) : (
                  <span
                    className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center tabular-nums whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--qs-surface-alt)',
                      borderColor: 'var(--qs-border)',
                      color: 'var(--qs-ink-muted)',
                    }}
                  >
                    {isArabic
                      ? `صفحة ${toArabicNumeral(activePage.pageNumber)}`
                      : `Page ${activePage.pageNumber}`}
                  </span>
                )}
              </div>

              <button
                type="button"
                data-testid="quran-next-page-btn"
                disabled={safePageIndex >= surahPages.length - 1 && selectedSurahNumber >= 114}
                onClick={goToNextPage}
                className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--qs-surface)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                <span>
                  {safePageIndex < surahPages.length - 1
                    ? isArabic
                      ? 'التالية'
                      : 'Next'
                    : isArabic
                      ? 'السورة التالية'
                      : 'Next Surah'}
                </span>
                {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
            </div>

            {/* Tajweed Color Legend sits cleanly UNDER the verses in List view as well */}
            <div className="pt-2">
              <QuranTajweedLegend
                isArabic={isArabic}
                tajweedEnabled={tajweedEnabled}
                onToggleTajweed={() => setTajweedEnabled((v) => !v)}
              />
            </div>

            {/* Discreet Sadaqah Jariyah Dedication + Mandatory Attribution */}
            <div
              data-testid="quran-attribution-footer-list"
              className="pt-2 pb-2 text-center space-y-1"
              style={{ color: 'var(--qs-ink-muted)' }}
            >
              <p className="text-[11px] font-bold flex items-center justify-center gap-1.5">
                <Heart size={12} style={{ color: 'var(--qs-gold)' }} />
                <span>{isArabic ? DEDICATION_AR : DEDICATION_EN}</span>
              </p>
              <p dir="ltr" className="text-[11px] font-semibold opacity-85" style={{ unicodeBidi: 'isolate' }}>
                {QURAN_ATTRIBUTION_TEXT}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* 2.5. SPOTIFY-STYLE PERSISTENT MINI-PLAYER BAR (Docked cleanly above bottom bar) */}
      {isMiniPlayerVisible && currentSurahMeta && (
        <div
          data-testid="quran-mini-player"
          className="fixed left-0 right-0 z-40 px-2.5 pb-1.5 pointer-events-none"
          style={{
            bottom: 'calc(4.15rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div
            className="max-w-3xl mx-auto rounded-2xl border shadow-xl px-2.5 py-1.5 flex items-center justify-between gap-2 pointer-events-auto"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-gold)',
            }}
          >
            {/* Tap main area to open Expanded Now Playing & Hifz Sheet */}
            <button
              type="button"
              data-testid="quran-mini-player-expand"
              onClick={() => setNowPlayingOpen(true)}
              className="flex-1 min-w-0 min-h-[48px] flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span
                className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 text-xs font-black tabular-nums"
                style={{
                  backgroundColor: isOfflineSource || isCurrentSurahOffline ? 'var(--qs-accent-soft)' : 'var(--qs-gold-soft)',
                  color: isOfflineSource || isCurrentSurahOffline ? 'var(--qs-accent)' : 'var(--qs-gold)',
                }}
              >
                {isOfflineSource || isCurrentSurahOffline ? <WifiOff size={16} /> : activeAyahNumber}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--qs-ink)' }}>
                  {isArabic ? `سورة ${currentSurahMeta.nameAr}` : currentSurahMeta.nameEn}
                  {' • '}
                  <span style={{ color: 'var(--qs-gold)' }}>{sheikhShortName}</span>
                </p>
                <p className="text-[11px] font-bold truncate tabular-nums" style={{ color: 'var(--qs-ink-muted)' }}>
                  {isArabic
                    ? `آية ${toArabicNumeral(activeAyahNumber)} من ${toArabicNumeral(currentSurahMeta.ayahCount)}`
                    : `Ayah ${activeAyahNumber} of ${currentSurahMeta.ayahCount}`}
                  {sleepTimer !== 'off' && (
                    <span style={{ color: 'var(--qs-accent)' }}>
                      {' · '}
                      {sleepTimer === 'end_of_surah'
                        ? isArabic
                          ? 'نهاية السورة'
                          : 'End of Surah'
                        : `${sleepRemainingMin ?? sleepTimer} ${isArabic ? 'د' : 'm'}`}
                    </span>
                  )}
                </p>
              </div>
            </button>

            {/* Quick Play/Pause & Next buttons (48px touch targets) */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-testid="quran-mini-play"
                onClick={handleDockPlayPause}
                aria-label={isActivelyPlaying ? (isArabic ? 'إيقاف مؤقت' : 'Pause') : (isArabic ? 'تشغيل' : 'Play')}
                className="w-12 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer active:scale-95 transition"
                style={{
                  backgroundColor: isActivelyPlaying ? 'var(--qs-accent)' : 'var(--qs-gold)',
                  color: '#0A101D',
                }}
              >
                {audioLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : isActivelyPlaying ? (
                  <Pause size={18} />
                ) : (
                  <Play size={18} />
                )}
              </button>
              <button
                type="button"
                data-testid="quran-mini-next"
                onClick={handleNextAyah}
                aria-label={isArabic ? 'الآية التالية' : 'Next Ayah'}
                className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer active:scale-95 transition"
                style={{
                  backgroundColor: 'var(--qs-surface-alt)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                {isArabic ? <SkipBack size={18} /> : <SkipForward size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. QUIET, NON-TRUNCATED 4-BUTTON BOTTOM DOCK (64px) */}
      <nav
        data-testid="quran-thumb-dock"
        aria-label={isArabic ? 'شريط التحكم بالتلاوة' : 'Recitation controls'}
        className="fixed bottom-0 left-0 right-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] shadow-sm"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
        }}
      >
        <div className="max-w-3xl mx-auto h-16 px-2.5 grid grid-cols-4 gap-2 items-center">
          {/* Button 1: Primary Play/Pause */}
          <button
            type="button"
            data-testid="quran-dock-play"
            onClick={handleDockPlayPause}
            aria-label={
              isActivelyPlaying
                ? isArabic
                  ? 'إيقاف مؤقت'
                  : 'Pause'
                : isArabic
                  ? 'تشغيل'
                  : 'Play'
            }
            className="h-12 min-h-[48px] px-2 rounded-2xl font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer tb-btn-primary"
            style={{
              backgroundColor: isActivelyPlaying ? 'var(--qs-accent)' : 'var(--qs-gold)',
              borderBottomColor: isActivelyPlaying ? '#065F46' : '#8A6628',
              color: isActivelyPlaying ? 'var(--qs-accent-ink)' : 'var(--qs-gold-ink)',
            }}
          >
            {audioLoading ? (
              <Loader2 size={18} className="animate-spin shrink-0" />
            ) : isActivelyPlaying ? (
              <Pause size={18} className="shrink-0" />
            ) : (
              <Play size={18} className="shrink-0" />
            )}
            <span>
              {audioLoading
                ? isArabic
                  ? 'جاري'
                  : 'Wait'
                : isActivelyPlaying
                  ? isArabic
                    ? 'إيقاف'
                    : 'Pause'
                  : isArabic
                    ? 'تشغيل'
                    : 'Play'}
            </span>
          </button>

          {/* Button 2: Speed (0.75x / 1x / 1.25x) */}
          <button
            type="button"
            data-testid="quran-dock-speed"
            onClick={handleCycleSpeed}
            aria-label={isArabic ? 'سرعة التلاوة' : 'Playback speed'}
            className="h-12 px-1.5 rounded-2xl border text-[11px] sm:text-xs font-black inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition"
            style={
              playbackSpeed !== 1.0
                ? {
                    backgroundColor: 'var(--qs-accent-soft)',
                    borderColor: 'var(--qs-accent)',
                    color: 'var(--qs-accent)',
                  }
                : {
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }
            }
          >
            <span className="inline-flex items-center gap-1">
              <Gauge size={14} className="shrink-0" />
              <span>{isArabic ? 'السرعة' : 'Speed'}</span>
            </span>
            <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="tabular-nums">
              {playbackSpeed === 1.0 ? '1x' : `${playbackSpeed}x`}
            </span>
          </button>

          {/* Button 3: Repeat (1× / 3× / 5× / ∞) */}
          <button
            type="button"
            data-testid="quran-dock-repeat"
            onClick={handleCycleRepeat}
            aria-label={isArabic ? 'تكرار الآية' : 'Repeat count'}
            className="h-12 px-1.5 rounded-2xl border text-[11px] sm:text-xs font-black inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition"
            style={
              repeatMode !== 1
                ? {
                    backgroundColor: 'var(--qs-accent-soft)',
                    borderColor: 'var(--qs-accent)',
                    color: 'var(--qs-accent)',
                  }
                : {
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }
            }
          >
            <span className="inline-flex items-center gap-1">
              <Repeat size={14} className="shrink-0" />
              <span>{isArabic ? 'التكرار' : 'Repeat'}</span>
            </span>
            {repeatMode === 'infinite' ? (
              <InfinityIcon size={14} className="shrink-0" />
            ) : (
              <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="tabular-nums">
                {repeatMode}×
              </span>
            )}
          </button>

          {/* Button 4: Masking (ظاهر / 30% / 70% / 100%) — Never truncated */}
          <button
            type="button"
            data-testid="quran-dock-mask"
            onClick={handleCycleMask}
            aria-pressed={isMaskingActive}
            aria-label={isArabic ? 'إخفاء للتسميع' : 'Mask verses'}
            className="h-12 px-2 rounded-2xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition"
            style={
              isMaskingActive
                ? {
                    backgroundColor: 'var(--qs-gold-soft)',
                    borderColor: 'var(--qs-gold)',
                    color: 'var(--qs-gold)',
                  }
                : {
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }
            }
          >
            {isMaskingActive ? (
              <EyeOff size={16} className="shrink-0" />
            ) : (
              <Eye size={16} className="shrink-0" />
            )}
            <span>
              {isMaskingActive ? `${fadeStage}%` : isArabic ? 'إخفاء' : 'Hide'}
            </span>
          </button>
        </div>
      </nav>

      {/* 4. ADVANCED INDEX & INSTANT VERSE SEARCH SHEET */}
      {indexOpen && (
        <div
          data-testid="quran-index-sheet"
          className="fixed inset-0 z-50 flex items-end justify-center quran-sheet-backdrop"
          onClick={() => setIndexOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl h-[92%] max-h-full rounded-t-3xl border-t flex flex-col overflow-hidden shadow-2xl"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-border)',
            }}
          >
            {/* Sheet Handle & Header */}
            <div className="shrink-0 px-4 pt-3 pb-2.5 border-b space-y-2.5" style={{ borderColor: 'var(--qs-border)' }}>
              <div className="w-10 h-1 rounded-full mx-auto opacity-30 bg-current" />
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-black">
                  {isArabic ? 'فهرس المصحف والبحث الفوري' : 'Quran Index & Instant Search'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIndexOpen(false)}
                  aria-label={isArabic ? 'إغلاق' : 'Close'}
                  className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Instant Diacritic-Insensitive Search Bar */}
              <div className="relative">
                <Search
                  size={17}
                  className={`absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                    isArabic ? 'right-3.5' : 'left-3.5'
                  }`}
                  style={{ color: 'var(--qs-ink-muted)' }}
                />
                <input
                  ref={searchInputRef}
                  data-testid="quran-search-input"
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'ابحث باسم السورة، رقمها، أو أي آية (مثل: ن والقلم)'
                      : 'Search Surah name, number, or any Arabic verse...'
                  }
                  className={`w-full h-12 rounded-2xl border text-xs sm:text-sm font-bold outline-none ${
                    isArabic ? 'pr-10 pl-12' : 'pl-10 pr-12'
                  }`}
                  style={{
                    backgroundColor: 'var(--qs-bg)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={isArabic ? 'مسح البحث' : 'Clear search'}
                    className={`absolute top-1/2 -translate-y-1/2 w-12 h-12 inline-flex items-center justify-center cursor-pointer ${
                      isArabic ? 'left-0' : 'right-0'
                    }`}
                    style={{ color: 'var(--qs-ink-muted)' }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* 3 Clean Tabs (hidden while actively searching) */}
              {!isSearching && (
                <div
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl"
                  style={{ backgroundColor: 'var(--qs-bg)' }}
                >
                  {(
                    [
                      { id: 'surahs', ar: 'السور (114)', en: 'Surahs (114)' },
                      { id: 'juz', ar: 'الأجزاء (30)', en: 'Juz (30)' },
                      { id: 'jump', ar: 'الانتقال لآية', en: 'Go to Ayah' },
                    ] as const
                  ).map((tab) => {
                    const active = indexTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        data-testid={`quran-index-tab-${tab.id}`}
                        onClick={() => setIndexTab(tab.id)}
                        className="h-12 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--qs-gold)',
                                color: '#0A101D',
                              }
                            : {
                                color: 'var(--qs-ink-muted)',
                              }
                        }
                      >
                        {isArabic ? tab.ar : tab.en}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sheet Body */}
            <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-2.5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
              {isSearching ? (
                <div className="space-y-4">
                  {/* Surah matches */}
                  {filteredSurahs.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black px-1" style={{ color: 'var(--qs-gold)' }}>
                        {isArabic
                          ? `السور المطابقة (${filteredSurahs.length})`
                          : `Matching Surahs (${filteredSurahs.length})`}
                      </p>
                      <div className="space-y-1">
                        {filteredSurahs.slice(0, 8).map((surah) => (
                          <button
                            key={surah.number}
                            type="button"
                            onClick={() => handleJumpTo(surah.number, 1)}
                            className="w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-start cursor-pointer"
                            style={{
                              backgroundColor: 'var(--qs-bg)',
                              borderColor: 'var(--qs-border)',
                            }}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-7 h-7 rounded-lg text-xs font-black inline-flex items-center justify-center shrink-0 tabular-nums"
                                style={{
                                  backgroundColor: 'var(--qs-gold-soft)',
                                  color: 'var(--qs-gold)',
                                }}
                              >
                                {surah.number}
                              </span>
                              <span className="text-sm font-black truncate">
                                {isArabic ? `سورة ${surah.nameAr}` : surah.nameEn}
                              </span>
                            </div>
                            <span
                              className="text-[11px] font-bold shrink-0 whitespace-nowrap"
                              style={{ color: 'var(--qs-ink-muted)' }}
                            >
                              {surah.revelationType === 'Meccan'
                                ? isArabic
                                  ? 'مكية'
                                  : 'Meccan'
                                : isArabic
                                  ? 'مدنية'
                                  : 'Medinan'}{' '}
                              · {isArabic ? formatArabicAyahCount(surah.ayahCount) : `${surah.ayahCount} v`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instant Offline Verse Matches */}
                  {searchQuery.trim().length >= 2 && !/^\d+$/.test(searchQuery.trim()) && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <p className="text-[11px] font-black" style={{ color: 'var(--qs-accent)' }}>
                          {isArabic
                            ? `نتائج الآيات (${verseHits.length})`
                            : `Matching Verses (${verseHits.length})`}
                        </p>
                        {searchingVerses && (
                          <Loader2
                            size={14}
                            className="animate-spin"
                            style={{ color: 'var(--qs-gold)' }}
                          />
                        )}
                      </div>

                      {!searchingVerses && verseHits.length === 0 ? (
                        <p
                          className="text-xs font-bold px-2 py-4 text-center"
                          style={{ color: 'var(--qs-ink-muted)' }}
                        >
                          {isArabic
                            ? 'لا توجد آية مطابقة لهذا البحث.'
                            : 'No matching verses found.'}
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {verseHits.map((hit) => (
                            <button
                              key={`${hit.surahNumber}:${hit.ayahNumber}`}
                              type="button"
                              data-testid={`quran-verse-hit-${hit.surahNumber}-${hit.ayahNumber}`}
                              onClick={() => handleJumpTo(hit.surahNumber, hit.ayahNumber)}
                              className="w-full p-3 rounded-xl border text-start space-y-1 cursor-pointer active:scale-[0.99] transition"
                              style={{
                                backgroundColor: 'var(--qs-bg)',
                                borderColor: 'var(--qs-border)',
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="text-[11px] font-black"
                                  style={{ color: 'var(--qs-gold)' }}
                                >
                                  {isArabic
                                    ? `سورة ${hit.surahNameAr} · آية ${hit.ayahNumber}`
                                    : `${hit.surahNameEn} · Ayah ${hit.ayahNumber}`}
                                </span>
                              </div>
                              <p
                                dir="rtl"
                                lang="ar"
                                className="font-serif text-base leading-loose line-clamp-2"
                                style={{
                                  fontFamily: "'Amiri Quran', 'Amiri', serif",
                                  color: 'var(--qs-ink)',
                                }}
                              >
                                {hit.textUthmani}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : indexTab === 'surahs' ? (
                /* TAB 1: 114 Surahs — Offline Filter Pill + Download/Pin Actions */
                <div className="space-y-2">
                  {/* Offline Only ("المُحمَّل فقط") Filter Pill + Active Download Progress */}
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <button
                      type="button"
                      data-testid="quran-offline-only-pill"
                      onClick={() => setOfflineOnlyFilter((v) => !v)}
                      className="h-12 px-4 rounded-full border text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition"
                      style={
                        offlineOnlyFilter
                          ? {
                              backgroundColor: 'var(--qs-accent)',
                              borderColor: 'var(--qs-accent)',
                              color: '#071318',
                            }
                          : {
                              backgroundColor: 'var(--qs-bg)',
                              borderColor: 'var(--qs-border)',
                              color: 'var(--qs-ink)',
                            }
                      }
                    >
                      <WifiOff size={14} />
                      <span>{isArabic ? 'المُحمَّل فقط' : 'Offline Only'}</span>
                    </button>
                    <span className="text-[11px] font-bold truncate" style={{ color: 'var(--qs-ink-muted)' }}>
                      {isArabic ? `${currentBitrate === 64 ? 'توفير النت' : 'صوت أنقى'} · ${sheikhShortName}` : `${currentBitrate === 64 ? 'Data Saver' : 'High Quality'} · ${sheikhShortName}`}
                    </span>
                  </div>

                  {activeDownload && (
                    <div
                      className="rounded-2xl border p-3 space-y-2"
                      style={{
                        backgroundColor: 'var(--qs-accent-soft)',
                        borderColor: 'var(--qs-accent)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-black">
                        <span className="truncate">
                          {isArabic ? activeDownload.labelAr : activeDownload.labelEn}
                        </span>
                        <span className="tabular-nums shrink-0" style={{ color: 'var(--qs-accent)' }}>
                          {isArabic
                            ? `آية ${activeDownload.completed} من ${activeDownload.total}`
                            : `Ayah ${activeDownload.completed} of ${activeDownload.total}`}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--qs-bg)' }}>
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${Math.round((activeDownload.completed / Math.max(1, activeDownload.total)) * 100)}%`,
                            backgroundColor: 'var(--qs-accent)',
                          }}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            activeDownload.paused
                              ? resumeSharedQuranDownload()
                              : pauseSharedQuranDownload()
                          }
                          className="flex-1 h-12 rounded-xl border text-xs font-black cursor-pointer"
                          style={{ backgroundColor: 'var(--qs-surface)', borderColor: 'var(--qs-border)' }}
                        >
                          {activeDownload.paused
                            ? isArabic
                              ? 'استئناف'
                              : 'Resume'
                            : isArabic
                              ? 'إيقاف مؤقت'
                              : 'Pause'}
                        </button>
                        <button
                          type="button"
                          onClick={() => cancelSharedQuranDownload()}
                          className="flex-1 h-12 rounded-xl border text-xs font-black cursor-pointer"
                          style={{
                            backgroundColor: 'var(--qs-surface)',
                            borderColor: 'rgba(239, 68, 68, 0.45)',
                            color: '#F87171',
                          }}
                        >
                          {isArabic ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}

                  {displayedSurahList.length === 0 ? (
                    <p
                      className="py-8 text-center text-xs font-bold"
                      style={{ color: 'var(--qs-ink-muted)' }}
                    >
                      {isArabic
                        ? 'لا توجد سور محمّلة لهذا القارئ بعد.'
                        : 'No downloaded Surahs for this reciter yet.'}
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {displayedSurahList.map((surah) => {
                        const isSelected = surah.number === selectedSurahNumber;
                        const isDownloaded = isSurahFullyDownloaded(
                          downloadIndex,
                          hifzState.reciterId,
                          currentBitrate,
                          surah.number
                        );
                        const isAnyDownloaded = isSurahDownloadedAnyBitrate(
                          downloadIndex,
                          hifzState.reciterId,
                          surah.number
                        );
                        const isPinned = (hifzState.pinnedSurahs || []).includes(surah.number);
                        const estMb = estimateAudioDownloadMb(surah.ayahCount, currentBitrate);

                        return (
                          <div
                            key={surah.number}
                            data-testid={`quran-surah-row-${surah.number}`}
                            className="tb-cv-row w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-1.5 transition"
                            style={
                              isSelected
                                ? {
                                    backgroundColor: 'var(--qs-gold-soft)',
                                    borderColor: 'var(--qs-gold)',
                                  }
                                : {
                                    backgroundColor: 'var(--qs-bg)',
                                    borderColor: isAnyDownloaded ? 'var(--qs-accent)' : 'var(--qs-border)',
                                  }
                            }
                          >
                            <button
                              type="button"
                              onClick={() => handleJumpTo(surah.number, 1)}
                              className="flex-1 min-w-0 min-h-[48px] flex items-center gap-2 text-start cursor-pointer"
                            >
                              <span
                                className="w-7 h-7 rounded-lg text-xs font-black inline-flex items-center justify-center shrink-0 tabular-nums"
                                style={{
                                  backgroundColor: isSelected
                                    ? 'var(--qs-gold)'
                                    : 'var(--qs-surface-alt)',
                                  color: isSelected ? '#0A101D' : 'var(--qs-gold)',
                                }}
                              >
                                {surah.number}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-black truncate">
                                    {isArabic ? `سورة ${surah.nameAr}` : surah.nameEn}
                                  </span>
                                  {isAnyDownloaded && (
                                    <CheckCircle2
                                      size={14}
                                      className="shrink-0"
                                      style={{ color: 'var(--qs-accent)' }}
                                    />
                                  )}
                                </div>
                                <p
                                  className="text-[11px] font-bold truncate"
                                  style={{ color: 'var(--qs-ink-muted)' }}
                                >
                                  {isArabic ? formatArabicAyahCount(surah.ayahCount) : `${surah.ayahCount} v`} · ~{estMb} {isArabic ? 'ميجابايت' : 'MB'}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleTogglePinSurah(surah.number)}
                                aria-label={isArabic ? 'تثبيت في مكتبتي' : 'Pin to My Library'}
                                className="w-12 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer"
                                style={{
                                  color: isPinned ? 'var(--qs-gold)' : 'var(--qs-ink-muted)',
                                }}
                              >
                                <Pin size={16} />
                              </button>

                              {isDownloaded ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteSurah(hifzState.reciterId, currentBitrate, surah.number)
                                  }
                                  aria-label={isArabic ? 'حذف التحميل' : 'Delete download'}
                                  className="w-12 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer"
                                  style={{ color: '#F87171' }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={Boolean(activeDownload)}
                                  onClick={() => handleDownloadSurah(surah.number)}
                                  aria-label={
                                    isArabic
                                      ? `تحميل سورة ${surah.nameAr}`
                                      : `Download ${surah.nameEn}`
                                  }
                                  className="w-12 h-12 rounded-xl inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
                                  style={{
                                    backgroundColor: 'var(--qs-accent-soft)',
                                    color: 'var(--qs-accent)',
                                  }}
                                >
                                  <Download size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : indexTab === 'juz' ? (
                /* TAB 2: 30 Juz — Jump or Download Entire Juz */
                <div className="space-y-1.5">
                  {JUZ_INDEX.map((j) => {
                    const juzAyahs = getJuzAyahRange(j.juz);
                    const estMb = estimateAudioDownloadMb(juzAyahs.length, currentBitrate);
                    const isJuzOffline = isJuzFullyDownloaded(
                      downloadIndex,
                      hifzState.reciterId,
                      currentBitrate,
                      j.juz
                    );

                    return (
                      <div
                        key={j.juz}
                        data-testid={`quran-juz-row-${j.juz}`}
                        className="w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--qs-bg)',
                          borderColor: isJuzOffline ? 'var(--qs-accent)' : 'var(--qs-border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleJumpTo(j.startSurah, j.startAyah)}
                          className="flex-1 min-w-0 min-h-[48px] flex items-center gap-2.5 text-start cursor-pointer"
                        >
                          <span
                            className="w-8 h-8 rounded-lg text-xs font-black inline-flex items-center justify-center shrink-0 tabular-nums"
                            style={{
                              backgroundColor: 'var(--qs-gold-soft)',
                              color: 'var(--qs-gold)',
                            }}
                          >
                            {j.juz}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-black truncate">
                                {isArabic ? `الجزء ${toArabicNumeral(j.juz)}` : `Juz ${j.juz}`}
                              </span>
                              {isJuzOffline && (
                                <CheckCircle2 size={14} style={{ color: 'var(--qs-accent)' }} />
                              )}
                            </div>
                            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--qs-ink-muted)' }}>
                              {isArabic
                                ? `سورة ${j.surahNameAr} · آية ${j.startAyah} · ~${estMb} ميجابايت`
                                : `${j.surahNameEn} · v.${j.startAyah} · ~${estMb} MB`}
                            </p>
                          </div>
                        </button>

                        {isJuzOffline ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteJuz(j.juz)}
                            aria-label={isArabic ? `حذف الجزء ${j.juz}` : `Delete Juz ${j.juz}`}
                            className="w-12 h-12 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
                            style={{ color: '#F87171' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={Boolean(activeDownload)}
                            onClick={() => handleDownloadJuz(j.juz)}
                            aria-label={isArabic ? `تحميل الجزء ${j.juz}` : `Download Juz ${j.juz}`}
                            className="w-12 h-12 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
                            style={{
                              backgroundColor: 'var(--qs-accent-soft)',
                              color: 'var(--qs-accent)',
                            }}
                          >
                            <Download size={16} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* TAB 3: Direct Surah + Ayah Jumper */
                <div className="p-2 space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quran-jump-surah"
                      className="text-xs font-black block"
                      style={{ color: 'var(--qs-ink-muted)' }}
                    >
                      {isArabic ? 'اختر السورة' : 'Select Surah'}
                    </label>
                    <select
                      id="quran-jump-surah"
                      value={jumpSurah}
                      onChange={(e) => {
                        const s = Number(e.target.value);
                        setJumpSurah(s);
                        setJumpAyah(1);
                      }}
                      className="w-full h-12 px-3 rounded-xl border text-sm font-bold"
                      style={{
                        backgroundColor: 'var(--qs-bg)',
                        borderColor: 'var(--qs-border)',
                        color: 'var(--qs-ink)',
                      }}
                    >
                      {SURAH_INDEX.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {isArabic ? `سورة ${s.nameAr}` : s.nameEn} ({s.ayahCount})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="quran-jump-ayah"
                      className="text-xs font-black block"
                      style={{ color: 'var(--qs-ink-muted)' }}
                    >
                      {isArabic
                        ? `رقم الآية (1 إلى ${maxJumpAyah})`
                        : `Ayah Number (1 to ${maxJumpAyah})`}
                    </label>
                    <input
                      id="quran-jump-ayah"
                      type="number"
                      min={1}
                      max={maxJumpAyah}
                      value={jumpAyah}
                      onChange={(e) => {
                        const val = Number.parseInt(e.target.value, 10);
                        setJumpAyah(
                          Number.isFinite(val) ? Math.max(1, Math.min(maxJumpAyah, val)) : 1
                        );
                      }}
                      className="w-full h-12 px-3 rounded-xl border text-base font-black tabular-nums"
                      style={{
                        backgroundColor: 'var(--qs-bg)',
                        borderColor: 'var(--qs-border)',
                        color: 'var(--qs-ink)',
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    data-testid="quran-jump-submit"
                    onClick={() => handleJumpTo(jumpSurah, jumpAyah)}
                    className="w-full h-12 rounded-2xl text-sm font-black cursor-pointer active:scale-95 transition"
                    style={{
                      backgroundColor: 'var(--qs-gold)',
                      color: '#0A101D',
                    }}
                  >
                    {isArabic
                      ? `الانتقال إلى ${jumpSurahMeta?.nameAr ?? ''} · آية ${jumpAyah}`
                      : `Go to ${jumpSurahMeta?.nameEn ?? ''} · Ayah ${jumpAyah}`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. CLEAN SETTINGS BOTTOM SHEET (All Secondary Controls Consolidated Here) */}
      {settingsOpen && (
        <div
          data-testid="quran-settings-sheet"
          className="fixed inset-0 z-50 flex items-end justify-center quran-sheet-backdrop"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90%] rounded-t-3xl border-t flex flex-col overflow-hidden shadow-2xl"
            style={{
              backgroundColor: 'var(--qs-surface)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          >
            <div
              className="shrink-0 px-4 pt-3 pb-2.5 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--qs-border)' }}
            >
              <h2 className="text-sm sm:text-base font-black">
                {isArabic ? 'إعدادات المصحف والتلاوة' : 'Mushaf & Recitation Settings'}
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--qs-surface-alt)',
                  borderColor: 'var(--qs-border)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] space-y-5">
              {/* Mobile Quick Access: Day/Night Display Toggle + My Quran Library */}
              <div className="sm:hidden space-y-2">
                <button
                  type="button"
                  data-testid="quran-sheet-theme-toggle"
                  onClick={handleHeaderThemeToggle}
                  className="w-full min-h-[48px] px-3.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-bold cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    {isDarkMushaf ? (
                      <Sun size={16} style={{ color: 'var(--qs-gold)' }} />
                    ) : (
                      <Moon size={16} style={{ color: 'var(--qs-gold)' }} />
                    )}
                    <span>
                      {isArabic
                        ? isDarkMushaf
                          ? 'التبديل لورق المدينة النهاري'
                          : 'التبديل للوضع الليلي الهادئ'
                        : isDarkMushaf
                          ? 'Switch to Daylight Parchment'
                          : 'Switch to Night Mode'}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    setLibraryTab('favorites');
                    setLibraryOpen(true);
                  }}
                  className="w-full min-h-[48px] px-3.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-bold cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--qs-gold-soft)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen size={16} style={{ color: 'var(--qs-gold)' }} />
                    <span>{isArabic ? 'مكتبتي القرآنية (المفضلة والتنزيلات)' : 'My Quran Library (Favorites & Offline)'}</span>
                  </span>
                  {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                </button>
              </div>

              {/* 0. Deterministic Hifz & Rules Tools (Zero AI, Zero Cloud) */}
              <div className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'أدوات التحفيظ والتجويد' : 'Memorization & Tajweed Tools'}
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="quran-toggle-muqri-btn"
                    onClick={() => {
                      const next = !muqriOpen;
                      muqriOpenRef.current = next;
                      setMuqriOpen(next);
                      if (!next) stopAllAudio(false);
                      setSettingsOpen(false);
                    }}
                    className="w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-start cursor-pointer transition"
                    style={
                      muqriOpen
                        ? {
                            backgroundColor: 'var(--qs-accent-soft)',
                            borderColor: 'var(--qs-accent)',
                            color: 'var(--qs-accent)',
                          }
                        : {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                            color: 'var(--qs-ink)',
                          }
                    }
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-black">
                        {isArabic ? 'وضع التحفيظ (المقرئ)' : 'Muqri Memorization Mode'}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--qs-ink-muted)' }}>
                        {isArabic
                          ? 'سماعان ← مهلة صمت للترديد ← تأكيد ثالث (+ ربط الآيات)'
                          : '2 listens → Silent gap → 3rd confirm (+ Auto-Chain)'}
                      </p>
                    </div>
                    <span className="text-xs font-black shrink-0">
                      {muqriOpen ? (isArabic ? 'مفعّل' : 'ON') : (isArabic ? 'إيقاف' : 'OFF')}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="quran-toggle-tajweed-btn"
                      aria-pressed={tajweedEnabled}
                      onClick={() => setTajweedEnabled((v) => !v)}
                      className="min-h-[52px] px-3 py-2 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                      style={
                        tajweedEnabled
                          ? {
                              backgroundColor: 'var(--qs-accent-soft)',
                              borderColor: 'var(--qs-accent)',
                              color: 'var(--qs-accent)',
                            }
                          : {
                              backgroundColor: 'var(--qs-bg)',
                              borderColor: 'var(--qs-border)',
                              color: 'var(--qs-ink)',
                            }
                      }
                    >
                      <Sparkles size={15} />
                      <span>{isArabic ? 'تلوين التجويد' : 'Tajweed Colors'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="quran-open-hifz-tracker-btn"
                      onClick={() => {
                        setSettingsOpen(false);
                        setHifzTrackerOpen(true);
                      }}
                      className="min-h-[52px] px-3 py-2 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                      style={{
                        backgroundColor: 'var(--qs-bg)',
                        borderColor: 'var(--qs-border)',
                        color: 'var(--qs-ink)',
                      }}
                    >
                      <Layers size={15} style={{ color: 'var(--qs-gold)' }} />
                      <span>{isArabic ? 'جدول الحفظ' : 'Hifz Tracker'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 1. Reciter Selector (Strictly 3 Live-Verified Reciters) */}
              <div className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'القارئ' : 'Reciter'}
                </p>
                <div className="space-y-1.5">
                  {QURAN_RECITERS.map((rec) => {
                    const active = hifzState.reciterId === rec.id;
                    const cardStyle = active
                      ? isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-accent-soft)',
                            borderColor: 'var(--qs-accent)',
                            color: 'var(--qs-ink)',
                          }
                        : {
                            backgroundColor: '#E6F4EF',
                            borderColor: '#047857',
                            color: '#064E3B',
                          }
                      : isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                            color: 'var(--qs-ink)',
                          }
                        : {
                            backgroundColor: '#FFFDF8',
                            borderColor: '#DDD4C4',
                            color: '#1E293B',
                          };
                    const subColor = active
                      ? isDarkMushaf
                        ? 'var(--qs-ink-muted)'
                        : '#065F46'
                      : isDarkMushaf
                        ? 'var(--qs-ink-muted)'
                        : '#475569';
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        data-testid={`quran-reciter-${rec.id}`}
                        onClick={() => handleSelectReciter(rec.id)}
                        className="w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-start cursor-pointer transition"
                        style={cardStyle}
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-black truncate" style={{ color: cardStyle.color }}>
                            {isArabic ? rec.nameAr : rec.nameEn}
                          </p>
                          <p className="text-[11px]" style={{ color: subColor }}>
                            {isArabic ? rec.styleAr : rec.styleEn}
                          </p>
                        </div>
                        {active && (
                          <Check
                            size={18}
                            className="shrink-0"
                            style={{ color: isDarkMushaf ? 'var(--qs-accent)' : '#064E3B' }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1.5. Audio Quality (64 kbps default data-saver vs 128 kbps high quality) */}
              <div className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'جودة الصوت والتحميل' : 'Audio & Download Quality'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {([64, 128] as const).map((rate) => {
                    const active = currentBitrate === rate;
                    const rateStyle = active
                      ? isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-accent-soft)',
                            borderColor: 'var(--qs-accent)',
                            color: 'var(--qs-accent)',
                          }
                        : {
                            backgroundColor: '#E6F4EF',
                            borderColor: '#047857',
                            color: '#064E3B',
                          }
                      : isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                            color: 'var(--qs-ink)',
                          }
                        : {
                            backgroundColor: '#FFFDF8',
                            borderColor: '#DDD4C4',
                            color: '#1E293B',
                          };
                    const rateSubColor = active
                      ? isDarkMushaf
                        ? 'var(--qs-ink-muted)'
                        : '#065F46'
                      : isDarkMushaf
                        ? 'var(--qs-ink-muted)'
                        : '#475569';
                    return (
                      <button
                        key={rate}
                        type="button"
                        data-testid={`quran-settings-bitrate-${rate}`}
                        onClick={() => handleSelectBitrate(rate)}
                        className="min-h-[52px] px-3 py-2 rounded-2xl border text-start cursor-pointer transition"
                        style={rateStyle}
                      >
                        <p className="text-xs font-black" style={{ color: rateStyle.color }}>
                          {rate === 64
                            ? isArabic
                              ? 'توفير النت'
                              : 'Data Saver'
                            : isArabic
                              ? 'صوت أنقى'
                              : 'High Quality'}
                        </p>
                        <p className="text-[11px]" style={{ color: rateSubColor }}>
                          {rate === 64
                            ? isArabic
                              ? 'حجم صغير · ~١٠ ميجا للجزء'
                              : 'Smaller size · ~10 MB/Juz'
                            : isArabic
                              ? 'حجم أكبر · ~٢٠ ميجا للجزء'
                              : 'Larger size · ~20 MB/Juz'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Uthmani Font Size Slider (A- / A+) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                    {isArabic ? 'حجم الخط العثماني' : 'Uthmani Font Size'}
                  </p>
                  <span
                    className="text-xs font-black tabular-nums"
                    style={{ color: 'var(--qs-ink-muted)' }}
                  >
                    {Math.round(currentFontScale * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateHifzState((prev) => ({
                        ...prev,
                        fontScale: clampFontScale((prev.fontScale || 1.0) - 0.1),
                      }))
                    }
                    className="w-12 h-12 rounded-xl border text-xs font-black shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--qs-bg)',
                      borderColor: 'var(--qs-border)',
                    }}
                  >
                    {isArabic ? 'أ-' : 'A-'}
                  </button>
                  <input
                    type="range"
                    min={1.0}
                    max={1.8}
                    step={0.05}
                    value={currentFontScale}
                    onChange={(e) =>
                      updateHifzState((prev) => ({
                        ...prev,
                        fontScale: clampFontScale(Number(e.target.value)),
                      }))
                    }
                    aria-label={isArabic ? 'تغيير حجم الخط' : 'Adjust font size'}
                    className="flex-1 accent-amber-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateHifzState((prev) => ({
                        ...prev,
                        fontScale: clampFontScale((prev.fontScale || 1.0) + 0.1),
                      }))
                    }
                    className="w-12 h-12 rounded-xl border text-sm font-black shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--qs-bg)',
                      borderColor: 'var(--qs-border)',
                    }}
                  >
                    {isArabic ? 'أ+' : 'A+'}
                  </button>
                </div>
              </div>

              {/* 3. Theme Toggle: Midnight Navy / Warm Parchment */}
              <div className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'مظهر المصحف' : 'Mushaf Theme'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateHifzState((prev) => ({ ...prev, mushafTheme: 'dark' }))
                    }
                    className="h-12 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    style={
                      isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-gold-soft)',
                            borderColor: 'var(--qs-gold)',
                            color: 'var(--qs-gold)',
                          }
                        : {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                          }
                    }
                  >
                    <Moon size={16} />
                    <span>{isArabic ? 'كحلي ليلي' : 'Midnight Navy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateHifzState((prev) => ({ ...prev, mushafTheme: 'light' }))
                    }
                    className="h-12 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    style={
                      !isDarkMushaf
                        ? {
                            backgroundColor: 'var(--qs-gold-soft)',
                            borderColor: 'var(--qs-gold)',
                            color: 'var(--qs-gold)',
                          }
                        : {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                          }
                    }
                  >
                    <Sun size={16} />
                    <span>{isArabic ? 'ورق مصحف دافئ' : 'Warm Parchment'}</span>
                  </button>
                </div>
              </div>

              {/* 4. Echo-Silence Gap (0s / 3s / 5s) & Ayah Chunk Size (1 / 3) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                    {isArabic ? 'سكتة الترديد' : 'Echo Silence'}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([0, 3, 5] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setPauseSeconds(sec)}
                        className="h-12 rounded-xl border text-xs font-black tabular-nums cursor-pointer"
                        style={
                          pauseSeconds === sec
                            ? {
                                backgroundColor: 'var(--qs-accent-soft)',
                                borderColor: 'var(--qs-accent)',
                                color: 'var(--qs-accent)',
                              }
                            : {
                                backgroundColor: 'var(--qs-bg)',
                                borderColor: 'var(--qs-border)',
                              }
                        }
                      >
                        {isArabic ? `${sec === 0 ? 'بدون' : `${sec} ث`}` : `${sec}s`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                    {isArabic ? 'مقطع الحفظ' : 'Ayah Chunk'}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([1, 3] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setChunkSize(sz)}
                        className="h-12 rounded-xl border text-xs font-black whitespace-nowrap cursor-pointer"
                        style={
                          chunkSize === sz
                            ? {
                                backgroundColor: 'var(--qs-accent-soft)',
                                borderColor: 'var(--qs-accent)',
                                color: 'var(--qs-accent)',
                              }
                            : {
                                backgroundColor: 'var(--qs-bg)',
                                borderColor: 'var(--qs-border)',
                              }
                        }
                      >
                        {sz === 1
                          ? isArabic
                            ? 'آية واحدة'
                            : '1 Ayah'
                          : isArabic
                            ? '٣ آيات'
                            : '3 Ayahs'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Study Overlays: Tafsir / Translation / Phonetics */}
              <div className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'المعاني والتفسير' : 'Tafsir & Translation'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        labelAr: 'التفسير',
                        labelEn: 'Tafsir',
                        active: showTafsir,
                        toggle: () => setShowTafsir((v) => !v),
                      },
                      {
                        labelAr: 'الترجمة',
                        labelEn: 'English',
                        active: showEnglish,
                        toggle: () => setShowEnglish((v) => !v),
                      },
                      {
                        labelAr: 'النطق',
                        labelEn: 'Phonetics',
                        active: showTranslit,
                        toggle: () => setShowTranslit((v) => !v),
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.labelEn}
                      type="button"
                      onClick={item.toggle}
                      className="h-12 rounded-2xl border text-xs font-black cursor-pointer transition"
                      style={
                        item.active
                          ? {
                              backgroundColor: 'var(--qs-accent-soft)',
                              borderColor: 'var(--qs-accent)',
                              color: 'var(--qs-accent)',
                            }
                          : {
                              backgroundColor: 'var(--qs-bg)',
                              borderColor: 'var(--qs-border)',
                            }
                      }
                    >
                      {isArabic ? item.labelAr : item.labelEn}
                    </button>
                  ))}
                </div>
              </div>
              {/* 6. Sources & Copyright Credits ("مصادر الصوت والحقوق") */}
              <button
                type="button"
                data-testid="quran-open-sources-btn"
                onClick={() => {
                  setSettingsOpen(false);
                  setLibraryTab('sources');
                  setLibraryOpen(true);
                }}
                className="w-full h-12 px-4 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-gold)',
                }}
              >
                <Info size={16} />
                <span>{isArabic ? 'مصادر الصوت والحقوق' : 'Audio Sources & Credits'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. EXPANDED NOW PLAYING & HIFZ SHEET */}
      <QuranNowPlayingSheet
        open={nowPlayingOpen}
        onClose={() => setNowPlayingOpen(false)}
        isArabic={isArabic}
        surahMeta={currentSurahMeta}
        ayahNumber={activeAyahNumber}
        reciterId={hifzState.reciterId}
        bitrate={currentBitrate}
        isPlaying={isPlaying}
        isPaused={isPaused}
        audioLoading={audioLoading}
        isOfflineSource={isOfflineSource}
        isSurahDownloaded={isCurrentSurahOffline}
        isDownloadingThisSurah={
          Boolean(activeDownload) &&
          activeDownload?.scope === 'surah' &&
          activeDownload?.targetId === selectedSurahNumber
        }
        repeatMode={repeatMode}
        currentRepeatNum={currentRepeatNum}
        playbackSpeed={playbackSpeed}
        sleepTimer={sleepTimer}
        sleepRemainingMin={sleepRemainingMin}
        onTogglePlayPause={handleDockPlayPause}
        onNextAyah={handleNextAyah}
        onPrevAyah={handlePrevAyah}
        onSelectRepeat={setRepeatMode}
        onSelectSpeed={setPlaybackSpeed}
        onSelectSleepTimer={handleSelectSleepTimer}
        onSelectBitrate={handleSelectBitrate}
        onDownloadSurah={() => handleDownloadSurah(selectedSurahNumber)}
        onDeleteSurah={() => handleDeleteSurah(hifzState.reciterId, currentBitrate, selectedSurahNumber)}
      />

      {/* 7. 3-TAB MY LIBRARY ("مكتبتي") DRAWER */}
      <QuranLibrarySheet
        open={libraryOpen}
        activeTab={libraryTab}
        onSelectTab={setLibraryTab}
        onClose={() => setLibraryOpen(false)}
        isArabic={isArabic}
        hifzState={hifzState}
        downloadIndex={downloadIndex}
        activeDownload={activeDownload}
        onOpenSurah={(s, a = 1, autoPlay = false) => handleJumpTo(s, a, autoPlay)}
        onTogglePinSurah={handleTogglePinSurah}
        onSelectReciter={handleSelectReciter}
        onSelectBitrate={handleSelectBitrate}
        onDownloadFullQuran={handleDownloadFullQuran}
        onDownloadJuz={handleDownloadJuz}
        onDeleteSurah={handleDeleteSurah}
        onDeleteJuz={handleDeleteJuz}
        onDeleteReciter={handleDeleteReciter}
        onPauseDownload={pauseSharedQuranDownload}
        onResumeDownload={resumeSharedQuranDownload}
        onCancelDownload={cancelSharedQuranDownload}
      />
      {/* 8. MUTASHABIHAT GUARDIAN SHEET */}
      <QuranMutashabihatSheet
        pairs={activeMutashabihat}
        isArabic={isArabic}
        onJumpToAyah={(s, a) => handleJumpTo(s, a, false)}
        onClose={() => setActiveMutashabihat(null)}
      />

      {/* 9. 3-BUCKET HIFZ REVISION TRACKER DRAWER */}
      <QuranHifzBucketsDrawer
        open={hifzTrackerOpen}
        isArabic={isArabic}
        buckets={hifzBuckets}
        currentSurahNumber={selectedSurahNumber}
        currentSurahNameAr={currentSurahMeta?.nameAr ?? String(selectedSurahNumber)}
        currentSurahNameEn={currentSurahMeta?.nameEn ?? `Surah ${selectedSurahNumber}`}
        currentPageNumber={activePage?.pageNumber ?? 1}
        currentStartAyah={activePage?.startAyah ?? 1}
        currentEndAyah={activePage?.endAyah ?? 1}
        onAddCurrentPage={handleAddCurrentPageToHifz}
        onPromoteToRabt={(id) => updateHifzBuckets((prev) => promoteNewToRabt(prev, id))}
        onPromoteToMurajaah={(id) => updateHifzBuckets((prev) => promoteRabtToMurajaah(prev, id))}
        onMarkReviewed={(bucket, id) =>
          updateHifzBuckets((prev) => markBucketEntryReviewed(prev, bucket, id))
        }
        onRemoveEntry={(bucket, id) =>
          updateHifzBuckets((prev) => removeBucketEntry(prev, bucket, id))
        }
        onJumpToAyah={(s, a) => handleJumpTo(s, a, false)}
        onClose={() => setHifzTrackerOpen(false)}
      />
    </div>
  );
}
