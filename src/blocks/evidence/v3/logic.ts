/**
 * Evidence kinds v3 (docs/evidence-kinds-v3.md): detective work on a phone. Pure side of each kind: config
 * types, how an answer becomes the canonical string its hash is made from, config checks (with the case for
 * cross-references), anti-brute-force rules, and the derived hashes `npm run hashes` writes (per line, slot,
 * group) so a view can give the feedback the spec allows without ever holding an answer in plain text.
 * No case knowledge here.
 */
import type { EvidenceLogic } from '../../../engine/registry';
import type { ArchiveRecord, CaseDef } from '../../../engine/types';
import { sha256 } from '../../../engine/sha256';
import { lockoutFrom } from '../../../engine/guard';
import { possibleLockerIds, type LockerItem } from '../../../engine/runtime';
import { scanTags } from '../../../story/storyRunner';
import { LOGIC } from '../logic';

/** Common lockout fields: wrong tries before a lockout, its length in seconds, growth per lockout, a line. */
export interface LockoutFields {
  tries?: number;
  cooldown?: number;
  growth?: number;
  cooldownLine?: string;
}

/** Where a view sends the player once solved (an app and its params, e.g. { "app": "photos", "params": { "album": "hidden" } }). */
export interface OpensTarget {
  app: string;
  params?: Record<string, unknown>;
  /** Button label, e.g. "Open the hidden album". */
  label?: string;
}

/* ------------------------------------------------------------------ search */
export interface SearchConfig {
  /** Id of an archive in case.json "archives". */
  archive: string;
  /** Results shown at most (default 5); a line says how many more matched. */
  cap?: number;
  title?: string;
  placeholder?: string;
  /** Words shorter than this are ignored (default 3). */
  minLength?: number;
}

