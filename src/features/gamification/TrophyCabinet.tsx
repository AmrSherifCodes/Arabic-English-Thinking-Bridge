import React, { useEffect, useState } from 'react';
import { Trophy, Lock, Share2, Copy, Check, Shield, Sparkles } from 'lucide-react';
import {
  AchievementRarity,
  GAMIFICATION_UPDATED_EVENT,
  STEAM_ACHIEVEMENTS,
  buildTrophyShareText,
  evaluateAndUnlockAchievements,
  getRpgRankProgress,
  loadGamificationStore,
  GamificationStore,
} from './achievements';
import { ProgressionState } from '../../progression/types';
import { getUnifiedXpStats } from '../../progression/xpSelector';
import { COGNITIVE_PATH_UPDATED_EVENT } from '../languages/engine/cognitiveEngine';
import { ParentGateLink } from '../../components/ParentGateLink';
import { formatLocaleDigits } from '../../utils/numerals';

interface TrophyCabinetProps {
  state: ProgressionState;
  targetLang?: string;
  playerName: string;
  hasCustomName?: boolean;
  isPro: boolean;
  isArabic?: boolean;
  onOpenActivateCode?: () => void;
  onToast?: (msg: string) => void;
}

const RARITY_CARD_STYLES: Record<
  AchievementRarity,
  { unlockedBorder: string; pillBg: string; pillText: string; labelAr: string }
> = {
  Common: {
    unlockedBorder: 'var(--border)',
    pillBg: 'var(--surface-2)',
    pillText: 'var(--ink-muted)',
    labelAr: 'شائع',
  },
  Rare: {
    unlockedBorder: 'var(--accent)',
    pillBg: 'var(--accent-soft)',
    pillText: 'var(--accent)',
    labelAr: 'نادر',
  },
  Epic: {
    unlockedBorder: 'var(--fever)',
    pillBg: 'var(--gold-soft)',
    pillText: 'var(--ink)',
    labelAr: 'ملحمي',
  },
  Legendary: {
    unlockedBorder: 'var(--gold)',
    pillBg: 'var(--gold-soft)',
    pillText: 'var(--gold)',
    labelAr: 'أسطوري',
  },
};

