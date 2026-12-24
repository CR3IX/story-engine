/**
 * Pure (non-UI) side of each puzzle type: how an answer becomes a canonical
 * string, and what a valid config looks like. UI lives in views.tsx.
 * Add a new type by adding an entry here and a view in views.tsx.
 */

export interface PuzzleLogic {
  serialize(answer: unknown, config: any): string;
  /** Returns problems with a config; empty means fine. */
  check?(config: any): string[];
}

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
export interface PickConfig {
  items: (Item & { response?: string })[];
  count?: number;
  columns?: number;
}
export interface AssembleConfig {
  slots: { id: string; label: string }[];
}

const asArray = (a: unknown): unknown[] => (Array.isArray(a) ? a : []);

const LOGIC: Record<string, PuzzleLogic> = {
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
    check: (c: PickConfig) => (c.items?.length > 1 ? [] : ['pick needs at least two items']),
  },
  assemble: {
    serialize: (a) => asArray(a).map((x) => x ?? '').join('|'),
    check: (c: AssembleConfig) => (c.slots?.length ? [] : ['assemble needs slots']),
  },
};

export function getLogic(type: string): PuzzleLogic {
  const l = LOGIC[type];
  if (!l) throw new Error(`Unknown puzzle type "${type}"`);
  return l;
}

export const puzzleTypes = Object.keys(LOGIC);
