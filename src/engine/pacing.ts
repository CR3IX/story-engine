/**
 * Human pace (docs/pacing-v5.md): the owner's rule, as pure engine rules.
 *
 *   "a human texts with me. He doesn't rapidly send like a bunch of texts autoplay the voice notes and stuff.
 *    So there should be zero autoplay... Maximum of two from the other side... I should be able to slowly read
 *    through it as a human being, and the next one shouldn't appear immediately."
 *
 * Every case gets these defaults; case.json `"pacing"` tunes them (e.g. `{ "maxIncoming": 2, "wpm": 230 }`).
 *  - Turn-taking: at most `maxIncoming` incoming items (messages, photos, voice notes, notes) in a row, then the
 *    player acts: a reply (an ink choice) or one tap action (play the voice note, open the photo, examine).
 *    The phone never delivers the next incoming item before that (`mayDeliver`), and the case checker reports every
 *    place in a story that breaks it (`checkPacing`).
 *  - Reading time: the next item (and its typing indicator) waits until the last one could be read
 *    (`readingMs`), then types for a time proportional to its length (`typingMs`).
 * Pure functions over the registry and the feed: no UI, no timers, tested without a browser.
 */
import { Story } from 'inkjs';
import type { Registry, StoryBlockDef } from './registry';
import type { Beat, CaseDef, Entry } from './types';
import { parseTags, knotNames } from '../story/storyRunner';
import { AMBIENT_GAP_MS, AMBIENT_TAG, withAmbient } from './ambient';

export interface Pacing {
  /** Incoming items in a row before the player must act. Default 2. */
  maxIncoming: number;
  /** Reading speed, words a minute. Default 230. */
  wpm: number;
  /** Shortest reading time of any item, ms. Default 1800. */
  minMs: number;
  /** The beat added to every reading time, ms. Default 600. */
  beatMs: number;
  /** Pause after a voice note finishes before the next item, ms. Default 2200. */
  afterVoiceMs: number;
  /** Extra reading time for a picture (photo, document), ms. Default 1400. */
  pictureMs: number;
  /** The other side's pause after the player's reply before they start typing, ms. Default 1200. */
  replyPauseMs: number;
  /** Typing speed of the other side, characters a second. Default 16. */
  typingCps: number;
  /** Typing time bounds, ms. Default 900 to 3600. */
  minTypingMs: number;
  maxTypingMs: number;
  /** Blocks v6: the soft gap before a line of an ambient thread arrives when that thread isn't open, ms. Default 2600. */
  ambientMs: number;
  /**
   * The case checker reports pacing breaks as errors (true, default) or only as warnings (false: hidden samples
   * and demos kept for reference). The phone enforces turn-taking either way.
   */
  check: boolean;
}

export const DEFAULT_PACING: Pacing = {
  maxIncoming: 2,
  wpm: 230,
  minMs: 1800,
  beatMs: 600,
  afterVoiceMs: 2200,
  pictureMs: 1400,
  replyPauseMs: 1200,
  typingCps: 16,
  minTypingMs: 900,
  maxTypingMs: 3600,
  ambientMs: AMBIENT_GAP_MS,
  check: true,
};

/** The case's pacing: case.json "pacing" over the defaults (bad values fall back to the default). */
export function pacingOf(def: { pacing?: Partial<Pacing> }): Pacing {
  const p = { ...DEFAULT_PACING };
  for (const [k, v] of Object.entries(def.pacing ?? {})) {
    if (!(k in p)) continue;
    const key = k as keyof Pacing;
    if (key === 'check') p.check = v !== false;
    else if (typeof v === 'number' && Number.isFinite(v) && v >= 0) (p as unknown as Record<string, number>)[key] = v;
  }
  p.maxIncoming = Math.max(1, Math.floor(p.maxIncoming));
  return p;
}

