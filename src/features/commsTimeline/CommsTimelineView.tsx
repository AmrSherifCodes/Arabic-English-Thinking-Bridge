// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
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
  onBackToProfile?: () => void;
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
        <span
          key={slot}
          style={{ color: stars >= slot ? 'var(--gold)' : 'var(--border)' }}
        >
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
  onBackToProfile,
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
          ? 'تم فتح كل مهمات A-Z مجاناً! استكشف أي محطة بحرية.'
          : 'All A-Z missions unlocked free! Jump into any stop.'
        : isArabic
          ? 'تم تفعيل وضع التدرّج خطوة بخطوة.'
          : 'Step-by-step progression mode restored.'
    );
  };

  const handleUnlockAllDirect = () => {
    setAllMissionsUnlocked(true);
    onToast?.(
      isArabic
        ? 'تم فتح جميع الـ 26 مهمة مجاناً بدون عملات!'
        : 'All 26 missions unlocked free—no coins required!'
    );
  };

  const handleFastTrack = (mission: CommsMission) => {
    const res = purchaseMissionFastTrack(mission.id, mission.fastTrackCost);
    if (res.ok) {
      onToast?.(
        isArabic
          ? `تم فتح المهمة ${mission.letter} عبر عملات المتعة!`
          : `Mission ${mission.letter} fast-tracked with fun coins!`
      );
      return;
    }
    onToast?.(
      isArabic
        ? `العملات غير كافية (${mission.fastTrackCost}) — يمكنك اللعب للمتعة أو الضغط على "افتح كل المهام مجاناً"`
        : `Need ${mission.fastTrackCost} coins — earn more for fun or tap "Unlock All Free"`
    );
  };

  const scrollToMission = (letter: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(`comms-node-${letter}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const completedSet = useMemo(
    () => new Set(timeline.completedMissionIds),
    [timeline.completedMissionIds]
  );

  const primaryBackHandler = onBackToProfile ?? onSwitchToClassicPath;
  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  return (
    <div
      className="w-full max-w-[480px] lg:max-w-none mx-auto pb-24 space-y-4 overflow-x-clip"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Sticky Top Exit / Return Bar — ensures zero trapped navigation */}
      {(primaryBackHandler || onSwitchToClassicPath) && (
        <div
          data-testid="comms-timeline-back-bar"
          className="sticky top-[62px] z-30 rounded-2xl p-2 border backdrop-blur-md flex items-center justify-between gap-2 shadow-sm"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          {primaryBackHandler && (
            <button
              type="button"
              data-testid="comms-timeline-back-btn"
              onClick={primaryBackHandler}
              className="min-h-[48px] px-3.5 rounded-xl border font-black text-xs flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <BackIcon size={16} />
              <span>
                {onBackToProfile
                  ? isArabic
                    ? 'رجوع لملفي'
                    : 'Back to Profile'
                  : isArabic
                    ? 'العودة للمسار'
                    : 'Back to Path'}
              </span>
            </button>
          )}

          {onBackToProfile && onSwitchToClassicPath && (
            <button
              type="button"
              data-testid="comms-timeline-go-path-btn"
              onClick={onSwitchToClassicPath}
              className="min-h-[48px] px-3.5 rounded-xl border font-black text-xs flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
            >
              <Compass size={15} />
              <span>{isArabic ? 'الذهاب للمسار' : 'Go to Path'}</span>
            </button>
          )}
        </div>
      )}

      {/* 1. Timeline Command Hero Card */}
      <section
        data-testid="comms-timeline-hero"
        className="rounded-3xl p-4 sm:p-5 border space-y-4 shadow-xl text-start"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--accent)',
          color: 'var(--ink)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
                dir="ltr"
              >
                A-Z
              </span>
              <span
                dir="ltr"
                style={{
                  unicodeBidi: 'isolate',
                  backgroundColor: 'var(--fever-soft)',
                  borderColor: 'var(--fever)',
                  color: 'var(--fever)',
                }}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black border tabular-nums"
              >
                {summary.completedCount} / {summary.totalCount}
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black border"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink-muted)',
                }}
              >
                {progression.xp || 0} XP
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'مسار مهمات التواصل (A-Z)' : 'A-Z Comms Missions Timeline'}
            </h1>
            <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? '٢٦ محطة تواصل حقيقية من الوصول بالمطار (A) حتى الطلاقة الكاملة (Z).'
                : '26 real-world communication missions from Airport Arrival (A) to Zenith Mastery (Z).'}
            </p>
          </div>
        </div>

        {/* Overall A -> Z Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-black" style={{ color: 'var(--ink-muted)' }}>
            <span>{isArabic ? 'التقدم على المسار' : 'Timeline Mastery'}</span>
            <span className="tabular-nums" style={{ color: 'var(--accent)' }}>{summary.percent}%</span>
          </div>
          <div
            className="h-2.5 rounded-full border overflow-hidden"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.max(4, summary.percent)}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>

        {/* Pure-Fun Bridge Coins Wallet + Free Full-Unlock Toggle Side-by-Side */}
        <div
          className="rounded-2xl p-3 border space-y-2.5"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-black tabular-nums"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--gold)',
                  color: 'var(--gold)',
                }}
              >
                {economy.coins}
              </span>
              <span
                className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border text-xs font-black tabular-nums"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <Shield size={13} />
                {economy.shields}
              </span>
              <span
                className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border text-xs font-black tabular-nums"
                style={{
                  backgroundColor: 'var(--fever-soft)',
                  borderColor: 'var(--fever)',
                  color: 'var(--fever)',
                }}
              >
                <Lightbulb size={13} />
                {economy.hintTokens}
              </span>
              {economy.doubleCoinBoosts > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border text-xs font-black tabular-nums"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--accent)',
                    color: 'var(--ink)',
                  }}
                >
                  <Zap size={13} />
                  {economy.doubleCoinBoosts}
                </span>
              )}
            </div>

            <span className="text-[10px] font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'العملات للمتعة فقط — لا إجبار' : 'Coins are purely for fun'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="timeline-open-shop-btn"
              onClick={onOpenShop}
              className="min-h-[48px] px-3.5 py-2 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--gold)',
              }}
            >
              <ShoppingBag size={15} />
              <span>{isArabic ? 'متجر العملات (للمتعة)' : 'Bridge Coin Shop (For Fun)'}</span>
            </button>

            <button
              type="button"
              data-testid="timeline-unlock-all-btn"
              onClick={handleToggleFreeAll}
              className="min-h-[48px] px-3.5 py-2 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
              style={
                isFreeAllMode
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'var(--fever-soft)',
                      borderColor: 'var(--fever)',
                      color: 'var(--fever)',
                    }
              }
            >
              <Unlock size={15} />
              <span>
                {isFreeAllMode
                  ? isArabic
                    ? 'الكل مفتوح مجاناً ✓ (رجوع للتدرّج)'
                    : 'All Unlocked Free ✓ (Guided Mode)'
                  : isArabic
                    ? 'افتح كل المهام مجاناً'
                    : 'Unlock All Missions Free'}
              </span>
            </button>
          </div>
        </div>

        {/* Active Mission Spotlight */}
        <div
          className="rounded-2xl p-3.5 border space-y-3"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl font-black text-xl flex items-center justify-center shrink-0 shadow"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                {summary.currentMission.letter}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent)',
                      color: 'var(--accent)',
                    }}
                  >
                    {isArabic ? 'محطتك الحالية' : 'ACTIVE MISSION'}
                  </span>
                  <span
                    className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      borderColor: 'var(--border)',
                      color: 'var(--fever)',
                    }}
                  >
                    {summary.currentMission.cefr}
                  </span>
                  <span className="text-[10px] font-black" style={{ color: 'var(--gold)' }}>
                    +{summary.currentMission.rewardCoins} · +{summary.currentMission.rewardXp} XP
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-black mt-0.5 break-words" style={{ color: 'var(--ink)' }}>
                  {isArabic ? summary.currentMission.titleAr : summary.currentMission.titleEn}
                </h2>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            <span className="font-black" style={{ color: 'var(--gold)' }}>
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
            className="w-full min-h-[52px] px-4 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg transition active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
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
        {(onOpenToolsDrawer || onOpenStory || onSwitchToClassicPath) && (
          <div className="grid grid-cols-3 gap-2">
            {onOpenToolsDrawer && (
              <button
                type="button"
                data-testid="path-tools-drawer-btn"
                onClick={onOpenToolsDrawer}
                className="min-h-[48px] px-2.5 py-2 rounded-xl border font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <Wrench size={14} style={{ color: 'var(--fever)' }} className="shrink-0" />
                <span className="truncate">{isArabic ? 'الأدوات' : 'Tools'}</span>
              </button>
            )}
            {onOpenStory && (
              <button
                type="button"
                data-testid="path-open-story-btn"
                onClick={onOpenStory}
                className="min-h-[48px] px-2.5 py-2 rounded-xl border font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--gold)',
                  color: 'var(--gold)',
                }}
              >
                <BookOpen size={14} className="shrink-0" />
                <span className="truncate">{isArabic ? 'القصة' : 'Story'}</span>
              </button>
            )}
            {onSwitchToClassicPath && (
              <button
                type="button"
                data-testid="switch-classic-path-btn"
                onClick={onSwitchToClassicPath}
                className="min-h-[48px] px-2.5 py-2 rounded-xl border font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <Compass size={14} className="shrink-0" />
                <span className="truncate">{isArabic ? 'المسار الرئيسي' : 'Main Path'}</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* 2. YouTube & WhatsApp Channel Advertisement Card */}
      <CommunityChannelsCard isArabic={isArabic} />

      {/* 3. A-Z Quick Jump Scrubber */}
      <nav
        data-testid="comms-az-scrubber"
        aria-label={isArabic ? 'شريط التنقل A إلى Z' : 'A to Z Mission Jump Bar'}
        className="rounded-2xl p-2.5 border"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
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
                className="w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center border cursor-pointer transition shrink-0"
                style={
                  isCurrent
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                        borderColor: 'var(--accent)',
                      }
                    : isCompleted
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                          borderColor: 'var(--accent)',
                        }
                      : mission.isBoss
                        ? {
                            backgroundColor: 'var(--gold-soft)',
                            color: 'var(--gold)',
                            borderColor: 'var(--gold)',
                          }
                        : isLocked
                          ? {
                              backgroundColor: 'var(--bg)',
                              color: 'var(--ink-muted)',
                              borderColor: 'var(--border)',
                            }
                          : {
                              backgroundColor: 'var(--surface-2)',
                              color: 'var(--ink)',
                              borderColor: 'var(--border)',
                            }
                }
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
              className="rounded-3xl p-4 border space-y-3.5 text-start"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {/* Era Banner — theme-aware high contrast in Light & Dark Mode */}
              <div
                className="flex items-start justify-between gap-2 pb-2.5 border-b"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-black"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {era.lettersRange} · {era.cefrRange}
                    </span>
                    <span
                      dir="ltr"
                      style={{ unicodeBidi: 'isolate', color: 'var(--ink-muted)' }}
                      className="text-[11px] font-black tabular-nums"
                    >
                      {eraDoneCount} / {eraMissions.length}
                    </span>
                  </div>
                  <h3 className="text-base font-black mt-1" style={{ color: 'var(--ink)' }}>
                    {isArabic ? era.titleAr : era.titleEn}
                  </h3>
                  <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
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
                          className="w-12 h-12 rounded-2xl border-2 flex flex-col items-center justify-center font-black relative z-10"
                          style={
                            isCurrent
                              ? {
                                  backgroundColor: 'var(--accent)',
                                  color: 'var(--accent-ink)',
                                  borderColor: 'var(--accent)',
                                }
                              : isCompleted
                                ? {
                                    backgroundColor: 'var(--accent-soft)',
                                    color: 'var(--accent)',
                                    borderColor: 'var(--accent)',
                                  }
                                : mission.isBoss
                                  ? {
                                      backgroundColor: 'var(--gold-soft)',
                                      color: 'var(--gold)',
                                      borderColor: 'var(--gold)',
                                    }
                                  : isLocked
                                    ? {
                                        backgroundColor: 'var(--bg)',
                                        color: 'var(--ink-muted)',
                                        borderColor: 'var(--border)',
                                      }
                                    : {
                                        backgroundColor: 'var(--surface-2)',
                                        color: 'var(--fever)',
                                        borderColor: 'var(--fever)',
                                      }
                          }
                        >
                          <span className="text-base leading-none">{mission.letter}</span>
                          {mission.isBoss && (
                            <Crown size={11} className="mt-0.5" aria-hidden="true" />
                          )}
                        </div>
                        {showConnector && (
                          <div
                            className="w-1 flex-1 min-h-[16px] rounded-full mt-1"
                            style={{
                              backgroundColor: isCompleted ? 'var(--accent)' : 'var(--border)',
                            }}
                          />
                        )}
                      </div>

                      {/* Mission Card */}
                      <div
                        className="flex-1 min-w-0 rounded-2xl p-3.5 border space-y-2.5"
                        style={{
                          backgroundColor: isLocked ? 'var(--bg)' : 'var(--surface-2)',
                          borderColor: isCurrent
                            ? 'var(--accent)'
                            : isCompleted
                              ? 'var(--accent)'
                              : 'var(--border)',
                          color: 'var(--ink)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                                style={{
                                  backgroundColor: 'var(--bg)',
                                  borderColor: 'var(--border)',
                                  color: 'var(--fever)',
                                }}
                              >
                                {mission.cefr}
                              </span>
                              {mission.isBoss && (
                                <span
                                  className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                                  style={{
                                    backgroundColor: 'var(--gold-soft)',
                                    borderColor: 'var(--gold)',
                                    color: 'var(--gold)',
                                  }}
                                >
                                  {isArabic ? 'نقطة زعيم' : 'BOSS'}
                                </span>
                              )}
                              {isCurrent && (
                                <span
                                  className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                                  style={{
                                    backgroundColor: 'var(--accent-soft)',
                                    borderColor: 'var(--accent)',
                                    color: 'var(--accent)',
                                  }}
                                >
                                  {isArabic ? 'التالي' : 'UP NEXT'}
                                </span>
                              )}
                              <MissionStars stars={stars} />
                            </div>
                            <h4 className="text-sm font-black mt-1 break-words" style={{ color: 'var(--ink)' }}>
                              {isArabic ? mission.titleAr : mission.titleEn}
                            </h4>
                            <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                              {isArabic ? mission.locationAr : mission.locationEn}
                            </p>
                          </div>

                          <span
                            className="px-2 py-1 rounded-xl border text-[11px] font-black shrink-0 tabular-nums"
                            style={{
                              backgroundColor: 'var(--gold-soft)',
                              borderColor: 'var(--gold)',
                              color: 'var(--gold)',
                            }}
                          >
                            +{mission.rewardCoins}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                          {isArabic ? mission.briefingAr : mission.briefingEn}
                        </p>

                        {/* Action Bar */}
                        {isLocked ? (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-bold"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              <Lock size={12} />
                              {isArabic ? 'مغلقة بالتدرّج' : 'Sequential lock'}
                            </span>
                            <button
                              type="button"
                              data-testid={`fast-track-btn-${mission.letter}`}
                              onClick={() => handleFastTrack(mission)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer transition"
                              style={{
                                backgroundColor: 'var(--gold-soft)',
                                borderColor: 'var(--gold)',
                                color: 'var(--gold)',
                              }}
                            >
                              {isArabic ? `فتح بالعملات (${mission.fastTrackCost})` : `Coin Fast-Track (${mission.fastTrackCost})`}
                            </button>
                            <button
                              type="button"
                              onClick={handleUnlockAllDirect}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer transition"
                              style={{
                                backgroundColor: 'var(--fever-soft)',
                                borderColor: 'var(--fever)',
                                color: 'var(--fever)',
                              }}
                            >
                              {isArabic ? 'أو افتح الكل مجاناً' : 'or Unlock All Free'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`start-mission-btn-${mission.letter}`}
                            onClick={() => onStartMission(mission)}
                            className="w-full min-h-[48px] px-3.5 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
                            style={
                              isCompleted
                                ? {
                                    backgroundColor: 'var(--surface)',
                                    borderColor: 'var(--accent)',
                                    color: 'var(--accent)',
                                  }
                                : isCurrent
                                  ? {
                                      backgroundColor: 'var(--accent)',
                                      borderColor: 'var(--accent)',
                                      color: 'var(--accent-ink)',
                                    }
                                  : {
                                      backgroundColor: 'var(--fever-soft)',
                                      borderColor: 'var(--fever)',
                                      color: 'var(--fever)',
                                    }
                            }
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
                          ? `أكمل بوس المرحلة (${era.bossLetter}) أو فعّل الفتح المجاني لفتح الصندوق!`
                          : `Complete Boss ${era.bossLetter} or tap Unlock All Free to claim this chest!`
                      );
                      return;
                    }
                    if (chestOpened) {
                      onToast?.(isArabic ? 'تم استلام صندوق هذه المرحلة' : 'Era chest already claimed');
                      return;
                    }
                    setActiveChest({ id: era.chestId, tier: era.chestTier });
                  }}
                  className="w-full min-h-[52px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition"
                  style={
                    chestOpened
                      ? {
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink-muted)',
                        }
                      : chestUnlocked
                        ? {
                            backgroundColor: 'var(--gold-soft)',
                            borderColor: 'var(--gold)',
                            color: 'var(--gold)',
                          }
                        : {
                            backgroundColor: 'var(--bg)',
                            borderColor: 'var(--border)',
                            color: 'var(--ink)',
                          }
                  }
                >
                  <span className="flex items-center gap-2 text-xs font-black">
                    <Gift size={17} />
                    <span>{getChestTierLabel(era.chestTier, isArabic)}</span>
                  </span>
                  <span className="text-[11px] font-black flex items-center gap-1">
                    {chestOpened ? (
                      <>
                        <CheckCircle2 size={14} style={{ color: 'var(--accent)' }} />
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

      {/* Bottom Quick Return Footer — prevents long scroll trap */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={scrollToTop}
          className="flex-1 min-h-[48px] px-4 rounded-2xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <ArrowUp size={15} />
          <span>{isArabic ? 'العودة للأعلى' : 'Back to Top'}</span>
        </button>
        {primaryBackHandler && (
          <button
            type="button"
            onClick={primaryBackHandler}
            className="flex-1 min-h-[48px] px-4 rounded-2xl border font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <BackIcon size={15} />
            <span>
              {onBackToProfile
                ? isArabic
                  ? 'رجوع لملفي'
                  : 'Back to Profile'
                : isArabic
                  ? 'العودة للمسار'
                  : 'Back to Path'}
            </span>
          </button>
        )}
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
              ? `استلمت +${reward.coins} عملة و +${reward.shields} درع!`
              : `Claimed +${reward.coins} Coins & +${reward.shields} Shields!`
          );
        }}
      />
    </div>
  );
};
