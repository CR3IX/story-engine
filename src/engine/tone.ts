/**
 * Tone choices (docs/blocks-v6.md, block 4). The owner picked "small choices change tone, not the ending": a reply
 * can make a character warmer or colder towards the detective, and that changes how they talk, never what the
 * player can find or how the case ends.
 *
 *  - A choice tagged `#tone:<Name>+1` (or `-1`, `+2`...) moves that character's attitude, kept in save.tone and
 *    clamped to `tone.range` (default -2..+2). Put the tag inside the brackets so the very next lines can react:
 *    `* [I'm sorry. #tone:Daniel+1]`. A tag after the brackets works too, from the next story step on.
 *  - The value is mirrored into ink as `tone_<Name>` and `tone_<name>` (declare one: `VAR tone_daniel = 0`), so the
 *    story can word a line differently: `{tone_daniel < 0: Fine.|Thank you. That helps.} #speaker:Daniel`.
 *  - A subtle cue on the phone, from case.json `"tone"`: when a character is cold (at or below `cold.at`, default -1)
 *    or warm (at or above `warm.at`, default +1) their lines carry `#mood:cold` / `#mood:warm` (stamped by the session;
 *    a writer may also set it on a line): the typing time is scaled by `delay` (cold: slower to reply, warm: quicker)
 *    and, with `style`, the bubble gets a faint cool or warm edge.
 *  - It never gates evidence or the ending: the case checker plays every entry knot at both ends of the range and
 *    fails a case whose evidence, clues or leads differ (src/engine/checksV6.ts).
 * Pure: no UI.
 */
import type { CaseData, CaseSave, Entry } from './types';

export interface ToneCue {
  /** Attitude at which the cue starts (cold: at or below, warm: at or above). */
  at?: number;
  /** Multiplies the character's typing time (and the pause before it). Cold default 1.5, warm 0.9. */
  delay?: number;
  /** A faint cool or warm edge on the character's bubbles. Default true. */
  style?: boolean;
}

export interface ToneConfig {
  /** Lowest and highest attitude. Default [-2, 2]. */
  range?: [number, number];
  cold?: ToneCue;
  warm?: ToneCue;
  /** Characters whose attitude the case tracks (for the checker). Default: every character a #tone tag names. */
  characters?: string[];
}

export type Mood = 'cold' | 'warm';
export const MOOD_TAG = 'mood';
export const TONE_TAG = 'tone';

export interface ResolvedTone {
  range: [number, number];
  cold: Required<ToneCue>;
  warm: Required<ToneCue>;
}

export function toneOf(def: Pick<CaseData, 'tone'>): ResolvedTone {
  const t = def.tone ?? {};
  const r = Array.isArray(t.range) && t.range.length === 2 && t.range.every((n) => Number.isFinite(n)) ? ([Math.min(...t.range), Math.max(...t.range)] as [number, number]) : ([-2, 2] as [number, number]);
  return {
    range: r,
    cold: { at: t.cold?.at ?? -1, delay: t.cold?.delay ?? 1.5, style: t.cold?.style ?? true },
    warm: { at: t.warm?.at ?? 1, delay: t.warm?.delay ?? 0.9, style: t.warm?.style ?? true },
  };
}

/** "Daniel+1 Agnes-2" → [{ name: "Daniel", delta: 1 }, ...]. A bare name means +1. Invalid parts are skipped. */
export function parseTone(value: string): { name: string; delta: number }[] {
  const out: { name: string; delta: number }[] = [];
  for (const part of value.split(/[\s,]+/).filter(Boolean)) {
    const m = /^([^+-]+?)([+-]\d+)?$/.exec(part);
    if (!m) continue;
    out.push({ name: m[1], delta: m[2] ? Number(m[2]) : 1 });
  }
  return out;
}

/** The ink variable names that mirror a character's attitude: tone_<Name> and tone_<name>. */
export function toneVars(name: string): string[] {
  const base = name.replace(/[^A-Za-z0-9_]/g, '_');
  return [...new Set([`tone_${base}`, `tone_${base.toLowerCase()}`])];
}

/** A character's attitude now (0 when untouched). */
export const attitude = (save: Pick<CaseSave, 'tone'>, name: string) => save.tone?.[name] ?? 0;

/**
 * Applies any #tone tag in `tags` to the save, clamped to the range, and mirrors it into ink with `setVar`.
 * Returns whether anything changed.
 */
