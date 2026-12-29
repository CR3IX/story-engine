/**
 * Pure functions over a CaseSave: what is found, open, solved; what solving does; hints.
 * No UI and no storage here, so it is easy to test and reuse.
 */
import type { ArchiveRecord, CaseDef, CaseSave, ClueDef, EvidenceDef, Requirement, TermDef } from './types';

export type EvidenceStatus = 'hidden' | 'locked' | 'open' | 'solved';

export function newSave(def: CaseDef, now = Date.now()): CaseSave {
  return {
    schema: 2,
    caseId: def.meta.id,
    caseVersion: def.meta.version,
    startedAt: now,
    updatedAt: now,
    feed: [],
    delivered: 0,
    choices: [],
    solved: {},
    answers: {},
    clues: {},
    found: {},
    flags: [],
    hints: {},
    mistakes: {},
    drafts: {},
    seen: {},
    takeovers: {},
    cutscenes: [],
  };
}

const hasClue = (save: CaseSave, id: string) => save.clues[id] !== undefined;

export function meets(req: Requirement | undefined, save: CaseSave): boolean {
  if (!req) return true;
  if (req.evidence?.some((p) => !save.solved[p])) return false;
  if (req.flags?.some((f) => !save.flags.includes(f))) return false;
  if (req.clues) {
    const { of, atLeast } = Array.isArray(req.clues) ? { of: req.clues, atLeast: req.clues.length } : req.clues;
    if (of.filter((c) => hasClue(save, c)).length < atLeast) return false;
  }
  return true;
}

/** True once the player has been shown feed entry `index`. */
export const seenAt = (save: CaseSave, index: number | undefined) => index !== undefined && index < save.delivered;

/** Logical status, regardless of what the feed has delivered yet. */
export function logicalStatus(ev: EvidenceDef, save: CaseSave): EvidenceStatus {
  if (save.solved[ev.id]) return 'solved';
  if (save.found[ev.id] === undefined) return 'hidden';
  return meets(ev.requires, save) ? 'open' : 'locked';
}

/** What the player sees: evidence stays hidden until the feed has delivered the moment it was handed over. */
export function status(ev: EvidenceDef, save: CaseSave): EvidenceStatus {
  if (save.solved[ev.id]) return 'solved';
  if (!seenAt(save, save.found[ev.id])) return 'hidden';
  return meets(ev.requires, save) ? 'open' : 'locked';
}

export function evidenceById(def: CaseDef, id: string): EvidenceDef {
  const p = def.evidence.find((x) => x.id === id);
  if (!p) throw new Error(`No evidence "${id}" in case ${def.meta.id}`);
  return p;
}

/** The evidence that closes the case. A case released chapter by chapter has none until its last chapter ships. */
export function finalEvidence(def: CaseDef): EvidenceDef | undefined {
  return def.evidence.find((e) => e.final);
}

/** Chapters the whole case will have, and how many this build releases. */
export function chapterInfo(def: Pick<CaseDef, 'meta'>): { total: number; released: number; partial: boolean } {
  const total = Math.max(1, Math.floor(def.meta.chapters ?? 1));
  const released = Math.min(total, Math.max(1, Math.floor(def.meta.released ?? total)));
  return { total, released, partial: released < total };
}

/** The `#chapter:<n>` tag value of a story line, as a number (NaN when the line has none). */
export const chapterOf = (tags: Record<string, string>) => ('chapter' in tags ? Number(tags.chapter) : NaN);

/** Whether the player has reached the end of what this build releases (delivered the stop line). */
export function atReleaseStop(def: CaseDef, save: CaseSave): boolean {
  const a = save.awaiting;
  return !!a && a.chapter > chapterInfo(def).released && save.delivered > a.at;
}

/** Clues the player can see on the Clue sheet, in case order. */
export function visibleClues(def: CaseDef, save: CaseSave): ClueDef[] {
  return def.clues.filter((c) => save.clues[c.id] === -1 || seenAt(save, save.clues[c.id]));
}

/** Marks evidence solved and hands over its clues (shown at once on the Clue sheet). */
export function applySolve(def: CaseDef, save: CaseSave, ev: EvidenceDef, answer: unknown, now = Date.now()): void {
  save.solved[ev.id] = now;
  save.answers[ev.id] = answer;
  delete save.drafts[ev.id];
  if (save.found[ev.id] === undefined) save.found[ev.id] = save.feed.length;
  save.feed.push({ k: 'sys', event: 'solved', id: ev.id });
  for (const c of ev.clues) giveClue(save, c, -1);
  for (const f of ev.flags ?? []) if (!save.flags.includes(f)) save.flags.push(f);
  if (ev.final) save.finishedAt = now;
}

