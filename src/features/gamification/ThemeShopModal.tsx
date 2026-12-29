// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Award, Palette, Zap } from 'lucide-react';
import { haptics } from '../../utils/haptics';
import { soundFX } from '../../utils/soundFX';
import { StoreHeroHeader } from './store/StoreHeroHeader';
import { AppearanceTab } from './store/AppearanceTab';
import { BoostersTab } from './store/BoostersTab';
import { IdentityTab } from './store/IdentityTab';
import { useStoreController } from './store/useStoreController';

export interface ThemeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro?: boolean;
  isArabic?: boolean;
  onToast?: (msg: string) => void;
  onOpenHadithVault?: () => void;
}

type StoreTab = 'appearance' | 'boosters' | 'identity';

const STORE_TABS: readonly { id: StoreTab; ar: string; en: string; Icon: typeof Palette }[] = [
  { id: 'appearance', ar: 'المظهر والمصحف', en: 'Themes & Mushaf', Icon: Palette },
  { id: 'boosters', ar: 'التعزيزات', en: 'Boosters', Icon: Zap },
  { id: 'identity', ar: 'الهوية والأوسمة', en: 'Identity & Badges', Icon: Award },
];

/**
 * Modular Bridge Coin Store bottom-sheet / centered-modal shell.
 * Defaults to Themes & Mushaf, with curated Boosters and Identity & Badges tabs.
 */
export function ThemeShopModal({
  isOpen,
  onClose,
  isPro = false,
  isArabic = true,
  onToast,
}: ThemeShopModalProps) {
  const [tab, setTab] = useState<StoreTab>('appearance');

  const ctrl = useStoreController({ isOpen, isPro, isArabic, onToast });

  const handleClose = () => {
    ctrl.stopThemePreview(true);
    onClose();
  };

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        ctrl.stopThemePreview(true);
        onClose();
      }
    };
    const onHardwareBack = (event: Event) => {
      event.preventDefault();
      ctrl.stopThemePreview(true);
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose, ctrl.stopThemePreview]);

  if (!isOpen) return null;

  const selectTab = (nextTab: StoreTab) => {
    haptics.select();
    soundFX.playChipSelect();
    setTab(nextTab);
  };

  const handleTabKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const dirStep = isArabic ? -1 : 1;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + dirStep + STORE_TABS.length) % STORE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - dirStep + STORE_TABS.length) % STORE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = STORE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = STORE_TABS[nextIdx];
      selectTab(target.id);
      document.getElementById(`store-tab-btn-${target.id}`)?.focus();
    }
  };

  return (
    <div
      data-testid="bridge-coin-shop-modal"
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 pt-safe"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bridge-coin-store-title"
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={handleClose}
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

        <StoreHeroHeader
          coins={ctrl.economy.coins}
          streakFreezes={ctrl.economy.streakFreezes}
          shields={ctrl.economy.shields}
          doubleXpSecs={ctrl.doubleXpSecs}
          previewThemeLabel={ctrl.previewThemeLabel}
          previewSecsLeft={ctrl.previewSecsLeft}
          isArabic={isArabic}
          onCancelPreview={() => ctrl.stopThemePreview(true)}
          onClose={handleClose}
        />

        {/* 3 Visual, Scannable Store Tabs */}
        <div
          role="tablist"
          aria-label={isArabic ? 'أقسام المتجر' : 'Store categories'}
          className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          {STORE_TABS.map(({ id, ar, en, Icon }, idx) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`store-tab-btn-${id}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                data-testid={`store-tab-${id}`}
                onClick={() => selectTab(id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="relative min-w-0 min-h-[48px] px-1.5 sm:px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-black flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer transition-colors duration-150 text-center leading-tight overflow-hidden"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                        borderBottom: '3px solid var(--accent-lip)',
                      }
                    : { color: 'var(--ink)' }
                }
              >
                <Icon size={14} className="shrink-0" aria-hidden="true" />
                <span className="max-w-full break-words leading-tight">{isArabic ? ar : en}</span>
              </button>
            );
          })}
        </div>

        {tab === 'appearance' && (
          <div role="tabpanel" aria-labelledby="store-tab-btn-appearance">
            <AppearanceTab
              themes={ctrl.themes}
              activeThemeId={ctrl.themeId}
              unlockedThemes={ctrl.economy.unlockedThemes}
              unlockedBorders={ctrl.store.unlockedBorders}
              equippedBorder={ctrl.store.equippedBorder}
              coins={ctrl.economy.coins}
              previewThemeId={ctrl.previewThemeId}
              previewSecsLeft={ctrl.previewSecsLeft}
              shakingId={ctrl.shakingId}
              justBoughtId={ctrl.justBoughtId}
              isArabic={isArabic}
              onThemeAction={ctrl.handleThemeAction}
              onPreviewTheme={ctrl.handlePreviewTheme}
              onBorderAction={ctrl.handleBorderAction}
            />
          </div>
        )}

        {tab === 'boosters' && (
          <div role="tabpanel" aria-labelledby="store-tab-btn-boosters">
            <BoostersTab
              boosters={ctrl.curatedBoosters}
              coins={ctrl.economy.coins}
              shakingId={ctrl.shakingId}
              justBoughtId={ctrl.justBoughtId}
              isArabic={isArabic}
              onBuy={ctrl.handleBoosterBuy}
            />
          </div>
        )}

        {tab === 'identity' && (
          <div role="tabpanel" aria-labelledby="store-tab-btn-identity">
            <IdentityTab
              coins={ctrl.economy.coins}
              unlockedFrames={ctrl.economy.unlockedFrames}
              equippedFrame={ctrl.economy.equippedFrame}
              unlockedTitles={ctrl.store.unlockedTitles}
              equippedTitle={ctrl.store.equippedTitle}
              coinHistory={ctrl.economy.coinHistory}
              shakingId={ctrl.shakingId}
              justBoughtId={ctrl.justBoughtId}
              isArabic={isArabic}
              onFrameAction={ctrl.handleFrameAction}
              onTitleAction={ctrl.handleTitleAction}
            />
          </div>
        )}
      </div>
    </div>
  );
}
