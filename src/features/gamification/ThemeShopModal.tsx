// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  AvatarFrameId,
  BoosterId,
  COMMS_BADGES,
  CommsBadgeId,
  HADITH_VAULT_COST,
  POWER_UPS,
  PowerUpId,
  STORE_BOOSTERS,
  equipAvatarFrame,
  equipCommsBadge,
  getDoubleXpRemainingSeconds,
  purchaseAvatarFrame,
  purchaseBooster,
  purchaseCommsBadge,
  purchaseHadithSecretVault,
  purchasePowerUp,
  purchaseThemeUnlock,
  useEconomy,
} from './economy';
import {
  HADITH_SECRET_VAULT_EVENT,
  isHadithVaultUnlocked,
} from '../../app/modules';
import { fireSafeConfetti } from '../../utils/devicePerf';
import { haptics } from '../../utils/haptics';
import { soundFX } from '../../utils/soundFX';
import { ThemeId, useThemeStore } from './themeStore';
import {
  ACADEMIC_TITLES,
  BONUS_CHALLENGE_PACKS,
  MUSHAF_BORDERS,
  useStoreCatalog,
} from './storeCatalog';
import { toggleAllMissionsUnlocked, useCommsTimeline } from '../commsTimeline/timelineEngine';

interface ThemeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro?: boolean;
  isArabic?: boolean;
  onToast?: (msg: string) => void;
  onOpenHadithVault?: () => void;
}

type StoreTab = 'boosters' | 'themes' | 'vault';

