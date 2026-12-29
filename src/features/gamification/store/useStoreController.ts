// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AVATAR_FRAME_MAP,
  type AvatarFrameId,
  DOUBLE_XP_BOOST_COST,
  POWER_UP_MAP,
  STREAK_FREEZE_COST,
  equipAvatarFrame,
  getDoubleXpRemainingSeconds,
  purchaseAvatarFrame,
  purchaseBooster,
  purchasePowerUp,
  purchaseThemeUnlock,
  useEconomy,
} from '../economy';
import {
  ACADEMIC_TITLES,
  MUSHAF_BORDERS,
  type AcademicTitleId,
  type MushafBorderId,
  useStoreCatalog,
} from '../storeCatalog';
import {
  type ThemeId,
  applyThemeToDocument,
  getSavedThemeId,
  useThemeStore,
} from '../themeStore';
import { fireSafeConfetti } from '../../../utils/devicePerf';
import { haptics } from '../../../utils/haptics';
import { soundFX } from '../../../utils/soundFX';
import { toWesternDigits } from '../../../utils/numerals';
import {
  CURATED_BOOSTER_ICONS,
  type CuratedBoosterItem,
  type CuratedBoosterKey,
  formatBoosterCountdown,
} from './BoosterCard';
import { buildInsufficientCoinsToast } from './AffordabilityBar';

export interface UseStoreControllerOptions {
  isOpen: boolean;
  isPro: boolean;
  isArabic: boolean;
  onToast?: (msg: string) => void;
}

/**
 * Encapsulates Bridge Coin Store state, 5-second live theme preview with safe revert,
 * live 2x XP countdown, and tactile purchase/equip/insufficient-funds feedback.
 */
