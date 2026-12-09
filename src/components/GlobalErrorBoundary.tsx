// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, RefreshCw, Send, Trophy, X } from 'lucide-react';
import {
  buildDiagnosticPayload,
  dismissErrorPrompt,
  ERROR_LOG_UPDATED_EVENT,
  hasUndismissedErrors,
  loadErrorLog,
  recordLocalError,
  SanitizedErrorEntry,
  sendApprovedErrorReport,
} from '../utils/errorLogger';
import {
  loadSavedHunterName,
  recordLocalBugHunter,
  sanitizeHunterName,
  saveHunterName,
} from '../utils/autoBugDetector';
import { awardBugReportRewardCoins } from '../features/gamification/economy';
import { attemptChunkReload, isChunkLoadError } from '../utils/lazyWithRetry';

interface ErrorConsentPanelProps {
  entries: SanitizedErrorEntry[];
  isArabic?: boolean;
  onDismiss: () => void;
  onSent?: () => void;
  compact?: boolean;
}

function ErrorConsentPanel({
  entries,
  isArabic = true,
  onDismiss,
  onSent,
  compact = false,
}: ErrorConsentPanelProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [sentOk, setSentOk] = useState(false);
  const [optInLeaderboard, setOptInLeaderboard] = useState<boolean>(true);
  const [hunterName, setHunterName] = useState<string>(() => loadSavedHunterName());

  const previewJson = showPreview
    ? JSON.stringify(
        {
          ...buildDiagnosticPayload(entries),
          ...(optInLeaderboard && sanitizeHunterName(hunterName).length >= 2
            ? { optInLeaderboard: true, hunterName: sanitizeHunterName(hunterName) }
            : {}),
        },
        null,
        2
      )
    : '';

  const handleApproveAndSend = async () => {
    const cleanName = sanitizeHunterName(hunterName);
    const wantsLeaderboard = optInLeaderboard && cleanName.length >= 2;

    setSending(true);
    setStatusMsg(null);
    const result = await sendApprovedErrorReport({
      entries,
      optInLeaderboard: wantsLeaderboard,
      hunterName: wantsLeaderboard ? cleanName : undefined,
    });
    setSending(false);

    if (result.ok) {
      setSentOk(true);
      const rewardRes = awardBugReportRewardCoins();
      const summary = entries[entries.length - 1]?.message || 'System failure report';
      if (wantsLeaderboard) {
        saveHunterName(cleanName);
        recordLocalBugHunter(cleanName, summary);
      }

      setStatusMsg(
        wantsLeaderboard
          ? isArabic
            ? `✅ تم إرسال التقرير! +${rewardRes.coinsEarned} 🪙 — وتم تسجيل "${cleanName}" في لوحة صائدي الأخطاء 🏆`
            : `✅ Report sent! +${rewardRes.coinsEarned} 🪙 — "${cleanName}" added to the Bug Hunters Board 🏆`
          : isArabic
            ? `✅ تم إرسال التقرير! +${rewardRes.coinsEarned} 🪙 مكافأة شكر. شكراً لمساعدتك!`
            : `✅ Report sent! +${rewardRes.coinsEarned} 🪙 thank-you reward. Thanks for helping!`
      );
      onSent?.();
    } else if (result.error === 'RATE_LIMITED') {
      setStatusMsg(
        isArabic
          ? '⏳ تم الوصول للحد الأقصى للتقارير مؤقتاً. حاول بعد 15 دقيقة.'
          : '⏳ Report limit reached. Please try again in 15 minutes.'
      );
    } else {
      setStatusMsg(
        isArabic
          ? '⚠️ تعذر الإرسال حالياً (تأكد من الاتصال بالإنترنت). تم الاحتفاظ بالسجل محلياً.'
          : '⚠️ Unable to send right now (check connection). Log remains saved locally.'
      );
    }
  };

  return (
    <div
      data-testid="error-consent-panel"
      className={`rounded-2xl border text-start space-y-3 ${
        compact
          ? 'p-3.5 bg-[#0D141C]/95 border-amber-500/40 shadow-2xl'
          : 'p-4 bg-stone-950/90 border-amber-500/35'
      }`}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="p-1.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 mt-0.5">
            <AlertTriangle size={16} />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-black text-white leading-relaxed">
              {isArabic
                ? 'تم رصد عطل تلقائياً — هل توافق على إرساله للسيرفر لإصلاحه؟'
                : 'Auto-detected a system glitch — send diagnostic report to fix it?'}
            </p>
            <p className="text-[10px] text-stone-300">
              {isArabic
                ? `خالٍ من أي بيانات شخصية (${entries.length} سجل محلي) · مكافأة +50 🪙`
                : `Zero personal data (${entries.length} local log${entries.length === 1 ? '' : 's'}) · +50 🪙 reward`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={isArabic ? 'إغلاق' : 'Dismiss'}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-300 hover:text-white hover:bg-stone-800 cursor-pointer shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {/* Optional Bug Hunters Leaderboard Reward */}
      {!sentOk && (
        <div className="rounded-xl p-2.5 bg-amber-500/10 border border-amber-400/30 space-y-2">
          <label className="flex items-center gap-2 text-[11px] font-bold text-amber-200 cursor-pointer select-none">
            <input
              type="checkbox"
              data-testid="bug-hunter-opt-in"
              checked={optInLeaderboard}
              onChange={(e) => setOptInLeaderboard(e.target.checked)}
              className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
            />
            <Trophy size={13} className="text-amber-300 shrink-0" />
            <span>
              {isArabic
                ? 'أضف اسمي إلى لوحة شرف صائدي الأخطاء (اختياري)'
                : 'Add my name to the Bug Hunters Leaderboard (Optional)'}
            </span>
          </label>

          {optInLeaderboard && (
            <input
              type="text"
              data-testid="bug-hunter-name-input"
              maxLength={32}
              value={hunterName}
              onChange={(e) => setHunterName(e.target.value)}
              placeholder={
                isArabic
                  ? 'اكتب اسمك كما تحب أن يظهر (أو اتركه فارغاً للإرسال كمجهول)'
                  : 'Your display name (leave blank to send anonymously)'
              }
              className="w-full px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-500/35 text-xs font-bold text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
            />
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowPreview((prev) => !prev)}
        className="min-h-[40px] text-xs font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1.5 cursor-pointer"
      >
        {showPreview ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        <span>
          {showPreview
            ? isArabic
              ? 'إخفاء تفاصيل التقرير'
              : 'Hide Report Preview'
            : isArabic
              ? 'معاينة تفاصيل التقرير قبل الإرسال'
              : 'Preview Report Before Sending'}
        </span>
      </button>

      {showPreview && (
        <pre
          dir="ltr"
          className="max-h-44 overflow-auto rounded-xl bg-black/80 border border-stone-800 p-2.5 text-[10px] font-mono text-emerald-300 whitespace-pre-wrap break-words"
        >
          {previewJson}
        </pre>
      )}

      {statusMsg && (
        <p className={`text-[11px] font-bold ${sentOk ? 'text-emerald-300' : 'text-amber-300'}`}>
          {statusMsg}
        </p>
      )}

      {!sentOk && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="bug-report-send-btn"
            disabled={sending}
            onClick={handleApproveAndSend}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-stone-950 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
          >
            <Send size={13} />
            <span>
              {sending
                ? isArabic ? 'جاري الإرسال...' : 'Sending...'
                : isArabic ? 'موافق وإرسال التقرير' : 'Approve & Send'}
            </span>
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={onDismiss}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer transition"
          >
            {isArabic ? 'تجاهل' : 'Dismiss'}
          </button>
        </div>
      )}
    </div>
  );
}

export function ErrorReportPrompt({ isArabic = true }: { isArabic?: boolean }) {
  const [entries, setEntries] = useState<SanitizedErrorEntry[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = loadErrorLog();
      setEntries(list);
      setVisible(hasUndismissedErrors());
    };
    sync();
    window.addEventListener(ERROR_LOG_UPDATED_EVENT, sync);
    return () => window.removeEventListener(ERROR_LOG_UPDATED_EVENT, sync);
  }, []);

  if (!visible || entries.length === 0) return null;

  const latestId = entries[entries.length - 1]?.id || '';

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={isArabic ? 'تقرير خطأ تقني' : 'Technical Error Report'}
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-auto sm:end-4 sm:w-[400px] z-[250]"
    >
      <ErrorConsentPanel
        entries={entries}
        isArabic={isArabic}
        compact
        onDismiss={() => {
          dismissErrorPrompt(latestId);
          setVisible(false);
        }}
        onSent={() => {
          window.setTimeout(() => setVisible(false), 2400);
        }}
      />
    </div>
  );
}

interface GlobalErrorBoundaryProps {
  children: React.ReactNode;
  isArabic?: boolean;
}

interface GlobalErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  dismissedReport: boolean;
}

