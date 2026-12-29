// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  GitCompareArrows,
  Palette,
  Play,
  Repeat,
  Sparkles,
  X,
} from 'lucide-react';
import type { QuranAyah, SurahMeta } from './hifzEngine';
import {
  analyzeAyahTokens,
  getMutashabihatForAyah,
  type MutashabihatPair,
  type WaqfMarkInfo,
} from './hifzEngine';
import type { HifzHighlightColor } from './mushafHighlights';

export interface AyahActionSheetProps {
  isOpen: boolean;
  surahMeta: SurahMeta | undefined;
  ayah: QuranAyah | null;
  currentHighlight: HifzHighlightColor | null;
  isBookmarked: boolean;
  isArabic: boolean;
  onClose: () => void;
  onSetHighlight: (color: HifzHighlightColor | null) => void;
  onStartMuqriRange: (surahNumber: number, startAyah: number, endAyah: number) => void;
  onPlaySingleAyah: (surahNumber: number, ayahNumber: number) => void;
  onToggleBookmark: () => void;
  onOpenMutashabihat: (pairs: MutashabihatPair[]) => void;
  onInspectWaqf: (waqf: WaqfMarkInfo) => void;
}

export const AyahActionSheet: React.FC<AyahActionSheetProps> = ({
  isOpen,
  surahMeta,
  ayah,
  currentHighlight,
  isBookmarked,
  isArabic,
  onClose,
  onSetHighlight,
  onStartMuqriRange,
  onPlaySingleAyah,
  onToggleBookmark,
  onOpenMutashabihat,
  onInspectWaqf,
}) => {
  const [rangeEndOffset, setRangeEndOffset] = useState<number>(0);
  const [showTafsir, setShowTafsir] = useState(false);

  if (!isOpen || !ayah || !surahMeta) return null;

  const maxAyah = surahMeta.ayahCount;
  const endAyah = Math.min(maxAyah, ayah.numberInSurah + rangeEndOffset);
  const mutashabihatPairs = getMutashabihatForAyah(surahMeta.number, ayah.numberInSurah);
  const tokens = analyzeAyahTokens(ayah.textUthmani);
  const waqfTokens = tokens.filter((t) => t.waqf);

  return (
    <div
      data-testid="ayah-action-sheet"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[140] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[82dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border p-4 sm:p-5 pb-safe space-y-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--qs-surface, var(--surface))',
          borderColor: 'var(--qs-border, var(--border))',
          color: 'var(--qs-ink, var(--ink))',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-xs font-black" style={{ color: 'var(--qs-gold, var(--gold))' }}>
              {isArabic
                ? `سورة ${surahMeta.nameAr} · آية ${ayah.numberInSurah} · صفحة ${ayah.page}`
                : `${surahMeta.nameEn} · Ayah ${ayah.numberInSurah} · Page ${ayah.page}`}
            </span>
            <p
              dir="rtl"
              className="text-base sm:text-lg font-bold leading-relaxed mt-1 truncate"
              style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}
            >
              {ayah.textUthmani}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[44px] min-w-[44px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 1. Color-Coded Hifz Highlighting */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--qs-ink-muted, var(--ink-muted))' }}>
            <Palette size={14} />
            <span>{isArabic ? 'تلوين خريطة الحفظ على المصحف:' : 'Hifz Map Highlight:'}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              data-testid="highlight-focus-btn"
              onClick={() => onSetHighlight(currentHighlight === 'focus' ? null : 'focus')}
              className="min-h-[44px] px-2 rounded-xl border text-xs font-black cursor-pointer transition"
              style={
                currentHighlight === 'focus'
                  ? { backgroundColor: 'rgba(245, 158, 11, 0.28)', borderColor: '#F59E0B', color: '#F59E0B' }
                  : { backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }
              }
            >
              🟠 {isArabic ? 'تركيز' : 'Focus'}
            </button>
            <button
              type="button"
              data-testid="highlight-reviewing-btn"
              onClick={() => onSetHighlight(currentHighlight === 'reviewing' ? null : 'reviewing')}
              className="min-h-[44px] px-2 rounded-xl border text-xs font-black cursor-pointer transition"
              style={
                currentHighlight === 'reviewing'
                  ? { backgroundColor: 'rgba(56, 189, 248, 0.26)', borderColor: '#38BDF8', color: '#38BDF8' }
                  : { backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }
              }
            >
              🔵 {isArabic ? 'مراجعة' : 'Review'}
            </button>
            <button
              type="button"
              data-testid="highlight-mastered-btn"
              onClick={() => onSetHighlight(currentHighlight === 'mastered' ? null : 'mastered')}
              className="min-h-[44px] px-2 rounded-xl border text-xs font-black cursor-pointer transition"
              style={
                currentHighlight === 'mastered'
                  ? { backgroundColor: 'rgba(16, 185, 129, 0.26)', borderColor: '#10B981', color: '#10B981' }
                  : { backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }
              }
            >
              🟢 {isArabic ? 'متقن' : 'Mastered'}
            </button>
            <button
              type="button"
              onClick={() => onSetHighlight(null)}
              disabled={!currentHighlight}
              className="min-h-[44px] px-2 rounded-xl border text-xs font-bold cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }}
            >
              {isArabic ? 'مسح' : 'Clear'}
            </button>
          </div>
        </div>

        {/* 2. Deterministic Muqri Loop (2-Play -> Gap -> 3rd Confirm) + Range Chaining */}
        <div
          className="p-3.5 rounded-2xl border space-y-3"
          style={{ backgroundColor: 'var(--qs-bg, var(--bg))', borderColor: 'var(--qs-border, var(--border))' }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black flex items-center gap-1.5" style={{ color: 'var(--qs-accent, var(--accent))' }}>
              <Repeat size={14} />
              <span>{isArabic ? 'مقرئ الحفظ الذكي (٢ سماع ← فجوة صامتة ← ٣ تأكيد)' : 'Muqri Loop (2-Play → Silent Gap → 3rd Confirm)'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold" style={{ color: 'var(--qs-ink-muted, var(--ink-muted))' }}>
              {isArabic ? 'نطاق التكرار:' : 'Range:'}
            </span>
            {[0, 2, 4, 9].map((offset) => {
              const targetEnd = Math.min(maxAyah, ayah.numberInSurah + offset);
              const active = rangeEndOffset === offset;
              return (
                <button
                  key={offset}
                  type="button"
                  onClick={() => setRangeEndOffset(offset)}
                  className="min-h-[36px] px-2.5 rounded-xl border text-xs font-black cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: 'var(--qs-accent, var(--accent))', color: 'var(--qs-accent-ink, var(--accent-ink))', borderColor: 'var(--qs-accent, var(--accent))' }
                      : { backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }
                  }
                >
                  {offset === 0
                    ? (isArabic ? 'هذه الآية' : 'Single')
                    : `${ayah.numberInSurah}–${targetEnd}`}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="ayah-sheet-start-muqri"
              onClick={() => {
                onStartMuqriRange(surahMeta.number, ayah.numberInSurah, endAyah);
                onClose();
              }}
              className="min-h-[48px] px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--qs-accent, var(--accent))', color: 'var(--qs-accent-ink, var(--accent-ink))' }}
            >
              <Repeat size={15} />
              <span>{isArabic ? 'ابدأ حلقة المقرئ' : 'Start Muqri Loop'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlaySingleAyah(surahMeta.number, ayah.numberInSurah);
                onClose();
              }}
              className="min-h-[48px] px-3 rounded-xl border font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }}
            >
              <Play size={15} />
              <span>{isArabic ? 'استمع للآية' : 'Play Ayah'}</span>
            </button>
          </div>
        </div>

        {/* 3. Quick Study Tools: Tafsir, Mutashabihat, Waqf, Bookmark */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowTafsir((v) => !v)}
            className="min-h-[44px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }}
          >
            <BookOpen size={14} />
            <span>{isArabic ? 'التفسير الميسر' : 'Tafsir'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            className="min-h-[44px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer"
            style={
              isBookmarked
                ? { backgroundColor: 'var(--qs-gold-soft, var(--gold-soft))', borderColor: 'var(--qs-gold, var(--gold))', color: 'var(--qs-gold, var(--gold))' }
                : { backgroundColor: 'var(--qs-surface-alt, var(--surface-2))', borderColor: 'var(--qs-border, var(--border))' }
            }
          >
            <Bookmark size={14} />
            <span>{isBookmarked ? (isArabic ? 'محفوظة' : 'Saved') : (isArabic ? 'حفظ الآية' : 'Bookmark')}</span>
          </button>

          {mutashabihatPairs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onOpenMutashabihat(mutashabihatPairs);
                onClose();
              }}
              className="min-h-[44px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--qs-gold-soft, var(--gold-soft))', borderColor: 'var(--qs-gold, var(--gold))', color: 'var(--qs-gold, var(--gold))' }}
            >
              <GitCompareArrows size={14} />
              <span>{isArabic ? `متشابهات (${mutashabihatPairs.length})` : `Similar (${mutashabihatPairs.length})`}</span>
            </button>
          )}

          {waqfTokens.map((tok, i) => (
            <button
              key={`${tok.word}-${i}`}
              type="button"
              onClick={() => {
                if (tok.waqf) onInspectWaqf(tok.waqf);
              }}
              className="min-h-[44px] px-3 rounded-xl border text-xs font-black flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--qs-accent-soft, var(--accent-soft))', borderColor: 'var(--qs-accent, var(--accent))', color: 'var(--qs-accent, var(--accent))' }}
            >
              <Sparkles size={13} />
              <span>{isArabic ? `وقف (${tok.word})` : `Waqf (${tok.word})`}</span>
            </button>
          ))}
        </div>

        {showTafsir && (
          <div
            className="p-3.5 rounded-2xl border space-y-1.5 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--qs-bg, var(--bg))', borderColor: 'var(--qs-border, var(--border))' }}
          >
            <p dir="rtl" className="font-semibold">
              {ayah.tafsirMuyassar}
            </p>
            {ayah.translationEn && (
              <p dir="ltr" className="pt-1.5 border-t opacity-80" style={{ borderColor: 'var(--qs-border, var(--border))' }}>
                {ayah.translationEn}
              </p>
            )}
            <p
              className="pt-1.5 border-t text-[10px] opacity-70"
              style={{ borderColor: 'var(--qs-border, var(--border))', color: 'var(--qs-ink-muted, var(--ink-muted))' }}
            >
              {isArabic
                ? 'Source: QuranEnc.com — التفسير الميسر (ar.muyassar) و Saheeh International (en.sahih). النص القرآني معروض دون تعديل.'
                : 'Source: QuranEnc.com — Tafsir al-Muyassar (ar.muyassar) & Saheeh International (en.sahih). Quran text is displayed unchanged.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
