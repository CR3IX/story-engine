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
  try {
    return answerHash(registry, caseId, ev, answer) === ev.answerHash;
  } catch {
    return false;
  }
}
