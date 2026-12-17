// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type PieceColor = 'w' | 'b';
export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}

export type Board = (ChessPiece | null)[][]; // [row 0..7][col 0..7], row 0 is rank 8

export interface Square {
  r: number;
  c: number;
}

export interface ChessMove {
  from: Square;
  to: Square;
  captured?: ChessPiece | null;
}

export interface PieceVocab {
  type: PieceType;
  en: string;
  ar: string;
  ruleEn: string;
  ruleAr: string;
  value: number;
}

export const PIECE_VOCAB: Record<PieceType, PieceVocab> = {
  k: {
    type: 'k',
    en: 'King',
    ar: 'ملك',
    ruleEn: 'Moves 1 square in any direction. Protect him from Check!',
    ruleAr: 'يتحرك مربعاً واحداً في أي اتجاه — احمِه دائماً من كش ملك!',
    value: 900,
  },
  q: {
    type: 'q',
    en: 'Queen',
    ar: 'وزير',
    ruleEn: 'Moves any distance straight or diagonally.',
    ruleAr: 'يتحرك أي عدد من المربعات أفقياً أو رأسياً أو قطرياً.',
    value: 90,
  },
  r: {
    type: 'r',
    en: 'Rook',
    ar: 'طابية',
    ruleEn: 'Slides straight along rows and columns.',
    ruleAr: 'تتحرك في خطوط مستقيمة أفقياً ورأسياً.',
    value: 50,
  },
  b: {
    type: 'b',
    en: 'Bishop',
    ar: 'فيل',
    ruleEn: 'Slides diagonally on its starting square color.',
    ruleAr: 'يتحرك بشكل قطري (مائل) على نفس لون المربع.',
    value: 32,
  },
  n: {
    type: 'n',
    en: 'Knight',
    ar: 'حصان',
    ruleEn: 'Jumps in an L-shape (2 + 1) and can leap over pieces.',
    ruleAr: 'يقفز على شكل حرف L (خطوتين + خطوة) ويقدر يقفز فوق القطع.',
    value: 30,
  },
  p: {
    type: 'p',
    en: 'Pawn',
    ar: 'بيدق',
    ruleEn: 'Steps forward 1 square (2 on first move) and captures diagonally.',
    ruleAr: 'يتقدم مربعاً واحداً للأمام (مربعين أول مرة) ويأكل بشكل مائل.',
    value: 10,
  },
};

export interface ChessPuzzle {
  id: string;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  goalEn: string;
  hintAr: string;
  hintEn: string;
  fen: string;
  solutionFrom: Square;
  solutionTo: Square;
  xpReward: number;
}

export const CHESS_PUZZLES: readonly ChessPuzzle[] = [
  {
    id: 'back-rank-mate',
    titleAr: 'كش ملك في الصف الأخير',
    titleEn: 'Back-Rank Checkmate',
    goalAr: 'حرّك الطابية (Rook) لتعمل كش ملك فوراً!',
    goalEn: 'Slide your Rook to deliver an instant checkmate!',
    hintAr: 'الملك الأسود محبوس خلف بيادقه — اصعد بالطابية للصف الأخير.',
    hintEn: 'The Black King is trapped behind its pawns — slide the Rook to the top rank.',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1',
    solutionFrom: { r: 7, c: 3 },
    solutionTo: { r: 0, c: 3 },
    xpReward: 25,
  },
  {
    id: 'queen-finish',
    titleAr: 'ضربة الوزير الحاسمة',
    titleEn: 'Queen Checkmate',
    goalAr: 'استخدم الوزير (Queen) لإنهاء المباراة بكش ملك!',
    goalEn: 'Use your Queen supported by your King for checkmate!',
    hintAr: 'حرّك الوزير أمام الملك الأسود مباشرة في الصف الأخير.',
    hintEn: 'Place the Queen right in front of the Black King on the top row.',
    fen: '6k1/8/6K1/8/8/8/8/4Q3',
    solutionFrom: { r: 7, c: 4 },
    solutionTo: { r: 0, c: 4 },
    xpReward: 25,
  },
  {
    id: 'knight-fork',
    titleAr: 'شوكة الحصان الذكية',
    titleEn: 'Royal Knight Fork',
    goalAr: 'اقفز بالحصان (Knight) لتهدد الملك والوزير معاً!',
    goalEn: 'Jump your Knight to attack the King and Queen at once!',
    hintAr: 'الحصان يقفز حرف L للمربع c7 ليقول كش ملك ويصطاد الوزير.',
    hintEn: 'Jump the Knight to c7 to check the King and fork the Queen.',
    fen: 'r3k3/8/8/3N4/8/8/q7/4K3',
    solutionFrom: { r: 3, c: 3 },
    solutionTo: { r: 1, c: 2 },
    xpReward: 30,
  },
  {
    id: 'bishop-snipe',
    titleAr: 'قنص الفيل القطري',
    titleEn: 'Diagonal Bishop Capture',
    goalAr: 'التقط الطابية المكشوفة بالفيل (Bishop)!',
    goalEn: 'Capture the undefended Rook diagonally with your Bishop!',
    hintAr: 'الفيل يتحرك بشكل مائل طويل من الزاوية للزاوية.',
    hintEn: 'Follow the long diagonal straight to the Black Rook.',
    fen: '6k1/r4ppp/8/8/8/8/5PPP/6BK',
    solutionFrom: { r: 7, c: 6 },
    solutionTo: { r: 1, c: 0 },
    xpReward: 25,
  },
  {
    id: 'pawn-promotion',
    titleAr: 'ترقية البيدق إلى وزير',
    titleEn: 'Pawn Promotion',
    goalAr: 'وصّل البيدق (Pawn) لآخر صف ليترقى لوزير!',
    goalEn: 'Advance your Pawn to the final rank to promote into a Queen!',
    hintAr: 'ادفع البيدق خطوة واحدة للأمام نحو الصف الثامن.',
    hintEn: 'Push the white Pawn one step forward to the top rank.',
    fen: '7k/3P4/8/8/8/8/8/4K3',
    solutionFrom: { r: 1, c: 3 },
    solutionTo: { r: 0, c: 3 },
    xpReward: 25,
  },
];

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

