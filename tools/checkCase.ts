/**
 * The case checker. Run by `npm run validate`, by the tests and before every build.
 * Catches authoring mistakes so a case never needs an engine change to be correct:
 * ids, kinds and tags resolve (core or the case's own plug-ins), assets exist, every #voice line has a clip,
 * every clue is obtainable, the story keeps a human pace (turn-taking), and (with solutions) the case plays from intro to finale on every choice path tried.
 */
import type { CaseDef, Solutions } from '../src/engine/types';
import { answerHash, solutionList } from '../src/engine/answers';
import { knotNames, scanTags } from '../src/story/storyRunner';
import { CaseSession, ENGINE_TAGS } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { chapterInfo, meets, status } from '../src/engine/runtime';
import { checkPhone } from '../src/phone/config';
import { checkCutscenes } from '../src/blocks/cutscene/validate';
import { checkVisual, placeKind, placeLocks } from '../src/engine/visual';
import { checkChapters } from '../src/engine/chapters';
import { checkPacing } from '../src/engine/pacing';
import { checkV6 } from '../src/engine/checksV6';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const PUBLIC_AUDIO = join(import.meta.dirname, '..', 'public', 'audio');
const sharedFile = (dir: string) => (id: string) => ['mp3', 'ogg', 'm4a', 'wav'].some((x) => existsSync(join(PUBLIC_AUDIO, dir, `${id}.${x}`)));

export interface CheckOptions {
  solutions?: Solutions;
  /** Whether a shared music track (public/audio/music/<id>.*) exists. Missing shared music is a warning: it plays as silence. */
  sharedMusic?: (id: string) => boolean;
  /** Whether a shared sound (public/audio/sfx/<id>.*) exists. Default: looks on disk. */
  sharedSound?: (id: string) => boolean;
  /** The story's ink source (story.ink): pacing reports then give line numbers. */
  inkSource?: string;
}

export interface CheckResult {
  errors: string[];
  warnings: string[];
}

