// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type SupportedCognitiveLang = 'en' | 'ar' | 'de' | 'fr' | 'es' | 'tr' | 'it';

export type CefrBandKey = 'a1' | 'a2' | 'b1' | 'b2' | 'c1';

export type LanguageLevelStatus = 'ready' | 'under_construction';

export type CognitiveStageKey = 'mental_model' | 'micro_pattern' | 'living_context' | 'boss_recall';

export interface MentalModelContrastCard {
  id: string;
  arabicThought: string;
  literalTrap: string;
  nativeTarget: string;
  noteAr: string;
  noteEn: string;
}

export interface Stage1MentalModel {
  titleAr: string;
  titleEn: string;
  explanationAr: string;
  explanationEn: string;
  contrastCards: MentalModelContrastCard[];
}

export interface FlashcardDrillItem {
  id: string;
  frontTarget: string;
  frontPhonetic?: string;
  backAr: string;
  backEn: string;
  exampleTarget: string;
  exampleAr: string;
}

export interface SentenceRearrangeDrill {
  id: string;
  promptAr: string;
  promptEn: string;
  targetSentence: string;
  chips: string[];
  /** Optional Arabic word-order trap tokens to trigger the Cognitive Coach immediately */
  l1TrapPrefix?: string[];
  cognitiveCoachHintAr: string;
  cognitiveCoachHintEn: string;
}

export interface Stage2MicroPattern {
  flashcards: FlashcardDrillItem[];
  sentenceDrills: SentenceRearrangeDrill[];
}

export interface DialogueTurn {
  id: string;
  speaker: 'guide' | 'learner';
  speakerNameAr: string;
  speakerNameEn: string;
  targetText: string;
  arabicMeaning: string;
  /** If speaker === 'learner', learner picks or arranges the response */
  options?: string[];
  correctOptionIndex?: number;
  coachNoteAr?: string;
}

export interface Stage3LivingContext {
  sceneTitleAr: string;
  sceneTitleEn: string;
  sceneSettingAr: string;
  sceneSettingEn: string;
  turns: DialogueTurn[];
}

export interface LightningMatchPair {
  id: string;
  target: string;
  arabic: string;
}

export interface BossRecallPrompt {
  id: string;
  promptAr: string;
  promptEn: string;
  targetAnswer: string;
  /** Natural everyday alternative answers graded as correct with a canonical model-answer note */
  acceptedAnswers?: string[];
  /** Legacy alias kept for backwards compatibility across non-English curricula */
  acceptableAnswers?: string[];
  hintAr: string;
  hintEn: string;
}

export interface Stage4BossRecall {
  lightningPairs: LightningMatchPair[];
  recallPrompts: BossRecallPrompt[];
}

export interface CognitiveLevelDefinition {
  id: string;
  levelNumber: number; // 1..100
  lang: SupportedCognitiveLang;
  cefr: 'Pre-A0' | 'A0' | 'A1' | 'A1+' | 'A2' | 'B1' | 'B1+' | 'B2' | 'C1' | 'C1+';
  status: LanguageLevelStatus;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  stage1: Stage1MentalModel;
  stage2: Stage2MicroPattern;
  stage3: Stage3LivingContext;
  stage4: Stage4BossRecall;
}

export interface LevelProgressRecord {
  levelId: string;
  completedStages: CognitiveStageKey[];
  stars: 0 | 1 | 2 | 3;
  bestAccuracy: number;
  lastHintsUsed: number;
  completedAtISO?: string;
}

export interface CognitivePathState {
  version: 1;
  byLang: Record<string, Record<string, LevelProgressRecord>>;
}
