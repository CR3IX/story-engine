/**
 * Visual evidence v4 (docs/visual-evidence-v4.md): the visual kinds (inspect, visual-unlock, compare, sequence,
 * match, riddle-board), the dual presentation (in the phone / on a board), leads, doors and one-line facts.
 * The fixture is Iris's thread in cases/kinds-demo, plus in-memory variants for the checker's negative tests.
 * No case knowledge in src/.
 */
import { describe, expect, it } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadCase, loadSolutions } from '../tools/cases';
import { checkCase } from '../tools/checkCase';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { status } from '../src/engine/runtime';
import { coreRegistry } from '../src/blocks';
import { VISUAL_KINDS } from '../src/blocks/evidence/visual';
import { VISUAL_LOGIC, formatWants, pairHash, type VisualUnlockConfig } from '../src/blocks/evidence/visual/logic';
import { slotHash } from '../src/blocks/evidence/v3/logic';
import { pictureSvg, regionAt } from '../src/blocks/evidence/visual/ui';
import { inRegion } from '../src/blocks/ui/draw';
import { doorOf, leadPlace, leadsInto, openLeads, placeKind, placeLocks, placeOf, visibleLeads, examineOnPhoto } from '../src/engine/visual';
import { resolvePhone } from '../src/phone/config';
import { tierLabel } from '../src/apps/evidence/shared';
import { VisualDetail } from '../src/apps/evidence/VisualDetail';
import { PhotoBlock } from '../src/blocks/story/messages';
import { NotesApp } from '../src/apps/notes/Notes';
import type { BlockContext } from '../src/blocks/types';
import type { CaseDef, EvidenceDef } from '../src/engine/types';
import type { PhoneApi } from '../src/phone/types';

const CASE = 'kinds-demo';
const sol = loadSolutions(CASE);

async function open() {
  const def = await loadCase(CASE);
  const s = await CaseSession.open(def, new MemoryStore(), { name: 'Tester' });
  return { def, s };
}
const ev = (def: CaseDef, id: string) => def.evidence.find((e) => e.id === id)!;
const ctxOf = (def: CaseDef, s: CaseSession): BlockContext =>
  ({ def, save: s.save, character: (n?: string) => def.characters?.[n ?? ''] ?? { name: n ?? '' }, art: (k?: string) => (k ? def.assets.art[k] : undefined), me: 'You', voiceUrl: () => undefined, view: () => {}, openEvidence: () => {}, openTakeover: () => {}, playSound: () => {}, openApp: () => {} }) as unknown as BlockContext;
/** Plays the v3 thread and the visual thread up to (not including) evidence `upTo`. */
function solveUpTo(s: CaseSession, order: string[], upTo: string) {
  for (const id of order) {
    if (id === upTo) return;
    s.deliverAll();
    expect(s.submit(id, (sol[id] as { $any?: unknown[] })?.$any?.[0] ?? sol[id]).correct, id).toBe(true);
  }
}
const VISUAL_ORDER = ['kitchen', 'fridge_lock', 'hallway', 'stills', 'voices', 'note'];

