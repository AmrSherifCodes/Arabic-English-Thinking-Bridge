// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FEN, parseFenBoard } from './chessEngine';
import { parseChessVoiceCommand, squareToAlgebraic } from './chessVoiceParser';

describe('chessVoiceParser (offline voice moves)', () => {
  it('parses English spoken piece + target square ("Knight to f3")', () => {
    const board = parseFenBoard(INITIAL_FEN);
    const res = parseChessVoiceCommand(board, 'Knight to f3');
    assert.ok(res.move);
    assert.equal(res.pieceType, 'n');
    assert.equal(squareToAlgebraic(res.move.to), 'f3');
  });

  it('parses explicit coordinate move ("e2 to e4")', () => {
    const board = parseFenBoard(INITIAL_FEN);
    const res = parseChessVoiceCommand(board, 'e2 to e4');
    assert.ok(res.move);
    assert.equal(res.pieceType, 'p');
    assert.equal(squareToAlgebraic(res.move.from), 'e2');
    assert.equal(squareToAlgebraic(res.move.to), 'e4');
  });

  it('parses Arabic piece name + square ("حصان f3" and "بيدق e4")', () => {
    const board = parseFenBoard(INITIAL_FEN);
    const knightRes = parseChessVoiceCommand(board, 'حصان f3');
    assert.ok(knightRes.move);
    assert.equal(knightRes.pieceType, 'n');

    const pawnRes = parseChessVoiceCommand(board, 'بيدق e4');
    assert.ok(pawnRes.move);
    assert.equal(pawnRes.pieceType, 'p');
    assert.equal(squareToAlgebraic(pawnRes.move.to), 'e4');
  });

  it('rejects illegal opening moves cleanly', () => {
    const board = parseFenBoard(INITIAL_FEN);
    const res = parseChessVoiceCommand(board, 'Queen to h5');
    assert.equal(res.move, null);
    assert.equal(res.reason, 'illegal_move');
  });
});
