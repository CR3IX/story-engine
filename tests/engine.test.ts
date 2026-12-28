import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sha256 } from '../src/engine/sha256';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { status, visibleClues } from '../src/engine/runtime';
import { Registry } from '../src/engine/registry';
import { coreRegistry } from '../src/blocks';
import { checkCase } from '../tools/checkCase';
import { loadCase } from '../tools/cases';
import type { CaseDef, Entry } from '../src/engine/types';

const sol = (id: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'cases', id, 'solutions.json'), 'utf8'));
const beats = (feed: Entry[]) => feed.filter((e): e is Entry & { k: 'beat' } => e.k === 'beat');

describe('sha256', () => {
  it('matches node crypto', () => {
    for (const t of ['', 'abc', 'é'.repeat(70)]) expect(sha256(t)).toBe(createHash('sha256').update(t).digest('hex'));
  });
});

describe('story to feed', () => {
  it('claims lines with blocks, keeps cues on their line, folds #incall lines into the call', async () => {
    const def = await loadCase('velvet-room');
    const s = await CaseSession.open(def, new MemoryStore());
    // The case's opening cutscene comes first, then the story's own first line.
    expect(s.save.feed[0]).toMatchObject({ block: 'cutscene', tags: { cutscene: 'cold_open' } });
    const intro = beats(s.save.feed).filter((b) => b.block !== 'cutscene');
    expect(intro[0]).toMatchObject({ block: 'title', text: 'The Velvet Room', tags: { music: 'noir_low', recap: expect.any(String) } });
    expect(intro.find((b) => b.tags.voice === 'rosa_1')?.block).toBe('voice');
    s.choose(0);
    expect(beats(s.save.feed).find((b) => b.tags.photo)).toMatchObject({ block: 'photo', tags: { pause: '600', photo: 'club' } });
    s.deliverAll();
    s.submit('setlist', sol('velvet-room').setlist);
    const call = beats(s.save.feed).find((b) => b.block === 'call')!;
    expect(call.tags.call).toBe('Kale');
    expect(call.lines!.map((l) => l.tags.voice ?? 'me')).toEqual(['kale_1', 'me', 'kale_2', 'kale_3', 'kale_4']);
    // The line after the call is not part of it.
    const after = beats(s.save.feed)[beats(s.save.feed).indexOf(call) + 1];
    expect(after.tags.evidence).toBe('photo');
  });
});

describe('drip-fed delivery', () => {
  it('reveals evidence and story clues only once the feed has delivered them', async () => {
    const def = await loadCase('velvet-room');
    const s = await CaseSession.open(def, new MemoryStore());
    const setlist = s.evidence('setlist');
    expect(s.save.delivered).toBe(0);
    expect(s.waiting).toBeGreaterThan(3);
    expect(status(setlist, s.save)).toBe('hidden'); // handed over in the story, but not shown yet
    s.choose(0);
    expect(status(setlist, s.save)).toBe('hidden');
    s.deliverAll();
    expect(status(setlist, s.save)).toBe('open');

    s.submit('setlist', sol('velvet-room').setlist);
    // Solving shows its clue at once; the call's clue waits for the call to arrive.
    expect(visibleClues(def, s.save).map((c) => c.id)).toEqual(['green_dock']);
    expect(s.save.clues.debts).toBeGreaterThan(s.save.delivered);
    s.deliverAll();
    expect(visibleClues(def, s.save).map((c) => c.id).sort()).toEqual(['debts', 'green_dock']);
  });

  it('remembers how a call ended, and the case board opens itself when every clue is in', async () => {
    const def = await loadCase('velvet-room');
    const store = new MemoryStore();
    const s = await CaseSession.open(def, store);
    const answers = sol('velvet-room');
    s.choose(1);
    s.deliverAll();
    s.submit('setlist', answers.setlist);
    s.deliverAll();
    const callAt = s.save.feed.findIndex((e) => e.k === 'beat' && e.block === 'call');
    s.setTakeover(callAt, 'declined');
    s.submit('photo', answers.photo);
    s.deliverAll();
    expect(status(s.evidence('board'), s.save)).toBe('hidden');
    s.submit('phone', answers.phone);
    expect(s.save.feed.some((e) => e.k === 'sys' && e.event === 'unlock' && e.id === 'board')).toBe(true);
    s.deliverAll();
    expect(status(s.evidence('board'), s.save)).toBe('open');
    expect(s.submit('board', 'PINTO').correct).toBe(false);
    expect(s.submit('board', answers.board).correct).toBe(true);
    expect(s.save.finishedAt).toBeTruthy();
    await s.persist();
    const again = await CaseSession.open(def, store);
    expect(again.save.takeovers[callAt]).toBe('declined');
    expect(again.save.mistakes.board).toBe(1);
  });

  it('starts fresh when the case version changes', async () => {
    const def = await loadCase('velvet-room');
    const store = new MemoryStore();
    const s = await CaseSession.open(def, store);
    s.choose(0);
    s.deliverAll();
    s.submit('setlist', sol('velvet-room').setlist);
    await s.persist();
    const bumped: CaseDef = { ...def, meta: { ...def.meta, version: def.meta.version + 1 } };
    const fresh = await CaseSession.open(bumped, store);
    expect(fresh.save.solved).toEqual({});
    expect(fresh.save.delivered).toBe(0);
  });
});

