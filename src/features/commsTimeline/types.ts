// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ChestTier } from '../gamification/economy';

export type MissionLetter =
  | 'A' | 'B' | 'C' | 'D' | 'E'
  | 'F' | 'G' | 'H' | 'I' | 'J'
  | 'K' | 'L' | 'M' | 'N' | 'O'
  | 'P' | 'Q' | 'R' | 'S' | 'T'
  | 'U' | 'V' | 'W' | 'X' | 'Y' | 'Z';

export type CommsEraId = 'foundation' | 'street' | 'travel' | 'career' | 'mastery';

export type MissionCefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface CommsEraDef {
  id: CommsEraId;
  order: number;
  lettersRange: string;
  cefrRange: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accentColor: string;
  gradientClass: string;
  bossLetter: MissionLetter;
  chestTier: ChestTier;
  chestId: string;
}

export interface CommsDialogueChoice {
  id: string;
  textEn: string;
  meaningAr: string;
  isOptimal: boolean;
  tone: 'natural' | 'polite' | 'literal-trap';
  feedbackAr: string;
  feedbackEn: string;
}

export interface CommsTurnBase {
  id: string;
  kind: 'dialogue_reply' | 'bridge_build';
  speakerName: string;
  speakerRoleAr: string;
  speakerRoleEn: string;
  speakerEmoji: string;
  incomingEn: string;
  incomingAr: string;
  objectiveAr: string;
  objectiveEn: string;
}

export interface CommsDialogueTurn extends CommsTurnBase {
  kind: 'dialogue_reply';
  choices: CommsDialogueChoice[];
}

export interface CommsBridgeBuildTurn extends CommsTurnBase {
  kind: 'bridge_build';
  targetSentence: string;
  acceptableAlternatives?: string[];
  wordChips: string[];
  arabicThought: string;
  tipAr: string;
  tipEn: string;
}

export type CommsMissionTurn = CommsDialogueTurn | CommsBridgeBuildTurn;

export interface CommsKeyPhrase {
  en: string;
  ar: string;
}

export interface CommsMission {
  letter: MissionLetter;
  index: number;
  id: string;
  eraId: CommsEraId;
  cefr: MissionCefrLevel;
  isBoss: boolean;
  emoji: string;
  titleAr: string;
  titleEn: string;
  briefingAr: string;
  briefingEn: string;
  locationAr: string;
  locationEn: string;
  npcEmoji: string;
  npcNameAr: string;
  npcNameEn: string;
  rewardCoins: number;
  rewardXp: number;
  fastTrackCost: number;
  keyPhrases: CommsKeyPhrase[];
  turns: CommsMissionTurn[];
}

export interface CommsTimelineState {
  completedMissionIds: string[];
  bestAccuracyByMission: Record<string, number>;
  allMissionsUnlocked?: boolean;
  lastPlayedMissionId?: string;
}

export type MissionNodeStatus = 'completed' | 'current' | 'unlocked' | 'locked';
