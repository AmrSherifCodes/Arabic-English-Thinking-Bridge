// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Lock,
  Palette,
  Shield,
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
import { toggleAllMissionsUnlocked, useCommsTimeline } from '../commsTimeline/timelineEngine';

interface ThemeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro?: boolean;
  isArabic?: boolean;
  onToast?: (msg: string) => void;
}

export function ThemeShopModal({
  isOpen,
  onClose,
  isPro = false,
  isArabic = true,
  onToast,
}: ThemeShopModalProps) {
  const [tab, setTab] = useState<'powerups' | 'badges' | 'frames' | 'themes'>('powerups');
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const { themeId, themes, selectTheme } = useThemeStore();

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

  const handlePowerUpAction = (powerUpId: PowerUpId) => {
    const res = purchasePowerUp(powerUpId);
    if (res.ok) {
      onToast?.(
        isArabic ? '⚡ تم شراء التعزيز وإضافته لحقيبتك!' : '⚡ Power-up added to your loadout!'
      );
    } else {
      onToast?.(
        isArabic
          ? '🪙 عملات المتعة غير كافية — أكمل أي مهمة أو فعّل الفتح المجاني بالأسفل!'
          : '🪙 Not enough fun coins — complete a mission or toggle Unlock All Free!'
      );
    }
  };

  const handleBadgeAction = (badgeId: CommsBadgeId) => {
    const isUnlocked = economy.unlockedBadges.includes(badgeId);
    if (isUnlocked) {
      equipCommsBadge(badgeId);
      onToast?.(isArabic ? '🎖️ تم تركيب الوسام' : '🎖️ Comms badge equipped');
      return;
    }

    const res = purchaseCommsBadge(badgeId);
    if (res.ok) {
      onToast?.(isArabic ? '🎉 تم فتح وتركيب الوسام!' : '🎉 Comms badge unlocked & equipped!');
    } else {
      onToast?.(
        isArabic
          ? '🪙 عملات الجسر غير كافية لهذا الوسام'
          : '🪙 Not enough Bridge Coins for this badge'
      );
    }
  };

  const handleThemeAction = (targetId: ThemeId) => {
    const isUnlocked = economy.unlockedThemes.includes(targetId);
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
          ? '🪙 عملات الجسر غير كافية — أكمل المهام وافتح الصناديق لكسب المزيد!'
          : '🪙 Not enough Bridge Coins — complete missions & chests to earn more!'
      );
    }
  };

  const handleFrameAction = (frameId: AvatarFrameId) => {
    const isUnlocked = economy.unlockedFrames.includes(frameId);
    if (isUnlocked) {
      equipAvatarFrame(frameId);
      onToast?.(isArabic ? '✨ تم تركيب الإطار' : '✨ Avatar frame equipped');
      return;
    }

    const res = purchaseAvatarFrame(frameId);
    if (res.ok) {
      onToast?.(isArabic ? '🎉 تم فتح وتركيب الإطار!' : '🎉 Avatar frame unlocked!');
    } else {
      onToast?.(
        isArabic
          ? '🪙 عملات الجسر غير كافية لهذا الإطار'
          : '🪙 Not enough Bridge Coins for this frame'
      );
    }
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
      aria-label={isArabic ? 'متجر عملات الجسر' : 'Bridge Coin Store'}
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 pb-safe space-y-4 border shadow-2xl"
        style={{
          backgroundColor: 'var(--surface)',
          color: 'var(--ink)',
          borderColor: 'var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="text-start">
            <h2 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? '🪙 متجر عملات الجسر (للمتعة)' : '🪙 Bridge Coin Store (For Fun)'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'العملات اختيارية تماماً وللمتعة — يمكنك فتح كل المهام مجاناً في أي وقت'
                : 'Coins are 100% optional & just for fun — unlock all missions free anytime'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl border cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink-muted)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Balance + Free Full-Unlock Bar */}
        <div
          className="p-3.5 rounded-2xl border space-y-2.5"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-black text-sm">
              <span>🪙</span>
              <span style={{ color: 'var(--gold)' }} className="tabular-nums">
                {economy.coins}
              </span>
              <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'عملة جسر' : 'Bridge Coins'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-black">
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 tabular-nums">
                🛡️ {economy.shields}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 tabular-nums">
                💡 {economy.hintTokens}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-300 tabular-nums">
                ⚡ {economy.doubleCoinBoosts}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-testid="shop-unlock-all-free-btn"
            onClick={handleToggleAllFree}
            className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
              isAllUnlocked
                ? 'bg-emerald-500 text-[#0B1120] border-emerald-400'
                : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/45 text-cyan-200'
            }`}
          >
            <Unlock size={14} />
            <span>
              {isAllUnlocked
                ? isArabic
                  ? 'كل مهام A–Z مفتوحة مجاناً ✓ (اضغط للعودة للتدرّج)'
                  : 'All A–Z Missions Unlocked Free ✓ (Switch to Guided)'
                : isArabic
                  ? 'افتح كل مهام A–Z مجاناً بدون عملات 🔓'
                  : 'Unlock All A–Z Missions Free (No Coins Needed) 🔓'}
            </span>
          </button>
        </div>

        {/* 4 Tabs */}
        <div
          className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('powerups')}
            className="min-h-[44px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
            style={
              tab === 'powerups'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            <Zap size={13} />
            <span>{isArabic ? 'تعزيزات' : 'Boosts'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('badges')}
            className="min-h-[44px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
            style={
              tab === 'badges'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            <Sparkles size={13} />
            <span>{isArabic ? 'الأوسمة' : 'Badges'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('frames')}
            className="min-h-[44px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
            style={
              tab === 'frames'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            <Award size={13} />
            <span>{isArabic ? 'الإطارات' : 'Frames'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('themes')}
            className="min-h-[44px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
            style={
              tab === 'themes'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            <Palette size={13} />
            <span>{isArabic ? 'الثيمات' : 'Themes'}</span>
          </button>
        </div>

        {/* Power-Ups Tab */}
        {tab === 'powerups' && (
          <div className="space-y-2.5">
            {POWER_UPS.map((item) => {
              const owned = getOwnedQty(item.id);
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-start"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-xl shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                          {isArabic ? item.nameAr : item.nameEn}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-800 text-cyan-300 tabular-nums">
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
                    className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black shrink-0 flex items-center gap-1 cursor-pointer transition active:scale-95 border"
                    style={{
                      backgroundColor: 'var(--gold)',
                      color: 'var(--gold-ink)',
                      borderColor: 'var(--gold)',
                    }}
                  >
                    <span>🪙 {item.cost}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Badges Tab */}
        {tab === 'badges' && (
          <div className="space-y-2.5">
            {COMMS_BADGES.map((badge) => {
              const isUnlocked = economy.unlockedBadges.includes(badge.id);
              const isEquipped = economy.equippedBadge === badge.id;

              return (
                <div
                  key={badge.id}
                  className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-start"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl border-2 flex items-center justify-center text-xl shrink-0"
                      style={{
                        borderColor: badge.accentColor,
                        backgroundColor: 'rgba(15, 23, 42, 0.7)',
                      }}
                    >
                      {badge.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                        {isArabic ? badge.nameAr : badge.nameEn}
                      </h3>
                      <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? badge.descAr : badge.descEn}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBadgeAction(badge.id)}
                    className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-black shrink-0 flex items-center gap-1 cursor-pointer transition active:scale-95 border"
                    style={
                      isEquipped
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderColor: 'var(--accent)',
                          }
                        : isUnlocked
                          ? {
                              backgroundColor: 'var(--surface)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border)',
                            }
                          : {
                              backgroundColor: 'var(--gold)',
                              color: 'var(--gold-ink)',
                              borderColor: 'var(--gold)',
                            }
                    }
                  >
                    {isEquipped ? (
                      <>
                        <Check size={13} />
                        <span>{isArabic ? 'مركّب' : 'Active'}</span>
                      </>
                    ) : isUnlocked ? (
                      <span>{isArabic ? 'تركيب' : 'Equip'}</span>
                    ) : (
                      <>
                        <Lock size={12} />
                        <span>🪙 {badge.cost}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Themes List */}
        {tab === 'themes' && (
          <div className="space-y-3">
            {themes.map((t) => {
              const isUnlocked = economy.unlockedThemes.includes(t.id) || Boolean(t.freeForPro && isPro);
              const isEquipped = themeId === t.id;
              const effectiveCost = t.freeForPro && isPro ? 0 : t.cost;

              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-start"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl border-2 shrink-0 flex items-center justify-center gap-1 p-1.5"
                      style={{
                        backgroundColor: t.tokens.bg,
                        borderColor: t.tokens.accent,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: t.tokens.accent }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: t.tokens.gold }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                          {isArabic ? t.nameAr : t.nameEn}
                        </h3>
                      </div>
                      <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {isArabic ? t.descAr : t.descEn}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleThemeAction(t.id)}
                    className="min-h-[48px] px-3.5 py-2 rounded-xl text-xs font-black shrink-0 flex items-center gap-1.5 cursor-pointer transition active:scale-95 border"
                    style={
                      isEquipped
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderColor: 'var(--accent)',
                          }
                        : isUnlocked
                          ? {
                              backgroundColor: 'var(--surface)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border)',
                            }
                          : {
                              backgroundColor: 'var(--gold)',
                              color: 'var(--gold-ink)',
                              borderColor: 'var(--gold)',
                            }
                    }
                  >
                    {isEquipped ? (
                      <>
                        <Check size={14} />
                        <span>{isArabic ? 'مفعّل' : 'Active'}</span>
                      </>
                    ) : isUnlocked ? (
                      <span>{isArabic ? 'تفعيل' : 'Equip'}</span>
                    ) : (
                      <>
                        <Lock size={13} />
                        <span>🪙 {effectiveCost}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Frames List */}
        {tab === 'frames' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AVATAR_FRAMES.map((frame) => {
              const isUnlocked = economy.unlockedFrames.includes(frame.id);
              const isEquipped = economy.equippedFrame === frame.id;

              return (
                <div
                  key={frame.id}
                  className="p-3.5 rounded-2xl border flex flex-col justify-between gap-3 text-center"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: isEquipped ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-black"
                      style={{
                        border: `3px solid ${frame.ringColor}`,
                        backgroundColor: frame.accentBg,
                      }}
                    >
                      {frame.badge}
                    </div>
                    <h3 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                      {isArabic ? frame.nameAr : frame.nameEn}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFrameAction(frame.id)}
                    className="w-full min-h-[48px] px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 border"
                    style={
                      isEquipped
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderColor: 'var(--accent)',
                          }
                        : isUnlocked
                          ? {
                              backgroundColor: 'var(--surface)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border)',
                            }
                          : {
                              backgroundColor: 'var(--gold)',
                              color: 'var(--gold-ink)',
                              borderColor: 'var(--gold)',
                            }
                    }
                  >
                    {isEquipped ? (
                      <>
                        <Check size={14} />
                        <span>{isArabic ? 'مركّب' : 'Equipped'}</span>
                      </>
                    ) : isUnlocked ? (
                      <span>{isArabic ? 'تركيب' : 'Equip'}</span>
                    ) : (
                      <>
                        <Lock size={13} />
                        <span>🪙 {frame.cost}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Collapsible Recent Coin Activity */}
        <div
          className="rounded-2xl border overflow-hidden"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={() => setHistoryExpanded((v) => !v)}
            className="w-full min-h-[44px] px-3.5 py-2 flex items-center justify-between text-xs font-black cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            <span className="flex items-center gap-1.5">
              <History size={14} />
              <span>
                {isArabic
                  ? `سجل العملات (${economy.coinHistory.length})`
                  : `Recent Coin Activity (${economy.coinHistory.length})`}
              </span>
            </span>
            {historyExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {historyExpanded && (
            <div className="px-3.5 pb-3 space-y-1.5 border-t" style={{ borderColor: 'var(--border)' }}>
              {economy.coinHistory.length === 0 ? (
                <p className="text-[11px] py-2" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic
                    ? 'أكمل أول مهمة لترى سجل عملات الجسر هنا.'
                    : 'Complete a mission to see your Bridge Coin log here.'}
                </p>
              ) : (
                economy.coinHistory.slice(0, 8).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 text-[11px] pt-1.5"
                  >
                    <span className="truncate font-semibold" style={{ color: 'var(--ink)' }}>
                      {isArabic ? tx.reasonAr : tx.reasonEn}
                    </span>
                    <span
                      className={`font-black shrink-0 tabular-nums ${
                        tx.delta >= 0 ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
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