function formatCountdown(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ThemeShopModal({
  isOpen,
  onClose,
  isPro = false,
  isArabic = true,
  onToast,
  onOpenHadithVault,
}: ThemeShopModalProps) {
  const [tab, setTab] = useState<StoreTab>('boosters');
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [hadithVaultUnlocked, setHadithVaultUnlockedState] = useState<boolean>(() =>
    isHadithVaultUnlocked()
  );
  const [doubleXpSecs, setDoubleXpSecs] = useState<number>(() => getDoubleXpRemainingSeconds());
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const { themeId, themes, selectTheme } = useThemeStore();
  const { store, selectBorder, selectTitle, buyBonusPack } = useStoreCatalog();

  useEffect(() => {
    const syncVault = () => setHadithVaultUnlockedState(isHadithVaultUnlocked());
    syncVault();
    window.addEventListener(HADITH_SECRET_VAULT_EVENT, syncVault);
    window.addEventListener('storage', syncVault);
    return () => {
      window.removeEventListener(HADITH_SECRET_VAULT_EVENT, syncVault);
      window.removeEventListener('storage', syncVault);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setDoubleXpSecs(getDoubleXpRemainingSeconds());
    const id = window.setInterval(() => {
      setDoubleXpSecs(getDoubleXpRemainingSeconds());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, economy.doubleXpExpiresAt]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    const onHardwareBack = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAllUnlocked = Boolean(timeline.allMissionsUnlocked);

  const handleToggleAllFree = () => {
    const next = toggleAllMissionsUnlocked();
    onToast?.(
      next.allMissionsUnlocked
        ? isArabic
          ? 'تم فتح كل مهام A–Z مجاناً!'
          : 'All A–Z missions unlocked free!'
        : isArabic
          ? 'تم تفعيل التدرّج خطوة بخطوة'
          : 'Step-by-step progression restored'
    );
  };

  const handleBoosterAction = (boosterId: BoosterId) => {
    const res = purchaseBooster(boosterId);
    if (res.ok) {
      haptics.success();
      soundFX.playCorrect();
      setDoubleXpSecs(getDoubleXpRemainingSeconds());
      if (boosterId === 'streak-freeze') {
        onToast?.(
          isArabic
            ? 'تمت إضافة تجميد السلسلة اليومية لحماية تقدمك!'
            : 'Streak Freeze added to your streak shields!'
        );
      } else if (boosterId === 'double-xp-15m') {
        onToast?.(
          isArabic
            ? 'تم تفعيل مضاعف 2× XP لمدة ١٥ دقيقة!'
            : '2× XP Boost activated for 15 minutes!'
        );
      } else {
        onToast?.(
          isArabic
            ? 'تمت إضافة تذكرة القفز لحقيبتك — استخدمها على أي مرحلة مقفلة!'
            : 'Band-Jump Token added — use it on any locked CEFR band!'
        );
      }
    } else {
      haptics.gentleNudge();
      onToast?.(
        isArabic
          ? 'عملات الجسر غير كافية بعد — أكمل الدروس والنجوم لجمع المزيد!'
          : 'Not enough Bridge Coins yet — complete lessons & earn stars!'
      );
    }
  };

  const handleThemeAction = (targetId: ThemeId) => {
    const def = themes.find((t) => t.id === targetId);
    const isUnlocked = economy.unlockedThemes.includes(targetId) || def?.cost === 0;
    if (isUnlocked) {
      selectTheme(targetId);
      haptics.tap();
      onToast?.(isArabic ? 'تم تطبيق الثيم بنجاح' : 'Theme equipped');
      return;
    }

    const res = purchaseThemeUnlock(targetId, isPro);
    if (res.ok) {
      haptics.success();
      soundFX.playCorrect();
      onToast?.(isArabic ? 'تم فتح وتفعيل الثيم!' : 'Theme unlocked & equipped!');
    } else {
      haptics.gentleNudge();
      onToast?.(
        isArabic
          ? 'اجمع عملات أكثر من إتمام الدروس والأهداف اليومية!'
          : 'Earn more Bridge Coins from stars & daily goals!'
      );
    }
  };

  const handlePowerUpAction = (powerUpId: PowerUpId) => {
    const res = purchasePowerUp(powerUpId);
    if (res.ok) {
      haptics.success();
      onToast?.(isArabic ? 'تم إضافة التعزيز لحقيبتك!' : 'Power-up added!');
    } else {
      haptics.gentleNudge();
      onToast?.(isArabic ? 'عملات الجسر غير كافية بعد' : 'Not enough Bridge Coins yet');
    }
  };

  const handleBadgeAction = (badgeId: CommsBadgeId) => {
    if (economy.unlockedBadges.includes(badgeId)) {
      equipCommsBadge(badgeId);
      haptics.tap();
      onToast?.(isArabic ? 'تم تركيب الوسام على ملفك وبطاقة الإنجاز' : 'Badge equipped on profile & share card');
      return;
    }
    const res = purchaseCommsBadge(badgeId);
    onToast?.(
      res.ok
        ? isArabic ? 'تم فتح وتركيب الوسام!' : 'Badge unlocked & equipped!'
        : isArabic ? 'عملات الجسر غير كافية لهذا الوسام' : 'Not enough Bridge Coins'
    );
  };

  const handleFrameAction = (frameId: AvatarFrameId) => {
    if (economy.unlockedFrames.includes(frameId)) {
      equipAvatarFrame(frameId);
      haptics.tap();
      onToast?.(isArabic ? 'تم تركيب الإطار' : 'Frame equipped');
      return;
    }
    const res = purchaseAvatarFrame(frameId);
    onToast?.(
      res.ok
        ? isArabic ? 'تم فتح وتركيب الإطار!' : 'Frame unlocked & equipped!'
        : isArabic ? 'عملات الجسر غير كافية لهذا الإطار' : 'Not enough Bridge Coins'
    );
  };

  const getOwnedPowerUpQty = (id: PowerUpId): number => {
    if (id === 'hint-pack') return economy.hintTokens;
    if (id === 'shield-pack') return economy.shields;
    return economy.doubleCoinBoosts;
  };

  const getBoosterStatusText = (id: BoosterId): string => {
    if (id === 'streak-freeze') {
      return isArabic ? `معك: ${economy.streakFreezes}` : `Owned: ${economy.streakFreezes}`;
    }
    if (id === 'double-xp-15m') {
      return doubleXpSecs > 0
        ? isArabic
          ? `مفعّل: ${formatCountdown(doubleXpSecs)}`
          : `Active: ${formatCountdown(doubleXpSecs)}`
        : isArabic
          ? 'غير مفعّل'
          : 'Ready';
    }
    return isArabic ? `معك: ${economy.bandJumpTokens}` : `Owned: ${economy.bandJumpTokens}`;
  };

  return (
    <div
      data-testid="bridge-coin-shop-modal"
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 pt-safe"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'متجر الجسر' : 'Bridge Coin Store'}
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="tb-android-sheet w-full max-w-2xl max-h-[90dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 pb-safe space-y-4 border-t sm:border shadow-2xl"
        style={{
          backgroundColor: 'var(--surface)',
          color: 'var(--ink)',
          borderColor: 'var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="text-start min-w-0">
            <h2 className="text-lg sm:text-xl font-black truncate" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'متجر عملات الجسر' : 'Bridge Coin Store'}
            </h2>
            <p className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? '١٠٠٪ من تعبك (صفر مدفوعات) · حجم الخط والتباين واللغة مجانية دائماً في الإعدادات'
                : '100% earned free (zero IAP) · Font size, contrast & language stay free in Settings'}
            </p>
          </div>
          <button
            type="button"
            data-testid="bridge-coin-shop-close"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl border cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Balance + Active Boosters Inventory Strip */}
        <div
          className="p-3.5 rounded-2xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-black text-base">
              <span aria-hidden="true">🪙</span>
              <span
                data-testid="shop-coin-balance"
                style={{ color: 'var(--gold)' }}
                className="tabular-nums"
              >
                {economy.coins.toLocaleString()}
              </span>
              <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'عملة جسر' : 'Bridge Coins'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
              <span
                data-testid="shop-inv-freeze"
                className="px-2.5 py-1 rounded-lg border tabular-nums"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                ❄️ {economy.streakFreezes}
              </span>
              <span
                data-testid="shop-inv-double-xp"
                className="px-2.5 py-1 rounded-lg border tabular-nums"
                style={
                  doubleXpSecs > 0
                    ? {
                        backgroundColor: 'var(--fever-soft)',
                        borderColor: 'var(--fever)',
                        color: 'var(--fever)',
                      }
                    : {
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--ink)',
                      }
                }
              >
                ⚡ {doubleXpSecs > 0 ? formatCountdown(doubleXpSecs) : '2× XP'}
              </span>
              <span
                data-testid="shop-inv-band-jump"
                className="px-2.5 py-1 rounded-lg border tabular-nums"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                🎫 {economy.bandJumpTokens}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-testid="shop-unlock-all-free-btn"
            onClick={handleToggleAllFree}
            className="w-full min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
            style={
              isAllUnlocked
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--fever-soft)', color: 'var(--fever)', borderColor: 'var(--fever)' }
            }
          >
            <Unlock size={14} className="shrink-0" />
            <span>
              {isAllUnlocked
                ? isArabic ? 'كل مهام A–Z مفتوحة مجاناً ✓' : 'All A–Z Missions Unlocked Free ✓'
                : isArabic ? 'افتح كل مهام A–Z مجاناً بدون عملات' : 'Unlock All A–Z Missions Free'}
            </span>
          </button>
        </div>

        {/* 3 Clean Categorized Tabs (Boosters | Themes & Titles | Secret Vault) */}
        <div
          role="tablist"
          aria-label={isArabic ? 'أقسام المتجر' : 'Store categories'}
          className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          {(
            [
              { id: 'boosters', ar: 'التعزيزات', en: 'Boosters', Icon: Zap },
              { id: 'themes', ar: 'الثيمات والألقاب', en: 'Themes & Titles', Icon: Palette },
              { id: 'vault', ar: 'الخزنة السرية', en: 'Secret Vault', Icon: Lock },
            ] as const
          ).map(({ id, ar, en, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`store-tab-${id}`}
                onClick={() => {
                  haptics.tap();
                  setTab(id);
                }}
                className="min-h-[48px] px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition text-center leading-tight"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--ink)' }
                }
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{isArabic ? ar : en}</span>
              </button>
            );
          })}
        </div>

        {/* =============================================================== */}
        {/* TAB 1: BOOSTERS (Streak Freeze 150, 2x XP 250, Band-Jump 400)   */}
        {/* =============================================================== */}
        {tab === 'boosters' && (
          <div data-testid="store-panel-boosters" className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'معززات التقدّم الحقيقية' : 'Progression Boosters'}
                </h3>
                <span
                  className="text-[11px] font-bold inline-flex items-center gap-1"
                  style={{ color: 'var(--fever)' }}
                >
                  <ShieldCheck size={13} />
                  <span>{isArabic ? 'محفوظة على جهازك' : 'Saved locally'}</span>
                </span>
              </div>

              {STORE_BOOSTERS.map((booster) => {
                const canAfford = economy.coins >= booster.cost;
                const isXpLive = booster.id === 'double-xp-15m' && doubleXpSecs > 0;
                return (
                  <div
                    key={booster.id}
                    data-testid={`store-booster-card-${booster.id}`}
                    className="p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-start"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: isXpLive ? 'var(--fever)' : 'var(--border)',
                    }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-12 h-12 rounded-2xl border flex items-center justify-center text-xl shrink-0"
                        style={{
                          backgroundColor: isXpLive ? 'var(--fever-soft)' : 'var(--gold-soft)',
                          borderColor: isXpLive ? 'var(--fever)' : 'var(--border)',
                        }}
                        aria-hidden="true"
                      >
                        {booster.icon}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                            {isArabic ? booster.nameAr : booster.nameEn}
                          </h4>
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-black border tabular-nums"
                            style={{
                              backgroundColor: 'var(--surface)',
                              borderColor: 'var(--border)',
                              color: isXpLive ? 'var(--fever)' : 'var(--ink)',
                            }}
                          >
                            {getBoosterStatusText(booster.id)}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? booster.descAr : booster.descEn}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`buy-booster-${booster.id}`}
                      onClick={() => handleBoosterAction(booster.id)}
                      className="min-h-[48px] px-4 rounded-xl text-xs font-black shrink-0 cursor-pointer border tb-pressable whitespace-nowrap"
                      style={
                        canAfford
                          ? {
                              backgroundColor: 'var(--gold)',
                              color: 'var(--gold-ink)',
                              borderColor: 'var(--gold)',
                            }
                          : {
                              backgroundColor: 'var(--surface-2)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border)',
                            }
                      }
                    >
                      🪙 {booster.cost}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Additional Mission Aids & Bonus Packs */}
            <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'مساعدات المهام وحزم التحدي' : 'Mission Aids & Bonus Packs'}
              </h3>
              <div className="space-y-2">
                {POWER_UPS.map((item) => {
                  const owned = getOwnedPowerUpQty(item.id);
                  const canAfford = economy.coins >= item.cost;
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-3 text-start"
                      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg shrink-0" aria-hidden="true">{item.icon}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                              {isArabic ? item.nameAr : item.nameEn}
                            </h4>
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums"
                              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fever)' }}
                            >
                              {isArabic ? `معك: ${owned}` : `Owned: ${owned}`}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                            {isArabic ? item.descAr : item.descEn}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid={`buy-powerup-${item.id}`}
                        onClick={() => handlePowerUpAction(item.id)}
                        className="min-h-[48px] px-3.5 rounded-xl text-xs font-black shrink-0 cursor-pointer border"
                        style={
                          canAfford
                            ? { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                            : { backgroundColor: 'var(--surface-2)', color: 'var(--ink)', borderColor: 'var(--border)' }
                        }
                      >
                        🪙 {item.cost}
                      </button>
                    </div>
                  );
                })}

                {BONUS_CHALLENGE_PACKS.map((pack) => {
                  const unlocked = store.unlockedBonusPacks.includes(pack.id);
                  return (
                    <div
                      key={pack.id}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-3 text-start"
                      style={{ backgroundColor: 'var(--bg)', borderColor: unlocked ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg shrink-0" aria-hidden="true">{pack.icon}</span>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                            {isArabic ? pack.nameAr : pack.nameEn}
                          </h4>
                          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {isArabic ? pack.descAr : pack.descEn}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={unlocked}
                        onClick={() => {
                          const res = buyBonusPack(pack.id);
                          onToast?.(
                            res.ok
                              ? isArabic ? 'تم فتح حزمة التحدي!' : 'Bonus challenge unlocked!'
                              : isArabic ? 'عملات الجسر غير كافية' : 'Not enough coins'
                          );
                        }}
                        className="min-h-[48px] px-3.5 rounded-xl text-xs font-black shrink-0 cursor-pointer border disabled:opacity-65"
                        style={
                          unlocked
                            ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
                            : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {unlocked ? (isArabic ? 'مفتوح ✓' : 'Unlocked ✓') : `🪙 ${pack.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: THEMES & LEARNER TITLES / BADGES / MUSHAF BORDERS        */}
        {/* =============================================================== */}
        {tab === 'themes' && (
          <div data-testid="store-panel-themes" className="space-y-5">
            {/* Visual Themes */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Palette size={15} style={{ color: 'var(--accent)' }} />
                <h3 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'ثيمات التطبيق البصرية' : 'Unlockable Visual Themes'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {themes.map((t) => {
                  const isUnlocked = economy.unlockedThemes.includes(t.id) || t.cost === 0;
                  const isEquipped = themeId === t.id;
                  return (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-2xl border flex flex-col justify-between gap-3 text-start"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                      }}
                    >
                      <div
                        className="h-14 rounded-xl border p-2.5 flex items-center justify-between"
                        style={{ backgroundColor: t.tokens.bg, borderColor: t.tokens.border }}
                      >
                        <div className="space-y-1">
                          <span className="block w-16 h-2 rounded-full" style={{ backgroundColor: t.tokens.ink }} />
                          <span className="block w-10 h-1.5 rounded-full opacity-60" style={{ backgroundColor: t.tokens.inkMuted }} />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-lg" style={{ backgroundColor: t.tokens.accent }} />
                          <span className="w-5 h-5 rounded-lg" style={{ backgroundColor: t.tokens.gold }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                            {isArabic ? t.nameAr : t.nameEn}
                          </h4>
                          <span
                            className="text-[11px] font-black px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }}
                          >
                            {t.isDark ? (isArabic ? 'ليلي' : 'Dark') : (isArabic ? 'نهاري' : 'Light')}
                          </span>
                        </div>
                        <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? t.descAr : t.descEn}
                        </p>
                      </div>

                      <button
                        type="button"
                        data-testid={`store-theme-${t.id}`}
                        onClick={() => handleThemeAction(t.id)}
                        className="w-full min-h-[48px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border"
                        style={
                          isEquipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : isUnlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {isEquipped ? (
                          <><Check size={14} /><span>{isArabic ? 'مفعّل' : 'Active'}</span></>
                        ) : isUnlocked ? (
                          <span>{isArabic ? 'تفعيل الثيم' : 'Equip'}</span>
                        ) : (
                          <><Lock size={13} /><span>🪙 {t.cost}</span></>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Equippable Learner Titles (Shown on Profile & Share Card) */}
            <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award size={15} style={{ color: 'var(--gold)' }} />
                  <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                    {isArabic ? 'ألقاب المتعلّم (تظهر في ملفك وبطاقة المشاركة)' : 'Learner Titles (Profile & Share Card)'}
                  </h3>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ACADEMIC_TITLES.map((title) => {
                  const unlocked = store.unlockedTitles.includes(title.id);
                  const equipped = store.equippedTitle === title.id;
                  return (
                    <div
                      key={title.id}
                      data-testid={`store-title-${title.id}`}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg)', borderColor: equipped ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl shrink-0" aria-hidden="true">{title.badge}</span>
                        <span className="text-xs font-black truncate" style={{ color: 'var(--ink)' }}>
                          {isArabic ? title.nameAr : title.nameEn}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-testid={`equip-title-${title.id}`}
                        onClick={() => {
                          const res = selectTitle(title.id);
                          onToast?.(
                            res.ok
                              ? isArabic ? 'تم تفعيل اللقب على ملفك وبطاقة المشاركة!' : 'Learner title equipped!'
                              : isArabic ? 'عملات الجسر غير كافية' : 'Not enough coins'
                          );
                        }}
                        className="min-h-[48px] px-3.5 rounded-xl text-xs font-black border cursor-pointer shrink-0"
                        style={
                          equipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : unlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {equipped ? (isArabic ? 'مفعّل ✓' : 'Active ✓') : unlocked ? (isArabic ? 'تفعيل' : 'Equip') : `🪙 ${title.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Badges & Avatar Frames */}
            <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <Sparkles size={15} style={{ color: 'var(--fever)' }} />
                <h3 className="text-xs font-black" style={{ color: 'var(--fever)' }}>
                  {isArabic ? 'الأوسمة وإطارات الصورة' : 'Badges & Avatar Frames'}
                </h3>
              </div>

              <div className="space-y-2">
                {COMMS_BADGES.map((badge) => {
                  const isUnlocked = economy.unlockedBadges.includes(badge.id);
                  const isEquipped = economy.equippedBadge === badge.id;
                  return (
                    <div
                      key={badge.id}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-3 text-start"
                      style={{ backgroundColor: 'var(--bg)', borderColor: isEquipped ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-2xl border-2 flex items-center justify-center text-xl shrink-0"
                          style={{ borderColor: badge.accentColor, backgroundColor: 'var(--surface-2)' }}
                          aria-hidden="true"
                        >
                          {badge.icon}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                            {isArabic ? badge.nameAr : badge.nameEn}
                          </h4>
                          <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                            {isArabic ? badge.descAr : badge.descEn}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBadgeAction(badge.id)}
                        className="min-h-[48px] px-3.5 rounded-xl text-xs font-black shrink-0 cursor-pointer border"
                        style={
                          isEquipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : isUnlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {isEquipped ? (isArabic ? 'مركّب ✓' : 'Active ✓') : isUnlocked ? (isArabic ? 'تركيب' : 'Equip') : `🪙 ${badge.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {AVATAR_FRAMES.map((frame) => {
                  const isUnlocked = economy.unlockedFrames.includes(frame.id);
                  const isEquipped = economy.equippedFrame === frame.id;
                  return (
                    <div
                      key={frame.id}
                      className="p-3 rounded-2xl border flex flex-col items-center gap-2 text-center"
                      style={{ backgroundColor: 'var(--bg)', borderColor: isEquipped ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                        style={{ border: `3px solid ${frame.ringColor}`, backgroundColor: frame.accentBg }}
                        aria-hidden="true"
                      >
                        {frame.badge}
                      </div>
                      <span className="text-xs font-black" style={{ color: 'var(--ink)' }}>
                        {isArabic ? frame.nameAr : frame.nameEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFrameAction(frame.id)}
                        className="w-full min-h-[48px] rounded-xl text-xs font-black border cursor-pointer"
                        style={
                          isEquipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : isUnlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {isEquipped ? (isArabic ? 'مركّب ✓' : 'Equipped ✓') : isUnlocked ? (isArabic ? 'تركيب' : 'Equip') : `🪙 ${frame.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mushaf Ornamental Borders */}
            <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <BookOpen size={15} style={{ color: 'var(--gold)' }} />
                <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                  {isArabic ? 'زخرفة إطار المصحف' : 'Mushaf Page Borders'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MUSHAF_BORDERS.map((b) => {
                  const unlocked = store.unlockedBorders.includes(b.id);
                  const equipped = store.equippedBorder === b.id;
                  return (
                    <div
                      key={b.id}
                      className="p-3 rounded-2xl border flex flex-col justify-between gap-2.5"
                      style={{ backgroundColor: 'var(--bg)', borderColor: equipped ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div
                        className="h-12 rounded-xl flex items-center justify-center font-black text-xs"
                        style={{
                          backgroundColor: 'var(--surface)',
                          color: 'var(--ink)',
                          border: `2px solid ${b.previewColor}`,
                          boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4px ${b.previewColor}`,
                        }}
                      >
                        {isArabic ? 'سورة الفاتحة ﴿١﴾' : 'Surah Al-Fatihah (1)'}
                      </div>
                      <div className="text-start">
                        <h4 className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                          {isArabic ? b.nameAr : b.nameEn}
                        </h4>
                        <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? b.descAr : b.descEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const res = selectBorder(b.id);
                          onToast?.(
                            res.ok
                              ? isArabic ? 'تم تفعيل زخرفة المصحف!' : 'Mushaf border equipped!'
                              : isArabic ? 'عملات الجسر غير كافية' : 'Not enough Bridge Coins'
                          );
                        }}
                        className="w-full min-h-[48px] rounded-xl text-xs font-black border cursor-pointer flex items-center justify-center gap-1"
                        style={
                          equipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : unlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {equipped ? (isArabic ? 'مركّب ✓' : 'Equipped ✓') : unlocked ? (isArabic ? 'تركيب' : 'Equip') : `🪙 ${b.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 3: SECRET VAULT (2,500-Coin Sahih al-Bukhari Unlock)        */}
        {/* =============================================================== */}
        {tab === 'vault' && (
          <section
            data-testid="secret-vault-hadith-card"
            aria-label={isArabic ? 'الخزنة السرية · صحيح البخاري' : 'Secret Vault · Sahih al-Bukhari'}
            className="rounded-2xl border-2 p-4 sm:p-5 space-y-4 text-start"
            style={{
              backgroundColor: hadithVaultUnlocked ? 'var(--gold-soft)' : 'var(--bg)',
              borderColor: hadithVaultUnlocked ? 'var(--gold)' : 'var(--border)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: hadithVaultUnlocked ? 'var(--gold)' : 'var(--border)',
                  color: hadithVaultUnlocked ? 'var(--gold)' : 'var(--ink)',
                }}
              >
                {hadithVaultUnlocked ? <BookOpen size={22} /> : <Lock size={20} />}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--gold)',
                      color: 'var(--gold)',
                    }}
                  >
                    {isArabic ? 'خزنة سرية' : 'Secret Vault'}
                  </span>
                  {hadithVaultUnlocked && (
                    <span
                      className="text-[11px] font-black px-2.5 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--fever-soft)', color: 'var(--fever)' }}
                    >
                      {isArabic ? 'مفتوحة مدى الحياة ✓' : 'Unlocked Forever ✓'}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
                  {hadithVaultUnlocked
                    ? isArabic
                      ? 'صحيح البخاري الكامل (٩٧ كتاباً)'
                      : 'Complete Sahih al-Bukhari (97 Books)'
                    : isArabic
                      ? 'خزنة المعرفة السرية · صحيح البخاري'
                      : 'Secret Knowledge Vault · Sahih al-Bukhari'}
                </h3>
                <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {hadithVaultUnlocked
                    ? isArabic
                      ? 'افتح خزنة الأحاديث النبوية الكاملة بالسند والمتن والشرح المبسّط أوفلاين.'
                      : 'Explore authentic Hadith books with Sanad/Matn analysis and clean notes offline.'
                    : isArabic
                      ? 'كنز مخفي للمثابرين — اجمع ٢٬٥٠٠ عملة جسر من تعبك لفتح مكتبة صحيح البخاري السرية بالكامل أوفلاين.'
                      : 'Hidden treasure for dedicated learners — earn 2,500 Bridge Coins to unlock the complete Sahih al-Bukhari Vault offline.'}
                </p>
              </div>
            </div>

            {!hadithVaultUnlocked && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black tabular-nums">
                  <span style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'تقدّمك لفتح الخزنة' : 'Vault Progress'}
                  </span>
                  <span dir="ltr" style={{ color: 'var(--gold)' }}>
                    {Math.min(economy.coins, HADITH_VAULT_COST).toLocaleString()} / {HADITH_VAULT_COST.toLocaleString()} 🪙
                  </span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full overflow-hidden border"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((economy.coins / HADITH_VAULT_COST) * 100))}%`,
                      backgroundColor: 'var(--gold)',
                    }}
                  />
                </div>
              </div>
            )}

            {hadithVaultUnlocked ? (
              <button
                type="button"
                data-testid="secret-vault-hadith-enter-btn"
                onClick={() => {
                  haptics.tap();
                  soundFX.playChipSelect();
                  onClose();
                  onOpenHadithVault?.();
                }}
                className="w-full min-h-[48px] px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer border"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  borderColor: 'var(--accent)',
                }}
              >
                <BookOpen size={16} />
                <span>{isArabic ? 'ادخل خزنة صحيح البخاري' : 'Enter Sahih al-Bukhari Vault'}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="secret-vault-hadith-unlock-btn"
                onClick={() => {
                  const res = purchaseHadithSecretVault();
                  if (res.ok) {
                    setHadithVaultUnlockedState(true);
                    haptics.success();
                    soundFX.playCorrect();
                    fireSafeConfetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
                    onToast?.(
                      isArabic
                        ? 'تم فتح خزنة صحيح البخاري السرية مدى الحياة!'
                        : 'Sahih al-Bukhari Secret Vault unlocked forever!'
                    );
                  } else {
                    haptics.gentleNudge();
                    const left = res.remainingCoinsNeeded ?? HADITH_VAULT_COST;
                    onToast?.(
                      isArabic
                        ? `متبقي ${left.toLocaleString()} عملة جسر لفتح الخزنة السرية — واصل الدروس والنجوم!`
                        : `${left.toLocaleString()} more Bridge Coins needed to unlock the Secret Vault!`
                    );
                  }
                }}
                className="w-full min-h-[48px] px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer border"
                style={
                  economy.coins >= HADITH_VAULT_COST
                    ? {
                        backgroundColor: 'var(--gold)',
                        color: 'var(--gold-ink)',
                        borderColor: 'var(--gold)',
                      }
                    : {
                        backgroundColor: 'var(--surface)',
                        color: 'var(--ink)',
                        borderColor: 'var(--border)',
                      }
                }
              >
                <Lock size={15} />
                <span>
                  {isArabic
                    ? `افتح الخزنة السرية (${HADITH_VAULT_COST.toLocaleString()} 🪙)`
                    : `Unlock Secret Vault (${HADITH_VAULT_COST.toLocaleString()} 🪙)`}
                </span>
              </button>
            )}
          </section>
        )}

        {/* Collapsible Recent Coin Activity */}
        <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setHistoryExpanded((v) => !v)}
            className="w-full min-h-[48px] px-3.5 py-2 flex items-center justify-between text-xs font-black cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            <span className="flex items-center gap-1.5">
              <History size={14} />
              <span>{isArabic ? `سجل العملات (${economy.coinHistory.length})` : `Recent Coin Activity (${economy.coinHistory.length})`}</span>
            </span>
            {historyExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {historyExpanded && (
            <div className="px-3.5 pb-3 space-y-1.5 border-t" style={{ borderColor: 'var(--border)' }}>
              {economy.coinHistory.length === 0 ? (
                <p className="text-xs py-2" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'أكمل أول درس لترى سجل عملاتك هنا.' : 'Complete a level to see coin history.'}
                </p>
              ) : (
                economy.coinHistory.slice(0, 8).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between gap-2 text-xs pt-1.5">
                    <span className="truncate font-semibold" style={{ color: 'var(--ink)' }}>
                      {isArabic ? tx.reasonAr : tx.reasonEn}
                    </span>
                    <span className="font-black shrink-0 tabular-nums" style={{ color: tx.delta >= 0 ? 'var(--accent)' : 'var(--gold)' }}>
                      {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} 🪙
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
