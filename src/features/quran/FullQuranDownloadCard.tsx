// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Pause,
  Play,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  QURAN_RECITERS,
  QuranAudioBitrate,
  QuranReciterId,
  estimateAudioDownloadMb,
  formatBytesMb,
  getReciterShortName,
} from './hifzEngine';
import {
  ActiveDownloadProgress,
  QuranDownloadIndex,
  TOTAL_QURAN_AYAHS,
  TOTAL_QURAN_SURAHS,
  getReciterDownloadSummary,
} from './quranDownloadManager';

interface FullQuranDownloadCardProps {
  isArabic: boolean;
  reciterId: QuranReciterId;
  bitrate: QuranAudioBitrate;
  downloadIndex: QuranDownloadIndex;
  activeDownload: ActiveDownloadProgress | null;
  variant?: 'sanctuary' | 'settings';
  onSelectReciter: (reciterId: QuranReciterId) => void;
  onSelectBitrate: (bitrate: QuranAudioBitrate) => void;
  onStartFullDownload: (reciterId: QuranReciterId, bitrate: QuranAudioBitrate) => void;
  onPauseDownload: () => void;
  onResumeDownload: () => void;
  onCancelDownload: () => void;
  onDeleteReciter: (reciterId: QuranReciterId) => Promise<void> | void;
}

