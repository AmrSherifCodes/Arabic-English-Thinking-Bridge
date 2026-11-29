// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type {
  StoryBeat,
  StoryCastMember,
  StoryCefrBand,
  StoryChoiceBeat,
  StoryCulturalTrapBeat,
  StoryDialogueBeat,
  StoryEpisode,
  StoryForgeBeat,
  StoryMemoryCallback,
  StoryPropBeat,
  StorySeason,
  StoryTimeOfDay,
  WordGlossaryMap,
} from '../types';

export interface EpisodeEnhancement {
  timeOfDay: StoryTimeOfDay;
  leadCastId: string;
  castIds: string[];
  choiceCastMap?: Record<string, string>;
  memoryCallback?: StoryMemoryCallback;
  prop: StoryPropBeat;
  forge: StoryForgeBeat;
  culturalTrap: StoryCulturalTrapBeat;
  extraGlossary?: WordGlossaryMap;
}

export interface SeasonEnhancement {
  cast: StoryCastMember[];
  episodes: Record<StoryCefrBand, EpisodeEnhancement>;
}

/** Base season shape authored prior to cinematic enrichment. */
export type BaseStoryEpisode = Omit<StoryEpisode, 'timeOfDay' | 'leadCastId' | 'castIds' | 'beats'> & {
  beats: Array<StoryDialogueBeat | StoryChoiceBeat>;
};

export type BaseStorySeason = Omit<StorySeason, 'cast' | 'episodes'> & {
  episodes: BaseStoryEpisode[];
};

export function applySeasonEnhancements(
  base: BaseStorySeason,
  enhancement: SeasonEnhancement
): StorySeason {
  return {
    ...base,
    cast: enhancement.cast,
    episodes: base.episodes.map((ep) => {
      const enh = enhancement.episodes[ep.band];
      const mergedGlossary: WordGlossaryMap = {
        ...ep.glossary,
        ...(enh.extraGlossary ?? {}),
      };

      const enrichedBaseBeats: StoryBeat[] = ep.beats.map((b) => {
        if (b.kind === 'choice') {
          const castId = enh.choiceCastMap?.[b.id] ?? enh.leadCastId;
          return {
            ...b,
            castId,
            mood: b.mood ?? 'friendly',
            options: b.options.map((opt) => ({
              ...opt,
              reactionMood: opt.reactionMood ?? (opt.isCorrect ? 'happy' : 'laughing'),
            })),
          };
        }
        return {
          ...b,
          castId: b.castId ?? (b.side === 'npc' ? enh.leadCastId : undefined),
          mood: b.mood ?? 'friendly',
        };
      });

      // Attach memory callback to the first NPC dialogue beat (or first dialogue beat) in A1-C1
      if (enh.memoryCallback) {
        const targetIdx = enrichedBaseBeats.findIndex(
          (b) => b.kind === 'dialogue' && b.side === 'npc'
        );
        const fallbackIdx = targetIdx >= 0 ? targetIdx : enrichedBaseBeats.findIndex((b) => b.kind === 'dialogue');
        if (fallbackIdx >= 0) {
          const targetBeat = enrichedBaseBeats[fallbackIdx];
          if (targetBeat.kind === 'dialogue') {
            enrichedBaseBeats[fallbackIdx] = {
              ...targetBeat,
              isKeyLine: true,
              memoryCallback: enh.memoryCallback,
            };
          }
        }
      }

      // Weave the 3 new playable beats cleanly alongside existing dialogue & choices:
      // [dialogue1, dialogue2, choice1] -> PROP -> [dialogue3, choice2] -> FORGE -> [dialogue4, CULTURAL_TRAP] -> [choice3]
      const out: StoryBeat[] = [];
      let choiceCount = 0;
      let propInserted = false;
      let forgeInserted = false;
      let trapInserted = false;

      for (const beat of enrichedBaseBeats) {
        if (beat.kind === 'choice') {
          choiceCount += 1;
          if (choiceCount === 3 && !trapInserted) {
            out.push(enh.culturalTrap);
            trapInserted = true;
          }
          out.push(beat);
          if (choiceCount === 1 && !propInserted) {
            out.push(enh.prop);
            propInserted = true;
          } else if (choiceCount === 2 && !forgeInserted) {
            out.push(enh.forge);
            forgeInserted = true;
          }
        } else {
          out.push(beat);
        }
      }

      if (!propInserted) out.push(enh.prop);
      if (!forgeInserted) out.push(enh.forge);
      if (!trapInserted) out.push(enh.culturalTrap);

      return {
        ...ep,
        timeOfDay: enh.timeOfDay,
        leadCastId: enh.leadCastId,
        castIds: enh.castIds,
        glossary: mergedGlossary,
        beats: out,
      };
    }),
  };
}
