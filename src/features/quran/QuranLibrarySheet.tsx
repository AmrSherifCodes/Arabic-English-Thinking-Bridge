// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import {
  Bookmark,
  CheckCircle2,
  Download,
  HardDrive,
  Heart,
  Info,
  Pause,
  Pin,
  Play,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  JUZ_INDEX,
  QURAN_RECITERS,
  QuranAudioBitrate,
  QuranHifzStoreState,
  QuranReciterId,
  estimateAudioDownloadMb,
  formatBytesMb,
  getJuzAyahRange,
  getMostPlayedSurahs,
  getReciterShortName,
  getSurahMeta,
} from './hifzEngine';
import {
  ActiveDownloadProgress,
  QuranDownloadIndex,
  getTotalDownloadedBytes,
  isJuzFullyDownloaded,
  listDownloadedSurahs,
} from './quranDownloadManager';
import { FullQuranDownloadCard } from './FullQuranDownloadCard';

export type LibraryTab = 'favorites' | 'downloads' | 'sources';

interface QuranLibrarySheetProps {
  open: boolean;
  activeTab: LibraryTab;
  onSelectTab: (tab: LibraryTab) => void;
  onClose: () => void;
  isArabic: boolean;
  hifzState: QuranHifzStoreState;
  downloadIndex: QuranDownloadIndex;
  activeDownload: ActiveDownloadProgress | null;
  onOpenSurah: (surahNumber: number, ayahNumber?: number, autoPlay?: boolean) => void;
  onTogglePinSurah: (surahNumber: number) => void;
  onSelectReciter: (reciterId: QuranReciterId) => void;
  onSelectBitrate: (bitrate: QuranAudioBitrate) => void;
  onDownloadFullQuran: (reciterId: QuranReciterId, bitrate: QuranAudioBitrate) => void;
  onDownloadJuz: (juzNumber: number) => void;
  onDeleteSurah: (sheikhId: QuranReciterId, bitrate: QuranAudioBitrate, surahNumber: number) => void;
  onDeleteJuz: (juzNumber: number) => void;
  onDeleteReciter: (sheikhId: QuranReciterId) => Promise<void> | void;
  onPauseDownload: () => void;
  onResumeDownload: () => void;
  onCancelDownload: () => void;
}

