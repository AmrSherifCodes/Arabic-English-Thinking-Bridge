// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Swords,
  Volume2,
} from 'lucide-react';
import {
  CHESS_PUZZLES,
  INITIAL_FEN,
  PIECE_VOCAB,
  applyMove,
  getAllLegalMoves,
  getLegalMovesForSquare,
  isKingInCheck,
  parseFenBoard,
  pickBotMove,
  type Board,
  type ChessMove,
  type ChessPiece,
  type PieceType,
  type Square,
} from './chessEngine';
import { haptics } from '../../utils/haptics';
import { soundFX } from '../../utils/soundFX';
import { speakUnified } from '../../utils/offlineTts';
import { unlockAudio } from '../../utils/audio';

export interface ChessBridgeViewProps {
  isArabic: boolean;
  onBack: () => void;
  onAwardXp?: (xp: number, reason: string) => void;
}

/** Crisp tactile inline SVG silhouettes for every chess piece (zero emoji/external assets). */
function ChessPieceSvg({ piece }: { piece: ChessPiece }) {
  const isWhite = piece.color === 'w';
  const fill = isWhite ? '#FFFDF8' : '#292524';
  const stroke = isWhite ? '#78350F' : '#F5EFE2';

  const paths: Record<PieceType, React.ReactNode> = {
    k: (
      <>
        <path d="M12 3v4M10 5h4" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M7 18h10l1-7-3.5 2L12 8l-2.5 5L6 11l1 7Z" fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="6" y="18.5" width="12" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
    q: (
      <>
        <circle cx="5.5" cy="7.5" r="1.3" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <circle cx="12" cy="5.5" r="1.4" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <circle cx="18.5" cy="7.5" r="1.3" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <path d="M7 18h10l1.5-9-4 3.5L12 7l-2.5 5.5-4-3.5L7 18Z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="6" y="18.5" width="12" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
    r: (
      <>
        <path d="M6.5 6h2v2.5h2.5V6h2v2.5h2.5V6h2v4.5l-1.5 1.5v6h-8v-6l-1.5-1.5V6Z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="6" y="18.5" width="12" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
    b: (
      <>
        <circle cx="12" cy="5.5" r="1.6" fill={fill} stroke={stroke} strokeWidth="1.4" />
        <path d="M9 18h6l1.2-5.5c.3-2-1.8-4.5-4.2-5-2.4.5-4.5 3-4.2 5L9 18Z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M10 11.5l4-2" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        <rect x="6.5" y="18.5" width="11" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
    n: (
      <>
        <path d="M8 18h9v-2.5c0-2.5-1-4.8-2.5-6.5l.5-2.5-2.2 1.2C10.5 7 8 8.6 7 11l2.2 1.2L8 14.5 10.5 14 8 18Z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="11" cy="9.8" r="0.8" fill={stroke} />
        <rect x="6.5" y="18.5" width="11" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
    p: (
      <>
        <circle cx="12" cy="8.5" r="3" fill={fill} stroke={stroke} strokeWidth="1.5" />
        <path d="M8.5 18h7l-1.2-5.5h-4.6L8.5 18Z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="6.5" y="18.5" width="11" height="2.5" rx="1" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" className="w-[82%] h-[82%] drop-shadow-sm select-none" aria-hidden="true">
      {paths[piece.type]}
    </svg>
  );
}

const BOT_REACTIONS = {
  check: { ar: 'كش ملك! خطوة جريئة!', en: 'Check! Bold move!' },
  capture: { ar: 'نقلة ذكية! التقطت قطعتي.', en: 'Sharp capture! Nice tactic.' },
  calm: { ar: 'دورك يا بطل — فكّر خطوة لقدّام.', en: 'Your turn — think one step ahead.' },
  win: { ar: 'كش مات! فوز رائع +٤٠ XP!', en: 'Checkmate! Brilliant win +40 XP!' },
  puzzleSolved: { ar: 'ممتاز! حلّيت اللغز التكتيكي بنجاح!', en: 'Solved! Tactical puzzle mastered!' },
  puzzleRetry: { ar: 'قريبة! جرّب النقلة التكتيكية الأقوى.', en: 'Close! Try the winning tactical move.' },
};

export function ChessBridgeView({ isArabic, onBack, onAwardXp }: ChessBridgeViewProps) {
  const [mode, setMode] = useState<'puzzles' | 'free'>('puzzles');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);

  const activePuzzle = CHESS_PUZZLES[puzzleIdx];
  const [board, setBoard] = useState<Board>(() => parseFenBoard(CHESS_PUZZLES[0].fen));
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<ChessMove | null>(null);
  const [inspectedPiece, setInspectedPiece] = useState<PieceType>('n');
  const [botBubble, setBotBubble] = useState<{ ar: string; en: string }>({
    ar: 'اضغط على أي قطعة لتعرف اسمها وحركتها، أو ابدأ اللغز!',
    en: 'Tap any piece to hear its bilingual name & rule, or solve the puzzle!',
  });
  const [matchOver, setMatchOver] = useState<'none' | 'win' | 'loss' | 'draw'>('none');

  const legalTargets = useMemo(() => {
    if (!selected) return [] as ChessMove[];
    const piece = board[selected.r]?.[selected.c];
    if (!piece || piece.color !== 'w') return [];
    return getLegalMovesForSquare(board, selected.r, selected.c);
  }, [board, selected]);

  const pronouncePiece = (type: PieceType, includeCheck = false) => {
    const v = PIECE_VOCAB[type];
    try {
      unlockAudio();
      const phrase = includeCheck
        ? (isArabic ? 'كش ملك — Check!' : 'Check — كش ملك')
        : (isArabic ? `${v.ar} — ${v.en}` : `${v.en} — ${v.ar}`);
      void speakUnified({
        text: phrase,
        lang: isArabic ? 'ar-EG' : 'en-US',
        rate: 0.92,
        isArabic,
      });
    } catch {
      // Ignore audio errors
    }
  };

  const loadPuzzle = (idx: number) => {
    const p = CHESS_PUZZLES[idx];
    setMode('puzzles');
    setPuzzleIdx(idx);
    setBoard(parseFenBoard(p.fen));
    setSelected(null);
    setLastMove(null);
    setShowHint(false);
    setMatchOver('none');
    setBotBubble({ ar: p.goalAr, en: p.goalEn });
  };

  const startFreePlay = () => {
    setMode('free');
    setBoard(parseFenBoard(INITIAL_FEN));
    setSelected(null);
    setLastMove(null);
    setShowHint(false);
    setMatchOver('none');
    setBotBubble({
      ar: 'مباراة حرة! أنت تلعب بالأبيض — حرّك أول قطعة.',
      en: 'Free Play! You play White — make your opening move.',
    });
  };

  const handleSquareTap = (r: number, c: number) => {
    if (matchOver !== 'none') return;
    const tappedPiece = board[r][c];

    if (tappedPiece) {
      setInspectedPiece(tappedPiece.type);
    }

    const matchingMove = legalTargets.find((m) => m.to.r === r && m.to.c === c);
    if (selected && matchingMove) {
      haptics.tap();
      soundFX.playChipSelect();

      if (mode === 'puzzles') {
        const isCorrect =
          matchingMove.from.r === activePuzzle.solutionFrom.r &&
          matchingMove.from.c === activePuzzle.solutionFrom.c &&
          matchingMove.to.r === activePuzzle.solutionTo.r &&
          matchingMove.to.c === activePuzzle.solutionTo.c;

        if (!isCorrect) {
          haptics.gentleNudge();
          setBotBubble(BOT_REACTIONS.puzzleRetry);
          setSelected(null);
          return;
        }

        const nextBoard = applyMove(board, matchingMove);
        setBoard(nextBoard);
        setLastMove(matchingMove);
        setSelected(null);
        setMatchOver('win');
        haptics.success();
        setBotBubble(BOT_REACTIONS.puzzleSolved);
        if (isKingInCheck(nextBoard, 'b')) {
          pronouncePiece('k', true);
        }
        if (!solvedIds.includes(activePuzzle.id)) {
          setSolvedIds((prev) => [...prev, activePuzzle.id]);
          onAwardXp?.(activePuzzle.xpReward, `chess:${activePuzzle.id}`);
        }
        return;
      }

      // Free Play mode
      const afterWhite = applyMove(board, matchingMove);
      setBoard(afterWhite);
      setLastMove(matchingMove);
      setSelected(null);

      const blackMoves = getAllLegalMoves(afterWhite, 'b');
      const blackInCheck = isKingInCheck(afterWhite, 'b');
      if (blackMoves.length === 0) {
        if (blackInCheck) {
          setMatchOver('win');
          haptics.success();
          setBotBubble(BOT_REACTIONS.win);
          pronouncePiece('k', true);
          onAwardXp?.(40, 'chess:free-win');
        } else {
          setMatchOver('draw');
          setBotBubble({ ar: 'تعادل (Stalemate)! مباراة متوازنة.', en: 'Stalemate! Evenly matched game.' });
        }
        return;
      }

      if (blackInCheck) {
        setBotBubble(BOT_REACTIONS.check);
        pronouncePiece('k', true);
      } else if (matchingMove.captured) {
        setBotBubble(BOT_REACTIONS.capture);
      }

      // Bot responds after short natural delay
      window.setTimeout(() => {
        const botMove = pickBotMove(afterWhite);
        if (!botMove) return;
        const afterBlack = applyMove(afterWhite, botMove);
        setBoard(afterBlack);
        setLastMove(botMove);
        const whiteMoves = getAllLegalMoves(afterBlack, 'w');
        const whiteInCheck = isKingInCheck(afterBlack, 'w');
        if (whiteMoves.length === 0) {
          setMatchOver(whiteInCheck ? 'loss' : 'draw');
          setBotBubble(
            whiteInCheck
              ? { ar: 'كش مات! جرّب جولة جديدة وتعلّم الخطة.', en: 'Checkmate! Start a rematch to counter.' }
              : { ar: 'تعادل! جولة ذكية.', en: 'Draw! Smart game.' }
          );
        } else if (whiteInCheck) {
          setBotBubble({ ar: 'كش ملك على ملكك! احمِ الملك (King).', en: 'Check on your King! Defend the King.' });
        } else {
          setBotBubble(BOT_REACTIONS.calm);
        }
      }, 280);
      return;
    }

    if (tappedPiece && tappedPiece.color === 'w') {
      haptics.tap();
      setSelected({ r, c });
      pronouncePiece(tappedPiece.type);
    } else if (tappedPiece) {
      haptics.tap();
      setSelected(null);
      pronouncePiece(tappedPiece.type);
    } else {
      setSelected(null);
    }
  };

  const vocab = PIECE_VOCAB[inspectedPiece];
  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  return (
    <div
      data-testid="chess-bridge-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pt-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Header */}
      <header
        className="flex-shrink-0 border-b px-3 sm:px-5 py-3"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="chess-back-btn"
            onClick={() => {
              haptics.tap();
              onBack();
            }}
            aria-label={isArabic ? 'رجوع' : 'Back'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <BackIcon size={20} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="text-base sm:text-lg font-black truncate inline-flex items-center justify-center gap-1.5">
              <Crown size={18} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <span>{isArabic ? 'شطرنج اللغات' : 'Chess Bridge'}</span>
            </h1>
            <p className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'العب وتعلّم أسماء القطع بالإنجليزي والعربي' : 'Play & master bilingual chess vocabulary'}
            </p>
          </div>

          <button
            type="button"
            data-testid="chess-reset-btn"
            onClick={() => {
              haptics.tap();
              if (mode === 'puzzles') loadPuzzle(puzzleIdx);
              else startFreePlay();
            }}
            aria-label={isArabic ? 'إعادة' : 'Reset'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-5 py-4 space-y-3.5 pb-10">
        {/* Mode Switcher: 5 Tactical Puzzles | Free Play */}
        <div
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            data-testid="chess-mode-puzzles"
            onClick={() => {
              haptics.tap();
              loadPuzzle(puzzleIdx);
            }}
            className="min-h-[48px] rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={
              mode === 'puzzles'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'transparent', color: 'var(--ink-muted)' }
            }
          >
            <Sparkles size={15} />
            <span>{isArabic ? `ألغاز تكتيكية (${solvedIds.length}/5)` : `Tactics (${solvedIds.length}/5)`}</span>
          </button>
          <button
            type="button"
            data-testid="chess-mode-free"
            onClick={() => {
              haptics.tap();
              startFreePlay();
            }}
            className="min-h-[48px] rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={
              mode === 'free'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'transparent', color: 'var(--ink-muted)' }
            }
          >
            <Swords size={15} />
            <span>{isArabic ? 'لعب حر ضد البوت' : 'Free Play vs Bot'}</span>
          </button>
        </div>

        {/* Puzzle Selector Pills */}
        {mode === 'puzzles' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CHESS_PUZZLES.map((p, idx) => {
              const active = idx === puzzleIdx;
              const solved = solvedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`chess-puzzle-${idx + 1}`}
                  onClick={() => {
                    haptics.tap();
                    loadPuzzle(idx);
                  }}
                  className="min-h-[42px] px-3 rounded-xl border text-xs font-black whitespace-nowrap inline-flex items-center gap-1 cursor-pointer shrink-0"
                  style={
                    active
                      ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                  }
                >
                  {solved && <CheckCircle2 size={13} style={{ color: 'var(--fever)' }} />}
                  <span>{isArabic ? `لغز ${idx + 1}` : `Puzzle ${idx + 1}`}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bilingual Bot Reaction Bubble */}
        <div
          data-testid="chess-bot-bubble"
          className="rounded-2xl border p-3 flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <p className="text-xs sm:text-sm font-bold leading-snug flex-1" style={{ color: 'var(--ink)' }}>
            {isArabic ? botBubble.ar : botBubble.en}
          </p>
          {mode === 'puzzles' && matchOver === 'none' && (
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                setShowHint((v) => !v);
              }}
              className="min-h-[40px] px-2.5 rounded-xl border text-xs font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
            >
              <Lightbulb size={13} />
              <span>{isArabic ? 'تلميح' : 'Hint'}</span>
            </button>
          )}
        </div>

        {showHint && mode === 'puzzles' && (
          <p
            className="text-xs font-bold px-3.5 py-2 rounded-xl border"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            {isArabic ? activePuzzle.hintAr : activePuzzle.hintEn}
          </p>
        )}

        {/* 8x8 Tactile Warm Parchment & Terracotta SVG Chessboard */}
        <div
          dir="ltr"
          data-testid="chess-board"
          className="w-full max-w-[380px] mx-auto aspect-square rounded-2xl overflow-hidden border-2 shadow-md grid grid-cols-8 grid-rows-8"
          style={{ borderColor: 'var(--accent-lip)' }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected = selected?.r === r && selected?.c === c;
              const isTarget = legalTargets.some((m) => m.to.r === r && m.to.c === c);
              const isLast =
                (lastMove?.from.r === r && lastMove?.from.c === c) ||
                (lastMove?.to.r === r && lastMove?.to.c === c);

              const bg = isSelected
                ? 'var(--accent)'
                : isLast
                  ? isDark
                    ? '#C87D55'
                    : '#F2DFC4'
                  : isDark
                    ? '#B86B43'
                    : '#F5EFE2';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  data-testid={`chess-sq-${r}-${c}`}
                  onClick={() => handleSquareTap(r, c)}
                  aria-label={`Row ${8 - r} Col ${String.fromCharCode(97 + c)}${cell ? ` ${PIECE_VOCAB[cell.type].en}` : ''}`}
                  className="relative flex items-center justify-center cursor-pointer focus:outline-none"
                  style={{ backgroundColor: bg }}
                >
                  {cell && <ChessPieceSvg piece={cell} />}
                  {isTarget && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute rounded-full ${
                        cell ? 'inset-1 border-[3px]' : 'w-3 h-3'
                      }`}
                      style={
                        cell
                          ? { borderColor: 'var(--fever)' }
                          : { backgroundColor: 'rgba(47, 111, 78, 0.72)' }
                      }
                    />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Next Puzzle CTA when solved */}
        {mode === 'puzzles' && matchOver === 'win' && puzzleIdx + 1 < CHESS_PUZZLES.length && (
          <button
            type="button"
            data-testid="chess-next-puzzle-btn"
            onClick={() => {
              haptics.tap();
              loadPuzzle(puzzleIdx + 1);
            }}
            className="w-full min-h-[52px] rounded-2xl border-b-4 active:translate-y-[3px] transition-transform duration-150 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              borderBottomColor: 'var(--accent-lip)',
              color: 'var(--accent-ink)',
            }}
          >
            <span>{isArabic ? 'اللغز التالي ←' : 'Next Puzzle →'}</span>
          </button>
        )}

        {/* Bilingual Piece Vocabulary & Rule Card */}
        <section
          data-testid="chess-piece-vocab-card"
          className="tb-card-calm rounded-3xl p-4 border space-y-2"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <ChessPieceSvg piece={{ color: 'w', type: inspectedPiece }} />
              </div>
              <div>
                <div className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                  {vocab.ar} · <bdi dir="ltr">{vocab.en}</bdi>
                </div>
                <div className="text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                  {isArabic ? 'كش ملك · Check' : 'Check · كش ملك'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                pronouncePiece(inspectedPiece);
              }}
              aria-label={isArabic ? 'انطق اسم القطعة' : 'Pronounce piece name'}
              className="min-h-[48px] px-3.5 rounded-xl border font-black text-xs inline-flex items-center gap-1.5 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Volume2 size={15} />
              <span>{isArabic ? 'اسمع' : 'Hear'}</span>
            </button>
          </div>
          <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? vocab.ruleAr : vocab.ruleEn}
          </p>
        </section>
      </main>
    </div>
  );
}
