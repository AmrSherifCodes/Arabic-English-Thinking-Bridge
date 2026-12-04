// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Map, Gamepad2, BookOpen, User, BookmarkCheck, Flame, Trophy } from 'lucide-react';
import { AmrGuide } from '../components/AmrGuide';
import { QuestsView } from '../components/progression/QuestsView';
import { LeagueView } from '../components/progression/LeagueView';
import { HonoraryDebuggersBoard } from '../components/HonoraryDebuggersBoard';
import { getActiveLevelLabel, type ProgressionState } from '../progression/types';
import { useEconomy } from '../features/gamification/economy';
import { getTimelineProgressSummary, useCommsTimeline } from '../features/commsTimeline/timelineEngine';
import { isChildProfile } from '../utils/ageProfile';
import { haptics } from '../utils/haptics';
import type { AppTab, AppView } from './useAppNavigation';

const NAV_TABS = [
  { id: 'path' as const, ar: 'المسار المعرفي (١-١٠)', en: 'Cognitive Path (1-10)', Icon: Map },
  { id: 'arcade' as const, ar: 'التحديات', en: 'Arcade', Icon: Gamepad2 },
  { id: 'practice' as const, ar: 'التدريب', en: 'Practice', Icon: BookOpen },
  { id: 'profile' as const, ar: 'ملفي', en: 'Profile', Icon: User },
];

