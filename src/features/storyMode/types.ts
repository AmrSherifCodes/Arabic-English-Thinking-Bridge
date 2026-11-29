// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type StoryLanguage = 'de' | 'en' | 'fr' | 'es' | 'it';

export type StoryCefrBand = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type StoryTimeOfDay = 'morning' | 'afternoon' | 'sunset' | 'night' | 'rain';

export type NpcMood = 'friendly' | 'surprised' | 'happy' | 'serious' | 'laughing';

export type WordArticleGender =
  | 'masc'
  | 'fem'
  | 'neut'
  | 'plural'
  | 'verb'
  | 'phrase'
  | 'prep'
  | 'adj';

export interface WordGloss {
  word: string;
  meaningAr: string;
  grammarBadge?: string;
  articleGender?: WordArticleGender;
  noteAr?: string;
}

export type WordGlossaryMap = Record<string, Omit<WordGloss, 'word'>>;

export interface StoryCastMember {
  id: string;
  name: string;
  nameAr: string;
  roleAr: string;
  emoji: string;
  accentClass: string;
  initialMood: NpcMood;
  bioAr: string;
}

export interface StoryMemoryCallback {
  choiceKey: string;
  expectedTag?: string;
  callbackText: string;
  callbackTranslationAr: string;
  badgeAr?: string;
}

export interface StoryDialogueBeat {
  id: string;
  kind: 'dialogue';
  castId?: string;
  mood?: NpcMood;
  isKeyLine?: boolean;
  memoryCallback?: StoryMemoryCallback;
  speakerName: string;
  speakerRoleAr: string;
  speakerEmoji: string;
  side: 'npc' | 'player' | 'narrator';
  text: string;
  translationAr: string;
  culturalTipAr?: string;
  glossary?: WordGlossaryMap;
}

export interface StoryChoiceOption {
  id: string;
  text: string;
  translationAr: string;
  isCorrect: boolean;
  trustDelta: number;
  reactionTarget: string;
  reactionAr: string;
  reactionMood?: NpcMood;
  coachHintAr?: string;
  memoryTag?: string;
  glossary?: WordGlossaryMap;
}

export interface StoryChoiceBeat {
  id: string;
  kind: 'choice';
  castId?: string;
  mood?: NpcMood;
  promptAr: string;
  speakerName: string;
  speakerEmoji: string;
  contextText: string;
  contextTranslationAr: string;
  choiceKey: string;
  options: StoryChoiceOption[];
}

export interface StoryForgeTile {
  id: string;
  text: string;
  articleGender?: WordArticleGender;
  grammarBadge?: string;
}

export interface StoryForgeBeat {
  id: string;
  kind: 'forge';
  castId?: string;
  speakerName: string;
  speakerEmoji: string;
  promptAr: string;
  targetSentence: string;
  translationAr: string;
  correctOrder: string[];
  tiles: StoryForgeTile[];
  distractorHintAr: string;
  successReactionTarget: string;
  successReactionAr: string;
  xpBonus: number;
  bondDelta: number;
  glossary?: WordGlossaryMap;
}

export type StoryPropType =
  | 'baggage_tag'
  | 'metro_ticket'
  | 'cafe_pharmacy'
  | 'rental_email'
  | 'presentation'
  | 'contract_agenda';

export interface StoryPropField {
  id: string;
  labelTarget: string;
  labelAr: string;
  value: string;
  isClue?: boolean;
  revealHintAr: string;
}

export interface StoryPropOption {
  id: string;
  text: string;
  translationAr: string;
  isCorrect: boolean;
  feedbackAr: string;
  reactionTarget?: string;
  reactionAr?: string;
}

export interface StoryPropBeat {
  id: string;
  kind: 'prop';
  castId?: string;
  propType: StoryPropType;
  titleAr: string;
  titleTarget: string;
  badgeCode: string;
  promptAr: string;
  fields: StoryPropField[];
  options: StoryPropOption[];
  xpBonus: number;
  bondDelta: number;
  glossary?: WordGlossaryMap;
}

export interface StoryCulturalTrapOption {
  id: string;
  text: string;
  literalTrapAr: string;
  isNatural: boolean;
  explanationAr: string;
}

export interface StoryCulturalTrapBeat {
  id: string;
  kind: 'cultural_trap';
  castId?: string;
  speakerName: string;
  speakerEmoji: string;
  egyptianThoughtAr: string;
  promptAr: string;
  options: StoryCulturalTrapOption[];
  badgeLabelAr?: string;
  xpReward: number;
  bondDelta: number;
  glossary?: WordGlossaryMap;
}

export type StoryBeat =
  | StoryDialogueBeat
  | StoryChoiceBeat
  | StoryForgeBeat
  | StoryPropBeat
  | StoryCulturalTrapBeat;

export interface StoryEpisode {
  id: string;
  lang: StoryLanguage;
  band: StoryCefrBand;
  episodeNumber: number;
  titleAr: string;
  titleTarget: string;
  locationAr: string;
  locationTarget: string;
  timeOfDayAr: string;
  timeOfDay: StoryTimeOfDay;
  batteryPct: number;
  accentGradient: string;
  synopsisAr: string;
  xpReward: number;
  leadNpcName: string;
  leadNpcRoleAr: string;
  leadNpcEmoji: string;
  leadCastId: string;
  castIds: string[];
  glossary: WordGlossaryMap;
  beats: StoryBeat[];
}

export interface StorySeason {
  lang: StoryLanguage;
  cityAr: string;
  cityTarget: string;
  flag: string;
  ttsLang: string;
  taglineAr: string;
  accentGradient: string;
  cast: StoryCastMember[];
  episodes: StoryEpisode[];
}

export interface CompletedEpisodeRecord {
  completedAt: number;
  bestTrust: number;
  xpEarned: number;
}

export interface StoryProgressState {
  completedEpisodes: Record<string, CompletedEpisodeRecord>;
  rememberedChoices: Record<string, string>;
  castBonds: Record<string, number>;
  culturalSaves: string[];
  totalXp: number;
  freeBrowseUnlocked: boolean;
  lastPlayedLang?: StoryLanguage;
  lastPlayedEpisodeId?: string;
  lastPlayedBeatIndex?: number;
}

export interface StoryJournalEntry {
  id: string;
  lang: StoryLanguage;
  cityAr: string;
  episodeId: string;
  episodeTitleAr: string;
  band: StoryCefrBand;
  word: string;
  cleanWord: string;
  meaningAr: string;
  grammarBadge?: string;
  articleGender?: WordArticleGender;
  quoteTarget: string;
  quoteAr?: string;
  savedAt: number;
}