describe('plug-ins', () => {
  it('stay inside their own case', async () => {
    const vault = await loadCase('quiet-vault');
    const velvet = await loadCase('velvet-room');
    expect(vault.registry.own()).toEqual({ blocks: ['cctv'], kinds: ['safedial'], sounds: ['vault'], apps: ['cams'] });
    expect(vault.registry.knowsTag('cctv')).toBe(true);
    expect(velvet.registry.knowsTag('cctv')).toBe(false);
    expect(velvet.registry.evidenceKind('safedial')).toBeUndefined();
    expect(coreRegistry.storyBlock('cctv')).toBeUndefined();
  });

  it('cannot replace a core block or kind', () => {
    const r = new Registry(coreRegistry, 'test');
    expect(() => r.registerStoryBlock('voice', () => null)).toThrow(/core block/);
    expect(() => r.registerEvidenceKind('riddle', { logic: { serialize: String }, View: () => null })).toThrow(/twice/);
    expect(() => r.registerStoryBlock('Bad Tag', () => null)).toThrow();
  });

  it('a plug-in evidence kind checks answers like a core one', async () => {
    const vault = await loadCase('quiet-vault');
    const s = await CaseSession.open(vault, new MemoryStore());
    s.deliverAll();
    s.submit('stills', '150');
    s.deliverAll();
    expect(s.submit('dial', [15, 42, 78]).correct).toBe(false);
    expect(s.submit('dial', [15, 78, 42]).correct).toBe(true);
  });
});

describe('the checker', () => {
  it('catches unknown tags, missing clips and art, unknown kinds, unreachable evidence and orphan clues', async () => {
    const def = await loadCase('velvet-room');
    const broken: CaseDef = {
      ...def,
      story: def.story.replace('^voice:rosa_2', '^voice:nope').replace('^photo:club', '^polaroid:club'),
      clues: [...def.clues, { id: 'ghost', title: 'Ghost', text: '?' }],
      evidence: [
        ...def.evidence.map((e) => (e.id === 'phone' ? { ...e, kind: 'teleport', thumb: 'missing_art' } : e)),
        { ...def.evidence[0], id: 'orphan' },
      ],
    };
    const { errors } = await checkCase(broken);
    const has = (s: string) => expect(errors.some((e) => e.includes(s)), `expected an error about ${s}:\n${errors.join('\n')}`).toBe(true);
    has('assets/voice/nope.mp3');
    has('#polaroid');
    has('unknown kind "teleport"');
    has('art "missing_art"');
    has('"orphan": never handed over');
    has('clue "ghost" is never given');
  });

  it('proves a case can be finished, and notices when it cannot', async () => {
    const def = await loadCase('quiet-vault');
    const ok = await checkCase(def, { solutions: sol('quiet-vault'), sharedMusic: () => true });
    expect(ok.errors).toEqual([]);
    const wrong = await checkCase(def, { solutions: { ...sol('quiet-vault'), dial: [1, 2, 3] }, sharedMusic: () => true });
    expect(wrong.errors.some((e) => e.includes('"dial" doesn\'t match'))).toBe(true);
  });
});
