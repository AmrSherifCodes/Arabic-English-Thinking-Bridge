// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { Suspense } from 'react';
import { Capacitor } from '@capacitor/core';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import type { UserProfile, UserProgress, TargetLanguage } from '../types';
import type { CefrLevelId, CefrStage, LessonNode, PhaseId, ProgressionState } from '../progression/types';
import type { GuideMode } from '../utils/guideMode';
import type { AppView } from './useAppNavigation';

// Aggressive code splitting for secondary routes, heavy modals, and V10.2/V10.3 datasets
const LessonRunner = lazyWithRetry(() => import('../components/progression/LessonRunner').then((m) => ({ default: m.LessonRunner })));
const LightningBlitzModal = lazyWithRetry(() => import('../features/gamification/LightningBlitzModal').then((m) => ({ default: m.LightningBlitzModal })));
const PlacementTestModal = lazyWithRetry(() => import('../components/progression/PlacementTestModal').then((m) => ({ default: m.PlacementTestModal })));
const PrivacyPolicyModal = lazyWithRetry(() => import('../components/progression/PrivacyPolicyModal').then((m) => ({ default: m.PrivacyPolicyModal })));
const VoicePracticeView = lazyWithRetry(() => import('../features/voice/VoicePracticeView').then((m) => ({ default: m.VoicePracticeView })));
const FlashcardsView = lazyWithRetry(() => import('../features/flashcards/FlashcardsView').then((m) => ({ default: m.FlashcardsView })));
const CorporateBridgeView = lazyWithRetry(() => import('../features/corporate/CorporateBridgeView').then((m) => ({ default: m.CorporateBridgeView })));
const PreferencesView = lazyWithRetry(() => import('../features/preferences/PreferencesView').then((m) => ({ default: m.PreferencesView })));
const FeedbackModal = lazyWithRetry(() => import('../components/FeedbackModal').then((m) => ({ default: m.FeedbackModal })));
const LanguageSelectorModal = lazyWithRetry(() => import('../components/LanguageSelectorModal').then((m) => ({ default: m.LanguageSelectorModal })));
const AdminFeedbackView = lazyWithRetry(() => import('../components/AdminFeedbackView').then((m) => ({ default: m.AdminFeedbackView })));
const MaintenanceGuide = lazyWithRetry(() => import('../features/maintenance/MaintenanceGuide').then((m) => ({ default: m.MaintenanceGuide })));
const PronunciationRecorder = lazyWithRetry(() => import('../features/voice/PronunciationRecorder').then((m) => ({ default: m.PronunciationRecorder })));
const StudioDashboard = lazyWithRetry(() => import('../features/studio/StudioDashboard').then((m) => ({ default: m.StudioDashboard })));
const ClarifyingCoachView = lazyWithRetry(() => import('../features/clarifying/ClarifyingCoachView').then((m) => ({ default: m.ClarifyingCoachView })));
const LanguageGame = lazyWithRetry(() => import('../pages/LanguageGame').then((m) => ({ default: m.LanguageGame })));
const HackerTerminal = lazyWithRetry(() => import('../components/story/HackerTerminal').then((m) => ({ default: m.HackerTerminal })));
const StoryModeView = lazyWithRetry(() => import('../features/storyMode/StoryModeView').then((m) => ({ default: m.StoryModeView })));
const TeacherView = lazyWithRetry(() => import('../pages/TeacherView').then((m) => ({ default: m.TeacherView })));
const ExamPage = lazyWithRetry(() => import('../features/exam/ExamPage').then((m) => ({ default: m.ExamPage })));
const DictionaryView = lazyWithRetry(() => import('./DictionaryView').then((m) => ({ default: m.DictionaryView })));
const NameForge = lazyWithRetry(() => import('../components/NameForge').then((m) => ({ default: m.NameForge })));
const BubbleArcadeGame = lazyWithRetry(() => import('../components/BubbleArcadeGame').then((m) => ({ default: m.BubbleArcadeGame })));
const BridgeBuilderGame = lazyWithRetry(() => import('../features/gamification/BridgeBuilderGame').then((m) => ({ default: m.BridgeBuilderGame })));
const ChessBridgeView = lazyWithRetry(() => import('../features/chess/ChessBridgeView').then((m) => ({ default: m.ChessBridgeView })));
const LiveTranslatorModal = lazyWithRetry(() => import('../components/LiveTranslatorModal').then((m) => ({ default: m.LiveTranslatorModal })));
const TravelScenariosModal = lazyWithRetry(() => import('../components/TravelScenariosModal').then((m) => ({ default: m.TravelScenariosModal })));
const TravelSprintModal = lazyWithRetry(() => import('../components/TravelSprintModal').then((m) => ({ default: m.TravelSprintModal })));
import { WordBankModal } from '../components/WordBankModal';
const QuranSanctuaryView = lazyWithRetry(() => import('../features/quran/QuranSanctuaryView').then((m) => ({ default: m.QuranSanctuaryView })));
const NahwAcademyView = lazyWithRetry(() => import('../features/nahw/NahwAcademyView').then((m) => ({ default: m.NahwAcademyView })));
const BukhariExplorerView = lazyWithRetry(() => import('../features/hadith/BukhariExplorerView').then((m) => ({ default: m.BukhariExplorerView })));
const LiteracyHubView = lazyWithRetry(() => import('../features/literacy/LiteracyHubView').then((m) => ({ default: m.LiteracyHubView })));
const SciencePlusView = lazyWithRetry(() => import('../features/science/SciencePlusView').then((m) => ({ default: m.SciencePlusView })));
const PrivacyPolicyView = lazyWithRetry(() => import('../pages/PrivacyPolicyView').then((m) => ({ default: m.PrivacyPolicyView })));

