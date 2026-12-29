/**
 * The case checker's blocks-v6 rules (docs/blocks-v6.md). Called by tools/checkCase.ts.
 *
 * Errors (the case is wrong):
 *  - case.json "social", "tone", "recap" and their story tags (#post, #story, #share, #tone, #mood);
 *  - an ambient line that carries a clue, evidence or a lead (ambient lines arrive quietly and can be missed);
 *  - tone gates something: playing an entry knot with every tone_<name> at the bottom of the range hands over
 *    other evidence, clues, leads or flags than at the top ("small choices change tone, not the ending").
 * Warnings (advice the writer should act on; each starts with its rule's name):
 *  - "lived-in:" the case has no ambient content (an ambient thread, an #ambient line, a social post marked ambient);
 *  - "hook:" the first "wait, that's wrong" moment (evidence, a clue, a lead, a deleted or edited message, a photo
 *    or post to examine) comes later than about two minutes of reading, or the intro has none;
 *  - "ending:" after the final solve the story sets up a new mystery (new evidence, a lead, a chapter, a stranger,
 *    a closing question or a cliffhanger line); "once the case is solved, it shouldn't end in a cliffhanger";
 *  - "recap:" a knot's #recap line (not a chapter card's) longer than one short sentence.
 * Pure: plays the compiled story with inkjs, no UI.
 */
import { Story } from 'inkjs';
import type { Beat, CaseDef } from './types';
import { knotNames, parseTags, scanTags } from '../story/storyRunner';
import { claimBlock, pacingOf, readingMs, typingMs } from './pacing';
import { AMBIENT_TAG, ambientThreads, withAmbient } from './ambient';
import { checkSocial, postEvidence, posts } from './social';
import { checkToneConfig, toneOf } from './tone';
import { checkRecapConfig, RECAP_TAG } from './recap';
import { presentedOnPhoto } from './visual';
import { chapterInfo } from './runtime';

const ENTRY_KNOT = /^(intro|finale|after_.+|chapter_\d+)$/;

/** About two minutes (the owner: the first real "wait, that's wrong" moment within about two minutes). */
export const HOOK_MS = 120_000;

interface Sink {
  clues: Set<string>;
  flags: Set<string>;
}

interface Visitor {
  beat(b: Beat, sink: Sink): void;
  /** A path ended (no more choices); `last` is the last line with text on it. */
  end?(last: Beat | undefined): void;
}

/**
 * Plays `knot` down every choice path (states seen twice are explored once), with ink variables preset.
 * Ink externals record what they hand over: give(clue), flag(name).
 */
function walk(def: CaseDef, knot: string, vars: Record<string, number>, v: Visitor, limit = 2500, firstOnly = false) {
  const story = new Story(def.story);
  const sink: Sink = { clues: new Set(), flags: new Set() };
  const bind = (name: string, fn: (...a: any[]) => any) => {
    try {
      story.BindExternalFunction(name, fn, false);
    } catch {
      /* not declared */
    }
  };
  bind('give', (c: string) => void sink.clues.add(String(c)));
  bind('flag', (f: string) => void sink.flags.add(String(f)));
  bind('solved', () => false);
  bind('has', () => false);
  story.allowExternalFunctionFallbacks = true;
  let nodes = 0;
  const visited = new Set<string>();
  const run = (state: string | null) => {
    if (++nodes > limit) return;
    if (state) story.state.LoadJson(state);
    else {
      story.ResetState();
      for (const [k, val] of Object.entries(vars)) {
        try {
          story.variablesState.$(k, val);
        } catch {
          /* not declared */
        }
      }
      story.ChoosePathString(knot);
    }
    let last: Beat | undefined;
    while (story.canContinue) {
      let text: string;
      try {
        text = (story.Continue() ?? '').trim();
      } catch {
        return;
      }
      const tags = withAmbient(def, parseTags(story.currentTags ?? []));
      if (!text && !Object.keys(tags).length) continue;
      const b = { text, tags };
      v.beat(b, sink);
      if (text) last = b;
    }
    const n = story.currentChoices.length;
    if (!n) return v.end?.(last);
    const here = story.state.toJson();
    const sig = `${story.state.currentPathString}|${n}|${story.currentChoices.map((c) => c.text).join('/')}`;
    if (visited.has(sig)) return;
    visited.add(sig);
    for (let i = 0; i < (firstOnly ? 1 : n); i++) {
      story.state.LoadJson(here);
      story.ChooseChoiceIndex(i);
      run(story.state.toJson());
    }
  };
  run(null);
  return sink;
}

