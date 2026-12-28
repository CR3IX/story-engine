/**
 * Visual evidence kinds v4 (docs/visual-evidence-v4.md), the pure side: config types, how an answer becomes the
 * canonical string its hash is made from, config checks, lockout rules, what the input wants (shown on the board
 * and by the input), and derived hashes `npm run hashes` writes (per slot, per pair) so a view can say "N of M"
 * without holding an answer in plain text. No case knowledge here.
 *
 * Every kind is visual at its heart: a picture (photo, screenshot, page, drawing, lock screen) and something to
 * notice in it. inspect: tap the detail. visual-unlock: a lock whose answer is read from a picture elsewhere.
 * compare: spot what changed between pictures. sequence: order pictures. match: connect pictures to pictures.
 */
import type { EvidenceLogic } from '../../../engine/registry';
import { sha256 } from '../../../engine/sha256';
import { lockoutFrom, type Lockout } from '../../../engine/guard';
import { checkRegions, type Region } from '../../ui/draw';
import { LOGIC, type RiddleConfig } from '../logic';
import { parseFormat } from '../../ui/AnswerSlots';
import { canonWord, slotHash, type LockoutFields, type OpensTarget } from '../v3/logic';

/** Fields every visual kind may set: what the input wants (overrides the kind's own words) and rule cards. */
export interface VisualFields extends LockoutFields {
  /** The question the picture answers, shown over it (e.g. "What doesn't belong in her kitchen?"). */
  question?: string;
  /** What the input wants, e.g. "4 digits"; default: the kind says it. */
  wants?: string;
  /** Rule cards on the board; default: the kind's. */
  rules?: string[];
}

/** A picture: inline SVG markup ("@art:<key>" resolves to it) or an image URL. `size` gives a raster its units. */
export interface Pic {
  art: string;
  label?: string;
  caption?: string;
  /** For a raster image: its width and height in the units regions use. SVG uses its viewBox. */
  size?: [number, number];
}

/* ------------------------------------------------------------------ inspect */
export interface InspectConfig extends VisualFields {
  /** The picture to look at. */
  picture: string;
  /** Raster pictures: width and height in region units. */
  size?: [number, number];
  /** Tappable details (rectangles, circles or polygons, as the scene pick), each with an optional wrong-tap line. */
  regions: Region[];
  /** Details to find (default 1). */
  count?: number;
  /** Said when a tap lands on nothing that matters (costs nothing). */
  miss?: string;
  /** Largest zoom (default 4). */
  zoom?: number;
}
export const INSPECT_DEFAULT: Lockout = { tries: 3, seconds: 20, growth: 2, line: 'Step back and look again.' };

/* ------------------------------------------------------------------ visual-unlock */
export type VisualLockType = 'pin' | 'pattern' | 'wheels' | 'pictures' | 'slider' | 'word';
export interface VisualUnlockConfig extends VisualFields {
  lock: VisualLockType;
  /** pin: digits (3 to 8, default 4); pictures: how many to tap in order (default 3); word: letters (optional). */
  length?: number;
  /** pattern: grid, smudges, either direction. */
  rows?: number;
  cols?: number;
  smudges?: number[];
  reversible?: boolean;
  /** wheels (a combination dial or bike lock): the symbols of each wheel, e.g. ["0123456789", ":", "012345"]; a one-symbol wheel is fixed. */
  wheels?: string[];
  /** pictures (a picture password): the pictures to tap, in a grid. */
  pictures?: { id: string; art: string; label?: string }[];
  /** slider: drag to a value. */
  slider?: { min: number; max: number; step?: number; unit?: string; start?: number };
  /** The picture the answer is read from (fridge magnets, a pattern in condensation). Shown on the board. */
  picture?: string;
  pictureLabel?: string;
  /** Whose lock it is, e.g. "Ruth's phone"; the lock's title, e.g. "Enter passcode". */
  owner?: string;
  title?: string;
  /** A line under the title, e.g. "Hint: our day". */
  hint?: string;
  /** "@art:<key>" behind the lock in the phone. */
  wallpaper?: string;
  opens?: OpensTarget;
}
export const VISUAL_LOCK_DEFAULT: Lockout = { tries: 3, seconds: 30, growth: 2, line: 'Too many tries. Try again in a moment.' };