export async function checkCase(def: CaseDef, opts: CheckOptions = {}): Promise<CheckResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const reg = def.registry;
  const art = def.assets.art;
  const clueIds = new Set(def.clues.map((c) => c.id));
  const evIds = new Set(def.evidence.map((e) => e.id));
  const needArt = (key: string | undefined, where: string) => {
    if (key && !(key in art)) errors.push(`${where}: art "${key}" not found in assets/art/`);
  };

  if (clueIds.size !== def.clues.length) errors.push('duplicate clue ids');
  if (evIds.size !== def.evidence.length) errors.push('duplicate evidence ids');
  const finals = def.evidence.filter((e) => e.final);
  const chapters = chapterInfo(def);
  const m = def.meta;
  if (m.chapters !== undefined && (!Number.isInteger(m.chapters) || m.chapters < 1)) errors.push(`meta.chapters must be a whole number from 1 (found ${m.chapters})`);
  if (m.released !== undefined && (!Number.isInteger(m.released) || m.released < 1 || m.released > (m.chapters ?? 1))) errors.push(`meta.released must be a whole number from 1 to meta.chapters (found ${m.released})`);
  if (chapters.partial) {
    // Released chapter by chapter: the case only closes in its last chapter.
    if (finals.length) errors.push(`chapter ${chapters.released} of ${chapters.total} is released: no evidence may be "final" until the last chapter ships (found ${finals.map((e) => e.id).join(', ')})`);
  } else if (finals.length !== 1) errors.push(`exactly one evidence item must be "final": true (found ${finals.length})`);
  needArt(def.meta.cover, 'meta.cover');
  for (const [name, ch] of Object.entries(def.characters ?? {})) needArt(ch.art, `character "${name}"`);

  // Evidence a lock names (phone.locks, an album's or a page's lock) is reachable: the player meets the lock.
  const lockIds = lockEvidence(def);
  const termIds = new Set((def.terms ?? []).map((t) => t.id));
  const recordIds = new Set<string>();
  const given = new Set<string>();
  for (const e of def.evidence) {
    const at = `evidence "${e.id}"`;
    const kind = reg.evidenceKind(e.kind);
    needArt(e.thumb, at);
    if (!kind) {
      errors.push(`${at}: unknown kind "${e.kind}" (not a core kind and not registered by plugins.ts)`);
      continue;
    }
    errors.push(...(kind.logic.check?.(e.config, def) ?? []).map((m) => `${at}: ${m}`));
    if (e.app && !reg.app(e.app)) errors.push(`${at}: opens in unknown app "${e.app}"`);
    for (const f of e.flags ?? []) if (!/^[a-z][a-z0-9_-]*$/i.test(f)) errors.push(`${at}: flag "${f}" must be letters, digits, - or _`);
    if (e.hints.length < 3 || e.hints.length > 6) errors.push(`${at}: needs 3 to 6 hints`);
    if (!/^[0-9a-f]{64}$/.test(e.answerHash)) errors.push(`${at}: answerHash missing (run npm run hashes -- ${def.meta.id})`);
    if (!e.final && !e.clues.length) errors.push(`${at}: gives no clue`);
    for (const c of e.clues) {
      if (!clueIds.has(c)) errors.push(`${at}: gives unknown clue "${c}"`);
      given.add(c);
    }
    for (const r of e.requires?.evidence ?? []) if (!evIds.has(r)) errors.push(`${at}: requires unknown evidence "${r}"`);
    const rc = e.requires?.clues;
    for (const r of (Array.isArray(rc) ? rc : rc?.of) ?? []) if (!clueIds.has(r)) errors.push(`${at}: requires unknown clue "${r}"`);
    // Presented evidence is reached where it lives (a photo, an app, an album, a page): checkVisual checks the place.
    if (!def.handed.includes(e.id) && !e.requires && !lockIds.has(e.id) && !placeKind(e.presentation)) errors.push(`${at}: never handed over (no #evidence:${e.id} in the story, no requires, no lock names it, no presentation)`);
  }
  for (const c of def.clues) needArt(c.art, `clue "${c.id}"`);

  // The loader leaves an "@art:" reference it couldn't resolve as written.
  for (const e of def.evidence) {
    for (const m of JSON.stringify(e.config).matchAll(/"@art:([^"]*)"/g)) errors.push(`evidence "${e.id}": config art "${m[1]}" not found in assets/art/`);
  }

  // Terms: ids and every form unique, so a tap always collects one term.
  const forms = new Map<string, string>();
  if (termIds.size !== (def.terms ?? []).length) errors.push('duplicate term ids');
  for (const t of def.terms ?? []) {
    if (!t.id || !t.text?.trim()) errors.push(`term "${t.id}": needs an id and text`);
    for (const f of [t.text, ...(t.aliases ?? [])]) {
      const k = (f ?? '').trim().toLowerCase();
      if (forms.has(k) && forms.get(k) !== t.id) errors.push(`term "${t.id}": "${f}" is also a form of term "${forms.get(k)}"`);
      forms.set(k, t.id);
    }
  }
  // Archives: records (unique across archives: they share the evidence locker), clips, art, terms, requires.
  for (const [aid, a] of Object.entries(def.archives ?? {})) {
    if (!a.records?.length) errors.push(`archive "${aid}": no records`);
    for (const r of a.records ?? []) {
      const where = `archive "${aid}" record "${r.id}"`;
      if (!r.id || recordIds.has(r.id)) errors.push(`${where}: needs a unique id (across archives)`);
      recordIds.add(r.id);
      if (!r.text?.trim()) errors.push(`${where}: no text`);
      if (r.voice && !def.assets.voice[r.voice]) errors.push(`${where}: no clip assets/voice/${r.voice}.mp3 (run npm run voices)`);
      needArt(r.art, where);
      for (const t of r.terms ?? []) if (!termIds.has(t)) errors.push(`${where}: unknown term "${t}"`);
      for (const c of (Array.isArray(r.requires?.clues) ? r.requires?.clues : r.requires?.clues?.of) ?? []) if (!clueIds.has(c)) errors.push(`${where}: requires unknown clue "${c}"`);
      for (const x of r.requires?.evidence ?? []) if (!evIds.has(x)) errors.push(`${where}: requires unknown evidence "${x}"`);
    }
  }
  // Locks over apps, albums and pages name evidence.
  for (const [app, id] of Object.entries(def.phone?.locks ?? {})) {
    if (!reg.app(app)) errors.push(`phone.locks: unknown app "${app}"`);
    if (!evIds.has(id)) errors.push(`phone.locks.${app}: no evidence "${id}"`);
  }
  for (const a of def.phone?.albums ?? []) if (a.lock && !evIds.has(a.lock)) errors.push(`phone album "${a.id}": lock names no evidence "${a.lock}"`);
  // An album hidden until `requires` hold names real evidence and clues.
  for (const a of def.phone?.albums ?? []) {
    for (const x of a.requires?.evidence ?? []) if (!evIds.has(x)) errors.push(`phone album "${a.id}": requires unknown evidence "${x}"`);
    for (const c of (Array.isArray(a.requires?.clues) ? a.requires?.clues : a.requires?.clues?.of) ?? []) if (!clueIds.has(c)) errors.push(`phone album "${a.id}": requires unknown clue "${c}"`);
  }
  // Burning questions per chapter (case.json "questions").
  errors.push(...checkChapters(def));
  for (const pg of def.phone?.browser?.pages ?? []) if (pg.lock && !evIds.has(pg.lock)) errors.push(`phone.browser page "${pg.url}": lock names no evidence "${pg.lock}"`);
  const gate = (g: string, where: string) => {
    const i = g.indexOf(':');
    if (i < 0) return;
    const [k, v] = [g.slice(0, i), g.slice(i + 1)];
    if (k === 'clue' && !clueIds.has(v)) errors.push(`${where}: no clue "${v}"`);
    else if (k === 'evidence' && !evIds.has(v)) errors.push(`${where}: no evidence "${v}"`);
    else if (k === 'term' && !termIds.has(v)) errors.push(`${where}: no term "${v}"`);
    else if (!['clue', 'evidence', 'term', 'flag'].includes(k)) errors.push(`${where}: gate "${g}" must be clue:, evidence:, term:, flag: or a bare flag`);
  };
  const items = new Set<string>();

  // Story: knots and tags.
  const knots = new Set(knotNames(def.story));
  for (const k of chapters.partial ? ['intro'] : ['intro', 'finale']) if (!knots.has(k)) errors.push(`story has no "${k}" knot`);
  // Chapters: #chapter:<n> marks where chapter n starts. Saves that stopped before a released chapter
  // resume at knot chapter_<n>; a partial build needs the stop, the #chapter line of the first unreleased chapter.
  const chapterTags = new Set<number>();
  for (const { key, value } of scanTags(def.story)) {
    if (key !== 'chapter') continue;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 2 || n > chapters.total) {
      errors.push(`story tag #chapter:${value}: must be a chapter number from 2 to ${chapters.total} (meta.chapters)`);
      continue;
    }
    chapterTags.add(n);
    if (n <= chapters.released && !knots.has(`chapter_${n}`)) errors.push(`story tag #chapter:${n}: chapter ${n} is released, so it needs a knot "chapter_${n}" (saves that stopped at "coming soon" resume there)`);
  }
  if (chapters.partial && !chapterTags.has(chapters.released + 1)) errors.push(`chapter ${chapters.released} of ${chapters.total} is released: the story needs a stop line tagged #chapter:${chapters.released + 1} (e.g. "Chapter ${chapters.released + 1} #title:Coming soon #chapter:${chapters.released + 1}")`);
  for (const e of def.evidence) if (!e.final && !knots.has(`after_${e.id}`)) warnings.push(`story has no "after_${e.id}" knot (nothing is said after solving it)`);
  for (const { key, value } of scanTags(def.story)) {
    const where = `story tag #${key}${value ? `:${value}` : ''}`;
    if (!reg.knowsTag(key) && !(key in ENGINE_TAGS)) {
      errors.push(`${where}: unknown tag (not a core block, modifier, or plug-in block)`);
      continue;
    }
    switch (key) {
      case 'evidence':
        if (!evIds.has(value)) errors.push(`${where}: no such evidence`);
        break;
      case 'clue':
        for (const c of value.split(/[\s,]+/).filter(Boolean)) {
          if (!clueIds.has(c)) errors.push(`${where}: no such clue`);
          given.add(c);
        }
        break;
      case 'photo':
      case 'doc':
        needArt(value, where);
        break;
      case 'voice':
        if (!def.assets.voice[value]) errors.push(`${where}: no clip assets/voice/${value}.mp3 (run npm run voices)`);
        break;
      case 'call':
        if (!def.characters?.[value]) errors.push(`${where}: caller is not in "characters"`);
        break;
      case 'music':
        if (value !== 'off' && !def.assets.music[value] && !opts.sharedMusic?.(value)) warnings.push(`${where}: track not found (plays as silence)`);
        break;
      case 'cutscene':
        if (!def.cutscenes?.[value]) errors.push(`${where}: no such cutscene (cutscenes/${value}.json or "cutscenes" in case.json)`);
        break;
      case 'sfx':
        // Core UI sounds, the case's assets/sfx/, plug-in sounds, or the shared cinematic kit (public/audio/sfx/).
        if (!reg.sound(value) && !def.assets.sfx[value] && !(opts.sharedSound ?? sharedFile('sfx'))(value)) errors.push(`${where}: unknown sound (core, assets/sfx/, registerSound, or public/audio/sfx/)`);
        break;
      case 'term':
        for (const t of value.split(/[\s,]+/).filter(Boolean)) if (!termIds.has(t)) errors.push(`${where}: no such term`);
        break;
      case 'item':
        if (!value) errors.push(`${where}: needs an id`);
        else if (items.has(value)) errors.push(`${where}: item id used twice`);
        items.add(value);
        break;
      case 'deleted':
        if (value) gate(value, where);
        break;
      case 'read':
        if (!/^\d{1,2}:\d{2}$/.test(value)) errors.push(`${where}: read receipt time must be HH:MM`);
        break;
      case 'edited':
        if (!value.trim()) errors.push(`${where}: needs the earlier text`);
        break;
      case 'bg':
        if (!def.assets.voice[value] && !reg.sound(value) && !def.assets.sfx[value] && !(opts.sharedSound ?? sharedFile('sfx'))(value)) errors.push(`${where}: no voice clip, case sound or shared sound "${value}"`);
        break;
    }
  }
  // The phone: apps, threads, wallpaper, browser pages, #thread and #link targets.
  errors.push(...checkPhone(def));
  // Visual evidence v4: presentations (where each item lives), doors, leads and #lead tags.
  errors.push(...checkVisual(def, scanTags(def.story)));
  for (const c of def.clues) if (!given.has(c.id)) errors.push(`clue "${c.id}" is never given (no evidence lists it, no #clue tag)`);

  // Human pace (docs/pacing-v5.md): at most pacing.maxIncoming incoming items in a row before the player's turn.
  const pace = checkPacing(def, opts.inkSource);
  errors.push(...pace.errors);
  warnings.push(...pace.warnings);

  // Blocks v6 (docs/blocks-v6.md): social, tone, recap, ambient lines; advice: lived-in, hook, clean ending.
  const v6 = checkV6(def);
  errors.push(...v6.errors);
  warnings.push(...v6.warnings);

  // Cutscenes: format, and every art key, voice clip, sound, track, effect and motion they name.
  const cs = checkCutscenes(def, { sharedSound: opts.sharedSound ?? sharedFile('sfx'), sharedMusic: opts.sharedMusic ?? sharedFile('music') });
  errors.push(...cs.errors);
  warnings.push(...cs.warnings);

  if (opts.solutions) {
    for (const e of def.evidence) {
      if (!(e.id in opts.solutions)) {
        errors.push(`no solution written for "${e.id}"`);
        continue;
      }
      // { "$any": [...] }: the first answer matches answerHash, the others altHashes (in order).
      const [main, ...others] = solutionList(opts.solutions[e.id]);
      try {
        if (answerHash(reg, def.meta.id, e, main) !== e.answerHash) errors.push(`solution for "${e.id}" doesn't match its answerHash`);
        others.forEach((o, i) => {
          if (answerHash(reg, def.meta.id, e, o) !== e.altHashes?.[i]) errors.push(`solution ${i + 2} for "${e.id}" doesn't match altHashes[${i}] (run npm run hashes)`);
        });
        for (const sol of [main, ...others]) errors.push(...(reg.evidenceKind(e.kind)?.logic.checkSolution?.(sol, e.config, def) ?? []).map((m) => `evidence "${e.id}": ${m}`));
      } catch (err) {
        errors.push(`solution for "${e.id}": ${(err as Error).message}`);
      }
    }
    if (!errors.length) {
      for (const strategy of ['first', 'last'] as const) {
        const r = await playthrough(def, opts.solutions, strategy);
        if (r.error) errors.push(`playthrough (${strategy} choices): ${r.error}`);
        else if (chapters.partial && r.stoppedAt !== chapters.released + 1) errors.push(`playthrough (${strategy} choices): ended without reaching the chapter ${chapters.released + 1} stop`);
      }
    }
  }
  return { errors, warnings };
}