export function parseFenBoard(fen: string): Board {
  const rows = fen.split(' ')[0].split('/');
  const board: Board = [];
  for (let r = 0; r < 8; r += 1) {
    const row: (ChessPiece | null)[] = [];
    const fenRow = rows[r] || '8';
    for (const ch of fenRow) {
      if (ch >= '1' && ch <= '8') {
        const count = Number(ch);
        for (let k = 0; k < count; k += 1) row.push(null);
      } else {
        const isUpper = ch === ch.toUpperCase();
        const type = ch.toLowerCase() as PieceType;
        row.push({ color: isUpper ? 'w' : 'b', type });
      }
    }
    while (row.length < 8) row.push(null);
    board.push(row.slice(0, 8));
  }
  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function applyMove(board: Board, move: ChessMove): Board {
  const next = cloneBoard(board);
  const piece = next[move.from.r][move.from.c];
  next[move.from.r][move.from.c] = null;
  if (piece) {
    // Auto-promote pawn to Queen on final rank
    if (piece.type === 'p' && (move.to.r === 0 || move.to.r === 7)) {
      next[move.to.r][move.to.c] = { color: piece.color, type: 'q' };
    } else {
      next[move.to.r][move.to.c] = piece;
    }
  }
  return next;
}

function getPseudoLegalMoves(board: Board, r: number, c: number): ChessMove[] {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: ChessMove[] = [];
  const { color, type } = piece;

  const pushIfValid = (nr: number, nc: number) => {
    if (!inBounds(nr, nc)) return false;
    const target = board[nr][nc];
    if (!target) {
      moves.push({ from: { r, c }, to: { r: nr, c: nc } });
      return true;
    }
    if (target.color !== color) {
      moves.push({ from: { r, c }, to: { r: nr, c: nc }, captured: target });
    }
    return false;
  };

  if (type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push({ from: { r, c }, to: { r: r + dir, c } });
      if (r === startRow && !board[r + dir * 2][c]) {
        moves.push({ from: { r, c }, to: { r: r + dir * 2, c } });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc] && board[nr][nc]!.color !== color) {
        moves.push({ from: { r, c }, to: { r: nr, c: nc }, captured: board[nr][nc] });
      }
    }
  } else if (type === 'n') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) pushIfValid(r + dr, c + dc);
  } else if (type === 'k') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr !== 0 || dc !== 0) pushIfValid(r + dr, c + dc);
      }
    }
  } else {
    const dirs: [number, number][] = [];
    if (type === 'r' || type === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    if (type === 'b' || type === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (pushIfValid(nr, nc)) {
        nr += dr;
        nc += dc;
      }
    }
  }

  return moves;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  let kingPos: Square | null = null;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') {
        kingPos = { r, c };
        break;
      }
    }
    if (kingPos) break;
  }
  if (!kingPos) return false;
  const enemy: PieceColor = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (p && p.color === enemy) {
        const moves = getPseudoLegalMoves(board, r, c);
        if (moves.some((m) => m.to.r === kingPos!.r && m.to.c === kingPos!.c)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function getLegalMovesForSquare(board: Board, r: number, c: number): ChessMove[] {
  const piece = board[r][c];
  if (!piece) return [];
  return getPseudoLegalMoves(board, r, c).filter((move) => {
    const next = applyMove(board, move);
    return !isKingInCheck(next, piece.color);
  });
}

export function getAllLegalMoves(board: Board, color: PieceColor): ChessMove[] {
  const all: ChessMove[] = [];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      if (board[r][c]?.color === color) {
        all.push(...getLegalMovesForSquare(board, r, c));
      }
    }
  }
  return all;
}

function evaluateBoard(board: Board): number {
  let score = 0;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (!p) continue;
      const centerBonus = (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 2 : 0;
      const val = PIECE_VOCAB[p.type].value + centerBonus;
      score += p.color === 'b' ? val : -val;
    }
  }
  return score;
}

/**
 * Lightweight 2-ply minimax-lite bot for Black (zero WASM/Stockfish bloat).
 */
export function pickBotMove(board: Board): ChessMove | null {
  const moves = getAllLegalMoves(board, 'b');
  if (moves.length === 0) return null;

  let bestScore = -Infinity;
  let bestMoves: ChessMove[] = [];

  for (const move of moves) {
    const afterBlack = applyMove(board, move);
    const whiteReplies = getAllLegalMoves(afterBlack, 'w');
    let score: number;

    if (whiteReplies.length === 0) {
      score = isKingInCheck(afterBlack, 'w') ? 10000 : 0;
    } else {
      let worstForBlack = Infinity;
      for (const reply of whiteReplies) {
        const afterWhite = applyMove(afterBlack, reply);
        const evalScore = evaluateBoard(afterWhite);
        if (evalScore < worstForBlack) worstForBlack = evalScore;
      }
      score = worstForBlack;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
}