export function QuranLibrarySheet({
  open,
  activeTab,
  onSelectTab,
  onClose,
  isArabic,
  hifzState,
  downloadIndex,
  activeDownload,
  onOpenSurah,
  onTogglePinSurah,
  onSelectReciter,
  onSelectBitrate,
  onDownloadFullQuran,
  onDownloadJuz,
  onDeleteSurah,
  onDeleteJuz,
  onDeleteReciter,
  onPauseDownload,
  onResumeDownload,
  onCancelDownload,
}: QuranLibrarySheetProps) {
  if (!open) return null;

  const pinnedSurahs = (hifzState.pinnedSurahs || [])
    .map((n) => getSurahMeta(n))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const mostPlayed = getMostPlayedSurahs(hifzState, 8);
  const bookmarksList = Object.values(hifzState.bookmarks || {}).sort((a, b) => b.savedAt - a.savedAt);
  const downloadedRecords = listDownloadedSurahs(downloadIndex);
  const totalBytes = getTotalDownloadedBytes(downloadIndex);
  const currentSheikhShort = getReciterShortName(hifzState.reciterId, isArabic);

  return (
    <div
      data-testid="quran-library-sheet"
      className="fixed inset-0 z-50 flex items-end justify-center quran-sheet-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-[92%] max-h-full rounded-t-3xl border-t flex flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
        }}
      >
        {/* Header & 3 Tabs */}
        <div
          className="shrink-0 px-4 pt-3 pb-2.5 border-b space-y-2.5"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <div className="w-10 h-1 rounded-full mx-auto opacity-30 bg-current" />
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-black">
              {isArabic ? 'مكتبتي القرآنية' : 'My Quran Library'}
            </h2>
            <button
              type="button"
              onClick={onClose}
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

          <div
            className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl"
            style={{ backgroundColor: 'var(--qs-bg)' }}
          >
            {(
              [
                { id: 'favorites', ar: 'المحفوظة والمفضلة', en: 'Memorized' },
                { id: 'downloads', ar: 'التحميلات', en: 'Downloads' },
                { id: 'sources', ar: 'المصادر', en: 'Sources' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`quran-library-tab-${tab.id}`}
                  onClick={() => onSelectTab(tab.id)}
                  className="h-11 px-1.5 rounded-xl text-[11px] sm:text-xs font-black whitespace-nowrap truncate cursor-pointer transition"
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
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] space-y-5">
          {/* TAB 1: Memorized & Frequent */}
          {activeTab === 'favorites' && (
            <>
              {/* Pinned / Memorized Surahs */}
              <section className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  <Pin size={14} />
                  <span>{isArabic ? 'السور المثبّتة والمحفوظة' : 'Pinned & Memorized Surahs'}</span>
                </div>
                {pinnedSurahs.length === 0 ? (
                  <p
                    className="rounded-2xl border p-3.5 text-xs font-bold text-center"
                    style={{
                      backgroundColor: 'var(--qs-bg)',
                      borderColor: 'var(--qs-border)',
                      color: 'var(--qs-ink-muted)',
                    }}
                  >
                    {isArabic
                      ? 'اضغط على أيقونة التثبيت بجانب أي سورة في الفهرس لإضافتها هنا.'
                      : 'Tap the pin icon next to any Surah in the index to save it here.'}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {pinnedSurahs.map((surah) => (
                      <div
                        key={surah.number}
                        className="rounded-2xl border px-3 py-2 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--qs-bg)',
                          borderColor: 'var(--qs-border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenSurah(surah.number, 1, false);
                          }}
                          className="flex-1 min-w-0 h-11 flex items-center gap-2.5 text-start cursor-pointer"
                        >
                          <span
                            className="w-8 h-8 rounded-lg text-xs font-black inline-flex items-center justify-center shrink-0 tabular-nums"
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
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenSurah(surah.number, 1, true);
                            }}
                            aria-label={isArabic ? 'تشغيل' : 'Play'}
                            className="w-11 h-11 rounded-xl inline-flex items-center justify-center cursor-pointer"
                            style={{
                              backgroundColor: 'var(--qs-accent-soft)',
                              color: 'var(--qs-accent)',
                            }}
                          >
                            <Play size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onTogglePinSurah(surah.number)}
                            aria-label={isArabic ? 'إزالة التثبيت' : 'Unpin'}
                            className="w-11 h-11 rounded-xl inline-flex items-center justify-center cursor-pointer"
                            style={{ color: 'var(--qs-gold)' }}
                          >
                            <Pin size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Most Played (Auto-tracked) */}
              <section className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-accent)' }}>
                  <Heart size={14} />
                  <span>{isArabic ? 'الأكثر استماعاً' : 'Most Played'}</span>
                </div>
                {mostPlayed.length === 0 ? (
                  <p
                    className="rounded-2xl border p-3.5 text-xs font-bold text-center"
                    style={{
                      backgroundColor: 'var(--qs-bg)',
                      borderColor: 'var(--qs-border)',
                      color: 'var(--qs-ink-muted)',
                    }}
                  >
                    {isArabic
                      ? 'ستظهر السور التي تستمع إليها بكثرة هنا تلقائياً.'
                      : 'Surahs you listen to most will appear here automatically.'}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {mostPlayed.map(({ surah, count }) => (
                      <button
                        key={surah.number}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSurah(surah.number, 1, true);
                        }}
                        className="w-full min-h-[48px] px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-start cursor-pointer"
                        style={{
                          backgroundColor: 'var(--qs-bg)',
                          borderColor: 'var(--qs-border)',
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-8 h-8 rounded-lg text-xs font-black inline-flex items-center justify-center shrink-0 tabular-nums"
                            style={{
                              backgroundColor: 'var(--qs-accent-soft)',
                              color: 'var(--qs-accent)',
                            }}
                          >
                            {surah.number}
                          </span>
                          <span className="text-sm font-black truncate">
                            {isArabic ? `سورة ${surah.nameAr}` : surah.nameEn}
                          </span>
                        </div>
                        <span
                          className="text-xs font-black tabular-nums shrink-0"
                          style={{ color: 'var(--qs-ink-muted)' }}
                        >
                          {count} {isArabic ? 'مرة' : 'plays'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Saved Ayah Bookmarks */}
              {bookmarksList.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                    <Bookmark size={14} />
                    <span>{isArabic ? 'الآيات المحفوظة' : 'Bookmarked Ayahs'}</span>
                  </div>
                  <div className="space-y-1.5">
                    {bookmarksList.slice(0, 12).map((bm) => (
                      <button
                        key={bm.key}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSurah(bm.surahNumber, bm.ayahNumber, false);
                        }}
                        className="w-full p-3 rounded-2xl border text-start space-y-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--qs-bg)',
                          borderColor: 'var(--qs-border)',
                        }}
                      >
                        <p className="text-[11px] font-black" style={{ color: 'var(--qs-gold)' }}>
                          {isArabic
                            ? `سورة ${bm.surahNameAr} · آية ${bm.ayahNumber}`
                            : `${bm.surahNameEn} · Ayah ${bm.ayahNumber}`}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--qs-ink-muted)' }}>
                          {bm.excerpt}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* TAB 2: Downloads */}
          {activeTab === 'downloads' && (
            <>
              {/* Whole-Quran Offline Download Card */}
              <FullQuranDownloadCard
                isArabic={isArabic}
                reciterId={hifzState.reciterId}
                bitrate={hifzState.audioBitrate || 64}
                downloadIndex={downloadIndex}
                activeDownload={activeDownload}
                variant="sanctuary"
                onSelectReciter={onSelectReciter}
                onSelectBitrate={onSelectBitrate}
                onStartFullDownload={onDownloadFullQuran}
                onPauseDownload={onPauseDownload}
                onResumeDownload={onResumeDownload}
                onCancelDownload={onCancelDownload}
                onDeleteReciter={onDeleteReciter}
              />

              {/* Storage Summary */}
              <div
                className="rounded-2xl border p-3.5 flex items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <HardDrive size={17} style={{ color: 'var(--qs-gold)' }} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-black m-0">
                      {isArabic ? 'إجمالي المساحة المستخدمة للقرآن' : 'Total Quran Offline Storage'}
                    </p>
                    <p className="text-[11px] truncate m-0" style={{ color: 'var(--qs-ink-muted)' }}>
                      {currentSheikhShort} · {isArabic ? (hifzState.audioBitrate === 128 ? 'جودة عالية' : 'حجم خفيف') : `${hifzState.audioBitrate} kbps`}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-black tabular-nums shrink-0" style={{ color: 'var(--qs-accent)' }}>
                  {formatBytesMb(totalBytes, isArabic)}
                </span>
              </div>

              {/* Active Download Progress Bar (for Surah / Juz downloads; Full Quran shows inside FullQuranDownloadCard) */}
              {activeDownload && activeDownload.scope !== 'full' && (
                <div
                  data-testid="quran-download-progress"
                  className="rounded-2xl border p-3.5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--qs-accent-soft)',
                    borderColor: 'var(--qs-accent)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black truncate">
                      {isArabic ? activeDownload.labelAr : activeDownload.labelEn}
                    </span>
                    <span className="text-xs font-black tabular-nums shrink-0" style={{ color: 'var(--qs-accent)' }}>
                      {isArabic
                        ? `آية ${activeDownload.completed} من ${activeDownload.total}`
                        : `Ayah ${activeDownload.completed} of ${activeDownload.total}`}
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--qs-bg)' }}>
                    <div
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${Math.round((activeDownload.completed / Math.max(1, activeDownload.total)) * 100)}%`,
                        backgroundColor: 'var(--qs-accent)',
                      }}
                    />
                  </div>
                  {activeDownload.error && (
                    <p className="text-[11px] font-bold text-red-400">{activeDownload.error}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={activeDownload.paused ? onResumeDownload : onPauseDownload}
                      className="flex-1 h-11 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--qs-surface)',
                        borderColor: 'var(--qs-border)',
                      }}
                    >
                      {activeDownload.paused ? <Play size={14} /> : <Pause size={14} />}
                      <span>
                        {activeDownload.paused
                          ? isArabic
                            ? 'استئناف'
                            : 'Resume'
                          : isArabic
                            ? 'إيقاف مؤقت'
                            : 'Pause'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onCancelDownload}
                      className="flex-1 h-11 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--qs-surface)',
                        borderColor: 'rgba(239, 68, 68, 0.45)',
                        color: '#F87171',
                      }}
                    >
                      <X size={14} />
                      <span>{isArabic ? 'إلغاء' : 'Cancel'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Downloaded Surahs */}
              <section className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic
                    ? `السور المُحمَّلة (${downloadedRecords.length})`
                    : `Downloaded Surahs (${downloadedRecords.length})`}
                </p>
                {downloadedRecords.length === 0 ? (
                  <p
                    className="rounded-2xl border p-3.5 text-xs font-bold text-center"
                    style={{
                      backgroundColor: 'var(--qs-bg)',
                      borderColor: 'var(--qs-border)',
                      color: 'var(--qs-ink-muted)',
                    }}
                  >
                    {isArabic
                      ? 'لا توجد سور محمّلة بعد. يمكنك تحميل أي سورة أو جزء كامل من القائمة أدناه.'
                      : 'No downloaded Surahs yet. Download any Surah or full Juz below.'}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {downloadedRecords.map((rec) => {
                      const meta = getSurahMeta(rec.surahNumber);
                      if (!meta) return null;
                      return (
                        <div
                          key={`${rec.sheikhId}:${rec.bitrate}:${rec.surahNumber}`}
                          className="rounded-2xl border px-3 py-2 flex items-center justify-between gap-2"
                          style={{
                            backgroundColor: 'var(--qs-bg)',
                            borderColor: 'var(--qs-border)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenSurah(rec.surahNumber, 1, true);
                            }}
                            className="flex-1 min-w-0 text-start cursor-pointer py-1"
                          >
                            <div className="flex items-center gap-1.5">
                              <CheckCircle2 size={14} style={{ color: 'var(--qs-accent)' }} />
                              <span className="text-sm font-black truncate">
                                {isArabic ? `سورة ${meta.nameAr}` : meta.nameEn}
                              </span>
                            </div>
                            <p className="text-[11px] font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
                              {getReciterShortName(rec.sheikhId, isArabic)} ·{' '}
                              {isArabic ? `${rec.bitrate} كيلوبت/ث` : `${rec.bitrate}k`} ·{' '}
                              {formatBytesMb(rec.totalBytes, isArabic)}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSurah(rec.sheikhId, rec.bitrate, rec.surahNumber)}
                            aria-label={isArabic ? 'حذف التحميل' : 'Delete download'}
                            className="w-12 h-12 rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer"
                            style={{
                              borderColor: 'rgba(239, 68, 68, 0.35)',
                              color: '#F87171',
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Download Entire Juz (1-30) */}
              <section className="space-y-2">
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'تحميل جزء كامل (آية بآية)' : 'Download Entire Juz (Ayah-by-Ayah)'}
                </p>
                <div className="space-y-1.5">
                  {JUZ_INDEX.map((j) => {
                    const juzAyahs = getJuzAyahRange(j.juz);
                    const estMb = estimateAudioDownloadMb(juzAyahs.length, hifzState.audioBitrate);
                    const isComplete = isJuzFullyDownloaded(
                      downloadIndex,
                      hifzState.reciterId,
                      hifzState.audioBitrate,
                      j.juz
                    );
                    const isBusy =
                      Boolean(activeDownload) &&
                      activeDownload?.scope === 'juz' &&
                      activeDownload?.targetId === j.juz;

                    return (
                      <div
                        key={j.juz}
                        className="rounded-2xl border px-3 py-2 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--qs-bg)',
                          borderColor: isComplete ? 'var(--qs-accent)' : 'var(--qs-border)',
                        }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {isComplete && (
                              <CheckCircle2 size={14} style={{ color: 'var(--qs-accent)' }} />
                            )}
                            <span className="text-sm font-black">
                              {isArabic ? `الجزء ${j.juz}` : `Juz ${j.juz}`}
                            </span>
                            <span className="text-[11px] font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
                              · {isArabic ? j.surahNameAr : j.surahNameEn}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--qs-ink-muted)' }}>
                            {juzAyahs.length} {isArabic ? 'آية' : 'ayahs'} · ~{estMb} {isArabic ? 'ميجابايت' : `MB (${hifzState.audioBitrate}k)`}
                          </p>
                        </div>

                        {isComplete ? (
                          <button
                            type="button"
                            onClick={() => onDeleteJuz(j.juz)}
                            aria-label={isArabic ? `حذف الجزء ${j.juz}` : `Delete Juz ${j.juz}`}
                            className="h-11 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
                            style={{
                              borderColor: 'rgba(239, 68, 68, 0.4)',
                              color: '#F87171',
                            }}
                          >
                            <Trash2 size={14} />
                            <span>{isArabic ? 'حذف' : 'Delete'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={Boolean(activeDownload)}
                            onClick={() => onDownloadJuz(j.juz)}
                            className="h-11 px-3 rounded-xl text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                            style={{
                              backgroundColor: isBusy ? 'var(--qs-gold)' : 'var(--qs-accent-soft)',
                              color: isBusy ? '#0A101D' : 'var(--qs-accent)',
                            }}
                          >
                            <Download size={14} />
                            <span>{isArabic ? 'تحميل' : 'Download'}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* TAB 3: Sources & Credits (مصادر الصوت والحقوق) */}
          {activeTab === 'sources' && (
            <div data-testid="quran-sources-panel" className="space-y-4">
              <div
                className="rounded-2xl border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-gold)',
                }}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} style={{ color: 'var(--qs-gold)' }} />
                  <h3 className="text-sm font-black">
                    {isArabic ? 'مصادر الصوت والحقوق' : 'Audio Sources & Copyright Credits'}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--qs-ink-muted)' }}>
                  {isArabic
                    ? 'تطبيق Thinking Bridge مجاني 100% ولا يضمّن أي ملفات صوتية (MP3) داخل حزمة التطبيق. جميع التلاوات تُبث مباشرة عند الطلب أو تُخزَّن محلياً على جهازك فقط للاستخدام الشخصي والتعليمي غير التجاري.'
                    : 'Thinking Bridge is 100% free and bundles zero MP3 audio files inside the APK. All recitations are streamed on-demand or cached locally on your personal device strictly for personal, non-commercial educational and devotional use.'}
                </p>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                }}
              >
                <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  <Info size={14} />
                  <span>{isArabic ? 'خوادم التلاوة المعتمدة' : 'Audio Hosting Providers'}</span>
                </div>
                <ul className="space-y-2 text-xs" style={{ color: 'var(--qs-ink-muted)' }}>
                  <li>
                    <strong style={{ color: 'var(--qs-ink)' }}>AlQuran Cloud / Islamic Network</strong>{' '}
                    (<code className="text-[11px]">cdn.islamic.network</code>) —{' '}
                    {isArabic
                      ? 'المصدر الرئيسي للبث والتخزين المؤقت بجودتي 64 و128 kbps.'
                      : 'Primary Ayah-by-Ayah streaming & caching mirror (64 & 128 kbps).'}
                  </li>
                  <li>
                    <strong style={{ color: 'var(--qs-ink)' }}>EveryAyah</strong>{' '}
                    (<code className="text-[11px]">everyayah.com</code>) —{' '}
                    {isArabic
                      ? 'المصدر الاحتياطي التلقائي لضمان استمرارية التلاوة.'
                      : 'Automatic fallback mirror ensuring uninterrupted recitation.'}
                  </li>
                </ul>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                }}
              >
                <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  <Info size={14} />
                  <span>{isArabic ? 'مصادر النص والتفسير والترجمة' : 'Quran Text, Tafsir & Translation Credits'}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--qs-ink-muted)' }}>
                  <strong style={{ color: 'var(--qs-ink)' }}>Source: QuranEnc.com</strong> —{' '}
                  {isArabic
                    ? 'التفسير الميسر (ar.muyassar) وترجمة معاني القرآن Saheeh International (en.sahih). يُعرض النص القرآني الكريم كما هو دون أي تغيير أو تعديل.'
                    : 'Tafsir al-Muyassar (ar.muyassar) and Saheeh International (en.sahih). The Quran text is displayed unchanged.'}
                </p>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                }}
              >
                <p className="text-xs font-black" style={{ color: 'var(--qs-gold)' }}>
                  {isArabic ? 'القراء وحقوق التلاوة' : 'Reciters & Estates'}
                </p>
                <ul className="space-y-2 text-xs" style={{ color: 'var(--qs-ink-muted)' }}>
                  {QURAN_RECITERS.map((rec) => (
                    <li key={rec.id}>
                      <strong style={{ color: 'var(--qs-ink)' }}>
                        {isArabic ? rec.nameAr : rec.nameEn}
                      </strong>{' '}
                      — {isArabic ? 'جميع حقوق التسجيل محفوظة للقارئ وورثته / الجهات المالكة للتسجيل.' : 'All recording rights belong to the reciter, estate, and respective rights holders.'}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