describe('visual kinds: registry and pure logic', () => {
  it('registers every visual kind with layout "visual"; locks say so', () => {
    for (const id of Object.keys(VISUAL_KINDS)) {
      const k = coreRegistry.evidenceKind(id)!;
      expect(k.layout, id).toBe('visual');
      expect(k.rules?.length, id).toBeGreaterThan(0);
      expect(typeof k.logic.wants, id).toBe('function');
    }
    expect(coreRegistry.evidenceKind('visual-unlock')?.lock).toBe(true);
    expect(coreRegistry.evidenceKind('unlock')?.lock).toBe(true);
    expect(coreRegistry.evidenceKind('inspect')?.lock).toBe(false);
  });

  it('serializes answers so order and shape do not matter where they should not', () => {
    const L = VISUAL_LOGIC;
    expect(L.inspect.serialize(['b', 'a'], {})).toBe('a,b');
    expect(L.inspect.serialize('tin', {})).toBe('tin');
    expect(L.compare.serialize(['chain', 'boots'], {})).toBe(L.compare.serialize(['boots', 'chain'], {}));
    const lock = (c: Partial<VisualUnlockConfig>) => c as VisualUnlockConfig;
    expect(L['visual-unlock'].serialize('2 4-0 9', lock({ lock: 'pin' }))).toBe('2409');
    expect(L['visual-unlock'].serialize(['2', '3', ':', '3', '9'], lock({ lock: 'wheels' }))).toBe('23:39');
    expect(L['visual-unlock'].serialize('23:39', lock({ lock: 'wheels' }))).toBe('23:39');
    expect(L['visual-unlock'].serialize(['cat', 'door'], lock({ lock: 'pictures' }))).toBe('cat>door');
    expect(L['visual-unlock'].serialize('19', lock({ lock: 'slider' }))).toBe('19');
    expect(L['visual-unlock'].serialize([0, 4, 8], lock({ lock: 'pattern', reversible: true }))).toBe(L['visual-unlock'].serialize([8, 4, 0], lock({ lock: 'pattern', reversible: true })));
    expect(L['visual-unlock'].serialize('Spar-row', lock({ lock: 'word' }))).toBe('SPARROW');
    expect(L.sequence.serialize(['a', 'b'], { items: [] })).toBe('a>b');
    expect(L.sequence.serialize({ order: ['a', 'b'], odd: 'e' }, { items: [], odd: true })).toBe('a>b|e');
    expect(L.match.serialize({ b: '2', a: '1' }, { left: [], right: [] })).toBe(L.match.serialize({ a: '1', b: '2' }, { left: [], right: [] }));
    expect(L['riddle-board'].serialize('spar row', {})).toBe('SPARROW');
  });

  it('says what each input wants', () => {
    const L = VISUAL_LOGIC;
    expect(L.inspect.wants!({ count: 2 })).toBe('Tap 2 details');
    expect(L.inspect.wants!({ wants: 'Tap the odd one' })).toBe('Tap the odd one');
    expect(L['visual-unlock'].wants!({ lock: 'pin', length: 4 })).toBe('4 digits');
    expect(L['visual-unlock'].wants!({ lock: 'wheels', wheels: ['012', ':', '0123'] })).toBe('Turn 2 wheels');
    expect(L['visual-unlock'].wants!({ lock: 'pictures', length: 3 })).toBe('Tap 3 pictures in order');
    expect(L['visual-unlock'].wants!({ lock: 'slider', slider: { min: 0, max: 30, unit: '°C' } })).toBe('Set the dial (°C)');
    expect(L.compare.wants!({ count: 2 })).toBe('Tap 2 differences');
    expect(L.sequence.wants!({ items: [1, 2, 3, 4, 5], odd: true })).toBe('Put 4 pictures in order and set 1 aside');
    expect(L.match.wants!({ left: [1, 2, 3] })).toBe('Match 3 pairs');
    expect(formatWants({ format: '_ _ _ _ _ _ _' })).toBe('7 letters');
    expect(formatWants({ format: '_ _ / _ _ _' })).toBe('2 words: 2, 3 letters');
    expect(formatWants({ format: '_ _ : _ _' })).toBe('A time (HH:MM)');
  });

  it('checks configs and written solutions', () => {
    const L = VISUAL_LOGIC;
    expect(L.inspect.check!({ picture: '<svg/>', regions: [{ id: 'a', x: 0, y: 0, w: 1, h: 1 }], count: 1 }).join()).toContain('at least two regions');
    expect(L.inspect.check!({ picture: '', regions: [{ id: 'a', x: 0, y: 0, w: 1, h: 1 }, { id: 'a' }], count: 2 }).join()).toMatch(/needs "picture".*listed twice|listed twice.*needs "picture"/s);
    expect(L['visual-unlock'].check!({ lock: 'wheels', wheels: [':'] }).join()).toContain('at least one with two symbols');
    expect(L['visual-unlock'].check!({ lock: 'pictures', pictures: [{ id: 'a', art: 'x' }] }).join()).toContain('at least three');
    expect(L['visual-unlock'].check!({ lock: 'slider', slider: { min: 5, max: 1 } }).join()).toContain('max above min');
    expect(L['visual-unlock'].check!({ lock: 'dial' as never }).join()).toContain('needs "lock"');
    expect(L.compare.check!({ pictures: [{ art: 'x' }], regions: [], modes: ['zoom' as never] }).join()).toMatch(/two or more.*mode "zoom"/s);
    expect(L.sequence.check!({ items: [{ id: 'a', art: 'x' }, { id: 'b', art: 'x' }, { id: 'c', art: 'x' }] }).join()).toContain('slotHashes missing');
    expect(L.match.check!({ left: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], right: [{ id: 'x', label: 'X' }] }).join()).toMatch(/as many "right".*pairHashes missing/s);
    const wheels: VisualUnlockConfig = { lock: 'wheels', wheels: ['012', '0123456789', ':', '012345', '0123456789'] };
    expect(L['visual-unlock'].checkSolution!('23:39', wheels, {} as CaseDef)).toEqual([]);
    expect(L['visual-unlock'].checkSolution!('93:39', wheels, {} as CaseDef).join()).toContain('one symbol of each wheel');
    expect(L['visual-unlock'].checkSolution!(7, { lock: 'slider', slider: { min: 0, max: 30, step: 5 } }, {} as CaseDef).join()).toContain('a step between');
    expect(L.sequence.checkSolution!({ order: ['a', 'b'], odd: 'z' }, { items: [{ id: 'a', art: '' }, { id: 'b', art: '' }, { id: 'c', art: '' }], odd: true }, {} as CaseDef).length).toBe(1);
    expect(L.match.checkSolution!({ a: 'x', b: 'x' }, { left: [{ id: 'a', label: '' }, { id: 'b', label: '' }], right: [{ id: 'x', label: '' }, { id: 'y', label: '' }] }, {} as CaseDef).join()).toContain('share one right item');
  });

  it('writes per-slot and per-pair hashes so feedback counts without the answer', async () => {
    const { def } = await open();
    const st = ev(def, 'stills');
    expect(st.config.slotHashes).toEqual(['a', 'b', 'c', 'd'].map((id, i) => slotHash('stills', i, id)));
    const vo = ev(def, 'voices');
    expect(vo.config.pairHashes.v_rain).toBe(pairHash('voices', 'v_rain', 'glass'));
    expect(JSON.stringify(vo.config)).not.toContain('"glass"}');
  });

  it('finds the tapped region in picture units, the smallest one first', () => {
    const regions = [
      { id: 'door', x: 0, y: 0, w: 100, h: 100 },
      { id: 'knob', cx: 80, cy: 50, r: 6 },
    ];
    expect(regionAt(regions, [80, 52], inRegion)?.id).toBe('knob');
    expect(regionAt(regions, [20, 20], inRegion)?.id).toBe('door');
    expect(regionAt(regions, [200, 20], inRegion)).toBeUndefined();
    expect(pictureSvg('pic.png', [400, 300])).toContain('viewBox="0 0 400 300"');
    expect(pictureSvg('<svg viewBox="0 0 2 2"></svg>')).toBe('<svg viewBox="0 0 2 2"></svg>');
  });

  it('labels hints as tiers: a nudge, a focus, a near-answer', () => {
    expect([0, 1, 2].map((i) => tierLabel(i, 3))).toEqual(['Nudge', 'Focus', 'Near answer']);
    expect([0, 1, 2, 3].map((i) => tierLabel(i, 4))).toEqual(['Nudge', 'Focus', 'Focus', 'Near answer']);
  });
});

