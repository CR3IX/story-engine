/**
 * Pure functions over a CaseSave: what is open, what solving does, hints.
 * No UI and no storage here, so it is easy to test and reuse.
 */
import type { CaseDef, CaseSave, PuzzleDef, Requirement } from './types';

export type PuzzleStatus = 'locked' | 'open' | 'solved';

export function newSave(def: CaseDef, now = Date.now()): CaseSave {
  return {
    schema: 1,
    caseId: def.meta.id,
    caseVersion: def.meta.version,
    startedAt: now,
    updatedAt: now,
    feed: [],
    choices: [],
    solved: {},
    answers: {},
    pieces: [],
    flags: [],
    hints: {},
    mistakes: {},
    drafts: {},
    seen: {},
  };
}

export function meets(req: Requirement | undefined, save: CaseSave): boolean {
  if (!req) return true;
  if (req.puzzles?.some((p) => !save.solved[p])) return false;
  if (req.flags?.some((f) => !save.flags.includes(f))) return false;
  if (req.pieces) {
    const have = req.pieces.of.filter((p) => save.pieces.includes(p)).length;
    if (have < req.pieces.atLeast) return false;
  }
  return true;
}

export function status(puzzle: PuzzleDef, save: CaseSave): PuzzleStatus {
  if (save.solved[puzzle.id]) return 'solved';
  return meets(puzzle.requires, save) ? 'open' : 'locked';
}

export function openPuzzles(def: CaseDef, save: CaseSave): PuzzleDef[] {
  return def.puzzles.filter((p) => status(p, save) === 'open');
}

export function puzzleById(def: CaseDef, id: string): PuzzleDef {
  const p = def.puzzles.find((x) => x.id === id);
  if (!p) throw new Error(`No puzzle "${id}" in case ${def.meta.id}`);
  return p;
}

/**
 * Marks a puzzle solved and hands over its pieces. Callers announce newly opened
 * puzzles afterwards with newlyOpened(), once the story has had its say.
 */
export function applySolve(def: CaseDef, save: CaseSave, puzzle: PuzzleDef, answer: unknown, now = Date.now()): void {
  save.solved[puzzle.id] = now;
  save.answers[puzzle.id] = answer;
  delete save.drafts[puzzle.id];
  save.feed.push({ k: 'solved', puzzle: puzzle.id });
  for (const piece of puzzle.gives) givePiece(save, piece);
  if (puzzle.id === def.metaPuzzle) save.finishedAt = now;
}

export function givePiece(save: CaseSave, piece: string) {
  if (save.pieces.includes(piece)) return;
  save.pieces.push(piece);
  save.feed.push({ k: 'piece', piece });
}

/** Records puzzles that opened since `before`, as feed items. */
export function newlyOpened(def: CaseDef, save: CaseSave, before: Set<string>): string[] {
  const opened = openPuzzles(def, save)
    .map((p) => p.id)
    .filter((id) => !before.has(id));
  for (const id of opened) save.feed.push({ k: 'unlock', puzzle: id });
  return opened;
}

export function revealHint(save: CaseSave, puzzle: PuzzleDef): number {
  const n = Math.min((save.hints[puzzle.id] ?? 0) + 1, puzzle.hints.length);
  save.hints[puzzle.id] = n;
  return n;
}

export function progress(def: CaseDef, save: CaseSave) {
  const total = def.puzzles.length;
  const solved = def.puzzles.filter((p) => save.solved[p.id]).length;
  const hints = Object.values(save.hints).reduce((a, b) => a + b, 0);
  const mistakes = Object.values(save.mistakes).reduce((a, b) => a + b, 0);
  return { total, solved, hints, mistakes, finished: !!save.finishedAt };
}

/** 3 stars for a clean solve, fewer as hints and wrong guesses pile up. */
export function rating(def: CaseDef, save: CaseSave): 1 | 2 | 3 {
  const { hints, mistakes, total } = progress(def, save);
  const cost = hints + mistakes / 2;
  if (cost <= total * 0.25) return 3;
  if (cost <= total) return 2;
  return 1;
}
