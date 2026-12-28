/**
 * Cases released chapter by chapter (meta.chapters / meta.released): the story stops at the line tagged
 * #chapter:<released + 1>, the checker and the playthrough accept the stop instead of "Case closed", and a save
 * that waited at the stop carries over into the next build, resuming at knot chapter_<n>.
 * Also: the voices tool reads voiced lines carried by case data (archive records, evidence configs).
 */
import { describe, expect, it } from 'vitest';
import { Compiler } from 'inkjs/full';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { answerHash } from '../src/engine/answers';
import { atReleaseStop, chapterInfo, finalEvidence } from '../src/engine/runtime';
import { checkCase, playthrough } from '../tools/checkCase';
import { extractDataLines } from '../tools/voices/extract';
import type { CaseData, CaseDef } from '../src/engine/types';

const ev = (id: string, clue: string, final = false) => ({
  id, kind: 'code', title: id, prompt: 'p', config: { length: 1 }, answerHash: '', clues: [clue], hints: ['a', 'b', 'c'], ...(final ? { final: true } : {}),
});

async function build(story: string, meta: Partial<CaseData['meta']>, evidence: ReturnType<typeof ev>[]): Promise<CaseDef> {
  const c = new Compiler(story);
  const json = c.Compile().ToJson() as string;
  const data: CaseData = {
    format: 2,
    meta: { id: 'serial', version: 1, title: 'Serial', blurb: '', minutes: [1, 2], difficulty: 1, ...meta },
    characters: { Ann: { name: 'Ann Lee' } },
    clues: evidence.map((e) => ({ id: e.clues[0], title: e.clues[0], text: 'x' })),
    evidence,
  };
  const def = await buildCase({ folder: 'serial', data, story: json, files: {}, svg: {} }, coreRegistry);
  for (const e of def.evidence) e.answerHash = answerHash(def.registry, 'serial', e, '0');
  return def;
}

const solutions = { e1: '0', e2: '0' };

const CHAPTER_1 = `
VAR name = "Detective"
=== intro ===
Chapter 1 #title
Hello {name}. #speaker:Ann
Look. #speaker:Ann #evidence:e1
-> DONE
=== after_e1 ===
Well done. #speaker:Ann
Chapter 2 #title:Coming soon #chapter:2
-> DONE
`;

const CHAPTERS_1_2 = `
VAR name = "Detective"
=== intro ===
Chapter 1 #title
Hello {name}. #speaker:Ann
Look. #speaker:Ann #evidence:e1
-> DONE
=== after_e1 ===
Well done. #speaker:Ann
-> chapter_2
=== chapter_2 ===
Chapter 2 #title #chapter:2
Welcome back, {name}. #speaker:Ann
One more. #speaker:Ann #evidence:e2
-> DONE
=== finale ===
Case closed #title
-> END
`;

