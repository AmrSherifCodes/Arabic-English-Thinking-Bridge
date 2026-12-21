// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Share2,
  UserCheck,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { getBukhariBookMeta } from './bukhariBooks';
import { BukhariHadith } from './bukhariStore';
import { HadithSharhModal } from './HadithSharhModal';
import { parseHadithSanadAndMatn } from './sanadParser';

export interface HadithCardProps {
  hadith: BukhariHadith;
  englishText?: string;
  showEnglish: boolean;
  fontScale: number;
  isBookmarked: boolean;
  isArabic?: boolean;
  highlighted?: boolean;
  onToggleBookmark: (hadith: BukhariHadith, companion: string | null, snippet: string) => void;
  onMarkRead?: (hadith: BukhariHadith) => void;
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export const HadithCard: React.FC<HadithCardProps> = ({
  hadith,
  englishText,
  showEnglish,
  fontScale,
  isBookmarked,
  isArabic = true,
  highlighted = false,
  onToggleBookmark,
  onMarkRead,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sharhOpen, setSharhOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseHadithSanadAndMatn(hadith.textAr), [hadith.textAr]);
  const bookMeta = useMemo(() => getBukhariBookMeta(hadith.bookNumber), [hadith.bookNumber]);

  const matnFontPx = Math.round(21 * fontScale);
  const matnLineHeight = fontScale > 1.25 ? 2.15 : 2.0;
  const bookLabel = bookMeta
    ? isArabic
      ? bookMeta.nameAr
      : bookMeta.nameEn
    : isArabic
      ? `كتاب ${toArabicDigits(hadith.bookNumber)}`
      : `Book ${hadith.bookNumber}`;

  const buildShareText = () => {
    const header = `صحيح البخاري — ${bookMeta?.nameAr ?? `كتاب ${hadith.bookNumber}`} (حديث #${hadith.hadithNumber})`;
    const parts = [header, '', parsed.matnText];
    if (showEnglish && englishText) {
      parts.push('', englishText);
    }
    return parts.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const handleShare = async () => {
    const text = buildShareText();
    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: `صحيح البخاري #${hadith.hadithNumber}`,
          text,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `صحيح البخاري #${hadith.hadithNumber}`,
          text,
        });
        return;
      }
    } catch {
      // User cancelled or share unsupported — fallback to copy
    }
    await handleCopy();
  };

  const handleToggleDrawer = () => {
    setDrawerOpen((prev) => !prev);
    onMarkRead?.(hadith);
  };

  return (
    <article
      id={`hadith-card-${hadith.hadithNumber}`}
      data-testid={`hadith-card-${hadith.hadithNumber}`}
      className="w-full rounded-3xl border p-4 sm:p-6 transition"
      style={{
        backgroundColor: highlighted ? 'var(--surface-2)' : 'var(--surface)',
        borderColor: highlighted ? 'var(--gold)' : 'var(--border)',
        color: 'var(--ink)',
        boxShadow: highlighted
          ? '0 0 0 2px color-mix(in srgb, var(--gold) 30%, transparent), 0 8px 24px -12px rgba(0,0,0,0.22)'
          : '0 4px 18px -10px rgba(0,0,0,0.14)',
      }}
    >
      {/* Card Header: Book/Chapter, Hadith #, Companion Badge */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border shrink-0"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--gold)',
            }}
          >
            <span>#{isArabic ? toArabicDigits(hadith.hadithNumber) : hadith.hadithNumber}</span>
          </span>

          <span
            className="inline-flex items-center gap-1 text-xs font-bold truncate max-w-[220px] sm:max-w-[300px]"
            style={{ color: 'var(--ink-muted)' }}
          >
            <BookOpen size={14} style={{ color: 'var(--gold)' }} className="shrink-0" />
            <span className="truncate">{bookLabel}</span>
          </span>
        </div>

        {parsed.companion && (
          <span
            data-testid={`hadith-companion-${hadith.hadithNumber}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border max-w-full"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <UserCheck size={13} className="shrink-0" />
            <span className="truncate">
              {isArabic ? `الصحابي: ${parsed.companion}` : parsed.companion}
            </span>
          </span>
        )}
      </div>

      {/* Default View: Large Crisp Arabic Core Matn with Classical Gold Side Accent */}
      <div
        dir="rtl"
        lang="ar"
        onClick={() => onMarkRead?.(hadith)}
        className="font-normal select-text break-words ps-3.5 sm:ps-4 border-s-[3px]"
        style={{
          color: 'var(--ink)',
          borderColor: 'var(--gold)',
          fontFamily: "'Amiri', 'Readex Pro', serif",
          fontSize: `${matnFontPx}px`,
          lineHeight: matnLineHeight,
        }}
      >
        {parsed.matnText}
      </div>

      {/* Optional English Translation */}
      {showEnglish && englishText && (
        <div
          dir="ltr"
          lang="en"
          className="mt-4 pt-3 border-t text-sm sm:text-base leading-relaxed select-text"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          {englishText}
        </div>
      )}

      {/* Action Bar: Official Sharh Pop-Up + Sanad Drawer + Bookmark + Copy/Share (48px+ touch targets) */}
      <div
        className="mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid={`hadith-sharh-btn-${hadith.hadithNumber}`}
            onClick={() => {
              onMarkRead?.(hadith);
              setSharhOpen(true);
            }}
            className="min-h-[48px] px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <BookOpenCheck size={17} className="shrink-0" />
            <span>{isArabic ? 'شرح الحديث' : 'Official Sharh'}</span>
          </button>

          <button
            type="button"
            data-testid={`hadith-sanad-toggle-${hadith.hadithNumber}`}
            onClick={handleToggleDrawer}
            aria-expanded={drawerOpen}
            className="min-h-[48px] px-3.5 py-2 rounded-2xl border text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            {drawerOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            <span>{isArabic ? 'السند كاملاً' : 'Sanad Chain'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid={`hadith-bookmark-${hadith.hadithNumber}`}
            onClick={() =>
              onToggleBookmark(
                hadith,
                parsed.companion,
                parsed.matnText.slice(0, 140)
              )
            }
            aria-label={isBookmarked ? 'إزالة من محفوظاتي' : 'حفظ في محفوظاتي'}
            className="min-h-[48px] min-w-[48px] px-3 rounded-2xl border flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer active:scale-95 transition"
            style={
              isBookmarked
                ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
            }
          >
            <Bookmark size={18} className={isBookmarked ? 'fill-current' : ''} />
            <span className="hidden sm:inline">
              {isBookmarked ? (isArabic ? 'محفوظ' : 'Saved') : isArabic ? 'حفظ' : 'Save'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={isArabic ? 'نسخ الحديث' : 'Copy Hadith'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer active:scale-95 transition"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            {copied ? <Check size={18} style={{ color: 'var(--accent)' }} /> : <Copy size={18} />}
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label={isArabic ? 'مشاركة الحديث' : 'Share Hadith'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer active:scale-95 transition"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {/* Expandable Drawer: Visual Sanad Timeline + Complete Verbatim Text + Reference */}
      {drawerOpen && (
        <div
          data-testid={`hadith-sanad-drawer-${hadith.hadithNumber}`}
          className="mt-4 pt-4 border-t space-y-4"
          style={{ borderColor: 'var(--border)' }}
        >
          {/* Visual Sanad Timeline */}
          {parsed.hasSplit && parsed.narrators.length > 0 ? (
            <div
              className="rounded-2xl border p-4"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--gold)' }}>
                  {isArabic ? 'سلسلة السند (من شيخ الإمام البخاري إلى النبي ﷺ)' : 'Visual Sanad Chain'}
                </h4>
                <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic
                    ? `${toArabicDigits(parsed.narrators.length)} رواة`
                    : `${parsed.narrators.length} narrators`}
                </span>
              </div>

              <ol
                className="relative space-y-2.5 pr-4 border-r-2"
                style={{ borderColor: 'var(--gold)' }}
                dir="rtl"
              >
                {parsed.narrators.map((node) => (
                  <li key={`${node.index}-${node.narrator}`} className="relative">
                    <span
                      className="absolute -right-[23px] top-2.5 w-3.5 h-3.5 rounded-full border-2"
                      style={{
                        backgroundColor: node.isCompanion ? 'var(--accent)' : 'var(--gold)',
                        borderColor: 'var(--bg)',
                      }}
                    />
                    <div
                      className="rounded-xl px-3 py-2 border"
                      style={
                        node.isCompanion
                          ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }
                      }
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-[11px] font-black px-2 py-0.5 rounded-md"
                          style={{ backgroundColor: 'var(--surface-2)', color: 'var(--gold)' }}
                        >
                          {node.connector}
                        </span>
                        <span className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                          {node.narrator}
                        </span>
                        {node.isCompanion && (
                          <span
                            className="text-[10px] font-black px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                          >
                            {isArabic ? 'الصحابي' : 'Companion'}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}

                {/* Terminal Node: The Prophet ﷺ */}
                <li className="relative">
                  <span
                    className="absolute -right-[23px] top-2.5 w-3.5 h-3.5 rounded-full border-2"
                    style={{ backgroundColor: 'var(--gold)', borderColor: 'var(--bg)' }}
                  />
                  <div
                    className="rounded-xl px-3 py-2 border flex items-center gap-2"
                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)' }}
                  >
                    <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
                      النبي محمد ﷺ
                    </span>
                    {parsed.anchorMatched && (
                      <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                        ({parsed.anchorMatched})
                      </span>
                    )}
                  </div>
                </li>
              </ol>
            </div>
          ) : (
            <div
              className="rounded-2xl border p-3.5 text-xs font-bold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
            >
              {isArabic
                ? 'هذا الحديث معروض بنصه الكامل المتصل دون تقسيم إضافي.'
                : 'This hadith is displayed in full without an inline chain split.'}
            </div>
          )}

          {/* Complete Verbatim Unedited Arabic Text */}
          <div
            className="rounded-2xl border p-4"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div className="text-xs font-black mb-2" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'النص الكامل للحديث ( verbatim دون أي تعديل )'
                : 'Complete Verbatim Arabic Text (Unedited)'}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="select-text break-words"
              style={{
                color: 'var(--ink)',
                fontFamily: "'Amiri', 'Readex Pro', serif",
                fontSize: `${Math.max(17, matnFontPx - 2)}px`,
                lineHeight: 1.95,
              }}
            >
              {parsed.originalText}
            </p>
          </div>

          {/* Book / Section Reference */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold px-1"
            style={{ color: 'var(--ink-muted)' }}
          >
            <span>
              {isArabic
                ? `المرجع: صحيح البخاري · كتاب ${toArabicDigits(hadith.bookNumber)} (${bookMeta?.nameAr ?? ''}) · حديث رقم ${toArabicDigits(hadith.hadithNumber)}`
                : `Ref: Sahih al-Bukhari · Book ${hadith.bookNumber} (${bookMeta?.nameEn ?? ''}) · Hadith #${hadith.hadithNumber}`}
            </span>
            {hadith.hadithInBook > 0 && (
              <span>
                {isArabic
                  ? `ترتيبه في الكتاب: ${toArabicDigits(hadith.hadithInBook)}`
                  : `In-book #${hadith.hadithInBook}`}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Official Scholarly Hadith Sharh Pop-Up (HadeethEnc.com API v1 — Zero AI Generation) */}
      <HadithSharhModal
        isOpen={sharhOpen}
        hadithNumber={hadith.hadithNumber}
        bookName={bookLabel}
        matnText={parsed.matnText}
        isArabic={isArabic}
        onClose={() => setSharhOpen(false)}
      />
    </article>
  );
};
