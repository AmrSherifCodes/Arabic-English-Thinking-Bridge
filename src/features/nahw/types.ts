// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type GrammaticalCase = 'marfu' | 'mansub' | 'majrur' | 'majzum' | 'mabni';

export type PickableCase = 'marfu' | 'mansub' | 'majrur' | 'majzum';

export type NahwStage = 'concepts' | 'picker' | 'boss';

export type NahwTopTab = 'road' | 'sandbox';

export interface AnalyzedWord {
  /** Fully vowelized Arabic word (مشكّل) */
  text: string;
  /** Grammatical case driving color-coding */
  grammaticalCase: GrammaticalCase;
  /** Short role label shown as pill (e.g., "فاعل", "مبتدأ", "مفعول به") */
  role: string;
  /** Exact formal Arabic I'rab (e.g., "فاعل مرفوع وعلامة رفعه الضمة الظاهرة") */
  formalIrab: string;
  /** Grammatical sign (e.g., "الضمة الظاهرة", "الفتحة", "حذف النون") */
  sign: string;
  /** Warm, clear Egyptian-friendly "Why?" hint */
  egyptianHint: string;
}

export interface AnnotatedSentence {
  id: string;
  /** Optional source attribution (e.g., "سورة الفاتحة: ٢", "حديث شريف", "مثال يومي") */
  source?: string;
  /** Full vowelized sentence for quick reading */
  fullText: string;
  /** Word-by-word tappable breakdown */
  words: AnalyzedWord[];
}

export interface ConceptCard {
  id: string;
  title: string;
  badge: string;
  /** Warm Egyptian-friendly explanation */
  egyptianExplanation: string;
  /** Crisp Standard Arabic takeaway rule */
  goldenRule: string;
  /** Quick mental shortcut (e.g., "اسأل: مين؟ = فاعل") */
  memoryHook: string;
  /** One or more tappable color-coded example sentences */
  examples: AnnotatedSentence[];
}

export interface IrabPickerQuestion {
  id: string;
  sentence: AnnotatedSentence;
  /** Index of the target word inside sentence.words */
  targetWordIndex: number;
  /** Multiple choice options for the grammatical role */
  roleOptions: string[];
  /** Exact correct role string (must exist in roleOptions) */
  correctRole: string;
  /** Correct grammatical case (marfu / mansub / majrur / majzum) */
  correctCase: PickableCase;
  /** Coaching feedback shown when learner makes a mistake */
  coachingHint: string;
}

export type BossQuestionType = 'irab-match' | 'spot-error' | 'sentence-build';

export interface BossIrabMatchQuestion {
  id: string;
  type: 'irab-match';
  prompt: string;
  sentence: string;
  highlightedWord: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BossSpotErrorQuestion {
  id: string;
  type: 'spot-error';
  prompt: string;
  /** Words in the sentence; one has a deliberate grammatical error */
  words: string[];
  errorWordIndex: number;
  correctedWord: string;
  explanation: string;
}

export interface BossSentenceBuildQuestion {
  id: string;
  type: 'sentence-build';
  prompt: string;
  /** Target ordered words */
  correctOrder: string[];
  /** Scrambled starting tiles */
  scrambledWords: string[];
  explanation: string;
}

export type BossQuestion =
  | BossIrabMatchQuestion
  | BossSpotErrorQuestion
  | BossSentenceBuildQuestion;

export interface NahwLevel {
  id: number; // 1..10
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  xpReward: number;
  estimatedMinutes: number;
  /** Stage 1: Concept Cards */
  concepts: ConceptCard[];
  /** Stage 2: Interactive I'rab Picker questions */
  pickerQuestions: IrabPickerQuestion[];
  /** Stage 3: 5 rapid mixed Boss Challenge questions */
  bossQuestions: BossQuestion[];
}

export interface NahwLevelProgress {
  conceptsDone: boolean;
  pickerDone: boolean;
  bossCompleted: boolean;
  bestBossScore: number; // 0..5
  bestShieldsLeft: number; // 0..3
  completedAtISO?: string;
}

export interface NahwAcademyState {
  version: number;
  unlockedLevelId: number; // 1..10
  totalNahwXp: number;
  levels: Record<number, NahwLevelProgress>;
  lastActiveLevelId: number;
}

export interface SarfRootPreset {
  id: string;
  /** Three Arabic root consonants [ف, ع, ل] */
  letters: [string, string, string];
  meaning: string;
  /** Middle vowel in present tense يَفْع[ُ/َ/ِ]لُ */
  presentMiddleVowel: '\u064F' | '\u064E' | '\u0650';
  /** Middle vowel in ism makan مَفْع[َ/ِ]ل */
  makanMiddleVowel: '\u064E' | '\u0650';
  /** Natural famous noun/masdar derived from this root */
  famousNoun: string;
  famousNounPattern: string;
  famousNounMeaning: string;
}

export interface SarfDerivative {
  id: string;
  label: string;
  pattern: string;
  word: string;
  egyptianHint: string;
  /** Indices or segments to visualize root vs pattern */
  rootLetters: [string, string, string];
}