/** Subtle, theme-aware route transition loader — delayed fade prevents bare skeleton flashes on fast switches */
export function InlineFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink-muted)' }}
    >
      <div
        className="flex flex-col items-center gap-3 opacity-0 animate-[tbFadeIn_220ms_ease-out_140ms_forwards]"
      >
        <div
          className="w-8 h-8 rounded-full border-2 animate-spin"
          style={{
            borderColor: 'var(--border)',
            borderTopColor: 'var(--accent)',
          }}
        />
      </div>
    </div>
  );
}

export interface LazyRouteOverlaysProps {
  view: AppView;
  setView: (v: AppView) => void;
  goHome: () => void;
  openLanding: () => void;
  isArabic: boolean;
  sourceLang: string;
  targetLang: TargetLanguage;
  guideMode: GuideMode;
  setGuideMode: (m: GuideMode) => void;
  setPair: (source: any, target: any) => void;
  profile: UserProfile | null;
  saveProfile: (p: UserProfile) => void;
  progress: UserProgress;
  updateAndSaveProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  progression: ProgressionState;
  updateProgression: (updater: (prev: ProgressionState) => ProgressionState) => void;
  activeLessonNode: LessonNode | null;
  setActiveLessonNode: (n: LessonNode | null) => void;
  onCompleteLessonSession: (earnedXp: number, accuracyPercent: number) => Promise<void>;
  onCompletePlacement: (
    levelId: CefrLevelId,
    phaseId: PhaseId,
    score: number,
    meta?: {
      theta: number;
      standardError?: number;
      band: string;
      cefrStage?: CefrStage;
      masteredCount: number;
      startingNodeIndex: number;
      masteredViaPlacementIds: string[];
      activeNodeId: string | null;
      firstLessonId?: string | null;
    }
  ) => Promise<void>;
  onBlitzXpEarned: (earned: number) => void;
  onScenarioXpEarned: (earned: number) => void;
  onToast: (ar: string, en: string) => void;
  onRawToast: (msg: string) => void;
  onOpenRescue?: () => void;
  onOpenNahw?: () => void;
  /** Module header back: launcher (2+ modules) or the + sections sheet. */
  onModuleBack: () => void;
  onOpenLanguages: () => void;
  modals: {
    lightningBlitzOpen: boolean;
    setLightningBlitzOpen: (v: boolean) => void;
    langSelectorOpen: boolean;
    setLangSelectorOpen: (v: boolean) => void;
    placementModalOpen: boolean;
    setPlacementModalOpen: (v: boolean) => void;
    privacyOpen: boolean;
    setPrivacyOpen: (v: boolean) => void;
    feedbackOpen: boolean;
    setFeedbackOpen: (v: boolean) => void;
    travelSprintOpen: boolean;
    setTravelSprintOpen: (v: boolean) => void;
    liveTranslatorOpen: boolean;
    setLiveTranslatorOpen: (v: boolean) => void;
    travelScenariosOpen: boolean;
    setTravelScenariosOpen: (v: boolean) => void;
    wordBankOpen: boolean;
    setWordBankOpen: (v: boolean) => void;
    setLaunchGateOpen: (v: boolean) => void;
  };
}

