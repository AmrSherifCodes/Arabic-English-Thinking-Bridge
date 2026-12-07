// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import { DualSpeedAudio } from '../components/DualSpeedAudio';
import { ArabicPhraseAssist } from '../components/ArabicPhraseAssist';

const DICTIONARY_STARTER_CATEGORIES = [
  { id: 'greetings', ar: '👋 تحيات', en: '👋 Greetings', query: 'hello' },
  { id: 'water', ar: '💧 طعام وشراب', en: '💧 Food & Drink', query: 'water' },
  { id: 'travel', ar: '✈️ سفر', en: '✈️ Travel', query: 'airport' },
  { id: 'work', ar: '💼 بيئة العمل', en: '💼 Work', query: 'meeting' },
  { id: 'daily', ar: '🏠 يوميات', en: '🏠 Daily', query: 'time' },
];

export interface DictionaryViewProps {
  onBack: () => void;
  isArabic: boolean;
  targetLang: string;
}

/**
 * Offline-first deduplicated Talking Dictionary with starter category chips,
 * recent query persistence, and dual-speed audio (1.0x + 🐢 0.75x).
 */
export function DictionaryView({ onBack, isArabic, targetLang }: DictionaryViewProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tb.recentDictQueries.v10');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 6) : ['hello', 'thank', 'water'];
    } catch {
      return ['hello', 'thank', 'water'];
    }
  });

  useEffect(() => {
    let active = true;
    import('../data/dictionaries')
      .then(({ getTargetDictionaryAsync }) => getTargetDictionaryAsync(targetLang))
      .catch(() => {
        if (active) setResults([]);
      });
    return () => {
      active = false;
    };
  }, [targetLang]);

  useEffect(() => {
    let active = true;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = window.setTimeout(() => {
      import('../data/dictionaries')
        .then(({ searchTargetDictionaryAsync }) =>
          searchTargetDictionaryAsync(trimmed, targetLang as any, 'ar', 30).then((res) => {
            if (!active) return;
            // Deduplicate by normalized display word so "hello" never appears multiple times
            const seen = new Set<string>();
            const deduped: any[] = [];
            for (const entry of res) {
              const rawWord = (entry.word || entry.term || entry.germanWord || entry.arabicWord || '').trim();
              const normKey = rawWord.toLowerCase().replace(/[.,!?;:()]/g, '').trim();
              if (!normKey || seen.has(normKey)) continue;
              seen.add(normKey);
              deduped.push(entry);
              if (deduped.length >= 15) break;
            }
            setResults(deduped);
            setLoading(false);
            if (deduped.length > 0 && trimmed.length >= 2) {
              setRecentQueries((prev) => {
                const next = [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
                try {
                  localStorage.setItem('tb.recentDictQueries.v10', JSON.stringify(next));
                } catch {
                  // Ignore storage errors
                }
                return next;
              });
            }
          })
        )
        .catch(() => {
          if (active) {
            setResults([]);
            setLoading(false);
          }
        });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, targetLang]);

  return (
    <div
      className="min-h-[100dvh] pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b px-4 sm:px-6 pb-3 pt-safe"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="px-4 py-2 min-h-[52px] rounded-2xl border font-black text-sm cursor-pointer shrink-0 whitespace-nowrap"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fever)' }}
          >
            {isArabic ? '→ رجوع' : '← Back'}
          </button>
          <h2 className="text-base font-black leading-snug break-words" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'القاموس الناطق' : 'Talking Dictionary'}
          </h2>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
        {/* Live Search Bar */}
        <div
          className="p-4 rounded-3xl border space-y-3 shadow-xl"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <label className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? `ابحث عن أي كلمة (${TARGET_LANGUAGE_META[targetLang as keyof typeof TARGET_LANGUAGE_META]?.nameAr || targetLang} أو عربي) بدون إنترنت:`
              : 'Search offline dictionary (instant, zero internet):'}
          </label>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isArabic ? 'اكتب كلمة للبحث (مثل: hello, water, سلام)...' : 'Type to search...'}
              className="w-full px-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[var(--fever)]"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isArabic ? 'مسح البحث' : 'Clear search'}
                className="absolute end-1 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Results List or Quick-Tap Starter Categories & Recent Words */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 font-bold text-sm" style={{ color: 'var(--fever)' }}>
              {isArabic ? 'جاري البحث في القاموس المحلي...' : 'Searching offline dictionary...'}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {results
                .map((entry) => {
                  const rawWord = String(entry.word || entry.term || entry.germanWord || entry.arabicWord || '').trim();
                  const isWordArabic = /[\u0600-\u06FF]/.test(rawWord);
                  const enMeaning = String(entry.englishTranslation || (!isWordArabic ? rawWord : entry.translation) || '').trim();
                  const arMeaning = isWordArabic
                    ? String(entry.arabicWord || rawWord).trim()
                    : String(entry.arabicTranslation || entry.arabicWord || entry.translationAr || entry.translation || '').trim();
                  const translation = isArabic ? arMeaning : enMeaning;
                  const rawPhonetic = String(entry.phoneticAr || entry.phonetic || entry.reading || entry.romaji || '').trim();
                  const wLower = rawWord.toLowerCase();
                  const pLower = rawPhonetic.toLowerCase();
                  const phonetic =
                    rawPhonetic &&
                    pLower !== wLower &&
                    pLower !== `[${wLower}]` &&
                    pLower !== `(${wLower})` &&
                    pLower !== `([${wLower}])` &&
                    !/^\[.*\]$/.test(rawPhonetic)
                      ? rawPhonetic
                      : '';
                  const queryLower = query.trim().toLowerCase();
                  const enSenses = enMeaning
                    .split(/[;,]/)
                    .map((s: string) => s.replace(/\([^)]*\)/g, '').replace(/^to\s+/i, '').trim())
                    .filter(Boolean);
                  const matchingEnSense =
                    enSenses.find((s: string) => s.toLowerCase() === queryLower) ||
                    enSenses.find((s: string) => s.toLowerCase().includes(queryLower)) ||
                    enSenses[0] ||
                    rawWord;
                  const audioText =
                    targetLang === 'en' && isWordArabic && enMeaning
                      ? matchingEnSense
                      : rawWord.replace(/\s*\([^)]*\)/g, '').trim();
                  const displayWord = targetLang === 'en' && isWordArabic ? audioText : rawWord;
                  const hasCorruptChars = /[\uFFFD\u0000-\u001F\u007F-\u009F\uE000-\uF8FF]/.test(
                    `${displayWord}${translation}${phonetic}`
                  );
                  if (!displayWord || !translation || hasCorruptChars) return null;
                  if (displayWord.toLowerCase() === translation.toLowerCase()) return null;
                  return { displayWord, translation, phonetic, audioText };
                })
                .filter((item): item is NonNullable<typeof item> => item !== null)
                .map((item, idx) => (
                  <div
                    key={`${item.displayWord}-${idx}`}
                    data-testid="dictionary-result-card"
                    className="p-4 rounded-2xl border shadow-md flex items-center justify-between gap-4"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <div className="space-y-1 text-start min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-base font-sans" style={{ color: 'var(--fever)' }} dir="ltr">
                          {item.displayWord}
                        </span>
                        {item.phonetic && <span className="text-xs font-medium" style={{ color: 'var(--gold)' }}>({item.phonetic})</span>}
                      </div>
                      <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>{item.translation}</p>
                      {!isArabic && item.translation && <ArabicPhraseAssist phrase={item.translation} compact />}
                    </div>
                    <div className="shrink-0">
                      <DualSpeedAudio text={item.audioText} showLabels={false} targetLang={targetLang} isArabic={isArabic} />
                    </div>
                  </div>
                ))}
            </div>
          ) : query.trim() ? (
            <div
              className="p-6 rounded-3xl border text-center space-y-2"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)' }}
            >
              <p className="text-sm font-bold" style={{ color: 'var(--gold)' }}>
                {isArabic
                  ? 'مش لاقي الكلمة دي في القاموس المحلي حالياً — جرّب كلمة أبسط أو بدون تشكيل'
                  : 'No local match found — try a simpler root word.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Starter Categories */}
              <div
                className="p-4 rounded-3xl border space-y-3 text-start"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <h3 className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'تصنيفات سريعة للبدء' : 'Starter Categories'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {DICTIONARY_STARTER_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setQuery(cat.query)}
                      className="min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs font-black cursor-pointer transition active:scale-95 hover:border-[var(--accent)]"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                    >
                      {isArabic ? cat.ar : cat.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Words Chips */}
              {recentQueries.length > 0 && (
                <div
                  className="p-4 rounded-3xl border space-y-3 text-start"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <h3 className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'كلمات بحثت عنها مؤخراً' : 'Recent Words'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {recentQueries.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setQuery(w)}
                        className="min-h-[48px] px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer transition active:scale-95"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
