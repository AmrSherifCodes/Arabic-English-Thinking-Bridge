// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type LiteracyStageId = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Every pronounceable literacy item supports an optional `audioUrl` so custom
 * human studio recordings can be dropped in later with zero component refactor.
 */
export interface LiteracyAudioItem {
  text: string;
  audioUrl?: string;
}

export interface LetterItem {
  id: string;
  letter: string;
  vowelized: string;
  name: string;
  soundHint: string;
  anchorWord: string;
  anchorMeaning: string;
  anchorIcon: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
  nonConnector?: boolean;
  audioUrl?: string;
  anchorAudioUrl?: string;
}

export interface LetterFamily {
  id: string;
  title: string;
  coachTip: string;
  letters: LetterItem[];
}

export interface TashkeelLesson {
  id: 'fatha' | 'kasra' | 'damma';
  name: string;
  mark: string;
  coachHint: string;
  sampleBase: string;
  sampleVowelized: string;
  words: Array<{
    id: string;
    word: string;
    meaning: string;
    audioUrl?: string;
  }>;
}

export interface ListeningQuizItem {
  id: string;
  targetWord: string;
  targetHint: string;
  options: string[];
  audioUrl?: string;
}

export interface StitchWord {
  id: string;
  word: string;
  meaning: string;
  tiles: Array<{
    display: string;
    spoken: string;
    position: 'أول' | 'وسط' | 'آخر' | 'منفصل';
    audioUrl?: string;
  }>;
  audioUrl?: string;
}

export interface MaddGroup {
  id: 'alif' | 'waw' | 'yaa' | 'sukoon';
  title: string;
  symbol: string;
  coachHint: string;
  words: Array<{
    id: string;
    word: string;
    syllables: string[];
    meaning: string;
    audioUrl?: string;
  }>;
}

export type StreetSignIconName =
  | 'pill'
  | 'hospital'
  | 'door-open'
  | 'log-out'
  | 'unlock'
  | 'lock'
  | 'ban'
  | 'receipt'
  | 'phone'
  | 'send'
  | 'x-circle';

export interface StreetSignItem {
  id: string;
  word: string;
  category: 'street' | 'phone';
  contextHint: string;
  icon: StreetSignIconName;
  accent: 'emerald' | 'amber' | 'rose' | 'sky';
  audioUrl?: string;
}

export interface ArabicNumeralItem {
  id: string;
  arabicDigit: string;
  westernDigit: string;
  word: string;
  audioUrl?: string;
}

export interface ReadingSentence {
  id: string;
  fullText: string;
  words: Array<{
    text: string;
    audioUrl?: string;
  }>;
  audioUrl?: string;
}

export interface FatihaVerse {
  number: number;
  fullText: string;
  words: Array<{
    text: string;
    audioUrl?: string;
  }>;
  audioUrl?: string;
}

export interface LiteracyStageMeta {
  id: LiteracyStageId;
  title: string;
  subtitle: string;
  coachIntro: string;
}

export interface LiteracyProgressState {
  completedStages: LiteracyStageId[];
  practicedLetters: string[];
  masteredTashkeelIds: string[];
  stitchedWordIds: string[];
  masteredMaddIds: string[];
  savedName: string;
  practicedSignIds: string[];
  readSentenceIds: string[];
  fatihaCompleted: boolean;
  totalXp: number;
  lastStageId: LiteracyStageId;
}
