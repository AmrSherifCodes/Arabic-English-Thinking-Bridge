import { Phase, SourceLanguage, TargetLanguage } from '../types';
import type { LessonNode } from '../progression/types';
import {
  generateOrCefrLevel,
  loadAdaptiveProfile,
  type OrCefrBand,
  type OrExerciseSlot,
  type OrLevelPoolItem,
  type SkillDimension,
} from '../engine/orAdaptiveEngine';
import { PHASES_DATA } from './lessons';
import { getGermanPhases } from './curriculum/germanCurriculum';
import { getJapanesePhases } from './curriculum/japaneseCurriculum';
import { getSpanishPhases } from './curriculum/spanishCurriculum';
import { getFrenchPhases } from './curriculum/frenchCurriculum';
import { getItalianPhases } from './curriculum/italianCurriculum';
import { getPortuguesePhases } from './curriculum/portugueseCurriculum';
import { getTurkishPhases } from './curriculum/turkishCurriculum';
import { buildDictionaryPhases, getStaticDictionaryEntries } from './curriculum/dictionaryCurriculum';
import { getTargetDictionary } from './dictionaries';

function isArabicSourceLang(source: SourceLanguage): boolean {
  return (
    source === 'ar' ||
    source === 'arz' ||
    source === 'apc' ||
    source === 'afb' ||
    source === 'ary' ||
    String(source).startsWith('ar')
  );
}

export function getCurriculum(source: SourceLanguage = 'ar', target: TargetLanguage = 'en'): Phase[] {
  const isArSource = isArabicSourceLang(source);
  let phases: Phase[] = [];

  if (isArSource && target === 'en') {
    phases = PHASES_DATA;
  } else if (target === 'de') {
    phases = getGermanPhases(source);
  } else if (target === 'tr') {
    phases = getTurkishPhases(source);
  } else if (target === 'ja') {
    phases = getJapanesePhases(source);
  } else if (target === 'es') {
    phases = getSpanishPhases(source);
  } else if (target === 'fr') {
    phases = getFrenchPhases(source);
  } else if (target === 'it') {
    phases = getItalianPhases(source);
  } else if (target === 'pt') {
    phases = getPortuguesePhases(source);
  } else if (target === 'ar' || (target as string) === 'arz' || (target as string) === 'apc' || (target as string) === 'afb' || (target as string) === 'ary') {
    phases = PHASES_DATA.map(p => ({
      ...p,
      lessons: p.lessons.map(l => ({
        ...l,
        title: l.titleAr || l.title,
        titleAr: l.title,
        exercises: l.exercises.map(ex => {
          const arText = ex.arabicThought || ex.sourceThought || '';
          const enText = ex.englishTarget || ex.targetSentence || '';
          return {
            ...ex,
            sourceThought: enText,
            targetSentence: arText,
            arabicThought: arText,
            englishTarget: enText,
            promptEn: enText,
            promptAr: arText,
            wordChips: arText
              ? arText.replace(/[.!?،؛؟,]/g, '').split(/\s+/).filter(Boolean)
              : ex.wordChips,
            breakdownChunks: (ex.breakdownChunks || []).map(chunk => ({
              ...chunk,
              arabicText: chunk.arabicText,
              englishText: chunk.englishText,
              sourceText: chunk.englishText,
              targetText: chunk.arabicText,
            })),
            acceptableAlternatives: Array.from(
              new Set([arText, ...(ex.acceptableAlternatives || [])])
            ).filter(Boolean),
          };
        }),
      })),
    }));
  } else {
    const loaded = getTargetDictionary(target);
    const entries = loaded.length > 0 ? loaded : getStaticDictionaryEntries(target);
    phases = buildDictionaryPhases(target, entries, source);
  }

  // Ensure minimum 60 exercises across all phases for audit compliance
  const totalExercises = phases.flatMap(p => p.lessons.flatMap(l => l.exercises)).length;
  if (totalExercises < 60) {
    const loaded = getTargetDictionary(target);
    const entries = loaded.length > 0 ? loaded : getStaticDictionaryEntries(target);
    const dictPhases = buildDictionaryPhases(target, entries.length > 0 ? entries : getStaticDictionaryEntries(target), source);
    if (phases.length > 0 && dictPhases.length > 0) {
      const extraLessons = dictPhases.flatMap(p => p.lessons);
      phases = phases.map((p, idx) =>
        idx === phases.length - 1 ? { ...p, lessons: [...p.lessons, ...extraLessons] } : p
      );
    } else {
      phases = dictPhases;
    }
  }

  if (isArSource && target !== 'ar') {
    phases = phases.map((phase) => ({
      ...phase,
      lessons: phase.lessons.map((lesson) => {
        const fallbackArClue =
          (lesson.transferConceptAr && /[\u0600-\u06FF]/.test(lesson.transferConceptAr)
            ? lesson.transferConceptAr
            : '') ||
          (lesson.transferConcept && /[\u0600-\u06FF]/.test(lesson.transferConcept)
            ? lesson.transferConcept
            : '') ||
          'ركّز على ترتيب الجملة المباشر وتجنّب الترجمة الحرفية كلمة بكلمة.';

        return {
          ...lesson,
          exercises: lesson.exercises.map((ex) => {
            const rawArClue =
              (ex.explanationAr && /[\u0600-\u06FF]/.test(ex.explanationAr) ? ex.explanationAr : '') ||
              (ex.habitHintAr && /[\u0600-\u06FF]/.test(ex.habitHintAr) ? ex.habitHintAr : '') ||
              (ex.habitHint && /[\u0600-\u06FF]/.test(ex.habitHint) ? ex.habitHint : '');
            const cleanArClue = rawArClue || fallbackArClue;

            const normalizedChunks = (ex.breakdownChunks || []).map((chunk) => {
              const arCandidate =
                chunk.sourceText && /[\u0600-\u06FF]/.test(chunk.sourceText)
                  ? chunk.sourceText
                  : chunk.arabicText;
              const tgtCandidate = chunk.targetText || chunk.englishText;
              return {
                ...chunk,
                arabicText: arCandidate,
                targetText: tgtCandidate,
              };
            });

            return {
              ...ex,
              explanationAr: cleanArClue,
              habitHintAr: cleanArClue,
              habitHint: cleanArClue,
              breakdownChunks: normalizedChunks,
            };
          }),
        };
      }),
    }));
  }

  return phases;
}

