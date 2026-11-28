// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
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
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseHadithSanadAndMatn(hadith.textAr), [hadith.textAr]);
  const bookMeta = useMemo(() => getBukhariBookMeta(hadith.bookNumber), [hadith.bookNumber]);

  const matnFontPx = Math.round(21 * fontScale);
  const matnLineHeight = fontScale > 1.25 ? 2.15 : 2.0;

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
      className={`w-full rounded-3xl border p-4 sm:p-5 transition ${
        highlighted
          ? 'border-amber-400/80 bg-[#17213A] ring-2 ring-amber-400/30'
          : 'border-slate-500/25 bg-[#131C31]'
      }`}
    >
      {/* Card Header: Book/Chapter, Hadith #, Companion Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-500/20">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/15 text-amber-300 border border-amber-400/30 shrink-0">
            <span>#{isArabic ? toArabicDigits(hadith.hadithNumber) : hadith.hadithNumber}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 truncate max-w-[220px] sm:max-w-[300px]">
            <BookOpen size={14} className="text-amber-400 shrink-0" />
            <span className="truncate">
              {bookMeta ? (isArabic ? bookMeta.nameAr : bookMeta.nameEn) : `كتاب ${hadith.bookNumber}`}
            </span>
          </span>
        </div>

        {parsed.companion && (
          <span
            data-testid={`hadith-companion-${hadith.hadithNumber}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 max-w-full"
          >
            <UserCheck size={13} className="shrink-0" />
            <span className="truncate">
              {isArabic ? `الصحابي: ${parsed.companion}` : parsed.companion}
            </span>
          </span>
        )}
      </div>

      {/* Default View: Large Crisp Arabic Core Matn */}
      <div
        dir="rtl"
        lang="ar"
        onClick={() => onMarkRead?.(hadith)}
        className="text-[#F8FAFC] font-normal select-text break-words"
        style={{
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
          className="mt-4 pt-3 border-t border-slate-500/20 text-sm sm:text-base leading-relaxed text-slate-200 select-text"
        >
          {englishText}
        </div>
      )}

      {/* Action Bar: Expandable Sanad Drawer + Bookmark + Copy/Share (48px+ touch targets) */}
      <div className="mt-4 pt-3 border-t border-slate-500/20 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-testid={`hadith-sanad-toggle-${hadith.hadithNumber}`}
          onClick={handleToggleDrawer}
          aria-expanded={drawerOpen}
          className="min-h-[48px] px-3.5 py-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
        >
          {drawerOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          <span>
            {isArabic ? 'عرض السند كاملاً والتفاصيل' : 'Full Sanad Chain & Details'}
          </span>
        </button>

        <div className="flex items-center gap-2">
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
            className={`min-h-[48px] min-w-[48px] px-3 rounded-2xl border flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer active:scale-95 transition ${
              isBookmarked
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-500/30 bg-[#0B1120] text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark size={18} className={isBookmarked ? 'fill-amber-300 text-amber-300' : ''} />
            <span className="hidden sm:inline">
              {isBookmarked ? (isArabic ? 'محفوظ' : 'Saved') : isArabic ? 'حفظ' : 'Save'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={isArabic ? 'نسخ الحديث' : 'Copy Hadith'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border border-slate-500/30 bg-[#0B1120] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer active:scale-95 transition"
          >
            {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label={isArabic ? 'مشاركة الحديث' : 'Share Hadith'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border border-slate-500/30 bg-[#0B1120] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer active:scale-95 transition"
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {/* Expandable Drawer: Visual Sanad Timeline + Complete Verbatim Text + Reference */}
      {drawerOpen && (
        <div
          data-testid={`hadith-sanad-drawer-${hadith.hadithNumber}`}
          className="mt-4 pt-4 border-t border-slate-500/25 space-y-4"
        >
          {/* Visual Sanad Timeline */}
          {parsed.hasSplit && parsed.narrators.length > 0 ? (
            <div className="rounded-2xl bg-[#0B1120] border border-slate-500/25 p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-xs sm:text-sm font-black text-amber-300">
                  {isArabic ? 'سلسلة السند (من شيخ الإمام البخاري إلى النبي ﷺ)' : 'Visual Sanad Chain'}
                </h4>
                <span className="text-[11px] font-bold text-slate-400">
                  {isArabic
                    ? `${toArabicDigits(parsed.narrators.length)} رواة`
                    : `${parsed.narrators.length} narrators`}
                </span>
              </div>

              <ol className="relative space-y-2.5 pr-4 border-r-2 border-amber-400/35" dir="rtl">
                {parsed.narrators.map((node) => (
                  <li key={`${node.index}-${node.narrator}`} className="relative">
                    <span
                      className={`absolute -right-[23px] top-2.5 w-3.5 h-3.5 rounded-full border-2 ${
                        node.isCompanion
                          ? 'bg-emerald-400 border-emerald-200'
                          : 'bg-amber-400 border-[#0B1120]'
                      }`}
                    />
                    <div
                      className={`rounded-xl px-3 py-2 border ${
                        node.isCompanion
                          ? 'bg-emerald-500/10 border-emerald-400/35'
                          : 'bg-[#131C31] border-slate-500/20'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300">
                          {node.connector}
                        </span>
                        <span className="text-sm font-bold text-[#F8FAFC]">{node.narrator}</span>
                        {node.isCompanion && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                            {isArabic ? 'الصحابي' : 'Companion'}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}

                {/* Terminal Node: The Prophet ﷺ */}
                <li className="relative">
                  <span className="absolute -right-[23px] top-2.5 w-3.5 h-3.5 rounded-full bg-amber-300 border-2 border-amber-100" />
                  <div className="rounded-xl px-3 py-2 bg-amber-500/15 border border-amber-400/45 flex items-center gap-2">
                    <span className="text-xs font-black text-amber-200">
                      النبي محمد ﷺ
                    </span>
                    {parsed.anchorMatched && (
                      <span className="text-[11px] font-bold text-amber-100/80">
                        ({parsed.anchorMatched})
                      </span>
                    )}
                  </div>
                </li>
              </ol>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#0B1120] border border-slate-500/25 p-3.5 text-xs font-bold text-slate-300">
              {isArabic
                ? 'هذا الحديث معروض بنصه الكامل المتصل دون تقسيم إضافي.'
                : 'This hadith is displayed in full without an inline chain split.'}
            </div>
          )}

          {/* Complete Verbatim Unedited Arabic Text */}
          <div className="rounded-2xl bg-[#0B1120] border border-slate-500/25 p-4">
            <div className="text-xs font-black text-slate-400 mb-2">
              {isArabic
                ? 'النص الكامل للحديث ( verbatim دون أي تعديل )'
                : 'Complete Verbatim Arabic Text (Unedited)'}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="text-slate-100 select-text break-words"
              style={{
                fontFamily: "'Amiri', 'Readex Pro', serif",
                fontSize: `${Math.max(17, matnFontPx - 2)}px`,
                lineHeight: 1.95,
              }}
            >
              {parsed.originalText}
            </p>
          </div>

          {/* Book / Section Reference */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-400 px-1">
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
    </article>
  );
};
