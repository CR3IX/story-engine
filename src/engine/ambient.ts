/**
 * Ambient threads (docs/blocks-v6.md, block 2: the lived-in phone). Everyday threads with no clues (a group chat
 * about a birthday cake, a dentist reminder) make the phone feel like someone's life. The owner: "the world has to
 * react to me, not the world shouldn't throw its reaction on me."
 *
 * A thread is ambient when case.json marks it (`"phone": { "threads": { "<id>": { "name": "...", "ambient": true } } }`),
 * and a single line can be made ambient with `#ambient`. The session stamps every such line with the `ambient` tag
 * when it enters the feed, so the rest of the engine reads one tag:
 *  - pacing: an ambient line never counts toward the player's turn, never waits for it and never resets the
 *    reading clock (src/engine/pacing.ts turnRole);
 *  - routing: an ambient line never becomes "the conversation" that narration and replies join (src/phone/routing.ts);
 *  - delivery: it arrives gently: live with a typing indicator when its thread is open, otherwise quietly (no banner,
 *    no sound), after a soft gap (`pacing.ambientMs`), and it never makes the story wait for the thread to be opened.
 * Pure: no UI.
 */
import type { CaseData, Entry } from './types';

/** The tag the session stamps on ambient lines (and that a writer may put on any single line). */
export const AMBIENT_TAG = 'ambient';

/** Default soft gap before an ambient line arrives (ms, before text speed). */
export const AMBIENT_GAP_MS = 2600;

/** Thread ids case.json marks ambient. */
export function ambientThreads(def: Pick<CaseData, 'phone'>): Set<string> {
  return new Set(Object.entries(def.phone?.threads ?? {}).filter(([, t]) => t.ambient === true).map(([id]) => id));
}

/** The thread a line names or its speaker's default thread (the routing rule, without the phone's look-ahead). */
function ownThread(def: Pick<CaseData, 'characters'>, tags: Record<string, string>): string | undefined {
  if (tags.thread) return tags.thread;
  if (tags.speaker && !('me' in tags)) return def.characters?.[tags.speaker]?.thread ?? tags.speaker;
  return undefined;
}

/** Whether a line belongs to an ambient thread (or carries #ambient). */
export function isAmbientLine(def: Pick<CaseData, 'phone' | 'characters'>, tags: Record<string, string>, threads = ambientThreads(def)): boolean {
  if (AMBIENT_TAG in tags) return true;
  const t = ownThread(def, tags);
  return !!t && threads.has(t);
}

/** Returns the tags with `ambient` stamped on when the line is ambient (same object when nothing changes). */
export function withAmbient(def: Pick<CaseData, 'phone' | 'characters'>, tags: Record<string, string>): Record<string, string> {
  if (AMBIENT_TAG in tags || !isAmbientLine(def, tags)) return tags;
  return { ...tags, [AMBIENT_TAG]: '' };
}

/** Whether a feed entry is an ambient line (stamped by the session). */
export const isAmbient = (e: Entry | undefined): boolean => !!e && e.k === 'beat' && AMBIENT_TAG in e.tags;