/* ------------------------------------------------------------------ compare */
export type CompareMode = 'side' | 'slider' | 'onion' | 'flicker';
export interface CompareKindConfig extends VisualFields {
  /** Two or more pictures of the same size (the same view at different times, two copies of a page). */
  pictures: Pic[];
  /** Raster pictures: width and height in region units. */
  size?: [number, number];
  /** How the player can look at them (default all four): side by side, a slider, onion-skin, flicker. */
  modes?: CompareMode[];
  /** The details that differ (or match), in picture units; tap either picture. */
  regions: Region[];
  /** Differences to find (default 1). The other regions are look-alikes that did not change. */
  count?: number;
  miss?: string;
}
export const COMPARE_MODES: CompareMode[] = ['side', 'slider', 'onion', 'flicker'];

/* ------------------------------------------------------------------ sequence */
export interface SequenceConfig extends VisualFields {
  /** The pictures to order (photos, CCTV stills, screenshots). */
  items: { id: string; art: string; label?: string; caption?: string }[];
  /** A label per slot, first to last (e.g. "Earliest"). */
  slots?: string[];
  /** Start order (default as listed). */
  start?: string[];
  /** Wrong tries before "N of M are in the right place" (default 2). Never says which. */
  feedbackAfter?: number;
  /** One picture can't be part of the sequence: the answer also names it ("Doesn't fit"). */
  odd?: boolean;
  /** Label of the odd-one-out tray (default "Doesn't fit"). */
  oddLabel?: string;
  /** Written by npm run hashes: per slot of the order. */
  slotHashes?: string[];
}

/* ------------------------------------------------------------------ match */
export interface MatchConfig extends VisualFields {
  /** Items to match (voice notes, objects, notes)... */
  left: { id: string; art?: string; label: string; caption?: string }[];
  /** ...to these (faces, photos, handwriting); may hold more than are needed. */
  right: { id: string; art?: string; label: string; caption?: string }[];
  leftTitle?: string;
  rightTitle?: string;
  /** Wrong tries before "N of M pairs are right" (default 2). */
  feedbackAfter?: number;
  /** Written by npm run hashes: sha256("pair:<evidenceId>:<left>=<right>") per left item. */
  pairHashes?: Record<string, string>;
}
export const pairHash = (ev: string, l: string, r: string) => sha256(`pair:${ev}:${l}=${r}`);

/* ------------------------------------------------------------------ helpers */
const str = (a: unknown) => String(a ?? '');
const arr = (a: unknown): unknown[] => (Array.isArray(a) ? a : a === undefined || a === null || a === '' ? [] : [a]);
const obj = (a: unknown) => (a && typeof a === 'object' && !Array.isArray(a) ? (a as Record<string, unknown>) : {});
const ids = (a: unknown) => arr(a).map(str).sort().join(',');
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const isPic = (s: unknown) => typeof s === 'string' && s.length > 0;
const unique = (list: string[], what: string) => (new Set(list).size === list.length ? [] : [`${what} ids must be unique`]);

export const DEFAULT_RULES = ['Not all details will be important.', 'Exactly one answer fits.'];

/** Rule cards for a board: the config's own, else the kind's, else the defaults. */
export function rulesOf(config: VisualFields | undefined, kindRules?: string[]): string[] {
  return config?.rules ?? kindRules ?? DEFAULT_RULES;
}

/** What a riddle's answer slots want: "5 letters", "2 words: 4, 5 letters", "4 digits", "a time (HH:MM)". */
export function formatWants(c: { format?: string; keys?: 'digits' | 'letters' }): string {
  const format = c.format ?? '_ _ _ _ _';
  const { words, count } = parseFormat(format);
  const keys = c.keys ?? (/^[\s_:./-]*$/.test(format) && /:/.test(format) ? 'digits' : 'letters');
  if (/^_\s*_\s*:\s*_\s*_$/.test(format.trim())) return 'A time (HH:MM)';
  const unit = keys === 'digits' ? 'digit' : 'letter';
  if (words.length > 1) return `${words.length} words: ${words.map((w) => w.filter((p) => p.k === 'slot').length).join(', ')} ${unit}s`;
  return plural(count, unit);
}

