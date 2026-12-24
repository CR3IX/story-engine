import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { sha256 } from '../src/engine/sha256';
import { canonical } from '../src/engine/answers';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { checkCase } from '../tools/checkCase';
import { devCases } from '../tools/cases';
import type { CaseDef } from '../src/engine/types';

const load = () => devCases['sample-study'].load();
const solutions = () => devCases['sample-study'].solutions();

describe('sha256', () => {
  it('matches node crypto', () => {
    for (const t of ['', 'abc', 'é'.repeat(70)]) expect(sha256(t)).toBe(createHash('sha256').update(t).digest('hex'));
  });
});

describe('answers', () => {
  it('accepts a reversible pattern drawn either way', async () => {
    const def = await load();
    const tablet = def.puzzles.find((p) => p.id === 'tablet')!;
    expect(canonical(tablet, [0, 1, 2, 4, 6, 7, 8])).toBe(canonical(tablet, [8, 7, 6, 4, 2, 1, 0]));
  });
});

describe('a full playthrough', () => {
  it('opens puzzles in order, hands over pieces, and closes the case', async () => {
    const def = await load();
    const sol = await solutions();
    const store = new MemoryStore();
    const s = await CaseSession.open(def, store);
    expect(s.save.feed.some((f) => f.k === 'line' && f.style === 'title')).toBe(true);
    expect(s.save.choices.length).toBe(2);
    s.choose(0);
    expect(s.save.choices.length).toBe(0);

    // Locked puzzles can't be solved early, and wrong answers count as mistakes.
    expect(s.submit('tablet', [0, 1, 2]).correct).toBe(false);
    expect(s.save.mistakes.tablet).toBe(1);
    const r = s.submit('tablet', sol.tablet);
    expect(r.correct).toBe(true);
    expect(r.opened.sort()).toEqual(['clocks', 'stairs']);
    expect(s.save.pieces).toEqual(['north']);

    s.hint('clocks');
    s.submit('clocks', sol.clocks);
    s.submit('stairs', sol.stairs);
    expect(s.save.feed.some((f) => f.k === 'unlock' && f.puzzle === 'key')).toBe(true);
    s.submit('key', sol.key);
    expect(s.save.finishedAt).toBeTruthy();
    expect(s.save.feed.some((f) => f.k === 'line' && f.text === 'The key')).toBe(true);

    // Progress survives a reload from the store, story state included.
    await s.persist();
    const again = await CaseSession.open(def, store);
    expect(again.save.finishedAt).toBe(s.save.finishedAt);
    expect(again.save.hints.clocks).toBe(1);
  });

  it('starts fresh when the case version changes', async () => {
    const def = await load();
    const store = new MemoryStore();
    const s = await CaseSession.open(def, store);
    s.submit('tablet', (await solutions()).tablet);
    await s.persist();
    const bumped: CaseDef = { ...def, meta: { ...def.meta, version: def.meta.version + 1 } };
    const fresh = await CaseSession.open(bumped, store);
    expect(fresh.save.solved).toEqual({});
  });
});

describe('the checker', () => {
  it('catches a piece nobody gives and a puzzle that can never open', async () => {
    const def = await load();
    const broken: CaseDef = {
      ...def,
      pieces: [...def.pieces, { id: 'ghost', label: 'Ghost', value: '?' }],
      puzzles: def.puzzles.map((p) => (p.id === 'stairs' ? { ...p, requires: { puzzles: ['nope'] } } : p)),
    };
    const errs = checkCase(broken);
    expect(errs.some((e) => e.includes('"ghost" is never given'))).toBe(true);
    expect(errs.some((e) => e.includes('unknown puzzle "nope"'))).toBe(true);
  });
});