/** Problems in case.json "pacing" (for the checker). */
export function checkPacingConfig(def: { pacing?: Record<string, unknown> }): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(def.pacing ?? {})) {
    if (!(k in DEFAULT_PACING)) out.push(`pacing.${k}: unknown setting (known: ${Object.keys(DEFAULT_PACING).join(', ')})`);
    else if (k === 'check' ? typeof v !== 'boolean' : typeof v !== 'number' || !(v >= 0)) out.push(`pacing.${k}: must be ${k === 'check' ? 'true or false' : 'a number from 0'}`);
  }
  const m = def.pacing?.maxIncoming;
  if (typeof m === 'number' && (m < 1 || m > 3)) out.push('pacing.maxIncoming: must be 1 to 3 (the owner\'s rule is at most 2 from the other side)');
  return out;
}

/** The opt-out tag: a line tagged #burst neither counts toward nor waits for a turn (cutscene-like moments only). */
export const BURST_TAG = 'burst';

/**
 * How an entry counts for turn-taking:
 *  - "incoming": something from the other side to read (a message, a note, narration);
 *  - "action": incoming, and it gives the player a tap action (play the voice note, open the photo, examine);
 *  - "turn": the player's turn: a reply (choice), a solve, or a full-screen moment the player taps through
 *    (an answered call, a cutscene, a chapter card);
 *  - "none": doesn't count (the detective's own #me lines, cues, engine notes, #burst lines).
 * A block can say how it counts with the `turn` option; otherwise: takeovers and interstitials are turns,
 * held blocks (voice notes) are actions, anything else with a view is incoming.
 */
export type TurnRole = 'incoming' | 'action' | 'turn' | 'none';

export function blockRole(b: StoryBlockDef | undefined): TurnRole {
  if (!b || b.kind === 'cue') return 'none';
  if (b.turn) return b.turn;
  if (b.Takeover || b.interstitial) return 'turn';
  if (!b.View) return 'none';
  return b.hold ? 'action' : 'incoming';
}

export function turnRole(reg: Registry, e: Entry | undefined): TurnRole {
  if (!e) return 'none';
  if (e.k === 'choice') return 'turn';
  if (e.k === 'sys') return e.event === 'solved' ? 'turn' : 'none';
  // Ambient lines (docs/blocks-v6.md) live beside the story: they never count toward or wait for a turn.
  if (BURST_TAG in e.tags || 'me' in e.tags || AMBIENT_TAG in e.tags) return 'none';
  if (!e.block) return 'none';
  return blockRole(reg.storyBlock(e.block));
}

const counts = (r: TurnRole) => r === 'incoming' || r === 'action';

export interface Run {
  /** Incoming items delivered since the player's last turn. */
  run: number;
  /** Index of the latest incoming item in the run. */
  last?: number;
  /** Index of the latest action item in the run (what the player can tap to go on). */
  action?: number;
  /** Index of a held item (a voice note) not yet played: the feed waits for it whatever the count. */
  hold?: number;
}

/**
 * The run of incoming items before `delivered`, back to the player's last turn: a turn entry in the feed, or
 * `actedAt` (the delivered count when the player last made a tap action).
 */
export function incomingRun(reg: Registry, feed: Entry[], delivered: number, actedAt = 0): Run {
  const out: Run = { run: 0 };
  for (let i = Math.min(delivered, feed.length) - 1; i >= Math.max(0, actedAt); i--) {
    const e = feed[i];
    const r = turnRole(reg, e);
    if (r === 'turn') break;
    if (!counts(r)) continue;
    out.run++;
    out.last ??= i;
    if (r === 'action') {
      out.action ??= i;
      if (e.k === 'beat' && reg.storyBlock(e.block)?.hold) out.hold ??= i;
    }
  }
  return out;
}

export type Gate = { ok: true } | { ok: false; reason: 'turn' | 'hold'; at: number; action?: number };

