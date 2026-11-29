// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CAST_BOND,
  STORY_BANDS,
  STORY_CITY_META,
  STORY_JOURNAL_STORAGE_KEY,
  STORY_LANGUAGES,
  STORY_PROGRESS_STORAGE_KEY,
  adjustCastBond,
  createEmptyStoryProgress,
  extractEpisodeKeySentences,
  getCastBond,
  getCityPassportStamps,
  getTotalPassportStamps,
  groupJournalEntries,
  isEpisodeUnlocked,
  isWordInJournal,
  loadStoryJournal,
  loadStoryProgress,
  loadStorySeason,
  markEpisodeCompleted,
  recordCulturalTrapSave,
  recordStoryChoice,
  removeJournalEntry,
  resolveStoryLanguage,
  toggleJournalWord,
  tokenizeDialogueLine,
  updateLastPlayedScene,
} from './storyEngine';
import type { StoryCefrBand, StoryPropType } from './types';

type TestRunnerFn = (name: string, fn: () => void | Promise<void>) => unknown;
const runner = process.env.VITEST ? await import('vitest') : await import('node:test');
const describe: TestRunnerFn = runner.describe as TestRunnerFn;
const it: TestRunnerFn = runner.it as TestRunnerFn;

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

const EXPECTED_PROP_BY_BAND: Record<StoryCefrBand, StoryPropType> = {
  A0: 'baggage_tag',
  A1: 'metro_ticket',
  A2: 'cafe_pharmacy',
  B1: 'rental_email',
  B2: 'presentation',
  C1: 'contract_agenda',
};

