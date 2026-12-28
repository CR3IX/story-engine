/**
 * Evidence kinds v3 (docs/evidence-kinds-v3.md): search, unlock, contradiction, timeline, casefile, trace,
 * term collection and message forensics. Each kind: the correct path, wrong paths, the anti-brute-force
 * rules, and that progress survives a save and reload. The sample case cases/kinds-demo is the fixture,
 * plus a few in-memory cases for the checker's negative tests. No case knowledge in src/.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadCase, loadSolutions } from '../tools/cases';
import { checkCase, playthrough } from '../tools/checkCase';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { answerHash, isCorrect, solutionList } from '../src/engine/answers';
import { afterMiss, lockedFor, lockoutFrom, triesLeft } from '../src/engine/guard';
import { gateHolds, lockerItems, visibleTerms } from '../src/engine/runtime';
import { sha256 } from '../src/engine/sha256';
import { blanksOf, canonWord, groupHash, groupValues, parseSentence, searchArchive, slotHash, snippet, V3_LOGIC, type CasefileConfig } from '../src/blocks/evidence/v3/logic';
import { matchTerms, TermsProvider, TermText } from '../src/blocks/ui/Terms';
import { V3_KINDS } from '../src/blocks/evidence/v3';
import { coreRegistry } from '../src/blocks';
import { TextBlock } from '../src/blocks/story/messages';
import type { BlockContext } from '../src/blocks/types';
import type { CaseDef, CaseSave } from '../src/engine/types';
import { sharedMusicExists } from './helpers';
import { HostedEvidenceApp, recordHost, showRecord } from '../src/apps/archive/Archive';
import { resolvePhone } from '../src/phone/config';
import type { AppProps, PhoneApi } from '../src/phone/types';

const CASE = 'kinds-demo';
const sol = loadSolutions(CASE);

async function open(store = new MemoryStore()) {
  const def = await loadCase(CASE);
  const s = await CaseSession.open(def, store, { name: 'Tester' });
  s.deliverAll();
  return { def, s, store };
}

/** A session clock the tests move by hand. */
function clock(s: CaseSession, start = 1_000_000) {
  let t = start;
  s.now = () => t;
  return { advance: (ms: number) => (t += ms) };
}

