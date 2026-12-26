/**
 * Pure (non-UI) side of each core evidence kind: how an answer becomes a canonical
 * string, and what a valid config looks like. Views live next to this file; both are
 * registered in src/blocks/index.ts.
 */

import { countNonogram, countTracks, turn } from './solvers';
import { sha256 } from '../../engine/sha256';
import type { EvidenceLogic } from '../../engine/registry';
import { checkRegions, type DrawConfig, type Region } from '../ui/draw';
import type { CompareConfig } from '../ui/Compare';

export interface Item {
  id: string;
  label?: string;
  /** Inline SVG markup. */
  svg?: string;
}

export interface CodeConfig {
  length: number;
  /** Characters the player can enter. Default A to Z. */
  charset?: string;
  /** "wheels" for short charsets (spin each slot), "keys" for a keypad. */
  layout?: 'wheels' | 'keys';
}
export interface PatternConfig {
  rows: number;
  cols: number;
  minDots?: number;
  /** Dot indexes (row-major) that show finger smudges. */
  smudges?: number[];
  /** Accept the path drawn either way round. */
  reversible?: boolean;
}
export interface OrderConfig {
  items: Item[];
  columns?: number;
}
/**
 * Choose the right one(s): either picture tiles (`items`), or tappable parts of one scene
 * (`scene` + `regions`, e.g. "tap every bin the camera can't see"). With a scene, `draw`, `compare`
 * and Zoom work as in a riddle. `response` on an item or region is said when a wrong pick includes it.
 */
export interface PickConfig {
  items?: (Item & { response?: string })[];
  scene?: string;
  regions?: Region[];
  /** Show a soft outline on every tappable region (default: only once tapped). */
  outline?: boolean;
  count?: number;
  columns?: number;
  draw?: boolean | DrawConfig;
  compare?: CompareConfig;
}
export interface AssembleConfig {
  slots: { id: string; label: string }[];
}

/** Picture logic grid: fill cells so every row and column matches its clue. */
export interface NonogramConfig {
  rowClues: number[][];
  colClues: number[][];
  /** Ink colour of filled cells once solved. */
  color?: string;
}
/** Trace one route through a map grid; numbers say how many route cells each row and column holds. */
export interface PathConfig {
  rows: number;
  cols: number;
  rowCounts: number[];
  colCounts: number[];
  start: [number, number];
  end: [number, number];
  blocked?: [number, number][];
  /** SVG markup drawn under the grid, sized cols*100 by rows*100. */
  art?: string;
  color?: string;
}
/** A card with holes laid over a letter grid; the player turns it and reads a word. */
export interface GrilleConfig {
  letters: string[];
  /** Hole cells with the card unturned. */
  holes: [number, number][];
}
/** A picture cut into tiles, each turned; tap tiles to turn them back. */
export interface RotateConfig {
  rows: number;
  cols: number;
  /** Inner SVG markup (no <svg> wrapper and no ids) of a w by h picture. */
  image: { w: number; h: number; body: string };
  /** Quarter turns each tile starts with. 0 is correct. */
  start: number[];
}
/** Tap the right spot in a scene. */
export interface SpotConfig {
  scene: string;
  w: number;
  h: number;
  regions: { id: string; label: string; x: number; y: number; w: number; h: number; response?: string }[];
}
/** A picture and a typed answer. */
export interface RiddleConfig {
  scene?: string;
  placeholder?: string;
  /** Answer slots: `_` is a box, spaces, `/` and `:` separate, other characters are shown pre-filled and not typed. */
  format?: string;
  /** Number pad instead of letters. */
  keys?: 'digits' | 'letters';
  /** A draw layer over the scene: `true` for a free highlighter, or a straight-line / sightline tool (see DrawConfig). */
  draw?: boolean | DrawConfig;
  /** Tap two details to see them side by side (e.g. torn edges). */
  compare?: CompareConfig;
  /** Other versions of the scene the player can switch between (e.g. lit from the other side). */
  variants?: { label: string; svg: string }[];
  /** Label of the main scene when variants are offered. */
  sceneLabel?: string;
  /** Tiles laid in a grid over the scene; tapping one hides it and the rest reflow. */
  hide?: { grid: { x: number; y: number; cols: number; cell: number; gap: number }; tiles: string[] };
  /** Extra pictures the player can open full size (e.g. stills). */
  gallery?: { label: string; svg: string }[];
  /** Scene shown in place of `scene` once solved. */
  reveal?: string;
  /** Messages for specific wrong answers (canonical form). Never the answer. */
  feedback?: Record<string, string>;
}
/**
 * Case board finale: every collected clue as a card, and the final question with answer slots.
 * No pins, no string, no timer: the player reads the clues together and names the answer.
 */
export interface CaseboardConfig {
  question: string;
  format: string;
  keys?: 'digits' | 'letters';
  /** Optional picture above the question (e.g. the suspects). */
  scene?: string;
  /** Messages for specific wrong answers (canonical form). Never the answer. */
  feedback?: Record<string, string>;
  /**
   * Candidate cards laid out under the clues (suspects, lots, places). Tapping one strikes it out and back
   * (a note for the player, never checked).
   */
  cards?: { id: string; art: string; label?: string }[];
  /** Columns for the cards (default 2). */
  cardColumns?: number;
  /**
   * Keep every clue in a strip pinned to the bottom of the screen: tap a chip to read it while the cards
   * and the answer stay in view. Default: clues as pinned cards above.
   */
  clueStrip?: boolean;
}
/** Pin clues onto details of a few pictures. */
export interface BoardConfig {
  /** Shown above the board, not a target. */
  question?: string;
  cards: { id: string; title: string; svg: string; details: { id: string; x: number; y: number; w: number; h: number }[] }[];
  /** Clue ids on the tray, in tray order. */
  clues: string[];
  /** Picture for each clue's tile. */
  tiles: Record<string, string>;
  /** sha256 of `pin:<evidenceId>:<clue>@<card>.<detail>` per clue, so Check can count right pins (written by npm run hashes). */
  pinHashes: Record<string, string>;
  /** Failed Checks before pictures with only right pins get a tick. */
  ticksAfter?: number;
}

