/**
 * Anti-brute-force rules, shared by every evidence kind: a number of wrong tries, then a lockout that
 * can grow each time (like a real phone's passcode screen). Pure functions over GuardState, kept in the save
 * so a reload doesn't reset them. Kinds declare their rule with EvidenceLogic.lockout(config).
 */
import type { GuardState } from './types';

export interface Lockout {
  /** Wrong tries before a lockout. */
  tries: number;
  /** Length of the first lockout, in seconds. */
  seconds: number;
  /** Each later lockout lasts this many times longer (default 1: always the same). */
  growth?: number;
  /** A line shown while locked, e.g. "Too many tries. Wait a moment." */
  line?: string;
}

/** Reads a lockout from evidence config fields `tries`, `cooldown` (seconds), `growth`, `cooldownLine`. */
export function lockoutFrom(c: { tries?: number; cooldown?: number; growth?: number; cooldownLine?: string } | undefined, fallback?: Lockout): Lockout | undefined {
  const tries = c?.tries ?? fallback?.tries;
  const seconds = c?.cooldown ?? fallback?.seconds;
  if (!tries || tries < 1 || !seconds || seconds <= 0) return undefined;
  return { tries, seconds, growth: c?.growth ?? fallback?.growth ?? 1, line: c?.cooldownLine ?? fallback?.line };
}

/** Milliseconds left in a lockout (0: not locked). */
export function lockedFor(g: GuardState | undefined, now: number): number {
  return g?.until && g.until > now ? g.until - now : 0;
}

/** The state after a wrong try. */
export function afterMiss(g: GuardState | undefined, rule: Lockout | undefined, now: number): GuardState {
  const fails = (g?.fails ?? 0) + 1;
  if (!rule || fails < rule.tries) return { ...g, fails };
  const lockouts = (g?.lockouts ?? 0) + 1;
  const ms = rule.seconds * 1000 * Math.pow(rule.growth ?? 1, lockouts - 1);
  return { fails: 0, until: now + ms, lockouts };
}

/** Wrong tries left before the next lockout (Infinity without a rule). */
export function triesLeft(g: GuardState | undefined, rule: Lockout | undefined): number {
  return rule ? rule.tries - (g?.fails ?? 0) : Infinity;
}