describe('dual presentation', () => {
  it('reads the place from case data and opens the exact place', async () => {
    const { def } = await open();
    const apps = resolvePhone(def).apps;
    expect(placeKind(ev(def, 'kitchen').presentation)).toBe('photo');
    expect(placeOf(def, ev(def, 'kitchen'), apps)).toEqual({ app: 'photos', params: { evidence: 'kitchen' } });
    expect(placeOf(def, ev(def, 'fridge_lock'), apps)).toEqual({ app: 'browser', params: {} });
    expect(placeOf(def, ev(def, 'hallway'), apps)).toEqual({ app: 'browser', params: { url: 'cctv.lindencourt.example/hall' } });
    expect(placeOf(def, ev(def, 'note'), apps)).toEqual({ app: 'photos', params: { album: 'kitchen' } });
    expect(placeOf(def, ev(def, 'stills'), apps)).toEqual({ app: 'evidence', params: { id: 'stills' } });
    // Without the app on the phone, it lives on its board.
    expect(placeOf(def, ev(def, 'kitchen'), ['messages'])).toEqual({ app: 'evidence', params: { id: 'kitchen' } });
  });

  it('a presentation that locks an app joins the phone locks; an examine card does not lock', async () => {
    const { def } = await open();
    expect(placeLocks(def).apps.browser).toBe('fridge_lock');
    expect(resolvePhone(def).locks.browser).toBe('fridge_lock');
    expect(resolvePhone(def).browser.pages[0].lock).toBeUndefined();
    expect(resolvePhone(def).albums.find((a) => a.id === 'kitchen')?.lock).toBeUndefined();
  });

  it('a photo hands its evidence over when its line is delivered, and carries the marker until solved', async () => {
    const { def, s } = await open();
    expect(s.save.found.kitchen).toBeDefined();
    expect(status(ev(def, 'kitchen'), s.save)).toBe('hidden');
    expect(examineOnPhoto(def, s.save, 'kd_kitchen')).toBeUndefined();
    s.deliverAll();
    expect(status(ev(def, 'kitchen'), s.save)).toBe('open');
    expect(examineOnPhoto(def, s.save, 'kd_kitchen')?.id).toBe('kitchen');
    expect(s.submit('kitchen', 'umbrella').correct).toBe(true);
    expect(examineOnPhoto(def, s.save, 'kd_kitchen')).toBeUndefined();
  });

  it('a lock over an app and an album card are found once their requirements hold', async () => {
    const { def, s } = await open();
    s.deliverAll();
    expect(s.save.found.fridge_lock).toBeUndefined();
    s.submit('kitchen', 'umbrella');
    expect(s.save.found.fridge_lock).toBe(-1);
    expect(status(ev(def, 'fridge_lock'), s.save)).toBe('open');
    expect(s.save.found.note).toBeUndefined();
    solveUpTo(s, VISUAL_ORDER.slice(1), 'note');
    expect(status(ev(def, 'note'), s.save)).toBe('open');
  });
});