/** Gives a clue. `at` is the feed index that reveals it, or -1 to show it at once. */
export function giveClue(save: CaseSave, clue: string, at: number) {
  if (save.clues[clue] !== undefined) return;
  save.clues[clue] = at;
  save.feed.push({ k: 'sys', event: 'clue', id: clue });
  if (at >= 0) save.clues[clue] = save.feed.length - 1;
}

/**
 * Evidence the story never hands over opens by itself once its requirements hold
 * (typically the final case board, once every clue is in). Adds an "unlock" entry for each.
 */
export function autoUnlock(def: CaseDef, save: CaseSave): string[] {
  const opened: string[] = [];
  for (const ev of def.evidence) {
    if (save.found[ev.id] !== undefined || def.handed.includes(ev.id) || !ev.requires) continue;
    // Evidence that lives somewhere on the phone (a presentation) is found there, not announced (src/engine/visual.ts).
    const p = ev.presentation;
    if (p && (p.photo || p.app || p.album || p.page)) continue;
    if (!meets(ev.requires, save)) continue;
    save.found[ev.id] = save.feed.length;
    save.feed.push({ k: 'sys', event: 'unlock', id: ev.id });
    opened.push(ev.id);
  }
  return opened;
}

export function revealHint(save: CaseSave, ev: EvidenceDef): number {
  const n = Math.min((save.hints[ev.id] ?? 0) + 1, ev.hints.length);
  save.hints[ev.id] = n;
  return n;
}

export function progress(def: CaseDef, save: CaseSave) {
  const total = def.evidence.length;
  const solved = def.evidence.filter((p) => save.solved[p.id]).length;
  const hints = Object.values(save.hints).reduce((a, b) => a + b, 0);
  const mistakes = Object.values(save.mistakes).reduce((a, b) => a + b, 0);
  return { total, solved, hints, mistakes, clues: visibleClues(def, save).length, clueTotal: def.clues.length, finished: !!save.finishedAt };
}

/** 3 stars for a clean solve, fewer as hints and wrong guesses pile up. */
export function rating(def: CaseDef, save: CaseSave): 1 | 2 | 3 {
  const { hints, mistakes, total } = progress(def, save);
  const cost = hints + mistakes / 2;
  if (cost <= total * 0.25) return 3;
  if (cost <= total) return 2;
  return 1;
}

/* ---------------- terms, archives, gates, the evidence locker (evidence kinds v3) ---------------- */

/** Collects a term. `at` is the feed index that gives it, or -1 when the player collected it (shown at once). */
export function giveTerm(save: CaseSave, term: string, at: number): boolean {
  const terms = save.terms ?? {};
  if (terms[term] !== undefined) return false;
  save.terms = { ...terms, [term]: at };
  return true;
}

/** Terms in the player's word list, in the order they were collected. */
export function visibleTerms(def: CaseDef, save: CaseSave): TermDef[] {
  const t = save.terms ?? {};
  const ids = Object.keys(t).filter((id) => t[id] === -1 || seenAt(save, t[id]));
  return ids.map((id) => def.terms?.find((x) => x.id === id)).filter(Boolean) as TermDef[];
}

/**
 * A gate written in case data or a story tag: "clue:<id>", "flag:<id>", "evidence:<id>" (solved), "term:<id>"
 * (collected), or a bare name (a flag).
 */
export function gateHolds(gate: string | undefined, save: CaseSave): boolean {
  if (!gate) return true;
  const i = gate.indexOf(':');
  const [k, v] = i < 0 ? ['flag', gate] : [gate.slice(0, i), gate.slice(i + 1)];
  if (k === 'clue') return save.clues[v] !== undefined && (save.clues[v] === -1 || seenAt(save, save.clues[v]));
  if (k === 'evidence') return !!save.solved[v];
  if (k === 'term') return save.terms?.[v] !== undefined;
  return save.flags.includes(v);
}

/** Archive records a search can show now (their requires hold). */
export function searchableRecords(def: CaseDef, archive: string, save: CaseSave): ArchiveRecord[] {
  return (def.archives?.[archive]?.records ?? []).filter((r) => meets(r.requires, save));
}

