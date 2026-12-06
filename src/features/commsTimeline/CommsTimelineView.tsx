// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Gift,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Shield,
  ShoppingBag,
  Sparkles,
  Unlock,
  Wrench,
  Zap,
} from 'lucide-react';
import type { ProgressionState } from '../../progression/types';
import {
  ChestTier,
  StarRating,
  purchaseMissionFastTrack,
  useEconomy,
} from '../gamification/economy';
import { ChestModal } from '../gamification/ChestModal';
import { CommunityChannelsCard } from './CommunityChannelsCard';
import { COMMS_ERAS, COMMS_MISSIONS } from './missionsData';
import {
  getMissionStatus,
  getTimelineProgressSummary,
  isEraChestUnlocked,
  setAllMissionsUnlocked,
  toggleAllMissionsUnlocked,
  useCommsTimeline,
} from './timelineEngine';
import type { CommsMission } from './types';

export interface CommsTimelineViewProps {
  isArabic: boolean;
  progression: ProgressionState;
  onStartMission: (mission: CommsMission) => void;
  onOpenShop: () => void;
  onSwitchToClassicPath?: () => void;
  onOpenToolsDrawer?: () => void;
  onOpenStory?: () => void;
  onToast?: (msg: string) => void;
}

function getChestTierLabel(tier: ChestTier, isArabic: boolean): string {
  if (tier === 'wooden') return isArabic ? 'صندوق البداية الخشبي' : 'Wooden Supply Chest';
  if (tier === 'silver') return isArabic ? 'صندوق الشارع الفضي' : 'Silver Supply Chest';
  if (tier === 'golden') return isArabic ? 'صندوق الإنجاز الذهبي' : 'Golden Supply Chest';
  return isArabic ? 'صندوق التاج الأسطوري' : 'Crown Mastery Chest';
}

function MissionStars({ stars }: { stars: StarRating }) {
  return (
    <div className="flex items-center gap-0.5 text-xs" aria-label={`${stars} of 3 stars`}>
      {[1, 2, 3].map((slot) => (
        <span key={slot} className={stars >= slot ? 'text-amber-400' : 'text-slate-600'}>
          ★
        </span>
      ))}
    </div>
  );
}