export function lockWants(c: VisualUnlockConfig): string {
  switch (c.lock) {
    case 'pin':
      return plural(c.length ?? 4, 'digit');
    case 'pattern':
      return `A pattern on ${c.rows ?? 3} × ${c.cols ?? 3} dots`;
    case 'wheels': {
      const turning = (c.wheels ?? []).filter((w) => [...w].length > 1).length;
      return `Turn ${plural(turning, 'wheel')}`;
    }
    case 'pictures':
      return `Tap ${plural(c.length ?? 3, 'picture')} in order`;
    case 'slider':
      return `Set the dial${c.slider?.unit ? ` (${c.slider.unit})` : ''}`;
    case 'word':
      return c.length ? plural(c.length, 'letter') : 'A word';
  }
  return '';
}

/* ------------------------------------------------------------------ logic */
export const VISUAL_LOGIC: Record<string, EvidenceLogic> = {
  inspect: {
    serialize: (a) => ids(a),
    wants: (c: InspectConfig) => c.wants ?? `Tap ${plural(c.count ?? 1, 'detail')}`,
    lockout: (c: InspectConfig) => lockoutFrom(c, INSPECT_DEFAULT),
    check: (c: InspectConfig) => {
      const errs = checkRegions(c?.regions).map((m) => `inspect: ${m}`);
      if (!isPic(c?.picture)) errs.push('inspect needs "picture" ("@art:<key>")');
      if ((c?.regions?.length ?? 0) < 2) errs.push('inspect needs at least two regions (the detail and something else to tap)');
      if ((c?.count ?? 1) < 1 || (c?.count ?? 1) >= (c?.regions?.length ?? 0)) errs.push('inspect count must be at least 1 and less than the number of regions');
      return errs;
    },
    checkSolution: (sol, c: InspectConfig) => {
      const got = arr(sol).map(str);
      const errs: string[] = [];
      if (got.length !== (c.count ?? 1)) errs.push(`inspect: solution must name ${c.count ?? 1} region(s)`);
      for (const g of got) if (!c.regions.some((r) => r.id === g)) errs.push(`inspect: solution "${g}" is not a region`);
      return errs;
    },
  },
  'visual-unlock': {
    serialize: (a, c: VisualUnlockConfig) => {
      switch (c.lock) {
        case 'pattern':
          return LOGIC.pattern.serialize(a, { rows: c.rows ?? 3, cols: c.cols ?? 3, reversible: c.reversible });
        case 'pin':
          return str(Array.isArray(a) ? a.join('') : a).replace(/\D/g, '');
        case 'wheels':
          return (Array.isArray(a) ? a.map(str).join('') : str(a)).toUpperCase().replace(/\s+/g, '');
        case 'pictures':
          return arr(a).map(str).join('>');
        case 'slider':
          return String(Number(a));
        default:
          return canonWord(a);
      }
    },
    wants: (c: VisualUnlockConfig) => c.wants ?? lockWants(c),
    lockout: (c: VisualUnlockConfig) => lockoutFrom(c, VISUAL_LOCK_DEFAULT),
    check: (c: VisualUnlockConfig, def) => {
      const errs: string[] = [];
      const types: VisualLockType[] = ['pin', 'pattern', 'wheels', 'pictures', 'slider', 'word'];
      if (!types.includes(c?.lock)) return [`visual-unlock needs "lock": ${types.join(', ')}`];
      if (c.lock === 'pin' && c.length !== undefined && !(c.length >= 3 && c.length <= 8)) errs.push('visual-unlock pin length must be 3 to 8');
      if (c.lock === 'pattern' && ((c.rows ?? 3) < 2 || (c.cols ?? 3) < 2)) errs.push('visual-unlock pattern needs a grid of at least 2x2');
      if (c.lock === 'wheels' && !(c.wheels ?? []).some((w) => [...w].length > 1)) errs.push('visual-unlock wheels needs "wheels": a list of symbol strings, at least one with two symbols');
      if (c.lock === 'pictures') {
        const p = c.pictures ?? [];
        if (p.length < 3) errs.push('visual-unlock pictures needs at least three "pictures"');
        errs.push(...unique(p.map((x) => x.id), 'visual-unlock picture'));
        if (p.some((x) => !isPic(x.art))) errs.push('visual-unlock: every picture needs "art"');
        if ((c.length ?? 3) < 1 || (c.length ?? 3) > p.length) errs.push('visual-unlock pictures length must be 1 to the number of pictures');
      }
      if (c.lock === 'slider' && !(c.slider && c.slider.max > c.slider.min)) errs.push('visual-unlock slider needs "slider": { "min", "max" } with max above min');
      if (c.opens && def && !def.registry.app(c.opens.app)) errs.push(`visual-unlock opens unknown app "${c.opens.app}"`);
      return errs;
    },
    checkSolution: (sol, c: VisualUnlockConfig) => {
      if (c.lock === 'pin' && str(sol).replace(/\D/g, '').length !== (c.length ?? 4)) return [`visual-unlock: the pin solution must have ${c.length ?? 4} digits`];
      if (c.lock === 'pictures') {
        const got = arr(sol).map(str);
        if (got.length !== (c.length ?? 3) || got.some((g) => !c.pictures?.some((p) => p.id === g))) return [`visual-unlock: the solution must list ${c.length ?? 3} picture ids`];
      }
      if (c.lock === 'wheels') {
        const w = c.wheels ?? [];
        const got = Array.isArray(sol) ? sol.map(str) : [...str(sol).replace(/\s+/g, '')];
        if (got.length !== w.length || got.some((g, i) => !w[i].toUpperCase().includes(g.toUpperCase()))) return ['visual-unlock: the wheels solution needs one symbol of each wheel, in order'];
      }
      if (c.lock === 'slider') {
        const n = Number(sol);
        const s = c.slider!;
        if (!(n >= s.min && n <= s.max) || Math.abs(((n - s.min) / (s.step ?? 1)) % 1) > 1e-9) return ['visual-unlock: the slider solution must be a step between min and max'];
      }
      return [];
    },
  },
  compare: {
    serialize: (a) => ids(a),
    wants: (c: CompareKindConfig) => c.wants ?? `Tap ${plural(c.count ?? 1, 'difference')}`,
    lockout: (c: CompareKindConfig) => lockoutFrom(c, INSPECT_DEFAULT),
    check: (c: CompareKindConfig) => {
      const errs = checkRegions(c?.regions).map((m) => `compare: ${m}`);
      if ((c?.pictures?.length ?? 0) < 2 || c.pictures.some((p) => !isPic(p.art))) errs.push('compare needs two or more "pictures", each with "art"');
      if ((c?.regions?.length ?? 0) < 2) errs.push('compare needs at least two regions');
      if ((c?.count ?? 1) < 1 || (c?.count ?? 1) >= (c?.regions?.length ?? 0)) errs.push('compare count must be at least 1 and less than the number of regions');
      for (const m of c?.modes ?? []) if (!COMPARE_MODES.includes(m)) errs.push(`compare: mode "${m}" must be one of ${COMPARE_MODES.join(', ')}`);
      return errs;
    },
    checkSolution: (sol, c: CompareKindConfig) => {
      const got = arr(sol).map(str);
      const errs: string[] = [];
      if (got.length !== (c.count ?? 1)) errs.push(`compare: solution must name ${c.count ?? 1} region(s)`);
      for (const g of got) if (!c.regions.some((r) => r.id === g)) errs.push(`compare: solution "${g}" is not a region`);
      return errs;
    },
  },
  sequence: {
    serialize: (a, c: SequenceConfig) => {
      if (!c.odd) return arr(a).map(str).join('>');
      const o = obj(a);
      return `${arr(o.order).map(str).join('>')}|${str(o.odd)}`;
    },
    wants: (c: SequenceConfig) => c.wants ?? `Put ${plural(c.items.length - (c.odd ? 1 : 0), 'picture')} in order${c.odd ? ' and set 1 aside' : ''}`,
    lockout: (c: SequenceConfig) => lockoutFrom(c),
    check: (c: SequenceConfig) => {
      const errs: string[] = [];
      const list = (c?.items ?? []).map((i) => i.id);
      const n = list.length - (c?.odd ? 1 : 0);
      if (n < 3) errs.push('sequence needs at least three pictures in the order');
      errs.push(...unique(list, 'sequence item'));
      if ((c?.items ?? []).some((i) => !isPic(i.art))) errs.push('sequence: every item needs "art"');
      if (c?.slots && c.slots.length !== n) errs.push(`sequence: slots needs one label per place (${n})`);
      if (c?.start && (c.start.length !== list.length || !c.start.every((s) => list.includes(s)))) errs.push('sequence: start must list every item once');
      if (c?.slotHashes?.length !== n) errs.push('sequence: slotHashes missing (run npm run hashes)');
      return errs;
    },
    authorConfig: (_case, ev, sol, c: SequenceConfig) => {
      const order = c.odd ? arr(obj(sol).order) : arr(sol);
      return { slotHashes: order.map((id, i) => slotHash(ev, i, str(id))) };
    },
    checkSolution: (sol, c: SequenceConfig) => {
      const list = c.items.map((i) => i.id);
      const order = (c.odd ? arr(obj(sol).order) : arr(sol)).map(str);
      const odd = c.odd ? str(obj(sol).odd) : undefined;
      const all = odd ? [...order, odd] : order;
      return all.length === list.length && list.every((i) => all.includes(i)) ? [] : [c.odd ? 'sequence: solution must be { "order": [...], "odd": "<id>" } using every item once' : 'sequence: solution must list every item once'];
    },
  },
  match: {
    serialize: (a) =>
      Object.entries(obj(a))
        .map(([l, r]) => `${l}=${str(r)}`)
        .sort()
        .join('|'),
    wants: (c: MatchConfig) => c.wants ?? `Match ${plural(c.left.length, 'pair')}`,
    lockout: (c: MatchConfig) => lockoutFrom(c),
    check: (c: MatchConfig) => {
      const errs: string[] = [];
      if ((c?.left?.length ?? 0) < 2) errs.push('match needs at least two "left" items');
      if ((c?.right?.length ?? 0) < (c?.left?.length ?? 0)) errs.push('match needs at least as many "right" items as "left" ones');
      errs.push(...unique([...(c?.left ?? []), ...(c?.right ?? [])].map((x) => x.id), 'match item'));
      for (const l of c?.left ?? []) if (!c.pairHashes?.[l.id]) errs.push(`match: pairHashes missing for "${l.id}" (run npm run hashes)`);
      return errs;
    },
    authorConfig: (_case, ev, sol) => ({ pairHashes: Object.fromEntries(Object.entries(obj(sol)).map(([l, r]) => [l, pairHash(ev, l, str(r))])) }),
    checkSolution: (sol, c: MatchConfig) => {
      const s = obj(sol);
      const errs: string[] = [];
      for (const l of c.left) if (!c.right.some((r) => r.id === s[l.id])) errs.push(`match: "${l.id}" must pair with a "right" item`);
      if (Object.keys(s).some((k) => !c.left.some((l) => l.id === k))) errs.push('match: solution names an item that is not on the left');
      if (new Set(Object.values(s).map(str)).size !== Object.keys(s).length) errs.push('match: two left items share one right item');
      return errs;
    },
  },
  'riddle-board': {
    ...LOGIC.riddle,
    wants: (c: RiddleConfig & VisualFields) => c.wants ?? formatWants(c),
    lockout: (c: RiddleConfig & VisualFields) => lockoutFrom(c),
    check: (c: RiddleConfig) => (isPic(c?.scene) ? [] : ['riddle-board needs "scene" ("@art:<key>")']),
  },
};

/** Visual kinds that are locks (presented on an album or a page they shut it until solved). */
export const VISUAL_LOCKS = new Set(['visual-unlock']);
