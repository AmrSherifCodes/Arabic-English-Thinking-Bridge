// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState, useEffect, useMemo, useRef } from 'react';
import { Bookmark, BookmarkCheck, Mic, MicOff, Search, X } from 'lucide-react';
import { TARGET_LANGUAGE_META } from '../data/languages';
import { DualSpeedAudio } from '../components/DualSpeedAudio';
import { ArabicPhraseAssist } from '../components/ArabicPhraseAssist';
import { getPhrasePhoneticAr } from '../utils/arabicPhonetics';
import { normalizeWordKey, useWordBank } from '../utils/wordBank';
import { haptics } from '../utils/haptics';

const DICTIONARY_STARTER_SUGGESTIONS = [
  { ar: 'أهلاً', en: 'hello', query: 'أهلاً' },
  { ar: 'مية', en: 'water', query: 'water' },
  { ar: 'شكراً', en: 'thanks', query: 'thank' },
];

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
  embeddedInShell?: boolean;
}

/**
 * Offline-first deduplicated Talking Dictionary with starter category chips,
 * recent query persistence, and dual-speed audio (1.0x + 🐢 0.75x).
 */
export function DictionaryView({
  onBack,
  isArabic,
  targetLang,
  embeddedInShell = false,
}: DictionaryViewProps) {
  const [query, setQuery] = useState('');
  const [searchTrigger, setSearchTrigger] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { words: savedWords, unlockWord } = useWordBank();
  const savedKeySet = useMemo(() => new Set(savedWords.map((w) => w.id)), [savedWords]);
  const [listening, setListening] = useState(false);
  const supportsVoiceSearch =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tb.recentDictQueries.v10');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((q) => typeof q === 'string' && q.trim()).slice(0, 6) : [];
    } catch {
      return [];
    }
  });

  const handleVoiceSearch = () => {
    if (!supportsVoiceSearch || listening) return;
    try {
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
      if (!SpeechRec) return;
      const rec = new SpeechRec();
      rec.lang = isArabic ? 'ar-EG' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      rec.onresult = (event: any) => {
        const transcript = String(event?.results?.[0]?.[0]?.transcript || '').trim();
        if (transcript) setQuery(transcript);
        setListening(false);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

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
  }, [query, targetLang, searchTrigger]);

      const mapped = results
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
      const cleanRawPhonetic =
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
      const phonetic =
        cleanRawPhonetic ||
        (isArabic && targetLang === 'en' && /[A-Za-z]/.test(displayWord) ? getPhrasePhoneticAr(displayWord) : '');
      const hasCorruptChars = /[\uFFFD\u0000-\u001F\u007F-\u009F\uE000-\uF8FF]/.test(
        `${displayWord}${translation}${phonetic}`
      );
      if (!displayWord || !translation || hasCorruptChars) return null;
      if (displayWord.toLowerCase() === translation.toLowerCase()) return null;
      return { displayWord, translation, phonetic, audioText };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Final post-mapping deduplication by normalized displayWord so "hello" never duplicates
  const filteredResults = (() => {
    const seen = new Set<string>();
    const out: typeof mapped = [];
    for (const item of mapped) {
      const key = item.displayWord.toLowerCase().replace(/[.,!?;:()]/g, '').trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  })();

  return (
    <div
      className={
        embeddedInShell
          ? 'w-full max-w-2xl mx-auto flex flex-col space-y-4 pb-6'
          : 'min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col'
      }
      style={{ backgroundColor: embeddedInShell ? 'transparent' : 'var(--bg)', color: 'var(--ink)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <header
        className={
          embeddedInShell
            ? 'w-full border-b pb-3'
            : 'shrink-0 sticky top-0 z-40 backdrop-blur-md border-b px-4 sm:px-6 pb-3 pt-safe'
        }
        style={{
          backgroundColor: embeddedInShell ? 'transparent' : 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => {
              haptics.tap();
              onBack();
            }}
            className="px-4 py-2 min-h-[48px] rounded-2xl border font-black text-sm cursor-pointer shrink-0 whitespace-nowrap tb-pressable"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fever)' }}
          >
            {isArabic ? '→ رجوع' : '← Back'}
          </button>
          <h1 className="text-base sm:text-lg font-black leading-snug break-words" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'القاموس الناطق' : 'Talking Dictionary'}
          </h1>
          <div className="w-[72px] shrink-0" aria-hidden="true" />
        </div>
      </header>

      <div className={embeddedInShell ? 'w-full' : 'flex-1 min-h-0 overflow-y-auto overflow-x-clip pb-safe'}>
      <div className={embeddedInShell ? 'w-full space-y-5' : 'max-w-2xl mx-auto p-4 sm:p-6 space-y-5'}>
        {/* Live Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            haptics.tap();
            if (!query.trim()) {
              inputRef.current?.focus();
              return;
            }
            setSearchTrigger((n) => n + 1);
          }}
          className="p-4 rounded-3xl border space-y-3 shadow-xl scroll-mt-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <label htmlFor="dictionary-search-input" className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? `ابحث عن أي كلمة (${TARGET_LANGUAGE_META[targetLang as keyof typeof TARGET_LANGUAGE_META]?.nameAr || targetLang} أو عربي) بدون إنترنت:`
              : 'Search offline dictionary (instant, zero internet):'}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <input
                id="dictionary-search-input"
                ref={inputRef}
                type="text"
                dir="auto"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isArabic ? 'اكتب كلمة للبحث (مثل: أهلاً، مية، hello)...' : 'Type to search...'}
                className="w-full min-h-[48px] ps-4 pe-12 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[var(--fever)]"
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
            <button
              type="submit"
              data-testid="dictionary-search-submit-btn"
              aria-label={isArabic ? 'بحث' : 'Search'}
              className="min-h-[48px] min-w-[48px] px-4 rounded-2xl border-b-[3px] active:translate-y-[2px] active:border-b-0 transition-transform duration-75 font-black text-xs inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                borderBottomColor: 'var(--accent-lip)',
                color: 'var(--accent-ink)',
              }}
            >
              <Search size={16} className="shrink-0" />
              <span className="hidden min-[400px]:inline">{isArabic ? 'بحث' : 'Search'}</span>
            </button>
            {supportsVoiceSearch && (
              <button
                type="button"
                data-testid="dictionary-voice-search-btn"
                onClick={handleVoiceSearch}
                aria-label={isArabic ? 'ابحث بصوتك' : 'Voice search'}
                className={`min-h-[48px] min-w-[48px] px-3 rounded-2xl border font-black text-xs inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition active:scale-95 ${
                  listening ? 'ring-2 ring-[var(--accent)] animate-pulse' : ''
                }`}
                style={{
                  backgroundColor: listening ? 'var(--accent)' : 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: listening ? 'var(--accent-ink)' : 'var(--accent)',
                }}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
                <span className="hidden sm:inline">{isArabic ? (listening ? 'بسمعك...' : 'صوت') : (listening ? 'Listening...' : 'Voice')}</span>
              </button>
            )}
          </div>
        </form>

        {/* Results List or Quick-Tap Starter Categories & Recent Words */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 font-bold text-sm" style={{ color: 'var(--fever)' }}>
              {isArabic ? 'جاري البحث في القاموس المحلي...' : 'Searching offline dictionary...'}
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {filteredResults.map((item, idx) => {
                const isSaved = savedKeySet.has(normalizeWordKey(item.displayWord, targetLang));
                return (
                  <div
                    key={`${item.displayWord}-${idx}`}
                    data-testid="dictionary-result-card"
                    className="p-4 rounded-2xl border shadow-md flex flex-col gap-3"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-1 text-start min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-base font-sans break-words" style={{ color: 'var(--fever)' }} dir="ltr">
                            {item.displayWord}
                          </span>
                          {item.phonetic && <span className="text-xs font-bold break-words" style={{ color: 'var(--gold)' }}>({item.phonetic})</span>}
                        </div>
                        <p className="text-sm font-bold leading-relaxed break-words" style={{ color: 'var(--ink)' }}>{item.translation}</p>
                        {!isArabic && item.translation && <ArabicPhraseAssist phrase={item.translation} compact />}
                      </div>
                      <div className="shrink-0">
                        <DualSpeedAudio text={item.audioText} showLabels={false} targetLang={targetLang} isArabic={isArabic} />
                      </div>
                    </div>
                    <div className="flex items-center justify-end border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
                      <button
                        type="button"
                        data-testid="dictionary-save-word-btn"
                        disabled={isSaved}
                        onClick={() =>
                          unlockWord({
                            word: item.displayWord,
                            translationAr: item.translation,
                            targetLang,
                          })
                        }
                        className="min-h-[48px] px-4 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition active:scale-95 disabled:opacity-75"
                        style={
                          isSaved
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                        }
                      >
                        {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        <span>
                          {isSaved
                            ? isArabic
                              ? 'محفوظة في بنك الكلمات'
                              : 'Saved in Word Bank'
                            : isArabic
                              ? '🔖 احفظ في بنك الكلمات'
                              : 'Save to Word Bank'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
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

              {/* Recent Words Chips OR Starter Suggestions on Fresh Load */}
              {recentQueries.length > 0 ? (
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
              ) : (
                <div
                  className="p-4 rounded-3xl border space-y-3 text-start"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <h3 className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'جرّب البحث عن كلمة:' : 'Try searching for:'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {DICTIONARY_STARTER_SUGGESTIONS.map((chip) => (
                      <button
                        key={chip.query}
                        type="button"
                        onClick={() => setQuery(chip.query)}
                        className="min-h-[48px] px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer transition active:scale-95"
                        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                      >
                        {isArabic ? chip.ar : chip.en}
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
    </div>
  );
}