/**
 * Plays a case at the runtime level: delivers every line, takes the first (or last) choice each time,
 * solves whatever evidence is open with the written solutions, until the case closes (or, for a case released
 * chapter by chapter, until its release stop: `stoppedAt` is the chapter that is coming soon).
 */
export interface PlaythroughResult {
  session: CaseSession;
  log: string[];
  error?: string;
  /** For a case released chapter by chapter: the chapter whose "coming soon" stop the run reached. */
  stoppedAt?: number;
}

export async function playthrough(def: CaseDef, solutions: Solutions, strategy: 'first' | 'last' = 'first'): Promise<PlaythroughResult> {
  const s = await CaseSession.open(def, new MemoryStore(), { name: 'Tester' });
  const log: string[] = [];
  for (let step = 0; step < 300; step++) {
    s.deliverAll();
    // The finale may still offer the detective a reply after the solve: play it out, then the case is closed.
    if (s.save.finishedAt && !s.save.choices.length) return { session: s, log };
    // A case released chapter by chapter plays to its release stop ("Chapter 2 coming soon").
    if (s.save.awaiting && !s.save.choices.length) return { session: s, log, stoppedAt: s.save.awaiting.chapter };
    if (s.save.choices.length) {
      const c = strategy === 'first' ? s.save.choices[0] : s.save.choices[s.save.choices.length - 1];
      log.push(`choose: ${c.text}`);
      s.choose(c.index);
      continue;
    }
    // Open evidence, or a lock the player can walk up to (an app, album or page lock) whose requires hold.
    const locks = lockEvidence(def);
    const open = def.evidence.find((e) => status(e, s.save) === 'open') ?? def.evidence.find((e) => locks.has(e.id) && !s.save.solved[e.id] && meets(e.requires, s.save));
    if (!open) return { session: s, log, error: `stuck after ${log.length} steps: no choice and no open evidence` };
    const r = s.submit(open.id, solutionList(solutions[open.id])[0]);
    if (!r.correct) return { session: s, log, error: `solution for "${open.id}" was rejected` };
    log.push(`solve: ${open.id}`);
  }
  return { session: s, log, error: 'did not finish in 300 steps' };
}

/** Evidence ids that a lock names: phone.locks, album locks and page locks, and evidence presented as one. */
export function lockEvidence(def: CaseDef): Set<string> {
  const pl = placeLocks(def);
  return new Set<string>([...Object.values(pl.apps), ...Object.values(pl.albums), ...Object.values(pl.pages)]);
}