export function LazyRouteOverlays({
  view,
  setView,
  goHome,
  openLanding,
  isArabic,
  sourceLang,
  targetLang,
  guideMode,
  setGuideMode,
  setPair,
  profile,
  saveProfile,
  progress,
  updateAndSaveProgress,
  progression,
  updateProgression,
  activeLessonNode,
  setActiveLessonNode,
  onCompleteLessonSession,
  onCompletePlacement,
  onBlitzXpEarned,
  onScenarioXpEarned,
  onToast,
  onRawToast,
  onOpenRescue,
  onOpenNahw,
  onModuleBack,
  onOpenLanguages,
  modals,
}: LazyRouteOverlaysProps) {
  return (
    <Suspense fallback={<InlineFallback />}>
      {view.name === 'voice' && (
        <VoicePracticeView
          onBack={goHome}
          onOpenPreferences={() => setView({ name: 'preferences' })}
          progress={progress}
          profile={profile}
          updateAndSaveProgress={updateAndSaveProgress}
          onToast={onRawToast}
          sourceLang={sourceLang as any}
          targetLang={targetLang}
        />
      )}

      {view.name === 'flashcards' && (
        <FlashcardsView
          profile={profile}
          progress={progress}
          updateAndSaveProgress={updateAndSaveProgress}
          onBack={goHome}
          onToast={onRawToast}
          sourceLang={sourceLang as any}
          targetLang={targetLang}
          initialDeckId={view.deckId}
        />
      )}

      {view.name === 'corporate' && (
        <CorporateBridgeView
          onBack={goHome}
          onToast={onRawToast}
          preferredVoice={progress.preferredVoice}
          targetLang={targetLang}
          isArabic={isArabic}
        />
      )}

      {view.name === 'clarifying' && (
        <div
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe flex flex-col"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <button
            onClick={goHome}
            className="mb-4 px-4 py-2 min-h-[48px] rounded-xl border text-sm font-bold self-start cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? '→ العودة' : '← Back'}
          </button>
          <ClarifyingCoachView onClose={goHome} />
        </div>
      )}

      {view.name === 'admin' && <AdminFeedbackView onBack={goHome} isArabic={isArabic} />}

      {view.name === 'maintenance' && (
        <div
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <button
            onClick={goHome}
            className="mb-4 px-4 py-2 min-h-[48px] rounded-xl border text-sm font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? '→ العودة' : '← Back'}
          </button>
          <MaintenanceGuide />
        </div>
      )}

      {view.name === 'pronunciation' && (
        <div
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe flex flex-col items-center justify-start gap-4"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <button
            onClick={goHome}
            className="px-4 py-2 min-h-[48px] rounded-xl border text-sm font-bold self-start cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? '→ العودة' : '← Back'}
          </button>
          <PronunciationRecorder
            targetLang={targetLang}
            isArabic={isArabic}
            onBackToLessons={goHome}
            onToast={onRawToast}
          />
        </div>
      )}

      {view.name === 'preferences' && (
        <PreferencesView
          onBack={goHome}
          profile={profile}
          onSaveProfile={saveProfile}
          progress={progress}
          progression={progression}
          onToast={onRawToast}
          sourceLang={sourceLang as any}
          targetLang={targetLang}
          isArabic={isArabic}
          onOpenLanguageSelector={() => modals.setLangSelectorOpen(true)}
          onOpenLaunchGate={() => modals.setLaunchGateOpen(true)}
          onOpenHome={!Capacitor.isNativePlatform() ? openLanding : undefined}
        />
      )}

      {view.name === 'studio' && <StudioDashboard onBack={goHome} isArabic={isArabic} />}

      {view.name === 'language-game' && (
        <LanguageGame targetLang={targetLang} sourceLang={sourceLang as any} onBack={goHome} />
      )}

      {view.name === 'story' && (
        <StoryModeView
          targetLang={targetLang}
          userCefrLevel={progression.currentLevelId || progression.currentStage || 'A0'}
          isArabic={isArabic}
          onBack={goHome}
          onXpEarned={onScenarioXpEarned}
          onToast={onToast}
        />
      )}

      {view.name === 'hacker-terminal' && <HackerTerminal onComplete={goHome} />}
      {view.name === 'teacher' && <TeacherView onBack={goHome} />}
      {view.name === 'exam' && <ExamPage onBack={goHome} />}
      {view.name === 'dictionary' && <DictionaryView onBack={goHome} isArabic={isArabic} targetLang={targetLang} />}

      {view.name === 'name-forge' && (
        <div
          data-testid="name-forge-view"
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe flex flex-col gap-4"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <div className="max-w-xl w-full mx-auto flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={goHome}
              className="px-4 py-2 min-h-[48px] rounded-2xl border text-sm font-black cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isArabic ? '→ رجوع' : '← Back'}
            </button>
            <span className="text-sm font-black" style={{ color: 'var(--accent)' }}>
              ✨ {isArabic ? 'مصنع الاسم' : 'Name Forge'}
            </span>
          </div>
          <div className="max-w-xl w-full mx-auto flex-1 pb-8">
            <NameForge
              onComplete={(forgedName) => {
                onScenarioXpEarned(25);
                onToast(
                  `🎉 عاش يا ${forgedName}! كسبت +25 XP`,
                  `🎉 Awesome, ${forgedName}! +25 XP earned`
                );
                goHome();
              }}
            />
          </div>
        </div>
      )}

      {view.name === 'bridge-builder' && (
        <BridgeBuilderGame
          progression={progression}
          isArabic={isArabic}
          onBack={goHome}
          onXpEarned={onScenarioXpEarned}
          onToast={onToast}
        />
      )}

      {view.name === 'chess-bridge' && (
        <ChessBridgeView
          isArabic={isArabic}
          onBack={goHome}
          onAwardXp={(xp) => {
            onScenarioXpEarned(xp);
            onToast(`ممتاز! +${xp} XP في شطرنج اللغات`, `Great move! +${xp} XP in Chess Bridge`);
          }}
        />
      )}

      {view.name === 'bubble-arcade' && (
        <div
          data-testid="bubble-arcade-view"
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe flex flex-col gap-4"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <div className="max-w-xl w-full mx-auto flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={goHome}
              className="px-4 py-2 min-h-[48px] rounded-2xl border text-sm font-black cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {isArabic ? '→ رجوع' : '← Back'}
            </button>
            <span className="text-sm font-black" style={{ color: 'var(--accent)' }}>
              🫧 {isArabic ? 'فقاعات الكلمات' : 'Bubble Arcade'}
            </span>
          </div>
          <div className="max-w-xl w-full mx-auto flex-1 pb-8">
            <BubbleArcadeGame
              cards={[
                { ar: 'صباح الخير', en: 'Good morning', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'شكراً جزيلاً', en: 'Thank you very much', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'أنا جاهز', en: 'I am ready', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'محتاج مياه من فضلك', en: 'I need water please', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'فين المحطة؟', en: 'Where is the station?', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'ممكن تساعدني؟', en: 'Can you help me?', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'بكام ده؟', en: 'How much is this?', breakdownChunks: null, nextReviewDate: 0 },
                { ar: 'أشوفك بكرة', en: 'See you tomorrow', breakdownChunks: null, nextReviewDate: 0 },
              ]}
              onGradeCard={() => {}}
              onFinish={() => {
                onScenarioXpEarned(40);
                onToast('🫧 بطل الفقاعات! +40 XP', '🫧 Bubble Champion! +40 XP');
                goHome();
              }}
              preferredVoice={progress.preferredVoice}
              isArabic={isArabic}
            />
          </div>
        </div>
      )}
      {view.name === 'quran' && (
        <QuranSanctuaryView
          isArabic={isArabic}
          onOpenRescue={onOpenRescue}
          onBack={onModuleBack}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
          onSwitchToLanguages={onOpenLanguages}
        />
      )}

      {view.name === 'nahw' && (
        <NahwAcademyView
          onOpenRescue={onOpenRescue}
          onBack={onModuleBack}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
          onXpEarned={onScenarioXpEarned}
          onToast={onToast}
        />
      )}

      {view.name === 'hadith' && (
        <BukhariExplorerView
          isArabic={isArabic}
          onOpenRescue={onOpenRescue}
          onOpenNahw={onOpenNahw}
          onBack={onModuleBack}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
        />
      )}

      {view.name === 'literacy' && (
        <LiteracyHubView
          onOpenRescue={onOpenRescue}
          onBack={onModuleBack}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
          onOpenSettings={() => setView({ name: 'preferences' })}
          onXpEarned={onScenarioXpEarned}
          sharedXp={progression.xp}
          onToast={onToast}
        />
      )}

      {view.name === 'science' && (
        <SciencePlusView
          isArabic={isArabic}
          onOpenRescue={onOpenRescue}
          onBack={onModuleBack}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
          onOpenSettings={() => setView({ name: 'preferences' })}
          onToast={onToast}
        />
      )}

      {view.name === 'privacy' && (
        <PrivacyPolicyView onBack={goHome} isArabic={isArabic} />
      )}

      {activeLessonNode && (
        <LessonRunner
          lesson={activeLessonNode}
          onCompleteSession={onCompleteLessonSession}
          onClose={() => setActiveLessonNode(null)}
          isArabic={isArabic}
          targetLang={targetLang}
          sourceLang={sourceLang as any}
        />
      )}

      {modals.lightningBlitzOpen && (
        <LightningBlitzModal
          isArabic={isArabic}
          userAlias={progression.anonymousAlias || profile?.name || (isArabic ? 'بطل الجسر' : 'Bridge Hero')}
          streak={progression.streak || 0}
          leagueOptOut={progression.leagueOptOut || progression.isUnder13}
          onClose={() => modals.setLightningBlitzOpen(false)}
          onXpEarned={onBlitzXpEarned}
        />
      )}

      {modals.langSelectorOpen && (
        <Suspense fallback={null}>
          <LanguageSelectorModal
            isOpen={modals.langSelectorOpen}
            onClose={() => modals.setLangSelectorOpen(false)}
            currentSource={sourceLang as any}
            currentTarget={targetLang}
            isArabic={isArabic}
            onSelectPair={(source, target) => {
              const targetChanged = target !== targetLang;
              setPair(source, target);
              if (source.startsWith('ar')) {
                setGuideMode(guideMode === 'standard_ar' ? 'standard_ar' : 'egyptian_ar');
              } else {
                setGuideMode('english_guided');
              }
              if (targetChanged) {
                updateProgression((prev) => ({ ...prev, currentStage: 'A0', currentUnitId: 'a0-unit-1' }));
              }
            }}
            onToast={onRawToast}
          />
        </Suspense>
      )}

      {modals.placementModalOpen && (
        <PlacementTestModal
          isOpen={modals.placementModalOpen}
          onClose={() => {
            modals.setPlacementModalOpen(false);
            try {
              localStorage.setItem('tb.placementDone', 'true');
            } catch {}
          }}
          state={progression}
          onCompletePlacement={onCompletePlacement}
          isArabic={isArabic}
        />
      )}

      {modals.travelSprintOpen && (
        <TravelSprintModal
          isOpen={modals.travelSprintOpen}
          onClose={() => modals.setTravelSprintOpen(false)}
          targetLang={targetLang}
          isArabic={isArabic}
          onStartDayLesson={(lesson) => setActiveLessonNode(lesson)}
        />
      )}

      {modals.liveTranslatorOpen && (
        <LiveTranslatorModal
          isOpen={modals.liveTranslatorOpen}
          onClose={() => modals.setLiveTranslatorOpen(false)}
          targetLang={targetLang}
          isArabic={isArabic}
          onToast={onRawToast}
        />
      )}

      {modals.travelScenariosOpen && (
        <TravelScenariosModal
          isOpen={modals.travelScenariosOpen}
          onClose={() => modals.setTravelScenariosOpen(false)}
          targetLang={targetLang}
          isArabic={isArabic}
          onXpEarned={onScenarioXpEarned}
          onToast={onRawToast}
        />
      )}

      {modals.wordBankOpen && (
        <WordBankModal
          isOpen={modals.wordBankOpen}
          onClose={() => modals.setWordBankOpen(false)}
          isArabic={isArabic}
        />
      )}

      {modals.privacyOpen && (
        <PrivacyPolicyModal isOpen={modals.privacyOpen} onClose={() => modals.setPrivacyOpen(false)} isArabic={isArabic} />
      )}

      {modals.feedbackOpen && (
        <FeedbackModal
          isOpen={modals.feedbackOpen}
          onClose={() => modals.setFeedbackOpen(false)}
          onSubmit={() => {}}
          onToast={onRawToast}
          profile={profile}
        />
      )}
    </Suspense>
  );
}