export function FullQuranDownloadCard({
  isArabic,
  reciterId,
  bitrate,
  downloadIndex,
  activeDownload,
  variant = 'sanctuary',
  onSelectReciter,
  onSelectBitrate,
  onStartFullDownload,
  onPauseDownload,
  onResumeDownload,
  onCancelDownload,
  onDeleteReciter,
}: FullQuranDownloadCardProps) {
  const [deleting, setDeleting] = useState(false);

  const isSanctuary = variant === 'sanctuary';
  const cBg = isSanctuary ? 'var(--qs-bg)' : 'var(--surface-2)';
  const cSurface = isSanctuary ? 'var(--qs-surface)' : 'var(--surface)';
  const cBorder = isSanctuary ? 'var(--qs-border)' : 'var(--border)';
  const cInk = isSanctuary ? 'var(--qs-ink)' : 'var(--ink)';
  const cMuted = isSanctuary ? 'var(--qs-ink-muted)' : 'var(--ink-muted)';
  const cAccent = isSanctuary ? 'var(--qs-accent)' : 'var(--accent)';
  const cAccentSoft = isSanctuary ? 'var(--qs-accent-soft)' : 'var(--accent-soft)';
  const cGold = isSanctuary ? 'var(--qs-gold)' : 'var(--gold, var(--accent))';
  const cGoldSoft = isSanctuary ? 'var(--qs-gold-soft)' : 'var(--accent-soft)';

  const summary = getReciterDownloadSummary(downloadIndex, reciterId);
  const estFullMb = Math.round(estimateAudioDownloadMb(TOTAL_QURAN_AYAHS, bitrate));
  const est64Mb = Math.round(estimateAudioDownloadMb(TOTAL_QURAN_AYAHS, 64));
  const est128Mb = Math.round(estimateAudioDownloadMb(TOTAL_QURAN_AYAHS, 128));
  const reciterShort = getReciterShortName(reciterId, isArabic);

  const isFullActive = activeDownload?.scope === 'full';
  const isThisReciterFullActive = isFullActive && activeDownload?.sheikhId === reciterId;
  const isAnyDownloadActive = Boolean(activeDownload);

  const pendingQueue = !activeDownload ? downloadIndex.fullQueue ?? null : null;
  const hasResumableQueue =
    Boolean(pendingQueue) &&
    !getReciterDownloadSummary(downloadIndex, pendingQueue!.sheikhId, pendingQueue!.bitrate).isComplete;

  const pct = isFullActive && activeDownload
    ? Math.min(100, Math.round((activeDownload.completed / Math.max(1, activeDownload.total)) * 100))
    : Math.min(100, Math.round((summary.downloadedSurahs / TOTAL_QURAN_SURAHS) * 100));

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await onDeleteReciter(reciterId);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      data-testid="full-quran-download-card"
      className="rounded-2xl border p-4 space-y-3.5"
      style={{
        backgroundColor: cBg,
        borderColor: summary.isComplete ? cAccent : cBorder,
        color: cInk,
      }}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-black leading-snug m-0" style={{ color: cInk }}>
            {isArabic ? 'تحميل المصحف كاملاً بصوت القارئ' : 'Download Full Quran Audio'}
          </h3>
          <p className="text-xs font-medium mt-0.5 m-0" style={{ color: cMuted }}>
            {isArabic
              ? 'استمع للمصحف كاملاً بدون إنترنت حتى في وضع الطيران'
              : 'Listen to all 114 surahs offline — even in Airplane Mode'}
          </p>
        </div>

        {summary.isComplete ? (
          <span
            data-testid="full-quran-ready-badge"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black shrink-0"
            style={{ backgroundColor: cAccentSoft, color: cAccent }}
          >
            <WifiOff size={13} />
            <span>{isArabic ? 'المصحف جاهز بدون نت' : 'Full Quran Offline'}</span>
          </span>
        ) : summary.downloadedSurahs > 0 ? (
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black tabular-nums shrink-0"
            style={{ backgroundColor: cGoldSoft, color: cGold }}
          >
            <CheckCircle2 size={13} />
            <span>
              {isArabic
                ? `${summary.downloadedSurahs}/${TOTAL_QURAN_SURAHS} سورة`
                : `${summary.downloadedSurahs}/${TOTAL_QURAN_SURAHS} surahs`}
            </span>
          </span>
        ) : null}
      </div>

      {/* Reciter Picker */}
      <div className="space-y-1.5">
        <span className="text-xs font-black block" style={{ color: cMuted }}>
          {isArabic ? 'اختر القارئ' : 'Choose Reciter'}
        </span>
        <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={isArabic ? 'اختر القارئ' : 'Choose Reciter'}>
          {QURAN_RECITERS.map((rec) => {
            const selected = rec.id === reciterId;
            const recSum = getReciterDownloadSummary(downloadIndex, rec.id);
            return (
              <button
                key={rec.id}
                type="button"
                role="radio"
                aria-checked={selected}
                data-testid={`full-quran-reciter-${rec.id}`}
                onClick={() => onSelectReciter(rec.id)}
                className="min-h-[48px] w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-start cursor-pointer transition active:scale-[0.99]"
                style={
                  selected
                    ? { backgroundColor: cAccentSoft, borderColor: cAccent, color: cInk }
                    : { backgroundColor: cSurface, borderColor: cBorder, color: cInk }
                }
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black truncate">
                    {isArabic ? rec.nameAr : rec.nameEn}
                  </div>
                  <div className="text-[11px] font-medium truncate" style={{ color: cMuted }}>
                    {isArabic ? rec.styleAr : rec.styleEn}
                  </div>
                </div>
                <div className="shrink-0 text-end">
                  {recSum.isComplete ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black" style={{ color: cAccent }}>
                      <CheckCircle2 size={13} />
                      <span>{isArabic ? 'كامل' : 'Full'}</span>
                    </span>
                  ) : recSum.downloadedSurahs > 0 ? (
                    <span className="text-[11px] font-black tabular-nums" style={{ color: cGold }}>
                      {recSum.downloadedSurahs}/114
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold" style={{ color: cMuted }}>
                      {isArabic ? 'بث مباشر' : 'Stream'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quality Selector (Data Saver vs High Quality) */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            {
              rate: 64 as const,
              titleAr: 'حجم خفيف',
              subAr: `~${est64Mb} ميجابايت`,
              titleEn: 'Data Saver',
              subEn: `~${est64Mb} MB`,
            },
            {
              rate: 128 as const,
              titleAr: 'جودة عالية',
              subAr: `~${est128Mb} ميجابايت`,
              titleEn: 'High Quality',
              subEn: `~${est128Mb} MB`,
            },
          ] as const
        ).map((opt) => {
          const active = bitrate === opt.rate;
          return (
            <button
              key={opt.rate}
              type="button"
              disabled={isFullActive}
              data-testid={`full-quran-bitrate-${opt.rate}`}
              onClick={() => onSelectBitrate(opt.rate)}
              className="min-h-[48px] px-3 py-2 rounded-xl border text-center cursor-pointer transition disabled:opacity-50"
              style={
                active
                  ? { backgroundColor: cGoldSoft, borderColor: cGold, color: cInk }
                  : { backgroundColor: cSurface, borderColor: cBorder, color: cMuted }
              }
            >
              <div className="text-xs font-black">{isArabic ? opt.titleAr : opt.titleEn}</div>
              <div className="text-[11px] font-bold tabular-nums opacity-85">
                {isArabic ? opt.subAr : opt.subEn}
              </div>
            </button>
          );
        })}
      </div>

      {/* Wi-Fi Heads-Up */}
      {!summary.isComplete && (
        <div
          className="rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-2"
          style={{ backgroundColor: cSurface, color: cMuted }}
        >
          <Wifi size={15} className="shrink-0" style={{ color: cGold }} />
          <span>
            {isArabic
              ? `الحجم التقريبي للمصحف كاملاً: ~${estFullMb} ميجابايت — يُفضَّل الاتصال بشبكة واي فاي.`
              : `Estimated size: ~${estFullMb} MB — Wi-Fi is recommended for the full download.`}
          </span>
        </div>
      )}

      {/* Resumable Interrupted Download Banner */}
      {hasResumableQueue && pendingQueue && (
        <div
          data-testid="full-quran-resume-banner"
          className="rounded-xl border p-3 space-y-2.5"
          style={{ backgroundColor: cAccentSoft, borderColor: cAccent }}
        >
          <p className="text-xs font-black m-0" style={{ color: cInk }}>
            {isArabic
              ? `لديك تحميل غير مكتمل للمصحف بصوت ${getReciterShortName(pendingQueue.sheikhId, true)} (عند سورة رقم ${pendingQueue.currentSurahNumber}).`
              : `Unfinished full Quran download for ${getReciterShortName(pendingQueue.sheikhId, false)} (at Surah #${pendingQueue.currentSurahNumber}).`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="full-quran-resume-interrupted-btn"
              onClick={() => onStartFullDownload(pendingQueue.sheikhId, pendingQueue.bitrate)}
              className="flex-1 min-h-[48px] px-3 py-2 rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: cAccent, color: isSanctuary ? '#071318' : 'var(--accent-ink)' }}
            >
              <Play size={15} />
              <span>{isArabic ? 'استئناف التحميل' : 'Resume Download'}</span>
            </button>
            <button
              type="button"
              onClick={onCancelDownload}
              className="min-h-[48px] px-3 py-2 rounded-xl border font-black text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
              style={{ backgroundColor: cSurface, borderColor: cBorder, color: cMuted }}
            >
              <X size={15} />
              <span>{isArabic ? 'إلغاء' : 'Cancel'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Full-Quran Progress Panel */}
      {isFullActive && activeDownload && (
        <div
          data-testid="full-quran-progress-panel"
          className="rounded-xl border p-3.5 space-y-2.5"
          style={{ backgroundColor: cAccentSoft, borderColor: cAccent }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black" style={{ color: cInk }}>
              {activeDownload.currentSurahNameAr
                ? isArabic
                  ? `جاري تحميل سورة ${activeDownload.currentSurahNameAr}`
                  : `Downloading Surah ${activeDownload.currentSurahNameEn}`
                : isArabic
                  ? 'جاري تحميل المصحف كاملاً…'
                  : 'Downloading Full Quran…'}
            </span>
            <span className="text-xs font-black tabular-nums" style={{ color: cAccent }}>
              {isArabic
                ? `${activeDownload.completedSurahs ?? 0}/${TOTAL_QURAN_SURAHS} سورة · ${formatBytesMb(activeDownload.bytesDownloaded, true)}`
                : `${activeDownload.completedSurahs ?? 0}/${TOTAL_QURAN_SURAHS} surahs · ${formatBytesMb(activeDownload.bytesDownloaded, false)}`}
            </span>
          </div>

          <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: cSurface }}>
            <div
              className="h-full transition-all duration-200 rounded-full"
              style={{ width: `${pct}%`, backgroundColor: cAccent }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold tabular-nums" style={{ color: cMuted }}>
            <span>
              {isArabic
                ? `آية ${activeDownload.completed} من ${activeDownload.total}`
                : `Ayah ${activeDownload.completed} of ${activeDownload.total}`}
            </span>
            <span>{pct}%</span>
          </div>

          {activeDownload.error && (
            <p className="text-xs font-bold text-red-500 m-0">
              {isArabic
                ? 'توقف التحميل مؤقتاً بسبب انقطاع الاتصال. يمكنك الاستئناف في أي وقت.'
                : 'Download paused due to a connection drop. You can resume anytime.'}
            </p>
          )}

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              data-testid="full-quran-pause-resume-btn"
              onClick={activeDownload.paused ? onResumeDownload : onPauseDownload}
              className="flex-1 min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: cSurface, borderColor: cBorder, color: cInk }}
            >
              {activeDownload.paused ? <Play size={15} /> : <Pause size={15} />}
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
              data-testid="full-quran-cancel-btn"
              onClick={onCancelDownload}
              className="flex-1 min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: cSurface,
                borderColor: 'rgba(239, 68, 68, 0.45)',
                color: '#EF4444',
              }}
            >
              <X size={15} />
              <span>{isArabic ? 'إلغاء' : 'Cancel'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Primary Action Buttons */}
      {!isThisReciterFullActive && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {!summary.isComplete && (
            <button
              type="button"
              data-testid="full-quran-start-btn"
              disabled={isAnyDownloadActive}
              onClick={() => onStartFullDownload(reciterId, bitrate)}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.99] disabled:opacity-50"
              style={{
                backgroundColor: cAccent,
                color: isSanctuary ? '#071318' : 'var(--accent-ink)',
              }}
            >
              <Download size={16} />
              <span>
                {summary.downloadedSurahs > 0
                  ? isArabic
                    ? `استكمال تحميل المصحف (${summary.downloadedSurahs}/114)`
                    : `Finish Full Quran (${summary.downloadedSurahs}/114)`
                  : isArabic
                    ? `تحميل المصحف كاملاً (${reciterShort})`
                    : `Download Full Quran (${reciterShort})`}
              </span>
            </button>
          )}

          {summary.totalBytes > 0 && (
            <button
              type="button"
              data-testid="full-quran-delete-reciter-btn"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.99] disabled:opacity-50"
              style={{
                backgroundColor: cSurface,
                borderColor: 'rgba(239, 68, 68, 0.45)',
                color: '#EF4444',
              }}
            >
              {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              <span>
                {isArabic
                  ? `حذف صوت القارئ (${formatBytesMb(summary.totalBytes, true)})`
                  : `Delete Reciter Audio (${formatBytesMb(summary.totalBytes, false)})`}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
