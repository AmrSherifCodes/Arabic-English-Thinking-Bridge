// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * 100% Offline Multilingual Chess Voice Command Parser.
 * Parses natural spoken or typed commands in English & Arabic
 * (e.g. "pawn to e4", "knight f3", "e2 to e4", "بيدق e4", "حصان f3")
 * and matches them against the current board's legal moves.
 */

import { getAllLegalMoves, type Board, type ChessMove, type PieceType, type Square } from './chessEngine';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

const PIECE_ALIASES: ReadonlyArray<{ type: PieceType; patterns: readonly string[] }> = [
  { type: 'k', patterns: ['king', 'ملك', 'الملك', 'شاه', 'könig', 'roi', 'rey', 're', 'şah'] },
  { type: 'q', patterns: ['queen', 'وزير', 'الوزير', 'ملكة', 'الملكة', 'dame', 'reine', 'reina', 'regina', 'vezir'] },
  { type: 'r', patterns: ['rook', 'castle', 'رخ', 'الرخ', 'طابية', 'الطابية', 'قلعة', 'turm', 'tour', 'torre', 'kale'] },
  { type: 'b', patterns: ['bishop', 'فيل', 'الفيل', 'läufer', 'fou', 'alfil', 'alfiere', 'fil'] },
  { type: 'n', patterns: ['knight', 'horse', 'حصان', 'الحصان', 'فارس', 'springer', 'cavalier', 'caballo', 'cavallo', 'at'] },
  { type: 'p', patterns: ['pawn', 'بيدق', 'البيدق', 'عسكري', 'العسكري', 'bauer', 'pion', 'peón', 'pedone', 'piyon'] },
];

const SPOKEN_FILE_MAP: Record<string, string> = {
  alpha: 'a', bravo: 'b', charlie: 'c', delta: 'd', echo: 'e', foxtrot: 'f', golf: 'g', hotel: 'h',
  hey: 'a', bee: 'b', see: 'c', sea: 'c', dee: 'd', tea: 'd', gee: 'g', age: 'h',
};

const SPOKEN_RANK_MAP: Record<string, string> = {
  one: '1', two: '2', to: '2', too: '2', three: '3', four: '4', for: '4', five: '5', six: '6', seven: '7', eight: '8',
  واحد: '1', اثنين: '2', اتنين: '2', ثلاثة: '3', تلاتة: '3', أربعة: '4', اربعة: '4', خمسة: '5', ستة: '6', سبعة: '7', ثمانية: '8', تمانية: '8',
};

export function squareToAlgebraic(sq: Square): string {
  return `${FILES[sq.c]}${8 - sq.r}`;
}

export function algebraicToSquare(code: string): Square | null {
  const clean = code.trim().toLowerCase();
  if (!/^[a-h][1-8]$/.test(clean)) return null;
  const c = FILES.indexOf(clean[0] as (typeof FILES)[number]);
  const r = 8 - Number(clean[1]);
  if (c < 0 || r < 0 || r > 7) return null;
  return { r, c };
}

function detectPieceType(normalized: string): PieceType | null {
  for (const entry of PIECE_ALIASES) {
    for (const pat of entry.patterns) {
      if (normalized.includes(pat)) return entry.type;
    }
  }
  return null;
}

function extractSquares(raw: string): Square[] {
  const lowered = raw.toLowerCase().replace(/[,.;!?]/g, ' ');
  const found: Square[] = [];

  // 1. Direct algebraic tokens like "e4", "f3", "e2"
  const directMatches = lowered.match(/\b[a-h][1-8]\b/g) ?? [];
  for (const m of directMatches) {
    const sq = algebraicToSquare(m);
    if (sq) found.push(sq);
  }
  if (found.length > 0) return found;

  // 2. Spoken separated tokens like "e 4", "echo four", "f 3"
  const tokens = lowered.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const f = /^[a-h]$/.test(tokens[i]) ? tokens[i] : SPOKEN_FILE_MAP[tokens[i]];
    const r = /^[1-8]$/.test(tokens[i + 1]) ? tokens[i + 1] : SPOKEN_RANK_MAP[tokens[i + 1]];
    if (f && r) {
      const sq = algebraicToSquare(`${f}${r}`);
      if (sq) {
        found.push(sq);
        i += 1;
      }
    }
  }
  return found;
}

export interface ParsedVoiceMoveResult {
  move: ChessMove | null;
  pieceType: PieceType | null;
  targetSquare: Square | null;
  reason?: 'no_square' | 'illegal_move';
}

/**
 * Resolve a spoken or typed chess move into a legal White move on the current board.
 */
export function parseChessVoiceCommand(board: Board, rawCommand: string): ParsedVoiceMoveResult {
  const normalized = rawCommand.trim().toLowerCase();
  const pieceType = detectPieceType(normalized);
  const squares = extractSquares(normalized);

  if (squares.length === 0) {
    return { move: null, pieceType, targetSquare: null, reason: 'no_square' };
  }

  const legalMoves = getAllLegalMoves(board, 'w');

  const getMovePieceType = (move: ChessMove): PieceType | null =>
    board[move.from.r]?.[move.from.c]?.type ?? null;

  // Case A: Explicit from -> to (e.g. "e2 to e4")
  if (squares.length >= 2) {
    const fromSq = squares[0];
    const toSq = squares[squares.length - 1];
    const exact = legalMoves.find(
      (m) => m.from.r === fromSq.r && m.from.c === fromSq.c && m.to.r === toSq.r && m.to.c === toSq.c
    );
    if (exact) {
      return { move: exact, pieceType: getMovePieceType(exact), targetSquare: toSq };
    }
  }

  // Case B: Piece + destination square (e.g. "knight to f3", "pawn e4", "حصان f3")
  const dest = squares[squares.length - 1];
  const candidates = legalMoves.filter((m) => m.to.r === dest.r && m.to.c === dest.c);
  if (candidates.length === 0) {
    return { move: null, pieceType, targetSquare: dest, reason: 'illegal_move' };
  }

  if (pieceType) {
    const byPiece = candidates.find((m) => getMovePieceType(m) === pieceType);
    if (byPiece) return { move: byPiece, pieceType: getMovePieceType(byPiece), targetSquare: dest };
  }

  // Default to pawn if unspecified and a pawn can reach dest, otherwise first legal candidate
  const pawnCandidate = candidates.find((m) => getMovePieceType(m) === 'p');
  const chosen = pawnCandidate ?? candidates[0];
  return { move: chosen, pieceType: getMovePieceType(chosen), targetSquare: dest };
}