/** Records the player opened, from any archive. */
export function openedRecord(def: CaseDef, id: string): ArchiveRecord | undefined {
  for (const a of Object.values(def.archives ?? {})) {
    const r = a.records.find((x) => x.id === id);
    if (r) return r;
  }
  return undefined;
}

/** Something the player holds and can present or attach: a clue, a picture, a message, an opened record. */
export interface LockerItem {
  /** "clue:<id>", "photo:<art>", "msg:<id>", "rec:<id>". */
  id: string;
  type: 'clue' | 'photo' | 'msg' | 'rec';
  title: string;
  text?: string;
  art?: string;
  /** Who said or sent it. */
  from?: string;
}

/** The evidence locker: everything the player holds right now, newest last. `types` filters. */
export function lockerItems(def: CaseDef, save: CaseSave, types?: LockerItem['type'][]): LockerItem[] {
  const out: LockerItem[] = [];
  const name = (k?: string) => (k ? (def.characters?.[k]?.name ?? k) : undefined);
  const want = (t: LockerItem['type']) => !types || types.includes(t);
  if (want('clue')) for (const c of visibleClues(def, save)) out.push({ id: `clue:${c.id}`, type: 'clue', title: c.title, text: c.text, art: c.art });
  const pics = new Set<string>();
  for (let i = 0; i < save.delivered; i++) {
    const e = save.feed[i];
    if (e.k !== 'beat') continue;
    const art = e.tags.photo ?? e.tags.doc;
    if (want('photo') && art && !pics.has(art)) {
      pics.add(art);
      out.push({ id: `photo:${art}`, type: 'photo', title: e.text || (e.tags.doc ? 'Document' : 'Photo'), art, from: name(e.tags.speaker) });
    }
    const item = e.tags.item;
    if (want('msg') && item) {
      const deleted = 'deleted' in e.tags && !save.recovered?.includes(i);
      if (!deleted) out.push({ id: `msg:${item}`, type: 'msg', title: e.text, from: 'me' in e.tags ? def.me ?? 'You' : name(e.tags.speaker) });
    }
  }
  if (want('photo'))
    for (const a of def.phone?.albums ?? [])
      if (meets(a.requires, save) && (!albumLock(def, a) || save.solved[albumLock(def, a)!]))
        for (const art of a.photos)
          if (!pics.has(art)) {
            pics.add(art);
            out.push({ id: `photo:${art}`, type: 'photo', title: `${a.title} album`, art });
          }
  if (want('rec'))
    for (const id of save.opened ?? []) {
      const r = openedRecord(def, id);
      if (r) out.push({ id: `rec:${r.id}`, type: 'rec', title: r.title ?? ([name(r.speaker), r.date].filter(Boolean).join(' · ') || 'Record'), text: r.text, from: r.title ? name(r.speaker) : undefined, art: r.art });
    }
  return out;
}

/** The evidence that locks an album: its own `lock`, else evidence presented on it as a lock (presentation.album). */
export function albumLock(def: CaseDef, album: { id: string; lock?: string }): string | undefined {
  if (album.lock) return album.lock;
  const ev = def.evidence.find((e) => e.presentation?.album === album.id && !e.presentation.photo && (e.presentation.lock ?? !!def.registry?.evidenceKind(e.kind)?.lock));
  return ev?.id;
}

/** Every locker id a case could ever produce (for the checker). */
export function possibleLockerIds(def: CaseDef, storyTags: { key: string; value: string }[]): Set<string> {
  const ids = new Set<string>();
  for (const c of def.clues) ids.add(`clue:${c.id}`);
  for (const t of storyTags) {
    if (t.key === 'photo' || t.key === 'doc') ids.add(`photo:${t.value}`);
    if (t.key === 'item') ids.add(`msg:${t.value}`);
  }
  for (const a of def.phone?.albums ?? []) for (const p of a.photos) ids.add(`photo:${p}`);
  for (const a of Object.values(def.archives ?? {})) for (const r of a.records) ids.add(`rec:${r.id}`);
  return ids;
}

/**
 * Whether a takeover's outcome leaves it unheard: declined (a missed call) or hung up before the end ("cut").
 * Both hold the story and offer "Call back"; only a full listen ("answered") lets the story go on.
 */
export const unheard = (outcome: string | undefined) => outcome === 'declined' || outcome === 'cut';