describe('leads', () => {
  it('a #lead line gives a lead once delivered; it points into its app and clears on solve', async () => {
    const { def, s } = await open();
    s.deliverAll();
    s.submit('kitchen', 'umbrella');
    expect(s.save.leads?.fridge).toBeGreaterThan(0);
    expect(openLeads(def, s.save)).toEqual([]);
    s.deliverAll();
    const apps = resolvePhone(def).apps;
    expect(openLeads(def, s.save).map((l) => l.id)).toEqual(['fridge', 'fridge_photo']);
    expect(leadPlace(def, openLeads(def, s.save)[0], apps)).toEqual({ app: 'browser', params: {} });
    expect(leadPlace(def, openLeads(def, s.save)[1], apps)).toEqual({ app: 'photos', params: { album: 'kitchen' } });
    expect(leadsInto(def, s.save, 'browser', apps).map((l) => l.id)).toEqual(['fridge']);
    s.submit('fridge_lock', '2409');
    // Both clear (one by its evidence, one by its "until" gate); the door gives the next one at once.
    expect(visibleLeads(def, s.save).filter((x) => !x.open).map((x) => x.lead.id)).toEqual(['fridge', 'fridge_photo']);
    expect(s.save.leads?.cctv).toBe(-1);
    expect(openLeads(def, s.save).map((l) => l.id)).toEqual(['cctv']);
    expect(leadPlace(def, openLeads(def, s.save)[0], apps)).toEqual({ app: 'browser', params: { url: 'cctv.lindencourt.example/hall' } });
  });

  it('leads survive a save and reload', async () => {
    const def = await loadCase(CASE);
    const store = new MemoryStore();
    const s = await CaseSession.open(def, store, {});
    s.deliverAll();
    s.submit('kitchen', 'umbrella');
    s.deliverAll();
    await s.persist();
    const again = await CaseSession.open(def, store, {});
    expect(openLeads(def, again.save).map((l) => l.id)).toEqual(['fridge', 'fridge_photo']);
  });
});

