// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, RefreshCw, Settings, Volume2, X, AlertCircle } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import {
  downloadAndVerifyServerVoice,
  playVerifiedAudioUrl,
  subscribeVoiceDownloadPrompt,
  type VoiceDownloadProgress,
  type VoiceDownloadRequest,
} from '../utils/voicePackDownloader';
import { openNativeTtsInstaller } from '../utils/offlineTts';

const LANG_LABEL_AR: Record<string, string> = {
  en: 'الإنجليزي',
  ar: 'العربي',
  de: 'الألماني',
  fr: 'الفرنسي',
  es: 'الإسباني',
  it: 'الإيطالي',
  tr: 'التركي',
  ja: 'الياباني',
};

const LANG_LABEL_EN: Record<string, string> = {
  en: 'English',
  ar: 'Arabic',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  tr: 'Turkish',
  ja: 'Japanese',
};

type PromptStatus = 'idle' | 'downloading' | 'ready' | 'error';

export const VoiceDownloadPrompt: React.FC = () => {
  const [request, setRequest] = useState<VoiceDownloadRequest | null>(null);
  const [status, setStatus] = useState<PromptStatus>('idle');
  const [progress, setProgress] = useState<VoiceDownloadProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return subscribeVoiceDownloadPrompt((incoming) => {
      abortRef.current?.abort();
      abortRef.current = null;
      setRequest(incoming);
      setStatus('idle');
      setProgress(null);
      setErrorMsg(null);
    });
  }, []);

  if (!request) return null;

  const isArabic = request.isArabic !== false;
  const baseLang = (request.lang || 'en-US').toLowerCase().split(/[-_]/)[0];
  const langNameAr = LANG_LABEL_AR[baseLang] || request.lang;
  const langNameEn = LANG_LABEL_EN[baseLang] || request.lang;
  const isAndroidNative = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

  const handleClose = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRequest(null);
    setStatus('idle');
    setProgress(null);
    setErrorMsg(null);
  };

  const handleDownloadFromServer = async () => {
    if (!request) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('downloading');
    setErrorMsg(null);
    setProgress({ loadedBytes: 0, totalBytes: null, percent: 5, stage: 'downloading' });

    try {
      const result = await downloadAndVerifyServerVoice(request.text, request.lang, {
        signal: controller.signal,
        onProgress: (p) => setProgress(p),
      });

      if (controller.signal.aborted) return;
      setStatus('ready');

      // Immediately play the verified downloaded voice at the requested speed (1.0x or 0.75x).
      const played = await playVerifiedAudioUrl(result.url, {
        rate: request.rate,
        revokeOnEnd: result.revokeOnEnd,
        onStart: request.onStart,
        onEnd: request.onEnd,
      });

      if (!played) {
        throw new Error(
          isArabic
            ? 'تم تحميل الصوت لكن تعذر تشغيله — جرّب مرة تانية.'
            : 'Voice downloaded, but playback failed — please retry.'
        );
      }

      window.setTimeout(() => {
        setRequest(null);
        setStatus('idle');
        setProgress(null);
      }, 900);
    } catch (err) {
      if (controller.signal.aborted) return;
      const detail = err instanceof Error ? err.message : '';
      const friendlyAr =
        typeof navigator !== 'undefined' && navigator.onLine === false
          ? 'مفيش إنترنت حالياً — اتصل بالنت مرة واحدة لتحميل الصوت من خادم التطبيق.'
          : `تعذر تحميل الصوت من الخادم الآن. تأكد من الاتصال بالإنترنت وحاول مرة تانية.${detail ? ` (${detail})` : ''}`;
      const friendlyEn =
        typeof navigator !== 'undefined' && navigator.onLine === false
          ? 'You are offline — connect once to download the voice from our server.'
          : `Could not download the voice from our server. Check your connection and retry.${detail ? ` (${detail})` : ''}`;
      setStatus('error');
      setErrorMsg(isArabic ? friendlyAr : friendlyEn);
      request.onError?.('download-failed');
    }
  };

  const handleOpenAndroidTts = async () => {
    await openNativeTtsInstaller();
  };

  const stageLabel = (() => {
    if (!progress) return '';
    if (progress.stage === 'verifying') {
      return isArabic ? 'جاري التحقق من سلامة ملف الصوت...' : 'Verifying audio integrity...';
    }
    if (progress.stage === 'saving') {
      return isArabic ? 'جاري حفظ الصوت للتشغيل أوفلاين...' : 'Saving voice for offline playback...';
    }
    if (progress.stage === 'ready') {
      return isArabic ? 'تم التحميل والتفعيل! جاري التشغيل...' : 'Downloaded & verified! Playing now...';
    }
    const kb = Math.max(1, Math.round(progress.loadedBytes / 1024));
    const totalKb = progress.totalBytes ? Math.max(1, Math.round(progress.totalBytes / 1024)) : null;
    return isArabic
      ? `جاري تحميل الصوت من خادم التطبيق... ${progress.percent}% (${kb}${totalKb ? ` / ${totalKb}` : ''} KB)`
      : `Downloading voice from server... ${progress.percent}% (${kb}${totalKb ? ` / ${totalKb}` : ''} KB)`;
  })();

  return (
    <div
      className="fixed inset-0 z-[140] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tb-voice-download-title"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-md rounded-3xl bg-[#0F172A] border border-slate-700/80 shadow-2xl p-5 text-slate-100 space-y-4 max-w-[calc(100vw-2rem)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 id="tb-voice-download-title" className="text-base font-bold text-white leading-snug break-words">
                {isArabic
                  ? `تحميل صوت ${langNameAr} (${request.lang})`
                  : `Download ${langNameEn} Voice (${request.lang})`}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {isArabic
                  ? 'الصوت غير متوفر على جهازك حالياً. حمّله مباشرة من خادم التطبيق للتشغيل الواضح أوفلاين.'
                  : 'This voice is missing locally on your device. Download it directly from our server for clear offline playback.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] -m-2 flex items-center justify-center rounded-2xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {status === 'downloading' && progress && (
          <div className="space-y-2 rounded-2xl bg-slate-900/90 border border-slate-700/60 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-300 gap-2">
              <span className="break-words">{stageLabel}</span>
              <span className="tabular-nums shrink-0">{progress.percent}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${Math.min(100, Math.max(5, progress.percent))}%` }}
              />
            </div>
          </div>
        )}

        {status === 'ready' && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 p-3.5 text-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              {isArabic
                ? 'تم التحميل والتحقق بنجاح! جاري تشغيل النطق الآن...'
                : 'Downloaded and verified! Playing audio now...'}
            </span>
          </div>
        )}

        {status === 'error' && errorMsg && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-rose-950/70 border border-rose-500/40 p-3.5 text-rose-200 text-xs leading-relaxed">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span className="break-words">{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            disabled={status === 'downloading' || status === 'ready'}
            onClick={() => void handleDownloadFromServer()}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {status === 'error' ? (
              <>
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>{isArabic ? 'إعادة المحاولة من الخادم' : 'Retry Server Download'}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {status === 'downloading'
                    ? isArabic
                      ? 'جاري التحميل...'
                      : 'Downloading...'
                    : isArabic
                      ? 'تحميل الصوت من خادم التطبيق'
                      : 'Download Voice from Server'}
                </span>
              </>
            )}
          </button>

          {isAndroidNative && (
            <button
              type="button"
              onClick={() => void handleOpenAndroidTts()}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/60 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>
                {isArabic
                  ? 'أو تثبيت صوت النظام في أندرويد (Google TTS)'
                  : 'Or install Android System Voice (Google TTS)'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