export const CommsTimelineView: React.FC<CommsTimelineViewProps> = ({
  isArabic,
  progression,
  onStartMission,
  onOpenShop,
  onSwitchToClassicPath,
  onOpenToolsDrawer,
  onOpenStory,
  onToast,
}) => {
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const [activeChest, setActiveChest] = useState<{ id: string; tier: ChestTier } | null>(null);

  const summary = useMemo(
    () => getTimelineProgressSummary(timeline, economy),
    [timeline, economy]
  );

  const isFreeAllMode = Boolean(timeline.allMissionsUnlocked);

  const handleToggleFreeAll = () => {
    const next = toggleAllMissionsUnlocked();
    onToast?.(
      next.allMissionsUnlocked
        ? isArabic
          ? '🔓 تم فتح كل مهمات A-Z مجاناً! استكشف أي محطة بحرية.'
          : '🔓 All A-Z missions unlocked free! Jump into any stop.'
        : isArabic
          ? '🧭 تم تفعيل وضع التدرّج خطوة بخطوة.'
          : '🧭 Step-by-step progression mode restored.'
    );
  };

  const handleUnlockAllDirect = () => {
    setAllMissionsUnlocked(true);
    onToast?.(
      isArabic
        ? '🔓 تم فتح جميع الـ 26 مهمة مجاناً بدون عملات!'
        : '🔓 All 26 missions unlocked free—no coins required!'
    );
  };

  const handleFastTrack = (mission: CommsMission) => {
    const res = purchaseMissionFastTrack(mission.id, mission.fastTrackCost);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `⚡ تم فتح المهمة ${mission.letter} عبر عملات المتعة!`
          : `⚡ Mission ${mission.letter} fast-tracked with fun coins!`
      );
      return;
    }
    onToast?.(
      isArabic
        ? `🪙 العملات غير كافية (${mission.fastTrackCost} 🪙) — يمكنك اللعب للمتعة أو الضغط على "افتح كل المهام مجاناً" 🔓`
        : `🪙 Need ${mission.fastTrackCost} 🪙 — earn more for fun or tap "Unlock All Free" 🔓`
    );
  };

  const scrollToMission = (letter: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(`comms-node-${letter}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const completedSet = useMemo(
    () => new Set(timeline.completedMissionIds),
    [timeline.completedMissionIds]
  );

  return (
    <div
      className="w-full max-w-[480px] lg:max-w-none mx-auto pb-24 space-y-4 overflow-x-clip"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* 1. Timeline Command Hero Card */}
      <section
        data-testid="comms-timeline-hero"
        className="rounded-3xl p-4 sm:p-5 border border-emerald-400/30 bg-gradient-to-br from-[#131C31] via-[#0F1A2E] to-[#0B1120] space-y-4 shadow-xl text-start"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 border border-emerald-400/40 text-emerald-300" dir="ltr">
                A-Z
              </span>
              <span
                dir="ltr"
                style={{ unicodeBidi: 'isolate' }}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 tabular-nums"
              >
                {summary.completedCount} / {summary.totalCount}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-800/80 border border-slate-500/30 text-slate-300">
                ⚡ {progression.xp || 0} XP
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-black text-[#F8FAFC] leading-snug">
              {isArabic ? 'مسار مهمات التواصل (A-Z)' : 'A-Z Comms Missions Timeline'}
            </h1>
            <p className="text-xs font-medium text-slate-300">
              {isArabic
                ? '٢٦ محطة تواصل حقيقية من الوصول بالمطار (A) حتى الطلاقة الكاملة (Z).'
                : '26 real-world communication missions from Airport Arrival (A) to Zenith Mastery (Z).'}
            </p>
          </div>
        </div>

        {/* Overall A -> Z Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-black text-slate-300">
            <span>{isArabic ? 'التقدم على المسار' : 'Timeline Mastery'}</span>
            <span className="text-emerald-300 tabular-nums">{summary.percent}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#0B1120] border border-slate-400/20 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.max(4, summary.percent)}%` }}
            />
          </div>
        </div>

        {/* Pure-Fun Bridge Coins Wallet + Free Full-Unlock Toggle Side-by-Side */}
        <div className="rounded-2xl p-3 bg-[#0B1120]/85 border border-slate-400/20 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-black tabular-nums">
                🪙 {economy.coins}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-black tabular-nums">
                <Shield size={13} />
                {economy.shields}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-black tabular-nums">
                <Lightbulb size={13} />
                {economy.hintTokens}
              </span>
              {economy.doubleCoinBoosts > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-purple-500/15 border border-purple-400/35 text-purple-200 text-xs font-black tabular-nums">
                  <Zap size={13} />
                  {economy.doubleCoinBoosts}
                </span>
              )}
            </div>

            <span className="text-[10px] font-bold text-slate-400">
              {isArabic ? '🎮 العملات للمتعة فقط — لا إجبار' : '🎮 Coins are purely for fun'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="timeline-open-shop-btn"
              onClick={onOpenShop}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-amber-200 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
            >
              <ShoppingBag size={15} />
              <span>{isArabic ? 'متجر العملات (للمتعة)' : 'Bridge Coin Shop (For Fun)'}</span>
            </button>

            <button
              type="button"
              data-testid="timeline-unlock-all-btn"
              onClick={handleToggleFreeAll}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98] ${
                isFreeAllMode
                  ? 'bg-emerald-500 text-[#0B1120] border-emerald-400'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/45 text-cyan-200'
              }`}
            >
              <Unlock size={15} />
              <span>
                {isFreeAllMode
                  ? isArabic
                    ? 'الكل مفتوح مجاناً ✓ (رجوع للتدرّج)'
                    : 'All Unlocked Free ✓ (Guided Mode)'
                  : isArabic
                    ? 'افتح كل المهام مجاناً 🔓'
                    : 'Unlock All Missions Free 🔓'}
              </span>
            </button>
          </div>
        </div>

        {/* Active Mission Spotlight */}
        <div className="rounded-2xl p-3.5 bg-[#0B1120]/75 border border-emerald-400/30 space-y-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-[#0B1120] font-black text-xl flex items-center justify-center shrink-0 shadow">
                {summary.currentMission.letter}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                    {isArabic ? 'محطتك الحالية' : 'ACTIVE MISSION'}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-600">
                    {summary.currentMission.cefr}
                  </span>
                  <span className="text-[10px] font-black text-amber-300">
                    +{summary.currentMission.rewardCoins} 🪙 · +{summary.currentMission.rewardXp} XP
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-black text-[#F8FAFC] mt-0.5 break-words">
                  {summary.currentMission.emoji}{' '}
                  {isArabic ? summary.currentMission.titleAr : summary.currentMission.titleEn}
                </h2>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            <span className="font-black text-amber-300">
              {summary.currentMission.npcEmoji}{' '}
              {isArabic
                ? `${summary.currentMission.npcNameAr}: `
                : `${summary.currentMission.npcNameEn}: `}
            </span>
            {isArabic ? summary.currentMission.briefingAr : summary.currentMission.briefingEn}
          </p>

          <button
            type="button"
            data-testid="timeline-start-current-mission"
            onClick={() => onStartMission(summary.currentMission)}
            className="w-full min-h-[52px] px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
          >
            <Play size={18} className="fill-current shrink-0" />
            <span>
              {isArabic
                ? `ابدأ المهمة ${summary.currentMission.letter} الآن`
                : `Launch Mission ${summary.currentMission.letter}`}
            </span>
          </button>
        </div>

        {/* Secondary Actions Row */}
        <div className="grid grid-cols-3 gap-2">
          {onOpenToolsDrawer && (
            <button
              type="button"
              data-testid="path-tools-drawer-btn"
              onClick={onOpenToolsDrawer}
              className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#0B1120] border border-slate-400/20 text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer hover:border-cyan-400/40"
            >
              <Wrench size={14} className="text-cyan-400 shrink-0" />
              <span className="truncate">{isArabic ? 'الأدوات' : 'Tools'}</span>
            </button>
          )}
          {onOpenStory && (
            <button
              type="button"
              data-testid="path-open-story-btn"
              onClick={onOpenStory}
              className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#0B1120] border border-amber-400/30 text-amber-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer hover:border-amber-400/60"
            >
              <BookOpen size={14} className="text-amber-300 shrink-0" />
              <span className="truncate">{isArabic ? 'القصة' : 'Story'}</span>
            </button>
          )}
          {onSwitchToClassicPath && (
            <button
              type="button"
              data-testid="switch-classic-path-btn"
              onClick={onSwitchToClassicPath}
              className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#0B1120] border border-slate-400/20 text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer hover:border-emerald-400/40"
            >
              <Compass size={14} className="text-emerald-400 shrink-0" />
              <span className="truncate">{isArabic ? 'الدروس الكلاسيكية' : 'Classic Path'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 2. YouTube & WhatsApp Channel Advertisement Card */}
      <CommunityChannelsCard isArabic={isArabic} />

      {/* 3. A-Z Quick Jump Scrubber */}
      <nav
        data-testid="comms-az-scrubber"
        aria-label={isArabic ? 'شريط التنقل A إلى Z' : 'A to Z Mission Jump Bar'}
        className="rounded-2xl p-2.5 bg-[#131C31] border border-slate-400/20"
      >
        <div dir="ltr" className="flex flex-wrap justify-center items-center gap-1.5">
          {COMMS_MISSIONS.map((mission) => {
            const status = getMissionStatus(mission, timeline, economy);
            const isCurrent = status === 'current';
            const isCompleted = status === 'completed';
            const isLocked = status === 'locked';

            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => scrollToMission(mission.letter)}
                aria-label={`${isArabic ? 'الانتقال إلى' : 'Jump to'} ${mission.letter}`}
                className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center border cursor-pointer transition shrink-0 ${
                  isCurrent
                    ? 'bg-emerald-500 text-[#0B1120] border-emerald-300 ring-2 ring-cyan-400/50'
                    : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/45'
                      : mission.isBoss
                        ? 'bg-amber-500/15 text-amber-300 border-amber-400/45'
                        : isLocked
                          ? 'bg-[#0B1120] text-slate-500 border-slate-700'
                          : 'bg-[#1B2742] text-slate-100 border-slate-400/30'
                }`}
              >
                {mission.letter}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 4. Five-Era Vertical Timeline Spine (A -> Z) */}
      <div className="space-y-5">
        {COMMS_ERAS.map((era) => {
          const eraMissions = COMMS_MISSIONS.filter((m) => m.eraId === era.id);
          const eraDoneCount = eraMissions.filter((m) => completedSet.has(m.id)).length;
          const chestUnlocked =
            isEraChestUnlocked(era, timeline) || Boolean(timeline.allMissionsUnlocked);
          const chestOpened = economy.openedChests.includes(era.chestId);

          return (
            <section
              key={era.id}
              data-testid={`comms-era-${era.id}`}
              className={`rounded-3xl p-4 border border-slate-400/20 bg-gradient-to-br ${era.gradientClass} space-y-3.5 text-start`}
            >
              {/* Era Banner */}
              <div className="flex items-start justify-between gap-2 pb-1 border-b border-slate-400/15">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-black text-[#0B1120]"
                      style={{ backgroundColor: era.accentColor }}
                    >
                      {era.lettersRange} · {era.cefrRange}
                    </span>
                    <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="text-[11px] font-black text-slate-300 tabular-nums">
                      {eraDoneCount} / {eraMissions.length}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[#F8FAFC] mt-1">
                    {isArabic ? era.titleAr : era.titleEn}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-300">
                    {isArabic ? era.subtitleAr : era.subtitleEn}
                  </p>
                </div>
              </div>

              {/* Vertical Rail & Mission Nodes */}
              <div className="relative space-y-3">
                {eraMissions.map((mission, idx) => {
                  const status = getMissionStatus(mission, timeline, economy);
                  const isCompleted = status === 'completed';
                  const isCurrent = status === 'current';
                  const isLocked = status === 'locked';
                  const stars: StarRating = economy.levelStars[mission.id] || (isCompleted ? 1 : 0);
                  const showConnector = idx < eraMissions.length - 1;

                  return (
                    <div
                      key={mission.id}
                      id={`comms-node-${mission.letter}`}
                      data-testid={`comms-mission-card-${mission.letter}`}
                      className="relative flex items-stretch gap-3"
                    >
                      {/* Spine Column */}
                      <div className="flex flex-col items-center shrink-0 w-12">
                        <div
                          className={`w-12 h-12 rounded-2xl border-2 flex flex-col items-center justify-center font-black relative z-10 ${
                            isCurrent
                              ? 'bg-emerald-500 text-[#0B1120] border-emerald-300 shadow-lg shadow-emerald-500/30'
                              : isCompleted
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                                : mission.isBoss
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-400'
                                  : isLocked
                                    ? 'bg-[#0B1120] text-slate-500 border-slate-700'
                                    : 'bg-[#1B2742] text-cyan-200 border-cyan-400/50'
                          }`}
                        >
                          <span className="text-base leading-none">{mission.letter}</span>
                          {mission.isBoss && (
                            <Crown size={11} className="mt-0.5 text-amber-300" aria-hidden="true" />
                          )}
                        </div>
                        {showConnector && (
                          <div
                            className={`w-1 flex-1 min-h-[16px] rounded-full mt-1 ${
                              isCompleted ? 'bg-emerald-400/70' : 'bg-slate-700/80'
                            }`}
                          />
                        )}
                      </div>

                      {/* Mission Card */}
                      <div
                        className={`flex-1 min-w-0 rounded-2xl p-3.5 border space-y-2.5 ${
                          isCurrent
                            ? 'bg-[#131C31] border-emerald-400/60 shadow-lg'
                            : isCompleted
                              ? 'bg-[#131C31]/90 border-emerald-400/25'
                              : isLocked
                                ? 'bg-[#0B1120]/75 border-slate-700/70'
                                : 'bg-[#131C31] border-cyan-400/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-600">
                                {mission.cefr}
                              </span>
                              {mission.isBoss && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                  👑 {isArabic ? 'نقطة زعيم' : 'BOSS'}
                                </span>
                              )}
                              {isCurrent && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                                  📍 {isArabic ? 'التالي' : 'UP NEXT'}
                                </span>
                              )}
                              <MissionStars stars={stars} />
                            </div>
                            <h4 className="text-sm font-black text-[#F8FAFC] mt-1 break-words">
                              {mission.emoji} {isArabic ? mission.titleAr : mission.titleEn}
                            </h4>
                            <p className="text-[11px] font-medium text-slate-400">
                              {mission.npcEmoji}{' '}
                              {isArabic ? mission.locationAr : mission.locationEn}
                            </p>
                          </div>

                          <span className="px-2 py-1 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[11px] font-black shrink-0 tabular-nums">
                            +{mission.rewardCoins} 🪙
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          {isArabic ? mission.briefingAr : mission.briefingEn}
                        </p>

                        {/* Action Bar */}
                        {isLocked ? (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                              <Lock size={12} />
                              {isArabic ? 'مغلقة بالتدرّج' : 'Sequential lock'}
                            </span>
                            <button
                              type="button"
                              data-testid={`fast-track-btn-${mission.letter}`}
                              onClick={() => handleFastTrack(mission)}
                              className="px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-[11px] font-black cursor-pointer transition"
                            >
                              ⚡ {isArabic ? `فتح بالعملات (${mission.fastTrackCost} 🪙)` : `Coin Fast-Track (${mission.fastTrackCost} 🪙)`}
                            </button>
                            <button
                              type="button"
                              onClick={handleUnlockAllDirect}
                              className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[11px] font-black cursor-pointer transition"
                            >
                              🔓 {isArabic ? 'أو افتح الكل مجاناً' : 'or Unlock All Free'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`start-mission-btn-${mission.letter}`}
                            onClick={() => onStartMission(mission)}
                            className={`w-full min-h-[42px] px-3.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98] ${
                              isCompleted
                                ? 'bg-[#1B2742] hover:bg-[#233254] border border-emerald-400/40 text-emerald-200'
                                : isCurrent
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#0B1120]'
                                  : 'bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100'
                            }`}
                          >
                            {isCompleted ? (
                              <>
                                <RotateCcw size={14} />
                                <span>{isArabic ? 'إعادة المهمة' : 'Replay Mission'}</span>
                              </>
                            ) : (
                              <>
                                <Play size={14} className="fill-current" />
                                <span>{isArabic ? 'ابدأ المهمة' : 'Start Mission'}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Era Supply Chest */}
              <div className="pt-1">
                <button
                  type="button"
                  data-testid={`era-chest-btn-${era.id}`}
                  onClick={() => {
                    if (!chestUnlocked) {
                      onToast?.(
                        isArabic
                          ? `🔒 أكمل بوس المرحلة (${era.bossLetter}) أو فعّل الفتح المجاني لفتح الصندوق!`
                          : `🔒 Complete Boss ${era.bossLetter} or tap Unlock All Free to claim this chest!`
                      );
                      return;
                    }
                    if (chestOpened) {
                      onToast?.(isArabic ? '✅ تم استلام صندوق هذه المرحلة' : '✅ Era chest already claimed');
                      return;
                    }
                    setActiveChest({ id: era.chestId, tier: era.chestTier });
                  }}
                  className={`w-full min-h-[52px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                    chestOpened
                      ? 'bg-[#0B1120]/60 border-slate-700 text-slate-400'
                      : chestUnlocked
                        ? 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-400/50 text-amber-200'
                        : 'bg-[#0B1120]/70 border-slate-700/80 text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-black">
                    <Gift size={17} className={chestUnlocked && !chestOpened ? 'text-amber-300' : ''} />
                    <span>{getChestTierLabel(era.chestTier, isArabic)}</span>
                  </span>
                  <span className="text-[11px] font-black flex items-center gap-1">
                    {chestOpened ? (
                      <>
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        <span>{isArabic ? 'تم الاستلام' : 'Claimed'}</span>
                      </>
                    ) : chestUnlocked ? (
                      <>
                        <Sparkles size={14} />
                        <span>{isArabic ? 'افتح الآن!' : 'Claim Now!'}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={13} />
                        <span>{isArabic ? `بعد ${era.bossLetter}` : `After ${era.bossLetter}`}</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <ChestModal
        isOpen={Boolean(activeChest)}
        chestId={activeChest?.id ?? null}
        tier={activeChest?.tier ?? 'wooden'}
        isPro={true}
        isArabic={isArabic}
        onClose={() => setActiveChest(null)}
        onClaimed={(reward) => {
          onToast?.(
            isArabic
              ? `🎁 استلمت +${reward.coins} عملة و +${reward.shields} درع!`
              : `🎁 Claimed +${reward.coins} Coins & +${reward.shields} Shields!`
          );
        }}
      />
    </div>
  );
};
