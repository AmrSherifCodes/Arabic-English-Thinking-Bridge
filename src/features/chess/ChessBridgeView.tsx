// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Crown,
  Flame,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  INITIAL_FEN,
  PIECE_VOCAB,
  applyMove,
  getLegalMovesForSquare,
  parseFenBoard,
  type Board,
  type ChessMove,
  type ChessPiece,
  type PieceType,
  type Square,
} from './chessEngine';
import { parseChessVoiceCommand, squareToAlgebraic } from './chessVoiceParser';
import { haptics } from '../../utils/haptics';
import { soundFX } from '../../utils/soundFX';
import { speakUnified } from '../../utils/offlineTts';
import { unlockAudio } from '../../utils/audio';

export interface ChessBridgeViewProps {
  isArabic: boolean;
  onBack: () => void;
  onAwardXp?: (xp: number, reason: string) => void;
}

type ChessTrainerMode = 'pieces' | 'coords' | 'voice';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const QUICK_VOICE_COMMANDS = ['Pawn to e4', 'Knight to f3', 'Pawn to d4', 'Knight to c3'] as const;

function randomTargetSquare(exclude?: Square | null): Square {
  for (let i = 0; i < 12; i += 1) {
    const r = Math.floor(Math.random() * 8);
    const c = Math.floor(Math.random() * 8);
    if (!exclude || exclude.r !== r || exclude.c !== c) {
      return { r, c };
    }
  }
  return { r: 4, c: 4 }; // e4 fallback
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

/**
 * Chess Language Trainer:
 * 1. Pieces & Names — tap any piece to hear its bilingual name and see legal squares.
 * 2. Coordinates — Skyblock-style XP speed drill for board squares (e4, g6, a1...).
 * 3. Offline Voice Move — speak or type commands ("Knight to f3", "Pawn to e4", "حصان f3") to move pieces live.
 */
export function ChessBridgeView({ isArabic, onBack, onAwardXp }: ChessBridgeViewProps) {
  const [mode, setMode] = useState<ChessTrainerMode>('pieces');
  const [board, setBoard] = useState<Board>(() => parseFenBoard(INITIAL_FEN));
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<ChessMove | null>(null);
  const [inspectedPiece, setInspectedPiece] = useState<PieceType>('n');
  const [combo, setCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);

  // Coordinates drill state
  const [coordTarget, setCoordTarget] = useState<Square>(() => ({ r: 4, c: 4 })); // Start with iconic e4
  const [coordFlash, setCoordFlash] = useState<{ sq: Square; ok: boolean } | null>(null);

  // Offline Voice Move state
  const [voiceInput, setVoiceInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ ar: string; en: string }>({
    ar: 'اضغط على أي قطعة لتعرف اسمها وحركتها، أو جرّب الأوامر الصوتية!',
    en: 'Tap any piece to hear its name & moves, or try Voice Move!',
  });

  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
    };
  }, []);

  const legalTargets = useMemo(() => {
    if (!selected) return [] as ChessMove[];
    const piece = board[selected.r]?.[selected.c];
    if (!piece) return [];
    return getLegalMovesForSquare(board, selected.r, selected.c);
  }, [board, selected]);

  const speakPhrase = (text: string, lang: string = isArabic ? 'ar-EG' : 'en-US') => {
    try {
      unlockAudio();
      void speakUnified({ text, lang, rate: 0.94, isArabic: lang.startsWith('ar') });
    } catch {
      // Ignore audio errors
    }
  };

  const pronouncePiece = (type: PieceType) => {
    const v = PIECE_VOCAB[type];
    speakPhrase(isArabic ? `${v.ar} — ${v.en}` : `${v.en} — ${v.ar}`, isArabic ? 'ar-EG' : 'en-US');
  };

  const awardComboXp = (baseXp: number, reason: string) => {
    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const bonus = Math.min(20, (nextCombo - 1) * 5);
    const total = baseXp + bonus;
    setSessionXp((x) => x + total);
    soundFX.playComboChord(nextCombo);
    haptics.success();
    onAwardXp?.(total, reason);
    return { total, nextCombo };
  };

  const resetBoard = () => {
    haptics.tap();
    setBoard(parseFenBoard(INITIAL_FEN));
    setSelected(null);
    setLastMove(null);
    setStatusBanner({
      ar: 'تمت إعادة ضبط الرقعة — جاهز لحركتك القادمة!',
      en: 'Board reset — ready for your next move!',
    });
  };

  const switchMode = (next: ChessTrainerMode) => {
    haptics.tap();
    setMode(next);
    setSelected(null);
    setCoordFlash(null);
    if (next === 'coords') {
      const sq = randomTargetSquare(null);
      setCoordTarget(sq);
      const code = squareToAlgebraic(sq);
      setStatusBanner({
        ar: `اضغط على المربع ${code.toUpperCase()} الآن!`,
        en: `Tap square ${code.toUpperCase()} now!`,
      });
      speakPhrase(code.toUpperCase(), 'en-US');
    } else if (next === 'voice') {
      setStatusBanner({
        ar: 'قل أو اكتب حركة مثل "Pawn to e4" أو "Knight to f3" لتحريك القطعة أوفلاين!',
        en: 'Speak or type a move like "Pawn to e4" or "Knight to f3" to move pieces offline!',
      });
    } else {
      setStatusBanner({
        ar: 'اضغط على أي قطعة لتعلم اسمها باللغتين ورؤية مربعاتها القانونية.',
        en: 'Tap any piece to learn its bilingual name and explore its legal moves.',
      });
    }
  };

  const executeVoiceCommand = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const parsed = parseChessVoiceCommand(board, cleaned);

    if (!parsed.move) {
      setCombo(0);
      soundFX.playError();
      haptics.gentleNudge();
      setStatusBanner(
        parsed.reason === 'no_square'
          ? {
              ar: `لم أسمع اسم مربع واضح في "${cleaned}" — جرّب مثل: "Pawn to e4" أو "Knight to f3".`,
              en: `No board square detected in "${cleaned}" — try "Pawn to e4" or "Knight to f3".`,
            }
          : {
              ar: `الحركة "${cleaned}" غير قانونية الآن — جرّب مربعاً متاحاً لقطع الأبيض.`,
              en: `"${cleaned}" isn't a legal White move right now — try an open opening square.`,
            }
      );
      return;
    }

    const movedType = parsed.pieceType ?? board[parsed.move.from.r]?.[parsed.move.from.c]?.type ?? 'p';
    const nextBoard = applyMove(board, parsed.move);
    const destCode = squareToAlgebraic(parsed.move.to).toUpperCase();
    const pieceName = PIECE_VOCAB[movedType];
    setBoard(nextBoard);
    setLastMove(parsed.move);
    setSelected(null);
    setInspectedPiece(movedType);
    const { total, nextCombo } = awardComboXp(15, `chess:voice:${destCode}`);
    setStatusBanner({
      ar: `رائع! تحرّك ${pieceName.ar} (${pieceName.en}) إلى ${destCode} · +${total} XP (x${nextCombo})`,
      en: `Nice! ${pieceName.en} moved to ${destCode} · +${total} XP (x${nextCombo})`,
    });
    speakPhrase(`${pieceName.en} to ${destCode}`, 'en-US');
    setVoiceInput('');
  };

  const toggleVoiceMic = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setStatusBanner({
        ar: 'الميكروفون غير متاح في هذا المتصفح — يمكنك كتابة الحركة أو الضغط على الأوامر السريعة بالأسفل.',
        en: 'Voice mic unavailable on this WebView — type a move or tap a quick command below.',
      });
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 2;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        setVoiceInput(transcript);
        executeVoiceCommand(transcript);
      };
      rec.onerror = () => {
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      haptics.tap();
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSquareTap = (r: number, c: number) => {
    const code = squareToAlgebraic({ r, c }).toUpperCase();

    if (mode === 'coords') {
      const isHit = r === coordTarget.r && c === coordTarget.c;
      setCoordFlash({ sq: { r, c }, ok: isHit });
      if (isHit) {
        const { total, nextCombo } = awardComboXp(10, `chess:coord:${code}`);
        const nextSq = randomTargetSquare({ r, c });
        const nextCode = squareToAlgebraic(nextSq).toUpperCase();
        setCoordTarget(nextSq);
        setStatusBanner({
          ar: `ممتاز! ${code} صحيح (+${total} XP · x${nextCombo}) — الآن اضغط على ${nextCode}`,
          en: `Spot on! ${code} (+${total} XP · x${nextCombo}) — now tap ${nextCode}`,
        });
        speakPhrase(nextCode, 'en-US');
      } else {
        setCombo(0);
        soundFX.playError();
        haptics.gentleNudge();
        const targetCode = squareToAlgebraic(coordTarget).toUpperCase();
        setStatusBanner({
          ar: `هذا المربع هو ${code} — ابحث عن ${targetCode} (العمود ${targetCode[0]} والصف ${targetCode[1]}).`,
          en: `That square is ${code} — find ${targetCode} (file ${targetCode[0]}, rank ${targetCode[1]}).`,
        });
      }
      return;
    }

    // Pieces & Voice modes: tap to inspect or execute legal move
    const tappedPiece = board[r][c];
    const matchingMove = legalTargets.find((m) => m.to.r === r && m.to.c === c);

    if (selected && matchingMove) {
      const movedType = board[matchingMove.from.r]?.[matchingMove.from.c]?.type ?? 'p';
      const nextBoard = applyMove(board, matchingMove);
      setBoard(nextBoard);
      setLastMove(matchingMove);
      setSelected(null);
      const pieceName = PIECE_VOCAB[movedType];
      const { total } = awardComboXp(10, `chess:move:${code}`);
      setStatusBanner({
        ar: `تحرّك ${pieceName.ar} (${pieceName.en}) إلى ${code} · +${total} XP`,
        en: `${pieceName.en} moved to ${code} · +${total} XP`,
      });
      speakPhrase(`${pieceName.en} to ${code}`, 'en-US');
      return;
    }

    if (tappedPiece) {
      haptics.tap();
      soundFX.playChipSelect();
      setSelected({ r, c });
      setInspectedPiece(tappedPiece.type);
      pronouncePiece(tappedPiece.type);
      const v = PIECE_VOCAB[tappedPiece.type];
      setStatusBanner({
        ar: `${v.ar} (${v.en}) على مربع ${code} — اضغط أي مربع مظلل لتحريكه.`,
        en: `${v.en} (${v.ar}) on ${code} — tap a highlighted square to move.`,
      });
    } else {
      setSelected(null);
      setStatusBanner({
        ar: `المربع ${code} — اضغط على قطعة لمعرفة اسمها وحركتها.`,
        en: `Square ${code} — tap a piece to learn its name and moves.`,
      });
    }
  };

  const vocab = PIECE_VOCAB[inspectedPiece];
  const targetCoordCode = squareToAlgebraic(coordTarget).toUpperCase();

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      data-testid="chess-bridge-view"
      className="min-h-screen w-full px-3 py-4 sm:px-5 tb-ai-reveal"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="mx-auto max-w-xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] min-w-[48px] px-3 rounded-2xl border flex items-center gap-1.5 font-black text-xs cursor-pointer tb-pressable"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            <span>{isArabic ? 'رجوع' : 'Back'}</span>
          </button>

          <div className="text-center min-w-0">
            <h1 className="text-base sm:text-lg font-black flex items-center justify-center gap-1.5" style={{ color: 'var(--ink)' }}>
              <Crown size={18} style={{ color: 'var(--gold)' }} />
              <span>{isArabic ? 'شطرنج اللغات التفاعلي' : 'Chess Language Trainer'}</span>
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {combo >= 2 && (
              <span
                className="px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 tb-ai-reveal"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
              >
                <Flame size={13} />
                <span>x{combo}</span>
              </span>
            )}
            <span
              className="px-2.5 py-1 rounded-full text-xs font-black tabular-nums border"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              +{sessionXp} XP
            </span>
          </div>
        </div>

        {/* 3 Mode Switcher Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'pieces' as const, icon: Crown, ar: 'القطع والأسماء', en: 'Pieces' },
              { id: 'coords' as const, icon: Compass, ar: 'أسماء المربعات', en: 'Squares' },
              { id: 'voice' as const, icon: Mic, ar: 'حرّك بصوتك', en: 'Voice Move' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`chess-mode-${tab.id}`}
                onClick={() => switchMode(tab.id)}
                className="min-h-[48px] px-2.5 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer tb-pressable"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                }
              >
                <Icon size={15} />
                <span className="truncate">{isArabic ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </div>

        {/* Live Banner / Coordinate Prompt */}
        <div
          className="p-3.5 rounded-2xl border flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles size={18} className="shrink-0" style={{ color: 'var(--accent)' }} />
            <p className="text-xs sm:text-sm font-bold leading-snug" style={{ color: 'var(--ink)' }}>
              {isArabic ? statusBanner.ar : statusBanner.en}
            </p>
          </div>
          {mode === 'coords' ? (
            <button
              type="button"
              onClick={() => speakPhrase(targetCoordCode, 'en-US')}
              className="min-h-[48px] min-w-[48px] px-3 rounded-xl font-black text-base tabular-nums shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {targetCoordCode}
            </button>
          ) : (
            <button
              type="button"
              onClick={resetBoard}
              aria-label={isArabic ? 'إعادة ضبط الرقعة' : 'Reset board'}
              className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>

        {/* Interactive 8x8 Board with Clear File/Rank Coordinates */}
        <div
          dir="ltr"
          className="w-full aspect-square rounded-2xl overflow-hidden border-2 shadow-xl grid grid-cols-8 grid-rows-8"
          style={{ borderColor: 'var(--border)' }}
        >
          {board.map((row, r) =>
            row.map((piece, c) => {
              const isLight = (r + c) % 2 === 0;
              const isSelected = selected?.r === r && selected?.c === c;
              const isLegal = legalTargets.some((m) => m.to.r === r && m.to.c === c);
              const isLast =
                (lastMove?.from.r === r && lastMove?.from.c === c) ||
                (lastMove?.to.r === r && lastMove?.to.c === c);
              const isFlash = coordFlash?.sq.r === r && coordFlash?.sq.c === c;
              const sqCode = `${FILES[c]}${8 - r}`;

              const bg = isFlash
                ? coordFlash.ok
                  ? 'var(--accent)'
                  : '#EF4444'
                : isSelected
                  ? 'var(--accent)'
                  : isLast
                    ? 'var(--gold-soft)'
                    : isLight
                      ? '#EADBC8'
                      : '#78512D';

              return (
                <button
                  key={sqCode}
                  type="button"
                  data-testid={`chess-sq-${sqCode}`}
                  onClick={() => handleSquareTap(r, c)}
                  aria-label={sqCode}
                  className="relative w-full h-full flex items-center justify-center cursor-pointer transition-colors duration-150"
                  style={{ backgroundColor: bg }}
                >
                  {c === 0 && (
                    <span
                      className="absolute top-0.5 left-1 text-[9px] font-black pointer-events-none select-none"
                      style={{ color: isLight ? '#5C3D22' : '#FFFDF8' }}
                    >
                      {8 - r}
                    </span>
                  )}
                  {r === 7 && (
                    <span
                      className="absolute bottom-0.5 right-1 text-[9px] font-black pointer-events-none select-none"
                      style={{ color: isLight ? '#5C3D22' : '#FFFDF8' }}
                    >
                      {FILES[c]}
                    </span>
                  )}
                  {isLegal && !piece && (
                    <span
                      className="w-3 h-3 rounded-full pointer-events-none"
                      style={{ backgroundColor: 'var(--accent)', opacity: 0.75 }}
                    />
                  )}
                  {piece && <ChessPieceSvg piece={piece} />}
                </button>
              );
            })
          )}
        </div>

        {/* Voice Move Controls (when in Voice Mode) */}
        {mode === 'voice' && (
          <div
            className="p-4 rounded-2xl border space-y-3 tb-ai-reveal"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                data-testid="chess-voice-mic-btn"
                onClick={toggleVoiceMic}
                className={`min-h-[48px] px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer tb-pressable ${
                  isListening ? 'tb-ai-aura' : ''
                }`}
                style={{
                  backgroundColor: isListening ? '#B91C1C' : 'var(--accent)',
                  color: isListening ? '#FFFFFF' : 'var(--accent-ink)',
                }}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                <span>
                  {isListening
                    ? isArabic
                      ? 'جارٍ الاستماع…'
                      : 'Listening…'
                    : isArabic
                      ? 'تحدث بالحركة'
                      : 'Speak Move'}
                </span>
              </button>

              <div className="flex items-center gap-2 flex-1 min-w-0">
                <input
                  type="text"
                  data-testid="chess-voice-input"
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') executeVoiceCommand(voiceInput);
                  }}
                  placeholder={isArabic ? 'مثلاً: Knight to f3 أو حصان f3' : 'e.g. Knight to f3 or Pawn to e4'}
                  className="flex-1 min-w-0 min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                />

                <button
                  type="button"
                  data-testid="chess-voice-submit-btn"
                  onClick={() => executeVoiceCommand(voiceInput)}
                  aria-label={isArabic ? 'تنفيذ الحركة' : 'Execute move'}
                  className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_VOICE_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executeVoiceCommand(cmd)}
                  className="min-h-[48px] px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer tb-pressable"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bilingual Piece Vocabulary Card */}
        <div
          className="p-4 rounded-2xl border flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              {vocab.ar} — {vocab.en}
            </div>
            <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? vocab.ruleAr : vocab.ruleEn}
            </p>
          </div>
          <button
            type="button"
            onClick={() => pronouncePiece(inspectedPiece)}
            aria-label={isArabic ? 'اسمع نطق القطعة' : 'Hear piece name'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer tb-pressable"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            <Volume2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