const fold = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
export const words = (s: string, min = 1) => fold(s).split(/[^\p{L}\p{N}']+/u).map((w) => w.replace(/^'+|'+$/g, '')).filter((w) => w.length >= min);

/** Searches records: every query word must be a whole word of the record (text, title, speaker, date). */
export function searchArchive(records: ArchiveRecord[], query: string, opts: { cap?: number; minLength?: number; names?: Record<string, string> } = {}) {
  const q = [...new Set(words(query, opts.minLength ?? 3))];
  if (!q.length) return { query: q, shown: [] as ArchiveRecord[], more: 0, total: 0 };
  const hits = records.filter((r) => {
    const bag = new Set(words(`${r.text} ${r.title ?? ''} ${r.speaker ?? ''} ${opts.names?.[r.speaker ?? ''] ?? ''} ${r.date ?? ''}`));
    if (!q.every((w) => bag.has(w))) return false;
    return !r.findBy?.length || r.findBy.some((f) => q.includes(fold(f)));
  });
  const cap = opts.cap ?? 5;
  return { query: q, shown: hits.slice(0, cap), more: Math.max(0, hits.length - cap), total: hits.length };
}

/** A short excerpt around the first query word, split into plain and matched parts. */
export function snippet(text: string, query: string[], radius = 46): { s: string; hit: boolean }[] {
  const low = text.toLowerCase();
  let at = -1;
  let len = 0;
  for (const w of query) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\p{L}\\p{N}])`, 'u');
    const m = re.exec(low);
    if (m && (at < 0 || m.index + m[1].length < at)) {
      at = m.index + m[1].length;
      len = w.length;
    }
  }
  const from = at < 0 ? 0 : Math.max(0, at - radius);
  const to = Math.min(text.length, (at < 0 ? radius * 2 : at + len + radius));
  const piece = text.slice(from, to);
  const out: { s: string; hit: boolean }[] = [];
  if (from > 0) out.push({ s: '…', hit: false });
  const re = new RegExp(`(${query.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') || '$^'})`, 'giu');
  let last = 0;
  // Lower case keeps every index in place (folding accents could move them), so highlights line up.
  const lowPiece = piece.toLowerCase();
  for (const m of lowPiece.matchAll(re)) {
    const i = m.index ?? 0;
    const before = lowPiece[i - 1];
    const after = lowPiece[i + m[0].length];
    if ((before && /[\p{L}\p{N}]/u.test(before)) || (after && /[\p{L}\p{N}]/u.test(after))) continue;
    if (i > last) out.push({ s: piece.slice(last, i), hit: false });
    out.push({ s: piece.slice(i, i + m[0].length), hit: true });
    last = i + m[0].length;
  }
  if (last < piece.length) out.push({ s: piece.slice(last), hit: false });
  if (to < text.length) out.push({ s: '…', hit: false });
  return out;
}

/* ------------------------------------------------------------------ unlock */
export type LockType = 'pin' | 'password' | 'pattern' | 'question';
export interface UnlockConfig extends LockoutFields {
  lock: LockType;
  /** pin: number of digits (default 4). */
  length?: number;
  /** pattern: grid and smudges, as the pattern kind. */
  rows?: number;
  cols?: number;
  smudges?: number[];
  reversible?: boolean;
  /** question: the security question, e.g. "Name of your first pet?" */
  question?: string;
  /** Shown on the lock, e.g. "Hint: the day we met". */
  hint?: string;
  /** Whose lock it is, shown on top, e.g. "Ruth's phone". */
  owner?: string;
  /** "@art:<key>" behind the lock. */
  wallpaper?: string;
  /** Offer collected terms as chips (password and question). Default true. */
  chips?: boolean;
  /** Where Open goes once unlocked. */
  opens?: OpensTarget;
}
export const UNLOCK_DEFAULT = { tries: 3, seconds: 30, growth: 2, line: 'Too many tries. Try again in a moment.' };

/* ------------------------------------------------------------------ contradiction */
export type LockerType = LockerItem['type'];
export interface ContradictionConfig extends LockoutFields {
  statement: {
    title?: string;
    /** e.g. "Call transcript · 12 Nov" */
    source?: string;
    /** A character key: the person whose statement it is. */
    speaker?: string;
    lines: { id: string; text: string; speaker?: string; time?: string }[];
  };
  /** Locker item types the player may present (default: all). */
  present?: LockerType[];
  /** sha256("line:<evidenceId>:<line id>"), written by npm run hashes: lets a wrong try say whether the line was right. */
  lineHash?: string;
  feedback?: { wrongItem?: string; wrongLine?: string };
}
export const CONTRA_FEEDBACK = { wrongItem: "That doesn't prove it's false.", wrongLine: 'Is that the line that’s wrong?' };

/* ------------------------------------------------------------------ timeline */
export interface TimelineItem {
  id: string;
  title: string;
  text?: string;
  art?: string;
  /** What the card shows of its time, if anything (e.g. "23:4?", "Thursday"). */
  time?: string;
  /** An info panel (like a photo's details): label and value rows. */
  info?: { label: string; value: string }[];
}
export interface TimelineConfig {
  items: TimelineItem[];
  /** A label beside each slot, first to last (e.g. "Earliest"). */
  slots?: string[];
  /** Wrong tries before "N of M in the right place" appears (default 2). Never says which. */
  feedbackAfter?: number;
  /** Written by npm run hashes: sha256("slot:<evidenceId>:<index>:<item id>") for each slot. */
  slotHashes?: string[];
  /** Start order (default: as listed). */
  start?: string[];
}
export const slotHash = (ev: string, i: number, id: string) => sha256(`slot:${ev}:${i}:${id}`);

/* ------------------------------------------------------------------ casefile */
export interface CasefileConfig extends LockoutFields {
  title?: string;
  /**
   * Groups checked together, each a few sentences with blanks: "{who:person} called the line at {when:time}."
   * A blank is {id} or {id:kind}; the kind filters the chips. Blank ids are unique in the file.
   */
  groups: { id: string; title?: string; sentences: string[] }[];
  /** Free typing beside the chips (default true). false: collected terms only (the finale's rule). */
  typing?: boolean;
  /** Written by npm run hashes: sha256("group:<evidenceId>:<group id>:<values>") per group. */
  groupHashes?: Record<string, string>;
  /** Said when a complete group isn't right (never which blank). */
  wrongLine?: string;
}
export interface Blank {
  id: string;
  kind?: string;
  group: string;
}
export type Piece = string | Blank;

const BLANK = /\{([a-z0-9_-]+)(?::([a-z0-9_-]+))?\}/gi;
/** Parses a sentence into text and blanks. */
export function parseSentence(s: string, group: string): Piece[] {
  const out: Piece[] = [];
  let last = 0;
  for (const m of s.matchAll(BLANK)) {
    if ((m.index ?? 0) > last) out.push(s.slice(last, m.index));
    out.push({ id: m[1], kind: m[2], group });
    last = (m.index ?? 0) + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
export function blanksOf(c: CasefileConfig): Blank[] {
  return c.groups.flatMap((g) => g.sentences.flatMap((s) => parseSentence(s, g.id).filter((p): p is Blank => typeof p !== 'string')));
}
export const canonWord = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');
export const groupValues = (c: CasefileConfig, gid: string, values: Record<string, unknown>) =>
  blanksOf(c)
    .filter((b) => b.group === gid)
    .map((b) => canonWord(values[b.id]))
    .join('|');
export const groupHash = (ev: string, gid: string, joined: string) => sha256(`group:${ev}:${gid}:${joined}`);

/* ------------------------------------------------------------------ trace */
export interface TraceConfig extends LockoutFields {
  /** The anonymous handle, number or voice. */
  handle: { name: string; sub?: string; art?: string };
  /** Character keys to choose from (default: every character). */
  people?: string[];
  /** Pieces of evidence to attach (default 2). */
  need?: number;
  present?: LockerType[];
  wrongLine?: string;
}

/* ------------------------------------------------------------------ logic */
const str = (a: unknown) => String(a ?? '');
const obj = (a: unknown) => (a && typeof a === 'object' ? (a as Record<string, unknown>) : {});
const LOCKER_TYPES: LockerType[] = ['clue', 'photo', 'msg', 'rec'];
const checkPresent = (p: unknown, where: string) =>
  p === undefined ? [] : Array.isArray(p) && p.every((t) => LOCKER_TYPES.includes(t)) ? [] : [`${where}: "present" must list types from ${LOCKER_TYPES.join(', ')}`];
const checkOpens = (o: OpensTarget | undefined, def?: CaseDef) => (o && def && !def.registry.app(o.app) ? [`unlock opens unknown app "${o.app}"`] : []);
const lockerIdsOf = (def: CaseDef) => possibleLockerIds(def, scanTags(def.story));

export const V3_LOGIC: Record<string, EvidenceLogic> = {
  search: {
    serialize: (a) => str(a),
    check: (c: SearchConfig, def) => {
      const errs: string[] = [];
      if (!c?.archive) errs.push('search needs "archive" (an id in case.json "archives")');
      else if (def && !def.archives?.[c.archive]) errs.push(`search: no archive "${c.archive}" in case.json "archives"`);
      if (c?.cap !== undefined && !(c.cap >= 1)) errs.push('search: cap must be at least 1');
      return errs;
    },
    checkSolution: (sol, c: SearchConfig, def) => (def.archives?.[c.archive]?.records.some((r) => r.id === sol) ? [] : [`search: solution "${str(sol)}" is not a record of archive "${c.archive}"`]),
  },
  unlock: {
    serialize: (a, c: UnlockConfig) => {
      if (c.lock === 'pattern') return LOGIC.pattern.serialize(a, { rows: c.rows ?? 3, cols: c.cols ?? 3, reversible: c.reversible });
      if (c.lock === 'pin') return str(Array.isArray(a) ? a.join('') : a).replace(/\D/g, '');
      return canonWord(a);
    },
    check: (c: UnlockConfig, def) => {
      const errs: string[] = [];
      if (!['pin', 'password', 'pattern', 'question'].includes(c?.lock)) errs.push('unlock needs "lock": pin, password, pattern or question');
      if (c?.lock === 'pin' && c.length !== undefined && !(c.length >= 3 && c.length <= 8)) errs.push('unlock pin length must be 3 to 8');
      if (c?.lock === 'question' && !c.question) errs.push('unlock question needs "question"');
      if (c?.lock === 'pattern' && ((c.rows ?? 3) < 2 || (c.cols ?? 3) < 2)) errs.push('unlock pattern needs a grid of at least 2x2');
      return [...errs, ...checkOpens(c?.opens, def)];
    },
    lockout: (c: UnlockConfig) => lockoutFrom(c, UNLOCK_DEFAULT),
  },
  contradiction: {
    serialize: (a) => `${str(obj(a).line)}|${str(obj(a).item)}`,
    check: (c: ContradictionConfig) => {
      const errs: string[] = [];
      const lines = c?.statement?.lines ?? [];
      if (lines.length < 2) errs.push('contradiction needs a statement with at least two lines');
      if (new Set(lines.map((l) => l.id)).size !== lines.length) errs.push('contradiction: line ids must be unique');
      if (!c?.lineHash) errs.push('contradiction: lineHash missing (run npm run hashes)');
      return [...errs, ...checkPresent(c?.present, 'contradiction')];
    },
    lockout: (c: ContradictionConfig) => lockoutFrom(c),
    authorConfig: (_case, ev, sol) => ({ lineHash: sha256(`line:${ev}:${str(obj(sol).line)}`) }),
    checkSolution: (sol, c: ContradictionConfig, def) => {
      const s = obj(sol);
      const errs: string[] = [];
      if (!c.statement.lines.some((l) => l.id === s.line)) errs.push(`contradiction: solution line "${str(s.line)}" is not a line of the statement`);
      if (!lockerIdsOf(def).has(str(s.item))) errs.push(`contradiction: solution item "${str(s.item)}" is nothing the player can hold`);
      const type = str(s.item).split(':')[0] as LockerType;
      if (c.present && !c.present.includes(type)) errs.push(`contradiction: solution item "${str(s.item)}" is a ${type}, which "present" leaves out`);
      return errs;
    },
  },
  timeline: {
    serialize: (a) => (Array.isArray(a) ? a.map(str).join('>') : ''),
    check: (c: TimelineConfig) => {
      const errs: string[] = [];
      const ids = (c?.items ?? []).map((i) => i.id);
      if (ids.length < 3) errs.push('timeline needs at least three items');
      if (new Set(ids).size !== ids.length) errs.push('timeline: item ids must be unique');
      if (c?.slots && c.slots.length !== ids.length) errs.push('timeline: slots needs one label per item');
      if (c?.slotHashes?.length !== ids.length) errs.push('timeline: slotHashes missing (run npm run hashes)');
      if (c?.start && (c.start.length !== ids.length || !c.start.every((s) => ids.includes(s)))) errs.push('timeline: start must list every item once');
      return errs;
    },
    authorConfig: (_case, ev, sol) => ({ slotHashes: (Array.isArray(sol) ? sol : []).map((id, i) => slotHash(ev, i, str(id))) }),
    checkSolution: (sol, c: TimelineConfig) => {
      const ids = c.items.map((i) => i.id);
      return Array.isArray(sol) && sol.length === ids.length && ids.every((i) => sol.includes(i)) ? [] : ['timeline: solution must list every item once'];
    },
  },
  casefile: {
    serialize: (a, c: CasefileConfig) => blanksOf(c).map((b) => canonWord(obj(a)[b.id])).join('|'),
    check: (c: CasefileConfig) => {
      const errs: string[] = [];
      if (!c?.groups?.length) return ['casefile needs groups of sentences with {blanks}'];
      const blanks = blanksOf(c);
      if (new Set(blanks.map((b) => b.id)).size !== blanks.length) errs.push('casefile: blank ids must be unique');
      if (new Set(c.groups.map((g) => g.id)).size !== c.groups.length) errs.push('casefile: group ids must be unique');
      for (const g of c.groups) {
        if (!blanks.some((b) => b.group === g.id)) errs.push(`casefile group "${g.id}" has no blanks`);
        if (!c.groupHashes?.[g.id]) errs.push(`casefile group "${g.id}": groupHashes missing (run npm run hashes)`);
      }
      return errs;
    },
    lockout: (c: CasefileConfig) => lockoutFrom(c),
    authorConfig: (_case, ev, sol, c: CasefileConfig) => ({
      groupHashes: Object.fromEntries(c.groups.map((g) => [g.id, groupHash(ev, g.id, groupValues(c, g.id, obj(sol)))])),
    }),
    checkSolution: (sol, c: CasefileConfig, def) => {
      const s = obj(sol);
      const errs: string[] = [];
      for (const b of blanksOf(c)) {
        if (!canonWord(s[b.id])) {
          errs.push(`casefile: solution has no value for blank "${b.id}"`);
          continue;
        }
        // With typing off, every answer must be a term the player can collect, of the blank's kind.
        if (c.typing === false) {
          const t = def.terms?.find((x) => canonWord(x.text) === canonWord(s[b.id]));
          if (!t) errs.push(`casefile: "${str(s[b.id])}" (blank "${b.id}") is not a term, and typing is off`);
          else if (b.kind && t.kind !== b.kind) errs.push(`casefile: term "${t.text}" is kind "${t.kind ?? ''}", blank "${b.id}" wants "${b.kind}"`);
        }
      }
      return errs;
    },
  },
  trace: {
    serialize: (a) => {
      const o = obj(a);
      const items = (Array.isArray(o.items) ? o.items : []).map(str).sort();
      return `${str(o.person)}|${items.join(',')}`;
    },
    check: (c: TraceConfig, def) => {
      const errs: string[] = [];
      if (!c?.handle?.name) errs.push('trace needs "handle": { "name" }');
      for (const p of c?.people ?? []) if (def && !def.characters?.[p]) errs.push(`trace: person "${p}" is not in "characters"`);
      if (c?.need !== undefined && !(c.need >= 1 && c.need <= 4)) errs.push('trace: need must be 1 to 4');
      return [...errs, ...checkPresent(c?.present, 'trace')];
    },
    lockout: (c: TraceConfig) => lockoutFrom(c),
    checkSolution: (sol, c: TraceConfig, def) => {
      const errs: string[] = [];
      const ids = lockerIdsOf(def);
      const s = obj(sol);
      const people = c.people ?? Object.keys(def.characters ?? {});
      if (!people.includes(str(s.person))) errs.push(`trace: solution person "${str(s.person)}" is not one of the people`);
      const items = Array.isArray(s.items) ? s.items.map(str) : [];
      if (items.length !== (c.need ?? 2) || new Set(items).size !== items.length) errs.push(`trace: solution needs ${c.need ?? 2} different items`);
      for (const i of items) if (!ids.has(i)) errs.push(`trace: solution item "${i}" is nothing the player can hold`);
      return errs;
    },
  },
};