const ids = (v: string | undefined) => (v ? v.split(/[\s,]+/).filter(Boolean) : []);
const short = (t: string) => (t.length > 70 ? `${t.slice(0, 67)}...` : t);

/** Tone variables the story declares (VAR tone_<name> = ...). */
export function toneVarsDeclared(json: string): string[] {
  return [...new Set([...json.matchAll(/"VAR=":\s*"(tone_[A-Za-z0-9_]+)"/g)].map((m) => m[1]))];
}

/** What an entry knot hands over on every path: evidence, clues, leads, flags, chapters. */
function handedOver(def: CaseDef, knot: string, vars: Record<string, number>): Set<string> {
  const out = new Set<string>();
  const sink = walk(def, knot, vars, {
    beat: (b) => {
      for (const id of ids(b.tags.evidence)) out.add(`evidence ${id}`);
      for (const id of ids(b.tags.clue)) out.add(`clue ${id}`);
      for (const id of ids(b.tags.lead)) out.add(`lead ${id}`);
      if (b.tags.chapter) out.add(`chapter ${b.tags.chapter}`);
    },
  });
  for (const c of sink.clues) out.add(`clue ${c}`);
  for (const f of sink.flags) out.add(`flag ${f}`);
  return out;
}

/** A line that hooks: something to doubt or examine. */
function hooks(def: CaseDef, tags: Record<string, string>): boolean {
  if (tags.evidence || tags.clue || tags.lead || 'deleted' in tags || 'edited' in tags) return true;
  const pic = tags.photo ?? tags.doc;
  if (pic && presentedOnPhoto(def, pic).length) return true;
  for (const id of [...ids(tags.post), ...ids(tags.share)]) {
    const p = posts(def).find((x) => x.id === id);
    if (p && postEvidence(def, p)) return true;
  }
  return false;
}

