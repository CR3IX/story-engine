/**
 * The case checker. Run by `npm run validate`, by the tests and before every build.
 * Catches authoring mistakes so a case never needs an engine change to be correct:
 * ids, kinds and tags resolve (core or the case's own plug-ins), assets exist, every #voice line has a clip,
 * every clue is obtainable, and (with solutions) the case plays from intro to finale on every choice path tried.
 */
import type { CaseDef, Solutions } from '../src/engine/types';
import { answerHash } from '../src/engine/answers';
import { knotNames, scanTags } from '../src/story/storyRunner';
import { CaseSession, ENGINE_TAGS } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { status } from '../src/engine/runtime';
import { checkPhone } from '../src/phone/config';
import { checkCutscenes } from '../src/blocks/cutscene/validate';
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
  if (finals.length !== 1) errors.push(`exactly one evidence item must be "final": true (found ${finals.length})`);
  needArt(def.meta.cover, 'meta.cover');
  for (const [name, ch] of Object.entries(def.characters ?? {})) needArt(ch.art, `character "${name}"`);

  const given = new Set<string>();
  for (const e of def.evidence) {
    const at = `evidence "${e.id}"`;
    const kind = reg.evidenceKind(e.kind);
    needArt(e.thumb, at);
    if (!kind) {
      errors.push(`${at}: unknown kind "${e.kind}" (not a core kind and not registered by plugins.ts)`);
      continue;
    }
    errors.push(...(kind.logic.check?.(e.config) ?? []).map((m) => `${at}: ${m}`));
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
    if (!def.handed.includes(e.id) && !e.requires) errors.push(`${at}: never handed over (no #evidence:${e.id} in the story and no requires)`);
  }
  for (const c of def.clues) needArt(c.art, `clue "${c.id}"`);

  // The loader leaves an "@art:" reference it couldn't resolve as written.
  for (const e of def.evidence) {
    for (const m of JSON.stringify(e.config).matchAll(/"@art:([^"]*)"/g)) errors.push(`evidence "${e.id}": config art "${m[1]}" not found in assets/art/`);
  }

  // Story: knots and tags.
  const knots = new Set(knotNames(def.story));
  for (const k of ['intro', 'finale']) if (!knots.has(k)) errors.push(`story has no "${k}" knot`);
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
        if (!reg.sound(value)) errors.push(`${where}: unknown sound (core, assets/sfx/, or registerSound)`);
        break;
    }
  }
  // The phone: apps, threads, wallpaper, browser pages, #thread and #link targets.
  errors.push(...checkPhone(def));
  for (const c of def.clues) if (!given.has(c.id)) errors.push(`clue "${c.id}" is never given (no evidence lists it, no #clue tag)`);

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
      try {
        if (answerHash(reg, def.meta.id, e, opts.solutions[e.id]) !== e.answerHash) errors.push(`solution for "${e.id}" doesn't match its answerHash`);
      } catch (err) {
        errors.push(`solution for "${e.id}": ${(err as Error).message}`);
      }
    }
    if (!errors.length) {
      for (const strategy of ['first', 'last'] as const) {
        const r = await playthrough(def, opts.solutions, strategy);
        if (r.error) errors.push(`playthrough (${strategy} choices): ${r.error}`);
      }
    }
  }
  return { errors, warnings };
}

/**
 * Plays a case at the runtime level: delivers every line, takes the first (or last) choice each time,
 * solves whatever evidence is open with the written solutions, until the case closes.
 */
export async function playthrough(def: CaseDef, solutions: Solutions, strategy: 'first' | 'last' = 'first') {
  const s = await CaseSession.open(def, new MemoryStore(), { name: 'Tester' });
  const log: string[] = [];
  for (let step = 0; step < 300; step++) {
    s.deliverAll();
    if (s.save.finishedAt) return { session: s, log };
    if (s.save.choices.length) {
      const c = strategy === 'first' ? s.save.choices[0] : s.save.choices[s.save.choices.length - 1];
      log.push(`choose: ${c.text}`);
      s.choose(c.index);
      continue;
    }
    const open = def.evidence.find((e) => status(e, s.save) === 'open');
    if (!open) return { session: s, log, error: `stuck after ${log.length} steps: no choice and no open evidence` };
    const r = s.submit(open.id, solutions[open.id]);
    if (!r.correct) return { session: s, log, error: `solution for "${open.id}" was rejected` };
    log.push(`solve: ${open.id}`);
  }
  return { session: s, log, error: 'did not finish in 300 steps' };
}
