// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState } from 'react';
import { Map, User, BookmarkCheck, Trophy } from 'lucide-react';
import { AmrGuide } from '../components/AmrGuide';
import { LivingFlame, WeeklyStreakStrip } from '../components/StreakExperience';
import { AnimatedCounter } from '../components/AnimatedCounter';
import type { ProgressionState } from '../progression/types';
import { getUnifiedXpStats } from '../progression/xpSelector';
import { COGNITIVE_PATH_UPDATED_EVENT } from '../features/languages/engine/cognitiveEngine';
import { useEconomy } from '../features/gamification/economy';
import { getTimelineProgressSummary, useCommsTimeline } from '../features/commsTimeline/timelineEngine';
import { formatLocaleDigits, formatLocaleRatio } from '../utils/numerals';
import { haptics } from '../utils/haptics';
import type { AppTab } from './useAppNavigation';

const NAV_TABS = [
  { id: 'path' as const, ar: 'المسار', en: 'Path', Icon: Map },
  { id: 'profile' as const, ar: 'ملفي', en: 'Profile', Icon: User },
];

export function DesktopSidebar({
  isArabic,
  targetLang = 'en',
  progression,
  wordBankCount,
  activeTab,
  onSelectTab,
  onOpenWordBank,
}: {
  isArabic: boolean;
  targetLang?: string;
  progression: ProgressionState;
  wordBankCount: number;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenWordBank: () => void;
  onOpenShop?: () => void;
}) {
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const [, setCogTick] = useState(0);

  useEffect(() => {
    const sync = () => setCogTick((t) => t + 1);
    window.addEventListener(COGNITIVE_PATH_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COGNITIVE_PATH_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const summary = getTimelineProgressSummary(timeline, economy);
  const xpStats = getUnifiedXpStats(progression, targetLang);

  return (
    <aside className="hidden lg:flex lg:col-span-4 flex-col gap-5 sticky top-[72px]">
      <div
        className="p-5 rounded-3xl border flex items-center gap-3.5"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <AmrGuide mood="welcome" isArabic={isArabic} size={68} />
        <div className="min-w-0 text-start">
          <h2 className="text-base font-black" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'جسر التفكير' : 'Thinking Bridge'}
          </h2>
          <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'مجاني 100% · يعمل بدون إنترنت' : '100% Free · Offline-First'}
          </p>
        </div>
      </div>

      <WeeklyStreakStrip streak={progression.streak || 0} isArabic={isArabic} compact />

      <div
        className="tb-card-calm p-4 rounded-3xl space-y-3 text-start"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'مسار الحروف والمحادثة (من الألف للياء)' : 'A-Z Comms Progress'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black tabular-nums" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
            <bdi dir="ltr" style={{ unicodeBidi: 'isolate' }}>{formatLocaleRatio(summary.completedCount, summary.totalCount, isArabic)}</bdi>{' '}
            {isArabic ? 'حرف' : 'letters'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              <LivingFlame active={(progression.streak || 0) > 0} size={16} />
              <span>{isArabic ? 'السلسلة' : 'Streak'}</span>
            </div>
            <div className="text-xl font-black mt-1 tabular-nums" style={{ color: 'var(--ink)' }}>{formatLocaleDigits(progression.streak || 0, isArabic)}</div>
          </div>
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              <Trophy size={14} style={{ color: 'var(--fever)' }} />
              <span>{isArabic ? 'النقاط' : 'XP'}</span>
            </div>
            <div className="text-xl font-black mt-1 tabular-nums" style={{ color: 'var(--fever)' }}>
              <AnimatedCounter value={xpStats.totalXp} isArabic={isArabic} />
            </div>
          </div>
        </div>
        <div className="text-[11px] font-bold flex items-center justify-between" style={{ color: 'var(--ink-muted)' }}>
          <span>{isArabic ? 'المرحلة الحالية:' : 'Level:'}</span>
          <span className="font-black" style={{ color: 'var(--accent)' }}>
            {isArabic ? `${xpStats.arabicLevelLabel} · ${xpStats.rankTitleAr}` : `${xpStats.englishLevelLabel} · ${xpStats.rankTitleEn}`}
          </span>
        </div>
      </div>

      <button
        type="button"
        data-testid="sidebar-word-bank-btn"
        onClick={() => {
          haptics.tap();
          onOpenWordBank();
        }}
        className="p-4 rounded-3xl border flex items-center justify-between gap-3 text-start cursor-pointer tb-pressable"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--border)', color: 'var(--gold)' }}
          >
            <BookmarkCheck size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'بنك الكلمات الشخصي' : 'Personal Word Bank'}
            </div>
            <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? `${formatLocaleDigits(wordBankCount, true)} كلمة محفوظة` : `${wordBankCount} words unlocked`}
            </div>
          </div>
        </div>
        <span
          className="px-3 py-1 rounded-xl text-xs font-black shrink-0"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          {isArabic ? 'فتح' : 'Open'}
        </span>
      </button>

      <nav
        aria-label={isArabic ? 'التنقل الجانبي' : 'Sidebar Navigation'}
        className="p-2 rounded-3xl border grid grid-cols-2 gap-1.5"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {NAV_TABS.map(({ id, ar, en, Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                haptics.tap();
                onSelectTab(id);
              }}
              className="min-h-[48px] px-3 py-2 rounded-2xl flex items-center justify-center gap-2 text-xs font-black cursor-pointer tb-pressable"
              style={
                isSelected
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--bg)', color: 'var(--ink-muted)' }
              }
            >
              <Icon size={16} />
              <span>{isArabic ? ar : en}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function BottomTabDock({
  isArabic,
  activeTab,
  onSelectTab,
}: {
  isArabic: boolean;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}) {
  const activeIndex = Math.max(0, NAV_TABS.findIndex((t) => t.id === activeTab));

  return (
    <nav
      aria-label={isArabic ? 'التنقل الرئيسي' : 'Main Navigation'}
      className="tb-hud-bar lg:hidden fixed bottom-0 inset-x-0 z-40 border-t"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="relative max-w-[720px] mx-auto grid grid-cols-2 gap-1 px-2 py-1.5">
        <div
          aria-hidden="true"
          className="pointer-events-none rounded-2xl"
          style={{
            position: 'absolute',
            top: '6px',
            bottom: '6px',
            insetInlineStart: '8px',
            width: 'calc((100% - 20px) / 2)',
            backgroundColor: 'var(--accent-soft)',
            transform: `translate3d(calc(${(isArabic ? -1 : 1) * activeIndex} * (100% + 4px)), 0, 0)`,
            transition: 'transform 200ms var(--ease-out)',
          }}
        />
        {NAV_TABS.map(({ id, ar, en, Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`bottom-tab-${id}`}
              onClick={() => {
                haptics.tap();
                onSelectTab(id);
              }}
              aria-current={isSelected ? 'page' : undefined}
              className="relative z-10 min-h-[48px] px-2 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-xs font-black leading-tight text-center cursor-pointer transition-[color,transform] duration-150 tb-pressable active:scale-[0.96]"
              style={{ color: isSelected ? 'var(--accent)' : 'var(--ink-muted)' }}
            >
              <Icon size={19} className="shrink-0" />
              <span className="break-words">{isArabic ? ar : en}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
