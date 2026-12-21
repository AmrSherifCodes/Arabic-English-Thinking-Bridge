// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Compass,
  Globe,
  PlusCircle,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  SWISS_SURVIVAL_BRIDGES,
  TTS_LOCALE_BY_LANG,
  addCustomBridge,
  deleteCustomBridge,
  formatBridgeShareText,
  loadCustomBridges,
  type DailyBridgeItem,
} from '../../data/dailyBridges';
import { DualSpeedAudio } from '../DualSpeedAudio';
import { haptics } from '../../utils/haptics';
import { soundFX } from '../../utils/soundFX';

interface DailyBridgeStudioProps {
  onToast: (msg: string) => void;
}

const LANG_OPTIONS: ReadonlyArray<{ id: DailyBridgeItem['lang']; ar: string; en: string }> = [
  { id: 'de', ar: '🇩🇪🇨🇭 الألمانية / سويسرا', en: '🇩🇪🇨🇭 German / CH' },
  { id: 'en', ar: '🇬🇧 الإنجليزية', en: '🇬🇧 English' },
  { id: 'fr', ar: '🇫🇷🇨🇭 الفرنسية', en: '🇫🇷🇨🇭 French' },
  { id: 'it', ar: '🇮🇹🇨🇭 الإيطالية', en: '🇮🇹🇨🇭 Italian' },
  { id: 'ar', ar: '🇪🇬 العربية', en: '🇪🇬 Arabic' },
];

