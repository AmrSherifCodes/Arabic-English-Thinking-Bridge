// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState, type CSSProperties } from 'react';
import { Capacitor } from '@capacitor/core';
import { IS_PLAY_STORE_BUILD } from '../utils/distribution';
import { isChildProfile } from '../utils/ageProfile';
import {
  BookOpen,
  Check,
  Download,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Languages,
  Minus,
  Moon,
  PenLine,
  Plus,
  ScrollText,
  Settings,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import { MODULE_IDS, MODULE_META, type ModuleId } from './modules';
import { useThemeStore } from '../features/gamification/themeStore';
import { usePwaInstall } from '../hooks/usePWAInstall';
import { haptics } from '../utils/haptics';

const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  languages: Languages,
  quran: BookOpen,
  hadith: ScrollText,
  nahw: PenLine,
  literacy: GraduationCap,
  science: FlaskConical,
};

const ACCENT = '#10B981';

function renderModuleLabel(id: ModuleId, isArabic: boolean) {
  if (id === 'literacy' && isArabic) {
    return (
      <>
        محو الأمية و<span className="whitespace-nowrap">كي جي</span>
      </>
    );
  }
  return isArabic ? MODULE_META[id].ar : MODULE_META[id].en;
}

function HomeHeroBlock({
  isArabic,
  onStartLanguages,
  onOpenQuran,
}: {
  isArabic: boolean;
  onStartLanguages: () => void;
  onOpenQuran?: () => void;
}) {
  return (
    <section
      data-testid="home-hero-block"
      className="w-full rounded-3xl border p-4 sm:p-5 text-center space-y-2.5 shadow-sm"
      style={{
        background:
          'linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(245, 158, 11, 0.10) 100%)',
        borderColor: 'var(--accent)',
      }}
    >
      <h1
        className="text-xl sm:text-2xl md:text-3xl font-black leading-tight"
        style={{ color: 'var(--ink)' }}
      >
        {isArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}
      </h1>
      <p
        className="text-xs sm:text-sm font-bold leading-relaxed max-w-xl mx-auto"
        style={{ color: 'var(--ink-muted)' }}
      >
        {isArabic
          ? 'اتعلم لغات من الصفر، احفظ القرآن، وافهم العلوم — مجاني ١٠٠٪، بدون إعلانات، بدون إنترنت'
          : 'Learn languages from zero, memorize Quran & understand Science — 100% free, ad-free & offline'}
      </p>
      <div className="pt-0.5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          data-testid="home-hero-cta"
          onClick={() => {
            haptics.tap();
            onStartLanguages();
          }}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn shadow-md"
          style={{
            backgroundColor: '#047857',
            borderBottomColor: '#064E3B',
            color: '#FFFFFF',
          }}
        >
          <Sparkles size={17} className="shrink-0" style={{ color: '#FDE68A' }} />
          <span>{isArabic ? 'ابدأ أول دقيقتين دلوقتي' : 'Start your first 2 minutes now'}</span>
        </button>
        {onOpenQuran && (
          <button
            type="button"
            data-testid="home-hero-quran-cta"
            onClick={() => {
              haptics.tap();
              onOpenQuran();
            }}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl border-2 text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer tb-tactile-btn"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <BookOpen size={17} className="shrink-0" style={{ color: 'var(--accent)' }} />
            <span>{isArabic ? 'افتح المصحف الآن' : 'Open Quran Now'}</span>
          </button>
        )}
      </div>
    </section>
  );
}

interface TileProps {
  id: ModuleId;
  isArabic: boolean;
  selected?: boolean;
  onClick: () => void;
  className?: string;
  pressable?: boolean;
}