describe('every solve opens the next door', () => {
  it('fills in door defaults from the evidence', async () => {
    const { def } = await open();
    expect(doorOf(def, ev(def, 'kitchen'))).toMatchObject({ kind: 'voice', leads: [], delay: 1100 });
    expect(doorOf(def, ev(def, 'fridge_lock'))).toMatchObject({ kind: 'open', open: { app: 'browser', params: {} }, leads: ['cctv'] });
    expect(doorOf(def, ev(def, 'hallway')).kind).toBe('call');
    expect(doorOf(def, ev(def, 'voices'))).toMatchObject({ kind: 'lead', leads: ['list'] });
    const lockedAlbum: EvidenceDef = { ...ev(def, 'note'), kind: 'visual-unlock', presentation: { album: 'kitchen' }, door: undefined };
    expect(doorOf(def, lockedAlbum)).toMatchObject({ kind: 'open', open: { app: 'photos', params: { album: 'kitchen' } } });
  });

  it('the after knot follows within the same step: a call after the hall camera, the stills handed over in it', async () => {
    const { s } = await open();
    solveUpTo(s, VISUAL_ORDER, 'stills');
    const lastCall = [...s.save.feed].reverse().find((e) => e.k === 'beat' && 'call' in e.tags) as { lines?: unknown[] } | undefined;
    expect(lastCall?.lines?.length).toBe(2);
    expect(s.save.found.stills).toBeDefined();
  });

  it('clues with a fact are one line; the case plays end to end with the visual thread', async () => {
    const { def } = await open();
    expect(def.clues.filter((c) => c.fact).map((c) => c.id)).toEqual(['wet', 'code', 'inside', 'order', 'rooms', 'word']);
    const r = await checkCase(def, { solutions: sol });
    expect(r.errors).toEqual([]);
  });
});

