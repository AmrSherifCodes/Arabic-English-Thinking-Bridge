// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type StoryLanguage = 'en' | 'de' | 'fr' | 'es' | 'it';

export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type CompanionId = 'lina' | 'nadia' | 'sami';

export type CompanionStatus = 'alive' | 'injured' | 'separated' | 'dead';

export type EndingId =
  | 'dawn_over_harbor'
  | 'the_heavy_coat'
  | 'cold_water'
  | 'the_empty_ticket';

export interface StorySupplies {
  meds: number;
  food: number;
  battery: number;
}

export interface StoryHistoryEntry {
  nodeId: string;
  choiceId: string;
  timedOut: boolean;
}

export interface StoryState {
  language: StoryLanguage;
  cefrLevel: CefrLevel;
  currentAct: 1 | 2 | 3 | 4 | 5;
  currentNodeId: string;
  trust: number;
  supplies: StorySupplies;
  alertLevel: number;
  companions: Record<string, CompanionStatus>;
  memoryFlags: string[];
  wordsMasteredUnderPressure: string[];
  history: StoryHistoryEntry[];
  completedEndings: EndingId[];
}

export interface WordHint {
  word: string;
  glossAr: string;
  grammarNoteAr?: string;
  isKeyWord?: boolean;
}

export interface ConditionalRoute {
  requiresFlag?: string;
  forbidsFlag?: string;
  minTrust?: number;
  maxTrust?: number;
  minAlert?: number;
  maxAlert?: number;
  maxMeds?: number;
  minMeds?: number;
  nextNodeId: string;
}

export interface StateDelta {
  trustDelta?: number;
  alertDelta?: number;
  suppliesDelta?: Partial<StorySupplies>;
  companionUpdates?: Record<string, CompanionStatus>;
  addFlags?: string[];
  removeFlags?: string[];
  masteredWords?: string[];
  memoryNoticeAr?: string;
  memoryNoticeEn?: string;
  toastAr?: string;
  toastEn?: string;
}

export interface TimedOutcome {
  id: string;
  outcomeTarget: string;
  outcomeAr: string;
  delta: StateDelta;
  nextNodeId: string;
  conditionalNext?: ConditionalRoute[];
}

export interface DialogueChoice {
  id: string;
  textTarget: string;
  textAr: string;
  toneTagAr: string;
  toneTagEn: string;
  outcomeTarget: string;
  outcomeAr: string;
  delta: StateDelta;
  nextNodeId: string;
  conditionalNext?: ConditionalRoute[];
}

export interface MemoryCallbackLine {
  requiresFlag: string;
  textAr: string;
  textEn: string;
}

export interface DialogueTimedNode {
  kind: 'dialogue_timed';
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  locationTarget: string;
  locationAr: string;
  atmosphere: 'dusk_harbor' | 'perimeter_gate' | 'fog_alley' | 'bridge_collapse' | 'dawn_pier';
  narrationTarget: string;
  narrationAr: string;
  speakerId: string;
  speakerName: string;
  speakerNameAr: string;
  speakerRoleAr: string;
  speakerLineTarget: string;
  speakerLineAr: string;
  wordHints: WordHint[];
  memoryCallbacks?: MemoryCallbackLine[];
  choices: DialogueChoice[];
  onTimeout: TimedOutcome;
}

export type LinguisticTrapType =
  | 'expired_date'
  | 'symptom_mismatch'
  | 'article_gender'
  | 'district_mismatch'
  | 'forged_alteration'
  | 'none';

export interface InspectField {
  id: string;
  labelTarget: string;
  labelAr: string;
  valueTarget: string;
  b2C1Value?: string;
  isDiscrepancy: boolean;
  linguisticTrapType: LinguisticTrapType;
  explanationAr: string;
  explanationEn: string;
}

export interface InspectDocument {
  id: string;
  docType: 'permit' | 'rulebook' | 'medical_log';
  titleTarget: string;
  titleAr: string;
  stampCode: string;
  subtitleTarget: string;
  fields: InspectField[];
}

export interface CheckpointOutcome {
  id: string;
  actionLabelAr: string;
  actionLabelEn: string;
  outcomeTarget: string;
  outcomeAr: string;
  isCorrectDecision: boolean;
  delta: StateDelta;
  nextNodeId: string;
  conditionalNext?: ConditionalRoute[];
}

export interface CheckpointInspectNode {
  kind: 'checkpoint_inspect';
  id: string;
  act: 2;
  caseNumber: string;
  locationTarget: string;
  locationAr: string;
  applicantName: string;
  applicantDescAr: string;
  applicantDescEn: string;
  applicantLineTarget: string;
  applicantLineAr: string;
  wordHints: WordHint[];
  documents: InspectDocument[];
  isMoralTrap?: boolean;
  linguisticRuleAr: string;
  linguisticRuleEn: string;
  actions: {
    approve: CheckpointOutcome;
    deny: CheckpointOutcome;
    forge?: CheckpointOutcome;
  };
  onTimeout: CheckpointOutcome;
}

export interface ScavengeOption {
  id: string;
  labelTarget: string;
  labelAr: string;
  isCorrect: boolean;
  outcomeTarget: string;
  outcomeAr: string;
  delta: StateDelta;
  nextNodeId: string;
  conditionalNext?: ConditionalRoute[];
}

export interface ScavengeTranslateNode {
  kind: 'scavenge_translate';
  id: string;
  act: 3;
  propStyle: 'medicine_bottle' | 'biohazard_door' | 'radio_code';
  locationTarget: string;
  locationAr: string;
  sceneNarrationTarget: string;
  sceneNarrationAr: string;
  artifactTitle: string;
  artifactTextTarget: string;
  artifactSubtextTarget?: string;
  b2C1ArtifactTextTarget?: string;
  promptAr: string;
  promptEn: string;
  wordHints: WordHint[];
  options: ScavengeOption[];
  onTimeout: TimedOutcome;
}

export interface EndingDefinition {
  id: EndingId;
  code: 'A' | 'B' | 'C' | 'D';
  titleTarget: string;
  titleAr: string;
  taglineTarget: string;
  taglineAr: string;
  epilogueTarget: string;
  epilogueAr: string;
  linaFinalQuoteTarget: string;
  linaFinalQuoteAr: string;
  tone: 'hopeful' | 'bittersweet' | 'cold' | 'sacrifice';
}

export interface EndingDebriefNode {
  kind: 'ending_debrief';
  id: string;
  act: 5;
  endings: Record<EndingId, EndingDefinition>;
}

export type StoryNode =
  | DialogueTimedNode
  | CheckpointInspectNode
  | ScavengeTranslateNode
  | EndingDebriefNode;

export interface FlagSummaryItem {
  labelAr: string;
  labelEn: string;
  consequenceAr: string;
  consequenceEn: string;
}

export interface VocabGlossaryItem {
  glossAr: string;
  noteAr?: string;
}

export interface ZombieStoryPack {
  lang: StoryLanguage;
  langNameAr: string;
  langNameEn: string;
  flag: string;
  ttsLang: string;
  titleTarget: string;
  titleAr: string;
  subtitleTarget: string;
  subtitleAr: string;
  startNodeId: string;
  nodes: Record<string, StoryNode>;
  flagSummaries: Record<string, FlagSummaryItem>;
  vocabGlossary: Record<string, VocabGlossaryItem>;
}

export interface StoryToastItem {
  id: string;
  variant: 'memory' | 'alert' | 'supply' | 'trust' | 'danger';
  textAr: string;
  textEn: string;
}
