// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  ArrowLeftRight,
  BookmarkPlus,
  Check,
  Download,
  Loader2,
  Mic,
  Plane,
  RotateCw,
  Send,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { TargetLanguage } from '../types';
import {
  TRAVEL_SURVIVAL_CATEGORIES,
  type ModelStatusResult,
  type TranslatorLangCode,
  type TravelCategoryMeta,
  deleteLocalTranslatorModel,
  downloadLocalTranslatorModel,
  getLocalTranslatorModelStatus,
  normalizeTranslatorLang,
  translateLocally,
} from '../native/localTranslator';
import { listenOnceForSpeech, stopActiveSpeechListening } from '../native/travelSpeech';
import { speakUnified } from '../utils/offlineTts';
import { unlockWordInBank, playPentatonicChime } from '../utils/wordBank';
import { haptics } from '../utils/haptics';

interface LiveTranslatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetLang: TargetLanguage;
  isArabic?: boolean;
  onToast?: (msg: string) => void;
}

const LANG_META: Record<
  TranslatorLangCode,
  { codeUpper: string; flag: string; nativeLabel: string; arLabel: string; speakPrompt: string }
> = {
  en: { codeUpper: 'EN', flag: '🇬🇧', nativeLabel: 'English', arLabel: 'الإنجليزية', speakPrompt: 'Speak English' },
  de: { codeUpper: 'DE', flag: '🇩🇪', nativeLabel: 'Deutsch', arLabel: 'الألمانية', speakPrompt: 'Speak Deutsch' },
  es: { codeUpper: 'ES', flag: '🇪🇸', nativeLabel: 'Español', arLabel: 'الإسبانية', speakPrompt: 'Speak Español' },
  it: { codeUpper: 'IT', flag: '🇮🇹', nativeLabel: 'Italiano', arLabel: 'الإيطالية', speakPrompt: 'Speak Italiano' },
  fr: { codeUpper: 'FR', flag: '🇫🇷', nativeLabel: 'Français', arLabel: 'الفرنسية', speakPrompt: 'Speak Français' },
  ar: { codeUpper: 'AR', flag: '🇪🇬', nativeLabel: 'العربية', arLabel: 'العربية', speakPrompt: 'اتكلم عربي' },
};

const TARGET_PICKER_ORDER: readonly TranslatorLangCode[] = ['en', 'de', 'fr', 'es', 'it'];

