// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { BookOpen, Palette } from 'lucide-react';
import type { ThemeDefinition, ThemeId } from '../themeStore';
import { MUSHAF_BORDERS, type MushafBorderId } from '../storeCatalog';
import { ThemePreviewCard } from './ThemePreviewCard';
import { MushafFrameCard } from './MushafFrameCard';

export interface AppearanceTabProps {
  themes: ThemeDefinition[];
  activeThemeId: ThemeId;
  unlockedThemes: ThemeId[];
  unlockedBorders: MushafBorderId[];
  equippedBorder: MushafBorderId;
  coins: number;
  previewThemeId: ThemeId | null;
  previewSecsLeft: number;
  shakingId: string | null;
  justBoughtId: string | null;
  isArabic: boolean;
  onThemeAction: (id: ThemeId) => void;
  onPreviewTheme: (id: ThemeId) => void;
  onBorderAction: (id: MushafBorderId) => void;
}

/**
 * Tab 1 (Default): Visual App Themes with live previews + Ornamental Mushaf Frames.
 */
export function AppearanceTab({
  themes,
  activeThemeId,
  unlockedThemes,
  unlockedBorders,
  equippedBorder,
  coins,
  previewThemeId,
  previewSecsLeft,
  shakingId,
  justBoughtId,
  isArabic,
  onThemeAction,
  onPreviewTheme,
  onBorderAction,
}: AppearanceTabProps) {
  return (
    <div data-testid="store-panel-appearance" className="space-y-5">
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Palette size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h2 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
            {isArabic ? 'مظاهر التطبيق' : 'App Themes'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {themes.map((t) => (
            <ThemePreviewCard
              key={t.id}
              theme={t}
              coins={coins}
              isUnlocked={unlockedThemes.includes(t.id) || t.cost === 0}
              isEquipped={activeThemeId === t.id}
              isPreviewing={previewThemeId === t.id}
              previewSecsLeft={previewSecsLeft}
              isShaking={shakingId === `theme:${t.id}`}
              isJustEquipped={justBoughtId === `theme:${t.id}`}
              isArabic={isArabic}
              onAction={onThemeAction}
              onPreview={onPreviewTheme}
            />
          ))}
        </div>
      </section>

      <section className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <BookOpen size={15} style={{ color: 'var(--gold)' }} aria-hidden="true" />
          <h2 className="text-xs font-black" style={{ color: 'var(--gold)' }}>
            {isArabic ? 'إطارات المصحف الشريف' : 'Mushaf Page Frames'}
          </h2>
        </div>
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
          {MUSHAF_BORDERS.map((b) => (
            <MushafFrameCard
              key={b.id}
              border={b}
              coins={coins}
              isUnlocked={unlockedBorders.includes(b.id)}
              isEquipped={equippedBorder === b.id}
              isShaking={shakingId === `border:${b.id}`}
              isJustEquipped={justBoughtId === `border:${b.id}`}
              isArabic={isArabic}
              onAction={onBorderAction}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
