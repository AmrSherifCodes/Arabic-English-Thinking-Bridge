import React, { Suspense, lazy, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { ProgressionState } from '../../progression/types';
import { getDueSrsQueue } from '../../progression/srs';
import { MessageSquare, Layers, Briefcase, Zap, HelpCircle, Sparkles, Swords, Crown } from 'lucide-react';
import { buildCourseStructure } from '../../progression/courseData';
import { FeatureUnlockDefinition } from '../../progression/featureUnlocks';
import { FeatureUnlockModal } from './FeatureUnlockModal';
import { TargetLanguage } from '../../types';
import { useUiMode } from '../../utils/uiMode';
import { useEntitlement } from '../../hooks/useEntitlement';
import { isSupportedCognitiveLang, useCognitivePath } from '../../features/languages/engine/cognitiveEngine';

const LazyProArcadeView = lazy(() =>
  import('../../features/gamification/ProArcadeView').then((m) => ({ default: m.ProArcadeView }))
);

interface PracticeHubViewProps {
  state: ProgressionState;
  onOpenVoice: () => void;
  onOpenFlashcards: () => void;
  onOpenCorporate: () => void;
  onOpenClarifying?: () => void;
  onOpenMaintenance?: () => void;
  onOpenPronunciation?: () => void;
  onOpenStory?: () => void;
  onOpenHackerTerminal?: () => void;
  onOpenTeacherMode?: () => void;
  onOpenExam?: () => void;
  onOpenDictionary?: () => void;
  onOpenLightningBlitz?: () => void;
  onOpenTravelSprint?: () => void;
  onOpenLiveTranslator?: () => void;
  onOpenTravelScenarios?: () => void;
  onOpenBridgeBuilder?: () => void;
  travelReadinessPct?: number;
  onOpenActivateCode?: () => void;
  onXpEarned?: (xp: number) => void;
  onNavigateToCoursePath?: () => void;
  targetLang?: TargetLanguage;
  isArabic?: boolean;
}

export function PracticeHubView({
  state,
  onOpenVoice,
  onOpenFlashcards,
  onOpenCorporate,
  onOpenClarifying,
  onOpenMaintenance,
  onOpenPronunciation,
  onOpenStory,
  onOpenHackerTerminal,
  onOpenTeacherMode,
  onOpenExam,
  onOpenDictionary,
  onOpenLightningBlitz,
  onOpenTravelSprint,
  onOpenLiveTranslator,
  onOpenTravelScenarios,
  onOpenBridgeBuilder,
  travelReadinessPct = 0,
  onOpenActivateCode,
  onXpEarned,
  onNavigateToCoursePath,
  targetLang = 'en',
  isArabic = true,
}: PracticeHubViewProps) {
  const dueItems = getDueSrsQueue(state.srsItems, state.dailyCardsCap);
  const isNative = Capacitor.isNativePlatform();
  const { isPro } = useEntitlement();

  const [selectedLockedFeature, setSelectedLockedFeature] = useState<FeatureUnlockDefinition | null>(null);
  const [proArcadeOpen, setProArcadeOpen] = useState(false);
  const [uiMode, setUiMode] = useUiMode();
  const cognitive = useCognitivePath(targetLang);

  if (proArcadeOpen) {
    return (
      <Suspense
        fallback={
          <div className="min-h-[60dvh] flex items-center justify-center text-amber-300 font-bold text-sm">
            {isArabic ? 'جاري تحميل الأركيد التفاعلي...' : 'Loading Interactive Arcade...'}
          </div>
        }
      >
        <LazyProArcadeView
          isPro={isPro}
          isArabic={isArabic}
          onBack={() => setProArcadeOpen(false)}
          onOpenActivateCode={onOpenActivateCode}
          onXpEarned={onXpEarned}
        />
      </Suspense>
    );
  }

  if (uiMode === 'simple') {
    return (
      <div className="flex flex-col gap-4 max-w-md mx-auto pb-16" dir={isArabic ? 'rtl' : 'ltr'}>
        <section
          className="rounded-3xl p-5 bg-[#131C31] border border-emerald-400/20 text-start space-y-2"
          style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.36)' }}
        >
          <span className="text-[15px] font-bold text-emerald-300/90 block">
            {isArabic ? 'الوضع البسيط' : 'Simple Mode'}
          </span>
          <h2 className="text-[24px] font-bold text-[#F8FAFC] leading-relaxed">
            {isArabic ? 'أدوات التدريب الأساسية' : 'Core Practice Tools'}
          </h2>
          <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
            {isArabic ? 'أدوات هادئة ومباشرة لممارسة النطق والكلمات.' : 'Calm, direct tools to practice words and pronunciation.'}
          </p>
        </section>

        {onOpenDictionary && (
          <section
            className="rounded-3xl p-5 bg-[#131C31] border border-slate-400/15 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.34)' }}
          >
            <div className="space-y-1">
              <h3 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                {isArabic ? 'القاموس الناطق' : 'Speaking Dictionary'}
              </h3>
              <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                {isArabic ? 'ابحث عن أي كلمة واسمع نطقها بوضوح.' : 'Look up any word and hear it clearly.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDictionary}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-bold text-[18px] cursor-pointer active:scale-[0.98] transition"
            >
              {isArabic ? 'افتح القاموس' : 'Open Dictionary'}
            </button>
          </section>
        )}

        {onOpenPronunciation && (
          <section
            className="rounded-3xl p-5 bg-[#131C31] border border-slate-400/15 flex flex-col gap-4 text-start"
            style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.34)' }}
          >
            <div className="space-y-1">
              <h3 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
                {isArabic ? 'تمرين النطق' : 'Pronunciation Practice'}
              </h3>
              <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
                {isArabic ? 'سجّل صوتك وقارن نطقك بسهولة.' : 'Record your voice and compare calmly.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPronunciation}
              className="w-full min-h-[56px] px-6 rounded-full bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 text-[#F8FAFC] font-bold text-[18px] cursor-pointer active:scale-[0.98] transition"
            >
              {isArabic ? 'ابدأ تمرين النطق' : 'Start Pronunciation'}
            </button>
          </section>
        )}

        <section
          className="rounded-3xl p-5 bg-[#131C31] border border-slate-400/15 flex flex-col gap-4 text-start"
          style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.34)' }}
        >
          <div className="space-y-1">
            <h3 className="text-[22px] font-bold text-[#F8FAFC] leading-relaxed">
              {isArabic ? 'بطاقات المراجعة' : 'Review Flashcards'}
            </h3>
            <p className="text-[18px] text-[#CBD5E1] leading-relaxed">
              {isArabic ? 'راجع الكلمات وحافظ على الذاكرة.' : 'Review words and strengthen memory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="w-full min-h-[56px] px-6 rounded-full bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 text-[#F8FAFC] font-bold text-[18px] cursor-pointer active:scale-[0.98] transition"
          >
            {isArabic ? 'افتح البطاقات' : 'Open Flashcards'}
          </button>
        </section>
      </div>
    );
  }

  const courseStructure = buildCourseStructure(targetLang);
  const currentStageIndex = courseStructure.findIndex((s) => s.stage === state.currentStage);
  const currentLevelNumber = isSupportedCognitiveLang(targetLang)
    ? Math.min(10, Math.max(1, cognitive.activeLevelNumber))
    : Math.min(10, Math.max(1, state?.overallLevel ?? ((currentStageIndex >= 0 ? currentStageIndex : 0) + 1)));
  const currentStageNode = courseStructure[currentStageIndex >= 0 ? currentStageIndex : 0];

  const handleFeatureClick = (_featureId: string, openCallback?: () => void) => {
    if (openCallback) openCallback();
  };

  const unlocked = true;

  return (
    <div className="space-y-6 max-w-md md:max-w-2xl lg:max-w-3xl mx-auto pb-32 sm:pb-36" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="text-start space-y-1">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black flex items-center gap-2" style={{ color: 'var(--ink)' }}>
            <span>مركز التدريب التفاعلي 🎯</span>
          </h2>
          <span
            className="text-xs font-bold px-3 py-1 rounded-full border"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            {isArabic ? `المستوى ${currentLevelNumber} من 10` : `Level ${currentLevelNumber} of 10`}
          </span>
        </div>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          {isArabic
            ? 'تتفتح الأدوات التفاعلية تدرجياً مع تقدمك في مسار التفكير'
            : 'Interactive features unlock progressively as you advance through checkpoints'}
        </p>
      </div>

      {/* Featured Pure-SVG 60fps Mini-Game: Bridge Builder (جسر الجملة) */}
      {onOpenBridgeBuilder && (
        <button
          type="button"
          data-testid="open-bridge-builder-btn"
          onClick={onOpenBridgeBuilder}
          aria-label={isArabic ? 'افتح لعبة جسر الجملة' : 'Open Bridge Builder mini-game'}
          className="w-full min-h-[76px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer tb-btn-3d active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(14, 165, 233, 0.18))',
            borderColor: '#10B981',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">🌉</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-sm sm:text-base leading-snug m-0" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'جسر الجملة — ابنِ الإنجليزي بدون ترجمة حرفية' : 'Bridge Builder — Build Sentences Live'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-400/40">
                  {isArabic ? 'جديد v18' : 'New v18'}
                </span>
              </div>
              <p className="text-[11px] leading-snug m-0 mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'رتّب ألواح الجسر وتجنب فخاخ الترجمة الحرفية قبل ما الفانوس ينطفي — أوفلاين 100%.'
                  : 'Tap floating English bridge planks in order, dodge literal-translation traps, and earn XP offline.'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs shrink-0">
            {isArabic ? 'العب' : 'Play'}
          </span>
        </button>
      )}

      {/* Prominent 1-Tap Face-to-Face Real-Time Local Translator & Stranger Roleplay (v10.3) */}
      {(onOpenLiveTranslator || onOpenTravelScenarios) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {onOpenLiveTranslator && (
            <button
              type="button"
              data-testid="launch-live-translator-practice"
              onClick={onOpenLiveTranslator}
              className="w-full min-h-[76px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer tb-btn-3d active:scale-[0.99]"
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(16, 185, 129, 0.16))',
                borderColor: '#F59E0B',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-3xl shrink-0">🎙️</span>
                <div className="min-w-0">
                  <h3 className="font-black text-sm sm:text-base leading-snug" style={{ color: 'var(--ink)' }}>
                    {isArabic ? 'مترجم السفر الفوري — بدون إنترنت' : 'Live Travel Translator — Offline'}
                  </h3>
                  <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? 'اتكلم عربي ← يترجم وينطق فوراً للأجنبي مع قلب الشاشة 180°'
                      : 'Face-to-face on-device ML Kit translation + 180° flip'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1.5 rounded-xl bg-[#F59E0B] text-[#0B1120] font-black text-xs shrink-0">
                {isArabic ? 'ترجم' : 'LIVE'}
              </span>
            </button>
          )}

          {onOpenTravelScenarios && (
            <button
              type="button"
              data-testid="launch-travel-scenarios-practice"
              onClick={onOpenTravelScenarios}
              className="w-full min-h-[76px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer tb-btn-3d active:scale-[0.99]"
              style={{
                background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.18), rgba(16, 185, 129, 0.2))',
                borderColor: '#22D3EE',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-3xl shrink-0">🎭</span>
                <div className="min-w-0">
                  <h3 className="font-black text-sm sm:text-base leading-snug" style={{ color: 'var(--ink)' }}>
                    {isArabic ? 'محاكي التحدث مع أجنبي ✈️🎭' : 'Talk to a Stranger Abroad ✈️🎭'}
                  </h3>
                  <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? '8 مواقف سفر حقيقية بالصوت والأزرار (مطار، تاكسي، فندق، مطعم...)'
                      : '8 branching voice + tap roleplays across EN, DE, ES, IT, FR & AR'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1.5 rounded-xl bg-[#22D3EE] text-[#0B1120] font-black text-xs shrink-0">
                {isArabic ? 'تدرّب' : 'PLAY'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Prominent 1-Tap 21-Day Travel Abroad Sprint */}
      {onOpenTravelSprint && (
        <button
          type="button"
          data-testid="launch-travel-sprint-practice"
          onClick={onOpenTravelSprint}
          className="w-full min-h-[68px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer tb-btn-3d active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.16))',
            borderColor: '#10B981',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">✈️</span>
            <div className="min-w-0">
              <h3 className="font-black text-base" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'تحدي السفر في 21 يوم ✈️' : '21-Day Travel Abroad Sprint ✈️'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? `جاهزيتك للسفر: ${travelReadinessPct}% · 15 دقيقة يومياً (Anki + حوارات سفر)`
                  : `Travel Readiness: ${travelReadinessPct}% · 15 min/day (Anki + Native Roleplay)`}
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#10B981] text-[#0B1120] font-black text-xs shrink-0">
            {isArabic ? 'افتح' : 'OPEN'}
          </span>
        </button>
      )}

      {/* Prominent 1-Tap 60-Second Lightning Blitz (Standard/Pro only) */}
      {onOpenLightningBlitz && (
        <button
          type="button"
          data-testid="launch-lightning-blitz-practice"
          onClick={onOpenLightningBlitz}
          className="w-full min-h-[68px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer tb-btn-3d active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(245, 158, 11, 0.14))',
            borderColor: '#22D3EE',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">⚡</span>
            <div className="min-w-0">
              <h3 className="font-black text-base" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'تحدي الـ 60 ثانية ⚡ (Lightning Blitz)' : '60-Second Lightning Blitz ⚡'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'جولات سريعة بـ 4 أزرار · مضاعف كومبو x2 → x5 · مزامنة فورية للمتصدرين' : 'Rapid-fire 4-button pad · x2 → x5 combo · instant Leaderboard XP'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#22D3EE] text-[#0B1120] font-black text-xs shrink-0">
            {isArabic ? 'ابدأ!' : 'GO!'}
          </span>
        </button>
      )}

      {/* Talking Dictionary Quick Launch (Always visible at top) */}
      {onOpenDictionary && (
        <button
          type="button"
          onClick={onOpenDictionary}
          className="w-full min-h-[64px] p-4 rounded-3xl border-2 transition text-start shadow-xl flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">📖</span>
            <div className="min-w-0">
              <h3 className="font-black text-base" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'القاموس الناطق (بدون إنترنت)' : 'Talking Dictionary (Offline)'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'ابحث عن أي كلمة واسمع نطقها عادي وبطيء فوراً.' : 'Search any word with instant normal & slow audio.'}
              </p>
            </div>
          </div>
          <span className="text-lg font-black shrink-0" style={{ color: 'var(--fever)' }}>{isArabic ? '←' : '→'}</span>
        </button>
      )}

      {/* Interactive Arcade: 60s L1 Trap Blitz & Level Boss Duel */}
      <button
        type="button"
        onClick={() => setProArcadeOpen(true)}
        className="w-full p-4 sm:p-5 rounded-3xl border-2 transition text-start shadow-2xl flex items-center justify-between gap-3 group cursor-pointer"
        style={{ background: 'linear-gradient(135deg, var(--gold-soft), var(--surface))', borderColor: 'var(--gold)' }}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }}
            >
              <Crown size={12} />
              <span>{isArabic ? 'مجاني 100%' : '100% Free'}</span>
            </span>
            <span className="text-[11px] font-bold" style={{ color: 'var(--fever)' }}>
              {isArabic ? 'قناص الأخطاء (60ث) + معركة الزعيم' : '60s L1 Trap Blitz + Boss Duel'}
            </span>
          </div>
          <h3 className="font-black text-base transition-colors flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
            <Swords size={16} style={{ color: 'var(--gold)' }} className="shrink-0" />
            <span>{isArabic ? 'الأركيد التفاعلي — تحدّي الأخطاء والزعماء' : 'Interactive Arcade — Blitz & Boss Duels'}</span>
          </h3>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'كومبو x2 → x5، دروع 🛡️، ضربات CRIT!، وجوائز Steam في خزانة ملفك.'
              : 'x2 → x5 combos, 3 shields 🛡️, fast CRIT! strikes, and Steam-style Boss Trophies.'}
          </p>
        </div>
        <span className="text-3xl shrink-0 group-hover:scale-110 transition-transform">🎮</span>
      </button>

      {/* Story Engine Quick Launch */}
      <div className="flex gap-4">
        {/* Story Engine */}
        <button
          type="button"
          onClick={() => handleFeatureClick('story', onOpenStory)}
          className="w-full rounded-3xl p-4 flex items-center justify-center gap-3 transition-all shadow-md relative bg-gradient-to-br from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/30 active:scale-95 cursor-pointer"
        >
          <span className="text-3xl filter drop-shadow-md">📖</span>
          <div className="text-start">
            <span className="font-bold text-sm block" style={{ color: 'var(--gold)' }}>
              {isArabic ? 'القصة التفاعلية' : 'Story Engine'}
            </span>
            <span className="text-[10px] font-semibold block mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'مفتوح 100% · مغامرات تفاعلية بالإنجليزية' : '100% Unlocked · Interactive English Story'}
            </span>
          </div>
        </button>
      </div>

      {/* Classroom Mode / Teacher Mode */}
      <button
        onClick={() => handleFeatureClick('teacher_mode', onOpenTeacherMode)}
        className="w-full mt-4 p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between relative border cursor-pointer"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--fever)' }}>
            <span>🏫</span>
            <span>{isArabic ? 'وضع المعلّم · Offline-Ready' : 'Classroom Mode'}</span>
          </div>
          <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'وضع الفصل الدراسي' : 'Classroom Mode'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'QR للطلاب + عرض تكبير للبروجيكتور' : 'Student QR + Projector Mode'}
          </p>
        </div>
        <span className="text-3xl">🏫</span>
      </button>

      {/* Gamified CEFR Exam: اختبار يا باشا */}
      {onOpenExam && (
        <button
          onClick={onOpenExam}
          className="w-full p-4 rounded-3xl border transition text-start shadow-xl flex items-center justify-between group cursor-pointer"
          style={{ background: 'linear-gradient(135deg, var(--gold-soft), var(--surface))', borderColor: 'var(--gold)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--gold)' }}>
              <Sparkles size={14} />
              <span>{isArabic ? 'اختبار تكيّفي · CEFR Assessment' : 'Adaptive CEFR Check'}</span>
            </div>
            <h3 className="font-black text-sm transition-colors" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'اختبار يا باشا — اعرف مستواك' : 'Ya Basha Check — CEFR Exam'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? '٢٠ سؤال، خط مترو الإسكندرية، ونتيجة فورية وبدون حسابات' : '20 adaptive questions, Alexandria metro progress, 100% local'}
            </p>
          </div>
          <span className="text-3xl shrink-0 group-hover:scale-110 transition-transform">☕</span>
        </button>
      )}

      {/* Smart Dictionary Card */}
      {onOpenDictionary && (
        <button
          onClick={onOpenDictionary}
          className="w-full p-4 rounded-3xl border transition text-start shadow-xl flex items-center justify-between group cursor-pointer"
          style={{ background: 'linear-gradient(135deg, var(--fever-soft), var(--surface))', borderColor: 'var(--fever)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--fever)' }}>
              <span>📖</span>
              <span>{isArabic ? 'القاموس الذكي التفاعلي · Smart Dictionary' : 'Interactive Smart Dictionary'}</span>
            </div>
            <h3 className="font-black text-sm transition-colors" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'ابحث عن أي كلمة بالصوت والمعنى' : 'Search any word with instant audio'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'قاموس ثنائي ومترجم فوري يعمل 100% بدون إنترنت' : 'Bilingual offline-first dictionary'}
            </p>
          </div>
          <span className="text-3xl shrink-0 group-hover:scale-110 transition-transform">📚</span>
        </button>
      )}

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
        {/* Mode 1: AI Voice Conversation Practice */}
        <button
          onClick={() => handleFeatureClick('ai_voice', onOpenVoice)}
          className="p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--fever)' }}>
              <Zap size={14} />
              <span>{isArabic ? 'صوت مباشر · AI Voice' : 'Live Voice · AI Coach'}</span>
            </div>
            <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'تدريب المحادثة مع عمرو شريف' : 'Conversation Practice with Amr'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'تحدث بصوتك واحصل على تصحيحات فورية بلباقة' : 'Speak naturally with live voice feedback'}
            </p>
          </div>
          <MessageSquare style={{ color: 'var(--fever)' }} className="shrink-0" size={28} />
        </button>

        {/* Mode 2: Daily Spaced Repetition SRS Review */}
        <button
          onClick={() => handleFeatureClick('srs_flashcards', onOpenFlashcards)}
          className="p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--gold)' }}>
              <Layers size={14} />
              <span>
                {isArabic
                  ? `${dueItems.length} بطاقة مستحقة اليوم`
                  : `${dueItems.length} cards due today`}
              </span>
            </div>
            <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'المراجعة الذكية اليومية (SM-2 SRS)' : 'Daily SRS Flashcard Review'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'مراجعة الملاحظات والكلمات قبل نسيانها' : 'Review items right before memory decay'}
            </p>
          </div>
          <Layers style={{ color: 'var(--gold)' }} className="shrink-0" size={28} />
        </button>

        {/* Mode 3: Corporate Bridge & Egyptian Pro Track */}
        <button
          onClick={() => handleFeatureClick('corporate', onOpenCorporate)}
          className="btn-shiny p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--fever)' }}>
              <Briefcase size={14} />
              <span>{isArabic ? 'Corporate · إنترفيو وكول سنتر' : 'Interview & Call-Center Track'}</span>
            </div>
            <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'من البلدي لـ Corporate + مسار الثقة' : 'Corporate, Interview & Call-Center'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'صياغة احترافية + سيناريوهات إنترفيو وكول سنتر مع تنبيهات L1' : 'Workplace phrasing + Egyptian interview & call-center coaching'}
            </p>
          </div>
          <Briefcase style={{ color: 'var(--fever)' }} className="shrink-0" size={28} />
        </button>

        {/* Mode 4: Socratic CQE AI Coach / Guided Practice */}
        {onOpenClarifying && (
          <button
            onClick={() => handleFeatureClick('guided_questions', onOpenClarifying)}
            className="p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)' }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--accent)' }}>
                <HelpCircle size={14} />
                <span>
                  {isNative
                    ? (isArabic ? 'ذكاء اصطناعي محلي · Local AI' : 'Socratic Coach')
                    : (isArabic ? 'أسئلة جاهزة · Guided Practice' : 'Guided Questions')}
                </span>
              </div>
              <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
                {isNative
                  ? (isArabic ? 'اسألني أسئلة (المدرب الذكي)' : 'Socratic AI Coach')
                  : (isArabic ? 'أسئلة تدريبية' : 'Guided Clarifying Questions')}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isNative
                  ? (isArabic ? 'مدرب سقراطي محلي لتشخيص نقاط القوة والضعف' : 'Local AI coach to diagnose your level')
                  : (isArabic ? 'أسئلة تفاعلية لتنشيط فكرك وتحسين أسلوبك' : 'Interactive Socratic questions for reflection')}
              </p>
            </div>
            <HelpCircle style={{ color: 'var(--accent)' }} className="shrink-0" size={28} />
          </button>
        )}

        {/* Mode 5: Pro Voice Shadowing Studio & Local Recorder */}
        {onOpenPronunciation && (
          <button
            onClick={() => handleFeatureClick('pronunciation', onOpenPronunciation)}
            className="p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--gold)' }}>
                <Zap size={14} />
                <span>{isArabic ? 'محلّي 100% · A/B Shadowing' : 'Local Only · A/B Shadowing'}</span>
              </div>
              <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'استوديو النطق و Shadowing' : 'Voice Shadowing Studio'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'سجّل صوتك وقارنه بالصوت الأصلي (1.0x / 0.75x) بدون رفع أي ملفات' : 'Record & A/B compare against 1.0x / 0.75x native audio locally'}
              </p>
            </div>
            <span className="text-2xl">🎙️</span>
          </button>
        )}

        {/* Mode 6: Low-End Phone Maintenance Guide */}
        {onOpenMaintenance && (
          <button
            onClick={() => handleFeatureClick('maintenance', onOpenMaintenance)}
            className="p-4 rounded-3xl transition text-start shadow-md flex items-center justify-between border cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)' }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: 'var(--accent)' }}>
                <Zap size={14} />
                <span>{isArabic ? 'تحسين الأداء · Optimization' : 'Phone Maintenance'}</span>
              </div>
              <h3 className="font-black text-sm" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'دليل صيانة وتسريع الهاتف' : 'Low-End Device Maintenance'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? '7 خطوات تفاعلية لإطالة عمر هاتفك وتسريعه' : '7 interactive steps to optimize low-end phones'}
              </p>
            </div>
            <span className="text-2xl">🛠️</span>
          </button>
        )}
      </div>
    </div>
  );
}
