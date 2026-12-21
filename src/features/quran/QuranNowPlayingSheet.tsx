// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import {
  CheckCircle2,
  Download,
  Gauge,
  Infinity as InfinityIcon,
  Loader2,
  Moon,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  QuranAudioBitrate,
  QuranReciterId,
  QuranRepeatMode,
  SleepTimerOption,
  SurahMeta,
  estimateAudioDownloadMb,
  getReciterShortName,
} from './hifzEngine';

interface QuranNowPlayingSheetProps {
  open: boolean;
  onClose: () => void;
  isArabic: boolean;
  surahMeta?: SurahMeta;
  ayahNumber: number;
  reciterId: QuranReciterId;
  bitrate: QuranAudioBitrate;
  isPlaying: boolean;
  isPaused: boolean;
  audioLoading: boolean;
  isOfflineSource: boolean;
  isSurahDownloaded: boolean;
  isDownloadingThisSurah: boolean;
  repeatMode: QuranRepeatMode;
  currentRepeatNum: number;
  playbackSpeed: 0.75 | 1.0 | 1.25;
  sleepTimer: SleepTimerOption;
  sleepRemainingMin: number | null;
  onTogglePlayPause: () => void;
  onNextAyah: () => void;
  onPrevAyah: () => void;
  onSelectRepeat: (mode: QuranRepeatMode) => void;
  onSelectSpeed: (speed: 0.75 | 1.0 | 1.25) => void;
  onSelectSleepTimer: (opt: SleepTimerOption) => void;
  onSelectBitrate: (rate: QuranAudioBitrate) => void;
  onDownloadSurah: () => void;
  onDeleteSurah: () => void;
}

