import React, { Suspense, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { ProgressionState } from '../../progression/types';
import { UserProfile } from '../../types';
import { Shield, Download, Upload, Trash2, Settings, Brain, Cloud, Crown, Gauge, Palette, RefreshCw, Copy, Check, Bug, Send, Globe, Gamepad2, Compass, Wrench, Share2, Smartphone } from 'lucide-react';
import { ANDROID_APK_RELEASE } from '../../config/releaseFlags';
import { buildLanguageFamilySharePayload, triggerFamilyShare } from '../../utils/familyShare';
import { shareAchievementCard } from '../../utils/shareAchievementCard';
import { getUnifiedXpStats } from '../../progression/xpSelector';
import { buildDiagnosticPayload, loadErrorLog, sendApprovedErrorReport } from '../../utils/errorLogger';
import { GlobalTutorBrain } from '../../utils/OnlineLearningEngine';
import { useUiMode, useUiPreset, type UiPreset } from '../../utils/uiMode';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import type { CommsMission } from '../../features/commsTimeline/types';
import {
  GuideMode,
  LearnerTrack,
  getLearnerTrackMeta,
  useGuidePreferences,
} from '../../utils/guideMode';
import { EntitlementState, EntitlementTier } from '../../types/entitlement';
import { getOrCreateDeviceId, hasProAccess, saveCachedEntitlement } from '../../services/entitlementService';
import { TrophyCabinet } from '../../features/gamification/TrophyCabinet';
import { LanguageFlag } from '../LanguageFlag';
import { PerfModeSetting, usePerfMode } from '../../utils/devicePerf';
import { AVATAR_FRAME_MAP, COMMS_BADGE_MAP, EconomyState, loadEconomyState, saveEconomyState, useEconomy } from '../../features/gamification/economy';
import { useStoreCatalog } from '../../features/gamification/storeCatalog';
import { loadUserProgress, saveUserProgress } from '../../utils/storage';
import { AcademicSyllabusModal } from '../academic/AcademicSyllabusModal';
import { StudentProgressReportModal } from '../academic/StudentProgressReportModal';

const CommsTimelineView = lazyWithRetry(() =>
  import('../../features/commsTimeline/CommsTimelineView').then((m) => ({ default: m.CommsTimelineView }))
);

const categoryLabelsAr: Record<string, string> = {
  copula: 'الرابط الخفي (is / am / are)',
  article: 'أدوات التعريف والتنكير',
  tense: 'الأزمنة',
  preposition: 'حروف الجر',
  word_order: 'ترتيب الجملة',
  vocabulary: 'المفردات',
  general: 'عام',
  grammar: 'قواعد الجملة',
  pronunciation: 'النطق',
};

const difficultyLabelsAr: Record<string, string> = {
  Hard: 'متقدم',
  Medium: 'متوسط',
  Easy: 'سهل',
};

export function BrainActivityMatrixCard({ isArabic = true }: { isArabic?: boolean }) {
  const brain = GlobalTutorBrain.getInstance();
  const profile = brain.getProfile();
  const nodes = brain.getBrainMatrixNodes();

  const diffLabel = isArabic
    ? (difficultyLabelsAr[profile.difficultyLevel] || profile.difficultyLevel)
    : profile.difficultyLevel;

  const hasSessions = (profile.epoch || 0) > 0;

  return (
    <div
      data-testid="cognitive-strength-card"
      className="tb-card-surface p-5 rounded-3xl border space-y-4 shadow-xl text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="p-2 rounded-xl border shrink-0"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
              borderColor: 'var(--accent)',
            }}
          >
            <Brain size={20} />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-black flex items-center gap-1.5 break-words" style={{ color: 'var(--ink)' }}>
              <span>{isArabic ? 'نقاط قوتك ونقاط محتاجة تمرين' : 'Cognitive Strength Overview'}</span>
            </h4>
            <p className="text-[11px] font-medium leading-snug" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'تحليل ذكي على جهازك لنقاط قوتك والمهارات التي تحتاج تمريناً' : 'On-device analysis tracking your cognitive strengths'}
            </p>
          </div>
        </div>

        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
        >
          {hasSessions
            ? isArabic
              ? `المستوى: ${diffLabel}`
              : `Level: ${profile.difficultyLevel}`
            : isArabic
              ? 'جولات التمرين: 0'
              : 'Sessions: 0'}
        </span>
      </div>

      {!hasSessions ? (
        <div
          className="p-4 rounded-2xl border text-center space-y-1.5"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <p className="text-xs font-black" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'لم تبدأ أي جولة تمرين بعد' : 'No practice sessions recorded yet'}
          </p>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'أكمل أول درس في المسار وسنبدأ تلقائياً بقياس دقتك وسرعتك ونقاط قوتك.'
              : 'Complete your first lesson on the Path to start measuring your accuracy and strengths.'}
          </p>
        </div>
      ) : (
        <>
          {/* Cognitive Concept Matrix */}
          <div className="space-y-2">
            <span className="text-xs font-bold block" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'مهاراتك الأساسية:' : 'Core Skills:'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(profile.errorWeights).map(([category, errWeight]) => {
                const isStrong = errWeight <= 0.4;
                const isWeak = errWeight >= 0.6;
                const borderColor = isStrong ? '#10B981' : isWeak ? '#EF4444' : '#F59E0B';
                const dotColor = isStrong ? 'bg-emerald-500' : isWeak ? 'bg-red-500' : 'bg-amber-500';
                const displayName = isArabic ? (categoryLabelsAr[category] || category.replace('_', ' ')) : category.replace('_', ' ');

                return (
                  <div
                    key={category}
                    data-category={category.replace('_', ' ')}
                    className="p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center gap-1"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor,
                      color: 'var(--ink)',
                    }}
                  >
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      <span className={`w-2 h-2 rounded-full ${dotColor} shrink-0`} />
                      <span className="text-xs font-black leading-snug break-words">
                        {displayName}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                      {isStrong
                        ? (isArabic ? 'قوي' : 'Strong')
                        : isWeak
                          ? (isArabic ? 'يحتاج تمرين' : 'Needs Practice')
                          : (isArabic ? 'متوسط' : 'Medium')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Model Hyperparameters & Loss Strip */}
          <div
            className="grid grid-cols-3 gap-2 text-center p-3 rounded-2xl border"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'جولات التمرين' : 'Sessions'}</span>
              <span className="text-sm font-black" style={{ color: 'var(--accent)' }}>{profile.epoch}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'مؤشر الدقة' : 'Accuracy Index'}</span>
              <span className="text-sm font-black" style={{ color: 'var(--gold)' }}>{profile.loss.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'سرعة التفكير' : 'Avg Speed'}</span>
              <span className="text-sm font-black" style={{ color: 'var(--ink)' }}>{(profile.avgReactionTime / 1000).toFixed(1)}s</span>
            </div>
          </div>

          {/* Neural Weight Nodes */}
          <div className="space-y-3 pt-1">
            {nodes.map((node) => {
              const percent = Math.round(node.weight * 100);
              return (
                <div key={node.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="break-words" style={{ color: 'var(--ink)' }}>{isArabic ? node.labelAr : node.labelEn}</span>
                    <span className="font-mono text-xs font-black shrink-0" style={{ color: 'var(--accent)' }}>{percent}%</span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full overflow-hidden border"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{ width: `${percent}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

interface ProfileViewProps {
  state: ProgressionState;
  profile?: UserProfile | null;
  entitlement?: EntitlementState;
  onOpenActivateCode?: () => void;
  onOpenShop?: () => void;
  onOpenTeacherMode?: () => void;
  onUpdateState?: (updater: (prev: ProgressionState) => ProgressionState) => void;
  onExportData?: () => void;
  onDeleteData?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenPreferences?: () => void;
  onResetProgress?: () => void;
  onOpenPrivacy?: () => void;
  onOpenLightningBlitz?: () => void;
  onOpenStory?: () => void;
  onOpenExam?: () => void;
  onOpenLanguageGame?: () => void;
  onOpenWordBank?: () => void;
  onOpenDictionary?: () => void;
  onOpenLiveTranslator?: () => void;
  onOpenTravelSprint?: () => void;
  onOpenVoice?: () => void;
  onOpenFlashcards?: () => void;
  onOpenPlacementTest?: () => void;
  onSelectCommsMission?: (mission: CommsMission) => void;
  onNavigateToPath?: () => void;
  onToast?: (message: string) => void;
  isArabic?: boolean;
}

export function ProfileView({
  state,
  profile,
  entitlement,
  onOpenActivateCode,
  onOpenShop,
  onOpenTeacherMode,
  onOpenPreferences,
  onExportData,
  onDeleteData,
  onOpenPrivacyPolicy,
  onOpenLightningBlitz,
  onOpenStory,
  onOpenExam,
  onOpenLanguageGame,
  onOpenWordBank,
  onOpenDictionary,
  onOpenLiveTranslator,
  onOpenTravelSprint,
  onOpenVoice,
  onOpenFlashcards,
  onOpenPlacementTest,
  onSelectCommsMission,
  onNavigateToPath,
  onToast,
  isArabic = true,
}: ProfileViewProps) {
  const [uiMode, setUiMode] = useUiMode();
  const [uiPreset, setUiPreset] = useUiPreset();
  const [extraHubTab, setExtraHubTab] = useState<'challenges' | 'az' | 'tools'>('challenges');
  const {
    guideMode,
    learnerTrack,
    setGuideMode,
    setLearnerTrack,
  } = useGuidePreferences();
  const { setting: perfSetting, resolved: resolvedPerf, setPerfMode } = usePerfMode();
  const { economy } = useEconomy();
  const { equippedTitleDef } = useStoreCatalog();
  const activeFrame = AVATAR_FRAME_MAP[economy.equippedFrame] || AVATAR_FRAME_MAP.classic;
  const activeBadge = COMMS_BADGE_MAP[economy.equippedBadge] || COMMS_BADGE_MAP['rookie-signal'];
  const activeTier = entitlement?.tier || 'free';
  const tierLabel =
    activeTier === 'pro'
      ? isArabic ? 'مجاني 100% للأبد' : '100% Free Forever'
      : activeTier === 'academy_student'
        ? isArabic ? 'طالب أكاديمية' : 'Academy Student'
        : activeTier === 'academy_teacher'
          ? isArabic ? 'معلم أكاديمية' : 'Academy Teacher'
          : isArabic ? 'مجاني للأبد' : 'Free Forever';

  const isProUnlocked = entitlement ? hasProAccess(entitlement) : false;
  const [backupTab, setBackupTab] = useState<'backup' | 'restore'>('backup');
  const [backupPin, setBackupPin] = useState('');
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [savedRecoveryCode, setSavedRecoveryCode] = useState<string | null>(null);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [diagConfirmOpen, setDiagConfirmOpen] = useState(false);
  const [diagPreviewOpen, setDiagPreviewOpen] = useState(false);
  const [diagSending, setDiagSending] = useState(false);
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const handleConfirmSendDiagnostics = async () => {
    setDiagSending(true);
    const result = await sendApprovedErrorReport();
    setDiagSending(false);
    if (result.ok) {
      setDiagConfirmOpen(false);
      setDiagPreviewOpen(false);
      onToast?.(
        isArabic
          ? '✅ تم إرسال سجل الأعطال للمطور بنجاح.'
          : '✅ Diagnostic log sent to developer.'
      );
    } else if (result.error === 'RATE_LIMITED') {
      onToast?.(
        isArabic
          ? '⏳ تم الوصول للحد الأقصى مؤقتاً. حاول بعد 15 دقيقة.'
          : '⏳ Report limit reached. Try again in 15 minutes.'
      );
    } else {
      onToast?.(
        isArabic
          ? '⚠️ تعذر الإرسال حالياً. تأكد من الاتصال بالإنترنت.'
          : '⚠️ Unable to send right now. Check connection.'
      );
    }
  };

  const diagnosticConfirmBox = diagConfirmOpen ? (
    <div
      className="p-3.5 rounded-2xl border space-y-2.5 text-start"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
    >
      <p className="text-xs font-black leading-relaxed" style={{ color: 'var(--ink)' }}>
        {isArabic
          ? `هل توافق على إرسال سجل الأعطال للمطور؟ (${loadErrorLog().length} سجل محلي — بدون أي بيانات شخصية)`
          : `Approve sending diagnostic log to developer? (${loadErrorLog().length} local log(s) — zero personal data)`}
      </p>
      <button
        type="button"
        onClick={() => setDiagPreviewOpen((prev) => !prev)}
        className="min-h-[48px] inline-flex items-center text-xs font-bold cursor-pointer"
        style={{ color: 'var(--accent)' }}
      >
        {diagPreviewOpen
          ? isArabic ? 'إخفاء تفاصيل التقرير' : 'Hide Report Preview'
          : isArabic ? 'معاينة تفاصيل التقرير' : 'Preview Report'}
      </button>
      {diagPreviewOpen && (
        <pre
          dir="ltr"
          className="max-h-40 overflow-auto rounded-xl border p-2 text-[10px] font-mono whitespace-pre-wrap break-words"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          {JSON.stringify(buildDiagnosticPayload(), null, 2)}
        </pre>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={diagSending}
          onClick={handleConfirmSendDiagnostics}
          className="px-4 py-2 min-h-[48px] rounded-xl disabled:opacity-50 text-xs font-black flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Send size={13} />
          <span>
            {diagSending
              ? isArabic ? 'جاري الإرسال...' : 'Sending...'
              : isArabic ? 'موافق وإرسال التقرير' : 'Approve & Send'}
          </span>
        </button>
        <button
          type="button"
          disabled={diagSending}
          onClick={() => {
            setDiagConfirmOpen(false);
            setDiagPreviewOpen(false);
          }}
          className="px-4 py-2 min-h-[48px] rounded-xl border text-xs font-bold cursor-pointer"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          {isArabic ? 'إلغاء' : 'Cancel'}
        </button>
      </div>
    </div>
  ) : null;

  const handleCloudSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setBackupFeedback(
        isArabic
          ? '📡 النسخ السحابي يتطلب اتصالاً بالإنترنت. يمكنك حفظ ملف النسخة الاحتياطية محلياً (JSON) بدون إنترنت.'
          : '📡 Cloud Backup requires an internet connection. You can export a local JSON backup anytime offline.'
      );
      return;
    }
    if (!/^\d{4}$/.test(backupPin.trim())) {
      setBackupFeedback(isArabic ? 'أدخل رمز PIN من 4 أرقام.' : 'Enter a 4-digit numeric PIN.');
      return;
    }
    setBackupBusy(true);
    setBackupFeedback(null);
    try {
      const deviceId = getOrCreateDeviceId();
      const payload = {
        version: '8.0.0',
        savedAt: new Date().toISOString(),
        economy: loadEconomyState(),
        progression: state,
        userProgress: loadUserProgress(),
      };
      const res = await fetch('/api/backup/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          pin: backupPin.trim(),
          recoveryCode: recoveryCodeInput.trim().toUpperCase() || savedRecoveryCode || undefined,
          payload,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        recoveryCode?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.recoveryCode) {
        const msg =
          data?.error === 'PRO_REQUIRED'
            ? isArabic
              ? 'النسخ السحابي متاح لمشتركي Pro والأكاديمية فقط.'
              : 'Cloud Backup is available for Pro & Academy members.'
            : data?.error === 'RATE_LIMITED'
              ? isArabic
                ? 'محاولات كثيرة. انتظر قليلاً وحاول مرة أخرى.'
                : 'Too many attempts. Please wait a bit.'
              : isArabic
                ? 'تعذر الحفظ السحابي حالياً. تأكد من الاتصال بالإنترنت.'
                : 'Unable to sync backup right now. Check connection.';
        setBackupFeedback(msg);
        return;
      }

      setSavedRecoveryCode(data.recoveryCode);
      setBackupPin('');
      const okMsg = isArabic
        ? `✅ تم حفظ النسخة السحابية! كود الاستعادة: ${data.recoveryCode}`
        : `✅ Cloud backup saved! Recovery code: ${data.recoveryCode}`;
      setBackupFeedback(okMsg);
      onToast?.(okMsg);
    } catch {
      setBackupFeedback(isArabic ? 'لا يوجد اتصال بالإنترنت.' : 'No internet connection.');
    } finally {
      setBackupBusy(false);
    }
  };

  const handleCloudRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setBackupFeedback(
        isArabic
          ? '📡 الاستعادة السحابية تتطلب اتصالاً بالإنترنت. يمكنك استيراد ملف النسخة الاحتياطية المحلي (JSON) بدون إنترنت.'
          : '📡 Cloud Restore requires an internet connection. You can import a local JSON backup file offline.'
      );
      return;
    }
    const code = recoveryCodeInput.trim().toUpperCase();
    if (!/^[A-Z0-9]{6,16}$/.test(code) || !/^\d{4}$/.test(backupPin.trim())) {
      setBackupFeedback(
        isArabic
          ? 'أدخل كود الاستعادة (6 أحرف/أرقام) ورمز PIN من 4 أرقام.'
          : 'Enter your 6-character Recovery Code and 4-digit PIN.'
      );
      return;
    }
    setBackupBusy(true);
    setBackupFeedback(null);
    try {
      const newDeviceId = getOrCreateDeviceId();
      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recoveryCode: code,
          pin: backupPin.trim(),
          newDeviceId,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        entitlement?: Partial<EntitlementState> | null;
        payload?: {
          economy?: EconomyState;
          progression?: ProgressionState;
          userProgress?: ReturnType<typeof loadUserProgress>;
        };
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setBackupFeedback(
          data?.error === 'RECOVERY_CODE_LOCKED'
            ? isArabic
              ? 'تم قفل كود الاستعادة مؤقتاً بعد 5 محاولات خاطئة. حاول بعد 30 دقيقة.'
              : 'Recovery code temporarily locked after 5 failed attempts. Try again in 30 minutes.'
            : data?.error === 'RATE_LIMITED'
              ? isArabic
                ? 'محاولات كثيرة جداً. انتظر 15 دقيقة.'
                : 'Too many attempts. Please wait 15 minutes.'
              : isArabic
                ? 'كود الاستعادة أو رمز PIN غير صحيح.'
                : 'Invalid recovery code or PIN.'
        );
        return;
      }

      if (data.entitlement?.tier) {
        saveCachedEntitlement({
          tier: data.entitlement.tier as EntitlementTier,
          cohortCode: data.entitlement.cohortCode ?? null,
          label: data.entitlement.label ?? null,
          activatedAt: data.entitlement.activatedAt ?? new Date().toISOString(),
          expiresAt: data.entitlement.expiresAt ?? null,
          lastSyncedAt: new Date().toISOString(),
          source: 'server',
        });
      }
      if (data.payload?.economy) {
        saveEconomyState(data.payload.economy);
      }
      if (data.payload?.progression) {
        try {
          localStorage.setItem('tb.progressionState', JSON.stringify(data.payload.progression));
        } catch {
          // Ignore storage quota errors
        }
      }
      if (data.payload?.userProgress) {
        saveUserProgress(data.payload.userProgress);
      }

      onToast?.(
        isArabic
          ? '✅ تم استعادة باقتك وعملاتك وتقدمك بنجاح! جاري التحديث...'
          : '✅ Pro tier, coins & progress restored! Reloading...'
      );
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      setBackupFeedback(isArabic ? 'تعذر الاتصال بالخادم.' : 'Unable to reach server.');
    } finally {
      setBackupBusy(false);
    }
  };

  const cloudBackupCard = (
    <div
      className="tb-card-surface p-4 rounded-3xl border space-y-3 shadow-xl text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="p-2 rounded-xl border shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            <Cloud size={16} />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-black break-words" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'النسخ الاحتياطي السحابي للهاتف' : 'Cloud Phone Backup'}
            </h4>
            <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'استعد تقدمك وعملاتك وباقتك على هاتف جديد في 10 ثوانٍ.'
                : 'Restore your progress, coins & plan onto a new phone in 10 seconds.'}
            </p>
          </div>
        </div>
        <div
          className="flex rounded-xl p-1 border text-xs font-black shrink-0"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={() => {
              setBackupTab('backup');
              setBackupFeedback(null);
            }}
            className="min-h-[48px] px-3.5 py-1.5 rounded-lg cursor-pointer transition"
            style={
              backupTab === 'backup'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            {isArabic ? 'حفظ' : 'Backup'}
          </button>
          <button
            type="button"
            onClick={() => {
              setBackupTab('restore');
              setBackupFeedback(null);
            }}
            className="min-h-[48px] px-3.5 py-1.5 rounded-lg cursor-pointer transition"
            style={
              backupTab === 'restore'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            {isArabic ? 'استعادة' : 'Restore'}
          </button>
        </div>
      </div>

      {backupTab === 'backup' ? (
        isProUnlocked ? (
          <form onSubmit={handleCloudSync} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={backupPin}
                onChange={(e) => setBackupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={isArabic ? 'رمز PIN من 4 أرقام' : '4-digit PIN'}
                dir="ltr"
                className="min-h-[48px] px-3 py-2.5 rounded-xl border text-xs font-mono"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              />
              <button
                type="submit"
                disabled={backupBusy || backupPin.length !== 4}
                className="min-h-[48px] px-4 py-2.5 rounded-xl disabled:opacity-50 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <RefreshCw size={13} className={backupBusy ? 'animate-spin' : ''} />
                {isArabic ? 'حفظ النسخة السحابية' : 'Sync Cloud Backup'}
              </button>
            </div>
            {savedRecoveryCode && (
              <div
                className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
              >
                <span>
                  {isArabic ? 'كود الاستعادة:' : 'Recovery Code:'}{' '}
                  <strong className="font-mono" style={{ color: 'var(--accent)' }} dir="ltr">
                    {savedRecoveryCode}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(savedRecoveryCode);
                      setCopiedRecovery(true);
                      window.setTimeout(() => setCopiedRecovery(false), 1800);
                    } catch { }
                  }}
                  className="min-h-[48px] px-3.5 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  {copiedRecovery ? <Check size={14} /> : <Copy size={14} />}
                  {isArabic ? 'نسخ' : 'Copy'}
                </button>
              </div>
            )}
          </form>
        ) : (
          <div
            className="p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap text-xs"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <span style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'تقدمك محفوظ محلياً على جهازك — يمكنك التصدير والاستيراد مجاناً في أي وقت.'
                : 'Your progress is saved locally on your device — export or restore anytime for free.'}
            </span>
            {onOpenActivateCode && (
              <button
                type="button"
                onClick={onOpenActivateCode}
                className="min-h-[48px] px-4 py-2 rounded-xl font-black cursor-pointer"
                style={{ backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }}
              >
                {isArabic ? 'تفعيل كود' : 'Activate Code'}
              </button>
            )}
          </div>
        )
      ) : (
        <form onSubmit={handleCloudRestore} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            maxLength={16}
            value={recoveryCodeInput}
            onChange={(e) => setRecoveryCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder={isArabic ? 'كود الاستعادة (6 أحرف)' : '6-char Code'}
            dir="ltr"
            className="min-h-[48px] px-3 py-2.5 rounded-xl border text-xs font-mono"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={backupPin}
            onChange={(e) => setBackupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder={isArabic ? 'رمز PIN (4 أرقام)' : '4-digit PIN'}
            dir="ltr"
            className="min-h-[48px] px-3 py-2.5 rounded-xl border text-xs font-mono"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          />
          <button
            type="submit"
            disabled={backupBusy || recoveryCodeInput.length < 6 || backupPin.length !== 4}
            className="min-h-[48px] px-4 py-2.5 rounded-xl disabled:opacity-50 text-xs font-black cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {backupBusy
              ? isArabic ? 'جاري الاستعادة...' : 'Restoring...'
              : isArabic ? 'استعادة الهاتف' : 'Restore Phone'}
          </button>
        </form>
      )}

      {backupFeedback && (
        <p className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{backupFeedback}</p>
      )}
    </div>
  );

  const perfControlCard = (
    <div
      className="tb-card-surface p-4 rounded-3xl border space-y-3 text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Gauge size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />
          <div className="min-w-0">
            <h4 className="text-sm font-black break-words" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'الوضع الخفيف للأجهزة البسيطة' : 'Lite Mode for Low-End Devices'}
            </h4>
            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? `الأداء الحالي: ${resolvedPerf === 'lite' ? 'خفيف (سريع وسلس)' : 'كامل (تأثيرات بصرية)'}`
                : `Active engine: ${resolvedPerf === 'lite' ? 'Lite (Flat 60 FPS)' : 'Rich (Visual FX)'}`}
            </p>
          </div>
        </div>
        {onOpenShop && (
          <button
            type="button"
            onClick={onOpenShop}
            className="min-h-[48px] px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 border cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            <Palette size={15} />
            <span>{isArabic ? `ألوان التطبيق (🪙 ${economy.coins} عملة)` : `App Colors (🪙 ${economy.coins})`}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'auto', ar: 'تلقائي', en: 'Auto' },
            { id: 'lite', ar: 'خفيف ⚡', en: 'Lite ⚡' },
            { id: 'rich', ar: 'كامل ✨', en: 'Rich ✨' },
          ] as Array<{ id: PerfModeSetting; ar: string; en: string }>
        ).map((opt) => {
          const selected = perfSetting === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPerfMode(opt.id);
                onToast?.(
                  isArabic
                    ? `تم ضبط وضع الأداء: ${opt.ar}`
                    : `Performance mode set to: ${opt.en}`
                );
              }}
              className="min-h-[48px] px-2.5 py-2 rounded-xl text-xs font-black border cursor-pointer transition"
              style={
                selected
                  ? {
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-ink)',
                    borderColor: 'var(--accent)',
                  }
                  : {
                    backgroundColor: 'var(--bg)',
                    color: 'var(--ink)',
                    borderColor: 'var(--border)',
                  }
              }
            >
              {isArabic ? opt.ar : opt.en}
            </button>
          );
        })}
      </div>
    </div>
  );

  const guidePreferenceCard = (
    <div
      className="tb-card-surface p-4 rounded-3xl border space-y-3.5 text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Globe size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />
        <div className="min-w-0">
          <h4 className="text-sm font-black break-words" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'لغة الشرح ومسار التعلم' : 'Guidance Language & Track'}
          </h4>
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'اختار لغة الشرح اللي تريحك (مصري بسيط، فصحى، أو إنجليزي)'
              : 'Switch between Everyday Egyptian, Standard Arabic, or English'}
          </p>
        </div>
      </div>

      {/* 3-Mode Guidance Selector (uniform single-line buttons with inline SVG flags) */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'egyptian_ar', flagCode: 'ar', ar: 'مصري', en: 'Egyptian' },
            { id: 'standard_ar', flagCode: 'msa', ar: 'فصحى', en: 'Standard' },
            { id: 'english_guided', flagCode: 'en', ar: 'English', en: 'English' },
          ] as Array<{ id: GuideMode; flagCode: string; ar: string; en: string }>
        ).map((opt) => {
          const selected = guideMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setGuideMode(opt.id);
                onToast?.(
                  opt.id === 'english_guided'
                    ? 'Switched to English'
                    : opt.id === 'standard_ar'
                    ? 'تم التبديل إلى العربية الفصحى'
                    : 'تم التبديل إلى المصري'
                );
              }}
              className="h-12 px-2 rounded-xl text-xs font-black border cursor-pointer transition flex items-center justify-center gap-1.5 whitespace-nowrap"
              style={
                selected
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }
                  : {
                      backgroundColor: 'var(--bg)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border)',
                    }
              }
            >
              <LanguageFlag code={opt.flagCode} size={15} />
              <span>{isArabic ? opt.ar : opt.en}</span>
            </button>
          );
        })}
      </div>

      {/* Tailored UI Preset Selector (beginner_big / standard / pro_compact) */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? 'حجم وكثافة الشاشة:' : 'Screen Layout Preset:'}
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'beginner_big' as UiPreset, ar: 'كبير وواضح', en: 'Big & Clear' },
              { id: 'standard' as UiPreset, ar: 'متوازن', en: 'Standard' },
              { id: 'pro_compact' as UiPreset, ar: 'مضغوط سريع', en: 'Pro Compact' },
            ] as const
          ).map((presetOpt) => {
            const active = uiPreset === presetOpt.id;
            return (
              <button
                key={presetOpt.id}
                type="button"
                data-testid={`profile-preset-${presetOpt.id}`}
                onClick={() => {
                  setUiPreset(presetOpt.id);
                  setUiMode(presetOpt.id === 'pro_compact' ? 'pro' : 'standard');
                  onToast?.(isArabic ? `✅ تم تفعيل: ${presetOpt.ar}` : `✅ Preset: ${presetOpt.en}`);
                }}
                className="min-h-[48px] px-2 rounded-xl text-xs font-black border cursor-pointer transition whitespace-nowrap"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                    : { backgroundColor: 'var(--bg)', color: 'var(--ink)', borderColor: 'var(--border)' }
                }
              >
                {isArabic ? presetOpt.ar : presetOpt.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Track Learner Role Selector */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold block" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? 'مسارك الحالي:' : 'Your Track:'}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(['starter', 'school_igcse', 'uni_career', 'teacher'] as LearnerTrack[]).map((trackId) => {
            const meta = getLearnerTrackMeta(trackId);
            const selected = learnerTrack === trackId;
            const label = isArabic
              ? guideMode === 'standard_ar'
                ? meta.labelMsa
                : meta.labelEg
              : meta.labelEn;
            return (
              <button
                key={trackId}
                type="button"
                onClick={() => {
                  setLearnerTrack(trackId);
                  if (trackId === 'teacher' && onOpenTeacherMode) {
                    onOpenTeacherMode();
                    return;
                  }
                  onToast?.(
                    isArabic
                      ? `${meta.icon} تم اختيار مسار: ${label}`
                      : `${meta.icon} Track updated: ${meta.labelEn}`
                  );
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl text-xs font-black border cursor-pointer transition flex items-center justify-center gap-1.5"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        borderColor: 'var(--accent)',
                      }
                    : {
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        borderColor: 'var(--border)',
                      }
                }
              >
                <span>{meta.icon}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const extraHubCard = (
    <section
      data-testid="profile-extra-hub"
      className="tb-card-surface p-4 sm:p-5 rounded-3xl border space-y-3.5 text-start"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'التحديات والمسارات والأدوات' : 'Challenges, A–Z & Tools'}
          </h4>
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? 'كل الميزات الإضافية مرتبة في مكان واحد بدون زحام.' : 'All extra practice modes neatly tucked in one place.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'challenges' as const, ar: 'التحديات', en: 'Challenges', Icon: Gamepad2 },
            { id: 'az' as const, ar: 'مسار A–Z', en: 'A–Z Path', Icon: Compass },
            { id: 'tools' as const, ar: 'الأدوات', en: 'Tools', Icon: Wrench },
          ] as const
        ).map(({ id, ar, en, Icon }) => {
          const active = extraHubTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`profile-hub-tab-${id}`}
              onClick={() => setExtraHubTab(id)}
              className="min-h-[48px] px-2 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
              style={
                active
                  ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              <Icon size={14} className="shrink-0" />
              <span className="truncate">{isArabic ? ar : en}</span>
            </button>
          );
        })}
      </div>

      {extraHubTab === 'challenges' && (
        <div data-testid="profile-section-challenges" className="grid grid-cols-2 gap-2.5">
          {onOpenLightningBlitz && (
            <button
              type="button"
              onClick={onOpenLightningBlitz}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
            >
              <span className="text-base block">⚡</span>
              <span className="text-xs font-black block">{isArabic ? 'تحدي الـ 60 ثانية' : '60s Blitz'}</span>
            </button>
          )}
          {(onOpenPlacementTest || onOpenExam) && (
            <button
              type="button"
              onClick={() => (onOpenPlacementTest ? onOpenPlacementTest() : onOpenExam?.())}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🎯</span>
              <span className="text-xs font-black block">{isArabic ? 'تحديد المستوى' : 'Level Check'}</span>
            </button>
          )}
          {onOpenStory && (
            <button
              type="button"
              onClick={onOpenStory}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">✈️</span>
              <span className="text-xs font-black block">{isArabic ? 'القصة التفاعلية' : 'Interactive Story'}</span>
            </button>
          )}
          {onOpenLanguageGame && (
            <button
              type="button"
              onClick={onOpenLanguageGame}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🕹️</span>
              <span className="text-xs font-black block">{isArabic ? 'لعبة الجسر السريعة' : 'Bridge Speed Game'}</span>
            </button>
          )}
        </div>
      )}

      {extraHubTab === 'az' && (
        <div data-testid="profile-section-az" className="space-y-3">
          {onSelectCommsMission ? (
            <Suspense
              fallback={
                <div className="p-4 text-xs font-bold text-center" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'جاري تحميل مسار A–Z...' : 'Loading A–Z Path...'}
                </div>
              }
            >
              <CommsTimelineView
                isArabic={isArabic}
                progression={state}
                onStartMission={onSelectCommsMission}
                onOpenShop={() => onOpenShop?.()}
                onBackToProfile={() => setExtraHubTab('challenges')}
                onSwitchToClassicPath={onNavigateToPath}
                onOpenStory={onOpenStory}
                onToast={onToast}
              />
            </Suspense>
          ) : (
            <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'افتح مهام A–Z من المسار.' : 'A–Z missions are ready.'}
            </p>
          )}
        </div>
      )}

      {extraHubTab === 'tools' && (
        <div data-testid="profile-section-tools" className="grid grid-cols-2 gap-2.5">
          {onOpenWordBank && (
            <button
              type="button"
              onClick={onOpenWordBank}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🔖</span>
              <span className="text-xs font-black block">{isArabic ? 'بنك الكلمات' : 'Word Bank'}</span>
            </button>
          )}
          {onOpenDictionary && (
            <button
              type="button"
              onClick={onOpenDictionary}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">📖</span>
              <span className="text-xs font-black block">{isArabic ? 'القاموس الناطق' : 'Dictionary'}</span>
            </button>
          )}
          {onOpenLiveTranslator && (
            <button
              type="button"
              onClick={onOpenLiveTranslator}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🎙️</span>
              <span className="text-xs font-black block">{isArabic ? 'المترجم الفوري' : 'Live Translator'}</span>
            </button>
          )}
          {onOpenTravelSprint && (
            <button
              type="button"
              onClick={onOpenTravelSprint}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🧳</span>
              <span className="text-xs font-black block">{isArabic ? 'تحدي السفر' : 'Travel Sprint'}</span>
            </button>
          )}
          {onOpenVoice && (
            <button
              type="button"
              onClick={onOpenVoice}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🗣️</span>
              <span className="text-xs font-black block">{isArabic ? 'تدريب النطق' : 'Voice Practice'}</span>
            </button>
          )}
          {onOpenFlashcards && (
            <button
              type="button"
              onClick={onOpenFlashcards}
              className="min-h-[56px] p-3 rounded-2xl border text-start cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <span className="text-base block">🃏</span>
              <span className="text-xs font-black block">{isArabic ? 'البطاقات الذكية' : 'Flashcards'}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );

  if (uiMode === 'simple') {
    return (
      <div className="flex flex-col gap-4 max-w-md mx-auto w-full pb-12 overflow-x-clip" dir={isArabic ? 'rtl' : 'ltr'}>
        <section
          className="rounded-3xl p-5 border text-start space-y-4"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-[22px] font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'ملفي وإنجازاتي' : 'My Progress'}
            </h3>
            {onOpenPreferences && (
              <button
                type="button"
                onClick={onOpenPreferences}
                className="h-11 px-4 rounded-full border text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <Settings size={16} />
                <span>{isArabic ? 'الإعدادات' : 'Settings'}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl border text-center" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
              <span className="text-2xl font-bold block tabular-nums" style={{ color: 'var(--gold)' }}>{state?.streak || 0}</span>
              <span className="text-sm font-medium block mt-0.5" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'السلسلة' : 'Streak'}</span>
            </div>
            <div className="p-3.5 rounded-2xl border text-center" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
              <span className="text-2xl font-bold block tabular-nums" style={{ color: 'var(--gold)' }}>{economy.coins}</span>
              <span className="text-sm font-medium block mt-0.5" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'العملات' : 'Coins'}</span>
            </div>
            <div className="p-3.5 rounded-2xl border text-center" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
              <span className="text-2xl font-bold block tabular-nums" style={{ color: 'var(--accent)' }}>{state?.completedLessonIds?.length || 0}</span>
              <span className="text-sm font-medium block mt-0.5" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'الدروس' : 'Lessons'}</span>
            </div>
          </div>
        </section>

        {guidePreferenceCard}

        {extraHubCard}

        {/* Consolidated Backup & Sync Card */}
        <section
          className="rounded-3xl p-5 border space-y-4 text-start"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h4 className="text-[20px] font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
            {isArabic ? 'النسخ الاحتياطي والخصوصية' : 'Backup & Privacy'}
          </h4>
          <div className="flex flex-col gap-3">
            {onExportData && (
              <button
                type="button"
                onClick={onExportData}
                className="w-full min-h-[56px] px-5 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Download size={18} /> {isArabic ? 'حفظ نسخة من تقدمك' : 'Export Progress'}
              </button>
            )}
            {onOpenPrivacyPolicy && (
              <button
                type="button"
                onClick={onOpenPrivacyPolicy}
                className="w-full min-h-[56px] px-5 rounded-full border text-[18px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Shield size={18} /> {isArabic ? 'عن التطبيق والخصوصية' : 'About & Privacy'}
              </button>
            )}
          </div>
          {diagnosticConfirmBox}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-md md:max-w-2xl lg:max-w-3xl mx-auto pb-32 sm:pb-36 overflow-x-clip" dir={isArabic ? 'rtl' : 'ltr'}>
      <div
        className="tb-card-surface p-5 rounded-3xl border space-y-4 shadow-xl text-start"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0"
              style={{
                border: `3px solid ${activeFrame.ringColor}`,
                backgroundColor: activeFrame.accentBg,
              }}
              aria-label={isArabic ? activeFrame.nameAr : activeFrame.nameEn}
            >
              {activeFrame.badge}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black break-words" style={{ color: 'var(--ink)' }}>{isArabic ? 'الملف الشخصي والإعدادات' : 'Profile & Settings'}</h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'بياناتك على موبايلك بس — مفيش أي تجسس' : '100% local-first data & privacy'}</p>
              <div
                data-testid="profile-equipped-title-badge"
                className="flex flex-wrap items-center gap-1.5 mt-1.5"
              >
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-black"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--border)',
                    color: 'var(--gold)',
                  }}
                >
                  <span>{equippedTitleDef.badge}</span>
                  <span>{isArabic ? equippedTitleDef.nameAr : equippedTitleDef.nameEn}</span>
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span>{activeBadge.icon}</span>
                  <span>{isArabic ? activeBadge.nameAr : activeBadge.nameEn}</span>
                </span>
              </div>
            </div>
          </div>
          {onOpenPreferences && (
            <button
              type="button"
              onClick={onOpenPreferences}
              className="px-3.5 py-2 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Settings size={14} />
              <span>{isArabic ? 'الإعدادات' : 'Preferences'}</span>
            </button>
          )}
        </div>

        {/* 100% Free Forever Status Strip (Zero Paywalls) */}
        <div
          className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 flex-wrap"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="p-2 rounded-xl border shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }}
            >
              <Crown size={16} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-black block" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'جسر التفكير · مجاني 100% للأبد' : 'Thinking Bridge · 100% Free Forever'}
              </span>
              <p className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'كل الدروس، الألعاب، وبنك الكلمات مفتوحة بالكامل بدون اشتراكات أو إعلانات.'
                  : 'All lessons, arcade modes, and Word Bank unlocked with zero ads or paywalls.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="profile-achievement-share-btn"
              onClick={async () => {
                const stats = getUnifiedXpStats(state);
                const outcome = await shareAchievementCard({
                  kind: 'level-up',
                  titleAr: 'بطاقة إنجازي في جسر التفكير',
                  titleEn: 'Thinking Bridge Milestone',
                  headline: isArabic
                    ? `المستوى ${stats.levelNumber} · ${stats.rankTitleAr}`
                    : `Level ${stats.levelNumber} · ${stats.rankTitleEn}`,
                  subtitle: isArabic
                    ? `${equippedTitleDef.badge} ${equippedTitleDef.nameAr} · ${stats.totalXp} XP · سلسلة ${state.streak} يوم`
                    : `${equippedTitleDef.badge} ${equippedTitleDef.nameEn} · ${stats.totalXp} XP · ${state.streak}-day streak`,
                  badgeText: `${activeBadge.icon} ${isArabic ? activeBadge.nameAr : activeBadge.nameEn}`,
                  isArabic,
                });
                if (outcome === 'downloaded') {
                  onToast?.(
                    isArabic
                      ? '🖼️ تم حفظ بطاقة الإنجاز كصورة — جاهزة للمشاركة!'
                      : '🖼️ Milestone card saved as PNG — ready to share!'
                  );
                }
              }}
              aria-label={isArabic ? 'مشاركة بطاقة إنجازي كصورة' : 'Share achievement card as image'}
              className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Share2 size={15} />
              <span>{isArabic ? 'بطاقة إنجازي' : 'Share Card'}</span>
            </button>
            <button
              type="button"
              data-testid="profile-family-share-btn"
              onClick={async () => {
                const outcome = await triggerFamilyShare(
                  buildLanguageFamilySharePayload({
                    streakDays: state.streak,
                    isArabic,
                  })
                );
                if (outcome === 'copied') {
                  onToast?.(
                    isArabic
                      ? '✅ تم نسخ رابط التطبيق — ابعته للعائلة على واتساب!'
                      : '✅ Link copied — ready to share with family!'
                  );
                }
              }}
              className="min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <Share2 size={15} />
              <span>{isArabic ? 'شارك التطبيق مع العائلة' : 'Share with Family'}</span>
            </button>
          </div>
        </div>

        {/* Direct Android APK Download Card */}
        {!Capacitor.isNativePlatform() && (
          <div
            data-testid="profile-apk-download-card"
            className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 flex-wrap"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="p-2 rounded-xl border shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  borderColor: 'var(--accent)',
                }}
              >
                <Smartphone size={16} />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black block" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'تحميل تطبيق الموبايل للأندرويد' : 'Download Android App'}
                </span>
                <p className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                    {ANDROID_APK_RELEASE.version} · {ANDROID_APK_RELEASE.sizeMb}
                  </span>{' '}
                  · {isArabic ? 'مباشر ومجاني ١٠٠٪ بدون إنترنت' : 'Direct & 100% offline'}
                </p>
              </div>
            </div>
            <a
              data-testid="profile-apk-download-btn"
              href={ANDROID_APK_RELEASE.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 tb-btn-3d tb-btn-emerald"
            >
              <Download size={15} />
              <span>{isArabic ? 'تحميل التطبيق' : 'Download App'}</span>
            </a>
          </div>
        )}
      </div>

      {guidePreferenceCard}

      {extraHubCard}

      {/* Collapsed Advanced / Academic Report Drawer */}
      <details className="tb-card-elevated rounded-3xl border text-start overflow-hidden">
        <summary className="min-h-[54px] px-5 py-3.5 text-xs sm:text-sm font-black cursor-pointer select-none flex items-center justify-between" style={{ color: 'var(--ink-muted)' }}>
          <span>⚙️ {isArabic ? 'إعدادات متقدمة وتقارير المعلمين' : 'Advanced & Academic Reports'}</span>
        </summary>
        <div className="px-5 pb-5 pt-2 space-y-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
            🎓 {isArabic ? 'تقرير الإنجاز والمنهج' : 'Academic Report & Syllabus'}
          </h4>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'استخرج بطاقة إنجاز للطباعة أو المشاركة، أو تصفّح تفاصيل المنهج.'
              : 'Print/share a comprehensive Student Progress Report or inspect the full Academic Syllabus.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="open-student-report-btn"
              onClick={() => setReportOpen(true)}
              className="min-h-[48px] px-4 rounded-2xl font-black text-xs cursor-pointer tb-btn-3d tb-btn-emerald"
            >
              📄 {isArabic ? 'بطاقة وتقرير إنجاز الطالب' : 'Student Progress Report'}
            </button>
            <button
              type="button"
              data-testid="open-academic-syllabus-btn"
              onClick={() => setSyllabusOpen(true)}
              className="min-h-[48px] px-4 rounded-2xl border font-black text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              🏛️ {isArabic ? 'تفاصيل المنهج' : 'Academic Syllabus'}
            </button>
          </div>
        </div>
      </details>

      {perfControlCard}

      <AcademicSyllabusModal
        isOpen={syllabusOpen}
        isArabic={isArabic}
        onClose={() => setSyllabusOpen(false)}
      />
      <StudentProgressReportModal
        isOpen={reportOpen}
        isArabic={isArabic}
        progression={state}
        learnerName={profile?.name}
        onClose={() => setReportOpen(false)}
        onToast={onToast}
      />

      <TrophyCabinet
        state={state}
        playerName={profile?.name || state.anonymousAlias || (isArabic ? 'بطل جسر التفكير' : 'Learner')}
        hasCustomName={Boolean(profile?.name && profile.name.trim().length > 0)}
        isPro={entitlement ? hasProAccess(entitlement) : false}
        isArabic={isArabic}
        onOpenActivateCode={onOpenActivateCode}
        onToast={onToast}
      />

      <BrainActivityMatrixCard isArabic={isArabic} />

      {cloudBackupCard}

      <div
        className="tb-card-surface p-5 rounded-3xl border space-y-3 shadow-xl text-start"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        <h4 className="text-sm font-black" style={{ color: 'var(--ink)' }}>{isArabic ? 'إدارة البيانات والخصوصية' : 'Data & Privacy'}</h4>
        <div className="flex flex-wrap gap-2.5">
          {onExportData && (
            <button
              type="button"
              onClick={onExportData}
              className="px-4 py-2.5 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <Download size={14} />
              <span>{isArabic ? 'حفظ نسخة من تقدمك' : 'Export Progress'}</span>
            </button>
          )}

          <label
            className="px-4 py-2.5 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <Upload size={14} />
            <span>{isArabic ? 'استعادة نسخة محفوظة' : 'Import Backup File'}</span>
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                  try {
                    const json = event.target?.result as string;
                    const parsed = JSON.parse(json);
                    if (parsed) {
                      localStorage.setItem('tb.progressionState', JSON.stringify(parsed));
                      onToast?.(isArabic ? '✅ تم استعادة التقدم بنجاح! جاري التحديث...' : 'Progress restored successfully!');
                      window.location.reload();
                    }
                  } catch {
                    onToast?.(isArabic ? '❌ ملف التصدير غير صالح' : 'Invalid backup file');
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>

          <button
            type="button"
            onClick={async () => {
              try {
                const { exportToAnki } = await import('../../utils/ankiExport');
                await exportToAnki(state);
                onToast?.(isArabic ? '✅ تم تصدير بطاقات Anki (10,000 كلمة)' : 'Anki deck exported successfully!');
              } catch (err) {
                console.warn('Anki export error', err);
                onToast?.(isArabic ? '❌ تعذر تصدير بطاقات Anki حالياً' : 'Failed to export Anki deck');
              }
            }}
            className="px-4 py-2.5 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <Download size={14} style={{ color: 'var(--gold)' }} />
            <span>{isArabic ? 'تصدير بطاقات Anki (10k)' : 'Export Anki Deck'}</span>
          </button>

          {onOpenPrivacyPolicy && (
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="px-4 py-2.5 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <Shield size={14} />
              <span>{isArabic ? 'سياسة الخصوصية' : 'Privacy Policy'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDiagConfirmOpen((prev) => !prev)}
            className="px-4 py-2.5 min-h-[48px] rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <Bug size={14} />
            <span>{isArabic ? 'إرسال سجل الأعطال للمطور' : 'Send Diagnostic Log to Dev'}</span>
          </button>
          {onDeleteData && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(isArabic ? 'هل تريد مسح تقدم التعلم محلياً؟ (سيتم الاحتفاظ بأي كود Pro أو أكاديمية مفعّل على جهازك).' : 'Clear local learning progress? (Any activated Pro/Academy license on this device will be preserved).')) {
                  onDeleteData();
                }
              }}
              className="px-4 py-2.5 min-h-[48px] rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-500 border border-red-500/40 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Trash2 size={14} />
              <span>{isArabic ? 'مسح تقدم التعلم محلياً' : 'Clear Learning Data'}</span>
            </button>
          )}
        </div>
        {diagnosticConfirmBox}
      </div>
    </div>
  );
}
