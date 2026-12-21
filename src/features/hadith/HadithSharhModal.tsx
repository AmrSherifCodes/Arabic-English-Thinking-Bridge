// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { BookOpenCheck, CheckCircle2, Loader2, RefreshCw, Sparkles, WifiOff, X } from 'lucide-react';
import {
  fetchOfficialHadithSharh,
  type OfficialHadithSharh,
  type SharhLookupResult,
} from './bukhariSharhService';
import { toArabicDigits } from './HadithCard';

export interface HadithSharhModalProps {
  isOpen: boolean;
  hadithNumber: number;
  bookName: string;
  matnText: string;
  isArabic: boolean;
  onClose: () => void;
}

/**
 * Official Scholarly Hadith Sharh / Tafsir Pop-Up Modal.
 * Fetches authentic scholarly explanations from HadeethEnc.com API v1 (zero AI generation)
 * and caches them permanently on-device for offline reading.
 */
export const HadithSharhModal: React.FC<HadithSharhModalProps> = ({
  isOpen,
  hadithNumber,
  bookName,
  matnText,
  isArabic,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SharhLookupResult | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setLoading(true);
    setResult(null);

    void fetchOfficialHadithSharh(
      hadithNumber,
      matnText,
      isArabic ? 'ar' : 'en',
      controller.signal
    ).then((res) => {
      if (controller.signal.aborted) return;
      setResult(res);
      setLoading(false);
    });

    return () => controller.abort();
  }, [isOpen, hadithNumber, matnText, isArabic, retryTick]);

  if (!isOpen) return null;

  const sharh: OfficialHadithSharh | null = result?.status === 'ok' ? result.data : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hadith-sharh-title"
      data-testid="hadith-sharh-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-5 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="tb-android-sheet relative w-full sm:max-w-2xl max-h-[88dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 sm:p-6 shadow-2xl space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="min-w-0 space-y-0.5 text-start">
            <div className="inline-flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--accent)' }}>
              <BookOpenCheck size={16} className="shrink-0" />
              <span>
                {isArabic
                  ? `شرح الحديث الموثّق · #${toArabicDigits(hadithNumber)}`
                  : `Official Hadith Explanation · #${hadithNumber}`}
              </span>
            </div>
            <h2 id="hadith-sharh-title" className="text-base sm:text-lg font-black leading-snug break-words">
              {sharh?.title || bookName}
            </h2>
          </div>

          <button
            type="button"
            data-testid="hadith-sharh-close"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
            <p className="text-sm font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'جارٍ جلب الشرح الموثّق من موسوعة الأحاديث النبوية (HadeethEnc.com)...'
                : 'Loading official scholarly explanation from HadeethEnc.com...'}
            </p>
          </div>
        )}

        {/* Loaded Official Scholarly Sharh */}
        {!loading && sharh && (
          <div className="space-y-4 text-start">
            {result?.status === 'ok' && result.fromCache && (
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <CheckCircle2 size={13} />
                <span>{isArabic ? 'محفوظ أوفلاين على جهازك' : 'Saved offline on your device'}</span>
              </div>
            )}

            {/* Main Explanation */}
            <section
              className="rounded-2xl border p-4 space-y-2"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                {isArabic ? 'الشرح والمعنى الإجمالي' : 'Scholarly Explanation (Sharh)'}
              </h3>
              <p
                className="text-sm sm:text-base leading-relaxed whitespace-pre-line select-text break-words"
                style={{ color: 'var(--ink)' }}
              >
                {sharh.explanation}
              </p>
            </section>

            {/* Word Meanings */}
            {sharh.wordsMeanings.length > 0 && (
              <section
                className="rounded-2xl border p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <h3 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'معاني الكلمات' : 'Key Vocabulary'}
                </h3>
                <dl className="space-y-2">
                  {sharh.wordsMeanings.map((item, idx) => (
                    <div key={`${item.word}-${idx}`} className="text-xs sm:text-sm leading-relaxed">
                      <dt className="inline font-black" style={{ color: 'var(--ink)' }}>
                        {item.word}:{' '}
                      </dt>
                      <dd className="inline font-medium" style={{ color: 'var(--ink-muted)' }}>
                        {item.meaning}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* Scholarly Benefits (Fawa'id) */}
            {sharh.hints.length > 0 && (
              <section
                className="rounded-2xl border p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <h3 className="text-xs font-black inline-flex items-center gap-1.5" style={{ color: 'var(--gold)' }}>
                  <Sparkles size={14} />
                  <span>{isArabic ? 'الفوائد المستنبطة من الحديث' : 'Key Benefits & Lessons'}</span>
                </h3>
                <ul className="space-y-1.5 list-disc ps-5 text-xs sm:text-sm leading-relaxed">
                  {sharh.hints.map((hint, idx) => (
                    <li key={idx} style={{ color: 'var(--ink)' }}>
                      {hint}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Attribution, Grade & Official Source Footer */}
            <footer
              className="rounded-2xl border p-3.5 text-xs space-y-1"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
            >
              {(sharh.grade || sharh.attribution) && (
                <p className="font-bold" style={{ color: 'var(--ink)' }}>
                  {[sharh.grade, sharh.attribution].filter(Boolean).join(' · ')}
                </p>
              )}
              <p className="font-semibold">
                {isArabic
                  ? `المصدر الرسمي الموثّق: ${sharh.sourceNameAr} — نص علمي أصلي بدون أي توليد آلي.`
                  : `Official Source: ${sharh.sourceNameEn} — authentic scholarly text, zero AI generation.`}
              </p>
            </footer>
          </div>
        )}

        {/* Offline / Not Found / Error States */}
        {!loading && result && result.status !== 'ok' && (
          <div
            className="rounded-2xl border p-6 text-center space-y-3"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <WifiOff size={26} className="mx-auto" style={{ color: 'var(--gold)' }} />
            <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {result.status === 'offline'
                ? isArabic
                  ? 'أنت حالياً بدون إنترنت ولم يُحفظ شرح هذا الحديث مسبقاً'
                  : 'You are currently offline and this explanation is not cached yet'
                : result.status === 'not_found'
                  ? isArabic
                    ? 'لم يُعثر على شرح مطابق لهذا الحديث في موسوعة HadeethEnc حالياً'
                    : 'No matching official entry was found on HadeethEnc.com for this narration yet'
                  : isArabic
                    ? 'تعذّر الاتصال بخادم موسوعة الأحاديث النبوية حالياً'
                    : 'Could not reach HadeethEnc.com right now'}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'نلتزم بعرض الشروح الموثّقة من المصادر الرسمية فقط (HadeethEnc.com) بدون أي تفسير مولّد آلياً. بمجرد فتح الشرح مرة واحدة بالإنترنت يُحفظ تلقائياً على جهازك.'
                : 'We strictly display verified explanations from official sources (HadeethEnc.com) with zero AI-generated tafsir. Once loaded online, it stays cached offline.'}
            </p>
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className="min-h-[48px] px-5 rounded-2xl font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <RefreshCw size={15} />
              <span>{isArabic ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
