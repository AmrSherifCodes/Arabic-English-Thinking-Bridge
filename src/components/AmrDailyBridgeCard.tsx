// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import {
  CheckCircle2,
  GraduationCap,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { TargetLanguage } from '../types';
import {
  CUSTOM_BRIDGES_EVENT,
  DAILY_BRIDGES,
  TTS_LOCALE_BY_LANG,
  formatBridgeShareText,
  loadCustomBridges,
  type DailyBridgeItem,
} from '../data/dailyBridges';
import { DualSpeedAudio } from './DualSpeedAudio';
import { haptics } from '../utils/haptics';
import { soundFX } from '../utils/soundFX';

const STORAGE_KEY = 'tb.amrDailyBridge.v1';

interface DailyBridgeStore {
  practicedDates: string[];
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

function loadBridgeStore(): DailyBridgeStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { practicedDates: [] };
    const parsed = JSON.parse(raw) as Partial<DailyBridgeStore>;
    return {
      practicedDates: Array.isArray(parsed.practicedDates) ? parsed.practicedDates : [],
    };
  } catch {
    return { practicedDates: [] };
  }
}

function saveBridgeStore(store: DailyBridgeStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage errors
  }
}

export interface AmrDailyBridgeCardProps {
  targetLang: TargetLanguage;
  isArabic: boolean;
  onOpenTeacherMode?: () => void;
  onToast?: (msg: string) => void;
}