export const LiveTranslatorModal: React.FC<LiveTranslatorModalProps> = ({
  isOpen,
  onClose,
  targetLang,
  isArabic = true,
  onToast,
}) => {
  const isNative = Capacitor.isNativePlatform();

  const initialUserLang: TranslatorLangCode = targetLang === 'ar' ? 'en' : 'ar';
  const initialStrangerLang: TranslatorLangCode =
    targetLang === 'ar' ? 'ar' : normalizeTranslatorLang(targetLang);

  const [userLang, setUserLang] = useState<TranslatorLangCode>(initialUserLang);
  const [strangerLang, setStrangerLang] = useState<TranslatorLangCode>(initialStrangerLang);
  const [flipStrangerSide, setFlipStrangerSide] = useState(false);
  const [activeCategory, setActiveCategory] = useState<TravelCategoryMeta['id']>('emergency');

  const [modelStatus, setModelStatus] = useState<ModelStatusResult | null>(null);
  const [isDownloadingModel, setIsDownloadingModel] = useState(false);

  const [userText, setUserText] = useState('');
  const [strangerText, setStrangerText] = useState('');
  const [typedInput, setTypedInput] = useState('');
  const [listeningSide, setListeningSide] = useState<'user' | 'stranger' | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [lastEngine, setLastEngine] = useState<string>('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savedToastKey, setSavedToastKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (targetLang === 'ar') {
      setUserLang('en');
      setStrangerLang('ar');
    } else {
      setUserLang('ar');
      setStrangerLang(normalizeTranslatorLang(targetLang));
    }
  }, [isOpen, targetLang]);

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

  const refreshModelStatus = useCallback(async (src: TranslatorLangCode, tgt: TranslatorLangCode) => {
    const status = await getLocalTranslatorModelStatus({ sourceLang: src, targetLang: tgt });
    setModelStatus(status);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void refreshModelStatus(userLang, strangerLang);
  }, [isOpen, userLang, strangerLang, refreshModelStatus]);

  useEffect(() => {
    if (!isOpen) {
      void stopActiveSpeechListening();
      setListeningSide(null);
    }
  }, [isOpen]);

  const userMeta = LANG_META[userLang];
  const strangerMeta = LANG_META[strangerLang];

  const activeCategoryMeta = useMemo(
    () => TRAVEL_SURVIVAL_CATEGORIES.find((c) => c.id === activeCategory) || TRAVEL_SURVIVAL_CATEGORIES[0],
    [activeCategory]
  );

  const quickPhrases = useMemo(
    () => (userLang === 'ar' ? activeCategoryMeta.phrasesAr : activeCategoryMeta.phrasesEn),
    [userLang, activeCategoryMeta]
  );

  const speakPhrase = useCallback((text: string, lang: TranslatorLangCode, rate = 1.0) => {
    if (!text.trim()) return;
    void speakUnified({ text, lang, rate });
  }, []);

  const runTranslation = useCallback(
    async (text: string, fromSide: 'user' | 'stranger') => {
      const clean = text.trim();
      if (!clean) return;
      setIsTranslating(true);
      setStatusError(null);

      const src = fromSide === 'user' ? userLang : strangerLang;
      const tgt = fromSide === 'user' ? strangerLang : userLang;

      if (fromSide === 'user') {
        setUserText(clean);
      } else {
        setStrangerText(clean);
      }

      try {
        const res = await translateLocally({ text: clean, sourceLang: src, targetLang: tgt });
        if (fromSide === 'user') {
          setStrangerText(res.translatedText);
        } else {
          setUserText(res.translatedText);
        }
        setLastLatencyMs(res.latencyMs);
        setLastEngine(res.engine);
        playPentatonicChime(1);
        speakPhrase(res.translatedText, tgt, 1.0);
      } catch {
        setStatusError(
          isArabic
            ? 'تعذرت الترجمة الآن — جرّب جملة أخرى من الجمل السريعة.'
            : 'Translation unavailable — try another quick phrase.'
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [isArabic, speakPhrase, strangerLang, userLang]
  );

  const handleSwapLanguages = () => {
    haptics.tap();
    const nextUser = strangerLang;
    const nextStranger = userLang;
    setUserLang(nextUser);
    setStrangerLang(nextStranger);
    setUserText(strangerText);
    setStrangerText(userText);
    setStatusError(null);
  };

  const handleSelectForeignLang = (lang: TranslatorLangCode) => {
    haptics.tap();
    if (userLang === 'ar') {
      setStrangerLang(lang);
    } else {
      setUserLang(lang);
      setStrangerLang('ar');
    }
    setStatusError(null);
  };

  const handleDownloadModel = async () => {
    if (!isNative || isDownloadingModel) return;
    setIsDownloadingModel(true);
    setStatusError(null);
    try {
      await downloadLocalTranslatorModel({ sourceLang: userLang, targetLang: strangerLang });
      await refreshModelStatus(userLang, strangerLang);
      playPentatonicChime(3);
      onToast?.(
        isArabic
          ? '✈️ تم تحميل نموذج الترجمة! يعمل الآن 100% بدون إنترنت'
          : '✈️ Offline translation model downloaded!'
      );
    } catch {
      setStatusError(
        isArabic
          ? 'تعذر تحميل النموذج الآن — المترجم الفوري والقاموس السريع يعملان أوفلاين بالكامل.'
          : 'Could not download extra model — offline phrasebook & dictionary remain active.'
      );
    } finally {
      setIsDownloadingModel(false);
    }
  };

  const handleDeleteModel = async () => {
    if (!isNative) return;
    try {
      const langToDelete = strangerLang === 'en' ? userLang : strangerLang;
      await deleteLocalTranslatorModel({ lang: langToDelete });
      await refreshModelStatus(userLang, strangerLang);
      onToast?.(
        isArabic
          ? `🗑️ تم مسح نموذج ${LANG_META[langToDelete].arLabel}`
          : `🗑️ Deleted ${LANG_META[langToDelete].nativeLabel} model`
      );
    } catch {
      // Ignore cleanup errors
    }
  };

  const handleMicTap = async (side: 'user' | 'stranger') => {
    if (listeningSide) {
      await stopActiveSpeechListening();
      setListeningSide(null);
      return;
    }

    const lang = side === 'user' ? userLang : strangerLang;
    setListeningSide(side);
    setStatusError(null);

    const result = await listenOnceForSpeech({
      lang,
      prompt: side === 'user' ? userMeta.speakPrompt : strangerMeta.speakPrompt,
      onPartial: (partial) => {
        if (side === 'user') setUserText(partial);
        else setStrangerText(partial);
      },
    });

    setListeningSide(null);
    if (result.transcript) {
      await runTranslation(result.transcript, side);
    } else if (result.error) {
      setStatusError(result.error);
    }
  };

  const handleSaveToWordBank = () => {
    if (!strangerText.trim() || !userText.trim()) return;
    const foreignText = userLang === 'ar' ? strangerText : userText;
    const arabicText = userLang === 'ar' ? userText : strangerText;
    const bankLang = userLang === 'ar' ? strangerLang : 'ar';

    unlockWordInBank({
      word: foreignText,
      translationAr: arabicText,
      targetLang: bankLang,
    });
    playPentatonicChime(4);
    setSavedToastKey(`${foreignText}::${Date.now()}`);
    onToast?.(
      isArabic ? '✅ تم الحفظ في بنك الكلمات بنجاح!' : '✅ Saved to your Word Bank!'
    );
    window.setTimeout(() => setSavedToastKey(null), 1800);
  };

  const handleClear = () => {
    haptics.tap();
    setUserText('');
    setStrangerText('');
    setTypedInput('');
    setStatusError(null);
    setLastLatencyMs(null);
  };

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim()) return;
    const toTranslate = typedInput.trim();
    setTypedInput('');
    void runTranslation(toTranslate, 'user');
  };

  if (!isOpen) return null;

  const isDownloaded = Boolean(modelStatus?.downloaded);
  const canSave = Boolean(userText.trim() && strangerText.trim());
  const activeForeignLang = userLang === 'ar' ? strangerLang : userLang;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'مترجم السفر الفوري' : 'Offline Travel Translator'}
      data-testid="live-translator-modal"
      className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      dir={isArabic ? 'rtl' : 'ltr'}
      style={{ fontFamily: 'var(--font)' }}
    >
      <div
        className="w-full sm:max-w-lg max-h-[100dvh] sm:max-h-[92dvh] flex flex-col overflow-y-auto overflow-x-clip sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* TOP BAR — Title, Offline Badge, Close */}
        <header
          className="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-10 h-10 rounded-2xl border flex items-center justify-center text-lg shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
              aria-hidden="true"
            >
              🎙️
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-black leading-tight truncate" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'مترجم السفر الفوري' : 'Travel Translator'}
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: 'var(--fever)' }}>
                <Plane size={12} className="shrink-0" />
                <span data-testid="translator-offline-ready-badge">
                  {isArabic ? 'يعمل أوفلاين ١٠٠٪' : '100% Offline Ready'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="translator-flip-btn"
              onClick={() => {
                haptics.tap();
                setFlipStrangerSide((v) => !v);
              }}
              aria-label={isArabic ? 'اقلب الشاشة 180 درجة' : 'Flip output 180°'}
              className="min-h-[48px] px-3 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
              style={
                flipStrangerSide
                  ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              <RotateCw size={15} />
              <span className="hidden sm:inline">180°</span>
            </button>

            <button
              type="button"
              data-testid="live-translator-close"
              onClick={onClose}
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* LANGUAGE SWAP & TARGET PICKER BAR */}
        <div
          data-testid="translator-center-strip"
          className="px-4 py-3 border-b space-y-2.5 shrink-0"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="translator-lang-pair-btn"
              onClick={handleSwapLanguages}
              className="flex-1 min-h-[48px] px-3.5 rounded-2xl border-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--accent)',
                color: 'var(--ink)',
              }}
            >
              <span>{userMeta.flag} {isArabic ? userMeta.arLabel : userMeta.nativeLabel}</span>
              <ArrowLeftRight size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span>{strangerMeta.flag} {isArabic ? strangerMeta.arLabel : strangerMeta.nativeLabel}</span>
            </button>

            <button
              type="button"
              data-testid="translator-clear-btn"
              onClick={handleClear}
              className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black cursor-pointer tb-pressable shrink-0"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {isArabic ? 'مسح' : 'Clear'}
            </button>
          </div>

          {/* Foreign Language Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {TARGET_PICKER_ORDER.map((code) => {
              const meta = LANG_META[code];
              const active = activeForeignLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  data-testid={`translator-target-${code}`}
                  aria-pressed={active}
                  onClick={() => handleSelectForeignLang(code)}
                  className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1 cursor-pointer tb-pressable"
                  style={
                    active
                      ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                  }
                >
                  <span>{meta.flag}</span>
                  <span>{meta.codeUpper}</span>
                </button>
              );
            })}

            {isNative && !isDownloaded && (
              <button
                type="button"
                data-testid="translator-download-model-btn"
                disabled={isDownloadingModel}
                onClick={() => void handleDownloadModel()}
                className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable ms-auto"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--gold)',
                  color: 'var(--gold)',
                }}
              >
                {isDownloadingModel ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>{isArabic ? 'حزمة موسّعة' : 'Extra Pack'}</span>
              </button>
            )}

            {isNative && isDownloaded && (
              <button
                type="button"
                onClick={() => void handleDeleteModel()}
                aria-label={isArabic ? 'مسح الحزمة الإضافية' : 'Delete extra pack'}
                className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer tb-pressable ms-auto"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink-muted)',
                }}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>

        {/* TRANSLATION RESULT CARD (Optional 180° Flip for Stranger) */}
        <section
          data-testid="translator-stranger-half"
          className={`m-4 mb-2 rounded-3xl border-2 p-4 space-y-3 transition-transform duration-300 ${
            flipStrangerSide ? 'rotate-180' : ''
          }`}
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: strangerText ? 'var(--fever)' : 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-full border text-xs font-black inline-flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--fever-soft)',
                borderColor: 'var(--fever)',
                color: 'var(--fever)',
              }}
            >
              <span>{strangerMeta.flag}</span>
              <span>{strangerMeta.codeUpper} · {strangerMeta.nativeLabel}</span>
            </span>

            {lastLatencyMs !== null && (
              <span
                dir="ltr"
                className="text-[11px] font-bold tabular-nums"
                style={{ color: 'var(--ink-muted)' }}
              >
                {lastEngine === 'mlkit-offline' ? '⚡ On-Device' : '⚡ Offline'} · {lastLatencyMs}ms
              </span>
            )}
          </div>

          <div className="min-h-[76px] flex flex-col justify-center">
            {strangerText ? (
              <p
                data-testid="stranger-translated-text"
                dir={strangerLang === 'ar' ? 'rtl' : 'ltr'}
                className="text-xl sm:text-2xl font-black leading-snug break-words"
                style={{ color: 'var(--ink)' }}
              >
                {strangerText}
              </p>
            ) : (
              <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? `الترجمة الفورية باللغة ${strangerMeta.arLabel} ستظهر وتُنطق هنا فوراً.`
                  : `Instant ${strangerMeta.nativeLabel} translation will appear and speak here.`}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {strangerText && (
              <>
                <button
                  type="button"
                  data-testid="stranger-speak-normal"
                  onClick={() => speakPhrase(strangerText, strangerLang, 1.0)}
                  className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--fever-soft)',
                    borderColor: 'var(--fever)',
                    color: 'var(--fever)',
                  }}
                >
                  <Volume2 size={16} />
                  <span>{isArabic ? 'استمع 1.0x' : 'Speak 1.0x'}</span>
                </button>
                <button
                  type="button"
                  data-testid="stranger-speak-slow"
                  onClick={() => speakPhrase(strangerText, strangerLang, 0.75)}
                  className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span>🐢 0.75x</span>
                </button>
              </>
            )}

            <button
              type="button"
              data-testid="stranger-mic-btn"
              onClick={() => void handleMicTap('stranger')}
              className="flex-1 min-h-[48px] px-3.5 rounded-2xl border font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
              style={
                listeningSide === 'stranger'
                  ? { backgroundColor: 'var(--danger)', borderColor: 'var(--danger)', color: '#FFFFFF' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              <Mic size={16} />
              <span>
                {listeningSide === 'stranger'
                  ? isArabic ? 'جاري الاستماع...' : 'Listening...'
                  : strangerMeta.speakPrompt}
              </span>
            </button>

            {canSave && (
              <button
                type="button"
                data-testid="translator-save-wordbank"
                onClick={handleSaveToWordBank}
                className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--gold)',
                  color: 'var(--gold)',
                }}
              >
                {savedToastKey ? <Check size={15} /> : <BookmarkPlus size={15} />}
                <span>{savedToastKey ? (isArabic ? 'تم الحفظ' : 'Saved') : (isArabic ? 'حفظ' : 'Save')}</span>
              </button>
            )}
          </div>
        </section>

        {/* YOUR SIDE — INPUT, CURATED TRAVEL PHRASES & VOICE */}
        <section
          data-testid="translator-user-half"
          className="px-4 py-3 space-y-3"
        >
          {/* Current Source Echo / Error */}
          {statusError ? (
            <div
              role="alert"
              className="rounded-2xl border px-3.5 py-2.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--ink)',
              }}
            >
              {statusError}
            </div>
          ) : (
            <div
              className="rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <p
                data-testid="user-side-text"
                dir={userLang === 'ar' ? 'rtl' : 'ltr'}
                className="text-sm font-black leading-snug break-words flex-1"
                style={{ color: userText ? 'var(--ink)' : 'var(--ink-muted)' }}
              >
                {isTranslating
                  ? isArabic
                    ? 'جاري الترجمة أوفلاين...'
                    : 'Translating offline...'
                  : userText ||
                    (isArabic
                      ? 'اكتب جملة، أو اضغط على أي جملة سفر جاهزة بالأسفل 👇'
                      : 'Type a phrase or tap any quick travel phrase below 👇')}
              </p>
              {userText && (
                <button
                  type="button"
                  onClick={() => speakPhrase(userText, userLang, 1.0)}
                  aria-label={isArabic ? 'استمع لنصك' : 'Speak source text'}
                  className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--accent)',
                  }}
                >
                  <Volume2 size={17} />
                </button>
              )}
            </div>
          )}

          {/* Typed Translation Form */}
          <form onSubmit={handleTypedSubmit} className="flex items-center gap-2">
            <input
              type="text"
              data-testid="translator-text-input"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder={
                isArabic ? 'اكتب أي جملة للترجمة الفورية...' : 'Type any sentence to translate...'
              }
              className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-2xl border text-sm font-bold focus:outline-none"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            />
            <button
              type="submit"
              data-testid="translator-send-btn"
              aria-label={isArabic ? 'ترجم' : 'Translate'}
              className="min-h-[48px] min-w-[48px] px-4 rounded-2xl font-black text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <Send size={17} />
            </button>
          </form>

          {/* Curated Travel Survival Category Tabs */}
          <div className="space-y-2">
            <div
              role="tablist"
              aria-label={isArabic ? 'أقسام جمل السفر' : 'Travel phrase categories'}
              className="flex flex-wrap items-center gap-1.5"
            >
              {TRAVEL_SURVIVAL_CATEGORIES.map((cat) => {
                const active = cat.id === activeCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`translator-cat-${cat.id}`}
                    onClick={() => {
                      haptics.tap();
                      setActiveCategory(cat.id);
                    }}
                    className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer tb-pressable"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                        : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                    }
                  >
                    <span aria-hidden="true">{cat.emoji}</span>
                    <span>{isArabic ? cat.labelAr : cat.labelEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickPhrases.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  data-testid="translator-emergency-chip"
                  onClick={() => {
                    haptics.tap();
                    void runTranslation(phrase, 'user');
                  }}
                  className="min-h-[48px] px-3.5 py-2 rounded-2xl border text-xs font-bold text-start break-words cursor-pointer tb-pressable"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Voice Mic CTA */}
          <button
            type="button"
            data-testid="user-mic-btn"
            onClick={() => void handleMicTap('user')}
            className="w-full min-h-[54px] px-5 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform"
            style={
              listeningSide === 'user'
                ? { backgroundColor: 'var(--danger)', borderBottomColor: 'var(--danger)', color: '#FFFFFF' }
                : { backgroundColor: 'var(--accent)', borderBottomColor: 'var(--accent-lip)', color: 'var(--accent-ink)' }
            }
          >
            <Mic size={20} />
            <span>
              {listeningSide === 'user'
                ? isArabic
                  ? '🎙️ بسمعك دلوقتي... (اضغط للإيقاف)'
                  : '🎙️ Listening... (Tap to stop)'
                : userLang === 'ar'
                  ? '🎙️ اتكلم عربي للترجمة'
                  : `🎙️ ${userMeta.speakPrompt}`}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
};