export function TrophyCabinet({
  state,
  targetLang = 'en',
  playerName,
  hasCustomName = false,
  isPro,
  isArabic = true,
  onToast,
}: TrophyCabinetProps) {
  const [store, setStore] = useState<GamificationStore>(() => loadGamificationStore());
  const [copiedCard, setCopiedCard] = useState(false);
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

  useEffect(() => {
    const reviewedCardsCount = Object.values(state.srsItems || {}).reduce(
      (sum, item) => sum + (item.reviews || 0),
      0
    );
    const hasRealActivity =
      (state.xp || 0) > 0 ||
      (state.completedLessonIds?.length || 0) > 0 ||
      reviewedCardsCount > 0 ||
      Boolean(hasCustomName);
    if (!hasRealActivity) {
      setStore(loadGamificationStore());
      return;
    }
    evaluateAndUnlockAchievements({
      baseXp: state.xp || 0,
      streak: state.streak || 0,
      completedLessons: state.completedLessonIds?.length || 0,
      reviewedCardsCount,
      hasProfileName: Boolean(hasCustomName),
      isPro,
    });
    setStore(loadGamificationStore());
  }, [state.xp, state.streak, state.completedLessonIds, state.srsItems, hasCustomName, isPro]);

  useEffect(() => {
    const handleUpdate = () => setStore(loadGamificationStore());
    window.addEventListener(GAMIFICATION_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(GAMIFICATION_UPDATED_EVENT, handleUpdate);
  }, []);

  // Single source of truth for XP, Level, and Rank across HUD, Sidebar, Path, and Profile
  const xpStats = getUnifiedXpStats(state, targetLang);
  const shareRank = getRpgRankProgress(xpStats.totalXp);
  const unlockedCount = STEAM_ACHIEVEMENTS.filter((a) => Boolean(store.unlocked[a.id])).length;

  const shareText = buildTrophyShareText({
    playerName: playerName || (isArabic ? 'بطل جسر التفكير' : 'Thinking Bridge Learner'),
    rank: shareRank,
    unlockedCount,
    totalCount: STEAM_ACHIEVEMENTS.length,
    streak: state.streak || 0,
    blitzBestScore: store.blitzBestScore,
    isArabic,
  });

  const handleCopyTrophyCard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedCard(true);
      onToast?.(isArabic ? 'تم نسخ بطاقة الإنجازات!' : 'Trophy Card copied!');
      window.setTimeout(() => setCopiedCard(false), 2400);
    } catch {
      onToast?.(shareText);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <section
      data-testid="trophy-cabinet"
      className="p-5 rounded-3xl border space-y-5 text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
        boxShadow: 'var(--shadow-card)',
      }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Unified XP & Rank Header (Warm Parchment) */}
      <div
        className="p-4 rounded-2xl border space-y-3"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div
              className="w-11 h-11 rounded-2xl border flex items-center justify-center font-black text-base tabular-nums"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
            >
              <span dir="ltr">L{xpStats.levelNumber}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'الرتبة الحالية' : 'Current Rank'}
              </span>
              <h4 className="text-base font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? xpStats.rankTitleAr : xpStats.rankTitleEn}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              data-testid="profile-unified-xp"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border tabular-nums"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--ink)',
                borderColor: 'var(--gold)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
              <bdi dir="ltr" className="[unicode-bidi:isolate]">{formatLocaleDigits(xpStats.totalXp, isArabic)} XP</bdi>
            </span>
            {isPro && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  borderColor: 'var(--accent)',
                }}
              >
                <Shield className="w-3.5 h-3.5" />
                {isArabic
                  ? `${formatLocaleDigits(store.streakFreezeShields, true)} درع`
                  : `${store.streakFreezeShields} Shields`}
              </span>
            )}
          </div>
        </div>

        {/* Unified XP Progress Bar with LTR-isolated numeric ratio */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
            <span>
              {isArabic ? xpStats.arabicLevelLabel : xpStats.englishLevelLabel}
            </span>
            <span
              data-testid="profile-xp-ratio"
              dir="ltr"
              className="font-mono font-black tabular-nums inline-block [unicode-bidi:isolate]"
              style={{ color: 'var(--accent)' }}
            >
              {`${formatLocaleDigits(xpStats.xpIntoLevel, isArabic)} / ${formatLocaleDigits(xpStats.xpForNextLevel, isArabic)} XP (${formatLocaleDigits(xpStats.levelProgressPct, isArabic)}%)`}
            </span>
          </div>
          <div
            className="w-full h-2.5 rounded-full border overflow-hidden"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${xpStats.levelProgressPct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Trophy Cabinet Title & Share Actions */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 shrink-0" style={{ color: 'var(--gold)' }} />
          <div>
            <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'خزانة الجوائز ' : 'Trophy Cabinet '}
              <bdi dir="ltr" className="inline-block [unicode-bidi:isolate] tabular-nums">
                ({formatLocaleDigits(unlockedCount, isArabic)} / {formatLocaleDigits(STEAM_ACHIEVEMENTS.length, isArabic)})
              </bdi>
            </h4>
            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'كل الإنجازات مفتوحة ١٠٠٪ مجاناً للجميع!'
                : 'All achievements are 100% free for everyone!'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ParentGateLink
            href={whatsappUrl}
            isArabic={isArabic}
            className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isArabic ? 'مشاركة واتساب' : 'WhatsApp Card'}</span>
          </ParentGateLink>
          <button
            type="button"
            onClick={handleCopyTrophyCard}
            className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            {copiedCard ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCard ? (isArabic ? 'تم النسخ' : 'Copied') : isArabic ? 'نسخ البطاقة' : 'Copy Card'}</span>
          </button>
        </div>
      </div>

      {/* Achievements Grid (Warm Parchment Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {STEAM_ACHIEVEMENTS.map((ach) => {
          const isUnlocked = Boolean(store.unlocked[ach.id]);
          const style = RARITY_CARD_STYLES[ach.rarity];

          return (
            <div
              key={ach.id}
              className="p-3 rounded-2xl border flex items-start gap-3 transition-opacity"
              style={{
                backgroundColor: isUnlocked ? 'var(--bg)' : 'var(--surface-2)',
                borderColor: isUnlocked ? style.unlockedBorder : 'var(--border)',
                opacity: isUnlocked ? 1 : 0.78,
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                {isUnlocked ? ach.icon : <Lock className="w-4 h-4" style={{ color: 'var(--ink-muted)' }} />}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-black truncate" style={{ color: 'var(--ink)' }}>
                    {isArabic ? ach.titleAr : ach.titleEn}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[9px] font-black border shrink-0"
                    style={{
                      backgroundColor: style.pillBg,
                      color: style.pillText,
                      borderColor: 'var(--border)',
                    }}
                  >
                    {isArabic ? style.labelAr : ach.rarity}
                  </span>
                </div>
                <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? ach.descAr : ach.descEn}
                </p>
                <div className="flex items-center justify-between pt-0.5 text-[10px] font-bold">
                  <span dir="ltr" className="tabular-nums" style={{ color: 'var(--accent)' }}>+{ach.xpReward} XP</span>
                  {isUnlocked ? (
                    <span style={{ color: 'var(--accent)' }}>{isArabic ? 'مفتوح' : 'Unlocked'}</span>
                  ) : (
                    <span style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'مغلق' : 'Locked'}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
