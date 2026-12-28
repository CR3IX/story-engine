import { sha256 } from './sha256';
import type { Registry } from './registry';
import type { EvidenceDef } from './types';

export function normalize(s: string): string {
  return s.normalize('NFKC').trim().replace(/\s+/g, ' ').toUpperCase();
}

/** Turns a player's answer into the canonical string the hash is made from, using the kind's logic. */
export function canonical(registry: Registry, ev: EvidenceDef, answer: unknown): string {
  const kind = registry.evidenceKind(ev.kind);
  if (!kind) throw new Error(`Unknown evidence kind "${ev.kind}"`);
  return normalize(kind.logic.serialize(answer, ev.config));
}

export function answerHash(registry: Registry, caseId: string, ev: EvidenceDef, answer: unknown): string {
  return sha256(`${caseId}:${ev.id}:${canonical(registry, ev, answer)}`);
}

export function isCorrect(registry: Registry, caseId: string, ev: EvidenceDef, answer: unknown): boolean {
  return matchesAny(registry, caseId, ev, answer);
}

/** Whether an answer matches the evidence's hash or one of its other accepted answers (altHashes). */
export function matchesAny(registry: Registry, caseId: string, ev: EvidenceDef, answer: unknown): boolean {
  try {
    const h = answerHash(registry, caseId, ev, answer);
    return h === ev.answerHash || !!ev.altHashes?.includes(h);
  } catch {
    return false;
  }
}

/**
 * A solution in solutions.json is the answer itself, or { "$any": [answer, other, ...] } when several answers
 * are right (e.g. two different pairs of evidence prove the same thing). The first is the main one.
 */
export function solutionList(sol: unknown): unknown[] {
  if (sol && typeof sol === 'object' && !Array.isArray(sol) && Array.isArray((sol as { $any?: unknown[] }).$any)) return (sol as { $any: unknown[] }).$any;
  return [sol];
}