export const AmrDailyBridgeCard: React.FC<AmrDailyBridgeCardProps> = ({
  targetLang,
  isArabic,
  onOpenTeacherMode,
  onToast,
}) => {
  const [customBridges, setCustomBridges] = useState<DailyBridgeItem[]>(() => loadCustomBridges());
  const [offset, setOffset] = useState(0);
  const [store, setStore] = useState<DailyBridgeStore>(() => loadBridgeStore());

  useEffect(() => {
    const refresh = () => setCustomBridges(loadCustomBridges());
    window.addEventListener(CUSTOM_BRIDGES_EVENT, refresh);
    return () => window.removeEventListener(CUSTOM_BRIDGES_EVENT, refresh);
  }, []);

  const pool = useMemo<readonly DailyBridgeItem[]>(() => {
    const customForLang = customBridges.filter((b) => b.lang === targetLang);
    const builtIn = DAILY_BRIDGES[targetLang] || DAILY_BRIDGES.en;
    return [...customForLang, ...builtIn];
  }, [customBridges, targetLang]);

  const todayKey = getTodayKey();
  const practicedToday = store.practicedDates.includes(todayKey);
  const totalPracticedDays = store.practicedDates.length;

  const activeItem = useMemo(() => {
    const idx = (getDaySeed() + offset) % pool.length;
    return pool[idx] || pool[0];
  }, [pool, offset]);

  const ttsLang = TTS_LOCALE_BY_LANG[targetLang] || 'en-US';

  const handleMarkPracticed = () => {
    haptics.tap();
    soundFX.playChipSelect();
    if (practicedToday) {
      onToast?.(
        isArabic
          ? 'عاش! طبّقت جسر النهارده بالفعل — جرب فكرة تانية أو علّمها لحد.'
          : 'Already practiced today — try another bridge or teach it to someone!'
      );
      return;
    }
    const next: DailyBridgeStore = {
      practicedDates: [...store.practicedDates, todayKey].slice(-365),
    };
    setStore(next);
    saveBridgeStore(next);
    onToast?.(
      isArabic
        ? `ممتاز! سجّلت تدريبك اليومي (${next.practicedDates.length} يوم).`
        : `Logged today's daily bridge (${next.practicedDates.length} day${next.practicedDates.length === 1 ? '' : 's'}).`
    );
  };

  const handleShareToTeach = async () => {
    haptics.tap();
    const shareTitle = isArabic ? 'جسر التفكير اليومي — عمرو شريف' : "Amr's Daily Thinking Bridge";
    const shareText = formatBridgeShareText(activeItem, isArabic);

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: shareTitle,
          text: shareText,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: shareTitle,
          text: shareText,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        onToast?.(
          isArabic
            ? 'تم نسخ الدرس المصغّر! ابعته لحد وعلّمه النهارده.'
            : 'Mini-lesson copied! Paste it to teach a friend today.'
        );
      }
    } catch {
      // User dismissed share sheet or clipboard unavailable
    }
  };

  return (
    <section
      data-testid="amr-daily-bridge-card"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="tb-card-elevated rounded-3xl border p-4 sm:p-5 space-y-3.5 text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      {/* Header with Amr's personal touch */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/amr.jpg"
            alt={isArabic ? 'عمرو شريف' : 'Amr Sherif'}
            className="w-11 h-11 rounded-2xl object-cover border shrink-0"
            style={{ borderColor: 'var(--accent)' }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-black truncate" style={{ color: 'var(--accent)' }}>
              <Sparkles size={13} className="shrink-0" />
              <span className="truncate">
                {isArabic ? 'بصمة عمرو اليومية · تعلّم وعلّم' : "Amr's Daily Bridge · Learn & Teach"}
              </span>
              {activeItem.isCustom && (
                <span
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                >
                  {isArabic ? 'مخصص' : 'Custom'}
                </span>
              )}
            </div>
            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? activeItem.contextAr : activeItem.contextEn}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="amr-daily-next-btn"
          onClick={() => {
            haptics.tap();
            setOffset((n) => n + 1);
          }}
          aria-label={isArabic ? 'فكرة أخرى' : 'Next daily bridge'}
          className="min-h-[48px] min-w-[48px] px-3 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer shrink-0 transition active:scale-95"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <RefreshCw size={15} />
          <span className="hidden sm:inline">{isArabic ? 'تبديل' : 'Next'}</span>
        </button>
      </div>

      {/* Native Phrase & Literal Trap Contrast */}
      <div
        className="rounded-2xl border p-3.5 space-y-2"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        {activeItem.literalTrap && (
          <div className="text-[11px] font-bold line-through" style={{ color: 'var(--ink-muted)' }}>
            <bdi dir="auto">{activeItem.literalTrap}</bdi>
          </div>
        )}
        <div className="text-base sm:text-lg font-black leading-snug" style={{ color: 'var(--ink)' }}>
          <bdi dir="ltr">{activeItem.nativePhrase}</bdi>
        </div>
        {isArabic && activeItem.phoneticAr && (
          <div className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
            ({activeItem.phoneticAr})
          </div>
        )}
        <p className="text-xs font-semibold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          <bdi dir="auto">{isArabic ? activeItem.meaningAr : activeItem.meaningEn}</bdi>
        </p>
      </div>

      {/* Amr's Mentor Tip */}
      <div
        className="rounded-2xl border px-3.5 py-2.5 text-xs font-bold leading-relaxed"
        style={{
          backgroundColor: 'var(--accent-soft)',
          borderColor: 'var(--accent)',
          color: 'var(--ink)',
        }}
      >
        <span className="font-black" style={{ color: 'var(--accent)' }}>
          {isArabic ? 'نصيحة عمرو: ' : "Amr's Note: "}
        </span>
        <span>{isArabic ? activeItem.amrTipAr : activeItem.amrTipEn}</span>
      </div>

      {/* Dual-Speed Native Audio */}
      <DualSpeedAudio
        text={activeItem.nativePhrase}
        targetLang={ttsLang}
        isArabic={isArabic}
      />

      {/* Daily Check-in + Share to Teach + Teacher Studio */}
      <div className={`grid ${onOpenTeacherMode ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
        <button
          type="button"
          data-testid="amr-daily-practice-btn"
          onClick={handleMarkPracticed}
          className="min-h-[48px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
          style={
            practicedToday
              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }
              : { backgroundColor: 'var(--accent)', borderColor: 'var(--accent-lip)', color: 'var(--accent-ink)' }
          }
        >
          <CheckCircle2 size={15} className="shrink-0" />
          <span className="truncate">
            {practicedToday
              ? (isArabic ? `تم (${totalPracticedDays})` : `Done (${totalPracticedDays})`)
              : (isArabic ? 'طبّقتها اليوم' : 'Practiced')}
          </span>
        </button>

        <button
          type="button"
          data-testid="amr-daily-share-btn"
          onClick={() => void handleShareToTeach()}
          className="min-h-[48px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <Share2 size={15} className="shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="truncate">{isArabic ? 'علّم غيرك' : 'Teach / Share'}</span>
        </button>

        {onOpenTeacherMode && (
          <button
            type="button"
            data-testid="amr-daily-teacher-studio-btn"
            onClick={() => {
              haptics.tap();
              onOpenTeacherMode();
            }}
            className="min-h-[48px] px-3 rounded-2xl border text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'var(--gold)',
              color: 'var(--gold)',
            }}
          >
            <GraduationCap size={15} className="shrink-0" />
            <span className="truncate">{isArabic ? 'وضع المعلم' : 'Teach Mode'}</span>
          </button>
        )}
      </div>
    </section>
  );
};