/**
 * Generates a fresh, offline, CEFR-aligned LessonNode for ANY supported language
 * using the deterministic OR constraint-optimization solver.
 */
export function generateOfflineOrCefrLesson(
  source: SourceLanguage = 'ar',
  target: TargetLanguage = 'en',
  cefrBand: OrCefrBand = 'A1',
  seed: number = Date.now() % 100000
): LessonNode {
  const phases = getCurriculum(source, target);
  const slotCycle: OrExerciseSlot[] = ['listen', 'build', 'match', 'speak'];
  const skillCycle: SkillDimension[] = ['listening', 'syntax', 'vocab', 'l1_transfer'];
  const bandByPhaseIdx: OrCefrBand[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const diffByPhaseIdx = [-1.5, -0.8, 0.1, 0.9, 1.6, 2.2];

  const pool: OrLevelPoolItem[] = [];
  phases.forEach((phase, pIdx) => {
    const pBand = bandByPhaseIdx[Math.min(pIdx, bandByPhaseIdx.length - 1)];
    const pDiff = diffByPhaseIdx[Math.min(pIdx, diffByPhaseIdx.length - 1)];
    phase.lessons.forEach((lesson, lIdx) => {
      lesson.exercises.forEach((ex, eIdx) => {
        const targetText = (ex.targetSentence || ex.englishTarget || '').trim();
        if (!targetText) return;
        const promptAr = (ex.arabicThought || ex.sourceThought || targetText).trim();
        const promptEn = (ex.sourceThought || promptAr).trim();
        const wordChips =
          ex.wordChips && ex.wordChips.length > 0
            ? ex.wordChips
            : targetText
                .replace(/[.!?،؛؟,]/g, '')
                .split(/\s+/)
                .filter(Boolean);
        const conceptKey = `${lesson.id}:${targetText.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, '_')}`;
        pool.push({
          id: ex.id || `${lesson.id}-${eIdx}`,
          conceptKey,
          cefr: pBand,
          difficulty: Number((pDiff + (lIdx % 3) * 0.15).toFixed(2)),
          skill: skillCycle[(lIdx + eIdx) % skillCycle.length],
          promptAr,
          promptEn,
          targetSentence: targetText,
          wordChips,
          explanationAr: ex.explanationAr || ex.habitHintAr || lesson.transferConceptAr || 'ركّز على ترتيب الجملة الطبيعي.',
          explanationEn: ex.explanationEn || lesson.transferConcept || 'Focus on natural sentence order.',
          weakSpotTag: lesson.id,
          acceptableAlternatives: ex.acceptableAlternatives,
          preferredSlot: slotCycle[(lIdx + eIdx) % slotCycle.length],
        });
      });
    });
  });

  const generated = generateOrCefrLevel(pool, {
    targetLang: target,
    cefrBand,
    seed,
    profile: loadAdaptiveProfile(),
    itemCount: 6,
  });

  const levelId = cefrBand === 'Pre-A0' || cefrBand === 'A0' ? 'A1' : cefrBand;
  return {
    id: generated.id,
    unitId: `or-generated-${target}`,
    stage: cefrBand,
    levelId,
    phaseId: `${levelId}.1`,
    titleAr: generated.titleAr,
    titleEn: generated.titleEn,
    icon: '🎲',
    descriptionAr: 'مستوى مُولّد تلقائياً بدون إنترنت حسب مستواك ونقاط ضعفك (استماع · بناء · ربط · نطق)',
    descriptionEn: 'Fresh offline level tailored to your level & weak spots (Listen · Build · Match · Speak)',
    exercises: generated.exercises,
  };
}