export const DailyBridgeStudio: React.FC<DailyBridgeStudioProps> = ({ onToast }) => {
  const [isArabic, setIsArabic] = useState(true);
  const [customBridges, setCustomBridges] = useState<DailyBridgeItem[]>(() => loadCustomBridges());
  const [lang, setLang] = useState<DailyBridgeItem['lang']>('de');
  const [contextText, setContextText] = useState('');
  const [literalTrap, setLiteralTrap] = useState('');
  const [nativePhrase, setNativePhrase] = useState('');
  const [phoneticAr, setPhoneticAr] = useState('');
  const [meaningText, setMeaningText] = useState('');
  const [amrTipText, setAmrTipText] = useState('');

  const shareBridge = async (item: DailyBridgeItem) => {
    haptics.tap();
    const text = formatBridgeShareText(item, isArabic);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: isArabic ? 'جسر التفكير اليومي — عمرو شريف' : "Amr's Daily Thinking Bridge",
          text,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        onToast(
          isArabic
            ? 'تم نسخ الجسر اليومي! شاركه مع طلابك أو أصحابك.'
            : 'Daily bridge copied! Share it with a friend or student.'
        );
      }
    } catch {
      // Share sheet cancelled
    }
  };

  const handleSave = async (shareAfter: boolean) => {
    const cleanNative = nativePhrase.trim();
    const cleanMeaning = meaningText.trim();
    if (!cleanNative || !cleanMeaning) {
      onToast(
        isArabic
          ? 'اكتب الجملة الطبيعية والمعنى أولاً.'
          : 'Enter the natural phrase and meaning first.'
      );
      return;
    }

    haptics.tap();
    soundFX.playChipSelect();

    const created = addCustomBridge({
      lang,
      contextAr: contextText.trim() || 'درس مخصص من عمرو',
      contextEn: contextText.trim() || "Amr's Custom Bridge",
      literalTrap: literalTrap.trim(),
      nativePhrase: cleanNative,
      phoneticAr: phoneticAr.trim() || undefined,
      meaningAr: cleanMeaning,
      meaningEn: cleanMeaning,
      amrTipAr: amrTipText.trim() || 'احفظها كجملة واحدة كاملة وكررها بصوت عالي.',
      amrTipEn: amrTipText.trim() || 'Memorize it as one natural chunk and say it aloud.',
    });

    setCustomBridges((prev) => [created, ...prev]);
    setContextText('');
    setLiteralTrap('');
    setNativePhrase('');
    setPhoneticAr('');
    setMeaningText('');
    setAmrTipText('');

    onToast(
      isArabic
        ? 'تم حفظ الجسر وإضافته لبطاقتك اليومية في الصفحة الرئيسية!'
        : 'Saved! Added to your Daily Bridge card on Home.'
    );
    if (shareAfter) {
      await shareBridge(created);
    }
  };

  const handleDelete = (id: string) => {
    haptics.tap();
    setCustomBridges(deleteCustomBridge(id));
    onToast(isArabic ? 'تم حذف الجسر المخصص.' : 'Custom bridge removed.');
  };

  return (
    <main
      className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8 space-y-6 print:hidden"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* SECTION 1: Custom Daily Bridge Composer */}
      <section
        data-testid="teacher-bridge-composer"
        className="tb-card-surface border rounded-3xl p-5 md:p-6 space-y-4"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <h2 className="text-lg font-black flex items-center gap-2" style={{ color: 'var(--ink)' }}>
              <Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span>
                {isArabic
                  ? 'باني الجسور اليومية · أنشئ درساً وعلّم غيرك'
                  : 'Daily Bridge Builder · Create & Teach'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'أي جسر تضيفه هنا بيظهر فوراً في «بصمة عمرو اليومية» على الصفحة الرئيسية، وتقدر تنطقه وتشاركه بضغطة واحدة.'
                : 'Anything you save here appears live on your Home Daily Bridge card with dual-speed audio and 1-tap sharing.'}
            </p>
          </div>

          <button
            type="button"
            data-testid="studio-lang-toggle"
            onClick={() => {
              haptics.tap();
              setIsArabic((v) => !v);
            }}
            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
            className="min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-black cursor-pointer shrink-0 transition active:scale-95"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--accent)',
            }}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>{isArabic ? 'EN' : 'عربي'}</span>
          </button>
        </div>

        {/* Language Picker */}
        <div className="flex flex-wrap gap-2">
          {LANG_OPTIONS.map((opt) => {
            const active = lang === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  haptics.tap();
                  setLang(opt.id);
                }}
                className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black cursor-pointer transition"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                    : { backgroundColor: 'var(--bg)', color: 'var(--ink)', borderColor: 'var(--border)' }
                }
              >
                {isArabic ? opt.ar : opt.en}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'الجملة الطبيعية (بلغة الهدف) *' : 'Natural Phrase (target language) *'}
            </span>
            <input
              type="text"
              dir="ltr"
              data-testid="composer-native-input"
              value={nativePhrase}
              onChange={(e) => setNativePhrase(e.target.value)}
              placeholder="e.g. Ich hätte gern ein Wasser, bitte."
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-bold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'المعنى الطبيعي بالعربي *' : 'Natural Meaning *'}
            </span>
            <input
              type="text"
              data-testid="composer-meaning-input"
              value={meaningText}
              onChange={(e) => setMeaningText(e.target.value)}
              placeholder={isArabic ? 'مثال: ممكن مية لو سمحت؟' : 'e.g. Could I have a water, please?'}
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-bold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'فخ الترجمة الحرفية (اختياري)' : 'Literal Trap to Avoid (optional)'}
            </span>
            <input
              type="text"
              dir="ltr"
              value={literalTrap}
              onChange={(e) => setLiteralTrap(e.target.value)}
              placeholder="e.g. Ich will Wasser"
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-semibold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'النطق بالعربي (اختياري)' : 'Arabic Phonetic Guide (optional)'}
            </span>
            <input
              type="text"
              value={phoneticAr}
              onChange={(e) => setPhoneticAr(e.target.value)}
              placeholder={isArabic ? 'مثال: إيش هيتّه جيرن آين فاسر، بيتّه' : 'Optional pronunciation cue'}
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-semibold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'الموقف / السياق (اختياري)' : 'Context / Scene (optional)'}
            </span>
            <input
              type="text"
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder={isArabic ? 'مثال: زيورخ · الكافيه / المعمل' : 'e.g. Zurich · Café / Lab'}
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-semibold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'نصيحة عمرو للطالب (اختياري)' : 'Mentor Note (optional)'}
            </span>
            <input
              type="text"
              value={amrTipText}
              onChange={(e) => setAmrTipText(e.target.value)}
              placeholder={isArabic ? 'مثال: قولها بابتسامة وهتلاقي أسلوب لطيف جداً.' : 'e.g. Say it with a smile — instant warmth.'}
              className="w-full min-h-[48px] px-3.5 rounded-2xl border text-sm font-semibold"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            data-testid="composer-save-btn"
            onClick={() => void handleSave(false)}
            className="min-h-[48px] px-5 rounded-2xl font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isArabic ? 'احفظ في البطاقات اليومية' : 'Save to Daily Deck'}</span>
          </button>

          <button
            type="button"
            data-testid="composer-save-share-btn"
            onClick={() => void handleSave(true)}
            className="min-h-[48px] px-5 rounded-2xl border font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
          >
            <Share2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>{isArabic ? 'احفظ وشارك للتعليم فوراً' : 'Save & Share Now'}</span>
          </button>
        </div>

        {/* Saved Custom Bridges */}
        {customBridges.length > 0 && (
          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border)' }}>
            <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {isArabic
                ? `جسورك المخصصة (${customBridges.length})`
                : `Your Custom Bridges (${customBridges.length})`}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {customBridges.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border p-4 space-y-2.5"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-black" style={{ color: 'var(--accent)' }}>
                        {isArabic ? item.contextAr : item.contextEn}
                      </span>
                      <div className="text-sm font-black mt-0.5" style={{ color: 'var(--ink)' }}>
                        <bdi dir="ltr">{item.nativePhrase}</bdi>
                      </div>
                      <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? item.meaningAr : item.meaningEn}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void shareBridge(item)}
                        aria-label={isArabic ? 'مشاركة الجسر' : 'Share bridge'}
                        className="min-h-[48px] min-w-[48px] rounded-xl border inline-flex items-center justify-center cursor-pointer"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={isArabic ? 'حذف الجسر' : 'Delete bridge'}
                        className="min-h-[48px] min-w-[48px] rounded-xl border inline-flex items-center justify-center cursor-pointer"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--danger)' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <DualSpeedAudio
                    text={item.nativePhrase}
                    targetLang={TTS_LOCALE_BY_LANG[item.lang] || 'en-US'}
                    isArabic={isArabic}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: Switzerland & DACH Daily Survival Pack */}
      <section
        data-testid="swiss-survival-pack"
        className="tb-card-surface border rounded-3xl p-5 md:p-6 space-y-4"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="space-y-1">
          <h2 className="text-lg font-black flex items-center gap-2" style={{ color: 'var(--ink)' }}>
            <Compass className="w-5 h-5" style={{ color: 'var(--gold)' }} />
            <span>
              {isArabic
                ? 'حقيبة البقاء اليومي في سويسرا (CH · ١٠ جسور جاهزة)'
                : 'Switzerland Daily Survival Pack (CH · 10 Bridges)'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'أهم ١٠ جمل هتحتاجها يومياً من أول يوم في سويسرا (المطار، قطارات SBB، الكافيه، Migros/Coop، السكن، والمعمل) — جاهزة للاستماع والمشاركة.'
              : '10 essential everyday Swiss/German phrases for SBB trains, cafés, Migros/Coop, flatmates, and the lab — ready to listen & share.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SWISS_SURVIVAL_BRIDGES.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border p-4 space-y-2.5 flex flex-col justify-between"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black" style={{ color: 'var(--accent)' }}>
                    {isArabic ? item.contextAr : item.contextEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => void shareBridge(item)}
                    aria-label={isArabic ? 'مشاركة الجملة للتعليم' : 'Share phrase'}
                    className="min-h-[48px] px-3 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>{isArabic ? 'علّم غيرك' : 'Share'}</span>
                  </button>
                </div>

                <div className="text-[11px] font-bold line-through" style={{ color: 'var(--ink-muted)' }}>
                  <bdi dir="auto">{item.literalTrap}</bdi>
                </div>
                <div className="text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  <bdi dir="ltr">{item.nativePhrase}</bdi>
                </div>
                {isArabic && item.phoneticAr && (
                  <div className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                    ({item.phoneticAr})
                  </div>
                )}
                <p className="text-xs font-semibold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? item.meaningAr : item.meaningEn}
                </p>
                <p
                  className="text-xs font-bold rounded-xl px-3 py-2 border"
                  style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                >
                  {isArabic ? item.amrTipAr : item.amrTipEn}
                </p>
              </div>

              <DualSpeedAudio text={item.nativePhrase} targetLang="de-DE" isArabic={isArabic} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
