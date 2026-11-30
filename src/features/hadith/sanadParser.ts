// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Deterministic Arabic Sanad / Matn Splitter for Sahih al-Bukhari.
 *
 * CRITICAL INVARIANT:
 * This parser NEVER alters, paraphrases, or fabricates a single character of the original hadith text.
 * It maps diacritic-insensitive anchor & connector matches back to exact character offsets in the
 * original vocalized string so display views can cleanly separate the Sanad (chain) and Matn (core text).
 */

export interface SanadNode {
  index: number;
  connector: string;
  narrator: string;
  isCompanion: boolean;
}

export interface ParsedHadith {
  /** Exact, unedited verbatim Arabic hadith text. */
  originalText: string;
  /** True when a standard prophetic attribution anchor cleanly splits Sanad from Matn. */
  hasSplit: boolean;
  /** Opening narration chain slice (verbatim substring from originalText). */
  sanadText: string;
  /** Core hadith text starting at the prophetic attribution anchor (or full text if unsplit). */
  matnText: string;
  /** Normalized prophetic anchor that triggered the split, or null when unsplit. */
  anchorMatched: string | null;
  /** Ordered narrator nodes from Imam al-Bukhari's teacher up to the Companion. */
  narrators: SanadNode[];
  /** Extracted Companion name for the quick badge, if detected. */
  companion: string | null;
}

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200E\u200F\u202A-\u202E\uFEFF]/g;

/**
 * Normalizes Arabic text for diacritic-insensitive search and anchor matching.
 */
export function normalizeArabicForHadithSearch(input: string): string {
  if (!input) return '';
  return input
    .replace(DIACRITICS_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[،؛:.؟!«»"()\[\]{}ـ\-—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

interface NormalizedMap {
  normalized: string;
  /** Maps each character index in `normalized` back to its exact index in `original`. */
  origIndex: number[];
}

function normalizeChar(ch: string): string | null {
  // Skip Arabic diacritics, tatweel, and directional marks
  if (/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200E\u200F\u202A-\u202E\uFEFF]/.test(ch)) {
    return null;
  }
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  if (ch === 'ة') return 'ه';
  if (ch === 'ى') return 'ي';
  if (ch === 'ؤ') return 'و';
  if (ch === 'ئ') return 'ي';
  return ch;
}

function buildNormalizedIndexMap(original: string): NormalizedMap {
  const chars: string[] = [];
  const origIndex: number[] = [];

  for (let i = 0; i < original.length; i += 1) {
    const mapped = normalizeChar(original[i]);
    if (mapped !== null) {
      chars.push(mapped);
      origIndex.push(i);
    }
  }

  return {
    normalized: chars.join(''),
    origIndex,
  };
}

/**
 * Standard prophetic attribution anchors (normalized form, diacritic-free).
 * Optional leading conjunctions (ف / و) are permitted when immediately preceded by whitespace or punctuation.
 */
const PROPHETIC_ANCHOR_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'قال رسول الله', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?قال\s+رسول\s+الله/g },
  { label: 'سمعت رسول الله', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?سمعت\s+رسول\s+الله/g },
  { label: 'عن النبي', regex: /(?:^|[\s،,:؛\-—])عن\s+النبي/g },
  { label: 'أن رسول الله', regex: /(?:^|[\s،,:؛\-—])ان\s+رسول\s+الله/g },
  { label: 'أن النبي', regex: /(?:^|[\s،,:؛\-—])ان\s+النبي/g },
  { label: 'سئل النبي', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?سول\s+النبي/g },
  { label: 'سئل النبي', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?سيل\s+النبي/g },
  { label: 'كان النبي', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?كان\s+النبي/g },
  { label: 'قال النبي', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?قال\s+النبي/g },
  { label: 'سمعت النبي', regex: /(?:^|[\s،,:؛\-—])(?:[فو])?سمعت\s+النبي/g },
  { label: 'عن رسول الله', regex: /(?:^|[\s،,:؛\-—])عن\s+رسول\s+الله/g },
];