const asArray = (a: unknown): unknown[] => (Array.isArray(a) ? a : []);
const letters = (a: unknown) => String(a ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const LOGIC: Record<string, EvidenceLogic> = {
  code: {
    serialize: (a) => asArray(a).join(''),
    check: (c: CodeConfig) => (c.length > 0 ? [] : ['code needs length > 0']),
  },
  pattern: {
    serialize: (a, c: PatternConfig) => {
      const p = asArray(a).map(Number);
      const fwd = p.join('-');
      if (!c.reversible) return fwd;
      const back = [...p].reverse().join('-');
      return fwd < back ? fwd : back;
    },
    check: (c: PatternConfig) => (c.rows > 1 && c.cols > 1 ? [] : ['pattern needs a grid of at least 2x2']),
  },
  order: {
    serialize: (a) => asArray(a).join('>'),
    check: (c: OrderConfig) => (c.items?.length > 1 ? [] : ['order needs at least two items']),
  },
  pick: {
    serialize: (a) => asArray(a).map(String).sort().join(','),
    check: (c: PickConfig) => {
      if (c.scene !== undefined || c.regions) {
        const errs = checkRegions(c.regions);
        if (!c.scene) errs.push('pick with regions needs a scene');
        if ((c.regions?.length ?? 0) < 2) errs.push('pick needs at least two regions');
        if ((c.count ?? 1) > (c.regions?.length ?? 0)) errs.push('pick count is larger than the number of regions');
        return errs;
      }
      return (c.items?.length ?? 0) > 1 ? [] : ['pick needs at least two items'];
    },
  },
  nonogram: {
    serialize: (a) => asArray(a).map((row) => String(row).replace(/[^1]/g, '0')).join('/'),
    check: (c: NonogramConfig) => {
      const n = countNonogram(c.rowClues, c.colClues);
      return n === 1 ? [] : [n === 0 ? 'nonogram has no solution' : 'nonogram has more than one solution'];
    },
  },
  path: {
    serialize: (a) => asArray(a).map((p) => asArray(p).join(',')).join(';'),
    check: (c: PathConfig) => {
      const n = countTracks(c);
      return n === 1 ? [] : [n === 0 ? 'route has no solution' : 'route has more than one solution'];
    },
  },
  grille: {
    serialize: letters,
    check: (c: GrilleConfig) => {
      const n = c.letters.length;
      const seen = new Set<string>();
      for (const h of c.holes) for (let t = 0; t < 4; t++) seen.add(turn(h, n, t).join(','));
      return seen.size === n * n && c.holes.length * 4 === n * n ? [] : ['grille holes must cover every cell exactly once over four turns'];
    },
  },
  rotate: {
    serialize: (a) => asArray(a).map((t) => ((Number(t) % 4) + 4) % 4).join(','),
    check: (c: RotateConfig) =>
      c.start.length === c.rows * c.cols && c.start.some((t) => t % 4) ? [] : ['rotate needs a start turn per tile, not all zero'],
  },
  spot: {
    serialize: (a) => asArray(a).map(String).sort().join(','),
    check: (c: SpotConfig) => (c.regions?.length > 1 ? [] : ['spot needs at least two regions']),
  },
  riddle: { serialize: letters },
  caseboard: {
    serialize: letters,
    check: (c: CaseboardConfig) => {
      const errs = c.question && /_/.test(c.format ?? '') ? [] : ['caseboard needs a question and an answer format with _ slots'];
      const ids = new Set<string>();
      for (const card of c.cards ?? []) {
        if (!card.id || ids.has(card.id)) errs.push(`caseboard card "${card.id}" needs a unique id`);
        ids.add(card.id);
        if (!card.art) errs.push(`caseboard card "${card.id}" has no art`);
      }
      return errs;
    },
  },
  board: {
    serialize: (a) =>
      Object.entries((a ?? {}) as Record<string, string>)
        .sort(([x], [y]) => (x < y ? -1 : 1))
        .map(([p, at]) => `${p}@${at}`)
        .join('|'),
    check: (c: BoardConfig) => {
      const errs: string[] = [];
      if (!c.cards?.length) errs.push('board needs cards');
      for (const p of c.clues ?? []) if (!c.pinHashes?.[p]) errs.push(`board clue ${p} has no pin hash (run npm run hashes)`);
      return errs;
    },
    authorConfig: (_caseId, evidenceId, solution) => ({
      pinHashes: Object.fromEntries(
        Object.entries((solution ?? {}) as Record<string, string>).map(([clue, at]) => [clue, sha256(`pin:${evidenceId}:${clue}@${at}`)]),
      ),
    }),
  },
  assemble: {
    serialize: (a) => asArray(a).map((x) => x ?? '').join('|'),
    check: (c: AssembleConfig) => (c.slots?.length ? [] : ['assemble needs slots']),
  },
};