export class GlobalErrorBoundary extends React.Component<
  GlobalErrorBoundaryProps,
  GlobalErrorBoundaryState
> {
  constructor(props: GlobalErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: undefined,
      dismissedReport: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<GlobalErrorBoundaryState> {
    return { hasError: true, error, dismissedReport: false };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    if (isChunkLoadError(error) && attemptChunkReload()) {
      return;
    }
    recordLocalError({
      source: 'react',
      message: error?.message || 'React render error',
      stack: error?.stack || info?.componentStack || '',
    });
  }

  private handleReload = () => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false });
    }
  };

  private handleRecover = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (isChunkLoadError(this.state.error)) {
      return (
        <main
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[var(--bg,#0A0E13)] text-[var(--ink,#EEF2F5)] flex items-center justify-center p-4 pt-safe pb-safe font-arabic"
          dir="rtl"
          lang="ar"
          role="alert"
          aria-live="assertive"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[var(--surface,#111827)] border border-[var(--border,#1E293B)] p-6 shadow-2xl space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center">
              <RefreshCw size={26} />
            </div>
            <p className="text-base font-black leading-relaxed text-[var(--ink,#F8FAFC)]">
              تم تحديث التطبيق أو لا يوجد اتصال — اضغط لإعادة التحميل
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <RefreshCw size={16} />
              <span>تحديث الصفحة</span>
            </button>
          </div>
        </main>
      );
    }

    const isArabic = this.props.isArabic ?? true;
    const entries = loadErrorLog();

    return (
      <main
        className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#0A0E13] text-[#EEF2F5] flex items-center justify-center p-4 pt-safe pb-safe"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <div className="w-full max-w-md rounded-3xl bg-stone-900 border border-stone-800 p-6 shadow-2xl space-y-5 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-300 flex items-center justify-center">
            <AlertTriangle size={28} />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-black text-white">
              {isArabic ? 'حصلت مشكلة بسيطة — دوس هنا نكمّل' : 'Quick Recovery — Tap to Continue'}
            </h1>
            <p className="text-xs text-stone-300 leading-relaxed">
              {isArabic
                ? 'تقدمك وبياناتك محفوظة بأمان على جهازك. دوس تحت ونرجع نكمل فوراً.'
                : 'Your progress is safely saved on this device. Tap below to continue right away.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-stone-950 text-xs font-black flex items-center gap-2 cursor-pointer transition"
            >
              <RefreshCw size={15} />
              <span>{isArabic ? 'إعادة التحميل الآن' : 'Reload App'}</span>
            </button>
            <button
              type="button"
              onClick={this.handleRecover}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer transition"
            >
              {isArabic ? 'محاولة المتابعة' : 'Try Again'}
            </button>
          </div>

          {!this.state.dismissedReport && entries.length > 0 && (
            <ErrorConsentPanel
              entries={entries}
              isArabic={isArabic}
              onDismiss={() => {
                const latestId = entries[entries.length - 1]?.id || '';
                dismissErrorPrompt(latestId);
                this.setState({ dismissedReport: true });
              }}
            />
          )}
        </div>
      </main>
    );
  }
}