describe('the two presentations render', () => {
  it('in the phone: the note, the question, the Board button, the input that says what it wants', async () => {
    const { def, s } = await open();
    s.deliverAll();
    const html = renderToStaticMarkup(h(VisualDetail, { session: s, id: 'kitchen', ctx: ctxOf(def, s), onBack: () => {}, backLabel: 'Photos' }));
    expect(html).toContain('vdetail phone');
    expect(html).toContain('This photo bothers me. Something by the door.');
    expect(html).toContain('It hadn&#x27;t rained all day');
    expect(html).toContain('Board');
    expect(html).toContain('Tap 1 detail');
    expect(html).toContain('vpicture');
  });

  it('on the board: title, question with the wants chip, rule cards and tiered hints', async () => {
    const { def, s } = await open();
    s.deliverAll();
    for (const id of VISUAL_ORDER) {
      const html = renderToStaticMarkup(h(VisualDetail, { session: s, id, ctx: ctxOf(def, s), onBack: () => {}, board: true }));
      expect(html, id).toContain('vdetail board');
      expect(html, id).toContain('Evidence board');
      expect(html, id).toContain('vwants');
      expect(html, id).toContain('vrules');
      expect(html, id).toContain('Show the nudge');
      expect(html, id).toContain(ev(def, id).title.replace(/'/g, '&#x27;'));
    }
  });

  it('a lock in the phone is a lock screen; on the board the picture it is read from sits above it', async () => {
    const { def, s } = await open();
    const ctx = ctxOf(def, s);
    const phone = renderToStaticMarkup(h(VisualDetail, { session: s, id: 'fridge_lock', ctx, onBack: () => {} }));
    expect(phone).toContain('islock');
    expect(phone).toContain('lockscreen-ev');
    expect(phone).toContain('4 digits');
    const board = renderToStaticMarkup(h(VisualDetail, { session: s, id: 'fridge_lock', ctx, onBack: () => {}, board: true }));
    expect(board).toContain('vsource');
    expect(board).toContain('Ruth&#x27;s fridge (Photos, Kitchen album)');
  });

  it('every visual kind renders in both modes, solved too', async () => {
    const { def, s } = await open();
    const ctx = ctxOf(def, s);
    for (const id of VISUAL_ORDER) {
      const e = ev(def, id);
      const View = def.registry.evidenceKind(e.kind)!.View;
      for (const mode of ['phone', 'board'] as const)
        for (const solved of [false, true]) {
          const answer = solved ? ((sol[id] as { $any?: unknown[] })?.$any?.[0] ?? sol[id]) : undefined;
          const html = renderToStaticMarkup(h(View, { evidence: e, solved, answer, draft: undefined, setDraft: () => {}, submit: () => false, clues: [], ctx, lockedFor: 0, mode, wants: 'x' }));
          expect(html.length, `${id} ${mode} ${solved}`).toBeGreaterThan(100);
        }
    }
  });

  it('a chat photo that holds open evidence carries the examine marker', async () => {
    const { def, s } = await open();
    s.deliverAll();
    const i = s.save.feed.findIndex((e) => e.k === 'beat' && e.tags.photo === 'kd_kitchen');
    const entry = s.save.feed[i] as never;
    const html = renderToStaticMarkup(h(PhotoBlock, { entry, value: 'kd_kitchen', index: i, live: false, done: () => {}, ctx: ctxOf(def, s) }));
    expect(html).toContain('exmark');
    s.submit('kitchen', 'umbrella');
    const after = renderToStaticMarkup(h(PhotoBlock, { entry, value: 'kd_kitchen', index: i, live: false, done: () => {}, ctx: ctxOf(def, s) }));
    expect(after).not.toContain('exmark');
  });

  it('Notes lists open leads with their app and one-line facts', async () => {
    const { def, s } = await open();
    s.deliverAll();
    s.submit('kitchen', 'umbrella');
    s.deliverAll();
    const setup = resolvePhone(def);
    const phone = { setup, current: null, below: null, seen: () => 0, markSeen: () => {}, open: () => {} } as unknown as PhoneApi;
    const html = renderToStaticMarkup(h(NotesApp, { id: 'notes', params: {}, phone, ctx: ctxOf(def, s), session: s, save: s.save }));
    expect(html).toContain('Open leads');
    expect(html).toContain('She kept her codes on the fridge.');
    expect(html).toContain('From Iris Vale · Browser');
    expect(html).toContain('factlist');
    expect(html).toContain('A wet umbrella stood by her door on a dry night');
  });
});

describe('case checker: visual content', () => {
  it('reports bad presentations, doors and leads', async () => {
    const def = await loadCase(CASE);
    const bad: CaseDef = {
      ...def,
      leads: [...def.leads!, { id: 'ghost', text: 'Nowhere.' }, { id: 'nobody', text: 'Never given.', evidence: 'kitchen' }],
      evidence: def.evidence.map((e) =>
        e.id === 'kitchen'
          ? { ...e, presentation: { photo: 'kd_kitchen', album: 'kitchen' } }
          : e.id === 'hallway'
            ? { ...e, presentation: { page: 'nowhere.example' }, door: { open: { app: 'nosuchapp' }, lead: 'nolead' } }
            : e.id === 'note'
              ? { ...e, presentation: { album: 'noalbum' } }
              : e.id === 'stills'
                ? { ...e, presentation: { photo: 'kd_missing' } }
                : e,
      ),
      story: def.story,
    };
    const r = await checkCase(bad);
    const all = r.errors.join('\n');
    expect(all).toContain('presentation names photo and album; give one place');
    expect(all).toContain('presentation page "nowhere.example" is not in phone.browser.pages');
    expect(all).toContain('door opens unknown app "nosuchapp"');
    expect(all).toContain('door gives unknown lead "nolead"');
    expect(all).toContain('presentation album "noalbum" is not in phone.albums');
    expect(all).toContain('presentation photo "kd_missing" not found in assets/art/');
    expect(all).toContain('lead "ghost": needs "evidence" or "open"');
    expect(all).toContain('lead "ghost": never clears');
    expect(all).toContain('lead "nobody": never given');
  });
});
