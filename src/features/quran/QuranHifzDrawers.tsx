// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState } from 'react';
import {
  BookMarked,
  Check,
  ChevronDown,
  ChevronUp,
  GitCompareArrows,
  Layers,
  Link2,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  HifzBucketEntry,
  MuqriPaceMultiplier,
  MuqriPhase,
  MutashabihatPair,
  QuranHifzBucketsState,
  RABT_WINDOW_DAYS,
  WaqfMarkInfo,
} from './quranRulesEngine';

/* ==========================================================================
   1. Calm Circular Countdown + Muqri Bar ("وضع التحفيظ — المقرئ")
   ========================================================================== */

interface QuranMuqriBarProps {
  isArabic: boolean;
  phase: MuqriPhase;
  activeAyahNumber: number;
  prevAyahNumber: number | null;
  gapRemainingSec: number;
  gapTotalSec: number;
  paceMultiplier: MuqriPaceMultiplier;
  autoChain: boolean;
  onStart: () => void;
  onStop: () => void;
  onAdd3Seconds: () => void;
  onSkipGap: () => void;
  onChangePace: (pace: MuqriPaceMultiplier) => void;
  onToggleAutoChain: () => void;
  onClose: () => void;
}

export function QuranMuqriBar({
  isArabic,
  phase,
  activeAyahNumber,
  prevAyahNumber,
  gapRemainingSec,
  gapTotalSec,
  paceMultiplier,
  autoChain,
  onStart,
  onStop,
  onAdd3Seconds,
  onSkipGap,
  onChangePace,
  onToggleAutoChain,
  onClose,
}: QuranMuqriBarProps) {
  const isGap = phase === 'silent_gap' || phase === 'chain_silent_gap';
  const isRunning = phase !== 'idle';

  const progressRatio =
    isGap && gapTotalSec > 0 ? Math.max(0, Math.min(1, gapRemainingSec / gapTotalSec)) : 0;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const phaseTitle = (() => {
    switch (phase) {
      case 'play1':
        return isArabic
          ? `السماع الأول (١/٢) · آية ${activeAyahNumber}`
          : `Listen 1 of 2 · Ayah ${activeAyahNumber}`;
      case 'play2':
        return isArabic
          ? `السماع الثاني (٢/٢) · آية ${activeAyahNumber}`
          : `Listen 2 of 2 · Ayah ${activeAyahNumber}`;
      case 'silent_gap':
        return isArabic
          ? `ردّد من حفظك الآن · آية ${activeAyahNumber}`
          : `Recite from memory · Ayah ${activeAyahNumber}`;
      case 'play3':
        return isArabic
          ? `التأكيد الثالث · صحّح لنفسك`
          : `3rd Confirmation · Self-correct`;
      case 'chain_play_prev':
      case 'chain_play_curr':
        return isArabic
          ? `ربط الآيتين (${prevAyahNumber ?? ''} + ${activeAyahNumber})`
          : `Chaining Ayahs (${prevAyahNumber ?? ''} + ${activeAyahNumber})`;
      case 'chain_silent_gap':
        return isArabic
          ? `ردّد الآيتين معاً (${prevAyahNumber ?? ''} + ${activeAyahNumber})`
          : `Recite both together (${prevAyahNumber ?? ''} + ${activeAyahNumber})`;
      default:
        return isArabic
          ? 'المقرئ: سماعان ← صمت للترديد ← تأكيد ثالث'
          : 'Muqri: 2 listens → Silent recite → 3rd confirm';
    }
  })();

  return (
    <section
      data-testid="quran-muqri-bar"
      aria-label={isArabic ? 'وضع التحفيظ المقرئ' : 'Muqri Memorization Mode'}
      className="mb-2.5 rounded-2xl border p-3 space-y-2.5"
      style={{
        backgroundColor: 'var(--qs-surface)',
        borderColor: isGap ? 'var(--qs-accent)' : 'var(--qs-gold)',
      }}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {isGap ? (
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  fill="none"
                  stroke="var(--qs-border)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  fill="none"
                  stroke="var(--qs-accent)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span
                data-testid="muqri-countdown-sec"
                className="absolute text-xs font-black tabular-nums"
                style={{ color: 'var(--qs-accent)' }}
              >
                {Math.ceil(gapRemainingSec)}
              </span>
            </div>
          ) : (
            <button
              type="button"
              data-testid="muqri-start-stop-btn"
              onClick={isRunning ? onStop : onStart}
              aria-label={isRunning ? (isArabic ? 'إيقاف المقرئ' : 'Stop Muqri') : (isArabic ? 'تشغيل المقرئ' : 'Start Muqri')}
              className="w-12 h-12 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor: isRunning ? 'var(--qs-accent)' : 'var(--qs-gold)',
                color: isRunning ? 'var(--qs-accent-ink)' : 'var(--qs-gold-ink)',
              }}
            >
              {isRunning ? <Square size={18} /> : <Play size={18} />}
            </button>
          )}

          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--qs-ink)' }}>
              {phaseTitle}
            </p>
            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--qs-ink-muted)' }}>
              {isArabic ? 'وضع التحفيظ (المقرئ)' : 'Muqri Loop'}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="muqri-close-btn"
          onClick={onClose}
          aria-label={isArabic ? 'إغلاق وضع التحفيظ' : 'Close Muqri mode'}
          className="w-12 h-12 rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--qs-surface-alt)',
            borderColor: 'var(--qs-border)',
            color: 'var(--qs-ink-muted)',
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Silent Gap Action Buttons (+3s & Skip) */}
      {isGap && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="muqri-add-3s-btn"
            onClick={onAdd3Seconds}
            className="h-12 rounded-xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
            style={{
              backgroundColor: 'var(--qs-accent-soft)',
              borderColor: 'var(--qs-accent)',
              color: 'var(--qs-accent)',
            }}
          >
            <Plus size={16} />
            <span>{isArabic ? '٣ ثواني زيادة' : '+3s'}</span>
          </button>
          <button
            type="button"
            data-testid="muqri-skip-gap-btn"
            onClick={onSkipGap}
            className="h-12 rounded-xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
            style={{
              backgroundColor: 'var(--qs-surface-alt)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          >
            {isArabic ? <SkipBack size={16} /> : <SkipForward size={16} />}
            <span>{isArabic ? 'تخطي' : 'Skip'}</span>
          </button>
        </div>
      )}

      {/* Pace Multiplier + Auto-Chaining Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5" role="group" aria-label={isArabic ? 'مهلة الترديد' : 'Recitation pace'}>
          {([1.0, 1.25, 1.5] as const).map((pace) => {
            const selected = paceMultiplier === pace;
            return (
              <button
                key={pace}
                type="button"
                data-testid={`muqri-pace-${pace}`}
                onClick={() => onChangePace(pace)}
                className="h-12 min-w-[52px] px-2.5 rounded-xl border text-xs font-black tabular-nums cursor-pointer transition"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--qs-gold-soft)',
                        borderColor: 'var(--qs-gold)',
                        color: 'var(--qs-gold)',
                      }
                    : {
                        backgroundColor: 'var(--qs-bg)',
                        borderColor: 'var(--qs-border)',
                        color: 'var(--qs-ink-muted)',
                      }
                }
              >
                {pace}×
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="muqri-autochain-toggle"
          aria-pressed={autoChain}
          onClick={onToggleAutoChain}
          className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition"
          style={
            autoChain
              ? {
                  backgroundColor: 'var(--qs-accent-soft)',
                  borderColor: 'var(--qs-accent)',
                  color: 'var(--qs-accent)',
                }
              : {
                  backgroundColor: 'var(--qs-bg)',
                  borderColor: 'var(--qs-border)',
                  color: 'var(--qs-ink-muted)',
                }
          }
        >
          <Link2 size={15} />
          <span>{isArabic ? 'ربط الآيات' : 'Auto-Chain'}</span>
        </button>
      </div>
    </section>
  );
}

/* ==========================================================================
   2. Crisp Color-to-Rule Tajweed Legend (Positioned BELOW the Mushaf Page)
   ========================================================================== */

export function QuranTajweedLegend({
  isArabic,
  tajweedEnabled = true,
  onToggleTajweed,
}: {
  isArabic: boolean;
  tajweedEnabled?: boolean;
  onToggleTajweed?: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  const items = [
    {
      key: 'ghunnah',
      color: 'var(--qs-tj-ghunnah)',
      ar: 'غنة (نّ / مّ)',
      en: 'Ghunnah (Nasal)',
    },
    {
      key: 'qalqalah',
      color: 'var(--qs-tj-qalqalah)',
      ar: 'قلقلة (قطب جد)',
      en: 'Qalqalah (Echo)',
    },
    {
      key: 'madd',
      color: 'var(--qs-tj-madd)',
      ar: 'مد (٤–٦ حركات)',
      en: 'Madd (4–6 Beats)',
    },
    {
      key: 'ikhfa',
      color: 'var(--qs-tj-ikhfa)',
      ar: 'إخفاء (نون ساكنة)',
      en: 'Ikhfa (Conceal)',
    },
    {
      key: 'idgham',
      color: 'var(--qs-tj-idgham)',
      ar: 'إدغام (يرملون)',
      en: 'Idgham (Merge)',
    },
    {
      key: 'iqlab_izhar',
      color: 'var(--qs-tj-iqlab)',
      ar: 'إقلاب / إظهار',
      en: 'Iqlab / Izhar',
    },
  ] as const;

  return (
    <section
      data-testid="quran-tajweed-legend"
      aria-label={isArabic ? 'دليل ألوان التجويد' : 'Tajweed Color Guide'}
      className="mb-2 rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: 'var(--qs-surface)',
        borderColor: tajweedEnabled ? 'var(--qs-accent)' : 'var(--qs-border)',
      }}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
        <button
          type="button"
          data-testid="quran-tajweed-legend-toggle"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex-1 min-w-0 min-h-[48px] flex items-center gap-2 text-xs font-black text-start cursor-pointer"
          style={{ color: 'var(--qs-ink)' }}
        >
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-ghunnah)' }} />
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-qalqalah)' }} />
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-madd)' }} />
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-ikhfa)' }} />
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-idgham)' }} />
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--qs-tj-iqlab)' }} />
          </div>
          <span className="truncate">
            {isArabic ? 'دليل ألوان التجويد' : 'Tajweed Color Key'}
          </span>
          {expanded ? <ChevronUp size={15} className="shrink-0" /> : <ChevronDown size={15} className="shrink-0" />}
        </button>

        {onToggleTajweed && (
          <button
            type="button"
            data-testid="quran-tajweed-quick-toggle"
            aria-pressed={tajweedEnabled}
            onClick={onToggleTajweed}
            className="min-h-[48px] px-3 rounded-xl border text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition"
            style={
              tajweedEnabled
                ? {
                    backgroundColor: 'var(--qs-accent)',
                    borderColor: 'var(--qs-accent)',
                    color: 'var(--qs-accent-ink)',
                  }
                : {
                    backgroundColor: 'var(--qs-surface-alt)',
                    borderColor: 'var(--qs-border)',
                    color: 'var(--qs-ink)',
                  }
            }
          >
            {tajweedEnabled
              ? isArabic
                ? 'التلوين مفعّل ✓'
                : 'Colors On ✓'
              : isArabic
                ? 'تفعيل التلوين'
                : 'Enable Colors'}
          </button>
        )}
      </div>

      {expanded && (
        <div
          data-testid="quran-tajweed-legend-grid"
          className="px-3 pb-3 pt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2 border-t text-xs font-bold"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          {items.map((it) => (
            <div
              key={it.key}
              className="flex items-center gap-2 px-2.5 py-2 rounded-xl border min-w-0"
              style={{
                backgroundColor: 'var(--qs-surface-alt)',
                borderColor: 'var(--qs-border)',
              }}
            >
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                style={{ backgroundColor: it.color }}
                aria-hidden="true"
              />
              <span className="truncate" style={{ color: 'var(--qs-ink)' }}>
                {isArabic ? it.ar : it.en}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   3. Crisp 1-Line Waqf (Pause Mark) Tap Explainer Tooltip
   ========================================================================== */

export function QuranWaqfTooltip({
  waqf,
  isArabic,
  onClose,
}: {
  waqf: WaqfMarkInfo;
  isArabic: boolean;
  onClose: () => void;
}) {
  return (
    <div
      data-testid="quran-waqf-tooltip"
      role="status"
      className="mb-2 px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2"
      style={{
        backgroundColor: 'var(--qs-gold-soft)',
        borderColor: 'var(--qs-gold)',
        color: 'var(--qs-ink)',
      }}
    >
      <p className="text-xs sm:text-sm font-bold leading-snug">
        {isArabic ? waqf.tipAr : `${waqf.titleEn}: ${waqf.tipEn}`}
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label={isArabic ? 'إغلاق' : 'Close'}
        className="w-12 h-12 -my-1 -me-1 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
        style={{ color: 'var(--qs-gold)' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

/* ==========================================================================
   3.5. Calm 6-Row Waqf (Pause Marks) Reference Drawer (Egyptian Arabic)
   ========================================================================== */

const WAQF_GUIDE_ROWS: ReadonlyArray<{
  symbol: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  accent: string;
}> = [
  {
    symbol: 'مـ',
    nameAr: 'وقف لازم',
    nameEn: 'Mandatory Stop',
    descAr: 'لازم تقف هنا عشان المعنى ميتلخبطش لو وصلت الكلام ببعضه.',
    descEn: 'Must stop here so the meaning does not become distorted.',
    accent: '#EF4444',
  },
  {
    symbol: 'لا',
    nameAr: 'وقف ممنوع',
    nameEn: 'Do Not Stop',
    descAr: 'متقفش هنا، كمّل القراءة عشان المعنى يكتمل.',
    descEn: 'Avoid stopping here; continue so the sentence meaning completes.',
    accent: '#F59E0B',
  },
  {
    symbol: 'قلى',
    nameAr: 'الوقف أولى',
    nameEn: 'Stopping Preferred',
    descAr: 'الأحسن تقف هنا عشان المعنى يوضح، ولو وصلت جايز برضه.',
    descEn: 'Stopping is preferred for clarity, though continuing is allowed.',
    accent: '#10B981',
  },
  {
    symbol: 'صلى',
    nameAr: 'الوصل أولى',
    nameEn: 'Continuing Preferred',
    descAr: 'الأحسن تكمّل القراءة من غير وقف، ولو وقفت عشان النفس عادي.',
    descEn: 'Continuing is preferred, though stopping for breath is permitted.',
    accent: '#0EA5E9',
  },
  {
    symbol: 'ج',
    nameAr: 'وقف جائز',
    nameEn: 'Permissible Stop',
    descAr: 'براحتك، تقف أو توصل الاتنين زي بعض تماماً.',
    descEn: 'Your choice — stopping and continuing are equally good.',
    accent: '#8B5CF6',
  },
  {
    symbol: 'ۛ ۛ',
    nameAr: 'تعانق الوقف',
    nameEn: 'Paired Stop',
    descAr: 'لو وقفت على العلامة الأولى متقفش على التانية، ولو وصلت الأولى اقف على التانية.',
    descEn: 'Stop at one of the two paired marks, not both.',
    accent: '#EC4899',
  },
];

export function QuranWaqfGuideDrawer({
  open,
  isArabic,
  onClose,
}: {
  open: boolean;
  isArabic: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      data-testid="quran-waqf-drawer"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'دليل علامات الوقف' : 'Waqf Pause Marks Guide'}
      className="fixed inset-0 z-50 flex items-end justify-center quran-sheet-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[82%] rounded-t-3xl border-t flex flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
          color: 'var(--qs-ink)',
        }}
      >
        <div
          className="shrink-0 px-4 pt-3 pb-2.5 border-b flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <div>
            <h2 className="text-sm sm:text-base font-black" style={{ color: 'var(--qs-ink)' }}>
              {isArabic ? 'علامات الوقف في المصحف' : 'Quranic Pause Marks (Waqf)'}
            </h2>
            <p className="text-[11px] font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
              {isArabic
                ? 'اضغط على أي علامة وقف جوه الآية أو راجع الدليل السريع هنا'
                : 'Tap any inline pause mark in a verse or review the quick guide here'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="w-12 h-12 rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--qs-surface-alt)',
              borderColor: 'var(--qs-border)',
              color: 'var(--qs-ink)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-2">
          {WAQF_GUIDE_ROWS.map((row) => (
            <div
              key={row.symbol}
              className="rounded-2xl border px-3 py-2.5 flex items-center gap-3"
              style={{
                backgroundColor: 'var(--qs-bg)',
                borderColor: 'var(--qs-border)',
              }}
            >
              <span
                className="w-12 h-12 rounded-xl border flex items-center justify-center text-xl font-black shrink-0"
                style={{
                  fontFamily: "'Amiri Quran', 'Amiri', serif",
                  backgroundColor: 'var(--qs-surface-alt)',
                  borderColor: row.accent,
                  color: row.accent,
                }}
              >
                {row.symbol}
              </span>
              <div className="min-w-0 flex-1 text-start">
                <p className="text-xs sm:text-sm font-black" style={{ color: 'var(--qs-ink)' }}>
                  {isArabic ? row.nameAr : row.nameEn}
                </p>
                <p
                  className="text-xs leading-relaxed mt-0.5"
                  style={{ color: 'var(--qs-ink-muted)' }}
                >
                  {isArabic ? row.descAr : row.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. Mutashabihat Guardian Side-by-Side Diff Sheet
   ========================================================================== */

export function QuranMutashabihatSheet({
  pairs,
  isArabic,
  onJumpToAyah,
  onClose,
}: {
  pairs: MutashabihatPair[] | null;
  isArabic: boolean;
  onJumpToAyah: (surah: number, ayah: number) => void;
  onClose: () => void;
}) {
  if (!pairs || pairs.length === 0) return null;

  return (
    <div
      data-testid="quran-mutashabihat-sheet"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'متشابهات الآية' : 'Similar Verses'}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center quran-sheet-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[85dvh] rounded-t-3xl md:rounded-3xl border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
          color: 'var(--qs-ink)',
        }}
      >
        <div
          className="px-4 py-3 border-b flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <div className="flex items-center gap-2">
            <GitCompareArrows size={18} style={{ color: 'var(--qs-gold)' }} />
            <h2 className="text-sm sm:text-base font-black">
              {isArabic ? 'متشابهات الآية (الفرق السريع)' : 'Similar Verses (Quick Diff)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
          {pairs.map((pair) => (
            <div
              key={pair.id}
              className="rounded-2xl border p-3 space-y-3"
              style={{ backgroundColor: 'var(--qs-bg)', borderColor: 'var(--qs-border)' }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[pair.ayahA, pair.ayahB].map((side) => (
                  <button
                    key={`${side.surah}:${side.ayah}`}
                    type="button"
                    onClick={() => {
                      onJumpToAyah(side.surah, side.ayah);
                      onClose();
                    }}
                    className="p-3 rounded-xl border text-start space-y-1.5 cursor-pointer transition"
                    style={{
                      backgroundColor: 'var(--qs-surface)',
                      borderColor: 'var(--qs-border)',
                    }}
                  >
                    <p className="text-[11px] font-black" style={{ color: 'var(--qs-gold)' }}>
                      {isArabic
                        ? `سورة ${side.surahNameAr} · آية ${side.ayah}`
                        : `Surah ${side.surah} · Ayah ${side.ayah}`}
                    </p>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-base leading-loose"
                      style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}
                    >
                      {side.excerptAr}
                    </p>
                    <span
                      className="inline-block px-2 py-0.5 rounded-lg text-xs font-black"
                      style={{
                        backgroundColor: 'var(--qs-accent-soft)',
                        color: 'var(--qs-accent)',
                      }}
                    >
                      {side.diffWordAr}
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--qs-ink-muted)' }}>
                {isArabic ? pair.tipAr : pair.tipEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   5. 3-Bucket Hifz Revision Tracker Drawer (الحفظ الجديد / الربط / المراجعة)
   ========================================================================== */

type BucketTab = 'newHifz' | 'rabt' | 'murajaah';

export function QuranHifzBucketsDrawer({
  open,
  isArabic,
  buckets,
  currentSurahNumber,
  currentSurahNameAr,
  currentSurahNameEn,
  currentPageNumber,
  currentStartAyah,
  currentEndAyah,
  onAddCurrentPage,
  onPromoteToRabt,
  onPromoteToMurajaah,
  onMarkReviewed,
  onRemoveEntry,
  onJumpToAyah,
  onClose,
}: {
  open: boolean;
  isArabic: boolean;
  buckets: QuranHifzBucketsState;
  currentSurahNumber: number;
  currentSurahNameAr: string;
  currentSurahNameEn: string;
  currentPageNumber: number;
  currentStartAyah: number;
  currentEndAyah: number;
  onAddCurrentPage: () => void;
  onPromoteToRabt: (id: string) => void;
  onPromoteToMurajaah: (id: string) => void;
  onMarkReviewed: (bucket: 'rabt' | 'murajaah', id: string) => void;
  onRemoveEntry: (bucket: BucketTab, id: string) => void;
  onJumpToAyah: (surah: number, ayah: number) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<BucketTab>('newHifz');

  if (!open) return null;

  const tabs: ReadonlyArray<{ id: BucketTab; ar: string; en: string; count: number }> = [
    { id: 'newHifz', ar: 'الحفظ الجديد', en: 'New', count: buckets.newHifz.length },
    { id: 'rabt', ar: `الربط (${RABT_WINDOW_DAYS} أيام)`, en: `Rabt (${RABT_WINDOW_DAYS}d)`, count: buckets.rabt.length },
    { id: 'murajaah', ar: 'المراجعة', en: 'Review', count: buckets.murajaah.length },
  ];

  const activeItems: HifzBucketEntry[] = buckets[tab];

  return (
    <div
      data-testid="quran-hifz-tracker-drawer"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'جدول الحفظ والمراجعة' : 'Hifz 3-Bucket Tracker'}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center quran-sheet-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] rounded-t-3xl md:rounded-3xl border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--qs-surface)',
          borderColor: 'var(--qs-border)',
          color: 'var(--qs-ink)',
        }}
      >
        <div
          className="shrink-0 px-4 pt-3 pb-3 border-b space-y-3"
          style={{ borderColor: 'var(--qs-border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers size={18} style={{ color: 'var(--qs-accent)' }} />
              <h2 className="text-sm sm:text-base font-black">
                {isArabic ? 'جدول الحفظ والمراجعة' : 'Hifz & Revision Tracker'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--qs-surface-alt)', borderColor: 'var(--qs-border)' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* 1-Tap Add Current Page to New Hifz */}
          <button
            type="button"
            data-testid="hifz-add-current-page-btn"
            onClick={onAddCurrentPage}
            className="w-full min-h-[48px] px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition"
            style={{
              backgroundColor: 'var(--qs-accent-soft)',
              borderColor: 'var(--qs-accent)',
              color: 'var(--qs-accent)',
            }}
          >
            <BookMarked size={16} />
            <span>
              {isArabic
                ? `إضافة سورة ${currentSurahNameAr} (ص ${currentPageNumber} · آية ${currentStartAyah}–${currentEndAyah}) للحفظ الجديد`
                : `Add ${currentSurahNameEn} (p.${currentPageNumber} · v.${currentStartAyah}–${currentEndAyah}) to New Hifz`}
            </span>
          </button>

          {/* 3 Bucket Tabs */}
          <div
            className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl"
            style={{ backgroundColor: 'var(--qs-bg)' }}
          >
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`hifz-bucket-tab-${t.id}`}
                  onClick={() => setTab(t.id)}
                  className="min-h-[48px] px-2 rounded-xl text-xs font-black cursor-pointer transition"
                  style={
                    active
                      ? { backgroundColor: 'var(--qs-gold)', color: 'var(--qs-gold-ink)' }
                      : { color: 'var(--qs-ink-muted)' }
                  }
                >
                  {isArabic ? t.ar : t.en} ({t.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Bucket List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-2.5">
          {activeItems.length === 0 ? (
            <p className="py-8 text-center text-xs sm:text-sm font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
              {tab === 'newHifz'
                ? isArabic
                  ? 'لسه مفيش صفحات في الحفظ الجديد — اضغط الزرار فوق لإضافة الصفحة الحالية.'
                  : 'No pages in New Hifz yet — tap the button above to add this page.'
                : tab === 'rabt'
                  ? isArabic
                    ? 'صفحات آخر ٥ أيام بتظهر هنا تلقائياً لما تنقلها من الحفظ الجديد.'
                    : 'Pages from the last 5 days appear here once moved from New Hifz.'
                  : isArabic
                    ? 'السور والصفحات القديمة بتتنقل هنا للمراجعة الدورية (الأقدم أولاً).'
                    : 'Older pages rotate here for review (oldest-reviewed first).'}
            </p>
          ) : (
            activeItems.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{ backgroundColor: 'var(--qs-bg)', borderColor: 'var(--qs-border)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onJumpToAyah(entry.surahNumber, entry.startAyah);
                    onClose();
                  }}
                  className="flex-1 min-w-0 min-h-[48px] text-start cursor-pointer"
                >
                  <p className="text-sm font-black truncate">
                    {isArabic ? `سورة ${entry.surahNameAr}` : entry.surahNameEn}
                  </p>
                  <p className="text-xs font-bold" style={{ color: 'var(--qs-ink-muted)' }}>
                    {isArabic
                      ? `صفحة ${entry.pageNumber} · آية ${entry.startAyah}–${entry.endAyah}`
                      : `Page ${entry.pageNumber} · Ayah ${entry.startAyah}–${entry.endAyah}`}
                  </p>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {tab === 'newHifz' && (
                    <button
                      type="button"
                      onClick={() => onPromoteToRabt(entry.id)}
                      className="h-12 px-3 rounded-xl border text-xs font-black cursor-pointer"
                      style={{
                        backgroundColor: 'var(--qs-accent-soft)',
                        borderColor: 'var(--qs-accent)',
                        color: 'var(--qs-accent)',
                      }}
                    >
                      {isArabic ? 'انقل للربط' : 'Move to Rabt'}
                    </button>
                  )}

                  {tab === 'rabt' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onMarkReviewed('rabt', entry.id)}
                        className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--qs-accent-soft)',
                          borderColor: 'var(--qs-accent)',
                          color: 'var(--qs-accent)',
                        }}
                      >
                        <Check size={14} />
                        <span>{isArabic ? 'ربطتها' : 'Done'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPromoteToMurajaah(entry.id)}
                        className="h-12 px-3 rounded-xl border text-xs font-black cursor-pointer"
                        style={{
                          backgroundColor: 'var(--qs-surface-alt)',
                          borderColor: 'var(--qs-border)',
                          color: 'var(--qs-ink)',
                        }}
                      >
                        {isArabic ? 'للمراجعة' : 'To Review'}
                      </button>
                    </>
                  )}

                  {tab === 'murajaah' && (
                    <button
                      type="button"
                      onClick={() => onMarkReviewed('murajaah', entry.id)}
                      className="h-12 px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--qs-accent-soft)',
                        borderColor: 'var(--qs-accent)',
                        color: 'var(--qs-accent)',
                      }}
                    >
                      <Check size={14} />
                      <span>{isArabic ? 'تمت المراجعة' : 'Reviewed'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveEntry(tab, entry.id)}
                    aria-label={isArabic ? 'حذف' : 'Remove'}
                    className="w-12 h-12 rounded-xl border inline-flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: 'var(--qs-surface-alt)',
                      borderColor: 'var(--qs-border)',
                      color: 'var(--qs-ink-muted)',
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