function ModuleTile({ id, isArabic, selected = false, onClick, className = '', pressable = false }: TileProps) {
  const Icon = MODULE_ICONS[id];
  return (
    <button
      type="button"
      data-testid={`module-tile-${id}`}
      onClick={() => {
        haptics.tap();
        onClick();
      }}
      aria-pressed={pressable ? selected : undefined}
      className={`relative min-h-0 min-w-0 overflow-hidden rounded-3xl border-2 flex flex-col items-center justify-center gap-2 md:gap-3 p-3 cursor-pointer tb-tactile-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${className}`}
      style={{
        backgroundColor: selected ? 'rgba(16, 185, 129, 0.12)' : 'var(--surface)',
        borderColor: selected ? ACCENT : 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <Icon
        aria-hidden="true"
        className="w-9 h-9 md:w-11 md:h-11 shrink-0 [@media(max-height:460px)]:hidden"
        style={{ color: selected ? ACCENT : 'var(--ink-muted, #CBD5E1)' }}
        strokeWidth={1.75}
      />
      <span className="text-base sm:text-lg md:text-xl font-black leading-tight text-center">{renderModuleLabel(id, isArabic)}</span>
      {pressable && selected && (
        <span
          aria-hidden="true"
          className="absolute top-2.5 start-2.5 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ backgroundColor: ACCENT, color: '#04130D' }}
        >
          <Check size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/** Compact header control that opens the modules sheet. */
export function ModulesButton({ isArabic, onClick }: { isArabic: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      data-testid="modules-btn"
      onClick={onClick}
      aria-label={isArabic ? 'الأقسام' : 'Sections'}
      className="h-12 min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer transition active:scale-[0.98]"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
    >
      <Plus size={16} style={{ color: ACCENT }} className="shrink-0" />
      <span>{isArabic ? 'الأقسام' : 'Sections'}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* First-visit picker: one zero-scroll 100dvh screen.                  */
/* ------------------------------------------------------------------ */

export interface ModulePickerProps {
  isArabic: boolean;
  initialSelection?: readonly ModuleId[];
  onConfirm: (ids: ModuleId[]) => void;
  onQuickStartLanguages?: () => void;
}

export function ModulePicker({ isArabic, initialSelection = [], onConfirm, onQuickStartLanguages }: ModulePickerProps) {
  const [picked, setPicked] = useState<ModuleId[]>(() => [...initialSelection]);
  const toggle = (id: ModuleId) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));

  return (
    <div
      data-testid="module-picker"
      className="tb-entry-screen flex flex-col"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <div className="mx-auto w-full max-w-md md:max-w-5xl flex-1 min-h-0 flex flex-col md:justify-center gap-3.5 md:gap-6">
        <HomeHeroBlock
          isArabic={isArabic}
          onStartLanguages={() => {
            if (onQuickStartLanguages) onQuickStartLanguages();
            else onConfirm(['languages']);
          }}
          onOpenQuran={() => onConfirm(['quran'])}
        />

        <p className="text-center text-sm sm:text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
          {isArabic ? 'عايز تبدأ بإيه النهاردة؟' : 'What would you like to start today?'}
        </p>

        <div
          role="group"
          aria-label={isArabic ? 'الأقسام' : 'Sections'}
          className="grid grid-cols-2 auto-rows-[minmax(108px,1fr)] gap-3 md:grid-cols-3 lg:grid-cols-6 md:h-52 md:gap-4"
        >
          {MODULE_IDS.map((id, i) => (
            <ModuleTile
              key={id}
              id={id}
              isArabic={isArabic}
              pressable
              selected={picked.includes(id)}
              onClick={() => toggle(id)}
              className={MODULE_IDS.length % 2 === 1 && i === MODULE_IDS.length - 1 ? 'col-span-2 md:col-span-1' : ''}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="module-picker-start"
          disabled={picked.length === 0}
          onClick={() => {
            haptics.tap();
            onConfirm(picked);
          }}
          className="h-14 w-full md:max-w-sm md:mx-auto shrink-0 rounded-2xl text-lg font-black cursor-pointer tb-tactile-btn disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: '#047857', borderBottomColor: '#064E3B', color: '#FFFFFF' }}
        >
          {isArabic ? 'ابدأ بأقسامي المختارة' : 'Start with my sections'}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Minimal launcher: only the learner's selected modules.              */
/* ------------------------------------------------------------------ */

export interface ModuleLauncherProps {
  isArabic: boolean;
  modules: readonly ModuleId[];
  hasRealProgress?: boolean;
  onResumeLast?: () => void;
  onOpenModule: (id: ModuleId) => void;
  onOpenModules: () => void;
  onOpenHelp?: () => void;
  onOpenSettings?: () => void;
}

export function ModuleLauncher({
  isArabic,
  modules,
  hasRealProgress = false,
  onResumeLast,
  onOpenModule,
  onOpenModules,
  onOpenHelp,
  onOpenSettings,
}: ModuleLauncherProps) {
  const singleColumnMobile = modules.length <= 3;
  const { isDark, toggleLightDark } = useThemeStore();
  const { isInstallable, isStandalone, showIosHint, dismissed: pwaDismissed, triggerInstall, dismissInstallPill } = usePwaInstall();
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  useEffect(() => {
    if (hasInteracted) return;
    const markInteracted = () => setHasInteracted(true);
    window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
    window.addEventListener('keydown', markInteracted, { once: true });
    return () => {
      window.removeEventListener('pointerdown', markInteracted);
      window.removeEventListener('keydown', markInteracted);
    };
  }, [hasInteracted]);

  const showHomeInstallPill = hasInteracted && isInstallable && !isStandalone && !pwaDismissed;
  const showHomeIosPill = hasInteracted && showIosHint && !isStandalone && !pwaDismissed;

  return (
    <div
      data-testid="module-launcher"
      className="tb-entry-screen flex flex-col gap-2 sm:gap-3.5"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <header className="mx-auto w-full max-w-md md:max-w-5xl min-h-[48px] shrink-0 flex items-center justify-between gap-2">
        <span className="text-base md:text-lg font-black truncate min-w-0">{isArabic ? 'اقرأ — جسر التفكير' : 'Iqra — Thinking Bridge'}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenHelp && (
            <button
              type="button"
              data-testid="launcher-help-btn"
              onClick={onOpenHelp}
              aria-label={isArabic ? 'مساعدة / جولة تعريفية' : 'Help / Quick Tour'}
              className="h-12 min-h-[48px] min-w-[48px] px-2.5 rounded-2xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer transition active:scale-[0.98]"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <HelpCircle size={18} style={{ color: 'var(--gold)' }} />
              <span className="hidden sm:inline">{isArabic ? 'جولة سريعة' : 'Quick Tour'}</span>
            </button>
          )}
          <button
            type="button"
            data-testid="launcher-theme-toggle"
            onClick={toggleLightDark}
            aria-label={isArabic ? (isDark ? 'الوضع النهاري' : 'الوضع الليلي') : (isDark ? 'Light Mode' : 'Dark Mode')}
            className="h-12 w-12 min-h-[48px] min-w-[48px] rounded-2xl border inline-flex items-center justify-center cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--gold)' }}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {onOpenSettings && (
            <button
              type="button"
              data-testid="launcher-settings-btn"
              onClick={onOpenSettings}
              aria-label={isArabic ? 'الإعدادات' : 'Settings'}
              className="h-12 w-12 min-h-[48px] min-w-[48px] rounded-2xl border inline-flex items-center justify-center cursor-pointer transition active:scale-[0.98]"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <Settings size={18} />
            </button>
          )}
          <ModulesButton isArabic={isArabic} onClick={onOpenModules} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md md:max-w-5xl flex-1 min-h-0 flex flex-col justify-start md:justify-center gap-2.5 md:gap-5 pt-0">
        <HomeHeroBlock
          isArabic={isArabic}
          onStartLanguages={() => onOpenModule('languages')}
          onOpenQuran={() => onOpenModule('quran')}
        />

        <div className="flex items-center justify-between gap-2 px-0.5 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm sm:text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'عايز تبدأ بإيه النهاردة؟' : 'What would you like to start today?'}
            </h2>
            <span
              data-testid="home-offline-status-pill"
              className="px-2 py-0.5 rounded-full text-[11px] font-extrabold border shrink-0"
              style={
                isOffline
                  ? { backgroundColor: 'rgba(245, 158, 11, 0.14)', borderColor: 'rgba(245, 158, 11, 0.45)', color: '#F59E0B' }
                  : { backgroundColor: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.35)', color: '#10B981' }
              }
            >
              {isOffline
                ? isArabic
                  ? 'بدون نت · شغّال محلياً'
                  : 'Offline · Local Mode'
                : isArabic
                  ? 'يعمل بدون نت ✓'
                  : 'Offline Ready ✓'}
            </span>
          </div>
          {hasRealProgress && onResumeLast && (
            <button
              type="button"
              data-testid="home-resume-chip"
              onClick={() => {
                haptics.tap();
                onResumeLast();
              }}
              className="min-h-[36px] px-3 py-1 rounded-full border text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition active:scale-95"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
            >
              <Sparkles size={13} className="shrink-0" />
              <span>{isArabic ? 'كمّل من آخر مكان' : 'Resume'}</span>
            </button>
          )}
        </div>

        <div
          className={`w-full grid auto-rows-[minmax(112px,1fr)] gap-3 md:h-56 md:gap-4 md:[grid-template-columns:repeat(var(--tb-cols),minmax(0,1fr))] ${
            singleColumnMobile ? 'grid-cols-1' : 'grid-cols-2'
          }`}
          style={{ '--tb-cols': modules.length } as CSSProperties}
        >
          {modules.map((id, i) => (
            <ModuleTile
              key={id}
              id={id}
              isArabic={isArabic}
              onClick={() => onOpenModule(id)}
              className={!singleColumnMobile && modules.length % 2 === 1 && i === modules.length - 1 ? 'col-span-2 md:col-span-1' : ''}
            />
          ))}
        </div>

        {showHomeInstallPill && (
          <div
            data-testid="home-pwa-install-pill"
            className="w-full rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 shadow-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <button
              type="button"
              onClick={async () => {
                haptics.tap();
                const accepted = await triggerInstall();
                if (accepted) haptics.success();
              }}
              className="flex-1 min-h-[42px] flex items-center gap-2 text-start cursor-pointer"
            >
              <Download size={16} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span className="text-xs font-black leading-snug">
                {isArabic
                  ? 'ثبّت التطبيق على موبايلك — يشتغل بدون نت'
                  : 'Install app on your phone — works offline'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                dismissInstallPill();
              }}
              aria-label={isArabic ? 'إخفاء' : 'Dismiss'}
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {showHomeIosPill && !showHomeInstallPill && (
          <div
            data-testid="home-ios-install-pill"
            className="w-full rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 shadow-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <div className="flex-1 text-start text-xs font-bold leading-snug">
              {isArabic
                ? '📱 على الآيفون: اضغط مشاركة ➔ إضافة إلى الشاشة الرئيسية لحفظ تقدمك بدون إنترنت'
                : '📱 On iPhone: Tap Share ➔ Add to Home Screen to keep your progress safe offline'}
            </div>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                dismissInstallPill();
              }}
              aria-label={isArabic ? 'إخفاء' : 'Dismiss'}
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center cursor-pointer shrink-0 opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={15} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "+ الأقسام" sheet: add / switch modules, Settings, APK.             */
/* ------------------------------------------------------------------ */

export interface ModulesSheetProps {
  isOpen: boolean;
  isArabic: boolean;
  selected: readonly ModuleId[];
  current: ModuleId | null;
  onClose: () => void;
  onOpenModule: (id: ModuleId) => void;
  onRemoveModule: (id: ModuleId) => void;
  onOpenSettings: () => void;
}

export function ModulesSheet({
  isOpen,
  isArabic,
  selected,
  current,
  onClose,
  onOpenModule,
  onRemoveModule,
  onOpenSettings,
}: ModulesSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tb:hardware-back', onHardwareBack);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const ordered = [...selected, ...MODULE_IDS.filter((id) => !selected.includes(id))];
  const rowClass =
    'flex-1 min-w-0 min-h-[52px] px-3 rounded-2xl flex items-center gap-3 text-start text-base font-bold cursor-pointer transition active:scale-[0.99]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'الأقسام' : 'Sections'}
      data-testid="modules-sheet"
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-4"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <button
        type="button"
        aria-label={isArabic ? 'إغلاق' : 'Close'}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-default"
        onClick={onClose}
      />
      <div
        className="tb-android-sheet relative w-full sm:max-w-md max-h-[88dvh] overflow-y-auto overflow-x-hidden rounded-t-3xl sm:rounded-3xl border-t sm:border p-3 sm:p-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="tb-sheet-handle sm:hidden mb-2.5" aria-hidden="true" />
        <div className="flex items-center justify-between px-1 pb-2">
          <h2 className="text-lg font-black">{isArabic ? 'الأقسام' : 'Sections'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--ink-muted, #CBD5E1)' }}
          >
            <X size={20} />
          </button>
        </div>

        <ul className="flex flex-col gap-1.5">
          {ordered.map((id) => {
            const Icon = MODULE_ICONS[id];
            const isSelected = selected.includes(id);
            const isCurrent = current === id;
            return (
              <li key={id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid={`modules-sheet-open-${id}`}
                  onClick={() => onOpenModule(id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={rowClass}
                  style={{
                    backgroundColor: isCurrent ? 'rgba(16, 185, 129, 0.12)' : 'var(--surface)',
                    color: 'var(--ink)',
                  }}
                >
                  <Icon size={22} strokeWidth={1.75} className="shrink-0" style={{ color: isSelected ? ACCENT : 'var(--ink-muted, #CBD5E1)' }} />
                  <span className="flex-1 truncate">{renderModuleLabel(id, isArabic)}</span>
                  {isSelected ? (
                    <Check size={18} className="shrink-0" style={{ color: ACCENT }} aria-hidden="true" />
                  ) : (
                    <Plus size={18} className="shrink-0 opacity-70" aria-hidden="true" />
                  )}
                </button>
                {isSelected && selected.length > 1 && (
                  <button
                    type="button"
                    data-testid={`modules-sheet-remove-${id}`}
                    onClick={() => onRemoveModule(id)}
                    aria-label={isArabic ? `إزالة ${MODULE_META[id].ar}` : `Remove ${MODULE_META[id].en}`}
                    className="w-12 min-h-[52px] rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--ink-muted, #CBD5E1)' }}
                  >
                    <Minus size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="my-3 h-px" style={{ backgroundColor: 'var(--border)' }} />

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            data-testid="modules-sheet-settings"
            onClick={onOpenSettings}
            className={rowClass}
            style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
          >
            <Settings size={20} className="shrink-0 opacity-80" />
            <span>{isArabic ? 'الإعدادات' : 'Settings'}</span>
          </button>
          {!IS_PLAY_STORE_BUILD && !Capacitor.isNativePlatform() && !isChildProfile() && (
            <a
              href="/download"
              data-testid="modules-sheet-apk"
              className={rowClass}
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            >
              <Download size={20} className="shrink-0 opacity-80" />
              <span>{isArabic ? 'تحميل التطبيق' : 'Download app'}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