export function DesktopSidebar({
  isArabic,
  progression,
  wordBankCount,
  activeTab,
  onSelectTab,
  onOpenWordBank,
  onOpenShop,
}: {
  isArabic: boolean;
  progression: ProgressionState;
  wordBankCount: number;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenWordBank: () => void;
  onOpenShop?: () => void;
}) {
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const summary = getTimelineProgressSummary(timeline, economy);

  return (
    <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4 sticky top-[68px]">
      <div
        className="p-4 rounded-3xl border flex items-center gap-3"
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

      <div
        className="p-4 rounded-3xl border space-y-3 text-start"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'مسار التواصل A-Z' : 'A-Z Comms Progress'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-black tabular-nums" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
            <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{summary.completedCount}/{summary.totalCount}</span> · {summary.currentMission.letter}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              <Flame size={14} style={{ color: 'var(--gold)' }} />
              <span>{isArabic ? 'السلسلة' : 'Streak'}</span>
            </div>
            <div className="text-xl font-black mt-1" style={{ color: 'var(--ink)' }}>{progression.streak || 0}</div>
          </div>
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              <Trophy size={14} style={{ color: 'var(--fever)' }} />
              <span>{isArabic ? 'النقاط' : 'XP'}</span>
            </div>
            <div className="text-xl font-black mt-1" style={{ color: 'var(--fever)' }}>{progression.xp || 0}</div>
          </div>
        </div>
        <div className="text-[11px] font-bold flex items-center justify-between" style={{ color: 'var(--ink-muted)' }}>
          <span>{isArabic ? 'مستوى اللغة:' : 'Level:'}</span>
          <span className="font-black" style={{ color: 'var(--accent)' }}>{getActiveLevelLabel(progression)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenWordBank}
        className="p-4 rounded-3xl border flex items-center justify-between gap-3 text-start cursor-pointer transition hover:border-[#F59E0B]/60"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center text-[#FBBF24] shrink-0">
            <BookmarkCheck size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'بنك الكلمات الشخصي' : 'Personal Word Bank'}
            </div>
            <div className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? `${wordBankCount} كلمة محفوظة` : `${wordBankCount} words unlocked`}
            </div>
          </div>
        </div>
        <span className="text-xs font-black text-[#FBBF24] shrink-0">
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
              className="min-h-[48px] px-3 py-2 rounded-2xl flex items-center justify-center gap-2 text-xs font-black cursor-pointer transition"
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
      <div className="max-w-[720px] mx-auto grid grid-cols-4 gap-1 px-2 py-1.5">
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
              aria-current={isSelected ? 'page' : undefined}
              className="min-h-[48px] px-1 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black leading-tight text-center cursor-pointer transition"
              style={
                isSelected
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              <Icon size={18} className="shrink-0" />
              <span className="break-words">{isArabic ? ar : en}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function ArcadeTabView({
  isArabic,
  progression,
  onOpenLightningBlitz,
  onOpenPractice,
  onSetView,
  onUpdateProgression,
}: {
  isArabic: boolean;
  progression: ProgressionState;
  onOpenLightningBlitz: () => void;
  onOpenPractice: () => void;
  onSetView: (view: AppView) => void;
  onUpdateProgression: (updater: (prev: ProgressionState) => ProgressionState) => void;
}) {
  return (
    <div className="space-y-5">
      <section
        className="tb-card-surface p-4 rounded-3xl border space-y-3 text-start"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-base font-black" style={{ color: 'var(--ink)' }}>
            🎮 {isArabic ? 'التحديات السريعة' : 'Arcade & Quick Challenges'}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black" style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }}>
            +40 🪙
          </span>
        </div>

        <button
          type="button"
          data-testid="launch-lightning-blitz-arcade"
          onClick={onOpenLightningBlitz}
          className="w-full min-h-[64px] p-4 rounded-2xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer tb-btn-3d"
          style={{
            background: 'linear-gradient(135deg, var(--fever-soft), var(--accent-soft))',
            borderColor: 'var(--fever)',
            color: 'var(--ink)',
          }}
        >
          <div className="min-w-0 space-y-0.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black" style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}>
              ⚡ {isArabic ? 'العب فوراً · ضغطة واحدة' : '1-TAP SPEED MODE'}
            </span>
            <span className="text-base font-black block" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'تحدي الـ 60 ثانية ⚡' : '60-Second Lightning Blitz ⚡'}
            </span>
            <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'كومبو x2 → x5 · رقم قياسي · مزامنة فورية للمتصدرين' : 'x2 → x5 combo · Personal Best · Global Leaderboard XP'}
            </span>
          </div>
          <span className="w-11 h-11 rounded-2xl font-black text-xl flex items-center justify-center shrink-0 shadow-lg" style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}>
            ⚡
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenPractice}
            className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer transition active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <span className="text-base block">⚔️</span>
            <span className="text-xs font-black block">{isArabic ? 'التحديات السريعة' : 'Arcade & Bosses'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSetView({ name: 'exam' })}
            className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer transition active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <span className="text-base block">🧭</span>
            <span className="text-xs font-black block">{isArabic ? 'اختبار تحديد المستوى' : 'Quick Level Check'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSetView({ name: 'story', chapterId: 'chapter-1-cairo-airport' })}
            className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer transition active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <span className="text-base block">✈️</span>
            <span className="text-xs font-black block">{isArabic ? 'القصة التفاعلية' : 'Interactive Story'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSetView({ name: 'language-game' })}
            className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer transition active:scale-95"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <span className="text-base block">🕹️</span>
            <span className="text-xs font-black block">{isArabic ? 'لعبة الجسر السريعة' : 'Bridge Speed Game'}</span>
          </button>
          {!progression.isUnder13 && !isChildProfile() && (
          <button
            type="button"
            data-testid="launch-zombie-story-arcade"
            onClick={() => onSetView({ name: 'zombie-story' })}
            className="col-span-2 min-h-[56px] p-3.5 rounded-2xl border text-start flex items-center justify-between gap-2 cursor-pointer transition active:scale-95"
            style={{
              background: 'linear-gradient(135deg, var(--gold-soft), rgba(225, 29, 72, 0.14))',
              borderColor: 'var(--gold)',
              color: 'var(--ink)',
            }}
          >
            <div>
              <span className="text-xs font-black block" style={{ color: 'var(--gold)' }}>
                ☣️ {isArabic ? 'العبور الأخير — نسخة الزومبي' : 'The Last Crossing — Zombie Edition'}
              </span>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'مؤقت حي · تفتيش أوراق · ٥ لغات بدون إنترنت' : 'Live timers · Checkpoint inspections · 5 languages offline'}
              </span>
            </div>
            <span className="text-lg shrink-0">⛴️</span>
          </button>
          )}
        </div>
      </section>

      <QuestsView state={progression} isArabic={isArabic} />
      <LeagueView
        state={progression}
        onToggleOptOut={() => onUpdateProgression((p) => ({ ...p, leagueOptOut: !p.leagueOptOut }))}
        onUpdateAlias={(alias) => onUpdateProgression((p) => ({ ...p, anonymousAlias: alias }))}
        isArabic={isArabic}
      />
      <HonoraryDebuggersBoard isArabic={isArabic} />
    </div>
  );
}