describe('chapter releases', () => {
  it('reads meta.chapters and meta.released (released defaults to all, clamped)', async () => {
    expect(chapterInfo({ meta: { chapters: 4, released: 1 } as never })).toEqual({ total: 4, released: 1, partial: true });
    expect(chapterInfo({ meta: { chapters: 4 } as never })).toEqual({ total: 4, released: 4, partial: false });
    expect(chapterInfo({ meta: {} as never })).toEqual({ total: 1, released: 1, partial: false });
  });

  it('stops at the #chapter line of the first unreleased chapter; the checker accepts the stop', async () => {
    const def = await build(CHAPTER_1, { chapters: 2, released: 1 }, [ev('e1', 'c1')]);
    expect(finalEvidence(def)).toBeUndefined();
    const r = await checkCase(def, { solutions });
    expect(r.errors).toEqual([]);
    const p = await playthrough(def, solutions);
    expect(p.error).toBeUndefined();
    expect(p.stoppedAt).toBe(2);
    expect(p.session.save.finishedAt).toBeUndefined();
    expect(atReleaseStop(def, p.session.save)).toBe(true);
  });

  it('reports a partial release without a stop, with a final item, or with a bad chapter number', async () => {
    const noStop = await build(CHAPTER_1.replace(' #chapter:2', ''), { chapters: 2, released: 1 }, [ev('e1', 'c1')]);
    expect((await checkCase(noStop, { solutions })).errors.join('\n')).toMatch(/needs a stop line tagged #chapter:2/);
    const withFinal = await build(CHAPTER_1, { chapters: 2, released: 1 }, [ev('e1', 'c1', true)]);
    expect((await checkCase(withFinal, { solutions })).errors.join('\n')).toMatch(/no evidence may be "final"/);
    const badN = await build(CHAPTER_1.replace('#chapter:2', '#chapter:5'), { chapters: 2, released: 1 }, [ev('e1', 'c1')]);
    expect((await checkCase(badN, { solutions })).errors.join('\n')).toMatch(/must be a chapter number from 2 to 2/);
    const noKnot = await build(CHAPTER_1, { chapters: 2, released: 2 }, [ev('e1', 'c1', true)]);
    expect((await checkCase(noKnot, { solutions: { e1: '0' } })).errors.join('\n')).toMatch(/needs a knot "chapter_2"/);
  });

  it('carries a save over when the next chapter ships, resuming at chapter_<n>', async () => {
    const store = new MemoryStore();
    const v1 = await build(CHAPTER_1, { chapters: 2, released: 1 }, [ev('e1', 'c1')]);
    const s1 = await CaseSession.open(v1, store, { name: 'Mo' });
    s1.deliverAll();
    expect(s1.submit('e1', '0').correct).toBe(true);
    s1.deliverAll();
    expect(s1.save.awaiting?.chapter).toBe(2);
    await s1.persist();

    // The same build again: still waiting, nothing new.
    const again = await CaseSession.open(v1, store, { name: 'Mo' });
    expect(again.save.feed.length).toBe(s1.save.feed.length);

    // The next build releases chapter 2 (same version): the save goes on from chapter_2.
    const v2 = await build(CHAPTERS_1_2, { chapters: 2, released: 2 }, [ev('e1', 'c1'), ev('e2', 'c2', true)]);
    expect((await checkCase(v2, { solutions })).errors).toEqual([]);
    const s2 = await CaseSession.open(v2, store, { name: 'Mo' });
    expect(s2.save.awaiting).toBeUndefined();
    expect(s2.save.solved.e1).toBeTruthy();
    const texts = s2.save.feed.filter((e) => e.k === 'beat').map((e) => (e as { text: string }).text);
    expect(texts).toContain('Welcome back, Mo.');
    expect(texts.filter((t) => t === 'Hello Mo.').length).toBe(1);
    s2.deliverAll();
    expect(s2.submit('e2', '0').correct).toBe(true);
    expect(s2.save.finishedAt).toBeTruthy();
  });

  it('resumes even when the old ink state no longer loads', async () => {
    const store = new MemoryStore();
    const v1 = await build(CHAPTER_1, { chapters: 2, released: 1 }, [ev('e1', 'c1')]);
    const s1 = await CaseSession.open(v1, store, { name: 'Mo' });
    s1.deliverAll();
    s1.submit('e1', '0');
    s1.deliverAll();
    await s1.persist();
    const saved = await store.get('serial');
    await store.put({ ...saved!, ink: '{"not":"ink state"}' });
    const v2 = await build(CHAPTERS_1_2, { chapters: 2, released: 2 }, [ev('e1', 'c1'), ev('e2', 'c2', true)]);
    const s2 = await CaseSession.open(v2, store, { name: 'Mo' });
    expect(s2.save.feed.some((e) => e.k === 'beat' && e.text === 'Welcome back, Mo.')).toBe(true);
  });
});

describe('voices tool: voiced case data', () => {
  it('reads archive records and voiced objects inside evidence configs', () => {
    const { lines, warnings } = extractDataLines({
      archives: { log: { records: [{ id: 'r1', text: 'Hello.', speaker: 'Ruth', voice: 'log_r1' }, { id: 'r2', text: 'typed only', speaker: 'X' }, { id: 'r3', text: 'Shown', say: 'Spoken', speaker: 'Ruth', voice: 'log_r3', phone: true }] } },
      evidence: [{ id: 'e', config: { statement: { lines: [{ id: 'l1', text: 'I was asleep.', speaker: 'Dan', voice: 'dan_l1' }] } } }],
    });
    expect(warnings).toEqual([]);
    expect(lines.map((l) => [l.clip, l.speaker, l.spoken, l.phone])).toEqual([
      ['log_r1', 'Ruth', 'Hello.', undefined],
      ['log_r3', 'Ruth', 'Spoken', true],
      ['dan_l1', 'Dan', 'I was asleep.', undefined],
    ]);
  });
});
