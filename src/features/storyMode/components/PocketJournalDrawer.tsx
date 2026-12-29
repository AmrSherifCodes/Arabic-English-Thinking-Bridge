// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo } from 'react';
import { Bookmark, Trash2, Volume2, X } from 'lucide-react';
import { speakText } from '../../../utils/offlineTts';
import type { StoryJournalEntry } from '../types';
import { getArticleBadgeStyle, groupJournalEntries } from '../storyEngine';

export interface PocketJournalDrawerProps {
  open: boolean;
  entries: StoryJournalEntry[];
  speechRate: number;
  onClose: () => void;
  onRemoveEntry: (entryId: string) => void;
}

export const PocketJournalDrawer: React.FC<PocketJournalDrawerProps> = ({
  open,
  entries,
  speechRate,
  onClose,
  onRemoveEntry,
}) => {
  const grouped = useMemo(() => groupJournalEntries(entries), [entries]);

  if (!open) return null;

  return (
    <div
      data-testid="story-journal-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="مذكرة المسافر"
      dir="rtl"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88dvh] rounded-t-3xl sm:rounded-3xl border shadow-2xl flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-9 h-9 rounded-2xl border flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
            >
              <Bookmark size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-black truncate" style={{ color: 'var(--ink)' }}>
                مذكرة المسافر 📌
              </h2>
              <p className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                كلماتك المحفوظة من الحلقات ({entries.length} كلمة)
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="story-journal-close-btn"
            onClick={onClose}
            aria-label="إغلاق المذكرة"
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {grouped.length === 0 ? (
            <div
              className="rounded-3xl border p-6 text-center space-y-2"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
            >
              <div className="text-3xl">📌</div>
              <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                مذكرتك فاضية دلوقتي
              </p>
              <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                اضغط على أي كلمة أثناء الحوار، وبعدين اضغط &quot;احفظ في مذكرتي 📌&quot; عشان تراجعها هنا بصوت ناطق!
              </p>
            </div>
          ) : (
            grouped.map((cityGroup) => (
              <div key={cityGroup.lang} className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--fever)' }}>
                  <span>{cityGroup.flag}</span>
                  <span>{cityGroup.cityAr}</span>
                </div>

                {cityGroup.episodes.map((epGroup) => (
                  <div
                    key={epGroup.episodeId}
                    className="rounded-2xl border p-3 space-y-2"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    <div className="text-[11px] font-black" style={{ color: 'var(--gold)' }}>
                      {epGroup.band} · {epGroup.episodeTitleAr}
                    </div>

                    <div className="space-y-2">
                      {epGroup.items.map((item) => (
                        <div
                          key={item.id}
                          data-testid={`story-journal-item-${item.id}`}
                          className="rounded-xl border p-2.5 space-y-1.5"
                          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span dir="ltr" className="text-sm font-black" style={{ color: 'var(--fever)' }}>
                                {item.word}
                              </span>
                              {item.grammarBadge && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${getArticleBadgeStyle(
                                    item.articleGender
                                  )}`}
                                >
                                  {item.grammarBadge}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => void speakText(item.word, cityGroup.ttsLang, speechRate)}
                                aria-label="نطق الكلمة"
                                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--fever-soft)',
                                  borderColor: 'var(--fever)',
                                  color: 'var(--fever)',
                                }}
                              >
                                <Volume2 size={16} />
                              </button>
                              <button
                                type="button"
                                data-testid={`story-journal-remove-${item.id}`}
                                onClick={() => onRemoveEntry(item.id)}
                                aria-label="حذف من المذكرة"
                                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--danger-soft)',
                                  borderColor: 'var(--danger)',
                                  color: 'var(--danger)',
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
                            {item.meaningAr}
                          </p>
                          <div
                            className="flex items-center justify-between gap-2 pt-1 border-t"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            <span
                              dir="ltr"
                              className="text-left text-[11px] font-bold truncate"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              &ldquo;{item.quoteTarget}&rdquo;
                            </span>
                            <button
                              type="button"
                              onClick={() => void speakText(item.quoteTarget, cityGroup.ttsLang, speechRate)}
                              className="min-h-[48px] px-2.5 text-[11px] font-black shrink-0 cursor-pointer"
                              style={{ color: 'var(--accent)' }}
                            >
                              اسمع الجملة 🔊
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
