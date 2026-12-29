/**
 * Routing: which Messages thread (or app) each feed entry belongs to, and when the phone may deliver the next one.
 * Pure functions over the case and the feed, so they are tested without a browser.
 *
 * Rules, in order, for a story line:
 *   1. #thread:<id> puts it in that thread.
 *   2. A block registered with `app` (calls → "phone") belongs to that app; takeovers and interstitials
 *      (cutscenes, chapter cards) and cue-only lines belong to no thread.
 *   3. A line with #speaker goes to that character's thread (characters.<name>.thread, else their own).
 *   4. Anything else (the detective's #me lines, narration, evidence handed over without a speaker) joins the
 *      conversation around it: the next line with a speaker in the same story step, else the previous thread.
 * Choices go to the thread they answer (after a call, the caller's). Engine events go to apps: new evidence → "evidence", story clues → "notes".
 */
import type { CaseDef, Entry, ThreadDef } from '../engine/types';
import type { Route } from './types';
import { isAmbient } from '../engine/ambient';

type Beat = Entry & { k: 'beat' };

/** The thread a speaker's lines go to by default. */
export const speakerThread = (def: CaseDef, speaker: string) => def.characters?.[speaker]?.thread ?? speaker;

/** A thread's display info: phone.threads entry, else the character it is named after. */
export function threadInfo(def: CaseDef, id: string): ThreadDef & { id: string; speaker?: string } {
  const t = def.phone?.threads?.[id];
  const ch = def.characters?.[id];
  if (t) return { id, ...t, art: t.art ?? (t.members?.length ? undefined : ch?.art) };
  return { id, name: ch?.name ?? id, art: ch?.art, speaker: ch ? id : undefined };
}

/** Explicit thread or speaker thread of a story line, or undefined when it should follow the conversation. */
function ownThread(def: CaseDef, e: Beat): string | undefined {
  if (e.tags.thread) return e.tags.thread;
  if (e.tags.speaker && !('me' in e.tags)) return speakerThread(def, e.tags.speaker);
  return undefined;
}

/** Story lines that never go to a thread: app-owned blocks, takeovers, interstitials, cue-only lines. */
function fixedRoute(def: CaseDef, e: Beat): Route | undefined {
  if (e.tags.thread) return undefined;
  if (!e.block) return null;
  const b = def.registry.storyBlock(e.block);
  if (b?.app) return { app: b.app };
  if (b?.Takeover || b?.interstitial || !b?.View) return null;
  return undefined;
}

export function routeFeed(def: CaseDef, feed: Entry[]): Route[] {
  const out: Route[] = [];
  let cur: string | undefined;
  for (let i = 0; i < feed.length; i++) {
    const e = feed[i];
    if (e.k === 'sys') {
      out.push(e.event === 'unlock' ? { app: 'evidence' } : e.event === 'clue' ? { app: 'notes' } : null);
      continue;
    }
    if (e.k === 'choice') {
      out.push(cur ? { thread: cur } : null);
      continue;
    }
    const fixed = fixedRoute(def, e);
    if (fixed !== undefined) {
      out.push(fixed);
      // After a call, the conversation is with the caller (a choice made on the call answers them).
      const caller = callerOf(def, e);
      if (caller) cur = speakerThread(def, caller);
      continue;
    }
    let t = ownThread(def, e);
    // An ambient line (docs/blocks-v6.md) goes to its own thread and never becomes the conversation around it.
    if (t && isAmbient(e)) {
      out.push({ thread: t });
      continue;
    }
    if (!t) {
      // Look ahead within this story step: engine notes (clues, unlocks) don't end it; a solve or a choice does.
      for (let j = i + 1; j < feed.length; j++) {
        const n = feed[j];
        if (n.k === 'choice' || (n.k === 'sys' && n.event === 'solved')) break;
        if (n.k !== 'beat' || isAmbient(n)) continue;
        const f = fixedRoute(def, n);
        if (f !== undefined) {
          if (f) break; // a call or another app's line ends the conversation
          continue; // cue-only lines don't
        }
        t = ownThread(def, n);
        if (t) break;
      }
    }
    t ??= cur ?? def.phone?.defaultThread ?? firstThread(def, feed);
    cur = t;
    out.push(t ? { thread: t } : null);
  }
  return out;
}

function firstThread(def: CaseDef, feed: Entry[]): string | undefined {
  for (const e of feed) if (e.k === 'beat' && !isAmbient(e) && fixedRoute(def, e) === undefined) {
    const t = ownThread(def, e);
    if (t) return t;
  }
  const first = Object.keys(def.characters ?? {})[0];
  return first ? speakerThread(def, first) : undefined;
}

/** The character an app-owned line is with (a call's #call:<Name>), if it names one. */
function callerOf(def: CaseDef, e: Beat): string | undefined {
  const v = e.block ? e.tags[e.block] : undefined;
  return v && def.registry.storyBlock(e.block)?.app && def.characters?.[v] ? v : undefined;
}

/** The conversation open after the first n entries: where the story's next choices are answered. */
export function conversationAt(def: CaseDef, feed: Entry[], routes: Route[], n: number): string | undefined {
  for (let i = Math.min(n, feed.length) - 1; i >= 0; i--) {
    const r = routes[i];
    const e = feed[i];
    if (isAmbient(e)) continue;
    if (r && 'thread' in r) return r.thread;
    if (e.k === 'beat') {
      const c = callerOf(def, e);
      if (c) return speakerThread(def, c);
    }
  }
  return def.phone?.defaultThread;
}

export const threadOf = (r: Route | undefined) => (r && 'thread' in r ? r.thread : undefined);
export const appOf = (r: Route | undefined) => (r && 'app' in r ? r.app : undefined);

/**
 * How the next entry may arrive:
 *  - "wait": not now (the phone screen isn't visible, something full-screen is open, or the thread already has
 *    an unread line, so the conversation waits for the player to open it);
 *  - "live": into the open thread, with a typing indicator;
 *  - "notify": into a thread or app that isn't open, with a banner and a badge;
 *  - "quiet": nowhere visible (cues, takeovers), or the detective's own line into a thread that isn't open
 *    (it is sent, not received: no banner).
 */
export type DeliveryMode = 'wait' | 'live' | 'notify' | 'quiet';

export interface DeliveryInput {
  /** The page is visible and the phone screen is on (lock screen counts). */
  visible: boolean;
  /** A takeover, interstitial or other full-screen moment is open. */
  blocked: boolean;
  route: Route | undefined;
  /** Thread open on screen right now. */
  viewing?: string;
  /** Unread lines in the route's thread. */
  unread: number;
  /** Lines allowed to pile up unread in one thread before the story waits. Default 1. */
  burst?: number;
  /** The line is the detective's own (#me or a reply): it never notifies, it just goes out. */
  own?: boolean;
  /** The line belongs to an ambient thread (docs/blocks-v6.md): it never notifies and never waits for the thread. */
  ambient?: boolean;
}

export function deliveryMode(i: DeliveryInput): DeliveryMode {
  if (!i.visible || i.blocked) return 'wait';
  const t = threadOf(i.route);
  if (t) {
    if (t === i.viewing) return 'live';
    if (i.ambient) return 'quiet';
    if (i.unread >= (i.burst ?? 1)) return 'wait';
    return i.own ? 'quiet' : 'notify';
  }
  return appOf(i.route) ? 'notify' : 'quiet';
}
