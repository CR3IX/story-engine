/**
 * Pure functions over a CaseSave: what is found, open, solved; what solving does; hints.
 * No UI and no storage here, so it is easy to test and reuse.
 */
import type { CaseDef, CaseSave, ClueDef, EvidenceDef, Requirement } from './types';

export type EvidenceStatus = 'hidden' | 'locked' | 'open' | 'solved';

export function newSave(def: CaseDef, now = Date.now()): CaseSave {
  return {
    schema: 2,
    caseId: def.meta.id,
    caseVersion: def.meta.version,
    startedAt: now,
    updatedAt: now,
    feed: [],
    delivered: 0,
    choices: [],
    solved: {},
    answers: {},
    clues: {},
    found: {},
    flags: [],
    hints: {},
    mistakes: {},
    drafts: {},
    seen: {},
    takeovers: {},
    cutscenes: [],
  };
}

const hasClue = (save: CaseSave, id: string) => save.clues[id] !== undefined;

export function meets(req: Requirement | undefined, save: CaseSave): boolean {
  if (!req) return true;
  if (req.evidence?.some((p) => !save.solved[p])) return false;
  if (req.flags?.some((f) => !save.flags.includes(f))) return false;
  if (req.clues) {
    const { of, atLeast } = Array.isArray(req.clues) ? { of: req.clues, atLeast: req.clues.length } : req.clues;
    if (of.filter((c) => hasClue(save, c)).length < atLeast) return false;
  }
  return true;
}

/** True once the player has been shown feed entry `index`. */
export const seenAt = (save: CaseSave, index: number | undefined) => index !== undefined && index < save.delivered;

/** Logical status, regardless of what the feed has delivered yet. */
export function logicalStatus(ev: EvidenceDef, save: CaseSave): EvidenceStatus {
  if (save.solved[ev.id]) return 'solved';
  if (save.found[ev.id] === undefined) return 'hidden';
  return meets(ev.requires, save) ? 'open' : 'locked';
}

/** What the player sees: evidence stays hidden until the feed has delivered the moment it was handed over. */
export function status(ev: EvidenceDef, save: CaseSave): EvidenceStatus {
  if (save.solved[ev.id]) return 'solved';
  if (!seenAt(save, save.found[ev.id])) return 'hidden';
  return meets(ev.requires, save) ? 'open' : 'locked';
}

export function evidenceById(def: CaseDef, id: string): EvidenceDef {
  const p = def.evidence.find((x) => x.id === id);
  if (!p) throw new Error(`No evidence "${id}" in case ${def.meta.id}`);
  return p;
}

export function finalEvidence(def: CaseDef): EvidenceDef {
  return def.evidence.find((e) => e.final) ?? def.evidence[def.evidence.length - 1];
}

/** Clues the player can see on the Clue sheet, in case order. */
export function visibleClues(def: CaseDef, save: CaseSave): ClueDef[] {
  return def.clues.filter((c) => save.clues[c.id] === -1 || seenAt(save, save.clues[c.id]));
}

/** Marks evidence solved and hands over its clues (shown at once on the Clue sheet). */
export function applySolve(def: CaseDef, save: CaseSave, ev: EvidenceDef, answer: unknown, now = Date.now()): void {
  save.solved[ev.id] = now;
  save.answers[ev.id] = answer;
  delete save.drafts[ev.id];
  if (save.found[ev.id] === undefined) save.found[ev.id] = save.feed.length;
  save.feed.push({ k: 'sys', event: 'solved', id: ev.id });
  for (const c of ev.clues) giveClue(save, c, -1);
  if (ev.final) save.finishedAt = now;
}

/** Gives a clue. `at` is the feed index that reveals it, or -1 to show it at once. */
export function giveClue(save: CaseSave, clue: string, at: number) {
  if (save.clues[clue] !== undefined) return;
  save.clues[clue] = at;
  save.feed.push({ k: 'sys', event: 'clue', id: clue });
  if (at >= 0) save.clues[clue] = save.feed.length - 1;
}

/**
 * Evidence the story never hands over opens by itself once its requirements hold
 * (typically the final case board, once every clue is in). Adds an "unlock" entry for each.
 */
export function autoUnlock(def: CaseDef, save: CaseSave): string[] {
  const opened: string[] = [];
  for (const ev of def.evidence) {
    if (save.found[ev.id] !== undefined || def.handed.includes(ev.id) || !ev.requires) continue;
    if (!meets(ev.requires, save)) continue;
    save.found[ev.id] = save.feed.length;
    save.feed.push({ k: 'sys', event: 'unlock', id: ev.id });
    opened.push(ev.id);
  }
  return opened;
}

export function revealHint(save: CaseSave, ev: EvidenceDef): number {
  const n = Math.min((save.hints[ev.id] ?? 0) + 1, ev.hints.length);
  save.hints[ev.id] = n;
  return n;
}

export function progress(def: CaseDef, save: CaseSave) {
  const total = def.evidence.length;
  const solved = def.evidence.filter((p) => save.solved[p.id]).length;
  const hints = Object.values(save.hints).reduce((a, b) => a + b, 0);
  const mistakes = Object.values(save.mistakes).reduce((a, b) => a + b, 0);
  return { total, solved, hints, mistakes, clues: visibleClues(def, save).length, clueTotal: def.clues.length, finished: !!save.finishedAt };
}

/** 3 stars for a clean solve, fewer as hints and wrong guesses pile up. */
export function rating(def: CaseDef, save: CaseSave): 1 | 2 | 3 {
  const { hints, mistakes, total } = progress(def, save);
  const cost = hints + mistakes / 2;
  if (cost <= total * 0.25) return 3;
  if (cost <= total) return 2;
  return 1;
}