export function applyTone(def: Pick<CaseData, 'tone'>, save: CaseSave, tags: Record<string, string>, setVar?: (name: string, value: number) => void): boolean {
  const v = tags[TONE_TAG];
  if (v === undefined) return false;
  const { range } = toneOf(def);
  let changed = false;
  for (const { name, delta } of parseTone(v)) {
    const next = Math.max(range[0], Math.min(range[1], attitude(save, name) + delta));
    if (next !== attitude(save, name) || save.tone?.[name] === undefined) {
      save.tone = { ...(save.tone ?? {}), [name]: next };
      changed = true;
    }
    for (const n of toneVars(name)) setVar?.(n, next);
  }
  return changed;
}

/** The mood a character's lines carry now, if any. */
export function moodOf(def: Pick<CaseData, 'tone'>, save: Pick<CaseSave, 'tone'>, name: string | undefined): Mood | undefined {
  if (!name || save.tone?.[name] === undefined) return undefined;
  const t = toneOf(def);
  const a = attitude(save, name);
  if (a <= t.cold.at) return 'cold';
  if (a >= t.warm.at) return 'warm';
  return undefined;
}

/** Stamps #mood on a character's line when they are cold or warm (same object when nothing changes). */
export function withMood(def: Pick<CaseData, 'tone'>, save: Pick<CaseSave, 'tone'>, tags: Record<string, string>): Record<string, string> {
  if (MOOD_TAG in tags || 'me' in tags || !tags.speaker) return tags;
  const m = moodOf(def, save, tags.speaker);
  return m ? { ...tags, [MOOD_TAG]: m } : tags;
}

/** The mood of a feed entry (#mood:cold or #mood:warm). */
export function moodOfEntry(e: Entry | undefined): Mood | undefined {
  if (!e || e.k !== 'beat') return undefined;
  const m = e.tags[MOOD_TAG];
  return m === 'cold' || m === 'warm' ? m : undefined;
}

/** How much slower (or quicker) the entry's speaker replies: the typing-time factor of its mood. */
export function toneDelay(def: Pick<CaseData, 'tone'>, e: Entry | undefined): number {
  const m = moodOfEntry(e);
  if (!m) return 1;
  const d = toneOf(def)[m].delay;
  return Number.isFinite(d) && d > 0 ? d : 1;
}

/** CSS class for a line's bubble row: "mood-cold" / "mood-warm" when the cue has style, else "". */
export function moodClass(def: Pick<CaseData, 'tone'>, e: Entry | undefined): string {
  const m = moodOfEntry(e);
  return m && toneOf(def)[m].style ? `mood-${m}` : '';
}

/** Problems with case.json "tone" and the #tone / #mood tags (for the checker). */
export function checkToneConfig(def: CaseData, tags: { key: string; value: string }[]): string[] {
  const errs: string[] = [];
  const t = def.tone;
  if (t?.range && (!Array.isArray(t.range) || t.range.length !== 2 || !t.range.every((n) => Number.isInteger(n)) || t.range[0] >= 0 || t.range[1] <= 0))
    errs.push('tone.range: must be two whole numbers around 0, e.g. [-2, 2]');
  for (const k of ['cold', 'warm'] as const) {
    const c = t?.[k];
    if (c?.delay !== undefined && !(typeof c.delay === 'number' && c.delay > 0 && c.delay <= 3)) errs.push(`tone.${k}.delay: must be a number above 0 and at most 3`);
    if (c?.at !== undefined && !Number.isInteger(c.at)) errs.push(`tone.${k}.at: must be a whole number`);
  }
  const chars = new Set(Object.keys(def.characters ?? {}));
  for (const n of t?.characters ?? []) if (!chars.has(n)) errs.push(`tone.characters: "${n}" is not in "characters"`);
  for (const { key, value } of tags) {
    if (key === TONE_TAG) {
      const parts = parseTone(value);
      if (!parts.length) errs.push(`story tag #tone:${value}: write #tone:<Name>+1 or #tone:<Name>-1`);
      for (const p of parts) if (!chars.has(p.name)) errs.push(`story tag #tone:${value}: "${p.name}" is not in "characters"`);
    }
    if (key === MOOD_TAG && value !== 'cold' && value !== 'warm') errs.push(`story tag #mood:${value}: must be cold or warm`);
  }
  return errs;
}