const CLIFF = /\b(to be continued|unknown number|it'?s not over|this isn'?t over|isn'?t over yet|one more thing|who sent (this|it)|someone else (knew|was)|wasn'?t alone|not the only one|another (body|case|victim|letter|message)|it'?s starting again|see you soon)\b/i;

export function checkV6(def: CaseDef): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const tags = scanTags(def.story);
  errors.push(...checkSocial(def, tags));
  errors.push(...checkToneConfig(def, tags));
  errors.push(...checkRecapConfig(def));
  for (const [id, t] of Object.entries(def.phone?.threads ?? {})) if (t.ambient !== undefined && typeof t.ambient !== 'boolean') errors.push(`phone thread "${id}": ambient must be true or false`);

  const knots = knotNames(def.story).filter((k) => ENTRY_KNOT.test(k));
  const reg = def.registry;
  const cfg = pacingOf(def);

  // Ambient lines: never a clue; and whether the case has any lived-in content at all.
  let ambientLines = 0;
  const speakersBefore = new Set<string>();
  const ambientIssues = new Set<string>();
  const longRecaps = new Set<string>();
  for (const k of knots) {
    walk(def, k, {}, {
      beat: (b) => {
        if (AMBIENT_TAG in b.tags) {
          ambientLines++;
          if (b.tags.evidence || b.tags.clue || b.tags.lead) ambientIssues.add(`ambient line in knot "${k}" carries ${b.tags.evidence ? 'evidence' : b.tags.clue ? 'a clue' : 'a lead'} ("${short(b.text)}"): ambient lines arrive quietly and may be missed; move it to a story thread`);
        }
        // A chapter card's recap may carry the burning question; a knot's own recap is one short line.
        const rc = b.tags[RECAP_TAG]?.trim();
        if (rc && !('title' in b.tags)) {
          const words = rc.split(/\s+/).length;
          if (words > 24) longRecaps.add(`recap: "#recap:${short(rc)}" (knot "${k}") is ${words} words; keep a recap to one short line (about 20 words): the recap card shows it alone`);
        }
        if (k !== 'finale') {
          if (b.tags.speaker) speakersBefore.add(b.tags.speaker);
          if (b.tags.call) speakersBefore.add(b.tags.call);
        }
      },
    });
  }
  errors.push(...ambientIssues);
  const socialAmbient = [...(def.social?.posts ?? []), ...(def.social?.stories ?? [])].some((x) => x.ambient);
  if (!ambientLines && !socialAmbient)
    warnings.push(
      `lived-in: the case has no ambient content. Give the phone a life beside the case: a thread marked "ambient": true in phone.threads (a group chat about a cake, a dentist reminder), an #ambient line, or a social post marked "ambient": true${ambientThreads(def).size ? ' (an ambient thread is declared but no line goes to it)' : ''}`,
    );

  // Tone never gates evidence or the ending.
  const tv = toneVarsDeclared(def.story);
  if (tv.length) {
    const [lo, hi] = toneOf(def).range;
    for (const k of knots) {
      const a = handedOver(def, k, Object.fromEntries(tv.map((n) => [n, lo])));
      const b = handedOver(def, k, Object.fromEntries(tv.map((n) => [n, hi])));
      const diff = [...[...a].filter((x) => !b.has(x)), ...[...b].filter((x) => !a.has(x))];
      if (diff.length) errors.push(`tone: knot "${k}" hands over different things when ${tv.join(', ')} ${tv.length > 1 ? 'are' : 'is'} ${lo} than when ${hi} (${diff.join(', ')}): tone may change how characters talk, never what the player can find or how the case ends`);
    }
  }

  // The hook: the first "wait, that's wrong" moment within about two minutes of reading.
  if (knots.includes('intro')) {
    let ms = 0;
    let hit: number | undefined;
    const open = def.openingCutscene ? (def.cutscenes?.[def.openingCutscene]?.shots ?? []) : [];
    for (const s of open as { duration?: number }[]) ms += typeof s?.duration === 'number' ? s.duration : 4000;
    walk(
      def,
      'intro',
      {},
      {
        beat: (b) => {
          if (hit !== undefined || AMBIENT_TAG in b.tags) return;
          const block = claimBlock(reg, b.tags) || (b.text ? 'text' : '');
          const e = { k: 'beat' as const, block, text: b.text, tags: b.tags };
          if (hooks(def, b.tags)) hit = ms;
          ms += readingMs(reg, cfg, e) + ('me' in b.tags || !b.text ? 0 : typingMs(cfg, b.text));
          if (b.tags.voice) ms += Math.max(2500, (b.text.split(/\s+/).length * 60000) / 160);
        },
        end: () => {},
      },
      400,
      true,
    );
    if (hit === undefined) warnings.push('hook: the intro hands the player nothing to doubt or examine (no evidence, clue, lead, deleted or edited message, or photo to examine); the first "wait, that\'s wrong" moment should come within about two minutes');
    else if (hit > HOOK_MS) warnings.push(`hook: the first "wait, that's wrong" moment comes after about ${Math.round(hit / 1000)} s of reading and watching; bring it within about two minutes (no long reading before doing)`);
  }

  // The clean ending: once the case is solved, no cliffhanger.
  if (knots.includes('finale') && !chapterInfo(def).partial) {
    const found = new Set<string>();
    walk(def, 'finale', {}, {
      beat: (b) => {
        if (AMBIENT_TAG in b.tags) return;
        if (b.tags.evidence) found.add(`it hands over new evidence (#evidence:${b.tags.evidence})`);
        if (b.tags.lead) found.add(`it gives a new lead (#lead:${b.tags.lead})`);
        if (b.tags.chapter) found.add(`it starts a chapter (#chapter:${b.tags.chapter})`);
        const who = b.tags.call ?? (b.tags.speaker && !('me' in b.tags) ? b.tags.speaker : undefined);
        if (who && !speakersBefore.has(who)) found.add(`someone new turns up (${who})`);
        if (b.text && CLIFF.test(b.text)) found.add(`a line reads like a cliffhanger ("${short(b.text)}")`);
      },
      end: (last) => {
        if (last && !('me' in last.tags) && /\?\s*$/.test(last.text)) found.add(`it ends on a question ("${short(last.text)}")`);
      },
    });
    for (const f of found) warnings.push(`ending: after the final solve ${f}; once the case is solved it should end cleanly, with no new mystery (chapter endings may be cliffhangers)`);
  }

  warnings.push(...longRecaps);
  return { errors, warnings };
}