describe('kinds-demo sample case', () => {
  it('validates and plays end to end on both choice paths', async () => {
    const def = await loadCase(CASE);
    const r = await checkCase(def, { solutions: sol, sharedMusic: sharedMusicExists });
    expect(r.errors).toEqual([]);
    for (const strategy of ['first', 'last'] as const) {
      const p = await playthrough(def, sol, strategy);
      expect(p.error).toBeUndefined();
      expect(p.session.save.finishedAt).toBeTruthy();
    }
  });
  it('registers every v3 kind in the core registry, full screen, with its app', () => {
    for (const id of Object.keys(V3_KINDS)) {
      const k = coreRegistry.evidenceKind(id);
      expect(k?.layout, id).toBe('full');
    }
    expect(coreRegistry.evidenceKind('search')?.app).toBe('archive');
    expect(coreRegistry.evidenceKind('casefile')?.app).toBe('notes');
    expect(coreRegistry.app('archive')).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ terms */
describe('term collection', () => {
  const terms = [
    { id: 'blue_tin', text: 'blue tin' },
    { id: 'blue', text: 'blue' },
    { id: 'sp', text: 'Sparrow', aliases: ['Sparrows'] },
    { id: 't', text: '23:48' },
  ];
  it('finds whole words, longest first, ignoring case, with aliases', () => {
    expect(matchTerms('The Blue tin by the door', terms)).toEqual(['The ', { term: 'blue_tin', text: 'Blue tin' }, ' by the door']);
    expect(matchTerms('a blue door', terms)).toEqual(['a ', { term: 'blue', text: 'blue' }, ' door']);
    expect(matchTerms('bluebird', terms)).toEqual(['bluebird']);
    expect(matchTerms("Sparrow's note and Sparrows", terms)).toEqual([{ term: 'sp', text: 'Sparrow' }, "'s note and ", { term: 'sp', text: 'Sparrows' }]);
    expect(matchTerms('read at 23:48.', terms)).toEqual(['read at ', { term: 't', text: '23:48' }, '.']);
    expect(matchTerms('', terms)).toEqual(['']);
  });
  it('renders plain text without the shell, and tappable terms inside it', async () => {
    const def = await loadCase(CASE);
    const save = { terms: { sparrow: -1 } } as unknown as CaseSave;
    expect(renderToStaticMarkup(h(TermText, { text: 'Sparrow wrote' }))).toBe('Sparrow wrote');
    const html = renderToStaticMarkup(h(TermsProvider, { def, save, onCollect: () => true }, h(TermText, { text: 'Sparrow met Ruth' })));
    expect(html).toContain('data-term="sparrow"');
    expect(html).toMatch(/class="term +got"[^>]*data-term="sparrow"/);
    expect(html).toContain('data-term="ruth"');
    const hidden = renderToStaticMarkup(h(TermsProvider, { def: { ...def, termStyle: 'hidden' } as CaseDef, save, onCollect: () => true }, h(TermText, { text: 'Sparrow' })));
    expect(hidden).toContain('hiddenterms');
    expect(hidden).toContain('term quiet');
  });
  it('collects a term once, keeps story-given terms until delivered, and saves the word list', async () => {
    const { def, s, store } = await open();
    expect(s.collectTerm('sparrow')).toBe(true);
    expect(s.collectTerm('sparrow')).toBe(false);
    expect(s.collectTerm('not-a-term')).toBe(false);
    expect(visibleTerms(def, s.save).map((t) => t.id)).toEqual(['sparrow']);
    await s.persist();
    const again = await CaseSession.open(def, store);
    expect(Object.keys(again.save.terms ?? {})).toEqual(['sparrow']);
  });
});

/* ------------------------------------------------------------------ guard */
describe('anti-brute-force lockouts', () => {
  const rule = lockoutFrom({ tries: 3, cooldown: 30, growth: 2 })!;
  it('locks after N wrong tries, for longer each time', () => {
    let g = afterMiss(undefined, rule, 0);
    g = afterMiss(g, rule, 0);
    expect(triesLeft(g, rule)).toBe(1);
    expect(lockedFor(g, 0)).toBe(0);
    g = afterMiss(g, rule, 0);
    expect(lockedFor(g, 0)).toBe(30_000);
    expect(lockedFor(g, 30_000)).toBe(0);
    g = afterMiss(afterMiss(afterMiss(g, rule, 30_000), rule, 30_000), rule, 30_000);
    expect(lockedFor(g, 30_000)).toBe(60_000);
    expect(triesLeft(undefined, undefined)).toBe(Infinity);
    expect(lockoutFrom({}, undefined)).toBeUndefined();
  });
});

/* ------------------------------------------------------------------ search */
describe('search', () => {
  it('matches whole words, caps results, hides findBy records from common words', async () => {
    const def = await loadCase(CASE);
    const recs = def.archives!.line.records;
    const ruth = searchArchive(recs, 'Ruth', { cap: 3 });
    expect(ruth.shown.length).toBe(3);
    expect(ruth.more).toBe(ruth.total - 3);
    expect(ruth.shown.map((r) => r.id)).not.toContain('r5'); // only "definately" reaches the key record
    expect(searchArchive(recs, 'Ruth still there', { cap: 5 }).total).toBe(0);
    expect(searchArchive(recs, 'definately', { cap: 5 }).shown.map((r) => r.id)).toEqual(['r5']);
    expect(searchArchive(recs, 'blu', { cap: 5 }).total).toBe(0); // whole words only
    expect(searchArchive(recs, 'a', { cap: 5 }).total).toBe(0); // short words ignored
    expect(searchArchive(recs, 'gull', { names: { Gull: 'Gull' } }).total).toBe(2);
    const parts = snippet(recs[1].text, ['blue']);
    expect(parts.some((p) => p.hit && p.s.toLowerCase() === 'blue')).toBe(true);
  });
  it('opening a record files it in the locker and gives its terms; only the key record solves', async () => {
    const { def, s } = await open();
    s.openRecord('r2');
    expect(s.save.opened).toEqual(['r2']);
    expect(s.save.terms?.blue_tin).toBe(-1);
    expect(lockerItems(def, s.save, ['rec']).map((i) => i.id)).toEqual(['rec:r2']);
    expect(s.check('archive', 'r2')).toBe(false);
    expect(s.save.mistakes.archive).toBeUndefined(); // checking records nothing
    expect(s.check('archive', 'r5')).toBe(true);
    expect(s.submit('archive', 'r5').correct).toBe(true);
    expect(s.save.clues.typo).toBe(-1);
  });
});

describe('archive app: opened at a record', () => {
  const ctxOf = (def: CaseDef, s: CaseSession): BlockContext =>
    ({ def, save: s.save, character: (n?: string) => def.characters?.[n ?? ''] ?? { name: n ?? '' }, art: (k?: string) => (k ? def.assets.art[k] : undefined), me: 'You', voiceUrl: () => undefined, view: () => {}, openEvidence: () => {}, openTakeover: () => {}, playSound: () => {}, openApp: () => {}, openRecord: (id: string) => s.openRecord(id) }) as unknown as BlockContext;
  const propsOf = (def: CaseDef, s: CaseSession, params: Record<string, unknown>): AppProps => {
    const setup = resolvePhone(def);
    const phone = { setup, current: null, below: null, seen: () => 0, markSeen: () => {}, open: () => {}, back: () => {} } as unknown as PhoneApi;
    return { id: 'archive', params, phone, ctx: ctxOf(def, s), session: s, save: s.save };
  };
  it('finds the hosted search that holds the record, only while the record can be shown', async () => {
    const { def, s } = await open();
    const list = def.evidence.filter((e) => e.kind === 'search');
    const p = propsOf(def, s, {});
    expect(recordHost(p, list, 'r2')?.id).toBe('archive');
    expect(recordHost(p, list, 'no-such-record')).toBeUndefined();
    const gated = def.archives!.line.records.find((r) => r.requires);
    if (gated) expect(recordHost(p, list, gated.id)).toBeUndefined();
  });
  it('a door with { record } opens that record (and files it), not the search; other params behave as before', async () => {
    const { def, s } = await open();
    s.setDraft('archive', { q: 'blue', history: ['blue'] });
    const before = renderToStaticMarkup(h(HostedEvidenceApp, propsOf(def, s, {})));
    expect(before).toContain('archive-search');
    // What the app does when it mounts at { record }: the record shows and joins the locker; the query stays.
    showRecord(s, 'archive', 'r2');
    expect(s.save.drafts.archive).toEqual({ q: 'blue', history: ['blue'], open: 'r2' });
    expect(s.save.opened).toEqual(['r2']);
    const html = renderToStaticMarkup(h(HostedEvidenceApp, propsOf(def, s, { record: 'r2' })));
    expect(html).toContain('recordhead');
    expect(html).not.toContain('archive-search');
    // Opening a record by door never solves the search (only the player's own pick of the key record does).
    showRecord(s, 'archive', sol.archive as string);
    expect(s.save.solved.archive).toBeUndefined();
    // A door can run ahead of the feed: handed over but not on screen yet, the record still opens.
    const { s: s2 } = await open();
    s2.save.found.archive = s2.save.delivered + 3;
    expect(renderToStaticMarkup(h(HostedEvidenceApp, propsOf(def, s2, {})))).toContain('Nothing here yet');
    showRecord(s2, 'archive', 'r2');
    expect(renderToStaticMarkup(h(HostedEvidenceApp, propsOf(def, s2, { record: 'r2' })))).toContain('recordhead');
    // An unknown record falls back to the usual view.
    s.setDraft('archive', { q: 'blue' });
    expect(renderToStaticMarkup(h(HostedEvidenceApp, propsOf(def, s, { record: 'nope' })))).toContain('archive-search');
  });
});

/* ------------------------------------------------------------------ unlock */
describe('unlock', () => {
  it('pin: wrong tries lock out, the session refuses answers while locked, then opens and sets its flag', async () => {
    const { def, s, store } = await open();
    const t = clock(s);
    expect(s.submit('phone_lock', '1234').correct).toBe(false);
    expect(s.submit('phone_lock', '0811').correct).toBe(false);
    const third = s.submit('phone_lock', '2023');
    expect(third.lockedFor).toBe(30_000);
    const refused = s.submit('phone_lock', '1108');
    expect(refused.correct).toBe(false);
    expect(refused.lockedFor).toBeGreaterThan(0);
    expect(s.save.mistakes.phone_lock).toBe(3); // a refused try is not a mistake
    // The lockout survives a reload.
    await s.persist();
    const again = await CaseSession.open(def, store);
    again.now = s.now;
    expect(again.lockedFor('phone_lock')).toBe(30_000);
    t.advance(30_001);
    expect(again.submit('phone_lock', ['1', '1', '0', '8']).correct).toBe(true);
    expect(again.save.flags).toContain('backup');
    expect(again.save.guard?.phone_lock).toBeUndefined();
  });
  it('the second lockout is longer (growth)', async () => {
    const { s } = await open();
    const t = clock(s);
    for (let i = 0; i < 3; i++) s.submit('phone_lock', '0000');
    t.advance(30_001);
    for (let i = 0; i < 3; i++) s.submit('phone_lock', '0000');
    expect(s.lockedFor('phone_lock')).toBe(60_000);
  });
  it('serializes each lock type', () => {
    const L = V3_LOGIC.unlock;
    expect(L.serialize(' 11-08 ', { lock: 'pin' })).toBe('1108');
    expect(L.serialize('Pepper the Dog!', { lock: 'question', question: 'q' })).toBe('PEPPERTHEDOG');
    expect(L.serialize([6, 4, 2, 0], { lock: 'pattern', reversible: true })).toBe(L.serialize([0, 2, 4, 6], { lock: 'pattern', reversible: true }));
    expect(L.check!({ lock: 'nope' } as never)).not.toEqual([]);
    expect(L.check!({ lock: 'question' } as never)).toContain('unlock question needs "question"');
    expect(L.lockout!({ lock: 'pin' })).toMatchObject({ tries: 3, seconds: 30, growth: 2 });
  });
});

/* ------------------------------------------------------------------ contradiction */
describe('contradiction', () => {
  it('checks the pair; the line hash tells a wrong line from a wrong item; misses are recorded', async () => {
    const { def, s } = await open();
    const c = def.evidence.find((e) => e.id === 'statement')!.config;
    expect(sha256('line:statement:l2')).toBe(c.lineHash);
    expect(sha256('line:statement:l1')).not.toBe(c.lineHash);
    expect(s.submit('statement', { line: 'l1', item: 'msg:readlog' }).correct).toBe(false);
    expect(s.submit('statement', { line: 'l2', item: 'photo:kd_tin' }).correct).toBe(false);
    expect(s.save.mistakes.statement).toBe(2);
    expect(s.lockedFor('statement')).toBe(0); // unlimited tries unless the case sets a lockout
    expect(s.submit('statement', { line: 'l2', item: 'msg:readlog' }).correct).toBe(true);
  });
  it('the locker holds tagged messages only once delivered, and deleted ones only once recovered', async () => {
    const { def, s } = await open();
    expect(lockerItems(def, s.save, ['msg'])).toEqual([]);
    s.submit('archive', 'r5');
    s.submit('phone_lock', '1108');
    s.deliverAll();
    expect(lockerItems(def, s.save, ['msg']).map((i) => i.id)).toEqual(['msg:readlog']);
    // The kitchen photo arrives in Iris's thread; the Kitchen album is open from the start, the Hidden one now.
    expect(lockerItems(def, s.save, ['photo']).map((i) => i.id)).toEqual(['photo:kd_kitchen', 'photo:kd_tin', 'photo:kd_stairs', 'photo:kd_fridge', 'photo:kd_list']);
  });
});

/* ------------------------------------------------------------------ timeline */
describe('timeline', () => {
  it('checks the whole order; slot hashes count right places without saying which', async () => {
    const { def, s } = await open();
    const c = def.evidence.find((e) => e.id === 'night')!.config;
    const right = (o: string[]) => o.filter((id, i) => c.slotHashes[i] === slotHash('night', i, id)).length;
    expect(right(['read', 'stairs', 'sparrow', 'call'])).toBe(2);
    expect(right(sol.night as string[])).toBe(4);
    expect(s.submit('night', ['read', 'stairs', 'sparrow', 'call']).correct).toBe(false);
    expect(s.submit('night', sol.night).correct).toBe(true);
    expect(V3_LOGIC.timeline.check!({ items: [{ id: 'a', title: 'A' }, { id: 'a', title: 'B' }] } as never)).toContain('timeline: item ids must be unique');
  });
});

/* ------------------------------------------------------------------ casefile */
describe('casefile', () => {
  const c: CasefileConfig = { groups: [{ id: 'g', sentences: ['{a:person} met {b} at {c:time}.'] }, { id: 'h', sentences: ['In the {d:object}.'] }] };
  it('parses blanks and their kinds', () => {
    expect(parseSentence('{a:person} met {b}.', 'g')).toEqual([{ id: 'a', kind: 'person', group: 'g' }, ' met ', { id: 'b', kind: undefined, group: 'g' }, '.']);
    expect(blanksOf(c).map((b) => `${b.group}.${b.id}`)).toEqual(['g.a', 'g.b', 'g.c', 'h.d']);
    expect(canonWord(' blue tin ')).toBe('BLUETIN');
    expect(V3_LOGIC.casefile.serialize({ a: 'Ann', b: 'Bo', c: '23:39', d: 'blue tin' }, c)).toBe('ANN|BO|2339|BLUETIN');
  });
  it('locks a group only when all its blanks are right; misses count and are saved', async () => {
    const { def, store, s } = await open();
    const cfg = def.evidence.find((e) => e.id === 'file')!.config as CasefileConfig;
    const good = sol.file as Record<string, string>;
    expect(groupHash('file', 'who', groupValues(cfg, 'who', good))).toBe(cfg.groupHashes!.who);
    expect(groupHash('file', 'who', groupValues(cfg, 'who', { ...good, writer: 'Ruth' }))).not.toBe(cfg.groupHashes!.who);
    // Case doesn't matter, spacing doesn't matter.
    expect(groupHash('file', 'what', groupValues(cfg, 'what', { hid: 'BLUE  tin' }))).toBe(cfg.groupHashes!.what);
    s.miss('file');
    s.miss('file');
    expect(s.save.mistakes.file).toBe(2);
    await s.persist();
    expect((await CaseSession.open(def, store)).save.mistakes.file).toBe(2);
    expect(s.submit('file', { ...good, read: '23:47' }).correct).toBe(false);
    expect(s.submit('file', good).correct).toBe(true);
    expect(s.save.finishedAt).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ trace */
describe('trace', () => {
  it('accepts any of the written pairs in any order, rejects the wrong person or a half-right pair', async () => {
    const { def, s } = await open();
    const ev = def.evidence.find((e) => e.id === 'sparrow')!;
    expect(ev.altHashes?.length).toBe(2);
    for (const a of solutionList(sol.sparrow)) expect(isCorrect(def.registry, CASE, ev, a)).toBe(true);
    expect(isCorrect(def.registry, CASE, ev, { person: 'Daniel', items: ['photo:kd_wifi', 'clue:typo'] })).toBe(true);
    expect(isCorrect(def.registry, CASE, ev, { person: 'Gull', items: ['clue:typo', 'photo:kd_wifi'] })).toBe(false);
    expect(isCorrect(def.registry, CASE, ev, { person: 'Daniel', items: ['clue:typo', 'photo:kd_tin'] })).toBe(false);
    expect(s.submit('sparrow', { person: 'Marek', items: ['clue:typo', 'photo:kd_wifi'] }).correct).toBe(false);
    expect(s.submit('sparrow', { person: 'Daniel', items: ['rec:r5', 'photo:kd_wifi'] }).correct).toBe(true);
  });
});

/* ------------------------------------------------------------------ forensics */
describe('message forensics', () => {
  it('a deleted message recovers only once its gate holds, and stays recovered after a reload', async () => {
    const { def, s, store } = await open();
    const i = s.save.feed.findIndex((e) => e.k === 'beat' && 'deleted' in e.tags);
    expect(i).toBeGreaterThan(-1);
    expect(s.recover(i)).toBe(false);
    s.submit('phone_lock', '1108'); // sets the "backup" flag
    expect(s.recover(i)).toBe(true);
    await s.persist();
    expect((await CaseSession.open(def, store)).save.recovered).toEqual([i]);
  });
  it('gates read clues, flags, evidence and terms', () => {
    const save = { clues: { c: -1 }, flags: ['f'], solved: { e: 1 }, terms: { t: -1 }, delivered: 0 } as unknown as CaseSave;
    expect(['clue:c', 'flag:f', 'f', 'evidence:e', 'term:t', ''].map((g) => gateHolds(g, save))).toEqual([true, true, true, true, true, true]);
    expect(['clue:x', 'flag:x', 'x', 'evidence:x', 'term:x'].map((g) => gateHolds(g, save))).toEqual([false, false, false, false, false]);
  });
  it('bubbles show deleted, edited and read markers', async () => {
    const def = await loadCase(CASE);
    const ctx = { def, save: { recovered: [] } as unknown as CaseSave, character: (n?: string) => ({ name: n ?? '' }), art: () => undefined, me: 'You', isRecovered: () => false, gate: () => true, recover: () => true } as unknown as BlockContext;
    const entry = (tags: Record<string, string>) => ({ k: 'beat' as const, block: 'text', text: 'Secret words', tags: { speaker: 'Agnes', ...tags } });
    const del = renderToStaticMarkup(h(TextBlock, { entry: entry({ deleted: 'flag:x' }), value: '', index: 3, live: false, done: () => {}, ctx }));
    expect(del).toContain('This message was deleted');
    expect(del).not.toContain('Secret words');
    expect(del).toContain('Recover');
    const ed = renderToStaticMarkup(h(TextBlock, { entry: entry({ edited: 'first | second', read: '23:48' }), value: '', index: 4, live: false, done: () => {}, ctx }));
    expect(ed).toContain('Edited');
    expect(ed).toContain('Read 23:48');
  });
});

/* ------------------------------------------------------------------ views */
describe('views render for each kind', () => {
  it('renders every kind of the demo case', async () => {
    const def = await loadCase(CASE);
    const { s } = await open();
    const ctx = { def, save: s.save, character: (n?: string) => def.characters?.[n ?? ''] ?? { name: n ?? '' }, art: (k?: string) => (k ? def.assets.art[k] : undefined), me: 'You', voiceUrl: () => undefined, view: () => {}, openEvidence: () => {}, openTakeover: () => {}, playSound: () => {} } as unknown as BlockContext;
    const want: Record<string, string> = {
      archive: 'archive-search', phone_lock: 'pinpad', statement: 'stline', night: 'tl-card', sparrow: 'handlecard', file: 'cfblank',
      // v4 visual kinds (tests/visual.test.ts covers both presentations)
      kitchen: 'vpicture', fridge_lock: 'pinpad', hallway: 'vseg', stills: 'vseqcard', voices: 'vmatchcard', note: 'slots',
    };
    for (const ev of def.evidence) {
      const View = def.registry.evidenceKind(ev.kind)!.View;
      const html = renderToStaticMarkup(h(View, { evidence: ev, solved: false, draft: undefined, setDraft: () => {}, submit: () => false, clues: [], ctx, lockedFor: 0 }));
      expect(html, ev.id).toContain(want[ev.id]);
    }
  });
});

/* ------------------------------------------------------------------ checker */
describe('case checker: v3 content', () => {
  it('reports bad archives, gates, items, terms, locks, apps and solutions', async () => {
    const def = await loadCase(CASE);
    const bad: CaseDef = {
      ...def,
      terms: [...def.terms!, { id: 'dup', text: 'Ruth' }],
      archives: { line: { records: [...def.archives!.line.records, { id: 'r1', text: 'again', terms: ['nope'], voice: 'missing_clip' }] } },
      phone: { ...def.phone, locks: { nosuchapp: 'nosuchev' }, albums: [{ id: 'a', title: 'A', photos: [], lock: 'ghost' }] },
      evidence: def.evidence.map((e) => (e.id === 'archive' ? { ...e, config: { archive: 'nope' } } : e.id === 'night' ? { ...e, app: 'nosuchapp' } : e)),
    };
    const r = await checkCase(bad, { solutions: { ...sol, statement: { line: 'l9', item: 'msg:nothing' } } });
    const all = r.errors.join('\n');
    expect(all).toContain('term "dup": "Ruth" is also a form of term "ruth"');
    expect(all).toContain('record "r1": needs a unique id');
    expect(all).toContain('unknown term "nope"');
    expect(all).toContain('no clip assets/voice/missing_clip.mp3');
    expect(all).toContain('phone.locks: unknown app "nosuchapp"');
    expect(all).toContain('phone.locks.nosuchapp: no evidence "nosuchev"');
    expect(all).toContain('lock names no evidence "ghost"');
    expect(all).toContain('search: no archive "nope"');
    expect(all).toContain('opens in unknown app "nosuchapp"');
    expect(all).toContain('solution line "l9" is not a line of the statement');
    expect(all).toContain('solution item "msg:nothing" is nothing the player can hold');
  });
  it('checks casefile solutions against terms when typing is off, and trace people', async () => {
    const def = await loadCase(CASE);
    const file = def.evidence.find((e) => e.id === 'file')!;
    const errs = V3_LOGIC.casefile.checkSolution!({ ...(sol.file as object), hid: 'shoebox' }, file.config, def);
    expect(errs.join()).toContain('"shoebox" (blank "hid") is not a term');
    const errs2 = V3_LOGIC.casefile.checkSolution!({ ...(sol.file as object), fell: 'Ruth' }, file.config, def);
    expect(errs2.join()).toContain('wants "time"');
    const tr = def.evidence.find((e) => e.id === 'sparrow')!;
    expect(V3_LOGIC.trace.checkSolution!({ person: 'Agnes', items: ['clue:typo'] }, tr.config, def).length).toBe(2);
  });
  it('answers are never stored in plain text in configs', async () => {
    const def = await loadCase(CASE);
    // As written in case.json (art markup resolved into configs is pictures, not answers).
    const raw = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'cases', CASE, 'case.json'), 'utf8')) as { evidence: { config: unknown }[] };
    const json = JSON.stringify(raw.evidence.map((e) => e.config));
    expect(json).not.toContain('1108');
    expect(json).not.toContain('2409');
    expect(json).not.toContain('SPARROW');
    expect(json).not.toContain('"r5"');
    const ev = def.evidence.find((e) => e.id === 'phone_lock')!;
    expect(answerHash(def.registry, CASE, ev, '1108')).toBe(ev.answerHash);
  });
});