/**
 * Narration connectors inside the Sanad chain (normalized form).
 */
const SANAD_CONNECTOR_REGEX =
  /(?:^|[\s،,:؛\-—])(حدثنا|حدثني|اخبرنا|اخبرني|انبانا|انباني|عن|قال|سمعت)(?=\s|$)/g;

const EDGE_PUNCTUATION_REGEX = /^[\s،,:؛.\-—–"«»()\[\]ـ]+|[\s،,:؛.\-—–"«»()\[\]ـ]+$/g;
const HONORIFIC_REGEX =
  /\s*(?:ـ\s*)?(?:رض[يى]\s+الله\s+(?:تعال[يى]\s+)?عن(?:ه|ها|هما|هم)|عليه\s+السلام|صل[يى]\s+الله\s+عليه\s+وسلم)(?:\s*ـ)?/;

function cleanDisplayFragment(raw: string): string {
  return raw.replace(EDGE_PUNCTUATION_REGEX, '').replace(/\s+/g, ' ').trim();
}

function cleanCompanionBadge(rawNarrator: string): string {
  // Strip honorifics (e.g., رضي الله عنه / عنها) and anything following them
  const { normalized, origIndex } = buildNormalizedIndexMap(rawNarrator);
  const honorificMatch = normalized.match(HONORIFIC_REGEX);
  let trimmed = rawNarrator;
  if (honorificMatch && typeof honorificMatch.index === 'number') {
    const cutAt = origIndex[honorificMatch.index];
    if (typeof cutAt === 'number' && cutAt > 2) {
      trimmed = rawNarrator.slice(0, cutAt);
    }
  }
  // Split cleanly before أن / أنه / أنها / قال / قالت / يقول / على المنبر / سأل / كان (using Arabic-safe boundary)
  const normTrimmed = buildNormalizedIndexMap(trimmed);
  const trailingClause = normTrimmed.normalized.match(
    /(?:^|[\s،,:؛.\-—–])(?:ان|انه|انها|انهم|قال|قالت|فقال|فقالت|يقول|تقول|علي\s+المنبر|سال|سالت|سمع|سمعت|كان|كانت|اخبر|اخبرت|حدث|حدثت)(?=$|[\s،,:؛.\-—–"«»()\[\]])/
  );
  if (trailingClause && typeof trailingClause.index === 'number') {
    const cutAt = normTrimmed.origIndex[trailingClause.index];
    if (typeof cutAt === 'number' && cutAt > 2) {
      trimmed = trimmed.slice(0, cutAt);
    }
  }
  const cleaned = cleanDisplayFragment(trimmed);
  return cleaned || cleanDisplayFragment(rawNarrator);
}

function parseSanadChain(sanadText: string): SanadNode[] {
  if (!sanadText.trim()) return [];
  const { normalized, origIndex } = buildNormalizedIndexMap(sanadText);

  const matches: Array<{
    connectorStartOrig: number;
    connectorEndOrig: number;
    connectorText: string;
    normalizedConnector: string;
  }> = [];

  SANAD_CONNECTOR_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null = SANAD_CONNECTOR_REGEX.exec(normalized);
  while (m !== null) {
    const fullMatch = m[0];
    const token = m[1];
    const tokenOffsetInFull = fullMatch.lastIndexOf(token);
    const normStart = m.index + tokenOffsetInFull;
    const normEnd = normStart + token.length;

    const startOrig = origIndex[normStart];
    const endOrig =
      normEnd < origIndex.length ? origIndex[normEnd] : sanadText.length;

    if (typeof startOrig === 'number' && typeof endOrig === 'number') {
      matches.push({
        connectorStartOrig: startOrig,
        connectorEndOrig: endOrig,
        connectorText: cleanDisplayFragment(sanadText.slice(startOrig, endOrig)),
        normalizedConnector: token,
      });
    }
    m = SANAD_CONNECTOR_REGEX.exec(normalized);
  }

  if (matches.length === 0) return [];

  const nodes: SanadNode[] = [];
  for (let i = 0; i < matches.length; i += 1) {
    const current = matches[i];
    const nextStartOrig =
      i + 1 < matches.length ? matches[i + 1].connectorStartOrig : sanadText.length;
    const rawNarrator = sanadText.slice(current.connectorEndOrig, nextStartOrig);
    const cleanedNarrator = cleanDisplayFragment(rawNarrator);

    // Skip bridging "قال" / "قالت" connectors that have no narrator name before the next "حدثنا" / "أخبرنا"
    if (!cleanedNarrator || cleanedNarrator.length < 2) {
      continue;
    }

    // Skip non-name discourse fragments like "أنه" or "أنها"
    const normNarrator = normalizeArabicForHadithSearch(cleanedNarrator);
    if (
      normNarrator === 'انه' ||
      normNarrator === 'انها' ||
      normNarrator === 'انهم' ||
      normNarrator === 'يقول' ||
      normNarrator === 'تقول'
    ) {
      continue;
    }

    nodes.push({
      index: nodes.length + 1,
      connector: current.connectorText,
      narrator: cleanedNarrator,
      isCompanion: false,
    });
  }

  if (nodes.length > 0) {
    nodes[nodes.length - 1] = {
      ...nodes[nodes.length - 1],
      isCompanion: true,
    };
  }

  return nodes;
}

/**
 * Deterministically parses a verbatim Arabic hadith into Sanad + Matn + Narrator Chain
 * without modifying the original text.
 */
export function parseHadithSanadAndMatn(originalText: string): ParsedHadith {
  const safeOriginal = typeof originalText === 'string' ? originalText : '';
  const trimmedOriginal = safeOriginal.trim();

  if (!trimmedOriginal) {
    return {
      originalText: safeOriginal,
      hasSplit: false,
      sanadText: '',
      matnText: '',
      anchorMatched: null,
      narrators: [],
      companion: null,
    };
  }

  const { normalized, origIndex } = buildNormalizedIndexMap(safeOriginal);

  let earliestNormPos = Number.POSITIVE_INFINITY;
  let earliestOrigPos = -1;
  let matchedLabel: string | null = null;

  for (const anchor of PROPHETIC_ANCHOR_PATTERNS) {
    anchor.regex.lastIndex = 0;
    const m = anchor.regex.exec(normalized);
    if (m) {
      // Advance past any leading delimiter character captured by (?:^|[\s،,:؛\-—])
      let normStart = m.index;
      if (normStart < normalized.length && /[\s،,:؛\-—]/.test(normalized[normStart])) {
        normStart += 1;
      }
      if (normStart < earliestNormPos) {
        const mappedOrig = origIndex[normStart];
        if (typeof mappedOrig === 'number') {
          earliestNormPos = normStart;
          earliestOrigPos = mappedOrig;
          matchedLabel = anchor.label;
        }
      }
    }
  }

  // Only split if there is a meaningful opening Sanad before the prophetic anchor
  if (earliestOrigPos > 8 && matchedLabel) {
    const sanadText = safeOriginal.slice(0, earliestOrigPos).trim();
    const matnText = safeOriginal.slice(earliestOrigPos).trim();
    const narrators = parseSanadChain(sanadText);
    const companionNode = narrators.length > 0 ? narrators[narrators.length - 1] : null;
    const companion = companionNode ? cleanCompanionBadge(companionNode.narrator) : null;

    if (matnText.length > 0 && sanadText.length > 0) {
      return {
        originalText: safeOriginal,
        hasSplit: true,
        sanadText,
        matnText,
        anchorMatched: matchedLabel,
        narrators,
        companion,
      };
    }
  }

  // Fallback: no standard prophetic anchor found — render full verbatim text cleanly
  return {
    originalText: safeOriginal,
    hasSplit: false,
    sanadText: '',
    matnText: trimmedOriginal,
    anchorMatched: null,
    narrators: [],
    companion: null,
  };
}
