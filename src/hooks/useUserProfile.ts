import { useCallback, useState } from 'react';
import type { FocusArea, LearningGoal, LearningStyle, UserProfile } from '../types';

export type { FocusArea, LearningGoal, LearningStyle, UserProfile };

const STORAGE_KEY = 'tb.userProfile';

const VALID_GOALS: readonly string[] = ['academic', 'travel', 'business', 'work', 'general'];
const VALID_STYLES: readonly string[] = ['visual', 'audio', 'text'];
const VALID_DIALECTS: readonly string[] = ['egyptian', 'msa', 'gulf', 'levantine', 'maghrebi'];

function isUserProfile(value: unknown): value is UserProfile {
  if (typeof value !== 'object' || value === null) return false;

  const profile = value as Record<string, unknown>;
  const hasValidLang = profile.language === undefined || profile.language === 'english' || profile.language === 'arabic';
  const hasValidDialect = profile.dialect === undefined || (typeof profile.dialect === 'string' && VALID_DIALECTS.includes(profile.dialect));
  const hasValidLevel = profile.level === undefined || profile.level === 'beginner' || profile.level === 'intermediate' || profile.level === 'advanced';
  const hasValidGoal = typeof profile.goal === 'string' && VALID_GOALS.includes(profile.goal);

  return hasValidLang && hasValidDialect && hasValidLevel && hasValidGoal;
}

function readUserProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;

  try {
    const storedProfile = window.localStorage.getItem(STORAGE_KEY);
    if (!storedProfile) return null;

    const parsed: unknown = JSON.parse(storedProfile);
    if (!isUserProfile(parsed)) return null;

    const record = parsed as unknown as UserProfile;
    // Migration: enforce 'arabic' UI for Arabic-speaking learners with legacy 'english' UI setting
    const uiLang = record.language === 'english' ? 'arabic' : (record.language ?? 'arabic');
    const migrated: UserProfile = {
      ...record,
      name: typeof record.name === 'string' ? record.name.trim() : undefined,
      language: uiLang,
      dialect: record.dialect ?? 'egyptian',
      level: record.level ?? 'beginner',
      learningStyle: typeof record.learningStyle === 'string' && VALID_STYLES.includes(record.learningStyle)
        ? (record.learningStyle as LearningStyle)
        : 'visual',
      focusArea: typeof record.focusArea === 'string' ? record.focusArea : 'daily-speech'
    };

    if (record.language === 'english') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        /* noop */
      }
    }

    return migrated;
  } catch {
    return null;
  }
}

export function detectBrowserLanguage(): 'arabic' | 'english' {
  if (typeof window === 'undefined') return 'arabic';
  const navLang = (navigator.language || (navigator as { userLanguage?: string }).userLanguage || '').toLowerCase();
  if (navLang.startsWith('ar')) return 'arabic';
  return 'english';
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(readUserProfile);

  const saveProfile = useCallback((nextProfile: UserProfile) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    } catch {
      // Gracefully keep profile in React state if storage is unavailable
    }
    setProfile(nextProfile);
  }, []);

  const clearProfile = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setProfile(null);
  }, []);

  return { profile, saveProfile, clearProfile };
}
