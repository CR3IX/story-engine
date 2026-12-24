import { sha256 } from './sha256';
import { getLogic } from '../puzzles/logic';
import type { PuzzleDef } from './types';

export function normalize(s: string): string {
  return s.normalize('NFKC').trim().replace(/\s+/g, ' ').toUpperCase();
}

/** Turns a player's answer into the canonical string the hash is made from. */
export function canonical(puzzle: PuzzleDef, answer: unknown): string {
  return normalize(getLogic(puzzle.type).serialize(answer, puzzle.config));
}

export function answerHash(caseId: string, puzzle: PuzzleDef, answer: unknown): string {
  return sha256(`${caseId}:${puzzle.id}:${canonical(puzzle, answer)}`);
}

export function isCorrect(caseId: string, puzzle: PuzzleDef, answer: unknown): boolean {
  try {
    return answerHash(caseId, puzzle, answer) === puzzle.answerHash;
  } catch {
    return false;
  }
}
