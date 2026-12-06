// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Lock,
  Palette,
  Sparkles,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  AvatarFrameId,
  COMMS_BADGES,
  CommsBadgeId,
  POWER_UPS,
  PowerUpId,
  equipAvatarFrame,
  equipCommsBadge,
  purchaseAvatarFrame,
  purchaseCommsBadge,
  purchasePowerUp,
  purchaseThemeUnlock,
  useEconomy,
} from './economy';
import { ThemeId, useThemeStore } from './themeStore';
import {
  ACADEMIC_TITLES,
  BONUS_CHALLENGE_PACKS,
  MUSHAF_BORDERS,
  useStoreCatalog,
} from './storeCatalog';
import { toggleAllMissionsUnlocked, useCommsTimeline } from '../commsTimeline/timelineEngine';
import { RELEASE_FLAGS } from '../../config/releaseFlags';

interface ThemeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro?: boolean;
  isArabic?: boolean;
  onToast?: (msg: string) => void;
}

type StoreTab = 'themes' | 'mushaf' | 'titles' | 'powerups' | 'badges';

export function ThemeShopModal({
  isOpen,
  onClose,
  isPro = false,
  isArabic = true,
  onToast,
}: ThemeShopModalProps) {
  const [tab, setTab] = useState<StoreTab>('themes');
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const { themeId, themes, selectTheme } = useThemeStore();
  const { store, selectBorder, selectTitle, buyBonusPack } = useStoreCatalog();

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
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
          ? '🔓 تم فتح كل مهام A–Z مجاناً!'
          : '🔓 All A–Z missions unlocked free!'
        : isArabic
          ? '🧭 تم تفعيل التدرّج خطوة بخطوة'
          : '🧭 Step-by-step progression restored'
    );
  };

  const handleThemeAction = (targetId: ThemeId) => {
    const def = themes.find((t) => t.id === targetId);
    const isUnlocked = economy.unlockedThemes.includes(targetId) || def?.cost === 0;
    if (isUnlocked) {
      selectTheme(targetId);
      onToast?.(isArabic ? '🎨 تم تطبيق الثيم بنجاح' : '🎨 Theme equipped');
      return;
    }

    const res = purchaseThemeUnlock(targetId, isPro);
    if (res.ok) {
      onToast?.(isArabic ? '🎉 تم فتح وتفعيل الثيم!' : '🎉 Theme unlocked & equipped!');
    } else {
      onToast?.(
        isArabic
          ? '🪙 اجمع عملات أكثر من إتمام الدروس والأهداف اليومية!'
          : '🪙 Earn more Bridge Coins from stars & daily goals!'
      );
    }
  };

  const handlePowerUpAction = (powerUpId: PowerUpId) => {
    const res = purchasePowerUp(powerUpId);
    if (res.ok) {
      onToast?.(isArabic ? '⚡ تم إضافة التعزيز لحقيبتك!' : '⚡ Power-up added!');
    } else {
      onToast?.(isArabic ? '🪙 عملات الجسر غير كافية بعد' : '🪙 Not enough Bridge Coins yet');
    }
  };

  const handleBadgeAction = (badgeId: CommsBadgeId) => {
    if (economy.unlockedBadges.includes(badgeId)) {
      equipCommsBadge(badgeId);
      onToast?.(isArabic ? '🎖️ تم تركيب الوسام' : '🎖️ Badge equipped');
      return;
    }
    const res = purchaseCommsBadge(badgeId);
    onToast?.(
      res.ok
        ? isArabic ? '🎉 تم فتح وتركيب الوسام!' : '🎉 Badge unlocked!'
        : isArabic ? '🪙 عملات الجسر غير كافية لهذا الوسام' : '🪙 Not enough Bridge Coins'
    );
  };

  const handleFrameAction = (frameId: AvatarFrameId) => {
    if (economy.unlockedFrames.includes(frameId)) {
      equipAvatarFrame(frameId);
      onToast?.(isArabic ? '✨ تم تركيب الإطار' : '✨ Frame equipped');
      return;
    }
    const res = purchaseAvatarFrame(frameId);
    onToast?.(
      res.ok
        ? isArabic ? '🎉 تم فتح وتركيب الإطار!' : '🎉 Frame unlocked!'
        : isArabic ? '🪙 عملات الجسر غير كافية لهذا الإطار' : '🪙 Not enough Bridge Coins'
    );
  };

  const getOwnedQty = (id: PowerUpId): number => {
    if (id === 'hint-pack') return economy.hintTokens;
    if (id === 'shield-pack') return economy.shields;
    return economy.doubleCoinBoosts;
  };

  return (
    <div
      data-testid="bridge-coin-shop-modal"
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 pt-safe"
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'متجر الجسر' : 'Bridge Store'}
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="tb-android-sheet w-full max-w-2xl max-h-[88dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl p-5 pb-safe space-y-4 border-t sm:border shadow-2xl"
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
          <div className="text-start">
            <h2 className="text-lg sm:text-xl font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? '🪙 متجر الجسر — كله مجاني من تعبك' : '🪙 Bridge Store — 100% Earned Free'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'اكسب العملات من النجوم، الأهداف اليومية، ومراجعة المصحف (صفر مدفوعات حقيقية)'
                : 'Earn coins strictly from stars, daily goals & Hifz reviews (zero real-money IAP)'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl border cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Balance + Free Full-Unlock Bar */}
        <div
          className="p-3.5 rounded-2xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-black text-base">
              <span>🪙</span>
              <span style={{ color: 'var(--gold)' }} className="tabular-nums">
                {economy.coins}
              </span>
              <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'عملة جسر' : 'Bridge Coins'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-black">
              <span className="px-2.5 py-1 rounded-lg tabular-nums" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                🛡️ {economy.shields}
              </span>
              <span className="px-2.5 py-1 rounded-lg tabular-nums" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}>
                💡 {economy.hintTokens}
              </span>
              <span className="px-2.5 py-1 rounded-lg tabular-nums" style={{ backgroundColor: 'var(--fever-soft)', color: 'var(--fever)' }}>
                ⚡ {economy.doubleCoinBoosts}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-testid="shop-unlock-all-free-btn"
            onClick={handleToggleAllFree}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
            style={
              isAllUnlocked
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--fever-soft)', color: 'var(--fever)', borderColor: 'var(--fever)' }
            }
          >
            <Unlock size={14} />
            <span>
              {isAllUnlocked
                ? isArabic ? 'كل مهام A–Z مفتوحة مجاناً ✓' : 'All A–Z Missions Unlocked Free ✓'
                : isArabic ? 'افتح كل مهام A–Z مجاناً بدون عملات 🔓' : 'Unlock All A–Z Missions Free 🔓'}
            </span>
          </button>
        </div>

        {/* Visual Store Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
          {(
            [
              { id: 'themes', ar: 'الثيمات', en: 'Themes', Icon: Palette, customize: false },
              { id: 'mushaf', ar: 'زخرفة المصحف', en: 'Mushaf', Icon: BookOpen, customize: true },
              { id: 'titles', ar: 'الألقاب والإطارات', en: 'Titles & Frames', Icon: Award, customize: true },
              { id: 'powerups', ar: 'الدروع والتعزيزات', en: 'Shields & Boosts', Icon: Zap, customize: false },
              { id: 'badges', ar: 'الأوسمة', en: 'Badges', Icon: Sparkles, customize: true },
            ] as const
          )
            .filter((item) => RELEASE_FLAGS.SHOW_AD_CUSTOMIZE_TAB || !item.customize)
            .map(({ id, ar, en, Icon }) => (
            <button
              key={id}
              type="button"
              data-testid={`store-tab-${id}`}
              onClick={() => setTab(id)}
              className="flex-1 min-w-[96px] min-h-[42px] px-2.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
              style={
                tab === id
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              <Icon size={13} />
              <span>{isArabic ? ar : en}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: VISUAL THEMES (Card Grid with Live Mini-Preview) */}
        {tab === 'themes' && (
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
                  {/* Live Mini UI Preview */}
                  <div
                    className="h-16 rounded-xl border p-2.5 flex items-center justify-between"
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
                      <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                        {isArabic ? t.nameAr : t.nameEn}
                      </h3>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }}>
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
                    className="w-full min-h-[44px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border"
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
        )}

        {/* TAB 2: MUSHAF ORNAMENTAL BORDERS */}
        {tab === 'mushaf' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MUSHAF_BORDERS.map((b) => {
              const unlocked = store.unlockedBorders.includes(b.id);
              const equipped = store.equippedBorder === b.id;
              return (
                <div
                  key={b.id}
                  className="p-3.5 rounded-2xl border flex flex-col justify-between gap-3"
                  style={{ backgroundColor: 'var(--bg)', borderColor: equipped ? 'var(--accent)' : 'var(--border)' }}
                >
                  <div
                    className="h-14 rounded-xl flex items-center justify-center font-black text-xs"
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: `2px solid ${b.previewColor}`,
                      boxShadow: `inset 0 0 0 3px var(--bg), inset 0 0 0 4px ${b.previewColor}`,
                    }}
                  >
                    سورة الفاتحة ﴿١﴾
                  </div>
                  <div>
                    <h3 className="text-sm font-black">{isArabic ? b.nameAr : b.nameEn}</h3>
                    <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{isArabic ? b.descAr : b.descEn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = selectBorder(b.id);
                      onToast?.(
                        res.ok
                          ? isArabic ? '📖 تم تفعيل زخرفة المصحف!' : '📖 Mushaf border equipped!'
                          : isArabic ? '🪙 عملات الجسر غير كافية' : '🪙 Not enough Bridge Coins'
                      );
                    }}
                    className="w-full min-h-[44px] rounded-xl text-xs font-black border cursor-pointer flex items-center justify-center gap-1"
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
        )}

        {/* TAB 3: ACADEMIC TITLES & AVATAR FRAMES */}
        {tab === 'titles' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                {isArabic ? 'الألقاب الأكاديمية (تظهر في تقرير الطالب)' : 'Academic Titles'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ACADEMIC_TITLES.map((title) => {
                  const unlocked = store.unlockedTitles.includes(title.id);
                  const equipped = store.equippedTitle === title.id;
                  return (
                    <div
                      key={title.id}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg)', borderColor: equipped ? 'var(--accent)' : 'var(--border)' }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl">{title.badge}</span>
                        <span className="text-xs font-black truncate">{isArabic ? title.nameAr : title.nameEn}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const res = selectTitle(title.id);
                          onToast?.(
                            res.ok
                              ? isArabic ? '🎓 تم تفعيل اللقب الأكاديمي!' : '🎓 Academic title equipped!'
                              : isArabic ? '🪙 عملات الجسر غير كافية' : '🪙 Not enough coins'
                          );
                        }}
                        className="min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer shrink-0"
                        style={
                          equipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : unlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {equipped ? '✓' : unlocked ? (isArabic ? 'تفعيل' : 'Equip') : `🪙 ${title.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
                {isArabic ? 'إطارات الصورة الشخصية' : 'Profile Avatar Frames'}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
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
                      >
                        {frame.badge}
                      </div>
                      <span className="text-xs font-black">{isArabic ? frame.nameAr : frame.nameEn}</span>
                      <button
                        type="button"
                        onClick={() => handleFrameAction(frame.id)}
                        className="w-full min-h-[38px] rounded-xl text-xs font-black border cursor-pointer"
                        style={
                          isEquipped
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                            : isUnlocked
                              ? { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                              : { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }
                        }
                      >
                        {isEquipped ? (isArabic ? 'مركّب ✓' : 'Equipped') : isUnlocked ? (isArabic ? 'تركيب' : 'Equip') : `🪙 ${frame.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SHIELDS, POWER-UPS & BONUS CHALLENGE UNLOCKS */}
        {tab === 'powerups' && (
          <div className="space-y-3">
            {POWER_UPS.map((item) => {
              const owned = getOwnedQty(item.id);
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-start"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0" style={{ backgroundColor: 'var(--gold-soft)' }}>
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-black">{isArabic ? item.nameAr : item.nameEn}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fever)' }}>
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
                    className="min-h-[44px] px-3.5 rounded-xl text-xs font-black shrink-0 cursor-pointer border"
                    style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)', borderColor: 'var(--gold)' }}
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
                  className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-start"
                  style={{ backgroundColor: 'var(--bg)', borderColor: unlocked ? 'var(--accent)' : 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0" style={{ backgroundColor: 'var(--accent-soft)' }}>
                      {pack.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black">{isArabic ? pack.nameAr : pack.nameEn}</h3>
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
                          ? isArabic ? '🎉 تم فتح حزمة التحدي!' : '🎉 Bonus challenge unlocked!'
                          : isArabic ? '🪙 عملات الجسر غير كافية' : '🪙 Not enough coins'
                      );
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl text-xs font-black shrink-0 cursor-pointer border disabled:opacity-60"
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
        )}

        {/* TAB 5: COMMS BADGES */}
        {tab === 'badges' && (
          <div className="space-y-2.5">
            {COMMS_BADGES.map((badge) => {
              const isUnlocked = economy.unlockedBadges.includes(badge.id);
              const isEquipped = economy.equippedBadge === badge.id;
              return (
                <div
                  key={badge.id}
                  className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-start"
                  style={{ backgroundColor: 'var(--bg)', borderColor: isEquipped ? 'var(--accent)' : 'var(--border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl border-2 flex items-center justify-center text-xl shrink-0"
                      style={{ borderColor: badge.accentColor, backgroundColor: 'var(--surface-2)' }}
                    >
                      {badge.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black">{isArabic ? badge.nameAr : badge.nameEn}</h3>
                      <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? badge.descAr : badge.descEn}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBadgeAction(badge.id)}
                    className="min-h-[44px] px-3 rounded-xl text-xs font-black shrink-0 cursor-pointer border"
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
        )}

        {/* Collapsible Recent Coin Activity */}
        <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setHistoryExpanded((v) => !v)}
            className="w-full min-h-[44px] px-3.5 py-2 flex items-center justify-between text-xs font-black cursor-pointer"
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
                <p className="text-[11px] py-2" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'أكمل أول درس لترى سجل عملاتك هنا.' : 'Complete a level to see coin history.'}
                </p>
              ) : (
                economy.coinHistory.slice(0, 8).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between gap-2 text-[11px] pt-1.5">
                    <span className="truncate font-semibold">{isArabic ? tx.reasonAr : tx.reasonEn}</span>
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