describe('Interactive Story Mode ("رحلة المسافر") across Top 5 Languages (A0 → C1)', () => {
  it('lazy-loads all 5 languages (DE, EN, FR, ES, IT) with 3 recurring cast, 6 episodes each, and all 4 playable mechanics', async () => {
    assert.deepEqual([...STORY_LANGUAGES], ['de', 'en', 'fr', 'es', 'it']);
    assert.deepEqual([...STORY_BANDS], ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']);

    let totalEpisodes = 0;

    for (const lang of STORY_LANGUAGES) {
      const season = await loadStorySeason(lang);
      assert.equal(season.lang, lang);
      assert.equal(season.episodes.length, 6, `${lang} must have exactly 6 episodes`);
      assert.equal(season.ttsLang, STORY_CITY_META[lang].ttsLang);
      assert.equal(season.cast.length, 3, `${lang} must have a 3-character recurring cast`);

      const castIds = new Set(season.cast.map((c) => c.id));
      const seenChoiceKeys = new Set<string>();

      for (let i = 0; i < STORY_BANDS.length; i += 1) {
        const expectedBand = STORY_BANDS[i];
        const ep = season.episodes[i];
        assert.equal(ep.band, expectedBand, `${lang} episode ${i + 1} must match ${expectedBand}`);
        assert.equal(ep.id, `${lang}-${expectedBand}`);
        assert.ok(ep.titleAr.length > 0);
        assert.ok(ep.titleTarget.length > 0);
        assert.ok(castIds.has(ep.leadCastId), `${ep.id} leadCastId must exist in season.cast`);
        assert.ok(Object.keys(ep.glossary).length > 0, `${ep.id} must have word glosses`);
        assert.ok(['morning', 'afternoon', 'sunset', 'night', 'rain'].includes(ep.timeOfDay));

        // 1. Branching Social Choice beats
        const choices = ep.beats.filter((b) => b.kind === 'choice');
        assert.ok(
          choices.length >= 3 && choices.length <= 4,
          `${ep.id} must have 3-4 interactive choice beats (found ${choices.length})`
        );

        for (const choice of choices) {
          assert.equal(choice.kind, 'choice');
          seenChoiceKeys.add(choice.choiceKey);
          assert.ok(choice.options.length >= 3, `${choice.id} must have 3 options`);
          const correctOpts = choice.options.filter((o) => o.isCorrect);
          const wrongOpts = choice.options.filter((o) => !o.isCorrect);
          assert.ok(correctOpts.length >= 1, `${choice.id} must have at least 1 correct option`);
          assert.ok(wrongOpts.length >= 1, `${choice.id} must have at least 1 awkward/wrong option`);
          for (const w of wrongOpts) {
            assert.ok(w.reactionTarget.length > 0, `${w.id} needs local NPC reaction`);
            assert.ok(
              w.coachHintAr && w.coachHintAr.trim().length > 0,
              `${w.id} needs warm Egyptian Arabic coach hint`
            );
          }
        }

        // 2. Build-Your-Reply Forge beat
        const forges = ep.beats.filter((b) => b.kind === 'forge');
        assert.ok(forges.length >= 1, `${ep.id} must include at least 1 Build-Your-Reply Forge beat`);
        for (const forge of forges) {
          assert.equal(forge.kind, 'forge');
          assert.ok(forge.correctOrder.length >= 3, `${forge.id} must have >= 3 words`);
          const tileTexts = forge.tiles.map((t) => t.text);
          for (const word of forge.correctOrder) {
            assert.ok(tileTexts.includes(word), `${forge.id} missing tile for "${word}"`);
          }
          assert.ok(
            forge.tiles.some((t) => Boolean(t.articleGender || t.grammarBadge)),
            `${forge.id} must include grammar/article shields`
          );
        }

        // 3. Interactive Real-World Prop beat matching CEFR stage
        const props = ep.beats.filter((b) => b.kind === 'prop');
        assert.ok(props.length >= 1, `${ep.id} must include at least 1 Interactive Prop beat`);
        const prop = props[0];
        assert.equal(prop.kind, 'prop');
        assert.equal(
          prop.propType,
          EXPECTED_PROP_BY_BAND[expectedBand],
          `${ep.id} propType must match ${expectedBand}`
        );
        assert.ok(prop.fields.length >= 2, `${prop.id} must have >= 2 tappable prop fields`);
        assert.ok(prop.options.some((o) => o.isCorrect), `${prop.id} must have a correct answer`);
        assert.ok(prop.options.some((o) => !o.isCorrect), `${prop.id} must have a distractor`);

        // 4. Egyptian Cultural-Trap Save beat
        const traps = ep.beats.filter((b) => b.kind === 'cultural_trap');
        assert.ok(traps.length >= 1, `${ep.id} must include at least 1 Cultural-Trap Save beat`);
        const trap = traps[0];
        assert.equal(trap.kind, 'cultural_trap');
        assert.equal(trap.xpReward, 25, `${trap.id} cultural save must award +25 points`);
        assert.ok(trap.options.some((o) => o.isNatural), `${trap.id} needs natural idiom option`);
        assert.ok(trap.options.some((o) => !o.isNatural), `${trap.id} needs literal trap option`);

        // Memory callback verification for A1-C1
        if (i > 0) {
          const callbacks = ep.beats.filter(
            (b) => b.kind === 'dialogue' && Boolean(b.memoryCallback)
          );
          assert.ok(callbacks.length >= 1, `${ep.id} must include a cast memory callback`);
          const cb = callbacks[0];
          if (cb.kind === 'dialogue' && cb.memoryCallback) {
            assert.ok(
              seenChoiceKeys.has(cb.memoryCallback.choiceKey),
              `${ep.id} callback choiceKey "${cb.memoryCallback.choiceKey}" must match an earlier episode choice`
            );
          }
        }

        // Top 3 key sentences extraction check
        const top3 = extractEpisodeKeySentences(ep);
        assert.equal(top3.length, 3, `${ep.id} must extract 3 key sentences for finale review`);

        totalEpisodes += 1;
      }
    }

    assert.equal(totalEpisodes, 30, 'Must ship 30 complete episodes across 5 languages');
  });

  it('tokenizes German dialogue lines and resolves der/die/das article gender badges', async () => {
    const deSeason = await loadStorySeason('de');
    const a0 = deSeason.episodes[0];
    const tokens = tokenizeDialogueLine('Der Koffer und die Adresse sind im Handy.', a0.glossary, undefined, 'de');

    const derToken = tokens.find((t) => t.cleanWord === 'der');
    const dieToken = tokens.find((t) => t.cleanWord === 'die');
    const kofferToken = tokens.find((t) => t.cleanWord === 'koffer');
    const handyToken = tokens.find((t) => t.cleanWord === 'handy');

    assert.equal(derToken?.gloss?.articleGender, 'masc');
    assert.ok(derToken?.gloss?.grammarBadge?.includes('der'));
    assert.equal(dieToken?.gloss?.articleGender, 'fem');
    assert.equal(kofferToken?.gloss?.articleGender, 'masc');
    assert.equal(handyToken?.gloss?.articleGender, 'neut');
  });

  it('persists cast bonds (0-100%), cultural trap saves, passport stamps, resume state, and choice memory under tb.storyProgress.v1', () => {
    const storage = createMemoryStorage();
    let progress = createEmptyStoryProgress();

    // Fresh A0 learner: A0 open, A1+ locked
    assert.equal(isEpisodeUnlocked('de', 'A0', progress, 'A0'), true);
    assert.equal(isEpisodeUnlocked('de', 'A1', progress, 'A0'), false);
    assert.equal(isEpisodeUnlocked('de', 'B2', progress, 'A0'), false);

    // Placement at B1 unlocks A0..B1 automatically
    assert.equal(isEpisodeUnlocked('de', 'B1', progress, 'B1'), true);
    assert.equal(isEpisodeUnlocked('de', 'B2', progress, 'B1'), false);

    // Default cast bond & clamping
    assert.equal(getCastBond(progress, 'de_lukas'), DEFAULT_CAST_BOND);
    progress = adjustCastBond(progress, 'de_lukas', 80, storage).state;
    assert.equal(getCastBond(progress, 'de_lukas'), 100);
    progress = adjustCastBond(progress, 'de_lukas', -150, storage).state;
    assert.equal(getCastBond(progress, 'de_lukas'), 0);
    progress = adjustCastBond(progress, 'de_lukas', 45, storage).state;

    // Cultural trap save deduplication
    const firstTrap = recordCulturalTrapSave(progress, 'de-a0-trap', 25, storage);
    progress = firstTrap.state;
    assert.equal(firstTrap.isFirstSave, true);
    assert.equal(firstTrap.awardedXp, 25);

    const repeatTrap = recordCulturalTrapSave(progress, 'de-a0-trap', 25, storage);
    progress = repeatTrap.state;
    assert.equal(repeatTrap.isFirstSave, false);
    assert.equal(repeatTrap.awardedXp, 0);

    // Completing A0 unlocks A1 sequentially & adds passport stamp
    const completed = markEpisodeCompleted(progress, 'de-A0', 60, 90, storage);
    progress = completed.state;
    assert.equal(completed.isFirstCompletion, true);
    assert.equal(completed.awardedXp, 60);
    assert.equal(isEpisodeUnlocked('de', 'A1', progress, 'A0'), true);

    const stamps = getCityPassportStamps('de', progress);
    assert.equal(stamps[0].stamped, true);
    assert.equal(stamps[1].stamped, false);
    assert.equal(getTotalPassportStamps(progress), 1);

    // Record story memory choice & last played scene
    progress = recordStoryChoice(progress, 'de_a0_bag', 'polite_ber_report', storage);
    progress = updateLastPlayedScene(progress, 'de', 'de-A1', 4, storage);
    assert.ok(storage.getItem(STORY_PROGRESS_STORAGE_KEY));

    const reloaded = loadStoryProgress(storage);
    assert.equal(reloaded.totalXp, 85);
    assert.equal(reloaded.rememberedChoices['de_a0_bag'], 'polite_ber_report');
    assert.equal(reloaded.completedEpisodes['de-A0'].bestTrust, 90);
    assert.equal(getCastBond(reloaded, 'de_lukas'), 45);
    assert.equal(reloaded.lastPlayedLang, 'de');
    assert.equal(reloaded.lastPlayedEpisodeId, 'de-A1');
    assert.equal(reloaded.lastPlayedBeatIndex, 4);

    // Free-browse toggle unlocks C1 immediately
    assert.equal(isEpisodeUnlocked('it', 'C1', reloaded, 'A0', true), true);
  });

  it('persists Traveler Pocket Journal words under tb.storyJournal.v1 and groups them by city and episode', () => {
    const storage = createMemoryStorage();
    let entries = loadStoryJournal(storage);
    assert.equal(entries.length, 0);

    const saved = toggleJournalWord(
      entries,
      {
        lang: 'de',
        cityAr: 'برلين',
        episodeId: 'de-A0',
        episodeTitleAr: 'مكتب الحقائب المفقودة وأول فنجان قهوة',
        band: 'A0',
        word: 'Koffer',
        meaningAr: 'الحقيبة / الشنطة',
        grammarBadge: 'der Koffer · مذكر',
        articleGender: 'masc',
        quoteTarget: 'Mein Koffer ist weg.',
        quoteAr: 'شنطتي ضايعة.',
      },
      storage
    );
    entries = saved.entries;
    assert.equal(saved.saved, true);
    assert.equal(isWordInJournal(entries, 'de', 'Koffer'), true);
    assert.ok(storage.getItem(STORY_JOURNAL_STORAGE_KEY));

    const reloaded = loadStoryJournal(storage);
    assert.equal(reloaded.length, 1);
    const grouped = groupJournalEntries(reloaded);
    assert.equal(grouped.length, 1);
    assert.equal(grouped[0].lang, 'de');
    assert.equal(grouped[0].episodes[0].items[0].cleanWord, 'koffer');

    // Remove by ID
    const afterRemove = removeJournalEntry(reloaded, reloaded[0].id, storage);
    assert.equal(afterRemove.length, 0);
    assert.equal(isWordInJournal(afterRemove, 'de', 'Koffer'), false);
  });

  it('resolves unsupported target languages cleanly to English London season', () => {
    assert.equal(resolveStoryLanguage('de'), 'de');
    assert.equal(resolveStoryLanguage('fr'), 'fr');
    assert.equal(resolveStoryLanguage('es'), 'es');
    assert.equal(resolveStoryLanguage('it'), 'it');
    assert.equal(resolveStoryLanguage('ja'), 'en');
  });

  it('keeps Story Mode UI 100% Arabic-first without raw English dev jargon in visible copy', () => {
    const uiFiles = [
      'src/features/storyMode/StoryModeView.tsx',
      'src/features/storyMode/components/AtmosphericStageHeader.tsx',
      'src/features/storyMode/components/CharacterMedallion.tsx',
      'src/features/storyMode/components/InteractiveBeats.tsx',
      'src/features/storyMode/components/PassportHubHeader.tsx',
      'src/features/storyMode/components/PassportStampFinale.tsx',
      'src/features/storyMode/components/PocketJournalDrawer.tsx',
      'src/features/storyMode/components/ShadowingControls.tsx',
    ];

    for (const rel of uiFiles) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
      assert.equal(src.includes('0.85x'), false, `${rel} must use Arabic speed label instead of 0.85x`);
      assert.equal(src.includes('1.0x'), false, `${rel} must use Arabic speed label instead of 1.0x`);
      assert.equal(/\+\{[^}]*\}\s*XP/.test(src), false, `${rel} must use نقطة instead of XP`);
    }
  });
});