/**
 * Whether the next entry may be delivered now under turn-taking. A held item (a voice note) waits for its play;
 * a counted item waits once `maxIncoming` arrived since the player's last turn.
 */
export function mayDeliver(reg: Registry, cfg: Pacing, feed: Entry[], delivered: number, actedAt = 0): Gate {
  const next = feed[delivered];
  if (!next) return { ok: true };
  const r = incomingRun(reg, feed, delivered, actedAt);
  // An ambient line may arrive while a voice note waits: it never interrupts and never counts.
  const ambient = next.k === 'beat' && AMBIENT_TAG in next.tags;
  if (r.hold !== undefined && turnRole(reg, next) !== 'turn' && !ambient) return { ok: false, reason: 'hold', at: r.hold, action: r.hold };
  if (counts(turnRole(reg, next)) && r.run >= cfg.maxIncoming) return { ok: false, reason: 'turn', at: r.last ?? delivered - 1, action: r.action };
  return { ok: true };
}

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** How long the player needs to read an entry before the next one may start to arrive (ms, before text speed). */
export function readingMs(reg: Registry, cfg: Pacing, e: Entry | undefined): number {
  if (!e) return 0;
  if (e.k === 'choice') return cfg.replyPauseMs;
  if (e.k === 'sys') return 0;
  const b = reg.storyBlock(e.block);
  if (!e.block || !b || b.kind === 'cue' || (!b.View && !b.Takeover)) return 0;
  if (b.read) return b.read(e, cfg);
  if (b.Takeover || b.interstitial) return cfg.beatMs;
  // A held item (a voice note) is read while it plays: after it, a longer beat.
  if (b.hold) return cfg.afterVoiceMs;
  const text = [e.text, ...(e.lines ?? []).map((l) => l.text)].join(' ');
  const pictures = e.tags.photo !== undefined || e.tags.doc !== undefined ? cfg.pictureMs : 0;
  return Math.max(cfg.minMs, (words(text) * 60000) / Math.max(60, cfg.wpm) + cfg.beatMs + pictures);
}

/** How long the other side types a line (ms, before text speed): proportional to its length. */
export function typingMs(cfg: Pacing, text: string): number {
  return Math.round(Math.min(cfg.maxTypingMs, Math.max(cfg.minTypingMs, 450 + (text.length * 1000) / Math.max(1, cfg.typingCps))));
}

/** The entry the player last saw arrive before `delivered`: the latest one that shows something. */
export function lastShown(reg: Registry, feed: Entry[], delivered: number): number {
  for (let i = Math.min(delivered, feed.length) - 1; i >= 0; i--) {
    const e = feed[i];
    if (e.k === 'beat' && AMBIENT_TAG in e.tags) continue; // ambient lines don't hold the story's reading clock
    if (readingMs(reg, DEFAULT_PACING, e) > 0) return i;
  }
  return -1;
}

/* ---------------- the checker ---------------- */

/** Which registered block claims a line: the first non-cue tag that names one (the session's rule). */
export function claimBlock(reg: Registry, tags: Record<string, string>): string {
  return Object.keys(tags).find((k) => reg.storyBlock(k) && reg.storyBlock(k)?.kind !== 'cue') ?? '';
}

export interface PacingIssue {
  knot: string;
  text: string;
  /** Line number in story.ink, when the source was given and the line was found. */
  line?: number;
  run: number;
}

const ENTRY_KNOT = /^(intro|finale|after_.+|chapter_\d+)$/;

/**
 * Plays every entry knot of the story (intro, after_<evidence>, finale, chapter_<n>) down every choice path and
 * reports each line that would be the (maxIncoming + 1)th incoming item with no player turn in between.
 * `source` (story.ink) adds line numbers.
 */