export function useStoreController({
  isOpen,
  isPro,
  isArabic,
  onToast,
}: UseStoreControllerOptions) {
  const [doubleXpSecs, setDoubleXpSecs] = useState<number>(() => getDoubleXpRemainingSeconds());
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);
  const [previewSecsLeft, setPreviewSecsLeft] = useState<number>(0);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [justBoughtId, setJustBoughtId] = useState<string | null>(null);
  const previewIntervalRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const { economy } = useEconomy();
  const { themeId, themes, selectTheme } = useThemeStore();
  const { store, selectBorder, selectTitle } = useStoreCatalog();

  const stopThemePreview = useCallback((revert = true) => {
    if (previewIntervalRef.current !== null) {
      window.clearInterval(previewIntervalRef.current);
      previewIntervalRef.current = null;
    }
    setPreviewThemeId(null);
    setPreviewSecsLeft(0);
    if (revert) {
      applyThemeToDocument(getSavedThemeId());
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    setDoubleXpSecs(getDoubleXpRemainingSeconds());
    const id = window.setInterval(() => {
      setDoubleXpSecs(getDoubleXpRemainingSeconds());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, economy.doubleXpExpiresAt]);

  useEffect(() => {
    if (!isOpen) return undefined;
    return () => {
      stopThemePreview(true);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, [isOpen, stopThemePreview]);

  const triggerShake = useCallback(
    (key: string, cost: number) => {
      haptics.warning();
      soundFX.playError();
      setShakingId(key);
      onToast?.(buildInsufficientCoinsToast(cost - economy.coins, isArabic));
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(
        () => setShakingId((cur) => (cur === key ? null : cur)),
        340
      );
    },
    [economy.coins, isArabic, onToast]
  );

  const triggerPurchaseCelebration = useCallback(
    (key: string, msgAr: string, msgEn: string) => {
      haptics.celebrate();
      soundFX.playFanfare();
      fireSafeConfetti({ particleCount: 72, spread: 68, origin: { y: 0.62 } });
      setJustBoughtId(key);
      onToast?.(isArabic ? msgAr : msgEn);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setJustBoughtId(null), 900);
    },
    [isArabic, onToast]
  );

  const triggerEquipFeedback = useCallback(
    (key: string, msgAr: string, msgEn: string) => {
      haptics.select();
      soundFX.playChipSelect();
      setJustBoughtId(key);
      onToast?.(isArabic ? msgAr : msgEn);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setJustBoughtId(null), 650);
    },
    [isArabic, onToast]
  );

  const handlePreviewTheme = useCallback(
    (targetId: ThemeId) => {
      haptics.select();
      soundFX.playChipSelect();
      if (previewThemeId === targetId) {
        stopThemePreview(true);
        return;
      }
      stopThemePreview(false);
      applyThemeToDocument(targetId);
      setPreviewThemeId(targetId);
      setPreviewSecsLeft(5);
      let secs = 5;
      previewIntervalRef.current = window.setInterval(() => {
        secs -= 1;
        if (secs <= 0) {
          stopThemePreview(true);
        } else {
          setPreviewSecsLeft(secs);
        }
      }, 1000);
    },
    [previewThemeId, stopThemePreview]
  );

  const handleThemeAction = useCallback(
    (targetId: ThemeId) => {
      const def = themes.find((t) => t.id === targetId);
      const isUnlocked = economy.unlockedThemes.includes(targetId) || def?.cost === 0;
      if (isUnlocked) {
        stopThemePreview(false);
        selectTheme(targetId);
        triggerEquipFeedback(`theme:${targetId}`, 'تم تفعيل المظهر بنجاح', 'Theme activated');
        return;
      }
      const res = purchaseThemeUnlock(targetId, isPro);
      if (res.ok) {
        stopThemePreview(false);
        triggerPurchaseCelebration(
          `theme:${targetId}`,
          'تم فتح وتفعيل المظهر الجديد!',
          'New theme unlocked & active!'
        );
      } else {
        triggerShake(`theme:${targetId}`, def?.cost ?? 120);
      }
    },
    [
      economy.unlockedThemes,
      isPro,
      selectTheme,
      stopThemePreview,
      themes,
      triggerEquipFeedback,
      triggerPurchaseCelebration,
      triggerShake,
    ]
  );

  const handleBorderAction = useCallback(
    (borderId: MushafBorderId) => {
      const def = MUSHAF_BORDERS.find((b) => b.id === borderId);
      const wasUnlocked = store.unlockedBorders.includes(borderId);
      const res = selectBorder(borderId);
      if (res.ok) {
        if (wasUnlocked) {
          triggerEquipFeedback(`border:${borderId}`, 'تم تفعيل إطار المصحف', 'Mushaf frame activated');
        } else {
          triggerPurchaseCelebration(
            `border:${borderId}`,
            'تم فتح وتفعيل إطار المصحف!',
            'Mushaf frame unlocked & active!'
          );
        }
      } else {
        triggerShake(`border:${borderId}`, def?.cost ?? 90);
      }
    },
    [selectBorder, store.unlockedBorders, triggerEquipFeedback, triggerPurchaseCelebration, triggerShake]
  );

  const handleBoosterBuy = useCallback(
    (id: CuratedBoosterKey) => {
      if (id === 'shield-pack') {
        const res = purchasePowerUp('shield-pack');
        if (res.ok) {
          triggerPurchaseCelebration(
            `booster:${id}`,
            'تمت إضافة درعين للدقة لحقيبتك!',
            'Accuracy Shield ×2 added!'
          );
        } else {
          triggerShake(`booster:${id}`, POWER_UP_MAP['shield-pack'].cost);
        }
        return;
      }
      const res = purchaseBooster(id);
      if (res.ok) {
        setDoubleXpSecs(getDoubleXpRemainingSeconds());
        triggerPurchaseCelebration(
          `booster:${id}`,
          id === 'streak-freeze'
            ? 'تمت إضافة درع السلسلة لحماية تقدمك!'
            : 'تم تفعيل مضاعف 2× XP لمدة 15 دقيقة!',
          id === 'streak-freeze'
            ? 'Streak Freeze added to your inventory!'
            : '2× XP Boost active for 15 minutes!'
        );
      } else {
        triggerShake(
          `booster:${id}`,
          id === 'streak-freeze' ? STREAK_FREEZE_COST : DOUBLE_XP_BOOST_COST
        );
      }
    },
    [triggerPurchaseCelebration, triggerShake]
  );

  const handleFrameAction = useCallback(
    (frameId: AvatarFrameId) => {
      if (economy.unlockedFrames.includes(frameId)) {
        equipAvatarFrame(frameId);
        triggerEquipFeedback(`frame:${frameId}`, 'تم تركيب إطار الصورة', 'Avatar frame equipped');
        return;
      }
      const res = purchaseAvatarFrame(frameId);
      if (res.ok) {
        triggerPurchaseCelebration(`frame:${frameId}`, 'تم فتح وتركيب الإطار!', 'Frame unlocked & equipped!');
      } else {
        triggerShake(`frame:${frameId}`, AVATAR_FRAME_MAP[frameId]?.cost ?? 100);
      }
    },
    [economy.unlockedFrames, triggerEquipFeedback, triggerPurchaseCelebration, triggerShake]
  );

  const handleTitleAction = useCallback(
    (titleId: AcademicTitleId) => {
      const def = ACADEMIC_TITLES.find((t) => t.id === titleId);
      const wasUnlocked = store.unlockedTitles.includes(titleId);
      const res = selectTitle(titleId);
      if (res.ok) {
        if (wasUnlocked) {
          triggerEquipFeedback(`title:${titleId}`, 'تم تفعيل اللقب على ملفك', 'Learner title equipped');
        } else {
          triggerPurchaseCelebration(
            `title:${titleId}`,
            'تم فتح وتفعيل اللقب الجديد!',
            'New title unlocked & equipped!'
          );
        }
      } else {
        triggerShake(`title:${titleId}`, def?.cost ?? 100);
      }
    },
    [selectTitle, store.unlockedTitles, triggerEquipFeedback, triggerPurchaseCelebration, triggerShake]
  );

  const curatedBoosters: CuratedBoosterItem[] = [
    {
      id: 'streak-freeze',
      titleAr: 'درع السلسلة',
      titleEn: 'Streak Freeze',
      descAr: 'يحمي سلسلتك اليومية تلقائياً لو فاتك يوم بدون تدريب.',
      descEn: 'Auto-protects your daily streak if you miss a day.',
      cost: STREAK_FREEZE_COST,
      ownedLabelAr: `معك: ${toWesternDigits(economy.streakFreezes)}`,
      ownedLabelEn: `Owned: ${toWesternDigits(economy.streakFreezes)}`,
      Icon: CURATED_BOOSTER_ICONS['streak-freeze'],
    },
    {
      id: 'double-xp-15m',
      titleAr: 'مضاعف النقاط 2× XP (15 دقيقة)',
      titleEn: '2× XP Boost (15 min)',
      descAr: 'يضاعف كل النقاط المكتسبة من الدروس لمدة 15 دقيقة متواصلة.',
      descEn: 'Doubles all XP earned from lessons for 15 straight minutes.',
      cost: DOUBLE_XP_BOOST_COST,
      ownedLabelAr:
        doubleXpSecs > 0 ? `مفعّل: ${formatBoosterCountdown(doubleXpSecs)}` : 'جاهز للتفعيل',
      ownedLabelEn:
        doubleXpSecs > 0 ? `Active: ${formatBoosterCountdown(doubleXpSecs)}` : 'Ready',
      activeSeconds: doubleXpSecs,
      Icon: CURATED_BOOSTER_ICONS['double-xp-15m'],
    },
    {
      id: 'shield-pack',
      titleAr: 'درع الدقة (×2)',
      titleEn: 'Accuracy Shield ×2',
      descAr: 'يحمي تقييم الـ 3 نجوم عند أول غلطة في درسك القادم.',
      descEn: 'Protects your 3-star rating on your next lesson mistake.',
      cost: POWER_UP_MAP['shield-pack'].cost,
      ownedLabelAr: `معك: ${toWesternDigits(economy.shields)}`,
      ownedLabelEn: `Owned: ${toWesternDigits(economy.shields)}`,
      Icon: CURATED_BOOSTER_ICONS['shield-pack'],
    },
  ];

  const previewDef = previewThemeId ? themes.find((t) => t.id === previewThemeId) : null;

  return {
    economy,
    store,
    themeId,
    themes,
    doubleXpSecs,
    previewThemeId,
    previewSecsLeft,
    previewThemeLabel: previewDef ? (isArabic ? previewDef.nameAr : previewDef.nameEn) : null,
    shakingId,
    justBoughtId,
    curatedBoosters,
    stopThemePreview,
    handlePreviewTheme,
    handleThemeAction,
    handleBorderAction,
    handleBoosterBuy,
    handleFrameAction,
    handleTitleAction,
  };
}