export function QuranNowPlayingSheet({
  open,
  onClose,
  isArabic,
  surahMeta,
  ayahNumber,
  reciterId,
  bitrate,
  isPlaying,
  isPaused,
  audioLoading,
  isOfflineSource,
  isSurahDownloaded,
  isDownloadingThisSurah,
  repeatMode,
  currentRepeatNum,
  playbackSpeed,
  sleepTimer,
  sleepRemainingMin,
  onTogglePlayPause,
  onNextAyah,
  onPrevAyah,
  onSelectRepeat,
  onSelectSpeed,
  onSelectSleepTimer,
  onSelectBitrate,
  onDownloadSurah,
  onDeleteSurah,
}: QuranNowPlayingSheetProps) {
  if (!open) return null;

  const isActivelyPlaying = isPlaying && !isPaused;
  const sheikhShort = getReciterShortName(reciterId, isArabic);
  const estMb = surahMeta ? estimateAudioDownloadMb(surahMeta.ayahCount, bitrate) : 0;

  return (
    <div
      data-testid="quran-now-playing-sheet"
      className="fixed inset-0 z-50 flex items-end justify-center quran-sheet-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92%] rounded-t-3xl border-t flex flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
        }}
      >
        {/* Header */}
        <div
          className="shrink-0 px-4 pt-3 pb-2.5 border-b flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black shrink-0"
              style={
                isOfflineSource || isSurahDownloaded
                  ? {
                      backgroundColor: 'var(--qs-accent-soft)',
                      color: 'var(--qs-accent)',
                    }
                  : {
                      backgroundColor: 'var(--qs-gold-soft)',
                      color: 'var(--qs-gold)',
                    }
              }
            >
              {isOfflineSource || isSurahDownloaded ? (
                <>
                  <WifiOff size={12} />
                  <span>{isArabic ? 'بدون إنترنت' : 'Offline'}</span>
                </>
              ) : (
                <>
                  <Wifi size={12} />
                  <span>{isArabic ? `بث ${bitrate === 64 ? 'توفير البيانات' : 'جودة عالية'}` : `Stream ${bitrate}k`}</span>
                </>
              )}
            </span>
            <h2 className="text-sm sm:text-base font-black truncate">
              {isArabic ? 'المشغّل الصوتي والحفظ' : 'Now Playing & Hifz'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="w-12 h-12 rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--qs-surface-alt)',
              borderColor: 'var(--qs-border)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] space-y-5">
          {/* Now Playing Hero Card */}
          <div
            className="rounded-2xl border p-4 text-center space-y-1.5"
            style={{
              backgroundColor: 'var(--qs-bg)',
              borderColor: 'var(--qs-border)',
            }}
          >
            <p className="text-lg sm:text-xl font-black" style={{ color: 'var(--qs-ink)' }}>
              {surahMeta
                ? isArabic
                  ? `سورة ${surahMeta.nameAr}`
                  : `Surah ${surahMeta.nameEn}`
                : isArabic
                  ? 'القرآن الكريم'
                  : 'Holy Quran'}
            </p>
            <p className="text-xs sm:text-sm font-bold" style={{ color: 'var(--qs-gold)' }}>
              {sheikhShort}
            </p>
            <p className="text-xs font-bold tabular-nums" style={{ color: 'var(--qs-ink-muted)' }}>
              {surahMeta
                ? isArabic
                  ? `آية ${ayahNumber} من ${surahMeta.ayahCount}`
                  : `Ayah ${ayahNumber} of ${surahMeta.ayahCount}`
                : `Ayah ${ayahNumber}`}
              {repeatMode !== 1 && (
                <span>
                  {' · '}
                  {repeatMode === 'infinite'
                    ? isArabic
                      ? `تكرار لا نهائي (${currentRepeatNum})`
                      : `Loop ∞ (#${currentRepeatNum})`
                    : isArabic
                      ? `تكرار ${currentRepeatNum}/${repeatMode}`
                      : `Repeat ${currentRepeatNum}/${repeatMode}`}
                </span>
              )}
            </p>

            {/* Transport Controls (48px+ touch targets) */}
            <div className="pt-3 flex items-center justify-center gap-4">
              <button
                type="button"
                data-testid="quran-np-prev"
                onClick={onPrevAyah}
                aria-label={isArabic ? 'الآية السابقة' : 'Previous Ayah'}
                className="w-12 h-12 rounded-2xl border inline-flex items-center justify-center cursor-pointer active:scale-95 transition"
                style={{
                  backgroundColor: 'var(--qs-surface)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                {isArabic ? <SkipForward size={20} /> : <SkipBack size={20} />}
              </button>

              <button
                type="button"
                data-testid="quran-np-play"
                onClick={onTogglePlayPause}
                aria-label={isActivelyPlaying ? (isArabic ? 'إيقاف مؤقت' : 'Pause') : (isArabic ? 'تشغيل' : 'Play')}
                className="w-16 h-16 rounded-full inline-flex items-center justify-center cursor-pointer active:scale-95 transition shadow-lg"
                style={{
                  backgroundColor: isActivelyPlaying ? 'var(--qs-accent)' : 'var(--qs-gold)',
                  color: '#0A101D',
                }}
              >
                {audioLoading ? (
                  <Loader2 size={26} className="animate-spin" />
                ) : isActivelyPlaying ? (
                  <Pause size={26} />
                ) : (
                  <Play size={26} />
                )}
              </button>

              <button
                type="button"
                data-testid="quran-np-next"
                onClick={onNextAyah}
                aria-label={isArabic ? 'الآية التالية' : 'Next Ayah'}
                className="w-12 h-12 rounded-2xl border inline-flex items-center justify-center cursor-pointer active:scale-95 transition"
                style={{
                  backgroundColor: 'var(--qs-surface)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink)',
                }}
              >
                {isArabic ? <SkipBack size={20} /> : <SkipForward size={20} />}
              </button>
            </div>
          </div>

          {/* 1. Ayah Repeat Loop: 1× / 3× / 5× / ∞ */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
              <Repeat size={15} />
              <span>{isArabic ? 'تكرار الآية' : 'Ayah Repeat Loop'}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {([1, 3, 5, 'infinite'] as const).map((mode) => {
                const active = repeatMode === mode;
                return (
                  <button
                    key={String(mode)}
                    type="button"
                    data-testid={`quran-np-repeat-${mode}`}
                    onClick={() => onSelectRepeat(mode)}
                    className="h-12 rounded-2xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition"
                    style={
                      active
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
                    {mode === 'infinite' ? <InfinityIcon size={18} /> : <span>{mode}×</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Playback Speed: 0.75× / 1.0× / 1.25× */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
              <Gauge size={15} />
              <span>{isArabic ? 'سرعة التلاوة' : 'Playback Speed'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([0.75, 1.0, 1.25] as const).map((spd) => {
                const active = playbackSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    data-testid={`quran-np-speed-${spd}`}
                    onClick={() => onSelectSpeed(spd)}
                    className="h-12 rounded-2xl border text-xs sm:text-sm font-black tabular-nums cursor-pointer active:scale-95 transition"
                    style={
                      active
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
                    {isArabic
                      ? `${spd === 1.0 ? '١' : spd.toFixed(2).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace('.', '٫')}×`
                      : `${spd.toFixed(spd === 1.0 ? 1 : 2)}×`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Sleep Timer: Off / 15 / 30 / 60 min / End of Surah */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                <Moon size={15} />
                <span>{isArabic ? 'مؤقت النوم' : 'Sleep Timer'}</span>
              </div>
              {sleepTimer !== 'off' && (
                <span className="text-[11px] font-black" style={{ color: 'var(--qs-accent)' }}>
                  {sleepTimer === 'end_of_surah'
                    ? isArabic
                      ? 'يتوقف عند نهاية السورة'
                      : 'Stops at end of Surah'
                    : sleepRemainingMin !== null
                      ? isArabic
                        ? `متبقي ~${sleepRemainingMin} د`
                        : `~${sleepRemainingMin}m left`
                      : `${sleepTimer}m`}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(
                [
                  { id: 'off', ar: 'إيقاف', en: 'Off' },
                  { id: 15, ar: '15 د', en: '15 min' },
                  { id: 30, ar: '30 د', en: '30 min' },
                  { id: 60, ar: '60 د', en: '60 min' },
                  { id: 'end_of_surah', ar: 'نهاية السورة', en: 'End of Surah' },
                ] as const
              ).map((opt) => {
                const active = sleepTimer === opt.id;
                return (
                  <button
                    key={String(opt.id)}
                    type="button"
                    data-testid={`quran-np-sleep-${opt.id}`}
                    onClick={() => onSelectSleepTimer(opt.id)}
                    className="h-12 px-2 rounded-2xl border text-xs font-black whitespace-nowrap cursor-pointer active:scale-95 transition"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--qs-gold-soft)',
                            borderColor: 'var(--qs-gold)',
                            color: 'var(--qs-gold)',
                          }
                        : {
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                            color: 'var(--qs-ink)',
                          }
                    }
                  >
                    {isArabic ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Quality & Offline Download for Current Surah */}
          <div
            className="rounded-2xl border p-3.5 space-y-3"
            style={{
              backgroundColor: 'var(--qs-bg)',
              borderColor: 'var(--qs-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                {isArabic ? 'جودة الصوت والتخزين' : 'Audio Quality & Offline'}
              </span>
              <div className="inline-flex rounded-xl border p-0.5" style={{ borderColor: 'var(--qs-border)' }}>
                {([64, 128] as const).map((rate) => {
                  const active = bitrate === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => onSelectBitrate(rate)}
                      className="min-h-[48px] px-3 rounded-lg text-[11px] font-black cursor-pointer transition"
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
                      {isArabic ? (rate === 64 ? '٦٤ كيلوبت/ث' : '١٢٨ كيلوبت/ث') : `${rate} kbps`}
                    </button>
                  );
                })}
              </div>
            </div>

            {surahMeta && (
              <div className="flex items-center justify-between gap-2">
                {isSurahDownloaded ? (
                  <>
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-black"
                      style={{ color: 'var(--qs-accent)' }}
                    >
                      <CheckCircle2 size={16} />
                      <span>
                        {isArabic
                          ? `سورة ${surahMeta.nameAr} متاحة بدون إنترنت`
                          : `${surahMeta.nameEn} ready offline`}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={onDeleteSurah}
                      className="h-12 px-3.5 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        borderColor: 'rgba(239, 68, 68, 0.45)',
                        color: '#F87171',
                      }}
                    >
                      <Trash2 size={15} />
                      <span>{isArabic ? 'حذف' : 'Delete'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={isDownloadingThisSurah}
                    onClick={onDownloadSurah}
                    className="w-full h-12 px-4 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99] transition"
                    style={{
                      backgroundColor: 'var(--qs-accent)',
                      color: '#071318',
                    }}
                  >
                    {isDownloadingThisSurah ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    <span>
                      {isDownloadingThisSurah
                        ? isArabic
                          ? 'جاري تحميل السورة…'
                          : 'Downloading Surah…'
                        : isArabic
                          ? `تحميل سورة ${surahMeta.nameAr} للاستماع بدون نت (~${estMb} ميجابايت)`
                          : `Download ${surahMeta.nameEn} for Offline (~${estMb} MB)`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