export function pacingIssues(def: CaseDef, source?: string, limit = 3000): PacingIssue[] {
  const reg = def.registry;
  const cfg = pacingOf(def);
  const story = new Story(def.story);
  for (const [name, fn] of [
    ['give', () => undefined],
    ['flag', () => undefined],
    ['solved', () => false],
    ['has', () => false],
  ] as const) {
    try {
      story.BindExternalFunction(name, fn, true);
    } catch {
      /* not declared */
    }
  }
  story.allowExternalFunctionFallbacks = true;
  const issues: PacingIssue[] = [];
  const seen = new Set<string>();
  for (const knot of knotNames(def.story).filter((k) => ENTRY_KNOT.test(k))) {
    let nodes = 0;
    const visited = new Set<string>();
    const walk = (state: string | null, run: number, collecting: string | null) => {
      if (++nodes > limit) return;
      if (state) story.state.LoadJson(state);
      else {
        story.ResetState();
        story.ChoosePathString(knot);
      }
      while (story.canContinue) {
        let text: string;
        try {
          text = (story.Continue() ?? '').trim();
        } catch {
          return; // a runtime error is the playthrough's to report
        }
        const tags = withAmbient(def, parseTags(story.currentTags ?? []));
        if (!text && !Object.keys(tags).length) continue;
        const beat: Beat = { text, tags };
        // Lines folded into a collecting block (#incall into a #call) are part of it.
        if (collecting && collecting in tags) continue;
        collecting = null;
        const block = claimBlock(reg, tags) || (text ? 'text' : '');
        const b = block ? reg.storyBlock(block) : undefined;
        if (b?.collect) collecting = b.collect;
        const r = turnRole(reg, { k: 'beat', block, text: beat.text, tags: beat.tags });
        if (r === 'turn') run = 0;
        else if (counts(r)) {
          run++;
          if (run > cfg.maxIncoming) {
            const key = `${knot}|${text}`;
            if (!seen.has(key)) {
              seen.add(key);
              issues.push({ knot, text: text || `#${block}`, run, line: source ? findLine(source, knot, text) : undefined });
            }
          }
          if (r === 'action') run = 0; // the player taps it: their turn
        }
      }
      const choices = story.currentChoices.length;
      if (!choices) return;
      const here = story.state.toJson();
      // The same story state reached twice (loops back to a hub) is explored once.
      const sig = `${story.state.currentPathString}|${choices}|${story.currentChoices.map((c) => c.text).join('/')}`;
      if (visited.has(sig)) return;
      visited.add(sig);
      for (let i = 0; i < choices; i++) {
        story.state.LoadJson(here);
        story.ChooseChoiceIndex(i);
        walk(story.state.toJson(), 0, null);
      }
    };
    walk(null, 0, null);
  }
  return issues;
}

/** Line number of a story line in the ink source: the first line after the knot's header that holds its text. */
export function findLine(source: string, knot: string, text: string): number | undefined {
  const lines = source.split('\n');
  const head = lines.findIndex((l) => new RegExp(`^\\s*={2,}\\s*${knot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(=+\\s*)?$`).test(l));
  // The text as written: {variables} were substituted, so match the longest plain run of words.
  const probe = text.replace(/\s+/g, ' ').trim();
  if (!probe) return undefined;
  const parts = probe.split(/[{}]/).sort((a, b) => b.length - a.length);
  const needle = parts[0].trim().slice(0, 60);
  if (!needle) return undefined;
  for (let i = Math.max(0, head); i < lines.length; i++) if (lines[i].includes(needle)) return i + 1;
  for (let i = 0; i < lines.length; i++) if (lines[i].includes(needle)) return i + 1;
  return undefined;
}

