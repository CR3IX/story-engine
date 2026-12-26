/**
 * Checks a case for authoring mistakes. Run by `npm run validate`, by the tests and before every build.
 * With solutions, it also proves the case can be solved from start to finish.
 */
import type { CaseDef, Solutions } from '../src/engine/types';
import { getLogic, puzzleTypes } from '../src/puzzles/logic';
import { answerHash } from '../src/engine/answers';
import { newSave, applySolve, status } from '../src/engine/runtime';
import { StoryRunner } from '../src/story/storyRunner';

export function checkCase(def: CaseDef, solutions?: Solutions): string[] {
  const errs: string[] = [];
  const id = def.meta.id;
  const pieceIds = new Set(def.pieces.map((p) => p.id));
  const puzzleIds = new Set(def.puzzles.map((p) => p.id));
  if (pieceIds.size !== def.pieces.length) errs.push('duplicate piece ids');
  if (puzzleIds.size !== def.puzzles.length) errs.push('duplicate puzzle ids');
  if (!puzzleIds.has(def.metaPuzzle)) errs.push(`meta puzzle "${def.metaPuzzle}" doesn't exist`);

  const given = new Set<string>();
  for (const p of def.puzzles) {
    const at = `puzzle "${p.id}"`;
    if (!puzzleTypes.includes(p.type)) {
      errs.push(`${at}: unknown type "${p.type}"`);
      continue;
    }
    errs.push(...(getLogic(p.type).check?.(p.config) ?? []).map((e) => `${at}: ${e}`));
    if (p.hints.length < 3 || p.hints.length > 6) errs.push(`${at}: needs 3 to 6 hints`);
    if (!/^[0-9a-f]{64}$/.test(p.answerHash)) errs.push(`${at}: answerHash missing (run npm run hashes)`);
    for (const g of p.gives) {
      if (!pieceIds.has(g)) errs.push(`${at}: gives unknown piece "${g}"`);
      given.add(g);
    }
    for (const i of p.inputs ?? []) if (!pieceIds.has(i)) errs.push(`${at}: input "${i}" isn't a piece`);
    for (const r of p.requires?.puzzles ?? []) if (!puzzleIds.has(r)) errs.push(`${at}: requires unknown puzzle "${r}"`);
    for (const r of p.requires?.pieces?.of ?? []) if (!pieceIds.has(r)) errs.push(`${at}: requires unknown piece "${r}"`);
  }
  for (const pc of def.pieces) if (!given.has(pc.id)) errs.push(`piece "${pc.id}" is never given by a puzzle`);
  const meta = def.puzzles.find((p) => p.id === def.metaPuzzle);
  if (meta && !meta.inputs?.length) errs.push('the meta puzzle should list its input pieces');

  // Story: must compile (it already did to get here) and have intro and finale knots.
  try {
    const runner = new StoryRunner(def.story, { give() {}, flag() {}, solved: () => false, has: () => false });
    for (const k of ['intro', 'finale']) if (!runner.hasKnot(k)) errs.push(`story has no "${k}" knot`);
  } catch (e) {
    errs.push(`story failed to load: ${(e as Error).message}`);
  }

  // Reachability: solving every open puzzle in turn must reach the meta puzzle.
  // Flags set by the story aren't simulated here, so flag-gated puzzles count as reachable.
  const save = newSave(def);
  const stripFlags = (p: (typeof def.puzzles)[number]) => ({ ...p, requires: p.requires && { ...p.requires, flags: undefined } });
  let progressMade = true;
  while (progressMade) {
    progressMade = false;
    for (const p of def.puzzles.map(stripFlags)) {
      if (status(p, save) === 'open') {
        applySolve(def, save, p, null);
        progressMade = true;
      }
    }
  }
  for (const p of def.puzzles) if (!save.solved[p.id]) errs.push(`puzzle "${p.id}" can never open`);

  if (solutions) {
    for (const p of def.puzzles) {
      if (!(p.id in solutions)) {
        errs.push(`no solution written for "${p.id}"`);
        continue;
      }
      if (answerHash(id, p, solutions[p.id]) !== p.answerHash) errs.push(`solution for "${p.id}" doesn't match its answerHash`);
    }
  }
  return errs;
}
