// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Bell, BellOff, Clock } from 'lucide-react';
import {
  applyStreakReminder,
  formatReminderTime,
  loadStreakReminderSettings,
  type StreakReminderSettings,
} from '../../utils/streakReminder';
import { haptics } from '../../utils/haptics';

interface StreakReminderCardProps {
  isArabic: boolean;
  onToast?: (msg: string) => void;
}

const PRESET_TIMES: ReadonlyArray<{ hour: number; minute: number; labelAr: string; labelEn: string }> = [
  { hour: 9, minute: 0, labelAr: '9 صباحاً', labelEn: '9:00 AM' },
  { hour: 16, minute: 0, labelAr: '4 عصراً', labelEn: '4:00 PM' },
  { hour: 20, minute: 0, labelAr: '8 مساءً', labelEn: '8:00 PM' },
  { hour: 21, minute: 30, labelAr: '9:30 مساءً', labelEn: '9:30 PM' },
];

export const StreakReminderCard: React.FC<StreakReminderCardProps> = ({ isArabic, onToast }) => {
  const [settings, setSettings] = useState<StreakReminderSettings>(() => loadStreakReminderSettings());
  const [busy, setBusy] = useState(false);

  const commit = async (next: StreakReminderSettings) => {
    setBusy(true);
    try {
      const res = await applyStreakReminder(next, isArabic);
      if (res.permissionDenied) {
        setSettings({ ...next, enabled: false });
        haptics.warning();
        onToast?.(
          isArabic
            ? 'يرجى السماح بالإشعارات من إعدادات الجهاز لتفعيل التذكير اليومي.'
            : 'Please allow notifications in device settings to enable the daily reminder.'
        );
        return;
      }
      setSettings(next);
      haptics.success();
      onToast?.(
        next.enabled
          ? isArabic
            ? `🔔 تم تفعيل التذكير اليومي الساعة ${formatReminderTime(next.hour, next.minute, true)}`
            : `🔔 Daily reminder set for ${formatReminderTime(next.hour, next.minute, false)}`
          : isArabic
            ? '🔕 تم إيقاف التذكير اليومي'
            : '🔕 Daily reminder turned off'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = () => {
    haptics.tap();
    void commit({ ...settings, enabled: !settings.enabled });
  };

  const handleTimeInput = (value: string) => {
    const [hStr, mStr] = value.split(':');
    const hour = Number(hStr);
    const minute = Number(mStr);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
    haptics.tap();
    void commit({ ...settings, enabled: true, hour, minute });
  };

  const timeValue = `${String(settings.hour).padStart(2, '0')}:${String(settings.minute).padStart(2, '0')}`;

  return (
    <section
      data-testid="streak-reminder-card"
      aria-label={isArabic ? 'التذكير اليومي الهادئ' : 'Daily Practice Reminder'}
      className="pref-section"
    >
      <div className="p-4 rounded-2xl bg-surface-2 border border-border space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {settings.enabled ? (
              <Bell size={18} className="text-primary shrink-0" />
            ) : (
              <BellOff size={18} className="text-muted shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="font-black text-base text-text m-0">
                {isArabic ? 'التذكير اليومي' : 'Daily Streak Reminder'}
              </h2>
              <p className="text-xs text-muted m-0">
                {isArabic
                  ? 'تذكير يومي لطيف على جهازك فقط للحفاظ على استمراريتك.'
                  : 'A gentle daily reminder saved strictly on your device.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            aria-label={isArabic ? 'تفعيل التذكير اليومي' : 'Toggle daily practice reminder'}
            disabled={busy}
            onClick={handleToggle}
            className="min-h-[48px] px-4 py-2 rounded-xl border font-black text-xs transition active:scale-95 cursor-pointer shrink-0"
            style={
              settings.enabled
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
            }
          >
            {settings.enabled ? (isArabic ? 'مُفعّل' : 'On') : (isArabic ? 'مُغلق' : 'Off')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {PRESET_TIMES.map((preset) => {
            const active =
              settings.enabled && settings.hour === preset.hour && settings.minute === preset.minute;
            return (
              <button
                key={`${preset.hour}:${preset.minute}`}
                type="button"
                disabled={busy}
                onClick={() => {
                  haptics.tap();
                  void commit({ enabled: true, hour: preset.hour, minute: preset.minute });
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black transition cursor-pointer"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                    : { backgroundColor: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--border)' }
                }
              >
                {isArabic ? preset.labelAr : preset.labelEn}
              </button>
            );
          })}

          <label className="relative min-h-[48px] h-12 px-3 py-2 rounded-xl bg-surface border border-border inline-flex items-center gap-2 text-xs font-bold text-text cursor-pointer">
            <Clock size={14} className="text-primary shrink-0" />
            <span>{isArabic ? 'وقت مخصص' : 'Custom'}</span>
            <span className="font-black tabular-nums" style={{ color: 'var(--accent)' }}>
              {formatReminderTime(settings.hour, settings.minute, isArabic)}
            </span>
            <input
              type="time"
              value={timeValue}
              aria-label={isArabic ? 'اختيار وقت التذكير اليومي' : 'Choose daily reminder time'}
              onChange={(e) => handleTimeInput(e.target.value)}
              className="absolute inset-0 w-full h-full min-h-[48px] opacity-0 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </section>
  );
};