/** The checker's messages for pacing: errors, or warnings for a case with `"pacing": { "check": false }`. */
export function checkPacing(def: CaseDef, source?: string): { errors: string[]; warnings: string[] } {
  const cfg = pacingOf(def);
  const errors = checkPacingConfig(def as { pacing?: Record<string, unknown> });
  const msgs = pacingIssues(def, source).map(
    (i) =>
      `pacing: knot "${i.knot}"${i.line ? `, story.ink line ${i.line}` : ''}: "${i.text.length > 70 ? `${i.text.slice(0, 67)}...` : i.text}" is incoming item ${i.run} in a row with no player turn (at most ${cfg.maxIncoming}): give the player a reply (* [..]) or a tap action (voice note, photo, evidence) before it`,
  );
  if (cfg.check) return { errors: [...errors, ...msgs], warnings: [] };
  // Exempt (hidden samples kept for reference): one line, so the report stays readable; the phone still enforces it.
  return { errors, warnings: msgs.length ? [`pacing: ${msgs.length} place(s) break turn-taking; pacing.check is off for this case, so they are not errors (the phone still waits for the player's turn there)`] : [] };
}

/* ---------------- delivery timing ---------------- */

export interface DelayPlan {
  /** Time still owed to reading what came before (no typing indicator yet), ms. */
  read: number;
  /** Then the typing / recording indicator shows for this long, ms. */
  type: number;
}

/**
 * When the next entry may arrive: the reading time of what the player last saw (minus `elapsed`, the ms since
 * they could start reading it), any #pause on the line, then a typing time proportional to its length.
 * After the player's own reply the other side pauses (replyPauseMs) before typing. `speed` is the text speed
 * (0.5 fast .. 1.6 slow). `mode` is the phone's delivery mode. `afterAct`: the clock restarted on the player's tap
 * action or a closed full-screen view, so only a beat is owed (a voice note keeps its longer pause).
 */
export function deliveryPlan(
  reg: Registry,
  cfg: Pacing,
  feed: Entry[],
  delivered: number,
  o: { mode: 'live' | 'notify' | 'quiet'; speed: number; elapsed: number; afterAct?: boolean },
): DelayPlan {
  const next = feed[delivered];
  if (!next || next.k === 'choice') return { read: 0, type: 0 };
  // An ambient line for a thread that isn't open arrives quietly after a soft gap (docs/blocks-v6.md).
  if (next.k === 'beat' && AMBIENT_TAG in next.tags && o.mode !== 'live') return { read: Math.round(cfg.ambientMs * o.speed), type: 0 };
  const prev = lastShown(reg, feed, delivered);
  let owed = prev < 0 ? 0 : Math.max(0, readingMs(reg, cfg, feed[prev]) * o.speed - o.elapsed);
  // Just back from a tap action (the photo was looked at): a beat, not the whole reading time again.
  // After a voice note the longer pause stands.
  const pe = feed[prev];
  if (o.afterAct && !(pe?.k === 'beat' && reg.storyBlock(pe.block)?.hold)) owed = Math.min(owed, cfg.beatMs * 2 * o.speed);
  if (next.k === 'sys') return { read: Math.min(owed, cfg.beatMs * o.speed), type: 0 };
  let pause = 0;
  for (const [k, v] of Object.entries(next.tags)) pause += reg.storyBlock(k)?.wait?.(v) ?? 0;
  const b = next.block ? reg.storyBlock(next.block) : undefined;
  const shows = !!b && b.kind !== 'cue' && (!!b.View || !!b.Takeover);
  // A cue-only line (music, a sound, a pause) goes out after its own pause; the reading clock keeps running.
  if (!shows) return { read: pause * o.speed, type: 0 };
  let type = b?.pace ? b.pace(next) : typingMs(cfg, next.text);
  if ('me' in next.tags) type *= 0.6; // the detective's own line goes out a little faster than people type
  let read = owed + pause * o.speed;
  type *= o.speed;
  // A notification comes after a beat, the way a real message does.
  if (o.mode === 'notify' && read + type < 900) read = 900 - type;
  // The very first line comes quickly.
  if (delivered === 0 && read + type > 900) {
    read = 0;
    type = Math.min(type, 900);
  }
  return { read: Math.round(read), type: Math.round(type) };
}
